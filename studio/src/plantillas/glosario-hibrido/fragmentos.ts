import { MAX_CARACTERES_LINEA, MAX_LINEAS, MAX_PALABRAS_FRAGMENTO } from "./geometria";

export type Quien = "alexander" | "bambu";
export type PalabraDicha = { word: string; start: number; end: number; quien: Quien };

export type Fragmento = {
  quien: Quien;
  palabras: PalabraDicha[];
  /** Segundo en que entra y en que sale (palabra más 0,4 s o hasta el siguiente fragmento). */
  inicio: number;
  fin: number;
};

/** Reparte palabras en líneas de a lo sumo `MAX_CARACTERES_LINEA` caracteres; devuelve las líneas de índices. */
export const aLineas = (textos: string[]): number[][] => {
  const lineas: number[][] = [[]];
  let largo = 0;
  textos.forEach((t, i) => {
    const actual = lineas[lineas.length - 1];
    const nuevo = actual.length === 0 ? t.length : largo + 1 + t.length;
    if (actual.length > 0 && nuevo > MAX_CARACTERES_LINEA) {
      lineas.push([i]);
      largo = t.length;
    } else {
      actual.push(i);
      largo = nuevo;
    }
  });
  return lineas;
};

/**
 * Agrupa las palabras en fragmentos de un solo hablante: 3 a 8 palabras, máximo 2 líneas de 22 caracteres
 * (DESIGN.md · Subtítulo de Alexander/Bambú). Un fragmento corta cuando cambia el hablante, hay una pausa de
 * más de 0,6 s o ya no cabe otra palabra.
 */
export const fragmentar = (palabras: PalabraDicha[]): Fragmento[] => {
  const orden = [...palabras].sort((a, b) => a.start - b.start);
  const salida: Fragmento[] = [];
  let cur: PalabraDicha[] = [];
  const cerrar = () => {
    if (cur.length === 0) return;
    salida.push({ quien: cur[0].quien, palabras: cur, inicio: cur[0].start, fin: cur[cur.length - 1].end + 0.4 });
    cur = [];
  };
  for (const p of orden) {
    const ultimo = cur[cur.length - 1];
    const probando = [...cur, p].map((x) => x.word);
    const cabe = aLineas(probando).length <= MAX_LINEAS && probando.length <= MAX_PALABRAS_FRAGMENTO;
    if (ultimo && (ultimo.quien !== p.quien || p.start - ultimo.end > 0.6 || !cabe)) cerrar();
    cur.push(p);
  }
  cerrar();
  // El fragmento no se sostiene encima del siguiente.
  for (let i = 0; i < salida.length - 1; i++) salida[i].fin = Math.min(salida[i].fin, salida[i + 1].inicio);
  return salida;
};
