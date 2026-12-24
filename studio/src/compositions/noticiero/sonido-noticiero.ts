/**
 * Efectos de sonido del noticiero: un sonido concreto del banco `studio/public/sfx-db` por gesto, sutil y con causa visible
 * (kb/12 §5). Todos son de earshot (MIT, hechos en código); el origen y la licencia de cada uno están en
 * `public/sfx-db/index.json` y el ejecutor los copia al informe del render. El nivel de cada rol sale de `marca/sonido.json`;
 * `gain` es lo que se baja o se sube sobre ese nivel.
 */
export const SFX_NOTICIERO = {
  /** Barrido de la cortina de marca entre bloques: el pico cae en el cuadro que tapa el corte. */
  cortina: { role: "whoosh.long", id: "earshot/pro_whoosh_big/swell", gain: -2 },
  /** Cortinas del medio: whoosh corto, para no pasar de dos largos por pieza (S-02). */
  cortinaCorta: { role: "whoosh.short", id: "earshot/whoosh_fast/tight", gain: -4 },
  /** Empuje o máscara entre dos planos. */
  transicion: { role: "whoosh.short", id: "earshot/whoosh_fast/tight", gain: -9 },
  /** Entra el zócalo. */
  zocalo: { role: "whoosh.short", id: "earshot/swish/zing", gain: -6 },
  /** Entra la placa de una cifra. */
  cifraEntra: { role: "whoosh.short", id: "earshot/swish/blade", gain: -8 },
  /** La cifra frena en su valor. */
  cifraLlega: { role: "hit", id: "earshot/pro_impact/short", gain: -11 },
  /** Un punto de un gráfico (el primero y uno del medio). */
  graficoPunto: { role: "tick", id: "earshot/pro_tap/soft", gain: 4 },
  /** El último punto de un gráfico. */
  graficoUltimo: { role: "pop", id: "earshot/pro_pop_in/round", gain: -2 },
  /** Entra una cita. */
  cita: { role: "whoosh.short", id: "earshot/swish/soft", gain: -9 },
  /** Entra la cartela del episodio o un rótulo grande. */
  titulo: { role: "whoosh.short", id: "earshot/whoosh_fast/whip", gain: -8 },
  /** Cierre: firma del medio y el botón que se presiona. */
  cierre: { role: "bell", id: "earshot/logo_sting/soft_bloom", gain: -4 },
  boton: { role: "click", id: "earshot/pro_tap/double", gain: 2 },
} as const;
