import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { arrive, leave, mix } from "../../lib/motion";
import { useEscala, useZonasSeguras } from "../../lib/escala";
import type { TipoEvento } from "../../lib/sfxAuto";
import { ROSTRO_DEFECTO, type RostroFrac } from "../../lib/zonas";
import { marca } from "../../marca/marca";

/** Sonido por defecto: un impacto seco al caer la palabra y un soplo suave al irse. */
export const sfxTextoDetras: TipoEvento[] = ["texto-detras", "salida-menor"];

type Props = {
  /** UNA palabra clave de la frase; se pone en mayúsculas. */
  texto: string;
  /** Cuadros que la capa está a la vista (incluye entrada y salida). Cuadro local: se monta dentro de un `Sequence`. */
  dur: number;
  /** Centro vertical en fracción del alto. 0,27 ≈ y 520: debajo de la barra de la app (250 px) y a la altura de la cabeza. */
  y?: number;
  /**
   * `true` si encima de esta capa se pinta la persona recortada (matte): el texto se ve al 100 % y la persona lo
   * tapa. `false` = sin recorte: no hay forma de ponerlo "detrás", así que se vuelve fantasma (opacidad 0,42) y se
   * vacía una elipse sobre el rostro para no taparlo nunca.
   */
  conMatte: boolean;
  /**
   * Máscaras de la persona (con `conMatte`): carpeta en public/ con un PNG por cuadro de la PIEZA (`NNNNNN.png`, alfa 1
   * donde NO hay persona) y el cuadro de la pieza en que arranca esta capa (`desde`). El texto se recorta con ellas, así
   * la persona que se ve es el mismo video base (mismo color, sin una segunda copia recodificada encima).
   */
  mascara?: { dir: string; desde: number };
  rostro?: RostroFrac;
  opacidadFantasma?: number;
  colorTexto?: string;
  /** Color de la extrusión de la sombra (lima profundo de la marca). */
  colorExtrusion?: string;
};

/**
 * Texto detrás de la persona: palabra gigante en mayúscula, lima y con sombra extruida, ENTRE el fondo y la persona.
 * Este preset es solo la capa del texto; el orden lo pone quien lo usa: fondo (video) → TextoDetras → persona con alfa.
 *
 * Técnica: la palabra cae con impacto (escala 1,16 → 1, bajada de 28 px y blur 14 → 0, 10 f con `arriveSoft`); se
 * ajusta al ancho de la zona segura (cabe en el ancho menos márgenes, tope 300 px de cuerpo); la sombra es una
 * extrusión de 14 capas de 1 px en lima profundo más una sombra blanda larga. Sale con `leave` (8 f, blur y subida).
 * Sin matte, el texto va a 0,42 de opacidad y se enmascara con una elipse transparente sobre `rostro`.
 *
 * Medido de: la referencia R3 (palabra gigante detrás de la persona, ~14 % del alto, y 14–24 %
 * del alto, sombra extruida de color claro). No se copió su granate ni su palabra: aquí va el lima de la marca.
 */
export const TextoDetras: React.FC<Props> = ({
  texto,
  dur,
  y = 0.27,
  conMatte,
  mascara,
  rostro = ROSTRO_DEFECTO,
  opacidadFantasma = 0.42,
  colorTexto = marca.colores.acento,
  colorExtrusion = marca.colores.acentoProfundo,
}) => {
  const frame = useCurrentFrame();
  const { u, ancho, alto } = useEscala();
  const z = useZonasSeguras();
  const entra = arrive(frame, 0, 10, "arriveSoft");
  const sale = leave(frame, dur - 8, 8, "leaveSoft");
  if (sale >= 1) return null;

  // La máscara del cuadro actual. Se precarga con <Img> (que retiene el render hasta que carga) y se usa como mask-image.
  const urlMascara = conMatte && mascara ? staticFile(`${mascara.dir.replace(/^\/+|\/+$/g, "")}/${String(mascara.desde + frame).padStart(6, "0")}.png`) : undefined;
  const mascaraCss = urlMascara ? `url("${urlMascara}")` : undefined;

  const palabra = texto.toUpperCase();
  const disponible = ancho - 2 * z.lados;
  // Space Grotesk bold en mayúsculas mide ~0,66 em por letra; el tope evita que una palabra corta se vuelva una pared.
  const cuerpo = Math.min(300 * u, disponible / (Math.max(3, palabra.length) * 0.66));
  const sombra = [
    ...Array.from({ length: 14 }, (_, i) => `0 ${(i + 1) * u}px 0 ${colorExtrusion}`),
    `0 ${34 * u}px ${56 * u}px ${marca.colores.sombraCalida}cc`,
  ].join(", ");

  const rx = rostro.w * ancho * 0.42;
  const ry = rostro.h * alto * 0.5;
  const hueco = `radial-gradient(ellipse ${rx}px ${ry}px at ${(rostro.x + rostro.w / 2) * ancho}px ${(rostro.y + rostro.h / 2) * alto}px, transparent 72%, #0B1406 100%)`;

  const mascaraFinal = conMatte ? mascaraCss : hueco;
  return (
    <>
      {urlMascara ? <Img src={urlMascara} style={{ position: "absolute", width: 1, height: 1, opacity: 0, pointerEvents: "none" }} /> : null}
      <AbsoluteFill
        style={{
          opacity: (conMatte ? 1 : opacidadFantasma) * Math.min(1, entra / 0.5) * (1 - sale),
          maskImage: mascaraFinal,
          WebkitMaskImage: mascaraFinal,
          maskSize: conMatte ? "100% 100%" : undefined,
          WebkitMaskSize: conMatte ? "100% 100%" : undefined,
          maskRepeat: "no-repeat",
          WebkitMaskRepeat: "no-repeat",
        }}
      >
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: y * alto,
          display: "flex",
          justifyContent: "center",
          transform: `translateY(calc(-50% + ${(mix(entra, -28, 0) - sale * 22) * u}px)) scale(${mix(entra, 1.16, 1)})`,
          filter: `blur(${((1 - entra) * 14 + sale * 12) * u}px)`,
        }}
      >
        <span
          style={{
            fontFamily: marca.fuenteTitulo,
            fontWeight: 700,
            fontSize: cuerpo,
            lineHeight: 0.85,
            letterSpacing: "-0.04em",
            whiteSpace: "nowrap",
            color: colorTexto,
            textShadow: sombra,
          }}
        >
          {palabra}
        </span>
      </div>
    </AbsoluteFill>
    </>
  );
};
