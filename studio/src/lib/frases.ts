/**
 * Frases del subtítulo: agrupa las palabras de Whisper en golpes de 1–4 palabras y elige la palabra de acento de
 * cada golpe. Función pura (sin Remotion) para que la use `SerifAccentCaption`, la lista de eventos de la plantilla
 * y las pruebas con exactamente la misma regla: el tick de sonido cae donde la frase aparece de verdad.
 */

/** Palabra con tiempos en CUADROS. Misma forma que `TimedWord` de KaraokeCaption. */
export type PalabraCuadros = { text: string; start: number; end: number };
/** Palabra de Whisper, en segundos. */
export type PalabraSeg = { word: string; start: number; end: number };

export const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9ñ%$]+/g, "");

/**
 * Agrupa en golpes. Corta cuando el golpe llega a `max` palabras, cuando la palabra anterior cerró con puntuación
 * (frase, coma, pregunta; `cierres[i]` = la palabra i cerró) o cuando hay un silencio de más de `gap` cuadros.
 */
export const agruparFrases = (words: PalabraCuadros[], cierres: boolean[], max = 4, gap = 9): PalabraCuadros[][] => {
  const out: PalabraCuadros[][] = [];
  let cur: PalabraCuadros[] = [];
  words.forEach((w, i) => {
    const prev = words[i - 1];
    if (cur.length && (cur.length >= max || (prev && w.start - prev.end > gap) || cierres[i - 1])) {
      out.push(cur);
      cur = [];
    }
    cur.push(w);
  });
  if (cur.length) out.push(cur);
  return out;
};

/** Atajo: de palabras de Whisper (segundos) a golpes de subtítulo (cuadros). */
export const golpesDe = (ps: PalabraSeg[], fps = 30, max = 4, gap = 9): PalabraCuadros[][] => {
  const limpias = ps
    .map((p) => ({ p, text: p.word.trim().replace(/^[¿¡"«(]+|[.,;:"»)]+$/g, "") }))
    .filter((x) => x.text.length > 0);
  const words = limpias.map(({ p, text }) => {
    const start = Math.round(p.start * fps);
    return { text, start, end: Math.max(start + 1, Math.round(p.end * fps)) };
  });
  const cierres = limpias.map(({ p }) => /[.,;:!?]$/.test(p.word.trim()));
  return agruparFrases(words, cierres, max, gap);
};

/**
 * Índice de la palabra de acento de un golpe: la primera que esté en `claves`; si no hay, la más larga de
 * `minLargo` letras o más (solo si el golpe tiene 2 palabras o más: una palabra suelta no se destaca sola).
 * Devuelve -1 si el golpe no tiene palabra de acento. Una por golpe, nunca todas.
 */
export const claveDeFrase = (frase: PalabraCuadros[], claves: string[], minLargo = 6): number => {
  const marcadas = claves.map(norm);
  const i = frase.findIndex((w) => marcadas.includes(norm(w.text)));
  if (i >= 0) return i;
  if (frase.length < 2) return -1;
  let mejor = -1;
  frase.forEach((w, j) => {
    if (norm(w.text).length >= minLargo && (mejor < 0 || norm(w.text).length > norm(frase[mejor].text).length)) mejor = j;
  });
  return mejor;
};
