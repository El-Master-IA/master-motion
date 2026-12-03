import { loadFont as cargarMontserrat } from "@remotion/google-fonts/Montserrat";
import { AbsoluteFill, Audio, Img, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import voz from "../data/mynd360-cancion.voz.json";
import { ventanas } from "../components/presets/WordWindowCaption";
import type { TimedWord } from "../components/presets/KaraokeCaption";
import { useEscala } from "../lib/escala";
import { FPS } from "../lib/formatos";
import { arrive, leave, springPreset, wiggle } from "../lib/motion";

/**
 * «Mynd360Cancion» · proyecto Nuskin · MYND360 NT, storyboard A "La especia dorada" (cuento 3D cantado).
 * Base: animática de 12 clips Kling cortados al tiempo de la canción (Nuskin/05-edicion/A-animatica-v1.mp4);
 * la canción es ACE-Step (letra en Nuskin/02-guion-storyboard/A-cancion-letra-v2.txt).
 * Aquí va el montaje: subtítulos karaoke de la letra cantada, títulos por plano, el tarro REAL (recorte de la
 * foto de la landing, nunca generado) en 5 momentos, oferta, tarjeta final con el botón y la leyenda.
 *
 * Layout: zona segura de ads 9:16 (libre el 14 % de arriba y el 35 % de abajo) y ningún texto sobre la cara.
 * Caras por plano: abajo del 30 % en 1-3, 10 y 12 (títulos arriba); arriba en 4, 5 y 8 (textos a media altura,
 * sobre el cuerpo); 6, 7, 9 y 11 sin cara.
 */

const { fontFamily: MONT } = cargarMontserrat("normal", { weights: ["600", "800", "900"], subsets: ["latin"] });

const C = { cobalto: "#1F4FB8", marino: "#0E1F4D", blanco: "#FFFFFF", amarillo: "#FFD43B", oro: "#F2B544" };
const ADS = { arriba: 0.14, abajo: 0.65, lados: 72 };
const s2f = (s: number) => Math.round(s * FPS);

// Cortes de plano de la animática (segundos de la canción).
const CORTES = [0, 9.86, 20.0, 28.9, 39.04, 46.0, 52.04, 57.8, 62.84, 68.56, 79.46, 89.32, 101.5];
const FIN_CANCION = 101.5;
export const MYND360_CANCION_DURACION = s2f(110);

type W = { word: string; start: number; end: number };
// Whisper oyó "si me apuro" donde se canta "sin apuro"; el "¡Gracias!" final es alucinación sobre el outro.
const palabras: W[] = (voz.words as W[])
  .map((w, i) => (i === 125 ? { ...w, word: "sin" } : i === 126 ? null : w))
  .filter((w): w is W => w !== null && !/gracias/i.test(w.word));

// ---------- piezas ----------

/**
 * Encuadre por plano (índice = posición en CORTES). Por defecto, zoom lento 1 → 1,04 para que nada quede estático.
 * En el plano 2 la cara baja hasta la franja del subtítulo: escala anclada abajo para subirla (la boca queda
 * por encima del 57 %).
 */
const ENCUADRE: Record<number, { escala: number; origen: string }> = { 1: { escala: 1.2, origen: "50% 100%" } };
const encuadre = (f: number) => {
  const s = f / FPS;
  let i = 0;
  while (i < CORTES.length - 1 && s >= CORTES[i + 1]) i++;
  const a = CORTES[i];
  const b = CORTES[i + 1] ?? 110;
  const p = Math.min(1, Math.max(0, (s - a) / (b - a)));
  const e = ENCUADRE[i];
  return { transform: `scale(${(e?.escala ?? 1) + 0.04 * p})`, transformOrigin: e?.origen ?? "50% 45%" };
};

/** Destello cálido en los cambios de mundo (noche → azafrán, noche → amanecer). */
const Destello: React.FC<{ en: number }> = ({ en }) => {
  const frame = useCurrentFrame();
  const d = frame - s2f(en);
  if (d < -4 || d > 14) return null;
  const o = d < 0 ? (d + 4) / 4 : 1 - d / 14;
  return <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, rgba(255,226,160,${0.75 * o}), rgba(242,181,68,${0.35 * o}) 60%, rgba(242,181,68,0) 100%)` }} />;
};

type TituloProps = { texto: string; desde: number; hasta: number; y?: number; tam?: number; alinear?: "left" | "center" };
/** Título del plano: mayúsculas con contorno, entra con spring de abajo y sale corto. */
const Titulo: React.FC<TituloProps> = ({ texto, desde, hasta, y = ADS.arriba, tam = 84, alinear = "left" }) => {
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
        textAlign: alinear,
        whiteSpace: "pre-line",
        fontFamily: MONT,
        fontWeight: 900,
        fontSize: tam * u,
        lineHeight: 1.02,
        letterSpacing: "-0.02em",
        color: C.amarillo,
        WebkitTextStroke: `${12 * u}px ${C.marino}`,
        paintOrder: "stroke fill",
        transform: `translateY(${(1 - s) * 28 * u}px) scale(${0.92 + 0.08 * s})`,
        transformOrigin: alinear === "left" ? "left top" : "center top",
        opacity: Math.min(1, s * 2) * (1 - out),
      }}
    >
      {texto}
    </div>
  );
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

type TarroProps = { desde: number; hasta: number; cx: number; base: number; ancho: number; sombra?: boolean; flota?: boolean };
/** El tarro real (recorte de la foto de la landing). cx = centro en fracción del ancho; base = borde de abajo en fracción del alto. */
const Tarro: React.FC<TarroProps> = ({ desde, hasta, cx, base, ancho, sombra = true, flota = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, alto, ancho: W } = useEscala();
  const a = s2f(desde);
  const b = s2f(hasta);
  if (frame < a || frame > b) return null;
  const s = springPreset(frame, fps, "pop", a);
  const out = leave(frame, b - 8, 8);
  const w = ancho * u;
  const h = w * (564 / 478);
  const y = flota ? wiggle("tarro", frame, fps, 0.35, 6 * u) : 0;
  return (
    <div style={{ position: "absolute", left: W * cx - w / 2, top: alto * base - h, width: w, height: h, opacity: Math.min(1, s * 2) * (1 - out) }}>
      {sombra && (
        <div
          style={{
            position: "absolute",
            left: "8%",
            right: "8%",
            bottom: -h * 0.03,
            height: h * 0.08,
            borderRadius: "50%",
            background: "rgba(0,0,0,0.45)",
            filter: `blur(${10 * u}px)`,
            transform: `scaleX(${0.7 + 0.3 * s})`,
          }}
        />
      )}
      <Img
        src={staticFile("assets/mynd360-cancion/tarro.png")}
        style={{ width: "100%", height: "100%", transform: `translateY(${(1 - s) * 80 * u + y}px) scale(${0.8 + 0.2 * s})`, transformOrigin: "center bottom", filter: `drop-shadow(0 ${10 * u}px ${18 * u}px rgba(0,0,0,0.35))` }}
      />
    </div>
  );
};

/** Subtítulo karaoke de la letra cantada: 1-3 palabras, la que suena en amarillo, borde de abajo en el 65 %. */
const Subtitulos: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, alto } = useEscala();
  if (frame >= s2f(FIN_CANCION)) return null;
  const tw: TimedWord[] = palabras.map((w) => ({ text: w.word, start: Math.round(w.start * fps), end: Math.round(w.end * fps) }));
  const grupos = ventanas(tw, 3, 5);
  let idx = -1;
  grupos.forEach((g, i) => {
    if (frame >= g[0].start) idx = i;
  });
  if (idx < 0) return null;
  const g = grupos[idx];
  const sig = grupos[idx + 1];
  if (frame > g[g.length - 1].end + 10 && (!sig || frame < sig[0].start)) return null;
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

/** Tarjeta final: tarro grande, precio, condiciones, botón con flecha hacia el botón del anuncio y leyenda. */
const TarjetaFinal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, alto } = useEscala();
  const a = s2f(FIN_CANCION);
  if (frame < a) return null;
  const velo = arrive(frame, a, 12, "arriveGentle");
  const sPrecio = springPreset(frame, fps, "pop", a + 14);
  const sBoton = springPreset(frame, fps, "pop", a + 26);
  const latido = frame >= a + 40 ? 1 + 0.045 * Math.max(0, Math.sin(((frame - a - 40) / fps) * Math.PI * 2.4)) : 1;
  const flecha = Math.sin(((frame - a) / fps) * Math.PI * 2.4);
  return (
    <>
      <AbsoluteFill style={{ background: `rgba(14,31,77,${0.78 * velo})`, backdropFilter: `blur(${18 * velo}px)` }} />
      <Tarro desde={FIN_CANCION + 0.1} hasta={110.5} cx={0.5} base={0.455} ancho={430} sombra={false} />
      <div
        style={{
          position: "absolute",
          left: ADS.lados * u,
          right: ADS.lados * u,
          top: alto * 0.468,
          display: "flex",
          justifyContent: "center",
          alignItems: "baseline",
          fontFamily: MONT,
          fontWeight: 900,
          fontSize: 50 * u,
          letterSpacing: "-0.01em",
          color: C.amarillo,
          whiteSpace: "nowrap",
          transform: `scale(${0.85 + 0.15 * sPrecio})`,
          opacity: Math.min(1, sPrecio * 2),
        }}
      >
        {/* Sin precio en los creativos (pedido de Alexander): el precio vive en la landing. */}
        Tu bebida de noche
      </div>
      <div
        style={{
          position: "absolute",
          left: ADS.lados * u,
          right: ADS.lados * u,
          top: alto * 0.512,
          textAlign: "center",
          fontFamily: MONT,
          fontWeight: 800,
          fontSize: 34 * u,
          color: C.blanco,
          opacity: arrive(frame, a + 20, 10, "arriveGentle"),
        }}
      >
        Pagas al recibir · Envío a toda Colombia · 90 días
      </div>
      <div
        style={{
          position: "absolute",
          left: ADS.lados * u,
          right: ADS.lados * u,
          top: alto * 0.548,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10 * u,
          transform: `scale(${(0.85 + 0.15 * sBoton) * latido})`,
          opacity: Math.min(1, sBoton * 2.5),
        }}
      >
        <div
          style={{
            padding: `${22 * u}px ${44 * u}px`,
            borderRadius: 22 * u,
            background: C.amarillo,
            color: C.marino,
            fontFamily: MONT,
            fontWeight: 900,
            fontSize: 46 * u,
            whiteSpace: "nowrap",
            boxShadow: `0 ${10 * u}px ${30 * u}px rgba(0,0,0,0.45)`,
          }}
        >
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
      <div
        style={{
          position: "absolute",
          left: ADS.lados * u,
          right: ADS.lados * u,
          top: alto * ADS.arriba,
          textAlign: "center",
          fontFamily: MONT,
          fontWeight: 600,
          fontSize: 25 * u,
          lineHeight: 1.3,
          color: C.blanco,
          opacity: arrive(frame, a + 10, 12, "arriveGentle"),
        }}
      >
        Suplemento dietario, no es un medicamento. Los resultados pueden variar.
      </div>
    </>
  );
};

// ---------- pieza ----------

export const Mynd360Cancion: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: C.marino }}>
      <AbsoluteFill style={encuadre(frame)}>
        <OffthreadVideo src={staticFile("assets/mynd360-cancion/base.mp4")} muted />
      </AbsoluteFill>
      <Audio src={staticFile("assets/mynd360-cancion/cancion.wav")} volume={(f) => (f > s2f(108) ? Math.max(0, 1 - (f - s2f(108)) / s2f(2)) : 1)} />

      <Destello en={46.0} />
      <Destello en={89.32} />

      {/* 1-3 · la noche (cara abajo: títulos arriba) */}
      <Titulo texto="SON LAS 3:07" desde={0.4} hasta={9.6} tam={96} />
      <Titulo texto={"LA CABEZA\nNO SE APAGA"} desde={10.1} hasta={19.6} />
      <Titulo texto={"MARTES, JUEVES,\nDOMINGO…"} desde={20.2} hasta={28.6} />
      {/* 4 · cocina (cara arriba: chip a media altura sobre el cuerpo) */}
      <Chip texto="EL TERCER TINTO…" desde={33.5} hasta={38.8} y={0.47} lado="izq" tono="oro" />
      {/* 5 · "¿y si…?": aparece el producto por primera vez, a la derecha sobre el cuerpo */}
      <Tarro desde={42.8} hasta={45.9} cx={0.76} base={0.63} ancho={300} />
      {/* 6-8 · azafrán y magnesio, con el tarro presente */}
      <Titulo texto="EL ORO ROJO" desde={46.2} hasta={51.8} tam={96} />
      <Chip texto="AZAFRÁN · COSECHADO A MANO" desde={52.3} hasta={57.6} y={ADS.arriba} lado="izq" />
      <Chip texto="225 MG DE MAGNESIO" desde={58.0} hasta={62.6} y={0.44} lado="izq" />
      <Chip texto="+ AZAFRÁN" desde={58.4} hasta={62.6} y={0.44} i={1} lado="izq" tono="oro" />
      <Tarro desde={58.2} hasta={62.7} cx={0.78} base={0.63} ancho={250} />
      {/* 9 · preparación real */}
      <Titulo texto={"1 CUCHARADA\nEN AGUA TIBIA"} desde={63.0} hasta={68.4} tam={72} />
      {/* 10 · ritual en la cama */}
      <Chip texto="SIN MELATONINA" desde={68.8} hasta={79.2} y={ADS.arriba} lado="der" />
      <Chip texto="0 AZÚCAR" desde={70.6} hasta={79.2} y={ADS.arriba} i={1} lado="der" tono="blanco" />
      <Chip texto="30 MIN ANTES · SIN PANTALLA" desde={74.6} hasta={79.2} y={ADS.arriba} i={2} lado="der" tono="oro" />
      {/* 11 · el tarro protagonista sobre la mesa de noche + oferta */}
      <Tarro desde={79.6} hasta={89.2} cx={0.5} base={0.64} ancho={440} flota={false} />
      <Chip texto="PAGAS AL RECIBIR" desde={79.8} hasta={89.1} y={ADS.arriba} lado="izq" tono="oro" />
      <Chip texto="90 DÍAS DE GARANTÍA" desde={84.6} hasta={89.1} y={ADS.arriba} i={1} lado="izq" />
      {/* 12 · amanecer: el tarro queda en la mesa de noche */}
      <Titulo texto={"TU NOCHE,\nTU RITUAL"} desde={89.6} hasta={101.2} />
      <Tarro desde={90.2} hasta={101.4} cx={0.8} base={0.9} ancho={200} flota={false} />

      <Subtitulos />
      <TarjetaFinal />
    </AbsoluteFill>
  );
};
