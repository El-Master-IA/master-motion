import { loadFont as cargarCormorant } from "@remotion/google-fonts/CormorantGaramond";
import { loadFont as cargarMontserrat } from "@remotion/google-fonts/Montserrat";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ventanas } from "../components/presets/WordWindowCaption";
import type { TimedWord } from "../components/presets/KaraokeCaption";
import { useEscala } from "../lib/escala";
import { FPS } from "../lib/formatos";
import { arrive, leave, springPreset } from "../lib/motion";
import v5 from "../data/mynd360-v5.voz.json";
import v6 from "../data/mynd360-v6.voz.json";
import v7 from "../data/mynd360-v7.voz.json";
import v8 from "../data/mynd360-v8.voz.json";
import v9 from "../data/mynd360-v9.voz.json";
import v10 from "../data/mynd360-v10.voz.json";
import v11 from "../data/mynd360-v11.voz.json";
import v12 from "../data/mynd360-v12.voz.json";
import v13 from "../data/mynd360-v13.voz.json";
import v14 from "../data/mynd360-v14.voz.json";
import v15 from "../data/mynd360-v15.voz.json";

/**
 * Plantilla de anuncio por datos · proyecto Nuskin · MYND360 NT (stack barato, Nuskin/00-brief/stack-produccion.md).
 * Cada pieza es una lista de planos (clips o fotos con zoom), chips, el audio (voz o canción con sus tiempos por palabra)
 * y la tarjeta final con el tarro real y el botón. Sin precio. Textos fuera de la cara y en la zona segura de ads
 * (14 % arriba, 35 % abajo). Videos 5, 6 y 7: Nuskin/02-guion-storyboard/videos-5-6-7-storyboard-v1.md.
 */

const { fontFamily: MONT } = cargarMontserrat("normal", { weights: ["600", "800", "900"], subsets: ["latin"] });
const { fontFamily: SERIF } = cargarCormorant("normal", { weights: ["500", "600"], subsets: ["latin"] });
cargarCormorant("italic", { weights: ["500"], subsets: ["latin"] });
const C = { cobalto: "#1F4FB8", marino: "#0E1F4D", blanco: "#FFFFFF", amarillo: "#FFD43B" };
// Línea aspiracional (videos 12–15): crema sobre penumbra cálida, serif fino, sin pastillas de color.
const P = { crema: "#F3EADB", tinta: "#1E1A15", sombra: "rgba(20,16,10,0.55)" };
const ADS = { arriba: 0.14, abajo: 0.65, lados: 72 };
const s2f = (s: number) => Math.round(s * FPS);

type W = { word: string; start: number; end: number };
type Plano = { src: string; desde: number; hasta: number; velocidad?: number; zoom?: number; inicio?: number };
type ChipDef = { texto: string; desde: number; hasta: number; y: number; i?: number; lado?: "izq" | "der"; tono?: "cobalto" | "blanco" | "oro" };
type Tramo = [number, number];
type Pieza = {
  carpeta: string;
  planos: Plano[];
  chips: ChipDef[];
  palabras: W[];
  fin: number;
  total: number;
  lema: string;
  sinSubtitulos?: Tramo[];
  subtituloIzq?: Tramo[];
  /** Solo premium: subtítulo angosto a la derecha (producto a la izquierda del cuadro). */
  subtituloDer?: Tramo[];
  estilo?: "masivo" | "premium";
};

const BIB = "mynd360-ultima-luz"; // biblioteca del producto: preparación real, azafrán + tarro, tarro recortado

const en = (f: number, t: Tramo[] = []) => t.some(([a, b]) => f >= s2f(a) && f < s2f(b));

const PlanoVista: React.FC<{ p: Plano; carpeta: string }> = ({ p, carpeta }) => {
  const frame = useCurrentFrame();
  const dur = s2f(p.hasta - p.desde);
  const ruta = p.src.includes("/") ? p.src : `${carpeta}/${p.src}`;
  const src = staticFile(`assets/${ruta}`);
  if (p.src.endsWith(".png")) {
    const z = 1.09 + (p.zoom ?? 0.06) * (frame / dur);
    return <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `translateY(4%) scale(${z})`, transformOrigin: "50% 60%" }} />;
  }
  return (
    <OffthreadVideo
      src={src}
      muted
      playbackRate={p.velocidad ?? 1}
      startFrom={s2f(p.inicio ?? 0)}
      style={{ width: "100%", height: "100%", objectFit: "cover" }}
    />
  );
};

const Chip: React.FC<ChipDef> = ({ texto, desde, hasta, y, i = 0, lado = "izq", tono = "cobalto" }) => {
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

const Subtitulos: React.FC<{ pz: Pieza }> = ({ pz }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, alto } = useEscala();
  if (frame >= s2f(pz.fin) || en(frame, pz.sinSubtitulos)) return null;
  const angosto = en(frame, pz.subtituloIzq);
  const tw: TimedWord[] = pz.palabras.map((w) => ({ text: w.word, start: Math.round(w.start * fps), end: Math.round(w.end * fps) }));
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
  const size = angosto ? 62 : 76;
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

const TarjetaFinal: React.FC<{ pz: Pieza }> = ({ pz }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, alto, ancho } = useEscala();
  const a = s2f(pz.fin);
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
        src={staticFile(`assets/${BIB}/tarro.png`)}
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
        {pz.lema}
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

// ---------- piel premium (línea aspiracional) ----------

/** Rótulo: serif en cursiva, crema, sin fondo; entra con un fundido y una subida corta. */
const Rotulo: React.FC<ChipDef> = ({ texto, desde, hasta, y, lado }) => {
  const frame = useCurrentFrame();
  const { u, alto } = useEscala();
  const a = s2f(desde);
  const b = s2f(hasta);
  if (frame < a || frame > b) return null;
  const e = arrive(frame, a, 18, "arriveGentle");
  const out = leave(frame, b - 10, 10);
  return (
    <div
      style={{
        position: "absolute",
        left: ADS.lados * u,
        right: ADS.lados * u,
        top: alto * y,
        textAlign: lado === "der" ? "right" : lado === "izq" ? "left" : "center",
        fontFamily: SERIF, fontVariantNumeric: "lining-nums",
        fontStyle: "italic",
        fontWeight: 500,
        fontSize: 64 * u,
        lineHeight: 1.05,
        color: P.crema,
        textShadow: `0 ${2 * u}px ${18 * u}px ${P.sombra}`,
        transform: `translateY(${(1 - e) * 14 * u}px)`,
        opacity: e * (1 - out),
      }}
    >
      {texto}
    </div>
  );
};

/** Subtítulo premium: frase corta, serif, tamaño de lectura, sin resaltar palabra por palabra. */
const SubtituloPremium: React.FC<{ pz: Pieza }> = ({ pz }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, alto, ancho } = useEscala();
  if (frame >= s2f(pz.fin) || en(frame, pz.sinSubtitulos)) return null;
  const tw: TimedWord[] = pz.palabras.map((w) => ({ text: w.word, start: Math.round(w.start * fps), end: Math.round(w.end * fps) }));
  const grupos = ventanas(tw, 4, 7);
  let idx = -1;
  grupos.forEach((g, i) => {
    if (frame >= g[0].start) idx = i;
  });
  if (idx < 0) return null;
  const g = grupos[idx];
  const sig = grupos[idx + 1];
  if (frame > g[g.length - 1].end + 10 && (!sig || frame < sig[0].start)) return null;
  const e = arrive(frame, g[0].start, 8, "arriveGentle");
  const texto = g.map((w) => w.text).join(" ").replace(/\s+([.,;:])/g, "$1");
  const izq = en(frame, pz.subtituloIzq);
  const der = en(frame, pz.subtituloDer);
  return (
    <div
      style={{
        position: "absolute",
        left: der ? ancho * 0.46 : ADS.lados * 1.4 * u,
        right: izq ? ancho * 0.46 : ADS.lados * 1.4 * u,
        bottom: alto * (1 - ADS.abajo),
        textAlign: izq ? "left" : der ? "right" : "center",
        fontFamily: SERIF, fontVariantNumeric: "lining-nums",
        fontWeight: 600,
        fontSize: 58 * u,
        lineHeight: 1.12,
        color: P.crema,
        textShadow: `0 ${2 * u}px ${14 * u}px rgba(0,0,0,0.6), 0 0 ${3 * u}px rgba(0,0,0,0.5)`,
        opacity: e,
      }}
    >
      {texto}
    </div>
  );
};

const TarjetaPremium: React.FC<{ pz: Pieza }> = ({ pz }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, alto, ancho } = useEscala();
  const a = s2f(pz.fin);
  if (frame < a) return null;
  const velo = arrive(frame, a, 18, "arriveGentle");
  const sTarro = arrive(frame, a + 6, 22, "arriveGentle");
  const eLema = arrive(frame, a + 16, 18, "arriveGentle");
  const eCond = arrive(frame, a + 24, 16, "arriveGentle");
  const sBoton = springPreset(frame, fps, "smooth", a + 30);
  const w = 360 * u;
  const h = w * (2480 / 2124);
  return (
    <>
      <AbsoluteFill style={{ background: `rgba(24,19,13,${0.8 * velo})`, backdropFilter: `blur(${22 * velo}px)` }} />
      <Img
        src={staticFile(`assets/${BIB}/tarro.png`)}
        style={{
          position: "absolute",
          left: ancho / 2 - w / 2,
          top: alto * 0.45 - h,
          width: w,
          height: h,
          transform: `translateY(${(1 - sTarro) * 40 * u}px)`,
          opacity: sTarro,
          filter: `drop-shadow(0 ${16 * u}px ${28 * u}px rgba(0,0,0,0.5))`,
        }}
      />
      <div style={{ position: "absolute", left: ADS.lados * u, right: ADS.lados * u, top: alto * 0.462, textAlign: "center", fontFamily: SERIF, fontVariantNumeric: "lining-nums", fontStyle: "italic", fontWeight: 500, fontSize: 66 * u, lineHeight: 1.05, color: P.crema, opacity: eLema, transform: `translateY(${(1 - eLema) * 12 * u}px)` }}>
        {pz.lema}
      </div>
      <div style={{ position: "absolute", left: ADS.lados * u, right: ADS.lados * u, top: alto * 0.515, textAlign: "center", fontFamily: MONT, fontWeight: 600, fontSize: 23 * u, letterSpacing: "0.1em", textTransform: "uppercase", whiteSpace: "nowrap", color: P.crema, opacity: 0.8 * eCond }}>
        Pagas al recibir · Envío a toda Colombia · 90 días
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: alto * 0.552, display: "flex", justifyContent: "center", opacity: Math.min(1, sBoton * 2), transform: `scale(${0.94 + 0.06 * sBoton})` }}>
        <div style={{ padding: `${22 * u}px ${58 * u}px`, borderRadius: 999, background: P.crema, color: P.tinta, fontFamily: MONT, fontWeight: 800, fontSize: 34 * u, letterSpacing: "0.16em", textTransform: "uppercase", whiteSpace: "nowrap", boxShadow: `0 ${10 * u}px ${30 * u}px rgba(0,0,0,0.35)` }}>
          Da clic y pídelo aquí
        </div>
      </div>
      <div style={{ position: "absolute", left: ADS.lados * u, right: ADS.lados * u, top: alto * ADS.arriba, textAlign: "center", fontFamily: MONT, fontWeight: 600, fontSize: 23 * u, lineHeight: 1.3, color: P.crema, opacity: 0.75 * arrive(frame, a + 10, 14, "arriveGentle") }}>
        Suplemento dietario, no es un medicamento. Los resultados pueden variar.
      </div>
    </>
  );
};

/** Viñeta suave y un toque de calidez: le quita el brillo "digital" a los clips generados. */
const Grado: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(12,8,4,0.42) 100%)", mixBlendMode: "multiply" }} />
);

const crear = (pz: Pieza): React.FC =>
  function PiezaMynd() {
    const premium = pz.estilo === "premium";
    return (
      <AbsoluteFill style={{ backgroundColor: premium ? P.tinta : C.marino }}>
        {pz.planos.map((p, i) => (
          <Sequence key={i} from={s2f(p.desde)} durationInFrames={s2f(p.hasta - p.desde)}>
            <PlanoVista p={p} carpeta={pz.carpeta} />
          </Sequence>
        ))}
        {premium ? <Grado /> : null}
        <Audio src={staticFile(`assets/${pz.carpeta}/audio.wav`)} volume={(f) => (f > s2f(pz.total - 1.5) ? Math.max(0, (s2f(pz.total) - f) / s2f(1.5)) : 1)} />
        {pz.chips.map((c, i) => (premium ? <Rotulo key={i} {...c} /> : <Chip key={i} {...c} />))}
        {premium ? <SubtituloPremium pz={pz} /> : <Subtitulos pz={pz} />}
        {premium ? <TarjetaPremium pz={pz} /> : <TarjetaFinal pz={pz} />}
      </AbsoluteFill>
    );
  };

// ---------- video 5 · "Domingo en la noche" (musical, imagen real) ----------
const V5: Pieza = {
  carpeta: "mynd360-v5",
  palabras: v5.words as W[],
  fin: 36.0,
  total: 45.0,
  lema: "Esta noche es tuya",
  planos: [
    { src: "c1.mp4", desde: 0, hasta: 4.5 },
    { src: "c2.mp4", desde: 4.5, hasta: 9.8, velocidad: 0.94 },
    { src: "c3.mp4", desde: 9.8, hasta: 15.4 },
    { src: `${BIB}/preparacion.mp4`, desde: 15.4, hasta: 20.2 },
    { src: "c5.mp4", desde: 20.2, hasta: 25.4, velocidad: 0.96 },
    { src: `${BIB}/azafran.png`, desde: 25.4, hasta: 31.2 },
    { src: "c7.mp4", desde: 31.2, hasta: 45.0 },
  ],
  chips: [
    { texto: "DOMINGO EN LA NOCHE", desde: 0.4, hasta: 4.4, y: 0.45, tono: "oro" },
    { texto: "LA LISTA DEL LUNES", desde: 4.8, hasta: 9.7, y: ADS.arriba },
    { texto: "1 CUCHARADA · AGUA TIBIA", desde: 15.6, hasta: 20.1, y: ADS.arriba },
    { texto: "MAGNESIO + AZAFRÁN", desde: 20.4, hasta: 25.3, y: 0.45 },
    { texto: "SIN MELATONINA · 0 AZÚCAR", desde: 25.6, hasta: 31.1, y: ADS.arriba, tono: "oro" },
  ],
  sinSubtitulos: [[25.4, 31.2]],
  subtituloIzq: [[15.4, 20.2]],
};

// ---------- video 6 · "Brillo" (animación 3D) ----------
const V6: Pieza = {
  carpeta: "mynd360-v6",
  palabras: v6.words as W[],
  fin: 31.0,
  total: 35.5,
  lema: "Apaga a Brillo, prende tu ritual",
  planos: [
    { src: "c1.mp4", desde: 0, hasta: 3.9 },
    { src: "c2.mp4", desde: 3.9, hasta: 7.0 },
    { src: "c3.mp4", desde: 7.0, hasta: 10.1 },
    // Brillo boca abajo: solo los primeros ~3,6 s (al final vuelve a quedar de pie)
    { src: "c4.mp4", desde: 10.1, hasta: 15.5, velocidad: 0.67 },
    { src: "c5.mp4", desde: 15.5, hasta: 21.6, velocidad: 0.82 },
    { src: "c6.mp4", desde: 21.6, hasta: 28.2, velocidad: 0.9 },
    { src: "c7.mp4", desde: 28.2, hasta: 35.5 },
  ],
  chips: [
    { texto: "30 MIN ANTES: BRILLO BOCA ABAJO", desde: 12.2, hasta: 15.4, y: 0.47, tono: "oro" },
    { texto: "1 CUCHARADA · AGUA TIBIA", desde: 17.6, hasta: 21.5, y: ADS.arriba },
    { texto: "SIN MELATONINA · 0 AZÚCAR", desde: 26.2, hasta: 28.1, y: 0.47, tono: "oro" },
  ],
  subtituloIzq: [[15.5, 21.6]],
};

// ---------- video 7 · "Así se ve tu cuerpo" (anatomía 3D) ----------
const V7: Pieza = {
  carpeta: "mynd360-v7",
  palabras: v7.words as W[],
  fin: 29.0,
  total: 34.0,
  lema: "Suelta el día",
  planos: [
    { src: "c1.mp4", desde: 0, hasta: 4.0 },
    { src: "c2.mp4", desde: 4.0, hasta: 7.6 },
    { src: "rojo.png", desde: 7.6, hasta: 11.6, zoom: 0.05 },
    { src: "c3.mp4", desde: 11.6, hasta: 16.6 },
    { src: `${BIB}/preparacion.mp4`, desde: 16.6, hasta: 22.2, velocidad: 0.93 },
    { src: `${BIB}/azafran.png`, desde: 22.2, hasta: 25.6 },
    { src: "c6.mp4", desde: 25.6, hasta: 34.0 },
  ],
  chips: [
    { texto: "8 HORAS FRENTE A LA PANTALLA", desde: 0.3, hasta: 3.9, y: ADS.arriba, tono: "oro" },
    { texto: "LA TENSIÓN SE ACUESTA CONTIGO", desde: 7.8, hasta: 11.5, y: ADS.arriba },
    { texto: "MAGNESIO · FUNCIÓN MUSCULAR NORMAL", desde: 11.9, hasta: 16.5, y: ADS.arriba },
    { texto: "1 CUCHARADA · AGUA TIBIA", desde: 17.0, hasta: 22.1, y: ADS.arriba },
    { texto: "SIN MELATONINA · 0 AZÚCAR", desde: 22.3, hasta: 25.5, y: ADS.arriba, tono: "oro" },
    { texto: "AYUDA A RELAJAR", desde: 25.8, hasta: 28.9, y: ADS.arriba },
  ],
  sinSubtitulos: [[22.2, 25.6]],
  subtituloIzq: [[16.6, 22.2]],
};

// Videos 8–11: Nuskin/02-guion-storyboard/videos-8-11-guiones-humanizados.md

// ---------- video 8 · MÚSCULOS "Moto apagada" ----------
const V8: Pieza = {
  carpeta: "mynd360-v8",
  palabras: v8.words as W[],
  fin: 34.4,
  total: 38.5,
  lema: "Cansado no es relajado",
  planos: [
    { src: "c1.mp4", desde: 0, hasta: 3.7 },
    { src: "c2.mp4", desde: 3.7, hasta: 6.3 },
    { src: "c3.mp4", desde: 6.3, hasta: 11.3 },
    { src: "c2.mp4", desde: 11.3, hasta: 15.3, inicio: 2.6, velocidad: 0.8 },
    { src: "c4.mp4", desde: 15.3, hasta: 20.3 },
    { src: "c5.mp4", desde: 20.3, hasta: 24.9 },
    { src: "c6.mp4", desde: 24.9, hasta: 30.0 },
    { src: `${BIB}/azafran.png`, desde: 30.0, hasta: 33.6 },
    // manos ya abiertas en azul, en cámara lenta bajo la tarjeta final
    { src: "c6.mp4", desde: 33.6, hasta: 38.5, inicio: 3.4, velocidad: 0.3 },
  ],
  chips: [
    { texto: "10 HORAS EN LA MOTO", desde: 3.9, hasta: 6.2, y: ADS.arriba, tono: "oro" },
    { texto: "CANSADO ≠ RELAJADO", desde: 13.0, hasta: 15.2, y: ADS.arriba },
    { texto: "1 CUCHARADA · AGUA CALIENTE", desde: 16.9, hasta: 20.2, y: 0.44, lado: "der" },
    { texto: "EL CELULAR, LEJOS", desde: 22.4, hasta: 24.8, y: ADS.arriba, lado: "der" },
    { texto: "MAGNESIO · FUNCIÓN MUSCULAR NORMAL", desde: 25.1, hasta: 29.9, y: ADS.arriba },
    { texto: "SIN MELATONINA · 0 AZÚCAR", desde: 30.1, hasta: 33.5, y: ADS.arriba, tono: "oro" },
  ],
  sinSubtitulos: [[30.0, 33.6]],
  subtituloIzq: [[15.3, 20.3]],
};

// ---------- video 9 · ESQUELETO "Ni muerto" ----------
const V9: Pieza = {
  carpeta: "mynd360-v9",
  palabras: v9.words as W[],
  fin: 32.4,
  total: 36.0,
  lema: "Ritual hasta los huesos",
  planos: [
    { src: "c1.mp4", desde: 0, hasta: 3.0 },
    { src: "c2.mp4", desde: 3.0, hasta: 5.6 },
    // la almohada se deforma al final: solo los primeros ~2,5 s
    { src: "c3.mp4", desde: 5.6, hasta: 8.6, velocidad: 0.85 },
    { src: "c2.mp4", desde: 8.6, hasta: 12.0, inicio: 3.0, velocidad: 0.85 },
    { src: "c4.mp4", desde: 12.0, hasta: 17.4, velocidad: 0.93 },
    { src: `${BIB}/preparacion.mp4`, desde: 17.4, hasta: 19.8 },
    { src: "c5.mp4", desde: 19.8, hasta: 24.1 },
    { src: `${BIB}/azafran.png`, desde: 24.1, hasta: 27.9 },
    { src: "c6.mp4", desde: 27.9, hasta: 36.0, velocidad: 0.6 },
  ],
  chips: [
    { texto: "NI MUERTO PUEDO DORMIR", desde: 0.2, hasta: 2.9, y: ADS.arriba, tono: "oro" },
    { texto: "UN RITUAL, PARCE", desde: 12.2, hasta: 14.3, y: ADS.arriba, lado: "der" },
    { texto: "1 CUCHARADA · AGUA CALIENTE", desde: 14.4, hasta: 17.3, y: ADS.arriba, lado: "der" },
    { texto: "EL CELULAR, EN LA SALA", desde: 19.9, hasta: 22.5, y: ADS.arriba, lado: "der" },
    { texto: "MAGNESIO + AZAFRÁN", desde: 22.6, hasta: 24.0, y: ADS.arriba, lado: "der" },
    { texto: "SIN MELATONINA · 0 AZÚCAR", desde: 24.2, hasta: 27.8, y: ADS.arriba, tono: "oro" },
    { texto: "AYUDA A RELAJAR", desde: 28.0, hasta: 30.7, y: 0.45 },
  ],
  // el cráneo del primer plano baja hasta el 60 % del cuadro y el tarro de la cocina queda al centro
  sinSubtitulos: [[0, 3.0], [12.0, 17.4], [24.1, 27.9]],
  subtituloIzq: [[17.4, 19.8]],
};

// ---------- video 10 · PIXAR "El letrero de doña Marta" ----------
const V10: Pieza = {
  carpeta: "mynd360-v10",
  palabras: v10.words as W[],
  fin: 37.2,
  total: 41.5,
  lema: "Esta noche cerramos los dos",
  planos: [
    { src: "c1.mp4", desde: 0, hasta: 5.7, velocidad: 0.88 },
    { src: "c2.mp4", desde: 5.7, hasta: 12.7, velocidad: 0.83 },
    { src: "c3.mp4", desde: 12.7, hasta: 17.6 },
    { src: "c4.mp4", desde: 17.6, hasta: 24.4, velocidad: 0.74 },
    { src: "c5.mp4", desde: 24.4, hasta: 29.2 },
    { src: `${BIB}/azafran.png`, desde: 29.2, hasta: 33.6 },
    { src: "c6.mp4", desde: 33.6, hasta: 41.5, velocidad: 0.63 },
  ],
  chips: [
    { texto: "A LAS 9 ME APAGAN", desde: 3.0, hasta: 5.6, y: 0.45, tono: "oro" },
    { texto: "…Y VUELVE A CONTAR LA CAJA", desde: 10.7, hasta: 12.6, y: ADS.arriba },
    { texto: "1 CUCHARADA · AGUA CALIENTE", desde: 22.1, hasta: 24.3, y: 0.45 },
    { texto: "SIN CELULAR", desde: 25.9, hasta: 27.3, y: ADS.arriba, lado: "der" },
    { texto: "SIN MELATONINA · 0 AZÚCAR", desde: 29.3, hasta: 33.5, y: ADS.arriba, tono: "oro" },
  ],
  sinSubtitulos: [[29.2, 33.6]],
  subtituloIzq: [[17.6, 24.4]],
};

// ---------- video 11 · MUSICAL PIXAR "Nana pa' los grandes" ----------
const V11: Pieza = {
  carpeta: "mynd360-v11",
  palabras: v11.words as W[],
  fin: 33.6,
  total: 39.0,
  lema: "Nana pa' los grandes",
  planos: [
    { src: "c1.mp4", desde: 0, hasta: 3.4 },
    { src: "c3.mp4", desde: 3.4, hasta: 8.4 },
    { src: "c4.mp4", desde: 8.4, hasta: 12.3 },
    { src: "c1.mp4", desde: 12.3, hasta: 15.0, inicio: 3.0 },
    { src: "c2.mp4", desde: 15.0, hasta: 20.9, velocidad: 0.85 },
    { src: `${BIB}/azafran.png`, desde: 20.9, hasta: 24.6 },
    { src: "c5.mp4", desde: 24.6, hasta: 30.0 },
    { src: "c6.mp4", desde: 30.0, hasta: 39.0, velocidad: 0.55 },
  ],
  chips: [
    { texto: "1 A. M. · Y LOS APUNTES AHÍ", desde: 0.3, hasta: 3.3, y: 0.45, tono: "oro" },
    { texto: "1 CUCHARADA · AGUA CALIENTICA", desde: 3.5, hasta: 8.3, y: ADS.arriba },
    { texto: "SUELTA EL CELULAR", desde: 8.8, hasta: 12.2, y: 0.45 },
    { texto: "NANA PA' LOS GRANDES", desde: 15.1, hasta: 18.2, y: ADS.arriba, tono: "oro" },
    { texto: "MAGNESIO + AZAFRÁN", desde: 18.3, hasta: 20.8, y: ADS.arriba },
    { texto: "SIN MELATONINA · 0 AZÚCAR", desde: 21.0, hasta: 24.5, y: ADS.arriba, tono: "oro" },
    { texto: "YA, A DESCANSAR", desde: 30.0, hasta: 33.5, y: ADS.arriba },
  ],
  // tarro al centro en el plano del vapor; en el último plano la cara de Sebas queda a la altura del subtítulo
  sinSubtitulos: [[3.4, 8.4], [20.9, 24.6], [30.0, 33.6]],
};

// Videos 12–15, línea aspiracional: Nuskin/02-guion-storyboard/videos-12-15-aspiracional-v1.md

// ---------- video 12 · "La agenda tiene dueño. La noche, no." ----------
const V12: Pieza = {
  carpeta: "mynd360-v12",
  estilo: "premium",
  palabras: v12.words as W[],
  fin: 27.9,
  total: 33.5,
  lema: "La noche la decido yo",
  planos: [
    { src: "c1.mp4", desde: 0, hasta: 8.2, velocidad: 0.6 },
    { src: "c2.mp4", desde: 8.2, hasta: 11.9 },
    { src: "c3.mp4", desde: 11.9, hasta: 17.7, velocidad: 0.86 },
    { src: "c4.mp4", desde: 17.7, hasta: 23.3, velocidad: 0.9 },
    // al final del clip el vaso se vuelve copa: solo los primeros ~3 s
    { src: "c5.mp4", desde: 23.3, hasta: 27.9, velocidad: 0.65 },
    { src: "c6.mp4", desde: 27.9, hasta: 33.5, velocidad: 0.9 },
  ],
  chips: [
    { texto: "La noche la decido yo.", desde: 5.1, hasta: 8.1, y: 0.47 },
    { texto: "magnesio · azafrán", desde: 17.9, hasta: 20.8, y: ADS.arriba },
    { texto: "sin melatonina · sin azúcar", desde: 21.0, hasta: 23.2, y: ADS.arriba },
  ],
  sinSubtitulos: [[5.0, 8.2], [17.7, 23.3]],
  subtituloIzq: [[11.9, 17.7]],
};

// ---------- video 13 · "Turndown" ----------
const V13: Pieza = {
  carpeta: "mynd360-v13",
  estilo: "premium",
  palabras: v13.words as W[],
  fin: 24.0,
  total: 30.0,
  lema: "Un ritual de hotel, en casa",
  planos: [
    { src: "c1.mp4", desde: 0, hasta: 5.9, velocidad: 0.85 },
    { src: "c3.mp4", desde: 5.9, hasta: 9.2 },
    { src: "c1.mp4", desde: 9.2, hasta: 12.0, inicio: 2.2 },
    { src: "c4.mp4", desde: 12.0, hasta: 16.9 },
    { src: "c2.mp4", desde: 16.9, hasta: 20.0 },
    // c5 descartado: el vaso salió como copa con tallo (parece vino)
    { src: "c6.mp4", desde: 20.0, hasta: 30.0, velocidad: 0.5 },
  ],
  chips: [{ texto: "maracuyá y durazno · sin azúcar", desde: 17.0, hasta: 19.9, y: ADS.arriba }],
  sinSubtitulos: [[16.9, 20.0]],
  subtituloIzq: [[12.0, 16.9]],
};

// ---------- video 14 · "Ritual dorado" (film de producto, solo música) ----------
const V14: Pieza = {
  carpeta: "mynd360-v14",
  estilo: "premium",
  palabras: v14.words as W[],
  fin: 30.5,
  total: 37.5,
  lema: "Tu ritual dorado",
  planos: [
    { src: "c1.mp4", desde: 0, hasta: 5.0 },
    { src: "c2.mp4", desde: 5.0, hasta: 10.0 },
    { src: "c3.mp4", desde: 10.0, hasta: 15.0 },
    { src: "c4.mp4", desde: 15.0, hasta: 20.0 },
    { src: "c5.mp4", desde: 20.0, hasta: 25.5, velocidad: 0.75 }, // al final el tarro se corre al borde
    { src: "c6.mp4", desde: 25.5, hasta: 37.5, velocidad: 0.42 },
  ],
  chips: [
    { texto: "agua tibia", desde: 1.0, hasta: 4.7, y: ADS.arriba },
    { texto: "una cucharada", desde: 6.0, hasta: 9.7, y: ADS.arriba },
    { texto: "maracuyá · sin azúcar", desde: 11.0, hasta: 14.7, y: ADS.arriba },
    { texto: "magnesio · azafrán", desde: 16.0, hasta: 19.7, y: ADS.arriba },
    { texto: "sin melatonina", desde: 21.2, hasta: 25.2, y: ADS.arriba },
    { texto: "calma", desde: 26.4, hasta: 30.3, y: ADS.arriba },
  ],
};

// ---------- video 15 · "Después de la semana" ----------
const V15: Pieza = {
  carpeta: "mynd360-v15",
  estilo: "premium",
  palabras: v15.words as W[],
  fin: 27.0,
  total: 33.0,
  lema: "Los viernes, sin pantallas",
  planos: [
    { src: "c1.mp4", desde: 0, hasta: 8.9, velocidad: 0.56 },
    { src: "c2.mp4", desde: 8.9, hasta: 15.6, velocidad: 0.74 },
    { src: "c3.mp4", desde: 15.6, hasta: 20.0, velocidad: 0.8 }, // al final la bebida se pone naranja
    { src: "c5.mp4", desde: 20.0, hasta: 23.1 },
    { src: "c4.mp4", desde: 23.1, hasta: 27.0 },
    { src: "c6.mp4", desde: 27.0, hasta: 33.0, velocidad: 0.84 },
  ],
  chips: [{ texto: "magnesio · azafrán · sin melatonina", desde: 20.1, hasta: 23.0, y: ADS.arriba }],
  sinSubtitulos: [[20.0, 23.1]],
  subtituloDer: [[15.6, 20.0]],
};

export const Mynd360Domingo = crear(V5);
export const MYND360_DOMINGO_DURACION = s2f(V5.total);
export const Mynd360Brillo = crear(V6);
export const MYND360_BRILLO_DURACION = s2f(V6.total);
export const Mynd360Cuerpo = crear(V7);
export const MYND360_CUERPO_DURACION = s2f(V7.total);
export const Mynd360Musculos = crear(V8);
export const MYND360_MUSCULOS_DURACION = s2f(V8.total);
export const Mynd360Esqueleto = crear(V9);
export const MYND360_ESQUELETO_DURACION = s2f(V9.total);
export const Mynd360Letrero = crear(V10);
export const MYND360_LETRERO_DURACION = s2f(V10.total);
export const Mynd360Nana = crear(V11);
export const MYND360_NANA_DURACION = s2f(V11.total);
export const Mynd360Agenda = crear(V12);
export const MYND360_AGENDA_DURACION = s2f(V12.total);
export const Mynd360Turndown = crear(V13);
export const MYND360_TURNDOWN_DURACION = s2f(V13.total);
export const Mynd360Dorado = crear(V14);
export const MYND360_DORADO_DURACION = s2f(V14.total);
export const Mynd360Viernes = crear(V15);
export const MYND360_VIERNES_DURACION = s2f(V15.total);
