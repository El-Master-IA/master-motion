/**
 * Sonido automático por evento (kb/07 §5, kb/12 §5). Función pura: no importa Remotion, así la usan la capa de
 * audio (`components/presets/SfxLayer.tsx`) y las pruebas (`scripts/test-acento.mjs`).
 *
 * La idea: cada preset declara qué TIPO de evento produce (`subtitulo`, `sticker-entra`, `zoom-in`…) y la plantilla
 * lista esos eventos con su cuadro. `planSfx` convierte la lista en sonidos concretos del kit de `studio/public/sfx-db`
 * y `SfxLayer` los pone en el cuadro exacto. Reglas que cumple:
 *
 * - Todo evento tiene sonido: no hay tipo sin pool (la prueba lo exige) ni evento que se salte el plan.
 * - Nunca el mismo archivo dos veces seguidas (kb/07 §5: ≤ 3 y aquí 1): cada tipo rota entre ≥ 3 variantes y,
 *   además, el plan compara contra el sonido inmediatamente anterior de toda la pieza.
 * - Volumen bajo la voz: niveles absolutos (dBFS de pico) entre −11 y −25, más `nivelDb` global, y −3 dB extra si el
 *   efecto cae mientras se dice una palabra (el efecto nunca tapa una palabra). La voz del metraje llega a ~−3 dBFS.
 * - El PICO del sonido cae en el cuadro del evento (la imagen nunca se atrasa respecto al transiente).
 * - Un solo kit por pieza: todo es earshot (MIT, generado en código), el mismo de `marca/sonido.json`.
 */

export type TipoEvento =
  | "subtitulo"
  | "texto-detras"
  | "sticker-entra"
  | "emoji-entra"
  | "meme-entra"
  | "salida-menor" // sale algo pequeño: sticker, texto detrás
  | "zoom-in"
  | "zoom-out"
  | "inserto-entra"
  | "inserto-sale"
  | "telefono-entra"
  | "telefono-sale"
  | "chat-tecla"
  | "chat-envia"
  | "chat-recibe"
  | "contador-fin"
  | "pill-entra";

/** Roles de `lib/cues.ts` (SfxRole) que usa este kit. */
export type RolSfx = "tick" | "hit" | "pop" | "whoosh.short" | "snap" | "click" | "bell";

export type SonidoKit = {
  id: string;
  /** Ruta dentro de studio/public. */
  archivo: string;
  /** Segundo del transiente (peak_s de la DB). */
  pico: number;
  /** Pico del archivo en dBFS (peak_dbfs de la DB). */
  picoDb: number;
};

export type EntradaKit = { role: RolSfx; nivelDb: number; sonidos: SonidoKit[] };

const s = (id: string, archivo: string, pico: number, picoDb: number): SonidoKit => ({ id, archivo, pico, picoDb });

/**
 * Kit de la plantilla. Los números `pico` y `picoDb` salen de `studio/public/sfx-db/index.json`;
 * `scripts/test-acento.mjs` los compara con la DB y falla si cambian.
 */
export const KIT_ACENTO: Record<TipoEvento, EntradaKit> = {
  "subtitulo": {
    role: "tick",
    nivelDb: -19,
    sonidos: [
      s("earshot/hover_tick/air", "sfx-db/hover_tick/air.ogg", 0.0045, -1.2),
      s("earshot/hover_tick/detent", "sfx-db/hover_tick/detent.ogg", 0.0045, -1.6),
      s("earshot/hover_tick/mid", "sfx-db/hover_tick/mid.ogg", 0.0045, -1.1),
      s("earshot/hover_tick/high", "sfx-db/hover_tick/high.ogg", 0.0045, -1.2),
      s("earshot/hover_tick/ping", "sfx-db/hover_tick/ping.ogg", 0.0045, -1.0),
    ],
  },
  "texto-detras": {
    role: "hit",
    nivelDb: -11,
    sonidos: [
      s("earshot/cut_hit/punch", "sfx-db/cut_hit/punch.ogg", 0.0575, -1.1),
      s("earshot/cut_hit/sub", "sfx-db/cut_hit/sub.ogg", 0.0205, -1.2),
      s("earshot/cut_hit/kick", "sfx-db/cut_hit/kick.ogg", 0.0135, -1.0),
    ],
  },
  "sticker-entra": {
    role: "pop",
    nivelDb: -14,
    sonidos: [
      s("earshot/pro_pop_in/round", "sfx-db/pro_pop_in/round.ogg", 0.0195, -2.1),
      s("earshot/pro_pop_in/knock", "sfx-db/pro_pop_in/knock.ogg", 0.0115, -1.7),
      s("earshot/pro_pop_in/deep", "sfx-db/pro_pop_in/deep.ogg", 0.0195, -2.3),
      s("earshot/pro_pop_in/airy", "sfx-db/pro_pop_in/airy.ogg", 0.0175, -2.2),
      s("earshot/pro_pop_in/double", "sfx-db/pro_pop_in/double.ogg", 0.0145, -3.0),
    ],
  },
  "emoji-entra": {
    role: "pop",
    nivelDb: -15,
    sonidos: [
      s("earshot/ui_pop/boop", "sfx-db/ui_pop/boop.ogg", 0.0275, -1.6),
      s("earshot/ui_pop/wide", "sfx-db/ui_pop/wide.ogg", 0.0445, -1.2),
      s("earshot/ui_pop/soft", "sfx-db/ui_pop/soft.ogg", 0.0415, -1.0),
      s("earshot/ui_pop/step", "sfx-db/ui_pop/step.ogg", 0.0445, -1.3),
    ],
  },
  "meme-entra": {
    role: "hit",
    nivelDb: -14,
    sonidos: [
      s("earshot/pro_sub_drop/quick", "sfx-db/pro_sub_drop/quick.ogg", 0.2495, -1.0),
      s("earshot/pro_sub_drop/soft", "sfx-db/pro_sub_drop/soft.ogg", 0.4935, -1.0),
      s("earshot/pro_impact/short", "sfx-db/pro_impact/short.ogg", 0.1815, -6.2),
    ],
  },
  "salida-menor": {
    role: "whoosh.short",
    nivelDb: -21,
    sonidos: [
      s("earshot/swish/soft", "sfx-db/swish/soft.ogg", 0.1095, -2.8),
      s("earshot/swish/blade", "sfx-db/swish/blade.ogg", 0.0595, -1.5),
      s("earshot/swish/flick", "sfx-db/swish/flick.ogg", 0.1105, -2.9),
    ],
  },
  "zoom-in": {
    role: "snap",
    nivelDb: -15,
    sonidos: [
      s("earshot/shutter/snap", "sfx-db/shutter/snap.ogg", 0.0615, -1.3),
      s("earshot/shutter/quick", "sfx-db/shutter/quick.ogg", 0.0235, -1.1),
      s("earshot/knock/snap", "sfx-db/knock/snap.ogg", 0.0415, -1.3),
    ],
  },
  "zoom-out": {
    role: "whoosh.short",
    nivelDb: -18,
    sonidos: [
      s("earshot/whoosh_fast/tight", "sfx-db/whoosh_fast/tight.ogg", 0.1615, -1.3),
      s("earshot/swish/bright", "sfx-db/swish/bright.ogg", 0.1555, -1.6),
      s("earshot/swish/zing", "sfx-db/swish/zing.ogg", 0.0645, -1.9),
    ],
  },
  "inserto-entra": {
    role: "whoosh.short",
    nivelDb: -15,
    sonidos: [
      s("earshot/swipe/cloth", "sfx-db/swipe/cloth.ogg", 0.1765, -1.7),
      s("earshot/swipe/flick", "sfx-db/swipe/flick.ogg", 0.1305, -1.9),
      s("earshot/swipe/glide", "sfx-db/swipe/glide.ogg", 0.2575, -2.7),
      s("earshot/swipe/paper", "sfx-db/swipe/paper.ogg", 0.1295, -1.1),
    ],
  },
  "inserto-sale": {
    role: "whoosh.short",
    nivelDb: -20,
    sonidos: [
      s("earshot/swish/stick", "sfx-db/swish/stick.ogg", 0.0975, -1.4),
      s("earshot/swish/cane", "sfx-db/swish/cane.ogg", 0.0725, -1.5),
      s("earshot/fit/whoosh.short/bamboo_swish", "sfx-db/fit/whoosh.short__bamboo_swish.ogg", 0.1295, -1.1),
    ],
  },
  "telefono-entra": {
    role: "whoosh.short",
    nivelDb: -14,
    sonidos: [
      s("earshot/whoosh_fast/heavy", "sfx-db/whoosh_fast/heavy.ogg", 0.1345, -1.8),
      s("earshot/pro_zip/down_warm", "sfx-db/pro_zip/down_warm.ogg", 0.0345, -1.2),
      s("earshot/pro_zip/down", "sfx-db/pro_zip/down.ogg", 0.0595, -1.0),
    ],
  },
  "telefono-sale": {
    role: "whoosh.short",
    nivelDb: -15,
    sonidos: [
      s("earshot/pro_zip/up", "sfx-db/pro_zip/up.ogg", 0.1685, -1.4),
      s("earshot/pro_zip/up_hi", "sfx-db/pro_zip/up_hi.ogg", 0.1355, -1.0),
      s("earshot/whoosh_fast/reverse", "sfx-db/whoosh_fast/reverse.ogg", 0.2945, -1.2),
    ],
  },
  "chat-tecla": {
    role: "tick",
    nivelDb: -25,
    sonidos: [
      s("earshot/pro_typing_key/soft", "sfx-db/pro_typing_key/soft.ogg", 0.0105, -1.0),
      s("earshot/pro_typing_key/tick", "sfx-db/pro_typing_key/tick.ogg", 0.0075, -1.0),
      s("earshot/pro_typing_key/glass", "sfx-db/pro_typing_key/glass.ogg", 0.0075, -1.0),
      s("earshot/pro_typing_key/blip", "sfx-db/pro_typing_key/blip.ogg", 0.0075, -1.0),
    ],
  },
  "chat-envia": {
    role: "click",
    nivelDb: -17,
    sonidos: [
      s("earshot/notify/mid_wood", "sfx-db/notify/mid_wood.ogg", 0.0385, -2.2),
      s("earshot/toggle/micro", "sfx-db/toggle/micro.ogg", 0.0045, -1.0),
      s("earshot/click/soft", "sfx-db/click/soft.ogg", 0.0045, -1.0),
    ],
  },
  "chat-recibe": {
    role: "bell",
    nivelDb: -19,
    sonidos: [
      s("earshot/pro_notify/ding_1930", "sfx-db/pro_notify/ding_1930.ogg", 0.0125, -1.0),
      s("earshot/pro_notify/ding_2045", "sfx-db/pro_notify/ding_2045.ogg", 0.0055, -1.1),
      s("earshot/pro_notify/ding_2167", "sfx-db/pro_notify/ding_2167.ogg", 0.0135, -1.2),
    ],
  },
  "contador-fin": {
    role: "bell",
    nivelDb: -17,
    sonidos: [
      s("earshot/mallet/glock", "sfx-db/mallet/glock.ogg", 0.0105, -1.3),
      s("earshot/mallet/marimba", "sfx-db/mallet/marimba.ogg", 0.0065, -2.5),
      s("earshot/mallet/celesta", "sfx-db/mallet/celesta.ogg", 0.0235, -5.2),
    ],
  },
  "pill-entra": {
    role: "pop",
    nivelDb: -17,
    sonidos: [
      s("earshot/pro_pop/boop", "sfx-db/pro_pop/boop.ogg", 0.0035, -1.0),
      s("earshot/pro_pop/bloop", "sfx-db/pro_pop/bloop.ogg", 0.0065, -1.0),
      s("earshot/pop/1", "sfx-db/pop/1.ogg", 0.0035, -1.0),
    ],
  },
};

/** Todos los tipos, en el orden en que los declara el kit. */
export const TIPOS_EVENTO = Object.keys(KIT_ACENTO) as TipoEvento[];

/** Un evento visual: cuadro local de la composición y su tipo. `n` agrupa eventos repetidos (p. ej. la tecla k-ésima). */
export type Evento = { f: number; tipo: TipoEvento; etiqueta?: string };

export type EntradaPlan = {
  f: number;
  tipo: TipoEvento;
  etiqueta?: string;
  role: RolSfx;
  id: string;
  archivo: string;
  /** Cuadro en que arranca el archivo (el pico cae en `f`); puede ser < 0 si el pico queda antes del cuadro 0. */
  inicioF: number;
  /** Volumen lineal 0–1 para `<Audio volume>`: lleva el pico del archivo a `nivelDb` (dBFS). */
  volumen: number;
  /** Nivel de pico final en dBFS (kit + global + ducking). */
  nivelDb: number;
  /** El efecto cae sobre una palabra dicha. */
  duck: boolean;
};

export type OpcionesPlan = {
  fps: number;
  /** Palabras en CUADROS (start, end) para el ducking bajo la voz. */
  palabras?: { start: number; end: number }[];
  /** Ajuste global en dB sobre el kit (negativo = más bajo). */
  nivelDb?: number;
  /** Bajada extra cuando el efecto cae sobre una palabra. */
  duckDb?: number;
};

/** Hash corto y estable de un texto: cada tipo arranca su rotación en una variante distinta. */
const hash = (t: string) => [...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

/**
 * Convierte eventos en sonidos. Determinista (mismo plan en cada render y en la auditoría).
 * La rotación avanza por tipo; si el sonido elegido es el mismo archivo que acaba de sonar, salta al siguiente.
 */
export const planSfx = (eventos: Evento[], op: OpcionesPlan): EntradaPlan[] => {
  const ordenados = [...eventos].sort((a, b) => a.f - b.f);
  const cuenta = new Map<TipoEvento, number>();
  const palabras = op.palabras ?? [];
  const global = op.nivelDb ?? 0;
  const duckDb = op.duckDb ?? -3;
  const plan: EntradaPlan[] = [];
  let anterior = "";
  for (const e of ordenados) {
    const k = KIT_ACENTO[e.tipo];
    if (!k) throw new Error(`planSfx: el tipo de evento "${e.tipo}" no tiene sonido en el kit`);
    const n = cuenta.get(e.tipo) ?? 0;
    cuenta.set(e.tipo, n + 1);
    let i = (hash(e.tipo) + n) % k.sonidos.length;
    if (k.sonidos[i].id === anterior) i = (i + 1) % k.sonidos.length;
    const son = k.sonidos[i];
    anterior = son.id;
    const duck = palabras.some((w) => e.f >= w.start && e.f <= w.end);
    const nivelDb = k.nivelDb + global + (duck ? duckDb : 0);
    const volumen = Math.min(1, 10 ** ((nivelDb - son.picoDb) / 20));
    plan.push({
      f: e.f,
      tipo: e.tipo,
      etiqueta: e.etiqueta,
      role: k.role,
      id: son.id,
      archivo: son.archivo,
      inicioF: Math.round(e.f - son.pico * op.fps),
      volumen,
      nivelDb,
      duck,
    });
  }
  return plan;
};

/** Repeticiones consecutivas del mismo archivo en un plan (debe ser 0). */
export const repetidosSeguidos = (plan: EntradaPlan[]) => plan.filter((p, i) => i > 0 && plan[i - 1].id === p.id).length;
