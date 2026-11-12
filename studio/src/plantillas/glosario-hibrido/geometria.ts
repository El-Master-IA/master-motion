/**
 * Geometría 9:16 (1080x1920) de DESIGN.md · "Zonas seguras y cajas". Es la que audita MON-004:
 * la caja de Bambú no toca la cara reservada de Alexander ni la franja de subtítulos.
 */
export type Caja = { x0: number; y0: number; x1: number; y1: number };

export const ANCHO = 1080;
export const ALTO = 1920;

export const CARA_ALEXANDER: Caja = { x0: 330, y0: 360, x1: 750, y1: 780 };
export const FRANJA_MEDIA: Caja = { x0: 64, y0: 800, x1: 940, y1: 976 };
export const CAJA_BAMBU: Caja = { x0: 440, y0: 1000, x1: 940, y1: 1720 };
export const PLACA_BAMBU: Caja = { x0: 440, y0: 1260, x1: 940, y1: 1720 };

export const intersecta = (a: Caja, b: Caja) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

export const MAX_CARACTERES_LINEA = 22;
export const MAX_LINEAS = 2;
export const MAX_PALABRAS_FRAGMENTO = 8;
export const TOMA_MIN_S = 3;
export const TOMA_MAX_S = 8;
