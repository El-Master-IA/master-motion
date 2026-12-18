import { useId } from "react";
import { Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { leave, mix, springPreset } from "../../lib/motion";
import { useEscala, useZonasSeguras } from "../../lib/escala";
import type { TipoEvento } from "../../lib/sfxAuto";
import { cajaSticker } from "../../lib/zonas";
import { marca } from "../../marca/marca";

/** Sonido por defecto: pop al entrar (el pico en el cuadro de la entrada) y soplo suave al irse. */
export const sfxStickerTroquel: TipoEvento[] = ["sticker-entra", "salida-menor"];

type Props = {
  /** PNG con alfa en public/ o URL: logo 3D, Bambú, panda. */
  src: string;
  /** Cuadros que está a la vista (incluye entrada y salida). Cuadro local: se monta dentro de un `Sequence`. */
  dur: number;
  /** Siempre a un lado: nunca centrado, nunca en la columna de iconos de la derecha. */
  lado?: "izq" | "der";
  /** Centro vertical en fracción del alto. */
  y?: number;
  /** Ancho en px sobre 1080. */
  ancho?: number;
  /** Giro final en grados; sin valor: −3° a la izquierda y +3° a la derecha. */
  giro?: number;
  /** Color y grosor del troquel (px sobre 1080). Lima de la marca; 6–8 px como los recortes de la referencia. */
  colorTroquel?: string;
  troquel?: number;
};

const url = (s: string) => (/^https?:\/\//.test(s) ? s : staticFile(s.replace(/^\/+/, "")));

/**
 * Sticker troquelado: un PNG de marca (logo 3D, Bambú, panda) con borde de troquel de color, sombra suave y un giro
 * leve, que entra con pop y sale con un desplazamiento hacia su lado.
 *
 * Técnica: el troquel es un filtro SVG sobre el alfa del PNG: dilatación de `troquel` px (`feMorphology`), borde
 * irregular con un desplazamiento de ruido fractal (como el corte a tijera de un sticker real), relleno del color y
 * el PNG encima. Entrada con `springs.pop` (ζ 0,43) comprimido a 13 f: escala 0,55 → 1 con una torsión de ~7° que se
 * endereza hasta el giro final (±3°). Sale con `leave` (8 f): se desliza 40 px hacia su borde, encoge un 10 % y se
 * desvanece. La sombra de contacto es un `drop-shadow` de color cálido, nunca negro puro.
 *
 * Posición: `cajaSticker` (lib/zonas.ts) lo pega a la izquierda o al borde izquierdo de la columna de iconos de la
 * derecha (120 px libres); la plantilla valida además que no pise el rostro ni el subtítulo.
 *
 * Medido de: la referencia R1 (stickers con troquel blanco de 6–8 px, sombra suave, ±3°, entrada rápida por
 * escala) y la referencia R3. No se copiaron sus memes ni personajes: aquí van stickers propios (panda, Bambú) de la
 * marca, con troquel lima en lugar de blanco.
 */
export const StickerTroquel: React.FC<Props> = ({
  src,
  dur,
  lado = "izq",
  y = 0.6,
  ancho = 250,
  giro,
  colorTroquel = marca.colores.acento,
  troquel = 7,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, ancho: W, alto: H } = useEscala();
  const z = useZonasSeguras();
  const id = `troquel-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const entra = springPreset(frame, fps, "pop", 0, 13);
  const sale = leave(frame, dur - 8, 8, "leaveSoft");
  if (sale >= 1) return null;

  const tam = ancho * u;
  const caja = cajaSticker(W, H, lado, y, tam, z);
  const final = giro ?? (lado === "izq" ? -3 : 3);
  const rot = final + (1 - entra) * -final * 2.4;
  const hacia = lado === "izq" ? -1 : 1;
  const r = troquel * u;

  return (
    <>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id={id} x="-25%" y="-25%" width="150%" height="150%">
          <feMorphology in="SourceAlpha" operator="dilate" radius={r} result="grueso" />
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves={2} seed={7} result="ruido" />
          <feDisplacementMap in="grueso" in2="ruido" scale={r * 0.9} xChannelSelector="R" yChannelSelector="G" result="corte" />
          <feFlood floodColor={colorTroquel} result="color" />
          <feComposite in="color" in2="corte" operator="in" result="borde" />
          <feMerge>
            <feMergeNode in="borde" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </svg>
      <div
        style={{
          position: "absolute",
          left: caja.x,
          top: y * H,
          width: tam,
          opacity: Math.min(1, entra * 3) * (1 - sale),
          transform: `translateY(-50%) translateX(${hacia * sale * 40 * u}px) rotate(${rot}deg) scale(${mix(entra, 0.55, 1) * (1 - 0.1 * sale)})`,
          filter: `drop-shadow(0 ${12 * u}px ${16 * u}px ${marca.colores.sombraCalida}b0)`,
        }}
      >
        <Img src={url(src)} style={{ display: "block", width: "100%", height: "auto", filter: `url(#${id})` }} />
      </div>
    </>
  );
};
