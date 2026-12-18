import { norm } from "../../lib/frases.ts";
import type { PropsAcento } from "./esquema.ts";

/**
 * Props por defecto de `Plantilla-TalkingHeadAcento`: un guion genérico del estudio con tiempos de habla de ejemplo
 * (no son de Whisper: en una pieza real se reemplazan por las palabras del crudo) y UN ejemplo de cada beat:
 * texto detrás, stickers, captura, contador y teléfono con chat. Sin media: se ve la silueta de maqueta.
 */

type Palabra = { word: string; start: number; end: number };
const r2 = (x: number) => Math.round(x * 100) / 100;

/** Tiempos con ritmo de habla: la palabra dura según su largo; respiro de 0,05 s y pausas tras coma (0,22) y punto (0,42). */
export const palabrasDeGuion = (texto: string, inicio = 0.3): Palabra[] => {
  let t = inicio;
  return texto
    .split(/\s+/)
    .filter(Boolean)
    .map((w, i) => {
      const largo = w.replace(/[^\p{L}\p{N}]/gu, "").length;
      const dur = 0.13 + 0.047 * largo + (i % 4 === 2 ? 0.04 : 0);
      const p = { word: w, start: r2(t), end: r2(t + dur) };
      t += dur + 0.05 + (/[,;:]$/.test(w) ? 0.22 : /[.!?]$/.test(w) ? 0.42 : 0);
      return p;
    });
};

export const inicioDe = (ps: Palabra[], palabra: string, n = 1) => {
  const t = norm(palabra);
  let visto = 0;
  for (const p of ps) if (norm(p.word) === t && ++visto === n) return p.start;
  throw new Error(`ejemplo: no está "${palabra}" (aparición ${n}) en el guion`);
};

export const GUION_EJEMPLO =
  "Nadie te cuenta cómo se arma un video así. Parece magia, pero son dos pasos y un truco. " +
  "Primero eliges tu referencia y copias el prompt. Después le pegas tu marca y el agente trabaja por ti. " +
  "Mira el resultado: cuatro minutos y veinte clips listos. Y el truco: lo repites con cualquier tema. " +
  "Guárdalo para tu próximo video.";

const voz = palabrasDeGuion(GUION_EJEMPLO);
const at = (palabra: string, n = 1, delta = 0) => r2(inicioDe(voz, palabra, n) + delta);

export const propsEjemplo = (): PropsAcento => ({
  media: "",
  matte: "",
  palabras: voz,
  claves: ["magia", "truco", "referencia", "prompt", "marca", "agente", "resultado", "clips", "cualquier"],
  maxPalabrasFrase: 4,
  pill: "Tu video en dos pasos",
  golpes: [],
  zoomEscala: 1.12,
  zoomSostener: 2.2,
  textosDetras: [
    { texto: "MAGIA", at: at("magia", 1, -0.1), duracion: 2.4, y: 0.27 },
    { texto: "TRUCO", at: at("truco", 2, -0.1), duracion: 2.4, y: 0.27 },
  ],
  stickers: [
    { src: "assets/stickers/ejemplo/panda-llave.png", at: at("Guárdalo"), duracion: 2, lado: "der", y: 0.58, ancho: 250 },
  ],
  emojis: [{ src: "assets/emojis/sorpresa.png", at: at("Nadie"), duracion: 2, lado: "der", y: 0.62, ancho: 240, emocion: "sorpresa" }],
  memes: [{ src: "medios/acento-ejemplo/presentador.mp4", at: at("Mira", 1, -0.4), duracion: 1.6, lado: "izq", y: 0.6, ancho: 280, clip: 2, emocion: "humor" }],
  insertos: [
    {
      tipo: "captura",
      at: at("Primero", 1, 0),
      duracion: r2(at("Después") - at("Primero") - 0.2),
      titulo: "Elige tu referencia",
      media: "",
      zonas: [{ x: 0.26, y: 0.2, w: 0.45, h: 0.42, en: 1.2, nota: "Copia el prompt" }],
      valor: 0,
      prefijo: "",
      sufijo: "",
      chat: { titulo: "Asistente", mensajes: [] },
    },
    {
      tipo: "telefono-chat",
      at: at("Después"),
      duracion: r2(at("Mira") - at("Después") - 1.1),
      titulo: "",
      media: "",
      zonas: [],
      valor: 0,
      prefijo: "",
      sufijo: "",
      chat: {
        titulo: "Asistente",
        mensajes: [
          { quien: "tu", texto: "Hazme 20 clips con mi marca", en: 0.5 },
          { quien: "ia", texto: "Listo: 20 clips en tu estilo, con subtítulos y sonido.", en: 2.6 },
        ],
      },
    },
    {
      tipo: "contador",
      at: at("cuatro"),
      duracion: 2.6,
      titulo: "clips listos",
      media: "",
      zonas: [],
      valor: 20,
      prefijo: "",
      sufijo: "",
      chat: { titulo: "Asistente", mensajes: [] },
    },
  ],
  sfx: { activo: true, nivelDb: 0 },
  rostro: { x: 0.28, y: 0.16, w: 0.44, h: 0.3 },
  segundosCola: 1.2,
  colores: {},
});
