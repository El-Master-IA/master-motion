/**
 * Piezas compartidas por scripts/acento-props.mjs y scripts/acento-plan.mjs: de la voz de Whisper al objeto de props
 * de Plantilla-TalkingHeadAcento. Sin dependencias.
 */
import { readFileSync } from "node:fs";

/** Palabras de Whisper ({word,start,end}) de cualquiera de los formatos de voz que deja scripts/voz/transcribir.sh. */
export const leerPalabras = (rutaVoz) => {
  const j = JSON.parse(readFileSync(rutaVoz, "utf8"));
  const todas = Array.isArray(j) ? j : (j.words ?? j.palabras ?? (j.segments ?? []).flatMap((s) => s.words ?? []));
  return todas.map(({ word, start, end }) => ({ word, start, end }));
};

const limpio = (w) => w.replace(/[^\p{L}\p{N}]/gu, "");

/** Props mínimos: media + palabras (+ matte) y las palabras de acento por defecto (las 14 más largas y distintas, 6+ letras). */
export const armarProps = ({ palabras, media, matte = "", hasta = Infinity, extra = {} }) => {
  const rec = palabras.filter((w) => w.end <= hasta);
  const claves = [...new Set(rec.map((w) => limpio(w.word).toLowerCase()).filter((w) => w.length >= 6))].sort((a, b) => b.length - a.length).slice(0, 14);
  // Los arreglos van SIEMPRE explícitos: Remotion mezcla `defaultProps` (el guion de ejemplo, con su emoji y su meme)
  // con lo que falte en el JSON, y un video real no debe heredar los adornos del ejemplo.
  const vacios = { textosDetras: [], stickers: [], emojis: [], memes: [], insertos: [], golpes: [], pill: "" };
  const { notas: _notas, ...resto } = extra;
  return { media, matte, palabras: rec, claves, ...vacios, ...resto };
};

/** Frases de la voz como "[0.0-4.1] texto", cortando en . ? ! (así lee el modelo la transcripción). */
export const frasesDe = (palabras) => {
  const out = [];
  let cur = [];
  for (const w of palabras) {
    cur.push(w);
    if (/[.?!…]["”)]?$/.test(w.word.trim())) {
      out.push(cur);
      cur = [];
    }
  }
  if (cur.length) out.push(cur);
  return out.map((f) => `[${f[0].start.toFixed(1)}-${f[f.length - 1].end.toFixed(1)}] ${f.map((w) => w.word.trim()).join(" ")}`);
};
