/**
 * Zonas seguras de un reel 9:16 (Reels, TikTok, Shorts), en px sobre el lienzo de referencia 1080×1920.
 * Función pura: no importa Remotion, así la usan los componentes (`useZonasSeguras` en `lib/escala.ts`) y las
 * pruebas de las plantillas (`scripts/test-acento.mjs`).
 *
 * Medido en las recetas y en la guía de Meta para Reels:
 * - nada en los 250 px de arriba (barra de la app);
 * - nada desde y = 1500 hacia abajo (descripción y botones), salvo el subtítulo, que vive en 1380–1440;
 * - 120 px libres en la columna derecha (iconos de like, comentario y compartir).
 */

export const REF = { ancho: 1080, alto: 1920 } as const;

export const ZONA = {
  arriba: 250,
  abajo: 1500,
  derecha: 120,
  lados: 60,
  /** Franja del subtítulo: la línea base cae dentro, entre el 72 % y el 75 % del alto. */
  subtitulo: { desde: 1380, hasta: 1440 },
} as const;

export type Rect = { x: number; y: number; w: number; h: number };

/** Rostro supuesto del presentador en fracciones del cuadro (encuadre típico de un talking head 9:16). */
export type RostroFrac = { x: number; y: number; w: number; h: number };
export const ROSTRO_DEFECTO: RostroFrac = { x: 0.28, y: 0.16, w: 0.44, h: 0.3 };

export type Zonas = {
  /** Escala px del lienzo → px de referencia (1 en 1080×1920). */
  k: number;
  arriba: number;
  abajo: number;
  derecha: number;
  lados: number;
  subtituloDesde: number;
  subtituloHasta: number;
  /** Rectángulo donde se puede poner contenido (sin el subtítulo, que tiene su franja). */
  contenido: Rect;
  /** Columna de iconos de la derecha: nada puede entrar aquí. */
  columnaIconos: Rect;
};

/**
 * Zonas para un lienzo cualquiera. En 9:16 son las de referencia escaladas; en otros formatos (4:5, 1:1, 16:9)
 * el reel no existe y se usan los márgenes proporcionales del lienzo (14 % arriba, 20 % abajo).
 */
export const zonasSeguras = (ancho: number, alto: number): Zonas => {
  const vertical916 = Math.abs(ancho / alto - REF.ancho / REF.alto) < 0.01;
  const kx = ancho / REF.ancho;
  const ky = alto / REF.alto;
  const k = Math.min(kx, ky);
  const arriba = vertical916 ? ZONA.arriba * ky : alto * 0.14;
  const abajo = vertical916 ? ZONA.abajo * ky : alto * 0.8;
  const derecha = (vertical916 ? ZONA.derecha : 72) * kx;
  const lados = ZONA.lados * kx;
  const subtituloDesde = vertical916 ? ZONA.subtitulo.desde * ky : alto * 0.72;
  const subtituloHasta = vertical916 ? ZONA.subtitulo.hasta * ky : alto * 0.75;
  return {
    k,
    arriba,
    abajo,
    derecha,
    lados,
    subtituloDesde,
    subtituloHasta,
    contenido: { x: lados, y: arriba, w: ancho - lados - derecha, h: subtituloDesde - arriba - 12 * ky },
    columnaIconos: { x: ancho - derecha, y: 0, w: derecha, h: alto },
  };
};

export const chocan = (a: Rect, b: Rect) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

/** Rectángulo del rostro en px del lienzo. */
export const rostroRect = (ancho: number, alto: number, r: RostroFrac = ROSTRO_DEFECTO): Rect => ({
  x: r.x * ancho,
  y: r.y * alto,
  w: r.w * ancho,
  h: r.h * alto,
});

/** `true` si el rectángulo cabe entero en el área de contenido (no pisa los 250 px de arriba, ni 1500+, ni la columna de iconos). */
export const dentroDeZona = (r: Rect, z: Zonas, margenAbajo = z.abajo) =>
  r.x >= 0 && r.y >= z.arriba && r.x + r.w <= z.columnaIconos.x && r.y + r.h <= margenAbajo;

/** Mueve el rectángulo lo mínimo para que entre en el área de contenido. */
export const ajustarAZona = (r: Rect, z: Zonas): Rect => ({
  ...r,
  x: Math.min(Math.max(r.x, 0), z.columnaIconos.x - r.w),
  y: Math.min(Math.max(r.y, z.arriba), z.abajo - r.h),
});

/**
 * Caja de un sticker: siempre pegado a un lado, nunca en la columna de iconos.
 * `y` es el centro vertical en fracción del alto. El giro puede sacarlo unos px de su caja: se le suma un margen.
 */
export const cajaSticker = (ancho: number, alto: number, lado: "izq" | "der", y: number, tam: number, z = zonasSeguras(ancho, alto)): Rect => {
  const alt = tam; // los stickers son casi cuadrados
  const x = lado === "izq" ? 40 * z.k : z.columnaIconos.x - tam - 28 * z.k;
  return { x, y: y * alto - alt / 2, w: tam, h: alt };
};
