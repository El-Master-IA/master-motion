import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import voz from "../data/vsl-claude-desde-cero.voz.json";
import { cue, loadWords, sfx, type Word } from "../lib/cues";
import { useEscala } from "../lib/escala";
import { FPS } from "../lib/formatos";
import { arrive, leave, springPreset, tween } from "../lib/motion";
import { marca } from "../marca/marca";

/**
 * «VslClaudeDesdeCero» · VSL de la landing www.elmasteria.com/claude-desde-cero (storyboards/VslClaudeDesdeCero.md,
 * estilo en VslClaudeDesdeCero-estilo.md, beats en VslClaudeDesdeCero.beats.json, animática aprobada con la música 1).
 * Metraje: 13 clips 3D de Higgsfield (Camila, Sofía, Alexander, Bambú). Voz de Andre a ×1,08.
 * Todo cuelga de la voz por cue(); el sonido se marca con sfx() en el gesto y la cama se arma con cama.py.
 */
const c = marca.colores;
const words = loadWords(voz);
const cu = (p: string, n = 1, edge: "start" | "end" = "start") => cue(words, p, n, FPS, edge);

// ---------- tiempos: todo cuelga de la voz ----------
const T = {
  gancho: 0,
  chats: cu("sigues"),
  hija: cu("hija"),
  cliente: cu("cliente"),
  domingo: cu("domingo"),
  ruido: cu("todo"),
  fondo: cu("veces") - 3,
  giro: cu("sola", 1, "end") + 6,
  agente: cu("ahora"),
  compra: cu("cliente", 2) - 3,
  conElla: cu("tú", 4) - 4, // «tu» también cuenta sin tilde: es la cuarta
  aprendes: cu("en"),
  cta: cu("es", 2),
};
const FIN_VOZ = Math.round(voz.duracion * FPS);
const HOLD = 54; // 1,8 s de cierre sobre la tarjeta y la marca
export const VSL_CLAUDE_DURACION = FIN_VOZ + HOLD;

// Gestos que mueven el cuadro: llegada de cada chat (vibra el celular) y los golpes.
const CHATS = [cu("contestando"), cu("mismas"), cu("preguntas")];
const GOLPES = [cu("claude"), T.cta];

// ---------- metraje: un clip por beat, con cámara viva ----------
type Clip = { n: number; desde: number; hasta: number; inicio?: number; empuje?: number; vel?: number };
const LARGO_CLIP: Record<number, number> = { 8: 7.29, 12: 9.42, 13: 9.42 };
const CLIPS: Clip[] = [
  { n: 1, desde: T.gancho, hasta: T.chats, empuje: 0.08 },
  { n: 2, desde: T.chats, hasta: T.hija },
  { n: 3, desde: T.hija, hasta: T.cliente },
  { n: 4, desde: T.cliente, hasta: T.domingo },
  { n: 5, desde: T.domingo, hasta: T.ruido },
  { n: 6, desde: T.ruido, hasta: T.fondo },
  { n: 7, desde: T.fondo, hasta: T.giro, empuje: 0.1 },
  { n: 8, desde: T.giro, hasta: T.agente, inicio: 0.95, vel: 0.8 }, // solo la entrada por la puerta: luego ella queda bajo el titular
  { n: 9, desde: T.agente, hasta: T.compra },
  { n: 10, desde: T.compra, hasta: T.conElla },
  { n: 11, desde: T.conElla, hasta: T.aprendes, empuje: 0.03 },
  { n: 12, desde: T.aprendes, hasta: T.cta },
  { n: 13, desde: T.cta, hasta: VSL_CLAUDE_DURACION, empuje: 0.04 },
];

/** Velocidad del clip para que su acción quepa en el beat (0,8–1,35, como el corte anterior). */
const velocidad = (k: Clip) => {
  if (k.vel) return k.vel;
  const disponible = (LARGO_CLIP[k.n] ?? 5.17) - (k.inicio ?? 0);
  const largo = (k.hasta - k.desde) / FPS;
  return Math.min(1.35, Math.max(0.8, disponible / largo));
};

/** Un clip con empuje lento de cámara (glide) a lo largo de su beat. */
const ClipVivo: React.FC<{ k: Clip }> = ({ k }) => {
  const f = useCurrentFrame();
  const largo = k.hasta - k.desde;
  const escala = 1 + (k.empuje ?? 0.05) * tween(f, 0, largo, "glide");
  return (
    <AbsoluteFill style={{ transform: `scale(${escala})` }}>
      <OffthreadVideo
        src={staticFile(`assets/vsl-claude-desde-cero/clips/${k.n}.mp4`)}
        muted
        playbackRate={velocidad(k)}
        startFrom={Math.round((k.inicio ?? 0) * FPS)}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
    </AbsoluteFill>
  );
};

/** Sacudida corta del cuadro (6 f) en cada gesto que la pide: amortiguada, nunca un temblor continuo. */
const sacudida = (frame: number, tiempos: number[], fuerza: number) => {
  for (const t of tiempos) {
    const d = frame - t;
    if (d >= 0 && d < 6) return { x: Math.sin(d * 2.9) * fuerza * (1 - d / 6), y: Math.cos(d * 3.7) * fuerza * 0.6 * (1 - d / 6) };
  }
  return { x: 0, y: 0 };
};

const Metraje: React.FC = () => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  const a = sacudida(frame, CHATS, 7 * u);
  const b = sacudida(frame, GOLPES, 14 * u);
  // Sonido de los cortes que cambian de lugar o de día (no todos: la mayoría del movimiento va sin sonido).
  for (const t of [T.cliente, T.domingo, T.agente, T.aprendes]) sfx(frame, "whoosh.short", t - 2, { id: "earshot/whoosh_fast/crisp", gain: -3 });
  return (
    <AbsoluteFill style={{ transform: `translate(${a.x + b.x}px, ${a.y + b.y}px) scale(1.02)` }}>
      {CLIPS.map((k) => (
        <Sequence key={k.n} from={k.desde} durationInFrames={k.hasta - k.desde}>
          <ClipVivo k={k} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

// ---------- entradas ----------
/** Entrada con spring y salida corta (60–75 % de la entrada). Devuelve null fuera de su tramo. */
const useEntrada = (desde: number, hasta = Infinity, resorte: "pop" | "snappy" | "heavy" = "pop") => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < desde || frame >= hasta) return null;
  const s = springPreset(frame, fps, resorte, desde);
  const fuera = hasta === Infinity ? 0 : leave(frame, hasta - 6, 6);
  return { s, fuera, frame, op: Math.min(1, s * 2.5) * (1 - fuera) };
};

const sombra = (u: number) => `0 ${10 * u}px ${30 * u}px rgba(0,0,0,0.45)`;

/** Placa de hora en JetBrains Mono, arriba a la izquierda. `alerta` marca el cuadro del glitch. */
const Hora: React.FC<{
  texto: string | ((frame: number) => string);
  sufijo: string;
  desde: number;
  hasta: number;
  alerta?: number;
}> = ({ texto, sufijo, desde, hasta, alerta }) => {
  const e = useEntrada(desde, hasta, "snappy");
  const { u, zona } = useEscala();
  if (!e) return null;
  const rojo = alerta !== undefined && e.frame >= alerta;
  const glitch = alerta !== undefined && e.frame >= alerta && e.frame < alerta + 8 ? (e.frame % 2 ? 1 : -1) * 6 * u : 0;
  const tinta = rojo ? c.texto : c.acento;
  return (
    <div
      style={{
        position: "absolute",
        left: zona.lados - 30 * u,
        top: zona.arriba,
        display: "flex",
        alignItems: "baseline",
        gap: 18 * u,
        padding: `${10 * u}px ${34 * u}px`,
        borderRadius: marca.radios.grande * u,
        background: `${c.fondo}EB`,
        border: `${3 * u}px solid ${tinta}`,
        boxShadow: sombra(u),
        opacity: e.op,
        transform: `translate(${(1 - e.s) * -40 * u + glitch}px, 0) scale(${0.9 + 0.1 * e.s})`,
        transformOrigin: "left center",
      }}
    >
      <span
        style={{
          fontFamily: marca.fuenteMono,
          fontWeight: 600,
          fontSize: 92 * u,
          color: tinta,
          letterSpacing: "-0.02em",
          fontVariantNumeric: "tabular-nums",
          textShadow: glitch ? `${glitch}px 0 ${c.acento}, ${-glitch}px 0 ${c.texto}` : undefined,
        }}
      >
        {typeof texto === "function" ? texto(e.frame) : texto}
      </span>
      <span style={{ fontFamily: marca.fuenteMono, fontSize: 40 * u, color: c.texto }}>{sufijo}</span>
    </div>
  );
};

/** 7:02 → 10:30 en 16 cuadros: el tiempo que se le fue al cliente. */
const minutos = (frame: number, desde: number) => {
  const p = tween(frame, desde, 16, "move");
  const m = Math.round(7 * 60 + 2 + p * (10 * 60 + 30 - (7 * 60 + 2)));
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
};

/** Burbuja de chat clara con punto lima. Entra con pop desde su lado. */
const Burbuja: React.FC<{
  texto: string;
  desde: number;
  hasta: number;
  fila?: number;
  lado?: "izq" | "der";
  y?: number;
  tono?: "claro" | "lima";
  sonido?: { role: "pop" | "bell" | "whoosh.short"; id?: string; gain?: number };
}> = ({ texto, desde, hasta, fila = 0, lado = "der", y, tono = "claro", sonido }) => {
  const frame = useCurrentFrame();
  if (sonido) sfx(frame, sonido.role, desde, { id: sonido.id, gain: sonido.gain });
  const e = useEntrada(desde, hasta, "snappy");
  const { u, zona } = useEscala();
  if (!e) return null;
  const lima = tono === "lima";
  const dir = lado === "der" ? 1 : -1;
  return (
    <div
      style={{
        position: "absolute",
        ...(lado === "der" ? { right: zona.lados - 30 * u } : { left: zona.lados - 30 * u }),
        top: (y ?? zona.arriba + 70 * u) + fila * 120 * u,
        display: "flex",
        alignItems: "center",
        gap: 20 * u,
        padding: `${20 * u}px ${36 * u}px ${20 * u}px ${28 * u}px`,
        borderRadius: marca.radios.grande * u,
        background: lima ? c.acento : `${c.texto}F5`,
        color: c.fondo,
        fontFamily: marca.fuenteTitulo,
        fontWeight: 700,
        fontSize: 46 * u,
        whiteSpace: "nowrap",
        boxShadow: sombra(u),
        opacity: e.op,
        transform: `translate(${(1 - e.s) * 60 * dir * u}px, ${(1 - e.s) * 14 * u}px) scale(${0.85 + 0.15 * e.s})`,
        transformOrigin: lado === "der" ? "right center" : "left center",
      }}
    >
      <span style={{ width: 24 * u, height: 24 * u, borderRadius: 999, background: lima ? c.fondo : c.acento, flex: "none" }} />
      {texto}
    </div>
  );
};

/** Sello que golpea: baja de 1,25 a 1 con spring pesado. */
const Sello: React.FC<{ texto: string; desde: number; hasta: number; x: number; y: number; rot?: number; size?: number }> = ({
  texto,
  desde,
  hasta,
  x,
  y,
  rot = -8,
  size = 70,
}) => {
  const frame = useCurrentFrame();
  sfx(frame, "land", desde, { id: "earshot/knock/desk", gain: 4 });
  const e = useEntrada(desde, hasta, "heavy");
  const { u } = useEscala();
  if (!e) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x * u,
        top: y * u,
        padding: `${12 * u}px ${36 * u}px`,
        border: `${8 * u}px solid ${c.acento}`,
        borderRadius: marca.radios.medio * u,
        background: `${c.fondo}B3`,
        color: c.acento,
        fontFamily: marca.fuenteTitulo,
        fontWeight: 700,
        fontSize: size * u,
        letterSpacing: "0.02em",
        textTransform: "uppercase",
        whiteSpace: "nowrap",
        opacity: Math.min(1, e.s * 4) * (1 - e.fuera),
        transform: `rotate(${rot}deg) scale(${1.25 - 0.25 * e.s})`,
      }}
    >
      {texto}
    </div>
  );
};

/** Tarjetas de «IA» que se amontonan a la derecha, una por palabra, entrando en swipe. */
const RuidoIA: React.FC<{ tiempos: number[]; hasta: number }> = ({ tiempos, hasta }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, zona } = useEscala();
  const textos = ["Curso de IA", "10 prompts", "Nueva IA", "¿Ya usas IA?"];
  tiempos.forEach((t) => sfx(frame, "whoosh.short", t, { id: "earshot/swipe/flick", gain: -2 }));
  if (frame >= hasta) return null;
  const fuera = leave(frame, hasta - 6, 6);
  return (
    <>
      {tiempos.map((t, i) => {
        if (frame < t) return null;
        const s = springPreset(frame, fps, "snappy", t);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              right: zona.lados + [0, 90, 20, 120][i] * u,
              top: zona.arriba + i * 128 * u,
              width: 420 * u,
              padding: `${24 * u}px ${30 * u}px`,
              borderRadius: marca.radios.medio * u,
              background: c.superficie,
              border: `${2 * u}px solid ${c.linea}`,
              boxShadow: sombra(u),
              opacity: Math.min(1, s * 2.5) * (1 - fuera),
              transform: `translateX(${(1 - s) * 520 * u}px) rotate(${[-4, 3, -2, 5][i] * s}deg)`,
            }}
          >
            <div style={{ fontFamily: marca.fuenteMono, fontSize: 24 * u, color: c.acento }}>IA</div>
            <div style={{ fontFamily: marca.fuenteTitulo, fontWeight: 700, fontSize: 44 * u, color: c.texto }}>{textos[i]}</div>
          </div>
        );
      })}
    </>
  );
};

/** El giro: haz lima que barre el cuadro y «Claude» que entra grande abajo a la izquierda. */
const Giro: React.FC<{ desde: number; titulo: number; hasta: number }> = ({ desde, titulo, hasta }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, zona } = useEscala();
  sfx(frame, "riser", desde, { id: "earshot/reverse_swell/cymbal", gain: -2 });
  sfx(frame, "hit", titulo, { id: "earshot/pro_sub_drop/low" });
  sfx(frame, "hit", titulo, { id: "earshot/impact/classic", gain: -9 });
  if (frame < desde || frame >= hasta) return null;
  const barrido = arrive(frame, desde, 22, "arriveSoft");
  const destello = frame >= titulo ? 1 - arrive(frame, titulo, 10, "arriveGentle") : 0;
  const s = frame >= titulo ? springPreset(frame, fps, "snappy", titulo) : 0;
  const fuera = leave(frame, hasta - 6, 6);
  return (
    <>
      <AbsoluteFill
        style={{
          background: `linear-gradient(112deg, transparent 30%, ${c.acento}40 42%, ${c.acento}55 47%, transparent 60%)`,
          mixBlendMode: "screen",
          opacity: barrido * (1 - fuera),
          transform: `translateX(${(1 - barrido) * -900 * u}px)`,
        }}
      />
      <AbsoluteFill style={{ background: c.acentoClaro, opacity: destello * 0.28 }} />
      {frame >= titulo && (
        <div
          style={{
            position: "absolute",
            left: zona.lados - 20 * u,
            top: 500 * u,
            fontFamily: marca.fuenteTitulo,
            fontWeight: 700,
            fontSize: 196 * u,
            lineHeight: 1,
            letterSpacing: "-0.04em",
            color: c.acento,
            WebkitTextStroke: `${10 * u}px ${c.fondo}`,
            paintOrder: "stroke fill",
            opacity: Math.min(1, s * 3) * (1 - fuera),
            transform: `translateY(${(1 - s) * 70 * u}px) scale(${0.9 + 0.1 * s})`,
            transformOrigin: "left bottom",
          }}
        >
          Claude
        </div>
      )}
    </>
  );
};

/** Chip «Respondido» con check, sobre el celular que contesta solo. */
const Respondido: React.FC<{ desde: number; hasta: number }> = ({ desde, hasta }) => {
  const frame = useCurrentFrame();
  sfx(frame, "pop", desde, { id: "earshot/ui_pop/soft" });
  sfx(frame, "bell", desde + 3, { id: "earshot/pro_shimmer/m1", gain: -6 });
  const e = useEntrada(desde, hasta);
  const { u, zona } = useEscala();
  if (!e) return null;
  const check = arrive(e.frame, desde + 4, 10, "arriveGentle");
  return (
    <div
      style={{
        position: "absolute",
        right: zona.lados,
        top: 470 * u,
        display: "flex",
        alignItems: "center",
        gap: 18 * u,
        padding: `${18 * u}px ${36 * u}px ${18 * u}px ${20 * u}px`,
        borderRadius: 999,
        background: c.acento,
        color: c.fondo,
        fontFamily: marca.fuenteTitulo,
        fontWeight: 700,
        fontSize: 48 * u,
        boxShadow: sombra(u),
        opacity: e.op,
        transform: `translateY(${(1 - e.s) * 30 * u}px) scale(${0.86 + 0.14 * e.s})`,
      }}
    >
      <span
        style={{
          display: "grid",
          placeItems: "center",
          width: 56 * u,
          height: 56 * u,
          borderRadius: 999,
          background: c.fondo,
          color: c.acento,
          fontSize: 36 * u,
          opacity: check,
          transform: `scale(${0.6 + 0.4 * check})`,
        }}
      >
        ✓
      </span>
      Respondido
    </div>
  );
};

/** Lo que aprendes: tres tarjetas que caen en fila arriba y luego «Regalos gratis». */
const Aprendes: React.FC<{ tiempos: number[]; regalos: number; hasta: number }> = ({ tiempos, regalos, hasta }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, zona } = useEscala();
  const textos = ["Claude desde cero", "Tu primer agente", "Tus skills"];
  tiempos.forEach((t) => {
    sfx(frame, "pop", t, { id: "earshot/ui_pop/soft" });
  });
  sfx(frame, "bell", regalos, { id: "earshot/pro_shimmer/m0", gain: -4 });
  if (frame < tiempos[0] || frame >= hasta) return null;
  const fuera = leave(frame, hasta - 6, 6);
  const sr = frame >= regalos ? springPreset(frame, fps, "pop", regalos) : 0;
  return (
    <div style={{ position: "absolute", left: zona.lados - 70 * u, top: 560 * u, width: 380 * u, display: "flex", flexDirection: "column", gap: 18 * u, alignItems: "flex-start", opacity: 1 - fuera }}>
      {textos.map((t, i) => {
        if (frame < tiempos[i]) return null;
        const s = springPreset(frame, fps, "pop", tiempos[i]);
        return (
          <div
            key={t}
            style={{
              padding: `${18 * u}px ${28 * u}px`,
              borderRadius: marca.radios.medio * u,
              background: `${c.fondo}EB`,
              border: `${3 * u}px solid ${c.acento}`,
              boxShadow: sombra(u),
              opacity: Math.min(1, s * 2.5),
              transform: `translateX(${(1 - s) * -60 * u}px) rotate(${[-2, 1, -1][i] * s}deg)`,
            }}
          >
            <div style={{ fontFamily: marca.fuenteMono, fontSize: 22 * u, color: c.acento }}>{`0${i + 1}`}</div>
            <div style={{ fontFamily: marca.fuenteTitulo, fontWeight: 700, fontSize: 34 * u, color: c.texto, whiteSpace: "nowrap" }}>{t}</div>
          </div>
        );
      })}
      {frame >= regalos && (
        <div
          style={{
            padding: `${16 * u}px ${28 * u}px`,
            borderRadius: 999,
            background: c.acento,
            color: c.fondo,
            fontFamily: marca.fuenteTitulo,
            fontWeight: 700,
            fontSize: 38 * u,
            whiteSpace: "nowrap",
            boxShadow: sombra(u),
            opacity: Math.min(1, sr * 2.5),
            transform: `rotate(${2 * sr}deg) scale(${0.86 + 0.14 * sr})`,
          }}
        >
          + Regalos gratis
        </div>
      )}
    </div>
  );
};

/** Cierre: tarjeta de fecha que sube y asienta, botón que entra en «Reserva» y flecha que late hacia abajo. */
const Cierre: React.FC<{ desde: number; boton: number; hora: number; vivo: number }> = ({ desde, boton, hora, vivo }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, zona } = useEscala();
  sfx(frame, "hit", desde, { id: "earshot/impact/classic", gain: -8 });
  sfx(frame, "pop", boton, { id: "earshot/ui_pop/soft" });
  sfx(frame, "tick", hora, { id: "earshot/fit/tick/domino", gain: 2 });
  sfx(frame, "pop", vivo, { id: "earshot/ui_pop/blip", gain: -4 });
  sfx(frame, "hit", FIN_VOZ - 6, { id: "earshot/logo_sting/soft_bloom", gain: -2 });
  if (frame < desde) return null;
  const s = springPreset(frame, fps, "heavy", desde);
  const sb = frame >= boton ? springPreset(frame, fps, "pop", boton) : 0;
  const sh = frame >= hora ? springPreset(frame, fps, "snappy", hora) : 0;
  const sv = frame >= vivo ? springPreset(frame, fps, "pop", vivo) : 0;
  // Al cierre el botón da un último latido con el sting de marca.
  const latido = frame >= FIN_VOZ - 6 ? springPreset(frame, fps, "bouncy", FIN_VOZ - 6) : 0;
  const flecha = frame >= boton + 10 ? Math.abs(Math.sin(((frame - boton - 10) / fps) * Math.PI * 1.6)) : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: zona.lados - 20 * u,
        bottom: zona.abajo,
        width: 1000 * u,
        padding: `${38 * u}px ${50 * u}px ${44 * u}px`,
        borderRadius: 32 * u,
        background: `${c.superficie}F2`,
        border: `${3 * u}px solid ${c.acento}`,
        boxShadow: sombra(u),
        opacity: Math.min(1, s * 2.5),
        transform: `translateY(${(1 - s) * 120 * u}px)`,
      }}
    >
      <div style={{ fontFamily: marca.fuenteMono, fontWeight: 600, fontSize: 30 * u, color: c.acento, letterSpacing: "0.04em" }}>CLASE EN VIVO · GRATIS · El Máster IA</div>
      <div style={{ display: "flex", alignItems: "center", gap: 28 * u }}>
        <div style={{ fontFamily: marca.fuenteTitulo, fontWeight: 700, fontSize: 112 * u, lineHeight: 1.05, color: c.texto, letterSpacing: "-0.03em" }}>Viernes 27</div>
        {frame >= vivo && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12 * u,
              padding: `${8 * u}px ${20 * u}px`,
              borderRadius: 999,
              border: `${3 * u}px solid ${c.acento}`,
              color: c.acento,
              fontFamily: marca.fuenteMono,
              fontWeight: 600,
              fontSize: 30 * u,
              opacity: Math.min(1, sv * 2.5),
              transform: `scale(${0.86 + 0.14 * sv})`,
            }}
          >
            <span style={{ width: 16 * u, height: 16 * u, borderRadius: 999, background: c.acento }} />
            EN VIVO
          </div>
        )}
      </div>
      <div
        style={{
          fontFamily: marca.fuenteTitulo,
          fontWeight: 500,
          fontSize: 52 * u,
          color: c.texto,
          opacity: Math.min(1, sh * 2.5),
          transform: `translateX(${(1 - sh) * -30 * u}px)`,
        }}
      >
        7:00 p. m. · hora Colombia
      </div>
      {frame >= boton && (
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 20 * u,
            marginTop: 26 * u,
            padding: `${16 * u}px ${40 * u}px`,
            borderRadius: 999,
            background: c.acento,
            color: c.fondo,
            fontFamily: marca.fuenteTitulo,
            fontWeight: 700,
            fontSize: 42 * u,
            opacity: Math.min(1, sb * 2.5),
            transform: `scale(${0.86 + 0.14 * sb + 0.08 * Math.sin(latido * Math.PI)})`,
            transformOrigin: "left center",
          }}
        >
          Reserva tu cupo gratis
          <span style={{ fontSize: 46 * u, display: "inline-block", transform: `translateY(${flecha * 10 * u}px)` }}>↓</span>
        </div>
      )}
    </div>
  );
};

/** Firma de marca al cierre: el panda del logo del sitio y «El Máster IA», arriba a la izquierda. */
const Firma: React.FC<{ desde: number }> = ({ desde }) => {
  const e = useEntrada(desde, Infinity, "heavy");
  const { u, zona } = useEscala();
  if (!e) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: zona.lados - 30 * u,
        top: zona.arriba - 20 * u,
        display: "flex",
        alignItems: "center",
        gap: 18 * u,
        padding: `${12 * u}px ${30 * u}px ${12 * u}px ${12 * u}px`,
        borderRadius: 999,
        background: `${c.fondo}EB`,
        border: `${3 * u}px solid ${c.acento}`,
        boxShadow: sombra(u),
        opacity: e.op,
        transform: `translateY(${(1 - e.s) * -40 * u}px)`,
      }}
    >
      <div style={{ width: 76 * u, height: 76 * u, borderRadius: 999, background: c.acentoClaro, display: "grid", placeItems: "center", overflow: "hidden" }}>
        <Img src={staticFile("assets/vsl-claude-desde-cero/panda-1.webp")} style={{ height: 70 * u, width: "auto", display: "block" }} />
      </div>
      <span style={{ fontFamily: marca.fuenteTitulo, fontWeight: 700, fontSize: 44 * u, color: c.texto, letterSpacing: "-0.02em" }}>
        El Máster <span style={{ color: c.acento }}>IA</span>
      </span>
    </div>
  );
};

// ---------- subtítulos palabra por palabra ----------
/** Whisper escribió distinto algunas palabras: se corrige el texto, no los tiempos. */
const CORREGIR: Record<number, string | null> = { 2: "11:47", 3: null, 4: null, 101: "11:47", 102: null, 103: null, 127: "tenías" };
const LIMA = new Set(["mismas", "preguntas", "hija", "tarde", "domingo", "excel", "inteligencia", "artificial", "sola", "claude", "agente", "ella", "gratis", "skills"]);
const limpia = (s: string) => s.replace(/^[¿¡«]+|[?!.,;:»]+$/g, "");
const PALABRAS: Word[] = words
  .map((w, i) => (i in CORREGIR ? (CORREGIR[i] === null ? null : { ...w, word: CORREGIR[i] as string }) : w))
  .filter((w): w is Word => w !== null);

/** Ventanas de hasta 4 palabras: corta por tamaño, puntuación o silencio. */
const VENTANAS = (() => {
  const out: Word[][] = [];
  let cur: Word[] = [];
  PALABRAS.forEach((w, i) => {
    const prev = PALABRAS[i - 1];
    if (cur.length && (cur.length >= 4 || (prev && w.start - prev.end > 0.25) || /[.,!?;:]$/.test(prev?.word ?? ""))) {
      out.push(cur);
      cur = [];
    }
    cur.push(w);
  });
  if (cur.length) out.push(cur);
  return out;
})();

/** Una ventana a la vez: entra con un spring corto y la palabra que se dice sube un punto. */
const Subtitulos: React.FC<{ hasta: number }> = ({ hasta }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, zona } = useEscala();
  if (frame >= hasta) return null;
  const t = frame / fps;
  const g = [...VENTANAS].reverse().find((v) => t >= v[0].start);
  if (!g || t > g[g.length - 1].end + 0.3) return null;
  const s = springPreset(frame, fps, "snappy", Math.round(g[0].start * fps));
  return (
    <div
      style={{
        position: "absolute",
        left: zona.lados,
        right: zona.lados,
        bottom: zona.abajo,
        display: "flex",
        justifyContent: "center",
        gap: `0 ${18 * u}px`,
        fontFamily: marca.fuenteTitulo,
        fontWeight: 700,
        fontSize: 68 * u,
        lineHeight: 1.05,
        letterSpacing: "-0.01em",
        opacity: Math.min(1, s * 3),
        transform: `translateY(${(1 - s) * 14 * u}px)`,
      }}
    >
      {g.map((w, i) => {
        const dicha = t >= w.start && t < w.end + 0.05;
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              color: LIMA.has(limpia(w.word).toLowerCase()) ? c.acento : c.texto,
              WebkitTextStroke: `${9 * u}px ${c.fondo}`,
              paintOrder: "stroke fill",
              transform: `translateY(${dicha ? -6 * u : 0}px)`,
            }}
          >
            {limpia(w.word)}
          </span>
        );
      })}
    </div>
  );
};

// ---------- pieza ----------
export const VslClaudeDesdeCero: React.FC<{ musica?: string }> = ({ musica = "musica/vsl-claude-desde-cero.mp3" }) => {
  const frame = useCurrentFrame();
  sfx(frame, "tick", 10, { id: "earshot/fit/tick/domino", gain: 6 });
  sfx(frame, "whoosh.short", cu("contestaste") - 16, { id: "earshot/pro_typing_run/blip", gain: -4 });
  sfx(frame, "glitch", cu("contestaste"));
  sfx(frame, "whoosh.long", cu("otro"), { id: "earshot/downlifter/air_fall", gain: -6 });
  return (
    <AbsoluteFill style={{ background: c.fondo, overflow: "hidden" }}>
      <Metraje />

      {/* 1 · gancho y 2 · chats */}
      <Hora texto={(f) => (f < 10 ? "11:46" : "11:47")} sufijo="p. m." desde={T.gancho} hasta={T.hija} />
      <Burbuja texto="¿precio?" desde={CHATS[0]} hasta={T.hija} fila={0} sonido={{ role: "bell", id: "earshot/notify/m2", gain: -8 }} />
      <Burbuja texto="¿tienen talla M?" desde={CHATS[1]} hasta={T.hija} fila={1} sonido={{ role: "bell", id: "earshot/notify/m2", gain: -8 }} />
      <Burbuja texto="¿hacen envíos?" desde={CHATS[2]} hasta={T.hija} fila={2} sonido={{ role: "bell", id: "earshot/notify/m2", gain: -8 }} />

      {/* 3 · hija */}
      <Burbuja texto="Mamá, ¿me ayudas con la tarea?" desde={T.hija + 4} hasta={T.cliente} lado="izq" sonido={{ role: "whoosh.short", id: "earshot/swipe/cloth", gain: -6 }} />
      <Burbuja texto="Ya voy" desde={cu("ya")} hasta={T.cliente} lado="der" y={440} sonido={{ role: "pop", id: "earshot/ui_pop/boop" }} />

      {/* 4 · cliente perdido: 7:02 corre hasta 10:30 */}
      <Hora
        texto={(f) => (f < cu("contestaste") - 16 ? "7:02" : minutos(f, cu("contestaste") - 16))}
        sufijo="a. m."
        desde={T.cliente}
        hasta={T.domingo}
        alerta={cu("contestaste")}
      />
      <Burbuja texto="Ya compré en otro lado, gracias" desde={cu("otro")} hasta={cu("tarde", 1, "end") + 6} lado="izq" y={250} />

      {/* 5 · domingo */}
      <Sello texto="Domingo" desde={T.domingo + 2} hasta={T.ruido} x={1380} y={110} />

      {/* 6 · ruido de IA */}
      <RuidoIA tiempos={[cu("inteligencia"), cu("artificial"), cu("sabes"), cu("empezar")]} hasta={T.fondo} />

      {/* 8 · giro */}
      <Giro desde={T.giro} titulo={cu("claude")} hasta={T.agente} />

      {/* 9 · agente y 10 · compra */}
      <Hora texto="11:47" sufijo="p. m." desde={T.agente + 4} hasta={T.compra} />
      <Burbuja texto="¿tienen talla M?" desde={cu("11", 2)} hasta={T.compra} sonido={{ role: "bell", id: "earshot/notify/m2", gain: -10 }} />
      <Respondido desde={cu("contesta")} hasta={T.compra} />
      <Burbuja texto="¡Listo, lo compro!" desde={cu("ya", 2) - 9} hasta={T.conElla} lado="izq" tono="lima" sonido={{ role: "bell", id: "earshot/notify/m0", gain: -6 }} />

      {/* 12 · qué aprendes */}
      <Aprendes tiempos={[cu("claude", 2), cu("creas"), cu("propias")]} regalos={cu("llevas")} hasta={T.cta} />

      {/* 13 · CTA */}
      <Cierre desde={T.cta} boton={cu("reserva")} hora={cu("noche", 2)} vivo={cu("vivo")} />
      <Sello texto="No queda grabada" desde={cu("queda")} hasta={VSL_CLAUDE_DURACION} x={1150} y={150} size={58} />

      <Firma desde={FIN_VOZ - 6} />
      <Subtitulos hasta={T.cta} />

      <Audio src={staticFile(voz.audio)} />
      {musica ? <Audio src={staticFile(musica)} /> : null}
    </AbsoluteFill>
  );
};
