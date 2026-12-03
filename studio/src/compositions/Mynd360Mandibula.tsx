import { loadFont as cargarMontserrat } from "@remotion/google-fonts/Montserrat";
import { AbsoluteFill, Audio, Freeze, Img, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import voz from "../data/mynd360-mandibula.voz.json";
import { ventanas } from "../components/presets/WordWindowCaption";
import type { TimedWord } from "../components/presets/KaraokeCaption";
import { useEscala } from "../lib/escala";
import { FPS } from "../lib/formatos";
import { arrive, leave, springPreset } from "../lib/motion";

/**
 * «Mynd360Mandibula» · proyecto Nuskin · MYND360 NT, video 3 "Suelta la mandíbula"
 * (Nuskin/02-guion-storyboard/video3-mandibula-storyboard-v1.md). Base: 4 clips Seedance con voz nativa
 * (presentadora 67707cc1, tarro fiel desde la referencia 2K). Aquí: subtítulos, chips, fichas de estudios reales,
 * tarro real recortado y tarjeta final con botón. Sin precio (regla de Alexander).
 *
 * Layout: zona segura de ads 9:16 (14 % arriba y 35 % abajo libres), ningún texto sobre la cara. Las caras quedan
 * en el 15–40 % del alto en casi todos los planos, así que los textos de apoyo van a media altura (40–62 %), sobre el
 * torso; solo el hook es un primerísimo plano y se sube con un punch-in anclado abajo.
 */

const { fontFamily: MONT } = cargarMontserrat("normal", { weights: ["600", "800", "900"], subsets: ["latin"] });
const C = { cobalto: "#1F4FB8", marino: "#0E1F4D", blanco: "#FFFFFF", amarillo: "#FFD43B" };
const ADS = { arriba: 0.14, abajo: 0.65, lados: 72 };
const s2f = (s: number) => Math.round(s * FPS);

const FIN_VIDEO = 50.25;
const HOLD = 3.2;
export const MYND360_MANDIBULA_DURACION = s2f(FIN_VIDEO + HOLD);

type W = { word: string; start: number; end: number };
// Whisper escribió mal estas palabras; la voz dice lo del guion.
const CORRECCIONES: Record<number, string> = { 17: "cuello", 51: "miligramos", 66: "modesta,", 74: "ensayos" };
const palabras: W[] = (voz.words as W[]).map((w, i) => (CORRECCIONES[i] ? { ...w, word: CORRECCIONES[i] } : w));

// Primerísimo plano del hook: escala anclada abajo para subir el mentón por encima del subtítulo.
const PUNCH_IN = { desde: 0, hasta: 4.5, escala: 1.15 };
// Plano de apoyo sobre "con varios ensayos…": último cuadro del clip 2 (azafrán + tarro con etiqueta).
const CORTE_AZAFRAN = { desde: 27.0, hasta: 30.16, cuadro: 30.1 };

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

type FichaProps = { desde: number; hasta: number; revista: string; titulo: string; dato: string; y?: number };
/** Ficha de estudio real (estilo Ref 3): revista y año, título abreviado y el dato tal cual. */
const Ficha: React.FC<FichaProps> = ({ desde, hasta, revista, titulo, dato, y = 0.45 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, alto } = useEscala();
  const a = s2f(desde);
  const b = s2f(hasta);
  if (frame < a || frame > b) return null;
  const s = springPreset(frame, fps, "snappy", a);
  const out = leave(frame, b - 6, 6);
  return (
    <div
      style={{
        position: "absolute",
        left: ADS.lados * u,
        right: ADS.lados * u,
        top: alto * y,
        padding: `${26 * u}px ${32 * u}px`,
        borderRadius: 26 * u,
        background: C.blanco,
        color: C.marino,
        fontFamily: MONT,
        boxShadow: `0 ${14 * u}px ${40 * u}px rgba(14,31,77,0.45)`,
        borderLeft: `${12 * u}px solid ${C.cobalto}`,
        transform: `translateY(${(1 - s) * 40 * u}px) scale(${0.94 + 0.06 * s})`,
        opacity: Math.min(1, s * 2) * (1 - out),
      }}
    >
      <div style={{ fontWeight: 800, fontSize: 28 * u, color: C.cobalto, letterSpacing: "0.02em" }}>{revista}</div>
      <div style={{ fontWeight: 600, fontSize: 30 * u, lineHeight: 1.25, marginTop: 8 * u }}>{titulo}</div>
      <div style={{ fontWeight: 900, fontSize: 40 * u, lineHeight: 1.15, marginTop: 14 * u }}>{dato}</div>
    </div>
  );
};

/**
 * Velo: fondo difuminado bajo la ficha mientras suena la frase corregida ("mejora modesta"). La voz de ese tramo
 * se regeneró con la voz clonada (Seed Audio), así que la boca no debe verse.
 */
const Velo: React.FC<{ desde: number; hasta: number }> = ({ desde, hasta }) => {
  const frame = useCurrentFrame();
  if (frame < s2f(desde) || frame > s2f(hasta)) return null;
  const o = arrive(frame, s2f(desde), 6, "arriveGentle") * (1 - leave(frame, s2f(hasta) - 6, 6));
  return <AbsoluteFill style={{ background: `rgba(14,31,77,${0.6 * o})`, backdropFilter: `blur(${26 * o}px)` }} />;
};

/** Rótulo fijo de honestidad sobre las fichas. */
const Rotulo: React.FC<{ desde: number; hasta: number }> = ({ desde, hasta }) => {
  const frame = useCurrentFrame();
  const { u, alto } = useEscala();
  if (frame < s2f(desde) || frame > s2f(hasta)) return null;
  const o = arrive(frame, s2f(desde), 8, "arriveGentle") * (1 - leave(frame, s2f(hasta) - 6, 6));
  return (
    <div
      style={{
        position: "absolute",
        left: ADS.lados * u,
        right: ADS.lados * u,
        top: alto * 0.45 - 48 * u,
        fontFamily: MONT,
        fontWeight: 800,
        fontSize: 26 * u,
        color: C.blanco,
        textShadow: `0 ${2 * u}px ${8 * u}px rgba(0,0,0,0.7)`,
        opacity: o,
      }}
    >
      ESTUDIOS SOBRE INGREDIENTES, NO SOBRE ESTE PRODUCTO
    </div>
  );
};

const Subtitulos: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, alto } = useEscala();
  if (frame >= s2f(FIN_VIDEO)) return null;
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
        right: ADS.lados * u,
        bottom: alto * (1 - ADS.abajo),
        display: "flex",
        justifyContent: "center",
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

/** Tarjeta final sobre el último cuadro congelado: tarro real, beneficio, condiciones, botón y leyenda. */
const TarjetaFinal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, alto, ancho } = useEscala();
  const a = s2f(FIN_VIDEO);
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
        src={staticFile("assets/mynd360-mandibula/tarro.png")}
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
        Suelta el día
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

export const Mynd360Mandibula: React.FC = () => {
  const frame = useCurrentFrame();
  const enPunch = frame >= s2f(PUNCH_IN.desde) && frame < s2f(PUNCH_IN.hasta);
  const video = <OffthreadVideo src={staticFile("assets/mynd360-mandibula/base.mp4")} muted />;
  // "varios ensayos" (voz regenerada): plano del azafrán con el tarro, congelado con acercamiento lento.
  const enAzafran = frame >= s2f(CORTE_AZAFRAN.desde) && frame < s2f(CORTE_AZAFRAN.hasta);
  const pAzafran = (frame - s2f(CORTE_AZAFRAN.desde)) / (s2f(CORTE_AZAFRAN.hasta) - s2f(CORTE_AZAFRAN.desde));
  return (
    <AbsoluteFill style={{ backgroundColor: C.marino }}>
      <AbsoluteFill style={{ transform: `scale(${enPunch ? PUNCH_IN.escala : enAzafran ? 1 + 0.08 * pAzafran : 1})`, transformOrigin: enAzafran ? "50% 60%" : "50% 100%" }}>
        {enAzafran ? (
          <Freeze frame={s2f(CORTE_AZAFRAN.cuadro)}>{video}</Freeze>
        ) : frame < s2f(FIN_VIDEO) ? (
          video
        ) : (
          <Freeze frame={s2f(FIN_VIDEO) - 1}>{video}</Freeze>
        )}
      </AbsoluteFill>
      {/* Voz con 3 frases corregidas (cuello, modesta, ensayos) empalmadas con la voz clonada: Nuskin/05-edicion/v3-audio-corregido.wav */}
      <Audio src={staticFile("assets/mynd360-mandibula/voz-corregida.wav")} />

      {/* espejo, mañana 1 (cruda) */}
      <Chip texto="EN GUARDIA TODA LA NOCHE" desde={7.0} hasta={9.3} y={0.45} tono="oro" />
      {/* tarro en mano */}
      <Chip texto="NO ES UN JUGO" desde={13.8} hasta={15.0} y={0.53} lado="der" />
      {/* espejo, mañana 2 (agravada) */}
      <Chip texto="EL CUERPO NO SUELTA" desde={15.2} hasta={18.2} y={0.45} tono="oro" />
      {/* estudios reales */}
      <Velo desde={23.0} hasta={25.86} />
      <Rotulo desde={18.4} hasta={25.86} />
      <Ficha desde={18.4} hasta={25.86} revista="NATURE AND SCIENCE OF SLEEP · 2025" titulo="Magnesio en adultos que reportaban dormir mal (155 participantes, ensayo con placebo)" dato="Mejora modesta" />
      <Ficha desde={27.0} hasta={30.0} y={ADS.arriba} revista="SLEEP MEDICINE · 2022 · ESTUDIO SOBRE INGREDIENTES" titulo="Metaanálisis de ensayos clínicos con azafrán" dato="Azafrán y calidad del sueño" />
      {/* preparación */}
      <Chip texto="1 CUCHARADA · AGUA TIBIA" desde={30.3} hasta={35.3} y={ADS.arriba} />
      <Chip texto="30 MIN ANTES DE DORMIR" desde={32.7} hasta={35.3} y={ADS.arriba} i={1} tono="oro" />
      {/* en la cama */}
      <Chip texto="SIN MELATONINA" desde={36.3} hasta={38.3} y={ADS.arriba} />
      <Chip texto="0 AZÚCAR" desde={37.4} hasta={38.3} y={ADS.arriba} i={1} tono="blanco" />
      <Chip texto="NOCHE A NOCHE" desde={40.9} hasta={42.1} y={0.53} tono="oro" />
      {/* espejo, mañana 3 (resuelta) */}
      <Chip texto="TU RITUAL DE NOCHE" desde={42.4} hasta={45.4} y={0.45} tono="oro" />
      {/* CTA */}
      <Chip texto="PAGAS AL RECIBIR" desde={46.8} hasta={50.2} y={0.5} lado="der" tono="oro" />
      <Chip texto="90 DÍAS DE GARANTÍA" desde={48.4} hasta={50.2} y={0.5} i={1} lado="der" />

      <Subtitulos />
      <TarjetaFinal />
    </AbsoluteFill>
  );
};
