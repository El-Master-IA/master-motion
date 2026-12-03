import { loadFont as cargarMontserrat } from "@remotion/google-fonts/Montserrat";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import voz from "../data/mynd360-ultima-luz.voz.json";
import { ventanas } from "../components/presets/WordWindowCaption";
import type { TimedWord } from "../components/presets/KaraokeCaption";
import { useEscala } from "../lib/escala";
import { FPS } from "../lib/formatos";
import { arrive, leave, springPreset } from "../lib/motion";

/**
 * «Mynd360UltimaLuz» · proyecto Nuskin · MYND360 NT, video 4 "La última luz"
 * (Nuskin/02-guion-storyboard/video4-ultima-luz-storyboard-v1.md). Primer video con el stack barato
 * (Nuskin/00-brief/stack-produccion.md): clips sin voz de Kling Omni Frames y Hailuo, la preparación y el azafrán
 * reutilizados de la biblioteca del video 3, voz en off clonada (Seed Audio) y el tarro real recortado.
 *
 * Layout: zona segura de ads (14 % arriba, 35 % abajo). En el pasillo la cara queda arriba (12–22 %), así que los
 * textos van a media altura sobre el buzo; en la cama y en los planos sin cara, arriba.
 */

const { fontFamily: MONT } = cargarMontserrat("normal", { weights: ["600", "800", "900"], subsets: ["latin"] });
const C = { cobalto: "#1F4FB8", marino: "#0E1F4D", blanco: "#FFFFFF", amarillo: "#FFD43B" };
const ADS = { arriba: 0.14, abajo: 0.65, lados: 72 };
const s2f = (s: number) => Math.round(s * FPS);

const FIN = 41.4;
export const MYND360_ULTIMA_LUZ_DURACION = s2f(46.6);

type Plano = { src: string; desde: number; hasta: number; velocidad?: number; zoom?: number };
// Orden de montaje (segundos de la voz). Velocidad < 1 estira el clip al tramo de la voz.
const PLANOS: Plano[] = [
  { src: "c1.mp4", desde: 0, hasta: 2.9 },
  { src: "c2.mp4", desde: 2.9, hasta: 7.9 },
  { src: "c4.mp4", desde: 7.9, hasta: 14.2, velocidad: 0.93 },
  // cama: solo los primeros ~4 s (después cierra los ojos), estirados al tramo
  { src: "c3.mp4", desde: 14.2, hasta: 20.2, velocidad: 0.66 },
  { src: "preparacion.mp4", desde: 20.2, hasta: 26.7, velocidad: 0.8 },
  { src: "c6.mp4", desde: 26.7, hasta: 31.7 },
  { src: "azafran.png", desde: 31.7, hasta: 37.4, zoom: 0.08 },
  { src: "c7.mp4", desde: 37.4, hasta: 46.6 },
];
// Momentos en que se pulsa el interruptor: sonido y la luz baja.
const CLICS = [1.15, 3.35, 8.4, 37.8];

type W = { word: string; start: number; end: number };
const palabras: W[] = voz.words as W[];

const PlanoVista: React.FC<{ p: Plano }> = ({ p }) => {
  const frame = useCurrentFrame();
  const dur = s2f(p.hasta - p.desde);
  const src = staticFile(`assets/mynd360-ultima-luz/${p.src}`);
  if (p.src.endsWith(".png")) {
    const z = 1 + (p.zoom ?? 0) * (frame / dur);
    return <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `translateY(4%) scale(${z + 0.09})`, transformOrigin: "50% 60%" }} />;
  }
  return <OffthreadVideo src={src} muted playbackRate={p.velocidad ?? 1} style={{ width: "100%", height: "100%", objectFit: "cover" }} />;
};

/** La luz que se apaga: oscurece el plano poco a poco después de cada clic (salvo el último, que pasa a la tarjeta). */
const Apagon: React.FC = () => {
  const frame = useCurrentFrame();
  let o = 0;
  for (const c of CLICS.slice(0, 3)) {
    const d = frame - s2f(c + 0.1);
    const fin = PLANOS.find((p) => c >= p.desde && c < p.hasta)?.hasta ?? c + 2;
    if (d >= 0 && frame < s2f(fin)) o = Math.max(o, Math.min(0.42, (d / 12) * 0.42));
  }
  return o > 0 ? <AbsoluteFill style={{ background: `rgba(5,8,20,${o})` }} /> : null;
};

type ChipProps = { texto: string; desde: number; hasta: number; y: number; i?: number; lado?: "izq" | "der"; tono?: "cobalto" | "blanco" | "oro" };
const Chip: React.FC<ChipProps> = ({ texto, desde, hasta, y, i = 0, lado = "izq", tono = "cobalto" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, alto } = useEscala();
  const a = s2f(desde);
  const b = s2f(hasta);
  if (frame < a || frame > b) return null;
  const s = springPreset(frame, fps, "pop", a);
  const out = leave(frame, b - 6, 6);
  const fondo = tono === "cobalto" ? C.cobalto : tono === "oro" ? C.amarillo : C.blanco;
  const tinta = tono === "cobalto" ? C.blanco : C.marino;
  const dir = lado === "izq" ? -1 : 1;
  return (
    <div
      style={{
        position: "absolute",
        ...(lado === "izq" ? { left: ADS.lados * u } : { right: ADS.lados * u }),
        top: alto * y + i * 92 * u,
        padding: `${14 * u}px ${28 * u}px`,
        borderRadius: 999,
        background: fondo,
        color: tinta,
        fontFamily: MONT,
        fontWeight: 800,
        fontSize: 42 * u,
        whiteSpace: "nowrap",
        boxShadow: `0 ${8 * u}px ${24 * u}px rgba(14,31,77,0.4)`,
        transform: `translateX(${(1 - s) * 44 * dir * u}px) scale(${0.86 + 0.14 * s})`,
        transformOrigin: lado === "izq" ? "left center" : "right center",
        opacity: Math.min(1, s * 2.5) * (1 - out),
      }}
    >
      {texto}
    </div>
  );
};

const Subtitulos: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, alto } = useEscala();
  if (frame >= s2f(FIN)) return null;
  // En el plano del azafrán el subtítulo taparía la etiqueta: la voz y los chips dicen lo mismo.
  if (frame >= s2f(31.7) && frame < s2f(37.4)) return null;
  // En la preparación el tarro está a la derecha: subtítulo angosto a la izquierda.
  const angosto = frame >= s2f(20.2) && frame < s2f(26.7);
  const tw: TimedWord[] = palabras.map((w) => ({ text: w.word, start: Math.round(w.start * fps), end: Math.round(w.end * fps) }));
  const grupos = ventanas(tw, 3, 5);
  let idx = -1;
  grupos.forEach((g, i) => {
    if (frame >= g[0].start) idx = i;
  });
  if (idx < 0) return null;
  const g = grupos[idx];
  const sig = grupos[idx + 1];
  if (frame > g[g.length - 1].end + 8 && (!sig || frame < sig[0].start)) return null;
  const s = springPreset(frame, fps, "pop", g[0].start);
  const size = 76;
  return (
    <div
      style={{
        position: "absolute",
        left: ADS.lados * u,
        right: angosto ? alto * 0.27 : ADS.lados * u,
        bottom: alto * (1 - ADS.abajo),
        display: "flex",
        justifyContent: angosto ? "flex-start" : "center",
        flexWrap: "wrap",
        alignContent: "flex-end",
        gap: `0 ${0.28 * size * u}px`,
        fontFamily: MONT,
        fontWeight: 900,
        fontSize: size * u,
        lineHeight: 1,
        letterSpacing: "-0.02em",
        textTransform: "uppercase",
        transform: `translateY(${(1 - s) * 16 * u}px) scale(${0.88 + 0.12 * s})`,
        opacity: Math.min(1, s * 2.5),
      }}
    >
      {g.map((w, i) => {
        const on = frame >= w.start && frame < w.end + 2;
        return (
          <span key={i} style={{ color: on ? C.amarillo : C.blanco, WebkitTextStroke: `${11 * u}px ${C.marino}`, paintOrder: "stroke fill", display: "inline-block" }}>
            {w.text.replace(/[.,;:¿?¡!]+/g, "")}
          </span>
        );
      })}
    </div>
  );
};

const TarjetaFinal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, alto, ancho } = useEscala();
  const a = s2f(FIN);
  if (frame < a) return null;
  const velo = arrive(frame, a, 10, "arriveGentle");
  const sTarro = springPreset(frame, fps, "pop", a + 2);
  const sTexto = springPreset(frame, fps, "pop", a + 12);
  const sBoton = springPreset(frame, fps, "pop", a + 22);
  const latido = frame >= a + 36 ? 1 + 0.045 * Math.max(0, Math.sin(((frame - a - 36) / fps) * Math.PI * 2.4)) : 1;
  const flecha = Math.sin(((frame - a) / fps) * Math.PI * 2.4);
  const w = 400 * u;
  const h = w * (2480 / 2124);
  return (
    <>
      <AbsoluteFill style={{ background: `rgba(14,31,77,${0.78 * velo})`, backdropFilter: `blur(${18 * velo}px)` }} />
      <Img
        src={staticFile("assets/mynd360-ultima-luz/tarro.png")}
        style={{
          position: "absolute",
          left: ancho / 2 - w / 2,
          top: alto * 0.455 - h,
          width: w,
          height: h,
          transform: `translateY(${(1 - sTarro) * 80 * u}px) scale(${0.8 + 0.2 * sTarro})`,
          transformOrigin: "center bottom",
          opacity: Math.min(1, sTarro * 2),
          filter: `drop-shadow(0 ${12 * u}px ${22 * u}px rgba(0,0,0,0.45))`,
        }}
      />
      <div style={{ position: "absolute", left: 0, right: 0, top: alto * 0.468, textAlign: "center", fontFamily: MONT, fontWeight: 900, fontSize: 50 * u, color: C.amarillo, transform: `scale(${0.85 + 0.15 * sTexto})`, opacity: Math.min(1, sTexto * 2) }}>
        Tu ratico de noche
      </div>
      <div style={{ position: "absolute", left: ADS.lados * u, right: ADS.lados * u, top: alto * 0.512, textAlign: "center", fontFamily: MONT, fontWeight: 800, fontSize: 34 * u, color: C.blanco, opacity: arrive(frame, a + 16, 10, "arriveGentle") }}>
        Pagas al recibir · Envío a toda Colombia · 90 días
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: alto * 0.548, display: "flex", justifyContent: "center", transform: `scale(${(0.85 + 0.15 * sBoton) * latido})`, opacity: Math.min(1, sBoton * 2.5) }}>
        <div style={{ padding: `${22 * u}px ${44 * u}px`, borderRadius: 22 * u, background: C.amarillo, color: C.marino, fontFamily: MONT, fontWeight: 900, fontSize: 46 * u, whiteSpace: "nowrap", boxShadow: `0 ${10 * u}px ${30 * u}px rgba(0,0,0,0.45)` }}>
          DA CLIC Y PÍDELO AQUÍ
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: alto * 0.618,
          width: 40 * u,
          height: 40 * u,
          marginLeft: -20 * u,
          borderRight: `${10 * u}px solid ${C.amarillo}`,
          borderBottom: `${10 * u}px solid ${C.amarillo}`,
          transform: `translateY(${flecha * 9 * u}px) rotate(45deg)`,
          opacity: Math.min(1, sBoton * 2.5),
        }}
      />
      <div style={{ position: "absolute", left: ADS.lados * u, right: ADS.lados * u, top: alto * ADS.arriba, textAlign: "center", fontFamily: MONT, fontWeight: 600, fontSize: 25 * u, lineHeight: 1.3, color: C.blanco, opacity: arrive(frame, a + 8, 12, "arriveGentle") }}>
        Suplemento dietario, no es un medicamento. Los resultados pueden variar.
      </div>
    </>
  );
};

export const Mynd360UltimaLuz: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: C.marino }}>
      {PLANOS.map((p) => (
        <Sequence key={p.src} from={s2f(p.desde)} durationInFrames={s2f(p.hasta - p.desde)}>
          <PlanoVista p={p} />
        </Sequence>
      ))}
      <Apagon />
      <Audio src={staticFile("assets/mynd360-ultima-luz/voz.wav")} />
      {CLICS.map((c) => (
        <Sequence key={c} from={s2f(c)} durationInFrames={20}>
          <Audio src={staticFile("sfx/interface/switch_001.ogg")} volume={0.5} />
        </Sequence>
      ))}

      {/* 1 · interruptor en macro (sin cara) */}
      <Chip texto="LA ÚLTIMA EN APAGAR LA LUZ" desde={0.3} hasta={2.8} y={ADS.arriba} tono="oro" />
      {/* 2 y 4 · pasillo (cara arriba): textos a media altura, a la izquierda */}
      <Chip texto="Y TU CABEZA, ENCENDIDA" desde={11.4} hasta={14.1} y={0.42} tono="oro" />
      {/* 3 · cama */}
      <Chip texto="UN TURNO QUE NO TERMINA" desde={14.4} hasta={20.0} y={ADS.arriba} />
      {/* 5 · preparación */}
      <Chip texto="1 CUCHARADA · AGUA TIBIA" desde={21.9} hasta={26.6} y={ADS.arriba} />
      <Chip texto="30 MIN ANTES DE DORMIR" desde={23.3} hasta={26.6} y={ADS.arriba} i={1} tono="oro" />
      {/* 6 · sofá */}
      <Chip texto="SABOR FRUTA TROPICAL" desde={28.9} hasta={31.6} y={0.5} tono="blanco" />
      {/* 7 · azafrán + tarro */}
      <Chip texto="MAGNESIO + AZAFRÁN" desde={31.8} hasta={37.3} y={ADS.arriba} />
      <Chip texto="SIN MELATONINA · 0 AZÚCAR" desde={32.6} hasta={37.3} y={ADS.arriba} i={1} tono="oro" />
      {/* 8 · pasillo resuelto */}
      <Chip texto="TE TOCA DESCANSAR" desde={38.6} hasta={41.3} y={0.42} tono="oro" />

      <Subtitulos />
      <TarjetaFinal />
    </AbsoluteFill>
  );
};
