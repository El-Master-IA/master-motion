import { METRICAS } from "./metricas-fuentes.ts";

/**
 * Medida de textos del noticiero, sin navegador: cuánto ocupa un texto con una fuente, un peso y un tamaño, a partir de los
 * avances de cada carácter (`metricas-fuentes.ts`, sale de `scripts/metricas-fuentes.py`).
 *
 * La composición la usa para elegir el tamaño de letra que cabe en cada caja (y cómo partir las líneas) y el control (P-02)
 * para rechazar un storyboard con un texto que no cabe ni en el tamaño mínimo. Las dos usan las mismas `CAJAS`: lo que el
 * control deja pasar es lo que la composición dibuja dentro de la zona segura de 1920x1080.
 * Sin imports salvo las métricas (con extensión .ts): la carga Node directo desde el control y el ejecutor.
 */

export type Letra = {
  familia: string;
  peso: number;
  /** Interletrado en em (el `letterSpacing` de CSS). */
  tracking?: number;
  /** El texto se muestra en mayúsculas (`textTransform: uppercase`). */
  mayusculas?: boolean;
};

const indice = new Map([...METRICAS.caracteres].map((c, i) => [c, i] as const));
/** Margen por el kerning (no se mide) y el redondeo del navegador. */
const MARGEN = 1.04;
/** Em por carácter cuando la familia no está medida o el carácter no tiene glifo: de más, nunca de menos. */
const PROMEDIO = 0.64;

const filaDe = (familia: string, peso: number): number[] | null => {
  const f = METRICAS.familias[familia];
  if (!f) return null;
  const pesos = Object.keys(f).map(Number);
  const cercano = pesos.reduce((a, b) => (Math.abs(b - peso) < Math.abs(a - peso) || (Math.abs(b - peso) === Math.abs(a - peso) && b > a) ? b : a));
  return f[String(cercano)] ?? null;
};

/** Ancho en px de un texto en una línea. */
export const anchoTexto = (texto: string, letra: Letra, tamano: number): number => {
  const t = letra.mayusculas ? texto.toLocaleUpperCase("es") : texto;
  const fila = filaDe(letra.familia, letra.peso);
  let ems = 0;
  let n = 0;
  for (const ch of t) {
    n++;
    const i = indice.get(ch);
    const a = fila && i !== undefined ? fila[i]! : -1;
    ems += a >= 0 ? a / 1000 : ch === " " ? 0.28 : PROMEDIO;
  }
  return (ems + (letra.tracking ?? 0) * n) * tamano * MARGEN;
};

/**
 * Reparte las palabras en `k` líneas de modo que la más larga sea lo más corta posible: líneas parejas, sin una palabra
 * huérfana abajo («…desde el 21 de / octubre»).
 */
const repartir = (palabras: string[], k: number, ancho: (desde: number, hasta: number) => number): { lineas: string[]; max: number } => {
  const n = palabras.length;
  const dp: number[][] = Array.from({ length: k + 1 }, () => Array(n + 1).fill(Infinity));
  const corte: number[][] = Array.from({ length: k + 1 }, () => Array(n + 1).fill(0));
  dp[0]![0] = 0;
  for (let l = 1; l <= k; l++) {
    for (let j = l; j <= n; j++) {
      for (let i = l - 1; i < j; i++) {
        const v = Math.max(dp[l - 1]![i]!, ancho(i, j));
        if (v < dp[l]![j]!) {
          dp[l]![j] = v;
          corte[l]![j] = i;
        }
      }
    }
  }
  const lineas: string[] = [];
  let j = n;
  for (let l = k; l >= 1; l--) {
    const i = corte[l]![j]!;
    lineas.unshift(palabras.slice(i, j).join(" "));
    j = i;
  }
  return { lineas, max: dp[k]![n]! };
};

/** Líneas en que cabe el texto a ese tamaño (las menos posibles, parejas), o null si no cabe en `maxLineas`. */
export const partir = (texto: string, letra: Letra, tamano: number, ancho: number, maxLineas: number): string[] | null => {
  const palabras = texto.trim().split(/\s+/).filter(Boolean);
  if (!palabras.length) return [""];
  const memo = new Map<string, number>();
  const medir = (i: number, j: number) => {
    const clave = `${i}:${j}`;
    if (!memo.has(clave)) memo.set(clave, anchoTexto(palabras.slice(i, j).join(" "), letra, tamano));
    return memo.get(clave)!;
  };
  for (let k = 1; k <= Math.min(maxLineas, palabras.length); k++) {
    const r = repartir(palabras, k, medir);
    if (r.max <= ancho) return r.lineas;
  }
  return null;
};

export type Ajuste = { tamano: number; lineas: string[]; cabe: boolean };

/**
 * Tamaño más grande, de `tamano` hacia `minimo` en pasos de 4 %, en que el texto cabe en `ancho` y `lineas` líneas. Si no
 * cabe ni en el mínimo, devuelve el mínimo con `cabe: false` (el control lo rechaza antes de llegar al render).
 */
export const ajustar = (o: { texto: string; letra: Letra; tamano: number; minimo: number; ancho: number; lineas?: number }): Ajuste => {
  const max = o.lineas ?? 1;
  for (let s = o.tamano; ; s = Math.max(o.minimo, s * 0.96)) {
    const l = partir(o.texto, o.letra, s, o.ancho, max);
    if (l) return { tamano: Math.round(s * 10) / 10, lineas: l, cabe: true };
    if (s <= o.minimo) break;
  }
  const palabras = o.texto.trim().split(/\s+/);
  const forzado = palabras.length <= max ? palabras : repartir(palabras, max, (i, j) => anchoTexto(palabras.slice(i, j).join(" "), o.letra, o.minimo)).lineas;
  return { tamano: o.minimo, lineas: forzado, cabe: false };
};

// ── Cajas del noticiero ──────────────────────────────────────────────────────────────────────────────────────────────

/** Zona segura del lienzo de 1920x1080 (la misma de `useEscala` en horizontal). */
export const ZONA = { ancho: 1920, alto: 1080, lados: 120, arriba: 80, abajo: 80 } as const;

export type Caja = {
  rol: "titulo" | "texto";
  peso: number;
  tamano: number;
  minimo: number;
  /** Borde izquierdo y ancho de la caja, en px de 1920x1080. */
  x: number;
  ancho: number;
  lineas: number;
  /** Alto de línea (múltiplo del tamaño) con que se dibuja: el control comprueba que el bloque de líneas quepa en `alto`. */
  altoLinea: number;
  alto: number;
  tracking?: number;
  mayusculas?: boolean;
};

/**
 * Una caja por texto con caja de los presets. `x` y `ancho` salen del diseño de cada preset (relleno lateral de 160, barras
 * y separaciones): si cambia el diseño, cambia aquí y la prueba de zona segura lo vigila.
 */
export const CAJAS = {
  cifraNumero: { rol: "titulo", peso: 700, tamano: 300, minimo: 110, x: 210, ancho: 1550, lineas: 1, altoLinea: 0.92, alto: 300, tracking: -0.05 },
  cifraUnidad: { rol: "titulo", peso: 700, tamano: 92, minimo: 46, x: 210, ancho: 1550, lineas: 1, altoLinea: 1.05, alto: 110, tracking: -0.02 },
  cifraEtiqueta: { rol: "texto", peso: 600, tamano: 54, minimo: 34, x: 210, ancho: 1550, lineas: 2, altoLinea: 1.18, alto: 130, tracking: 0.02 },
  cita: { rol: "titulo", peso: 500, tamano: 76, minimo: 44, x: 216, ancho: 1424, lineas: 5, altoLinea: 1.16, alto: 460 },
  graficoTitulo: { rol: "titulo", peso: 700, tamano: 64, minimo: 38, x: 240, ancho: 1100, lineas: 1, altoLinea: 1.05, alto: 80, tracking: -0.03 },
  graficoEje: { rol: "texto", peso: 400, tamano: 30, minimo: 18, x: 240, ancho: 1500, lineas: 1, altoLinea: 1.2, alto: 40 },
  mapaTitulo: { rol: "titulo", peso: 700, tamano: 68, minimo: 40, x: 160, ancho: 520, lineas: 3, altoLinea: 1.02, alto: 260, tracking: -0.03 },
  rotuloNombre: { rol: "titulo", peso: 800, tamano: 112, minimo: 64, x: 160, ancho: 1600, lineas: 2, altoLinea: 1.06, alto: 260, tracking: -0.04 },
  rotuloFrase: { rol: "titulo", peso: 800, tamano: 150, minimo: 72, x: 160, ancho: 1600, lineas: 2, altoLinea: 1.06, alto: 340, tracking: -0.04 },
  tituloEpisodio: { rol: "titulo", peso: 800, tamano: 150, minimo: 72, x: 160, ancho: 1600, lineas: 3, altoLinea: 1.06, alto: 500, tracking: -0.04 },
  cierreNombre: { rol: "titulo", peso: 700, tamano: 120, minimo: 60, x: 160, ancho: 820, lineas: 1, altoLinea: 1.1, alto: 140, tracking: -0.04 },
  cierreLlamado: { rol: "texto", peso: 500, tamano: 52, minimo: 32, x: 160, ancho: 820, lineas: 2, altoLinea: 1.15, alto: 130 },
  zocaloTexto: { rol: "titulo", peso: 800, tamano: 60, minimo: 38, x: 184, ancho: 1100, lineas: 1, altoLinea: 1.1, alto: 70, tracking: -0.03 },
  zocaloDetalle: { rol: "texto", peso: 500, tamano: 28, minimo: 20, x: 184, ancho: 1100, lineas: 1, altoLinea: 1.2, alto: 36, tracking: 0.14, mayusculas: true },
  fuente: { rol: "texto", peso: 500, tamano: 28, minimo: 20, x: 188, ancho: 1150, lineas: 1, altoLinea: 1.2, alto: 36, tracking: 0.06, mayusculas: true },
  subtitulo: { rol: "texto", peso: 600, tamano: 46, minimo: 34, x: 238, ancho: 1444, lineas: 2, altoLinea: 1.25, alto: 120 },
} as const satisfies Record<string, Caja>;

export type NombreCaja = keyof typeof CAJAS;

/** Familias de cada medio (las de `marca/medios/<id>.json`); sin medio, las de la marca del estudio. */
export const FUENTES_POR_MEDIO: Record<string, { titulo: string; texto: string }> = {
  "medio-ejemplo": { titulo: "Archivo", texto: "Archivo" },
};
export const FUENTES_ESTUDIO = { titulo: "Space Grotesk", texto: "Inter" };

export const letraDe = (caja: Caja, fuentes: { titulo: string; texto: string }): Letra => ({
  familia: caja.rol === "titulo" ? fuentes.titulo : fuentes.texto,
  peso: caja.peso,
  tracking: caja.tracking,
  mayusculas: caja.mayusculas,
});

/** Ajusta un texto a una caja con las fuentes dadas. `ancho` reemplaza el de la caja (eje de un gráfico, columna angosta). */
export const ajustarA = (nombre: NombreCaja, texto: string, fuentes: { titulo: string; texto: string }, ancho?: number): Ajuste => {
  const c: Caja = CAJAS[nombre];
  return ajustar({ texto, letra: letraDe(c, fuentes), tamano: c.tamano, minimo: c.minimo, ancho: ancho ?? c.ancho, lineas: c.lineas });
};

// ── Cifras ──────────────────────────────────────────────────────────────────────────────────────────────────────────

/** Valor como se muestra («5.200», «12,4»): el mismo formato en la composición y en el control. */
export const formatoCifra = (v: number, decimales: number) => v.toLocaleString("es-CO", { minimumFractionDigits: decimales, maximumFractionDigits: decimales });

/** Un sufijo de palabras («millones de US$») va en su propia línea, más chico; «%» o «M» van pegados al número. */
export const unidadAparte = (sufijo: string) => /\s/.test(sufijo.trim()) || sufijo.trim().length > 3;

/** Ancho de las etiquetas del eje x de un gráfico de `n` puntos: lo que hay entre dos puntos, con aire. */
export const anchoEjeGrafico = (n: number) => (n <= 1 ? 1320 : Math.min(400, (1320 / (n - 1)) * 0.92));

// ── Contraste ───────────────────────────────────────────────────────────────────────────────────────────────────────

const canales = (hex: string): [number, number, number] => {
  const h = hex.replace("#", "").slice(0, 6);
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
};
const aHex = (c: number[]) => `#${c.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0")).join("")}`;

/** Mezcla `a` con `b` en proporción `t` (0 = a, 1 = b). */
export const mezclar = (a: string, b: string, t: number) => {
  const x = canales(a);
  const y = canales(b);
  return aHex(x.map((v, i) => v + (y[i]! - v) * t));
};

/** Luminancia relativa (WCAG 2). */
export const luminancia = (hex: string) => {
  const [r, g, b] = canales(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};

/** Contraste WCAG entre dos colores (de 1 a 21). */
export const contraste = (a: string, b: string) => {
  const [x, y] = [luminancia(a), luminancia(b)].sort((m, n) => n - m);
  return (x! + 0.05) / (y! + 0.05);
};

/** Opacidad de la píldora de los subtítulos (canal alfa del color de fondo). */
export const ALFA_PILDORA = 0.9;

/**
 * Fondo de la píldora en el peor caso: el color del fondo de la marca con `ALFA_PILDORA`, encima de un cuadro blanco.
 * Contra eso se calcula el resaltado: si se lee ahí, se lee sobre cualquier plano.
 */
export const fondoPildora = (fondo: string) => mezclar("#ffffff", fondo, ALFA_PILDORA);

/**
 * Color legible sobre `fondo` con contraste de al menos `minimo`. Si el color de marca no llega, se aclara hacia el blanco
 * en pasos de 5 %; `subrayado` dice que hubo que aclararlo (la composición subraya entonces con el color de marca, para que
 * el resaltado siga siendo de la marca).
 */
export const colorLegible = (color: string, fondo: string, minimo = 4.5): { color: string; subrayado: boolean } => {
  for (let t = 0; t <= 1.0001; t += 0.05) {
    const c = mezclar(color, "#ffffff", t);
    if (contraste(c, fondo) >= minimo) return { color: c, subrayado: t > 0 };
  }
  return { color: "#ffffff", subrayado: true };
};
