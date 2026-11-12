/**
 * Geometría y reglas de tiempo de `presentacion-bambu` (MON-013, excepción D-044 de DESIGN.md).
 *
 * Archivo sin importaciones a propósito: lo leen la plantilla (Remotion) y las pruebas de elmaster-contenido
 * (`pruebas/plantillas.test.tsx`), que no tienen React ni zod a mano. Todo en píxeles de 1080x1920.
 */
export type Caja = { x0: number; y0: number; x1: number; y1: number };

export const ANCHO = 1080;
export const ALTO = 1920;
export const LIENZO: Caja = { x0: 0, y0: 0, x1: ANCHO, y1: ALTO };

/** Zona segura de texto 9:16 (DESIGN.md · Zonas seguras y cajas). */
export const ZONA_SEGURA: Caja = { x0: 64, y0: 270, x1: 940, y1: 1440 };

/**
 * Caja héroe de Bambú (D-044): 800 x 1100, abajo a la derecha. Es también su placa `acentoClaro`: la toma
 * nunca va sin placa y no existe la pantalla completa. Las tomas fuente son 9:16 con alfa y se encajan con
 * `objectFit: contain` pegadas abajo, así el panda apoya sobre el borde inferior de la placa.
 */
export const CAJA_HEROE: Caja = { x0: 140, y0: 620, x1: 940, y1: 1720 };
export const PLACA_HEROE: Caja = CAJA_HEROE;

/**
 * Zona de título (y 270 a 404), encima de todo: el nombre "BAMBÚ" del primer plano y, al final, la cuenta y el
 * cierre de marca. Nunca coincide con los subtítulos ni con la caja.
 */
export const ZONA_TITULO: Caja = { x0: 64, y0: 270, x1: 940, y1: 404 };

/**
 * Franja de subtítulos de esta plantilla (y 410 a 612). La caja héroe ocupa la parte baja y la franja media
 * de Alexander (y 800-976) quedaría encima de Bambú, así que los subtítulos suben a la franja media-alta de la
 * zona segura, justo sobre la caja: no tapan la cara de Bambú (que empieza en y 620). Dentro van el chip
 * "BAMBÚ" (44 px, y 410-454) y el bloque de 2 líneas de 60 px con 16 px de relleno (152 px, y 460-612).
 * Máximo 22 caracteres por línea.
 */
export const FRANJA_SUBTITULOS: Caja = { x0: 64, y0: 410, x1: 940, y1: 612 };
export const CHIP_ALTO = 44;
export const SUBTITULO_ALTO = 152;

export const intersecta = (a: Caja, b: Caja) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
export const dentro = (a: Caja, b: Caja) => a.x0 >= b.x0 && a.y0 >= b.y0 && a.x1 <= b.x1 && a.y1 <= b.y1;

export const TOMA_MIN_S = 3;
export const TOMA_MAX_S = 8;
export const TOMAS_MIN = 1;
export const TOMAS_MAX = 3;
/** Aire mínimo entre una toma y la siguiente, y alrededor de un plano de texto. */
export const SEPARACION_MIN_S = 0.5;

export type TramoS = { inicio: number; fin: number };
export type Problema = { campo: string; mensaje: string };

type PropsTiempos = {
  tomas: TramoS[];
  textos: { planos: TramoS[] };
};

const EPS = 1e-6;

/**
 * Reglas de tiempo que el esquema de zod aplica con `superRefine` y que las pruebas ejecutan tal cual:
 * entre 1 y 3 tomas de 3 a 8 s, sin solaparse y con al menos 0,5 s entre una y otra; los planos de texto no
 * pisan una toma ni a otro plano; y entre dos tomas siempre hay un plano de texto (nunca dos tomas seguidas).
 */
export const validarTiempos = (p: PropsTiempos): Problema[] => {
  const mal: Problema[] = [];
  const { tomas, textos } = p;
  const planos = textos.planos;
  if (tomas.length < TOMAS_MIN || tomas.length > TOMAS_MAX) {
    mal.push({ campo: "tomas", mensaje: `entre ${TOMAS_MIN} y ${TOMAS_MAX} tomas` });
  }
  tomas.forEach((t, i) => {
    const d = t.fin - t.inicio;
    if (d < TOMA_MIN_S - EPS || d > TOMA_MAX_S + EPS) {
      mal.push({ campo: `tomas.${i}.fin`, mensaje: `una toma de Bambú dura entre ${TOMA_MIN_S} y ${TOMA_MAX_S} s` });
    }
  });
  planos.forEach((q, i) => {
    if (q.fin - q.inicio <= 0) mal.push({ campo: `textos.planos.${i}.fin`, mensaje: "el plano termina después de empezar" });
  });
  const ordenadas = tomas.map((t, i) => ({ ...t, i })).sort((a, b) => a.inicio - b.inicio);
  for (let k = 1; k < ordenadas.length; k++) {
    const a = ordenadas[k - 1]!;
    const b = ordenadas[k]!;
    if (b.inicio < a.fin - EPS) {
      mal.push({ campo: `tomas.${b.i}.inicio`, mensaje: `la toma ${b.i} se solapa con la toma ${a.i}` });
    } else if (b.inicio - a.fin < SEPARACION_MIN_S - EPS) {
      mal.push({ campo: `tomas.${b.i}.inicio`, mensaje: `entre tomas debe haber al menos ${String(SEPARACION_MIN_S).replace(".", ",")} s` });
    } else if (!planos.some((q) => q.inicio >= a.fin - EPS && q.fin <= b.inicio + EPS && q.fin > q.inicio)) {
      mal.push({ campo: `tomas.${b.i}.inicio`, mensaje: "dos tomas seguidas: entre ellas va un plano de texto" });
    }
  }
  planos.forEach((q, i) => {
    tomas.forEach((t, j) => {
      if (q.inicio < t.fin - EPS && t.inicio < q.fin - EPS) {
        mal.push({ campo: `textos.planos.${i}.inicio`, mensaje: `el plano de texto ${i} pisa la toma ${j}` });
      }
    });
    planos.forEach((r, j) => {
      if (j > i && q.inicio < r.fin - EPS && r.inicio < q.fin - EPS) {
        mal.push({ campo: `textos.planos.${j}.inicio`, mensaje: `el plano de texto ${j} se solapa con el ${i}` });
      }
    });
  });
  return mal;
};
