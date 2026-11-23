/**
 * Re-tiempado de un storyboard de NoticieroYouTube con la voz medida (render-largo, MM-03).
 *
 * El storyboard llega con tiempos estimados: cada plano está atado a una palabra y trae su `dura_s`. Al locutar, cada palabra
 * tiene su inicio y fin medidos. Aquí cada plano arranca en su palabra (el inicio siempre es el de la palabra) y su fin sale así:
 *
 *   - Un plano que no es el último termina en min(inicio + dura_s × razón, inicio del plano siguiente). La razón es cuánto
 *     más rápida o lenta salió la voz del bloque (duración medida / estimada), así que ningún plano pisa al siguiente.
 *   - Si la voz salió más lenta y queda un hueco, el plano se alarga hasta el siguiente, dejando solo el hueco que el
 *     storyboard ya traía (escalado por la razón y siempre por debajo del tope de hueco del control).
 *   - El último plano llega al menos hasta el final de la voz del bloque.
 *
 * Sin imports relativos ni dependencias: lo cargan render-largo.mjs y sus pruebas directo con Node.
 */

export const LEAD_VOZ = 0.25; // la voz de cada bloque arranca 0,25 s después de su primer cuadro
export const COLA_MIN = 0.5; // y el bloque dura al menos 0,5 s más que la voz
/** Tope de hueco bajo la voz sin ningún plano (LIMITES.huecoMax_s del contrato) y margen para no rozarlo. */
export const HUECO_MAX_S = 1.5;
const HUECO_SEGURO_S = 1.3;
const DURA_PLANO_MIN_S = 0.4;
const DURA_PLANO_MAX_S = 30;

const redondea = (n, d = 3) => +n.toFixed(d);

/** Función creciente que lleva el tiempo con la voz estimada al de la voz medida, por tramos entre palabras. */
export const construirWarp = (puntos) => {
  const xs = [0];
  const ys = [0];
  for (const [x, y] of puntos) {
    if (x > xs[xs.length - 1] + 1e-9 && y >= ys[ys.length - 1]) {
      xs.push(x);
      ys.push(y);
    }
  }
  return (t) => {
    if (t <= 0) return t;
    if (t >= xs[xs.length - 1]) return ys[ys.length - 1] + (t - xs[xs.length - 1]);
    let k = 1;
    while (xs[k] < t) k++;
    const f = (t - xs[k - 1]) / (xs[k] - xs[k - 1]);
    return ys[k - 1] + f * (ys[k] - ys[k - 1]);
  };
};

/**
 * Pone en el bloque los tiempos medidos de la voz y devuelve sus palabras nuevas, su duración y la razón voz medida / estimada.
 * `medida[i]` trae `start` y `end` de la palabra i, en segundos desde el inicio de la voz.
 */
const tiemposDelBloque = (b, medida) => {
  const viejas = b.palabras;
  const nuevas = viejas.map((p, i) => ({ texto: p.texto, ini: redondea(medida[i].start + LEAD_VOZ), fin: redondea(medida[i].end + LEAD_VOZ) }));
  const viejoFin = Math.max(...viejas.map((p) => p.fin));
  const nuevoFin = Math.max(...nuevas.map((p) => p.fin));
  const dur = redondea(Math.max(2, nuevoFin + Math.max(b.duracion_s - viejoFin, COLA_MIN)), 2);
  const spanViejo = viejoFin - viejas[0].ini;
  const spanNuevo = nuevoFin - nuevas[0].ini;
  const razon = spanViejo > 0.2 && spanNuevo > 0.2 ? spanNuevo / spanViejo : 1;
  return { nuevas, viejoFin, nuevoFin, dur, razon };
};

/** Fin de cada plano del bloque (en el orden del arreglo) con la regla de arriba. */
const finesDePlanos = (b, { nuevas, nuevoFin, dur, razon }) => {
  const viejas = b.palabras;
  const orden = b.planos.map((p, i) => ({ i, viejoIni: viejas[p.ancla.indice].ini, ini: nuevas[p.ancla.indice].ini })).sort((x, y) => x.ini - y.ini || x.i - y.i);
  const fines = new Array(b.planos.length);
  orden.forEach((o, k) => {
    const p = b.planos[o.i];
    const escalado = o.ini + p.dura_s * razon;
    const sig = orden[k + 1];
    let fin;
    if (!sig) {
      // El último plano llega al menos hasta el final de la voz y no deja más hueco que el tope hasta el final del bloque.
      fin = Math.min(dur, Math.max(escalado, nuevoFin));
      if (dur - fin > HUECO_SEGURO_S) fin = dur - HUECO_SEGURO_S;
    } else {
      const huecoViejo = Math.max(0, sig.viejoIni - (o.viejoIni + p.dura_s));
      const hueco = Math.min(huecoViejo * razon, HUECO_SEGURO_S);
      fin = Math.min(escalado, sig.ini);
      if (sig.ini - fin > hueco) fin = sig.ini - hueco; // voz más lenta: el plano se alarga hasta el siguiente
    }
    fines[o.i] = fin;
  });
  return { fines, orden };
};

/**
 * Pone en el storyboard los tiempos medidos de la voz. Cada palabra toma su inicio y fin medidos; cada plano sigue atado a su
 * palabra (mismo inicio) y su duración sale de `finesDePlanos`; el bloque dura hasta el fin de la voz más su cola. Los bloques
 * sin voz medida (pregrabada) no se tocan. Devuelve un storyboard nuevo.
 */
export const retemparStoryboard = (sb, voz) => {
  const nuevo = structuredClone(sb);
  for (const b of nuevo.bloques) {
    const v = voz.get(b.id);
    if (!v?.medida) continue;
    const t = tiemposDelBloque(b, v.medida);
    const { fines } = finesDePlanos(b, t);
    const viejas = b.palabras;
    b.planos.forEach((p, i) => {
      const ini = t.nuevas[p.ancla.indice].ini;
      p.dura_s = redondea(Math.min(DURA_PLANO_MAX_S, Math.max(DURA_PLANO_MIN_S, fines[i] - ini)), 2);
      // Si el plano creció más que su tramo de clip, el tramo se alarga lo justo (el clip se congela en su último cuadro si no alcanza).
      if (p.tipo === "broll_video" && p.hasta - p.desde < p.dura_s) p.hasta = redondea(p.desde + p.dura_s, 2);
    });
    if (b.zocalo) {
      const puntos = viejas.map((p, i) => [p.ini, t.nuevas[i].ini]);
      puntos.push([t.viejoFin, t.nuevoFin], [b.duracion_s, t.dur]);
      puntos.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
      const warp = construirWarp(puntos);
      const ini = viejas[b.zocalo.ancla.indice].ini;
      b.zocalo.dura_s = redondea(Math.min(12, Math.max(0.8, warp(ini + b.zocalo.dura_s) - warp(ini))), 2);
    }
    b.palabras = t.nuevas;
    b.duracion_s = Math.min(300, t.dur);
    b.locucion = { ...b.locucion, tiempos: "medidos" };
  }
  return nuevo;
};
