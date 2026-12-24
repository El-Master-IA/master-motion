import { useId } from "react";
import { Loop, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { leave, mix, springPreset } from "../../lib/motion";
import { useEscala, useZonasSeguras } from "../../lib/escala";
import type { TipoEvento } from "../../lib/sfxAuto";
import { cajaSticker } from "../../lib/zonas";
import { marca } from "../../marca/marca";

/** Sonido por defecto: golpe seco al entrar (`meme-entra`) y soplo suave al irse. */
export const sfxMemeTroquel: TipoEvento[] = ["meme-entra", "salida-menor"];

type Props = {
  /** mp4/webm del meme (public/ o URL). Sin audio: el sonido lo pone `SfxLayer`. */
  src: string;
  /** Cuadros que está a la vista (incluye entrada y salida). Cuadro local: se monta dentro de un `Sequence`. */
  dur: number;
  /** Siempre a un lado: nunca centrado, nunca en la columna de iconos de la derecha. */
  lado?: "izq" | "der";
  /** Centro vertical en fracción del alto. */
  y?: number;
  /** Ancho (el meme va cuadrado), px sobre 1080. */
  ancho?: number;
  /** Giro final en grados; sin valor: −3° a la izquierda y +3° a la derecha. */
  giro?: number;
  /** Duración del archivo en cuadros: si es menor que `dur`, el meme se repite. Sin valor se reproduce una vez. */
  clip?: number;
  colorTroquel?: string;
  troquel?: number;
};

const url = (s: string) => (/^https?:\/\//.test(s) ? s : staticFile(s.replace(/^\/+/, "")));

/**
 * Meme en recuadro con troquel: el GIF/mp4 de la biblioteca de memes dentro de una tarjeta de esquinas redondeadas con
 * el mismo borde de acento irregular, sombra y giro leve del `StickerTroquel`, y la misma entrada con pop.
 *
 * Técnica: igual que `StickerTroquel` (filtro SVG sobre el alfa: dilatación + desplazamiento de ruido + relleno), pero el
 * contenido es un `OffthreadVideo` silenciado recortado en cuadrado (`object-fit: cover`). Si el archivo dura menos que la
 * pantalla se repite con `Loop`. Las zonas seguras y la caja salen de `cajaSticker`.
 */
export const MemeTroquel: React.FC<Props> = ({
  src,
  dur,
  lado = "izq",
  y = 0.6,
  ancho = 300,
  giro,
  clip,
  colorTroquel = marca.colores.acento,
  troquel = 7,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, ancho: W, alto: H } = useEscala();
  const z = useZonasSeguras();
  const id = `troquel-meme-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const entra = springPreset(frame, fps, "pop", 0, 13);
  const sale = leave(frame, dur - 8, 8, "leaveSoft");
  if (sale >= 1) return null;

  const tam = ancho * u;
  const caja = cajaSticker(W, H, lado, y, tam, z);
  const final = giro ?? (lado === "izq" ? -3 : 3);
  const rot = final + (1 - entra) * -final * 2.4;
  const hacia = lado === "izq" ? -1 : 1;
  const r = troquel * u;
  const video = <OffthreadVideo src={url(src)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />;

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
          height: tam,
          opacity: Math.min(1, entra * 3) * (1 - sale),
          transform: `translateY(-50%) translateX(${hacia * sale * 40 * u}px) rotate(${rot}deg) scale(${mix(entra, 0.55, 1) * (1 - 0.1 * sale)})`,
          filter: `drop-shadow(0 ${12 * u}px ${16 * u}px ${marca.colores.sombraCalida}b0)`,
        }}
      >
        <div style={{ width: "100%", height: "100%", borderRadius: 26 * u, overflow: "hidden", filter: `url(#${id})`, background: marca.colores.superficie }}>
          {clip && clip < dur ? <Loop durationInFrames={Math.max(1, Math.round(clip))}>{video}</Loop> : video}
        </div>
      </div>
    </>
  );
};
