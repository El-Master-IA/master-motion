import { AbsoluteFill, Freeze, interpolate, OffthreadVideo, random, Sequence, useCurrentFrame } from "remotion";
import { useMemo } from "react";
import { z } from "zod";
import { Look } from "../../components/presets/Look";
import { useEscala } from "../../lib/escala";
import { arrive, leave, mix, readingHold, tween } from "../../lib/motion";
import { LogoMarca, NOMBRE, tamNombre } from "../../marca/Firma";
import { marca } from "../../marca/marca";
import { definir, resolverMedia } from "../base";

/**
 * Terminal en vivo (formato experimental). Mientras el profesor habla, la pantalla es una sesión de Claude Code
 * estilizada con la marca (una terminal propia, no la interfaz real): lo que dicta se teclea como prompt con ritmo
 * de mano, y Claude responde con pasos numerados, checks, archivos que crecen en árbol y barras de progreso, cada
 * cosa en el cuadro de su palabra. En los golpes la terminal hace punch-in sobre la última línea o se parte en dos:
 * arriba la sesión, abajo el resultado (tarjetas en escalera, un número grande o un diagrama de tres nodos).
 * Arriba el gancho que se achica a título, la cara en un círculo recortado del PiP, karaoke abajo y cierre de marca.
 *
 * Geometría en u (lienzo de 1080 × 1920). El tecleo es el único caso legítimo de máquina de escribir (AI-13).
 */

// ── Geometría ────────────────────────────────────────────────────────────────────────────────────
const PROGRESO_Y = 258;
const TITULO_Y = 282;
const VENT_X = 48;
const VENT_W = 984;
const VENT_Y = 452; // con el gancho ya chico
const VENT_Y0 = 590; // mientras el gancho está grande
const VENT_FIN = 1300; // borde de abajo con la terminal entera
const VENT_FIN_PARTIDA = 812; // borde de abajo con el panel abierto
const PANEL_Y = 840;
const PANEL_FIN = 1300;
const SUBS_Y = 1352;
const CABECERA_H = 64;
const PAD_X = 34;
const PAD_Y = 26;
const FS = 29; // cuerpo de la letra de la terminal
const FILA_H = 46;
const AVANCE = 0.6; // ancho de un carácter de JetBrains Mono, en em
const COLS = Math.floor((VENT_W - PAD_X * 2) / (FS * AVANCE)); // caracteres por renglón
const CARA_D = 214;
const CIERRE_F = 72;
const ACHICA_F = 16;
const ESCALA_TITULO = 0.6;

const C = marca.colores;
const VIDRIO = "#0A0D08"; // superficie de la ventana (sólida, sin blur: AI-22)
const BORDE = "#1E2618";
const TENUE = "#7E8A74";
const SOBRE_ACENTO = C.fondo; // la letra sobre el acento va en el negro de la marca

// ── Esquema ──────────────────────────────────────────────────────────────────────────────────────
const zPalabra = z.object({ text: z.string(), start: z.number(), end: z.number() });

const zEvento = z.discriminatedUnion("tipo", [
  z.object({
    tipo: z.literal("prompt"),
    f: z.number().describe("cuadro en que empieza a teclearse"),
    hasta: z.number().optional().describe("cuadro en que termina de teclearse; sin valor, ritmo propio"),
    texto: z.string(),
    continua: z.boolean().default(false).describe("sigue el prompt anterior en un renglón nuevo, sin el ❯"),
    prefijo: z.string().default("❯").describe("❯ para un prompt; # para un comentario"),
  }),
  z.object({
    tipo: z.literal("respuesta"),
    f: z.number(),
    texto: z.string(),
    numero: z.string().optional().describe("pastilla de acento con el número del paso (1, 2, 3…)"),
    sangria: z.number().default(0).describe("0 = línea de Claude con ●; 1 = detalle con ↳"),
    pensar: z.number().default(0).describe("cuadros de 'pensando' antes de que salga el texto"),
  }),
  z.object({ tipo: z.literal("check"), f: z.number(), texto: z.string(), sangria: z.number().default(1) }),
  z.object({ tipo: z.literal("archivo"), f: z.number(), ruta: z.string().describe("carpeta/archivo.ext: crece en árbol") }),
  z.object({ tipo: z.literal("progreso"), f: z.number(), hasta: z.number(), texto: z.string() }),
  z.object({
    tipo: z.literal("panel"),
    f: z.number(),
    hasta: z.number(),
    contenido: z.discriminatedUnion("tipo", [
      z.object({
        tipo: z.literal("tarjetas"),
        items: z.array(z.object({ num: z.string(), titulo: z.string(), sub: z.string().default(""), f: z.number() })),
      }),
      z.object({
        tipo: z.literal("numero"),
        valor: z.number(),
        desde: z.number().default(0),
        unidad: z.string().default(""),
        rotulo: z.string().default(""),
      }),
      z.object({
        tipo: z.literal("diagrama"),
        nodos: z.array(z.object({ texto: z.string(), sub: z.string().default(""), f: z.number() })).describe("2 o 3 nodos en cadena"),
      }),
    ]),
  }),
  z.object({ tipo: z.literal("punch"), f: z.number(), hasta: z.number(), escala: z.number().default(1.16) }),
  z.object({ tipo: z.literal("limpiar"), f: z.number() }),
]);
type Evento = z.infer<typeof zEvento>;

export const zPropsTerminal = z.object({
  video: z.string().default("").describe("clip ya cortado en public/; de ahí sale la cara (se usa sin sonido)"),
  cara: z
    .object({ x: z.number(), y: z.number(), w: z.number(), h: z.number() })
    .default({ x: 1477, y: 798, w: 270, h: 203 })
    .describe("rectángulo de la cara en el video fuente (1920×1080)"),
  cara_fuente: z.object({ w: z.number(), h: z.number() }).default({ w: 1920, h: 1080 }),
  cara_zoom: z.number().default(1),
  cara_tramos: z.array(z.tuple([z.number(), z.number()])).default([]).describe("tramos con cara buena; fuera se congela"),
  voz_f: z.number().default(300),
  palabras: z.array(zPalabra).default([]),
  gancho: z.array(z.string()).default(["Gancho del clip", "en dos líneas"]),
  resaltar: z.array(z.string()).default([]),
  gancho_f: z.number().default(60).describe("cuadro en que el gancho se achica a título"),
  handle: z.string().default(marca.handle),
  sesion: z
    .object({ titulo: z.string().default("claude-code"), ruta: z.string().default("~/proyecto"), bienvenida: z.string().default("sesión nueva") })
    .default({ titulo: "claude-code", ruta: "~/proyecto", bienvenida: "sesión nueva" }),
  eventos: z.array(zEvento).default([
    { tipo: "prompt", f: 20, hasta: 110, texto: "Ayúdame a dividir esto en tres prompts.", continua: false, prefijo: "❯" },
    { tipo: "respuesta", f: 130, texto: "Va. Lo divido en 3 pasos:", sangria: 0, pensar: 14 },
    { tipo: "check", f: 170, texto: "Investigación", sangria: 1 },
    { tipo: "check", f: 190, texto: "Estrategia", sangria: 1 },
    { tipo: "check", f: 212, texto: "Construcción", sangria: 1 },
  ]),
});
export type PropsTerminal = z.infer<typeof zPropsTerminal>;

// ── Filas: la sesión se arma como una lista de renglones con su cuadro de entrada ───────────────
type Fila =
  | { k: "bienvenida"; inicio: number; texto: string; ruta: string }
  | { k: "prompt"; inicio: number; texto: string; tiempos: number[]; primera: boolean; prefijo: string; ultimo: number }
  | { k: "respuesta"; inicio: number; texto: string; numero?: string; sangria: number; sale: number; primera: boolean }
  | { k: "check"; inicio: number; texto: string; sangria: number }
  | { k: "archivo"; inicio: number; carpeta: string; nombre: string; nuevaCarpeta: boolean; hermanos: number[] }
  | { k: "progreso"; inicio: number; hasta: number; texto: string }
  | { k: "espacio"; inicio: number };

type Epoca = { desde: number; hasta: number; filas: Fila[] };

/** Parte un texto en renglones de `cols` caracteres sin cortar palabras. */
const partir = (texto: string, cols: number) => {
  const renglones: string[] = [];
  let actual = "";
  for (const palabra of texto.split(" ")) {
    const prueba = actual ? `${actual} ${palabra}` : palabra;
    if (prueba.length > cols && actual) {
      renglones.push(actual);
      actual = palabra;
    } else actual = prueba;
  }
  if (actual) renglones.push(actual);
  return renglones;
};

/**
 * Cuadro en que aparece cada carácter de un prompt: ritmo de mano (ráfagas dentro de la palabra, pausa en el
 * espacio, más pausa en la puntuación, jitter determinista) estirado para caber entre `f` y `hasta`.
 */
const ritmo = (texto: string, f: number, hasta: number | undefined, semilla: string) => {
  const pesos = [...texto].map((ch, i) => {
    const j = 0.55 + random(`${semilla}-${i}`) * 0.9;
    if (ch === " ") return 1.6 + j;
    if (/[.,:;!?]/.test(ch)) return 3.5 + j * 2;
    return j;
  });
  const total = pesos.reduce((a, b) => a + b, 0);
  const dur = hasta !== undefined ? Math.max(4, hasta - f) : Math.round(total * 1.25);
  let acc = 0;
  return pesos.map((p) => {
    acc += p;
    return f + (acc / total) * dur;
  });
};

const construir = (eventos: Evento[], sesion: PropsTerminal["sesion"], fin: number): Epoca[] => {
  const orden = [...eventos].sort((a, b) => a.f - b.f);
  const epocas: Epoca[] = [{ desde: 0, hasta: fin, filas: [{ k: "bienvenida", inicio: 8, texto: sesion.bienvenida, ruta: sesion.ruta }] }];
  const carpetas = new Map<string, number[]>();
  let ultimaK: Fila["k"] | null = "bienvenida";
  orden.forEach((ev, n) => {
    const epoca = epocas[epocas.length - 1];
    const filas = epoca.filas;
    const separar = (k: Fila["k"]) => {
      // Un renglón en blanco al cambiar de quien habla (tú ↔ Claude), como en una consola de verdad.
      const habla = (x: Fila["k"] | null) => (x === "prompt" ? "tu" : x === null || x === "bienvenida" ? "nadie" : "claude");
      if (ultimaK !== null && habla(ultimaK) !== habla(k)) filas.push({ k: "espacio", inicio: ev.f });
      ultimaK = k;
    };
    switch (ev.tipo) {
      case "prompt": {
        if (!ev.continua) separar("prompt");
        const renglones = partir(ev.texto, COLS - 2);
        const tiempos = ritmo(renglones.join(" "), ev.f, ev.hasta, `p${n}`);
        let c = 0;
        renglones.forEach((r, i) => {
          const t = tiempos.slice(c, c + r.length);
          c += r.length + 1;
          filas.push({ k: "prompt", inicio: Math.floor(t[0] ?? ev.f), texto: r, tiempos: t, primera: i === 0 && !ev.continua, prefijo: ev.prefijo, ultimo: tiempos[tiempos.length - 1] ?? ev.f });
        });
        break;
      }
      case "respuesta": {
        separar("respuesta");
        const ancho = COLS - 3 - (ev.sangria > 0 ? 2 : 0) - (ev.numero ? ev.numero.length + 2 : 0);
        partir(ev.texto, ancho).forEach((r, i) =>
          filas.push({ k: "respuesta", inicio: ev.f + i * 3, texto: r, numero: i === 0 ? ev.numero : undefined, sangria: ev.sangria, sale: ev.f + ev.pensar + i * 3, primera: i === 0 }),
        );
        break;
      }
      case "check":
        separar("check");
        filas.push({ k: "check", inicio: ev.f, texto: ev.texto, sangria: ev.sangria });
        break;
      case "archivo": {
        separar("archivo");
        const corte = ev.ruta.lastIndexOf("/");
        const carpeta = corte >= 0 ? ev.ruta.slice(0, corte + 1) : "";
        const nombre = ev.ruta.slice(corte + 1);
        const lista = carpetas.get(carpeta) ?? [];
        lista.push(ev.f);
        carpetas.set(carpeta, lista);
        filas.push({ k: "archivo", inicio: ev.f, carpeta, nombre, nuevaCarpeta: lista.length === 1, hermanos: lista });
        break;
      }
      case "progreso":
        separar("progreso");
        filas.push({ k: "progreso", inicio: ev.f, hasta: ev.hasta, texto: ev.texto });
        break;
      case "limpiar":
        epoca.hasta = ev.f;
        epocas.push({ desde: ev.f, hasta: fin, filas: [] });
        ultimaK = null;
        break;
      default:
        break;
    }
  });
  return epocas;
};

/** Alto de cada fila (la de bienvenida ocupa dos renglones). */
const altoFila = (f: Fila) => (f.k === "bienvenida" ? FILA_H * 2 + 14 : f.k === "espacio" ? FILA_H * 0.55 : f.k === "progreso" ? FILA_H + 6 : FILA_H);

// ── Piezas de la terminal ────────────────────────────────────────────────────────────────────────
const Check: React.FC<{ inicio: number; tam: number }> = ({ inicio, tam }) => {
  const frame = useCurrentFrame();
  const p = arrive(frame, inicio, 9, "arriveGentle");
  const largo = 30;
  return (
    <svg width={tam} height={tam} viewBox="0 0 24 24" style={{ display: "block" }}>
      <rect x={1.5} y={1.5} width={21} height={21} rx={6} fill={C.acento} opacity={Math.min(1, p * 2)} />
      <path d="M6.5 12.5 L10.4 16.2 L17.8 8.2" fill="none" stroke={SOBRE_ACENTO} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={largo} strokeDashoffset={largo * (1 - p)} />
    </svg>
  );
};

const Punto: React.FC = () => <span style={{ display: "inline-block", width: FS * 0.42, height: FS * 0.42, borderRadius: "50%", background: C.acento, margin: `0 ${FS * 0.55}px ${FS * 0.08}px ${FS * 0.08}px` }} />;

/** Indicador de 'pensando': un arco que gira y tres puntos que se encienden por turnos. */
const Pensando: React.FC<{ desde: number }> = ({ desde }) => {
  const frame = useCurrentFrame();
  const t = frame - desde;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 14, color: TENUE }}>
      <span
        style={{
          width: FS * 0.62,
          height: FS * 0.62,
          borderRadius: "50%",
          border: `3px solid ${BORDE}`,
          borderTopColor: C.acento,
          transform: `rotate(${t * 24}deg)`,
          display: "inline-block",
        }}
      />
      <span>
        pensando
        {[0, 1, 2].map((i) => (
          <span key={i} style={{ opacity: Math.floor(t / 5) % 4 > i ? 1 : 0.25 }}>
            .
          </span>
        ))}
      </span>
    </span>
  );
};

const VistaFila: React.FC<{ fila: Fila; cursorHasta: number }> = ({ fila, cursorHasta }) => {
  const frame = useCurrentFrame();
  const entra = arrive(frame, fila.inicio, 8, "arriveGentle");
  const base: React.CSSProperties = { height: altoFila(fila), display: "flex", alignItems: "center", whiteSpace: "pre", fontSize: FS };
  const subida = { opacity: Math.min(1, entra * 1.4), transform: `translateY(${(1 - entra) * 10}px)` };
  switch (fila.k) {
    case "espacio":
      return <div style={{ height: altoFila(fila) }} />;
    case "bienvenida": {
      const p2 = arrive(frame, fila.inicio + 6, 10, "arriveGentle");
      return (
        <div style={{ ...base, display: "block", ...subida }}>
          <div style={{ height: FILA_H, display: "flex", alignItems: "center", gap: 14 }}>
            <span style={{ width: 14, height: 14, background: C.acento, borderRadius: 3, display: "inline-block" }} />
            <span style={{ color: C.texto, fontWeight: 600 }}>{marca.nombre}</span>
            <span style={{ color: TENUE }}>· {fila.texto}</span>
          </div>
          <div style={{ height: FILA_H, display: "flex", alignItems: "center", color: TENUE, opacity: p2 }}>
            <span>{`  cwd  ${fila.ruta}`}</span>
          </div>
        </div>
      );
    }
    case "prompt": {
      const n = fila.tiempos.filter((t) => t <= frame).length;
      const escribiendo = frame < fila.ultimo + 3;
      const conCursor = n > 0 && (n < fila.texto.length || (frame >= fila.ultimo - 1 && frame < cursorHasta));
      const parpadeo = escribiendo || Math.floor((frame - fila.ultimo) / 15) % 2 === 0;
      const comentario = fila.prefijo === "#";
      return (
        <div style={{ ...base, color: comentario ? TENUE : C.texto, background: comentario ? undefined : C.superficie, margin: "0 -14px", padding: "0 14px", fontStyle: comentario ? "italic" : undefined }}>
          <span style={{ color: C.acento, fontStyle: "normal", fontWeight: 600 }}>{fila.primera ? `${fila.prefijo} ` : "  "}</span>
          {fila.texto.slice(0, n)}
          {conCursor ? <span style={{ display: "inline-block", width: FS * AVANCE, height: FS * 1.12, background: C.acento, opacity: parpadeo ? 0.9 : 0, marginLeft: 2 }} /> : null}
        </div>
      );
    }
    case "respuesta": {
      if (frame < fila.sale) return <div style={{ ...base, ...subida }}>{fila.primera ? <Pensando desde={fila.inicio} /> : null}</div>;
      const sale = arrive(frame, fila.sale, 8, "arriveGentle");
      const conNumero = Boolean(fila.numero);
      return (
        <div style={{ ...base, color: C.texto, opacity: Math.min(1, sale * 1.4), transform: `translateY(${(1 - sale) * 10}px)` }}>
          {fila.sangria > 0 ? <span style={{ color: TENUE }}>{"   ↳ "}</span> : fila.primera && !conNumero ? <Punto /> : <span>{"   "}</span>}
          {conNumero ? (
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                minWidth: FS * 1.2,
                height: FS * 1.25,
                padding: "0 8px",
                marginRight: 16,
                borderRadius: 8,
                background: C.acento,
                color: SOBRE_ACENTO,
                fontWeight: 600,
                transform: `scale(${0.85 + 0.15 * sale})`,
              }}
            >
              {fila.numero}
            </span>
          ) : null}
          <span style={{ fontWeight: conNumero ? 600 : 400, color: fila.sangria > 0 ? "#D7E6C8" : C.texto }}>{fila.texto}</span>
        </div>
      );
    }
    case "check":
      return (
        <div style={{ ...base, color: "#D7E6C8", ...subida }}>
          <span>{" ".repeat(fila.sangria * 3)}</span>
          <span style={{ marginRight: 16 }}>
            <Check inicio={fila.inicio} tam={FS * 1.05} />
          </span>
          {fila.texto}
        </div>
      );
    case "archivo": {
      // └─ para el último hermano visible de la carpeta; ├─ cuando ya salió otro debajo.
      const hayOtro = fila.hermanos.some((t) => t > fila.inicio && t <= frame);
      const nuevo = 1 - tween(frame, fila.inicio + 28, 14, "arriveGentle");
      return (
        <div style={{ ...base, ...subida }}>
          <span style={{ color: TENUE }}>{`   ${hayOtro ? "├─" : "└─"} `}</span>
          <span style={{ color: TENUE }}>{fila.carpeta}</span>
          <span style={{ color: C.texto, fontWeight: 600 }}>{fila.nombre}</span>
          <span
            style={{
              marginLeft: 16,
              fontSize: FS * 0.72,
              padding: "2px 10px",
              borderRadius: 6,
              border: `2px solid ${C.acento}`,
              color: C.acento,
              opacity: 0.35 + 0.65 * nuevo,
            }}
          >
            + nuevo
          </span>
        </div>
      );
    }
    case "progreso": {
      const dur = Math.max(6, fila.hasta - fila.inicio);
      // Avance a saltos, como un proceso real: 18 bloques con pasos de distinta duración (AI-11).
      const bruto = tween(frame, fila.inicio, dur, "glide");
      const bloques = 18;
      const salto = (i: number) => (i + random(`prog-${fila.inicio}-${i}`) * 0.8) / bloques;
      let lleno = 0;
      for (let i = 0; i < bloques; i++) if (bruto >= salto(i) || bruto >= 1) lleno = i + 1;
      const listo = frame >= fila.hasta;
      return (
        <div style={{ ...base, color: TENUE, gap: 14, ...subida }}>
          <span>{"   "}</span>
          <span style={{ minWidth: FS * AVANCE * 22 }}>{fila.texto}</span>
          <span style={{ display: "inline-flex", gap: 3 }}>
            {Array.from({ length: bloques }, (_, i) => (
              <span key={i} style={{ width: 11, height: FS * 0.7, borderRadius: 2, background: i < lleno ? C.acento : BORDE }} />
            ))}
          </span>
          <span style={{ color: listo ? C.acento : C.texto, minWidth: FS * AVANCE * 4, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
            {`${Math.round((lleno / bloques) * 100)}%`}
          </span>
        </div>
      );
    }
  }
};

// ── Panel de resultado (pantalla partida) ────────────────────────────────────────────────────────
type EvPanel = Extract<Evento, { tipo: "panel" }>;

const Tarjetas: React.FC<{ items: Extract<EvPanel["contenido"], { tipo: "tarjetas" }>["items"]; alto: number }> = ({ items, alto }) => {
  const frame = useCurrentFrame();
  const h = Math.min(132, (alto - (items.length - 1) * 14) / items.length);
  const activo = items.reduce((a, it, i) => (frame >= it.f ? i : a), -1);
  return (
    <div style={{ position: "relative", height: alto }}>
      {items.map((it, i) => {
        const p = arrive(frame, it.f, 12, "arriveSoft");
        if (p <= 0) return null;
        const sangria = i * 92; // escalera: cada paso entra un poco más a la derecha
        const on = i === activo;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: sangria,
              right: (items.length - 1 - i) * 30,
              top: i * (h + 14),
              height: h,
              borderRadius: 16,
              background: on ? C.superficie : VIDRIO,
              border: `2px solid ${on ? C.acento : BORDE}`,
              display: "flex",
              alignItems: "center",
              gap: 28,
              padding: "0 30px",
              opacity: Math.min(1, p * 1.5),
              transform: `translateX(${(1 - p) * 60}px)`,
            }}
          >
            <span style={{ fontFamily: marca.fuenteTitulo, fontWeight: 700, fontSize: h * 0.62, lineHeight: 1, color: on ? C.acento : TENUE, fontVariantNumeric: "tabular-nums" }}>{it.num}</span>
            <span style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span style={{ fontFamily: marca.fuenteTitulo, fontWeight: 700, fontSize: 46, letterSpacing: "-0.015em", color: C.texto, lineHeight: 1.05 }}>{it.titulo}</span>
              {it.sub ? <span style={{ fontFamily: marca.fuenteMono, fontSize: 25, color: TENUE }}>{it.sub}</span> : null}
            </span>
          </div>
        );
      })}
    </div>
  );
};

const Numero: React.FC<{ c: Extract<EvPanel["contenido"], { tipo: "numero" }>; f: number; alto: number }> = ({ c, f, alto }) => {
  const frame = useCurrentFrame();
  const cuenta = arrive(frame, f + 4, 22, "arriveSoft");
  const rot = arrive(frame, f + 14, 12, "arriveSoft");
  const valor = Math.round(mix(cuenta, c.desde, c.valor));
  return (
    <div style={{ height: alto, display: "flex", alignItems: "center", gap: 40 }}>
      <span style={{ fontFamily: marca.fuenteTitulo, fontWeight: 700, fontSize: 330, lineHeight: 0.8, letterSpacing: "-0.05em", color: C.acento, fontVariantNumeric: "tabular-nums" }}>
        {valor}
        {c.unidad ? <span style={{ fontSize: "0.3em", marginLeft: 12 }}>{c.unidad}</span> : null}
      </span>
      <span
        style={{
          fontFamily: marca.fuenteTitulo,
          fontWeight: 700,
          fontSize: 62,
          lineHeight: 1.04,
          letterSpacing: "-0.02em",
          color: C.texto,
          whiteSpace: "pre-line",
          opacity: Math.min(1, rot * 1.5),
          transform: `translateY(${(1 - rot) * 24}px)`,
        }}
      >
        {c.rotulo}
      </span>
    </div>
  );
};

const Diagrama: React.FC<{ nodos: Extract<EvPanel["contenido"], { tipo: "diagrama" }>["nodos"]; alto: number }> = ({ nodos, alto }) => {
  const frame = useCurrentFrame();
  const n = nodos.length;
  const flecha = 70;
  const w = (VENT_W - (n - 1) * flecha) / n;
  const hNodo = 190;
  const y0 = (alto - hNodo) / 2;
  return (
    <div style={{ position: "relative", height: alto }}>
      {nodos.map((nodo, i) => {
        const p = arrive(frame, nodo.f, 12, "arriveSoft");
        const x = i * (w + flecha);
        const ultimo = i === n - 1;
        const trazo = i > 0 ? tween(frame, nodo.f - 6, 10, "move") : 0;
        return (
          <div key={i}>
            {i > 0 ? (
              <svg style={{ position: "absolute", left: x - flecha, top: y0 + hNodo / 2 - 20, width: flecha, height: 40, overflow: "visible" }}>
                <path d={`M 8 20 L ${flecha - 10} 20`} stroke={C.acento} strokeWidth={4} strokeLinecap="round" strokeDasharray={flecha} strokeDashoffset={flecha * (1 - trazo)} />
                <path d={`M ${flecha - 22} 9 L ${flecha - 9} 20 L ${flecha - 22} 31`} fill="none" stroke={C.acento} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" opacity={trazo >= 0.95 ? 1 : 0} />
              </svg>
            ) : null}
            {p > 0 ? (
              <div
                style={{
                  position: "absolute",
                  left: x,
                  top: y0,
                  width: w,
                  height: hNodo,
                  borderRadius: 18,
                  background: ultimo ? C.acento : C.superficie,
                  border: `2px solid ${ultimo ? C.acento : BORDE}`,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  padding: "0 22px",
                  gap: 8,
                  opacity: Math.min(1, p * 1.5),
                  transform: `translateY(${(1 - p) * 30}px)`,
                }}
              >
                <span style={{ fontFamily: marca.fuenteTitulo, fontWeight: 700, fontSize: 44, lineHeight: 1.02, letterSpacing: "-0.015em", color: ultimo ? SOBRE_ACENTO : C.texto }}>{nodo.texto}</span>
                {nodo.sub ? <span style={{ fontFamily: marca.fuenteMono, fontSize: 22, color: ultimo ? C.acentoProfundo : TENUE }}>{nodo.sub}</span> : null}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

const Panel: React.FC<{ ev: EvPanel }> = ({ ev }) => {
  const frame = useCurrentFrame();
  const entra = arrive(frame, ev.f, 14, "arriveSoft");
  const sale = leave(frame, ev.hasta, 10, "leaveSoft");
  if (entra <= 0 || sale >= 1) return null;
  const alto = PANEL_FIN - PANEL_Y;
  const c = ev.contenido;
  return (
    <div
      style={{
        position: "absolute",
        left: VENT_X,
        top: PANEL_Y,
        width: VENT_W,
        height: alto,
        opacity: Math.min(1, entra * 1.6) * (1 - sale),
        transform: `translateY(${(1 - entra) * 80 + sale * 30}px)`,
        clipPath: `inset(0 0 ${((1 - entra) * 40).toFixed(1)}% 0)`,
      }}
    >
      {c.tipo === "tarjetas" ? <Tarjetas items={c.items} alto={alto} /> : null}
      {c.tipo === "numero" ? <Numero c={c} f={ev.f} alto={alto} /> : null}
      {c.tipo === "diagrama" ? <Diagrama nodos={c.nodos} alto={alto} /> : null}
    </div>
  );
};

// ── Ventana de la terminal ───────────────────────────────────────────────────────────────────────
/** Cuánto está partida la pantalla (0 = terminal entera, 1 = con panel abajo). */
const partida = (frame: number, paneles: EvPanel[]) =>
  paneles.reduce((m, p) => Math.max(m, arrive(frame, p.f, 14, "arriveSoft") * (1 - leave(frame, p.hasta, 12, "leaveSoft"))), 0);

const Ventana: React.FC<{ props: PropsTerminal; epocas: Epoca[]; paneles: EvPanel[]; punches: Extract<Evento, { tipo: "punch" }>[] }> = ({ props, epocas, paneles, punches }) => {
  const frame = useCurrentFrame();
  const k = tween(frame, props.gancho_f, ACHICA_F, "move");
  const top = mix(k, VENT_Y0, VENT_Y);
  const fondo = mix(partida(frame, paneles), VENT_FIN, VENT_FIN_PARTIDA);
  const alto = fondo - top;
  const vista = alto - CABECERA_H - PAD_Y * 2;
  const entra = arrive(frame, 2, 16, "arriveSoft");

  // Punch-in: la cámara entra sobre la última línea viva en un golpe y sale suave.
  const punch = punches.reduce((m, p) => Math.max(m, tween(frame, p.f, 7, "snap") * (1 - leave(frame, p.hasta, 12, "leaveSoft")) * (p.escala - 1)), 0);
  const punchActivo = [...punches].reverse().find((p) => frame >= p.f && frame < p.hasta + 12);

  const capas = epocas
    .map((ep, i) => ({ ep, i }))
    .filter(({ ep }) => frame >= ep.desde && frame < ep.hasta + 14);

  return (
    <div
      style={{
        position: "absolute",
        left: VENT_X,
        top,
        width: VENT_W,
        height: alto,
        borderRadius: 24,
        background: VIDRIO,
        border: `2px solid ${BORDE}`,
        boxShadow: "0 40px 90px rgba(0,0,0,0.55)",
        overflow: "hidden",
        fontFamily: marca.fuenteMono,
        opacity: Math.min(1, entra * 1.4),
        transform: `translateY(${(1 - entra) * 40}px) scale(${1 + punch * 0.12})`,
        transformOrigin: "50% 40%",
      }}
    >
      {/* Cabecera propia: marca, ruta y el piloto "en vivo". */}
      <div style={{ height: CABECERA_H, display: "flex", alignItems: "center", gap: 18, padding: `0 ${PAD_X}px`, borderBottom: `2px solid ${BORDE}`, fontSize: 23, color: TENUE, letterSpacing: "0.03em" }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 10, color: C.texto, fontWeight: 600 }}>
          <span style={{ width: 12, height: 12, borderRadius: "50%", background: C.acento, opacity: 0.55 + 0.45 * Math.abs(Math.sin(frame / 14)) }} />
          en vivo
        </span>
        <span>{props.sesion.titulo}</span>
        <span style={{ opacity: 0.7 }}>{props.sesion.ruta}</span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: CABECERA_H, bottom: 0, overflow: "hidden" }}>
        {capas.map(({ ep, i }) => {
          // Cada época (entre limpiezas) tiene su scroll: la sesión se pega abajo cuando ya no cabe.
          const ys: number[] = [];
          let acc = 0;
          for (const f of ep.filas) {
            ys.push(acc);
            acc += altoFila(f);
          }
          const hVivo = ep.filas.reduce((s, f) => s + altoFila(f) * arrive(Math.min(frame, ep.hasta), f.inicio, 9, "arriveSoft"), 0);
          const scroll = Math.max(0, hVivo - vista);
          const vaciando = leave(frame, ep.hasta, 12, "leave");
          // Foco del punch: la última fila que ya entró.
          let foco = 0;
          if (punchActivo) {
            const idx = ep.filas.reduce((a, f, j) => (f.inicio <= punchActivo.f && f.k !== "espacio" ? j : a), 0);
            foco = ys[idx] + altoFila(ep.filas[idx]) / 2;
          }
          // El cursor queda al final del prompt hasta que entra la fila siguiente.
          const proximo = (j: number) => {
            const f = ep.filas[j];
            if (f.k !== "prompt") return 0;
            const sig = ep.filas.slice(j + 1).find((x) => x.k !== "espacio");
            return sig ? sig.inicio : Math.min(ep.hasta, f.ultimo + 60);
          };
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: PAD_X,
                right: PAD_X,
                top: PAD_Y,
                transform: `translateY(${-scroll - vaciando * 60}px)`,
                opacity: 1 - vaciando,
              }}
            >
              <div style={{ position: "relative", transformOrigin: `0px ${foco}px`, transform: `scale(${1 + punch})` }}>
                {ep.filas.map((f, j) =>
                  frame >= f.inicio ? (
                    <div key={j} style={{ position: "absolute", left: 0, right: 0, top: ys[j] }}>
                      <VistaFila fila={f} cursorHasta={proximo(j)} />
                    </div>
                  ) : null,
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ── Capas fijas: gancho, progreso, cara, subtítulos, cierre ──────────────────────────────────────
const limpia = (s: string) => s.toLowerCase().replace(/[.,;:!?¡¿«»"()]/g, "");

/** Gancho grande al inicio, revelado por máscara renglón a renglón; en `en` se achica a título. */
const Gancho: React.FC<{ lineas: string[]; resaltar: string[]; en: number }> = ({ lineas, resaltar, en }) => {
  const frame = useCurrentFrame();
  const largo = Math.max(...lineas.map((l) => l.length));
  const px = Math.min(104, Math.floor(900 / (largo * 0.56)));
  const k = tween(frame, en, ACHICA_F, "move");
  const s = mix(k, 1, ESCALA_TITULO);
  const marcar = new Set(resaltar.map(limpia));
  return (
    <div style={{ position: "absolute", left: 72, top: mix(k, TITULO_Y + 40, TITULO_Y), transformOrigin: "0 0", transform: `scale(${s})` }}>
      {lineas.map((linea, i) => {
        const p = arrive(frame, 2 + i * 7, 14, "arriveSoft");
        const resalte = tween(frame, 18 + i * 7, 10, "move");
        return (
          <div key={i} style={{ overflow: "hidden", paddingBottom: 6 }}>
            <div
              style={{
                fontFamily: marca.fuenteTitulo,
                fontWeight: 700,
                fontSize: px,
                lineHeight: 1.04,
                letterSpacing: "-0.025em",
                color: C.texto,
                whiteSpace: "pre",
                transform: `translateY(${(1 - p) * 105}%)`,
              }}
            >
              {linea.split(" ").map((palabra, j, todas) => {
                const con = marcar.has(limpia(palabra));
                return (
                  <span key={j} style={{ position: "relative", display: "inline-block" }}>
                    {con ? (
                      <span style={{ position: "absolute", left: -8, right: -8, top: "14%", bottom: "2%", background: C.acento, borderRadius: 8, transform: `scaleX(${resalte})`, transformOrigin: "0% 50%" }} />
                    ) : null}
                    <span style={{ position: "relative", color: con && resalte > 0.5 ? SOBRE_ACENTO : C.texto }}>{palabra}</span>
                    {j < todas.length - 1 ? " " : ""}
                  </span>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const Progreso: React.FC<{ total: number }> = ({ total }) => {
  const frame = useCurrentFrame();
  // Progreso en tiempo real: avance lineal, como el reloj del video (kb/01 lo permite solo aquí).
  // motion-lint-disable AI-01
  const p = interpolate(frame, [0, total], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <div style={{ position: "absolute", top: PROGRESO_Y, left: 72, width: (1080 - 72 - CARA_D - 80) * p, height: 4, borderRadius: 2, background: C.texto, opacity: 0.28 }} />;
};

/** La cara de la clase en un círculo arriba a la derecha, montado sobre la esquina de la terminal. */
const Cara: React.FC<{ props: PropsTerminal }> = ({ props }) => {
  const frame = useCurrentFrame();
  const { video, cara, cara_tramos: tramos, cara_fuente: fuente } = props;
  if (!video) return null;
  const dentro = tramos.length === 0 || tramos.some(([a, b]) => frame >= a && frame < b);
  const previo = [...tramos].reverse().find(([, b]) => b <= frame);
  const congelar = dentro ? null : previo ? previo[1] - 1 : (tramos[0]?.[0] ?? 0);
  const s = (CARA_D / Math.min(cara.w, cara.h)) * props.cara_zoom;
  const cx = cara.x + cara.w / 2;
  const cy = cara.y + cara.h / 2;
  const v = <OffthreadVideo src={resolverMedia(video)} muted style={{ width: fuente.w, height: fuente.h }} />;
  // Entra cuando el gancho ya se achicó y le deja la esquina libre.
  const entra = arrive(frame, props.gancho_f + 6, 14, "arriveSoft");
  if (entra <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 1080 - 56 - CARA_D,
        top: VENT_Y - CARA_D * 0.78,
        width: CARA_D,
        height: CARA_D,
        borderRadius: "50%",
        overflow: "hidden",
        border: `4px solid ${C.acento}`,
        background: C.superficie,
        boxShadow: "0 18px 40px rgba(0,0,0,0.5)",
        opacity: Math.min(1, entra * 1.5),
        transform: `scale(${0.95 + 0.05 * entra})`,
      }}
    >
      <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `translate(${CARA_D / 2 - cx * s}px, ${CARA_D / 2 - cy * s}px) scale(${s})` }}>
        {congelar !== null ? <Freeze frame={congelar}>{v}</Freeze> : v}
      </div>
    </div>
  );
};

type Palabra = z.infer<typeof zPalabra>;

/** Páginas de hasta 5 palabras cortadas en pausas y signos (mismo criterio que Pizarra y ClipClase). */
const paginar = (palabras: Palabra[]) => {
  const paginas: Palabra[][] = [];
  let actual: Palabra[] = [];
  for (const w of palabras) {
    const previa = actual[actual.length - 1];
    const corte = actual.length >= 3 && (w.start - previa.end > 6 || /[,.?!;:]$/.test(previa.text));
    if (actual.length && (actual.length >= 5 || corte)) {
      paginas.push(actual);
      actual = [];
    }
    actual.push(w);
  }
  if (actual.length) paginas.push(actual);
  for (let i = 0; i < paginas.length - 1; ) {
    const p = paginas[i];
    const dura = paginas[i + 1][0].start - p[0].start;
    if (dura < readingHold(p.length) && p.length + paginas[i + 1].length <= 8) paginas.splice(i, 2, [...p, ...paginas[i + 1]]);
    else i++;
  }
  return paginas;
};

/** Karaoke: texto claro sobre el negro; la palabra que suena lleva el acento detrás y la letra pasa a negro. */
const Subtitulos: React.FC<{ palabras: Palabra[] }> = ({ palabras }) => {
  const frame = useCurrentFrame();
  const paginas = useMemo(() => paginar(palabras), [palabras]);
  if (!paginas.length) return null;
  const pagina = paginas.find((p) => frame < p[p.length - 1].end + 2) ?? paginas[paginas.length - 1];
  const px = 56;
  return (
    <div
      style={{
        position: "absolute",
        left: 72,
        right: 72,
        top: SUBS_Y,
        display: "flex",
        flexWrap: "wrap",
        gap: `4px ${0.26 * px}px`,
        fontFamily: marca.fuenteTitulo,
        fontWeight: 700,
        fontSize: px,
        lineHeight: 1.2,
        letterSpacing: "-0.015em",
        color: C.texto,
      }}
    >
      {pagina.map((w, i) => {
        const on = arrive(frame, w.start, 4, "arriveGentle");
        const off = arrive(frame, w.end, 5, "arriveGentle");
        const activa = on * (1 - off);
        return (
          <span key={i} style={{ position: "relative", display: "inline-block", opacity: frame >= w.start ? 1 : 0.34 }}>
            <span style={{ position: "absolute", left: -6, right: -6, top: "12%", bottom: "2%", background: C.acento, borderRadius: 6, transform: `scaleX(${activa})`, transformOrigin: "0% 50%" }} />
            <span style={{ position: "relative", color: activa > 0.5 ? SOBRE_ACENTO : C.texto }}>{w.text}</span>
          </span>
        );
      })}
    </div>
  );
};

/** Cierre: el nombre de la marca, con la última palabra resaltada, y el handle tecleado en la línea de comandos. */
const Cierre: React.FC<{ handle: string }> = ({ handle }) => {
  const frame = useCurrentFrame();
  const nombre = arrive(frame, 2, 16, "arriveSoft");
  const ia = arrive(frame, 6, 14, "arriveSoft");
  const resalte = tween(frame, 14, 10, "move");
  const n = Math.round(handle.length * tween(frame, 16, 14, "arriveGentle"));
  return (
    <AbsoluteFill style={{ justifyContent: "center", padding: "0 72px" }}>
      <LogoMarca alto={120} margen={40} />
      <div style={{ fontFamily: marca.fuenteTitulo, fontWeight: 700, fontSize: tamNombre(132), letterSpacing: "-0.025em", lineHeight: 1, whiteSpace: "nowrap", color: C.texto }}>
        <span style={{ display: "inline-block", opacity: Math.min(1, nombre * 1.6), transform: `translateY(${(1 - nombre) * 40}px)` }}>{NOMBRE.inicio}</span>{NOMBRE.inicio ? " " : ""}
        <span style={{ position: "relative", display: "inline-block", opacity: Math.min(1, ia * 1.6), transform: `translateY(${(1 - ia) * 40}px)` }}>
          <span style={{ position: "absolute", left: -10, right: -12, top: "-2%", bottom: "-16%", background: C.acento, borderRadius: 10, transform: `scaleX(${resalte})`, transformOrigin: "0% 50%" }} />
          <span style={{ position: "relative", color: resalte > 0.5 ? SOBRE_ACENTO : C.texto }}>{NOMBRE.final}</span>
        </span>
      </div>
      <div style={{ marginTop: 40, fontFamily: marca.fuenteMono, fontSize: 44, color: C.texto, opacity: 0.8, whiteSpace: "pre" }}>
        <span style={{ color: C.acento }}>❯ </span>
        {handle.slice(0, n)}
        <span style={{ display: "inline-block", width: 26, height: 48, marginLeft: 4, verticalAlign: "middle", background: C.acento, opacity: Math.floor(frame / 15) % 2 === 0 ? 0.9 : 0 }} />
      </div>
    </AbsoluteFill>
  );
};

const Salida: React.FC<{ en: number; children: React.ReactNode }> = ({ en, children }) => {
  const frame = useCurrentFrame();
  const s = leave(frame, en, 12, "leaveSoft");
  return <AbsoluteFill style={{ opacity: 1 - s, transform: `translateY(${-s * 24}px)` }}>{children}</AbsoluteFill>;
};

export const TerminalEnVivo: React.FC<PropsTerminal> = (crudas) => {
  // Remotion mezcla las props con las por defecto solo en el primer nivel: se vuelven a pasar por el esquema.
  const props = useMemo(() => {
    const r = zPropsTerminal.safeParse(crudas);
    if (!r.success) throw new Error(`Props de Terminal: ${JSON.stringify(r.error.issues.slice(0, 3))}`);
    return r.data;
  }, [crudas]);
  const { u } = useEscala();
  const { voz_f, eventos } = props;
  const epocas = useMemo(() => construir(eventos, props.sesion, voz_f), [eventos, props.sesion, voz_f]);
  const paneles = eventos.filter((e): e is EvPanel => e.tipo === "panel");
  const punches = eventos.filter((e): e is Extract<Evento, { tipo: "punch" }> => e.tipo === "punch");
  return (
    <AbsoluteFill style={{ background: C.fondo }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `scale(${u})` }}>
        <Salida en={voz_f - 6}>
          <Ventana props={props} epocas={epocas} paneles={paneles} punches={punches} />
          {paneles.map((p, i) => (
            <Panel key={i} ev={p} />
          ))}
        </Salida>
        <Salida en={voz_f - 14}>
          <Subtitulos palabras={props.palabras} />
        </Salida>
        <Salida en={voz_f - 4}>
          <Gancho lineas={props.gancho} resaltar={props.resaltar} en={props.gancho_f} />
          <Progreso total={voz_f} />
          <Cara props={props} />
        </Salida>
        <Sequence from={voz_f + 6}>
          <Cierre handle={props.handle} />
        </Sequence>
      </div>
      <Look grain={0.05} vignette={0.3} />
    </AbsoluteFill>
  );
};

export const terminalEnVivo = definir({
  id: "Plantilla-Terminal",
  fuente: "formato experimental del estudio: la clase como sesión de Claude Code estilizada, sincronizada a la voz",
  resumen:
    "Clip vertical de una clase convertido en una sesión de terminal de marca: lo que se dice se teclea como prompt y Claude responde con pasos, checks, archivos y barras, con punch-in y pantalla partida en los golpes.",
  cuando:
    "Recortes de 20 a 90 s donde el profesor le dicta o le explica algo a Claude Code (prompts, flujos, divisiones en pasos) y conviene mostrar la conversación en vez de la pantalla compartida.",
  schema: zPropsTerminal,
  componente: TerminalEnVivo,
  defaultProps: zPropsTerminal.parse({}),
  duracion: (p: PropsTerminal) => p.voz_f + 6 + CIERRE_F,
  formatos: ["vertical"],
});
