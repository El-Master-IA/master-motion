/**
 * Figuras simples de pizarra para metáforas (casa, persona, plano, martillo…), en unidades de una caja de 1×1
 * centrada en (0, 0): x e y van de −0,5 a 0,5. Cada figura es una lista de trazos en el orden en que los haría
 * una mano; `figuraEnPaths` los escala a px y los devuelve como paths limpios para `<Trazo>` (que les pone el
 * pulso del marcador).
 */
type P = [number, number];
type Trazo = { pts: P[]; cerrar?: boolean } | { circulo: P; r: number; desde?: number };

const arco = (c: P, r: number, a0: number, a1: number, n = 18): P[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
    return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r];
  });

const persona = (casco: boolean): Trazo[] => [
  { circulo: [0, -0.33], r: 0.11, desde: -100 },
  { pts: [[0, -0.21], [0, 0.14]] as P[] },
  { pts: [[-0.2, 0.02], [0, -0.1], [0.2, 0.02]] as P[] },
  { pts: [[-0.15, 0.46], [0, 0.14], [0.15, 0.46]] as P[] },
  ...(casco
    ? [
        { pts: arco([0, -0.37], 0.13, 180, 360) },
        { pts: [[-0.2, -0.37], [0.2, -0.37]] as P[] },
      ]
    : []),
];

export const FIGURAS = {
  casa: [
    { pts: [[-0.4, -0.04], [-0.4, 0.45], [0.4, 0.45], [0.4, -0.04]] },
    { pts: [[-0.5, 0.02], [0, -0.44], [0.5, 0.02]] },
    { pts: [[-0.09, 0.45], [-0.09, 0.18], [0.09, 0.18], [0.09, 0.45]] },
    { pts: [[0.18, 0.04], [0.32, 0.04], [0.32, 0.18], [0.18, 0.18]], cerrar: true },
  ],
  /** La casa que imagina otro: plana, con torre. Se lee distinta a `casa` de un vistazo. */
  casa_otra: [
    { pts: [[-0.46, 0.45], [-0.46, -0.08], [0.12, -0.08], [0.12, 0.45]], cerrar: true },
    { pts: [[0.12, 0.45], [0.12, -0.36], [0.44, -0.36], [0.44, 0.45]] },
    { pts: [[0.08, -0.36], [0.28, -0.56], [0.48, -0.36]] },
    { pts: [[-0.36, 0.06], [-0.2, 0.06], [-0.2, 0.2], [-0.36, 0.2]], cerrar: true },
    { pts: [[-0.08, 0.06], [0.02, 0.06], [0.02, 0.2], [-0.08, 0.2]], cerrar: true },
    { pts: [[0.22, -0.2], [0.34, -0.2], [0.34, -0.06], [0.22, -0.06]], cerrar: true },
  ],
  persona: persona(false),
  maestro: persona(true),
  martillo: [
    { pts: [[-0.38, 0.42], [0.12, -0.08]] },
    { pts: [[-0.094, -0.234], [0.046, -0.374], [0.414, -0.006], [0.274, 0.134]], cerrar: true },
  ],
  /** Plano de planta visto desde arriba: contorno, muros interiores, puerta y una cota encima. */
  plano: [
    { pts: [[-0.5, -0.36], [0.5, -0.36], [0.5, 0.42], [-0.5, 0.42]], cerrar: true },
    { pts: [[-0.08, -0.36], [-0.08, 0.06]] },
    { pts: [[-0.5, 0.06], [0.16, 0.06]] },
    { pts: [[0.16, 0.06], [0.16, 0.42]] },
    { pts: arco([0.16, 0.06], 0.16, -90, 0, 8) },
    { pts: [[-0.5, -0.47], [0.5, -0.47]] },
    { pts: [[-0.5, -0.51], [-0.5, -0.43]] },
    { pts: [[0.5, -0.51], [0.5, -0.43]] },
  ],
  pared: [
    { pts: [[-0.5, -0.3], [0.5, -0.3], [0.5, 0.3], [-0.5, 0.3]], cerrar: true },
    { pts: [[-0.5, -0.1], [0.5, -0.1]] },
    { pts: [[-0.5, 0.1], [0.5, 0.1]] },
    { pts: [[-0.15, -0.3], [-0.15, -0.1]] },
    { pts: [[0.2, -0.3], [0.2, -0.1]] },
    { pts: [[0.02, -0.1], [0.02, 0.1]] },
    { pts: [[-0.3, 0.1], [-0.3, 0.3]] },
    { pts: [[0.3, 0.1], [0.3, 0.3]] },
  ],
  check: [{ pts: [[-0.36, 0.02], [-0.1, 0.3], [0.42, -0.36]] }],
  distinto: [
    { pts: [[-0.4, -0.12], [0.4, -0.12]] },
    { pts: [[-0.4, 0.12], [0.4, 0.12]] },
    { pts: [[0.18, -0.42], [-0.18, 0.42]] },
  ],
  pregunta: [
    { pts: [...arco([0, -0.2], 0.2, 200, 400, 14), [0, 0.12]] },
    { circulo: [0, 0.36], r: 0.03 },
  ],
  /** Lupa: lente y mango. Para auditar o revisar. */
  lupa: [
    { circulo: [-0.1, -0.1], r: 0.3, desde: -135 },
    { pts: [[0.12, 0.12], [0.44, 0.44]] as P[] },
  ],
  /** Candado cerrado: arco, cuerpo y cerradura. Para seguro, protegido, nada expuesto. */
  candado: [
    { pts: [[-0.2, -0.02], [-0.2, -0.2], ...arco([0, -0.2], 0.2, 180, 360, 12), [0.2, -0.02]] as P[] },
    { pts: [[-0.32, -0.02], [0.32, -0.02], [0.32, 0.45], [-0.32, 0.45]], cerrar: true },
    { circulo: [0, 0.16], r: 0.05, desde: -90 },
    { pts: [[0, 0.21], [0, 0.32]] as P[] },
  ],
  /** Hoja de calendario con argollas y dos marcas. Para días y plazos. */
  calendario: [
    { pts: [[-0.42, -0.34], [0.42, -0.34], [0.42, 0.44], [-0.42, 0.44]], cerrar: true },
    { pts: [[-0.42, -0.12], [0.42, -0.12]] as P[] },
    { pts: [[-0.2, -0.46], [-0.2, -0.24]] as P[] },
    { pts: [[0.2, -0.46], [0.2, -0.24]] as P[] },
    { pts: [[-0.26, 0.02], [-0.1, 0.18]] as P[] },
    { pts: [[-0.1, 0.02], [-0.26, 0.18]] as P[] },
    { pts: [[0.06, 0.02], [0.22, 0.18]] as P[] },
    { pts: [[0.22, 0.02], [0.06, 0.18]] as P[] },
  ],
  /** Bandera de meta: mástil y paño a cuadros. Para el punto final, el goal. */
  bandera: [
    { pts: [[-0.3, 0.48], [-0.3, -0.46]] as P[] },
    { pts: [[-0.3, -0.44], [0.08, -0.5], [0.42, -0.4], [0.4, -0.06], [0.06, -0.14], [-0.3, -0.08]] as P[] },
    { pts: [[-0.12, -0.47], [-0.12, -0.11]] as P[] },
    { pts: [[0.08, -0.5], [0.06, -0.14]] as P[] },
    { pts: [[0.24, -0.45], [0.23, -0.1]] as P[] },
    { pts: [[-0.3, -0.27], [0.41, -0.23]] as P[] },
    { pts: [[-0.44, 0.48], [-0.16, 0.48]] as P[] },
  ],
  /** Infinito: un ocho acostado de un solo trazo. Para «nunca termina». */
  infinito: [
    {
      pts: Array.from({ length: 41 }, (_, i) => {
        const t = (i / 40) * Math.PI * 2;
        const d = 1 + Math.sin(t) ** 2;
        return [(0.46 * Math.cos(t)) / d, (0.46 * Math.sin(t) * Math.cos(t)) / d] as P;
      }),
    },
  ],
  /** Monitor: pantalla, base y una barra de navegador. Para la página, la landing, el navegador. */
  pantalla: [
    { pts: [[-0.48, -0.36], [0.48, -0.36], [0.48, 0.24], [-0.48, 0.24]], cerrar: true },
    { pts: [[-0.48, -0.24], [0.48, -0.24]] as P[] },
    { circulo: [-0.4, -0.3], r: 0.025 },
    { pts: [[-0.06, 0.24], [-0.1, 0.42], [0.1, 0.42], [0.06, 0.24]] as P[] },
    { pts: [[-0.24, 0.43], [0.24, 0.43]] as P[] },
  ],
  /** Flecha de puntero del mouse. Para seleccionar, hacer clic. */
  cursor: [
    { pts: [[-0.28, -0.44], [-0.28, 0.3], [-0.1, 0.13], [0.04, 0.44], [0.16, 0.38], [0.02, 0.08], [0.26, 0.06]], cerrar: true },
  ],
  /** Base de datos: cilindro de tres discos. */
  bd: [
    { pts: arco([0, -0.32], 0.36, 0, 360, 24).map(([x, y]) => [x, -0.32 + (y + 0.32) * 0.3] as P) },
    { pts: [[-0.36, -0.32], [-0.36, 0.34]] as P[] },
    { pts: [[0.36, -0.32], [0.36, 0.34]] as P[] },
    { pts: arco([0, 0.01], 0.36, 0, 180, 12).map(([x, y]) => [x, 0.01 + (y - 0.01) * 0.3] as P) },
    { pts: arco([0, 0.34], 0.36, 0, 180, 12).map(([x, y]) => [x, 0.34 + (y - 0.34) * 0.3] as P) },
  ],
  /** Carrito de compras. Para tienda, venta, e-commerce. */
  carrito: [
    { pts: [[-0.48, -0.34], [-0.32, -0.34], [-0.18, 0.18], [0.34, 0.18], [0.44, -0.2], [-0.26, -0.2]] as P[] },
    { circulo: [-0.12, 0.34], r: 0.07 },
    { circulo: [0.28, 0.34], r: 0.07 },
  ],
  /** Globo de chat con tres puntos. Para chatbot, mensaje, pedirle algo con palabras. */
  chat: [
    { pts: [[-0.44, -0.34], [0.44, -0.34], [0.44, 0.18], [-0.08, 0.18], [-0.3, 0.4], [-0.24, 0.18], [-0.44, 0.18]], cerrar: true },
    { circulo: [-0.2, -0.08], r: 0.04 },
    { circulo: [0, -0.08], r: 0.04 },
    { circulo: [0.2, -0.08], r: 0.04 },
  ],
  /** Flecha en círculo que vuelve sobre sí misma. Para loop, ciclo, repetir. */
  bucle: [
    { pts: arco([0, 0], 0.38, -60, 250, 30) },
    { pts: [[0.05, -0.46], [0.2, -0.33], [0.02, -0.22]] as P[] },
  ],
  /** Botón en píldora con texto (rayita) y el puntero encima. */
  boton: [
    { pts: [...arco([-0.26, 0], 0.18, 90, 270, 10), ...arco([0.26, 0], 0.18, -90, 90, 10)], cerrar: true },
    { pts: [[-0.2, 0], [0.2, 0]] as P[] },
  ],
  /** Hoja con renglones y esquina doblada. Para formulario, documento, plantilla. */
  documento: [
    { pts: [[-0.34, -0.46], [0.18, -0.46], [0.34, -0.3], [0.34, 0.46], [-0.34, 0.46]], cerrar: true },
    { pts: [[0.18, -0.46], [0.18, -0.3], [0.34, -0.3]] as P[] },
    { pts: [[-0.2, -0.16], [0.2, -0.16]] as P[] },
    { pts: [[-0.2, 0.02], [0.2, 0.02]] as P[] },
    { pts: [[-0.2, 0.2], [0.08, 0.2]] as P[] },
  ],
  /** Embudo de ventas. */
  embudo: [
    { pts: [[-0.46, -0.4], [0.46, -0.4], [0.1, 0.06], [0.1, 0.44], [-0.1, 0.36], [-0.1, 0.06]], cerrar: true },
    { pts: [[-0.3, -0.2], [0.3, -0.2]] as P[] },
  ],
  /** Foto: marco, montaña y sol. Para imágenes generadas. */
  imagen: [
    { pts: [[-0.46, -0.36], [0.46, -0.36], [0.46, 0.36], [-0.46, 0.36]], cerrar: true },
    { pts: [[-0.46, 0.26], [-0.14, -0.08], [0.06, 0.12], [0.2, 0], [0.46, 0.24]] as P[] },
    { circulo: [0.22, -0.18], r: 0.07 },
  ],
  /** Estrella de cinco puntas. Para reseñas, calificación. */
  estrella: [
    {
      pts: Array.from({ length: 10 }, (_, i) => {
        const a = ((-90 + i * 36) * Math.PI) / 180;
        const r = i % 2 ? 0.2 : 0.46;
        return [Math.cos(a) * r, Math.sin(a) * r + 0.04] as P;
      }),
      cerrar: true,
    },
  ],
} satisfies Record<string, Trazo[]>;

export type Figura = keyof typeof FIGURAS;
export const NOMBRES_FIGURAS = Object.keys(FIGURAS) as [Figura, ...Figura[]];

const f2 = (n: number) => n.toFixed(2);

/** Paths en px de una figura centrada en (x, y) con lado `tam`. */
export const figuraEnPaths = (figura: Figura, x: number, y: number, tam: number): { d: string; cerrada: boolean }[] =>
  (FIGURAS[figura] as Trazo[]).map((t) => {
    if ("circulo" in t) {
      const pts = arco(t.circulo, t.r, t.desde ?? 0, (t.desde ?? 0) + 360, 24);
      return { d: pts.map(([a, b], i) => `${i ? "L" : "M"} ${f2(x + a * tam)} ${f2(y + b * tam)}`).join(" "), cerrada: true };
    }
    const pts = t.cerrar ? [...t.pts, t.pts[0]] : t.pts;
    return { d: pts.map(([a, b], i) => `${i ? "L" : "M"} ${f2(x + a * tam)} ${f2(y + b * tam)}`).join(" "), cerrada: !!t.cerrar };
  });

/** Contorno de nube de pensamiento: una elipse con ondas hacia afuera, como se dibuja a mano. */
export const dNube = (x: number, y: number, ancho: number, alto: number, ondas = 9) => {
  const n = 96;
  const pts = Array.from({ length: n + 1 }, (_, i) => {
    const t = (i / n) * Math.PI * 2 - Math.PI / 2;
    const bulto = 1 + 0.09 * Math.abs(Math.sin((t + Math.PI / 2) * (ondas / 2)));
    return `${i ? "L" : "M"} ${f2(x + Math.cos(t) * (ancho / 2) * bulto * 0.92)} ${f2(y + Math.sin(t) * (alto / 2) * bulto * 0.92)}`;
  });
  return pts.join(" ");
};
