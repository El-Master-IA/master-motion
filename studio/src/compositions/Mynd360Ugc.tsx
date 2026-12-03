import { loadFont as cargarMontserrat } from "@remotion/google-fonts/Montserrat";
import { AbsoluteFill, Freeze, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import voz from "../data/mynd360-ugc.voz.json";
import { ventanas } from "../components/presets/WordWindowCaption";
import type { TimedWord } from "../components/presets/KaraokeCaption";
import { useEscala } from "../lib/escala";
import { FPS } from "../lib/formatos";
import { arrive, leave, springPreset } from "../lib/motion";

/**
 * «Mynd360Ugc» · proyecto Nuskin · MYND360 NT (guion en storyboards/Mynd360Ugc.guion.md).
 * UGC 9:16 con microsituaciones: la mesa de noche de las 3:07 se ve cruda, agravada y resuelta.
 * El metraje es el corte de Higgsfield (4 clips Seedance con voz nativa); aquí van subtítulos palabra a
 * palabra, los textos de apoyo, la oferta, el CTA y la leyenda de suplemento. Todo cuelga de la voz.
 *
 * Reglas de layout (pedido de Alexander): ningún texto tapa el rostro, y todo queda dentro de la zona
 * segura de anuncios 9:16 (libre el 14 % de arriba y el 35 % de abajo). Las posiciones salen de revisar
 * plano por plano dónde está la cara (Nuskin/05-edicion/caras/grid.jpg):
 *  - arriba-izquierda solo en planos sin cara o con la cara baja (mesa de noche, acostada);
 *  - arriba-derecha en el tarro final (la cara va a la izquierda);
 *  - franja baja (52–65 %) para datos, subtítulos y CTA: ahí va el pecho, nunca la cara.
 */
const { fontFamily: MONT } = cargarMontserrat("normal", { weights: ["600", "800", "900"], subsets: ["latin"] });

// Paleta del tarro (landing mynd360nt.online) + amarillo de cita (referencia 2).
const C = { cobalto: "#1F4FB8", marino: "#0E1F4D", blanco: "#FFFFFF", amarillo: "#FFD43B" };

/** Zona segura de anuncios 9:16 (Meta/TikTok ads), más estricta que la orgánica de useEscala(). */
const ADS = { arriba: 0.14, abajo: 0.65, lados: 72 };
/** Franja baja libre de cara: datos arriba de la franja, subtítulos y CTA abajo. */
const FRANJA = { datos: 0.52, subtitulo: 0.65 };

// Palabras de Whisper corregidas contra el guion.
type W = { word: string; start: number; end: number };
const crudas = voz.words as W[];
const CORRECCIONES: Record<number, string> = { 19: "almohada,", 41: "zombi.", 96: "MYND360", 119: "azafrán." };
const palabras: W[] = crudas
  .map((w, i) => (i === 119 ? { ...w, start: crudas[118].start } : w))
  .map((w, i) => ({ ...w, word: CORRECCIONES[i] ?? w.word }))
  .filter((_, i) => i !== 118);
/** Cuadro en que empieza / termina la palabra i (índices del JSON corregido). */
const en = (i: number) => Math.round(palabras[i].start * FPS);
const finDe = (i: number) => Math.round(palabras[i].end * FPS);
/** Segundos del corte a cuadros: solo para los cortes de plano medidos en la hoja de caras. */
const corte = (s: number) => Math.round(s * FPS);

const VIDEO = Math.round(voz.duracion * FPS);
const HOLD = 45; // 1,5 s de cierre con el CTA sobre el último cuadro
export const MYND360_UGC_DURACION = VIDEO + HOLD;

// Índices tras quitar el 118 ("a" de "a zafrur").
const I = {
  martes: 65,
  jueves: 66,
  domingo: 67,
  mynd: 96,
  treinta: 104,
  magnesio: 110,
  azafran: 118,
  melatonina: 120,
  imagina: 124,
  que: 138, // "y QUE lo próximo que veas…"
  pagas: 146,
  empieza: 155,
};

// Cortes de plano medidos en el corte (Nuskin/05-edicion/caras): dónde entra una cara grande arriba.
const PLANO = {
  primerPrimerPlano: corte(4.57), // clip 1: después del plano amplio acostada entra el selfie cerrado
  cocina: corte(27.03), // clip 2: del celular en la cama pasa a la cocina (cara arriba)
  caraManana: corte(53.95), // clip 4: de la mesa de noche con la alarma al primer plano de la mañana
};

// ---------- piezas ----------

/** Cita amarilla de la microsituación, arriba-izquierda (solo en planos sin cara arriba). */
const Cita: React.FC<{ texto: string; desde: number; hasta: number }> = ({ texto, desde, hasta }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, alto } = useEscala();
  if (frame < desde || frame > hasta) return null;
  const s = springPreset(frame, fps, "snappy", desde);
  const out = leave(frame, hasta - 6, 6);
  return (
    <div
      style={{
        position: "absolute",
        left: ADS.lados * u,
        right: ADS.lados * u,
        top: alto * ADS.arriba,
        fontFamily: MONT,
        fontWeight: 900,
        fontStyle: "italic",
        fontSize: 82 * u,
        lineHeight: 1.02,
        letterSpacing: "-0.02em",
        color: C.amarillo,
        WebkitTextStroke: `${12 * u}px ${C.marino}`,
        paintOrder: "stroke fill",
        transform: `translateY(${(1 - s) * -24 * u}px) scale(${0.92 + 0.08 * s})`,
        transformOrigin: "left top",
        opacity: Math.min(1, s * 2) * (1 - out),
      }}
    >
      {texto}
    </div>
  );
};

type ChipProps = {
  texto: string;
  desde: number;
  hasta: number;
  /** Fila desde el ancla (0 = la primera). */
  i?: number;
  tono?: "cobalto" | "blanco";
  lado?: "izq" | "der";
  /** Ancla vertical en fracción del alto (por defecto, el borde de arriba de la zona de ads). */
  y?: number;
};

/** Chip de dato: pastilla con texto. Entra desde su lado con spring y sale corto. */
const Chip: React.FC<ChipProps> = ({ texto, desde, hasta, i = 0, tono = "cobalto", lado = "izq", y = ADS.arriba }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, alto } = useEscala();
  if (frame < desde || frame > hasta) return null;
  const s = springPreset(frame, fps, "pop", desde);
  const out = leave(frame, hasta - 6, 6);
  const fondo = tono === "cobalto" ? C.cobalto : C.blanco;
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
        fontSize: 44 * u,
        letterSpacing: "-0.01em",
        whiteSpace: "nowrap",
        boxShadow: `0 ${8 * u}px ${24 * u}px rgba(14,31,77,0.35)`,
        transform: `translateX(${(1 - s) * 40 * dir * u}px) scale(${0.86 + 0.14 * s})`,
        transformOrigin: lado === "izq" ? "left center" : "right center",
        opacity: Math.min(1, s * 2.5) * (1 - out),
      }}
    >
      {texto}
    </div>
  );
};

/** Subtítulo de 1–3 palabras en mayúsculas sobre el borde de la zona de ads; la palabra dicha va en amarillo. */
const Subtitulos: React.FC<{ hasta: number }> = ({ hasta }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, alto } = useEscala();
  if (frame > hasta) return null;
  const tw: TimedWord[] = palabras.map((w) => ({ text: w.word, start: Math.round(w.start * fps), end: Math.round(w.end * fps) }));
  const grupos = ventanas(tw, 3, 5);
  let idx = -1;
  grupos.forEach((g, i) => {
    if (frame >= g[0].start) idx = i;
  });
  if (idx < 0) return null;
  const g = grupos[idx];
  const fin = g[g.length - 1].end;
  const sig = grupos[idx + 1];
  if (frame > fin + 8 && (!sig || frame < sig[0].start)) return null;
  const s = springPreset(frame, fps, "pop", g[0].start);
  const size = 80;
  return (
    <div
      style={{
        position: "absolute",
        left: ADS.lados * u,
        right: ADS.lados * u,
        // El borde de abajo queda en el 65 % (si hay dos líneas, crecen hacia arriba): el 35 % inferior es de la interfaz del anuncio.
        bottom: alto * (1 - FRANJA.subtitulo),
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
          <span
            key={i}
            style={{
              color: on ? C.amarillo : C.blanco,
              WebkitTextStroke: `${11 * u}px ${C.marino}`,
              paintOrder: "stroke fill",
              display: "inline-block",
            }}
          >
            {w.text.replace(/[.,;:]+$/, "")}
          </span>
        );
      })}
    </div>
  );
};

/** Cierre: oferta y leyenda arriba-derecha (la cara está a la izquierda), botón en la franja baja. */
const Cierre: React.FC<{ desde: number; cta: number }> = ({ desde, cta }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, alto } = useEscala();
  if (frame < desde) return null;
  const sBoton = springPreset(frame, fps, "pop", cta);
  const flecha = frame >= cta ? Math.sin(((frame - cta) / fps) * Math.PI * 2.2) : 0;
  const leyenda = arrive(frame, desde + 14, 12, "arriveGentle");
  return (
    <>
      <Chip texto="Pagas al recibir" desde={desde} hasta={MYND360_UGC_DURACION} i={0} tono="blanco" lado="der" />
      <Chip texto="90 días de garantía" desde={desde + 10} hasta={MYND360_UGC_DURACION} i={1} lado="der" />
      <div
        style={{
          position: "absolute",
          right: ADS.lados * u,
          top: alto * ADS.arriba + 196 * u,
          width: 400 * u,
          padding: `${10 * u}px ${16 * u}px`,
          borderRadius: 12 * u,
          background: "rgba(14,31,77,0.72)",
          fontFamily: MONT,
          fontWeight: 600,
          fontSize: 25 * u,
          lineHeight: 1.3,
          textAlign: "right",
          color: C.blanco,
          opacity: leyenda,
        }}
      >
        Suplemento dietario, no es un medicamento. Los resultados pueden variar.
      </div>
      {frame >= cta && (
        <div
          style={{
            position: "absolute",
            left: ADS.lados * u,
            right: ADS.lados * u,
            top: alto * FRANJA.datos,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 14 * u,
            transform: `scale(${0.86 + 0.14 * sBoton})`,
            opacity: Math.min(1, sBoton * 2.5),
          }}
        >
          <div
            style={{
              padding: `${24 * u}px ${40 * u}px`,
              borderRadius: 22 * u,
              background: C.cobalto,
              color: C.blanco,
              fontFamily: MONT,
              fontWeight: 900,
              fontSize: 48 * u,
              letterSpacing: "-0.01em",
              whiteSpace: "nowrap",
              boxShadow: `0 ${10 * u}px ${30 * u}px rgba(14,31,77,0.45)`,
              border: `${4 * u}px solid ${C.blanco}`,
            }}
          >
            QUIERO DORMIR DE CORRIDO
          </div>
          <div
            style={{
              width: 40 * u,
              height: 40 * u,
              borderRight: `${10 * u}px solid ${C.blanco}`,
              borderBottom: `${10 * u}px solid ${C.blanco}`,
              transform: `translateY(${flecha * 8 * u}px) rotate(45deg)`,
              filter: `drop-shadow(0 ${2 * u}px ${6 * u}px rgba(0,0,0,0.5))`,
            }}
          />
        </div>
      )}
    </>
  );
};

// ---------- pieza ----------

/**
 * Punch-in en los primeros planos donde el mentón baja hasta el subtítulo: escala anclada abajo, así la cara
 * sube y el texto no la toca. Empieza y termina en cortes de plano medidos (scdet), por eso no se ve el salto.
 */
const PUNCH_IN = [{ desde: corte(4.57), hasta: corte(6.2), escala: 1.1 }];
const escalaVideo = (f: number) => PUNCH_IN.find((p) => f >= p.desde && f < p.hasta)?.escala ?? 1;

export const Mynd360Ugc: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: C.marino }}>
      <Sequence durationInFrames={VIDEO}>
        <AbsoluteFill style={{ transform: `scale(${escalaVideo(frame)})`, transformOrigin: "50% 100%" }}>
          <OffthreadVideo src={staticFile("assets/mynd360-ugc/corte.mp4")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </AbsoluteFill>
      </Sequence>
      {frame >= VIDEO && (
        <Freeze frame={VIDEO - 2}>
          <OffthreadVideo src={staticFile("assets/mynd360-ugc/corte.mp4")} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </Freeze>
      )}

      {/* Cruda: la mesa de noche de las 3:07 (sale antes del primer plano de la cara). */}
      <Cita texto="“Otra vez las 3:07”" desde={4} hasta={PLANO.primerPrimerPlano} />

      {/* Agravada: no es una noche. Arriba-izquierda mientras está acostada (la cara va al centro-bajo). */}
      <Chip texto="Martes" desde={en(I.martes)} hasta={PLANO.cocina} i={0} tono="blanco" />
      <Chip texto="Jueves" desde={en(I.jueves)} hasta={PLANO.cocina} i={1} tono="blanco" />
      <Chip texto="Domingo" desde={en(I.domingo)} hasta={PLANO.cocina} i={2} tono="blanco" />

      {/* Mecanismo: un dato a la vez en la franja baja (solo lo que dice la landing). */}
      <Chip texto="MYND360 NT" desde={en(I.mynd)} hasta={en(I.treinta)} tono="blanco" y={FRANJA.datos} />
      <Chip texto="30 min antes de dormir" desde={en(I.treinta)} hasta={en(I.magnesio)} y={FRANJA.datos} />
      <Chip texto="225 mg de magnesio" desde={en(I.magnesio)} hasta={en(I.azafran)} y={FRANJA.datos} />
      <Chip texto="Con azafrán" desde={en(I.azafran)} hasta={en(I.melatonina)} y={FRANJA.datos} />
      <Chip texto="Sin melatonina · 0 azúcar" desde={en(I.melatonina)} hasta={finDe(I.imagina) + 6} y={FRANJA.datos} />

      {/* Resuelta: solo mientras se ve la mesa de noche. */}
      <Cita texto="Lo próximo: la alarma" desde={en(I.que)} hasta={PLANO.caraManana} />

      {/* En la oferta los chips dicen lo mismo que la voz: sin subtítulo, para no tapar el tarro. */}
      <Subtitulos hasta={en(I.pagas) - 1} />
      <Cierre desde={en(I.pagas)} cta={en(I.empieza)} />
    </AbsoluteFill>
  );
};

// ---------- corte de 15 s (A/B de hook) ----------

/**
 * Tramos de la pieza completa, en cuadros de la pieza, cortados en bordes de palabra:
 * la mesa de noche de las 3:07 y el hook · "es martes, jueves, domingo" ·
 * "una bebida tibia que te tomas treinta minutos antes de acostarte" · oferta, CTA y hold.
 */
const TRAMOS_15 = [
  { desde: 30, hasta: finDe(12) + 2 }, // 1 s de la mesa de noche de las 3:07 y el hook hasta "…ojos abiertos."
  { desde: en(64), hasta: finDe(67) + 2 }, // "es martes, jueves, domingo."
  { desde: en(98), hasta: finDe(108) + 2 }, // "una bebida tibia… acostarte"
  { desde: en(I.pagas), hasta: VIDEO + 12 }, // oferta, "Empieza esta noche" y medio segundo de cierre
];
export const MYND360_UGC_15_DURACION = TRAMOS_15.reduce((t, x) => t + (x.hasta - x.desde), 0);

export const Mynd360Ugc15: React.FC = () => {
  let inicio = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: C.marino }}>
      {TRAMOS_15.map((t) => {
        const dur = t.hasta - t.desde;
        const nodo = (
          <Sequence key={t.desde} from={inicio} durationInFrames={dur}>
            <Sequence from={-t.desde}>
              <Mynd360Ugc />
            </Sequence>
          </Sequence>
        );
        inicio += dur;
        return nodo;
      })}
    </AbsoluteFill>
  );
};
