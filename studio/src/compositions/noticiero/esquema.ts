import { z } from "zod";
import { CAJAS, FUENTES_ESTUDIO, FUENTES_POR_MEDIO, ajustarA, anchoEjeGrafico, formatoCifra, unidadAparte } from "./medida.ts";

/**
 * Contrato de `NoticieroYouTube`: el video noticioso 1920x1080 a 30 fps por bloques (D-035, MM-02).
 * El único import relativo es `medida.ts`, con su extensión: `scripts/test-noticiero.mjs` y el ejecutor lo cargan directo con Node, y
 * `schemas/storyboard-noticiero.schema.json` sale de aquí (`node scripts/test-noticiero.mjs --escribir-esquema`).
 *
 * Un video son bloques (apertura, nota, contexto, resumen, cierre). Cada bloque trae su locución con el tiempo de
 * cada palabra y planos ligados a una palabra: el plano arranca cuando esa palabra empieza. El storyboard no trae
 * colores, fuentes ni rutas libres: la marca sale del medio y cada archivo es `<carpeta>/<nombre>.<ext>`.
 *
 * `validar` es el control: una lista de hallazgos que, si no sale vacía, impide renderizar.
 */

export const LIMITES = {
  fps: 30,
  ancho: 1920,
  alto: 1080,
  /** Tiempo máximo bajo la voz sin ningún plano en pantalla (MM-02). */
  huecoMax_s: 1.5,
  /** Palabras máximas de un rótulo (MM-02). */
  rotuloPalabrasMax: 6,
  /** Volumen máximo del audio original de un broll: «bajo» es 0,15 o menos; lo demás va en silencio. */
  volumenBrollMax: 0.15,
  /** Los enteros hasta este valor se pueden decir o escribir sin que estén en una fuente («3 claves»). */
  enteroLibreMax: 10,
};

/** Licencias admitidas para material (D-036). Todo lo demás se descarta. */
export const LICENCIAS = ["nota-propia", "oficial", "pexels", "unsplash", "magnific-stock", "cc0", "cc-by", "permiso-escrito"] as const;
/** D-036: no se usan capturas de artículos de otros medios; una captura solo puede ser propia, oficial o con permiso. */
export const LICENCIAS_CAPTURA = ["nota-propia", "oficial", "permiso-escrito"] as const;
/** Medios con su marca en `marca/medios/<id>.json`. La composición toma de ahí el nombre; un medio que no esté aquí no pasa el control. */
export const MEDIOS_REGISTRADOS = ["medio-ejemplo"] as const;
export const TIPOS_BLOQUE = ["apertura", "nota", "contexto", "resumen", "cierre"] as const;
export const TIPOS_PLANO = ["broll_video", "foto_kenburns", "captura", "cifra", "grafico", "mapa", "frase", "rotulo"] as const;
export const ESTILOS_ROTULO = ["nombre", "frase", "titulo_episodio", "cierre"] as const;
/**
 * Cómo entra un plano sobre el anterior. `auto` elige por el bloque y la posición del plano (la mayoría corte, algunos
 * empuje o máscara, nunca dos iguales seguidos que no sean corte): variado y sobrio, y siempre el mismo para el mismo storyboard.
 */
export const TRANSICIONES = ["auto", "corte", "empuje", "mascara"] as const;
/**
 * Cómo se encuadra una foto. `contener` la muestra entera con margen sobre una copia desenfocada de sí misma (logos, imágenes
 * de fondo plano, verticales); `cubrir` llena el cuadro. `auto` lo decide el ejecutor mirando la imagen (ver render-largo).
 */
export const ENCUADRES = ["auto", "cubrir", "contener"] as const;

/**
 * Lista cerrada de prefijos y sufijos de cifra y de unidades de gráfico. Cada una dice su factor, si es porcentaje, qué tiene
 * que decir la fuente y, si es una moneda o una unidad (US$, COP, €, pp, puntos, veces), que la fuente la diga pegada al
 * número («US$ 448», «448 dólares», «8 puntos»). Todo lo que no esté en la lista se rechaza en el esquema.
 *
 * Unidades que no están aquí (km, años, empleados, personas…) van en la `etiqueta` de la cifra, no en el sufijo. El signo de
 * una cifra negativa va dentro del `valor` (−12,4): no hay forma fiable de comprobar el sentido («baja», «sube») contra la
 * fuente, así que se verifica la magnitud y el signo queda a cargo de quien arma el storyboard.
 */
type UnidadCifra = { factor: number; porciento: boolean; dice: RegExp[]; unidad?: string };
const MIL = /(?<![\p{L}])mil(?![\p{L}])/u;
const ESCALA_FUENTE: Record<string, [number, RegExp]> = {
  mil: [1e3, MIL],
  millones: [1e6, /mill[oó]n/],
  "mil millones": [1e9, /mil millones|miles de millones/],
  billones: [1e12, /bill[oó]n/],
};
const MONEDA_FUENTE: Record<string, RegExp> = { "US$": /us\$|d[oó]lar/i, COP: /(?<![\p{L}])cop(?![\p{L}])|peso/iu, "€": /€|euro/i, $: /\$|d[oó]lar|peso/i };
const PP = /(?<![\p{L}\d])pp(?![\p{L}\d])|puntos? porcentuales?/u;
const llano = (factor: number, dice: RegExp[] = [], unidad?: string): UnidadCifra => ({ factor, porciento: false, dice, unidad });
const combos = (formato: (escala: string, moneda: string) => string) =>
  Object.fromEntries(
    Object.entries(ESCALA_FUENTE)
      .filter(([e]) => e !== "mil")
      .flatMap(([e, [f, re]]) =>
        (["US$", "COP", "€"] as const).map((m) => [formato(e, m), llano(f, [re, MONEDA_FUENTE[m]!], m)]),
      ),
  );
const BASE_UNIDADES: Record<string, UnidadCifra> = {
  "": llano(1),
  "%": { factor: 1, porciento: true, dice: [/%|por ciento/] },
  pp: llano(1, [PP], "pp"),
  puntos: llano(1, [/puntos?/], "puntos"),
  "US$": llano(1, [MONEDA_FUENTE["US$"]!], "US$"),
  COP: llano(1, [MONEDA_FUENTE.COP!], "COP"),
  "€": llano(1, [MONEDA_FUENTE["€"]!], "€"),
  veces: llano(1, [/veces/], "veces"),
  mil: llano(1e3, [MIL]),
  millones: llano(1e6, [ESCALA_FUENTE.millones![1]]),
  "mil millones": llano(1e9, [ESCALA_FUENTE["mil millones"]![1]]),
  billones: llano(1e12, [ESCALA_FUENTE.billones![1]]),
};
/** Sufijos de una cifra: texto pegado al valor, con su espacio inicial. */
export const SUFIJOS: Record<string, UnidadCifra> = {
  ...Object.fromEntries(Object.entries(BASE_UNIDADES).map(([k, v]) => [k === "" || k === "%" ? k : ` ${k}`, v])),
  " M": llano(1e6, [/mill[oó]n/]),
  " MM": llano(1e6, [/mill[oó]n/]),
  " K": llano(1e3, [MIL]),
  ...combos((e, m) => ` ${e} de ${m}`),
};
/** Unidades del eje de un gráfico: la moneda va antes de la escala («US$ millones»). */
export const UNIDADES: Record<string, UnidadCifra> = { ...BASE_UNIDADES, ...combos((e, m) => `${m} ${e}`) };
/** Prefijos de una cifra (monedas pegadas al número): la fuente tiene que decir esa moneda junto al valor. */
export const PREFIJOS: Record<string, { unidad?: string }> = { "": {}, "US$ ": { unidad: "US$" }, "€ ": { unidad: "€" }, "COP ": { unidad: "COP" }, "$ ": { unidad: "$" } };

const texto = (max: number) => z.string().trim().min(1).max(max);
const idSeguro = z.string().regex(/^[a-z0-9][a-z0-9-]{0,63}$/);
const zArchivo = z.string().regex(/^[a-z0-9-]+\/[a-z0-9-]+\.(mp4|webm|jpg|jpeg|png|webp)$/);
const zArchivoAudio = z.string().regex(/^[a-z0-9-]+\/[a-z0-9-]+\.wav$/);
const zArchivoPermiso = z.string().regex(/^[a-z0-9-]+\/[a-z0-9-]+\.(pdf|png|jpg|txt)$/);

/** Una fuente declarada: lo único contra lo que se verifican cifras y citas. */
export const zFuente = z.strictObject({
  id: idSeguro,
  /** Nombre del medio o de la entidad que publica («Infobae», «Mercado Libre»). */
  medio: texto(80),
  titulo: texto(300),
  url: z.url(),
  /** Texto de la fuente: extracto o cuerpo. Las cifras y citas del video tienen que estar aquí. */
  texto: z.string().trim().min(1).max(40000),
});

const comunRecurso = {
  id: idSeguro,
  tipo: z.enum(["video", "foto", "captura"]),
  archivo: zArchivo,
  /** Qué muestra, en palabras simples. */
  descripcion: texto(200),
  encuadre: z.enum(ENCUADRES).default("auto"),
};

/** Un recurso real no entra sin crédito ni licencia del catálogo D-036. */
const zRecursoReal = z.strictObject({
  origen: z.literal("real"),
  ...comunRecurso,
  credito: z.string().trim().min(3).max(120),
  licencia: z.enum(LICENCIAS),
  /** `oficial` y `permiso-escrito` la exigen: página de origen o del permiso. */
  url_origen: z.url().optional(),
  /** Alternativa a `url_origen` en `permiso-escrito`: el archivo del permiso. */
  permiso: zArchivoPermiso.optional(),
});

/** Una imagen de IA solo ilustra, y las tres confirmaciones solo admiten `true`. */
const zRecursoIa = z.strictObject({
  origen: z.literal("ia"),
  ...comunRecurso,
  /** Herramienta que la generó. */
  credito: z.string().trim().min(3).max(120),
  representa: z.enum(["concepto", "objeto", "lugar-generico", "escena-ilustrativa"]),
  sin_personas_reales: z.literal(true),
  sin_logos_ajenos: z.literal(true),
  no_presenta_el_hecho: z.literal(true),
});

export const zRecurso = z.discriminatedUnion("origen", [zRecursoReal, zRecursoIa]);

export const zPalabra = z.strictObject({
  texto: texto(40),
  /** Segundos desde el inicio del bloque. */
  ini: z.number().min(0).max(3600),
  fin: z.number().min(0).max(3600),
});

/** Palabra de la locución a la que se ata un plano; `palabra` evita que el plano se corra si cambia el guion. */
const zAncla = z.strictObject({ indice: z.number().int().min(0), palabra: texto(40) });

export const zLocucion = z.discriminatedUnion("proveedor", [
  z.strictObject({
    proveedor: z.literal("elevenlabs"),
    voz: idSeguro,
    /** `estimados` hasta que se locuta; al locutar, el ejecutor los reemplaza por los medidos. */
    tiempos: z.enum(["estimados", "medidos"]).default("estimados"),
  }),
  z.strictObject({ proveedor: z.literal("pregrabada"), wav: zArchivoAudio, tiempos: z.literal("medidos") }),
]);

const comunPlano = {
  ancla: zAncla,
  dura_s: z.number().min(0.4).max(30),
  transicion: z.enum(TRANSICIONES).default("auto"),
};

const zBroll = z.strictObject({
  tipo: z.literal("broll_video"),
  ...comunPlano,
  recurso: idSeguro,
  /** Tramo del clip original, en segundos. */
  desde: z.number().min(0).max(36000),
  hasta: z.number().min(0).max(36000),
  /** El audio original va en silencio o bajo, nunca a volumen normal. */
  audio: z.enum(["silencio", "bajo"]).default("silencio"),
  volumen: z.number().min(0).max(LIMITES.volumenBrollMax).default(0.08),
});

const zFotoKenburns = z.strictObject({
  tipo: z.literal("foto_kenburns"),
  ...comunPlano,
  recurso: idSeguro,
  movimiento: z.enum(["acercar", "alejar", "izquierda", "derecha", "subir", "bajar"]).default("acercar"),
  escala_final: z.number().min(1.03).max(1.2).default(1.08),
});

const zCaptura = z.strictObject({
  tipo: z.literal("captura"),
  ...comunPlano,
  recurso: idSeguro,
  /** Fuente declarada de la que es la captura; el panel muestra su medio y su titular. */
  fuente: idSeguro,
  /** Párrafo a resaltar, en fracciones (0 a 1) de la captura, que se recorta a 16:9 antes de entrar. */
  resaltado: z.strictObject({ x: z.number().min(0).max(1), y: z.number().min(0).max(1), ancho: z.number().min(0.02).max(1), alto: z.number().min(0.02).max(1) }).nullable().default(null),
});

const zCifra = z.strictObject({
  tipo: z.literal("cifra"),
  ...comunPlano,
  /** Con signo si es negativo (−12,4); la fuente se verifica con su magnitud. */
  valor: z.number().min(-1e12).max(1e12),
  decimales: z.number().int().min(0).max(2).default(0),
  /** De una lista cerrada (`PREFIJOS`): la moneda tiene que estar en la fuente pegada al número. */
  prefijo: z.enum(Object.keys(PREFIJOS) as [string, ...string[]]).default(""),
  /** De una lista cerrada (`SUFIJOS`): lo que no esté en ella se rechaza. */
  sufijo: z.enum(Object.keys(SUFIJOS) as [string, ...string[]]).default(""),
  etiqueta: texto(70),
  /** Toda cifra declara su fuente, y el valor tiene que estar en ella. */
  fuente: idSeguro,
});

const zGrafico = z.strictObject({
  tipo: z.literal("grafico"),
  ...comunPlano,
  titulo: texto(70),
  /** De una lista cerrada (`UNIDADES`): lo que no esté en ella se rechaza. */
  unidad: z.enum(Object.keys(UNIDADES) as [string, ...string[]]).default(""),
  serie: z.array(z.strictObject({ x: texto(16), y: z.number() })).min(2).max(12),
  fuente: idSeguro,
});

const zMapa = z.strictObject({
  tipo: z.literal("mapa"),
  ...comunPlano,
  titulo: texto(70),
  caja: z.strictObject({ oeste: z.number().min(-180).max(180), este: z.number().min(-180).max(180), sur: z.number().min(-90).max(90), norte: z.number().min(-90).max(90) }),
  regiones: z
    .array(
      z.strictObject({
        nombre: texto(30),
        /** Contorno en [longitud, latitud]. */
        poligono: z.array(z.tuple([z.number().min(-180).max(180), z.number().min(-90).max(90)])).min(3).max(120),
        destacar: z.boolean().default(false),
        /** Si la región trae un valor, tiene que estar en la fuente. */
        valor: z.number().optional(),
      }),
    )
    .min(1)
    .max(40),
  fuente: idSeguro,
});

/** Una cita de prensa: el texto tiene que aparecer literal en la fuente que declara. */
const zFrase = z.strictObject({
  tipo: z.literal("frase"),
  ...comunPlano,
  texto: texto(160),
  /** Palabra clave a resaltar; tiene que estar en el texto. */
  clave: z.string().trim().max(40).default(""),
  fuente: idSeguro,
});

const zRotulo = z.strictObject({
  tipo: z.literal("rotulo"),
  ...comunPlano,
  estilo: z.enum(ESTILOS_ROTULO),
  texto: texto(120),
});

export const zPlano = z.discriminatedUnion("tipo", [zBroll, zFotoKenburns, zCaptura, zCifra, zGrafico, zMapa, zFrase, zRotulo]);

const zZocalo = z.strictObject({
  texto: texto(60),
  detalle: z.string().trim().max(70).default(""),
  ancla: zAncla,
  dura_s: z.number().min(0.8).max(12),
});

export const zBloque = z.strictObject({
  id: idSeguro,
  tipo: z.enum(TIPOS_BLOQUE),
  /** Título del capítulo en la descripción de YouTube. */
  titulo: texto(100),
  locucion: zLocucion,
  palabras: z.array(zPalabra).min(1).max(1500),
  duracion_s: z.number().min(2).max(300),
  planos: z.array(zPlano).min(1).max(150),
  zocalo: zZocalo.nullable().default(null),
  /** Cama del banco de Master Motion y cuántos dB va por debajo de la voz. */
  musica: z.strictObject({ id: idSeguro, db_bajo_voz: z.number().min(12).max(24).default(18) }).nullable().default(null),
  /** Cortina que cierra el bloque (id del banco). */
  cortina: idSeguro.nullable().default(null),
});

export const zCapas = z.strictObject({
  zocalo: z.strictObject({ activo: z.boolean().default(true) }).default({ activo: true }),
  mosca: z.strictObject({ activa: z.boolean().default(true), posicion: z.enum(["arriba-derecha", "arriba-izquierda"]).default("arriba-derecha") }).default({ activa: true, posicion: "arriba-derecha" }),
  subtitulos: z.strictObject({ activos: z.boolean().default(true) }).default({ activos: true }),
  /** Cortina de marca entre bloques (un barrido del acento con su whoosh). */
  cortinas: z.strictObject({ activas: z.boolean().default(true) }).default({ activas: true }),
});

export const zStoryboard = z.strictObject({
  version: z.literal(1),
  id: idSeguro,
  medio: idSeguro,
  titulo: texto(120),
  fuentes: z.array(zFuente).min(1).max(30),
  recursos: z.array(zRecurso).max(120).default([]),
  capas: zCapas.default({ zocalo: { activo: true }, mosca: { activa: true, posicion: "arriba-derecha" }, subtitulos: { activos: true }, cortinas: { activas: true } }),
  bloques: z.array(zBloque).min(2).max(40),
});

export type Fuente = z.infer<typeof zFuente>;
export type Recurso = z.infer<typeof zRecurso>;
export type Palabra = z.infer<typeof zPalabra>;
export type Plano = z.infer<typeof zPlano>;
export type Bloque = z.infer<typeof zBloque>;
export type Storyboard = z.infer<typeof zStoryboard>;
export type Hallazgo = { id: string; bloque?: string; msg: string };

// ── Tiempos ──────────────────────────────────────────────────────────────────────────────────────────────────────────

export type PlanoResuelto = { plano: Plano; ini_s: number; fin_s: number; ini_f: number; dur_f: number };
export type BloqueResuelto = { bloque: Bloque; ini_f: number; dur_f: number; planos: PlanoResuelto[] };

const cuadros = (s: number) => Math.round(s * LIMITES.fps);

/** Inicio y fin de cada plano, a partir de la palabra a la que está atado. Lo usan la composición y el control. */
export const resolver = (s: Storyboard): { bloques: BloqueResuelto[]; total_f: number } => {
  let cursor = 0;
  const bloques = s.bloques.map((bloque) => {
    const dur_f = Math.max(1, cuadros(bloque.duracion_s));
    const planos = bloque.planos.map((plano) => {
      const ini_s = bloque.palabras[plano.ancla.indice]?.ini ?? 0;
      const fin_s = ini_s + plano.dura_s;
      return { plano, ini_s, fin_s, ini_f: cuadros(ini_s), dur_f: Math.max(1, cuadros(fin_s) - cuadros(ini_s)) };
    });
    const r = { bloque, ini_f: cursor, dur_f, planos };
    cursor += dur_f;
    return r;
  });
  return { bloques, total_f: cursor };
};

/** Duración de un empuje o una máscara entre dos planos, en cuadros. */
export const TRANSICION_F = 10;
export type Transicion = Exclude<(typeof TRANSICIONES)[number], "auto">;

const hash = (t: string) => {
  let h = 2166136261;
  for (const ch of t) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  // Mezcla final (fmix32 de Murmur3): sin ella, «bloque#1» y «bloque#2» caen casi en el mismo valor.
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
};

/** Transición con que entra el plano `k` del bloque (ver `TRANSICIONES`). */
export const transicionDe = (bloque: string, k: number, plano: Plano, previa: Transicion): Transicion => {
  if (plano.transicion !== "auto") return plano.transicion;
  if (k === 0) return "corte";
  const x = hash(`${bloque}#${k}`);
  const elegida: Transicion = x < 0.56 ? "corte" : x < 0.8 ? "empuje" : "mascara";
  return elegida !== "corte" && elegida === previa ? "corte" : elegida;
};

/**
 * Lo que se ve de cada plano. El control admite huecos cortos entre planos (T-01, hasta `huecoMax_s`), pero en pantalla
 * nunca queda un cuadro vacío: el primer plano arranca con el bloque, cada plano sigue hasta que entra el siguiente y el
 * último llega al final del bloque. Si el siguiente entra con empuje o máscara, el plano sigue `sale_f` cuadros debajo.
 */
export type TramoVisible = PlanoResuelto & { vis_ini_f: number; vis_dur_f: number; entrada: Transicion; entrada_f: number; sale_f: number };
export const tramosVisibles = (r: BloqueResuelto): TramoVisible[] => {
  const orden = [...r.planos].sort((a, b) => a.ini_f - b.ini_f);
  let previa: Transicion = "corte";
  const tramos = orden.map((p, k) => {
    const ini = k === 0 ? 0 : p.ini_f;
    const fin = k === orden.length - 1 ? r.dur_f : orden[k + 1]!.ini_f;
    const vis_dur_f = Math.max(1, fin - ini);
    const entrada = transicionDe(r.bloque.id, k, p.plano, previa);
    previa = entrada;
    const entrada_f = entrada === "corte" ? 0 : Math.min(TRANSICION_F, Math.floor(vis_dur_f / 2));
    return { ...p, vis_ini_f: ini, vis_dur_f, entrada: entrada_f ? entrada : ("corte" as Transicion), entrada_f, sale_f: 0 };
  });
  tramos.forEach((t, k) => {
    const sig = tramos[k + 1];
    if (sig) t.sale_f = sig.entrada_f;
  });
  return tramos;
};

/** Subtítulos por frases de hasta 7 palabras (o hasta un signo de cierre). Lo usan la composición y el control (P-02). */
export const trozosSubtitulo = (palabras: { texto: string }[]) => {
  const salida: { desde: number; hasta: number }[] = [];
  let desde = 0;
  palabras.forEach((p, i) => {
    if (i - desde + 1 >= 7 || /[.:;?!]$/.test(p.texto) || i === palabras.length - 1) {
      salida.push({ desde, hasta: i });
      desde = i + 1;
    }
  });
  return salida;
};

/** Textos con caja de un plano, para el control P-02: [caja, texto, ancho propio]. */
const textosDePlano = (p: Plano, fuentes: Map<string, Fuente>): [keyof typeof CAJAS, string, number?][] => {
  const conFuente = (id: string): [keyof typeof CAJAS, string][] => (fuentes.has(id) ? [["fuente", `Fuente: ${fuentes.get(id)!.medio}`]] : []);
  switch (p.tipo) {
    case "cifra": {
      const aparte = unidadAparte(p.sufijo);
      const numero = `${p.prefijo}${formatoCifra(p.valor, p.decimales)}${aparte ? "" : p.sufijo}`;
      return [["cifraNumero", numero], ...(aparte ? [["cifraUnidad", p.sufijo.trim()] as [keyof typeof CAJAS, string]] : []), ["cifraEtiqueta", p.etiqueta], ...conFuente(p.fuente)];
    }
    case "grafico":
      return [["graficoTitulo", p.titulo], ...p.serie.map((pt) => ["graficoEje", pt.x, anchoEjeGrafico(p.serie.length)] as [keyof typeof CAJAS, string, number]), ...conFuente(p.fuente)];
    case "mapa":
      return [["mapaTitulo", p.titulo], ...conFuente(p.fuente)];
    case "frase":
      return [["cita", p.texto], ...conFuente(p.fuente)];
    case "captura":
      return [];
    case "rotulo":
      return [[p.estilo === "nombre" ? "rotuloNombre" : p.estilo === "frase" ? "rotuloFrase" : p.estilo === "titulo_episodio" ? "tituloEpisodio" : "cierreLlamado", p.texto]];
    default:
      return [];
  }
};

/**
 * Recorte de un broll en cuadros del clip original y volumen con el que suena su audio: en silencio es 0 y «bajo» nunca pasa
 * de `LIMITES.volumenBrollMax`. La composición lo usa tal cual (`trimBefore`, `trimAfter` y `volume` de OffthreadVideo).
 */
export const recorteBroll = (p: Extract<Plano, { tipo: "broll_video" }>) => ({
  desde_f: cuadros(p.desde),
  hasta_f: cuadros(p.hasta),
  volumen: p.audio === "silencio" ? 0 : Math.min(p.volumen, LIMITES.volumenBrollMax),
});

/** Créditos que muestra el cierre: una línea por crédito y licencia distintos, solo de los recursos usados. */
export const CREDITOS_MAX = 33;
export const creditosDe = (recursos: Recurso[]): string[] => [...new Set(recursos.map((r) => (r.origen === "real" ? `${r.credito} · ${r.licencia}` : `${r.credito} · IA`)))];

// ── Texto y cifras ───────────────────────────────────────────────────────────────────────────────────────────────────

const plano = (s: string) =>
  s
    .normalize("NFC")
    .replace(/[«»“”"‘’']/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

/** Forma de una palabra para compararla sin puntuación. */
const llave = (s: string) => plano(s).replace(/[^\p{L}\p{N}%]/gu, "");

const palabrasDe = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

/** Valor de una cifra escrita en español: 10.750 → 10750, 12,4 → 12.4, 1530 → 1530. */
export const valorCifra = (s: string) => {
  const limpio = s.replace(/[.,]+$/, "");
  const sinMiles = /^\d{1,3}(\.\d{3})+(,\d+)?$/.test(limpio) ? limpio.replace(/\./g, "") : limpio;
  return Number(sinMiles.replace(",", "."));
};

export const cifrasDe = (s: string) => (s.match(/\d[\d.,]*/g) ?? []).map(valorCifra).filter((n) => Number.isFinite(n));

/**
 * Escala que dice la palabra o sigla pegada a una cifra. «Billón» es 10^12 (uso colombiano); «bn» es mil millones. Las siglas
 * «M», «MM» y «K» valen solo en mayúscula y las minúsculas «m», «mm», «b» y «k» son unidades (metros, milímetros) y no cuentan;
 * «B» vale solo con moneda antes o después («US$ 9 B», «9 B €», «9 B de dólares»). Devuelve null si lo pegado no es una escala.
 */
const PALABRAS_ESCALA: Record<string, number> = { "miles de millones": 1e9, "mil millones": 1e9, billones: 1e12, billon: 1e12, millones: 1e6, millon: 1e6, miles: 1e3, mil: 1e3, bn: 1e9 };
const leerEscala = (e: string | undefined, moneda: boolean): { k: number; nombre: string; porciento: boolean } | null => {
  if (!e) return null;
  if (e === "%" || /^por ciento$/i.test(e)) return { k: 1, nombre: e, porciento: true };
  const palabra = e.toLowerCase().replace(/ó/g, "o").replace(/\s+/g, " ").trim();
  if (palabra in PALABRAS_ESCALA) return { k: PALABRAS_ESCALA[palabra]!, nombre: palabra, porciento: false };
  if (e === "M" || e === "MM") return { k: 1e6, nombre: e, porciento: false };
  if (e === "K") return { k: 1e3, nombre: e, porciento: false };
  if (e === "B" && moneda) return { k: 1e9, nombre: e, porciento: false };
  return null;
};
const redondea = (n: number) => Math.round(n * 100) / 100;
/** Moneda pegada después de la cifra o de su escala: «9 B €», «9 B de dólares». */
const MONEDA_DESPUES = /^\s*(?:de\s+)?(?:us\$|usd|cop|€|d[oó]lares?|euros?|pesos?)/iu;
const hayMoneda = (m: RegExpMatchArray, resto: string) => !!m[1] || MONEDA_DESPUES.test(resto);

const CIFRA = /(US\$|COP|€|\$)?\s*(\d(?:[\d.,]*\d)?)(?:\s*(%|por ciento|(?:mil millones|miles de millones|billones|bill[oó]n|millones|mill[oó]n|miles|mil|mm|bn|b|k|m)(?![\p{L}\d-])))?/giu;
/** Palabras de escala que no se reconocen: pegadas a una cifra, se rechazan. */
const ESCALA_DESCONOCIDA = /^\s*(trill\p{L}*|cuatrill\p{L}*|millardos?|centenas?|decenas?|docenas?)(?![\p{L}])/iu;
/** Números escritos con palabras: no se pueden verificar contra una fuente, así que se escriben en cifras. */
const NUMERO_EN_PALABRAS =
  /(?<![\p{L}])(?:once|doce|trece|catorce|quince|dieci\p{L}+|veinte|veinti\p{L}+|treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa|cien|ciento|quinientos|quinientas|\p{L}*cient[oa]s|mil|(?:un|una|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez)\s+(?:por\s+ciento|de\s+cada|mill[oó]n|millones|bill[oó]n|billones)|de\s+cada\s+(?:dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez))(?![\p{L}])/iu;

/** Lecturas de una cifra: «2,185» en la fuente puede ser 2,185 o, en formato inglés, 2185; en el texto que se controla solo cuenta la inglesa. */
const basesDe = (raw: string, enFuente: boolean): number[] => {
  if (/^\d{1,3}(,\d{3})+$/.test(raw)) {
    const ingles = Number(raw.replace(/,/g, ""));
    const es = valorCifra(raw);
    return enFuente && Number.isFinite(es) ? [ingles, es] : [ingles];
  }
  return [valorCifra(raw)];
};

/**
 * Valores que dice un texto fuente. Una cifra con escala aporta solo su valor escalado («12 millones» es 12000000 y no 12), así
 * que «12 billones» no se valida contra ella. Sin escala aporta su lectura simple.
 */
export const lecturasCifras = (s: string): Set<number> => {
  const salida = new Set<number>();
  for (const m of s.matchAll(CIFRA)) {
    const k = leerEscala(m[3], hayMoneda(m, s.slice((m.index ?? 0) + m[0].length)))?.k ?? 1;
    for (const b of basesDe(m[2]!, true)) if (Number.isFinite(b)) salida.add(redondea(b * k));
  }
  // Sin cifra delante: «un millón», «mil millones», «mil».
  for (const m of s.matchAll(/(?<![\p{L}\d.,]|\d\s)(un millón|un millon|mil millones|mil)(?!\p{L})/giu)) salida.add(/^un/i.test(m[1]!) ? 1e6 : /millones/i.test(m[1]!) ? 1e9 : 1e3);
  return salida;
};

const UNIDAD_DESPUES: [string, RegExp][] = [
  ["US$", /^\s*(?:de\s+)?(?:us\$|usd|d[oó]lares?)/iu],
  ["COP", /^\s*(?:de\s+)?(?:cop|pesos?)(?![\p{L}])/iu],
  ["€", /^\s*(?:de\s+)?(?:€|euros?)/iu],
  ["pp", /^\s*(?:pp(?![\p{L}\d])|puntos? porcentuales?)/iu],
  ["puntos", /^\s*puntos?(?![\p{L}])/iu],
  ["veces", /^\s*veces(?![\p{L}])/iu],
];
/**
 * Valores que la fuente dice con su unidad pegada: «US$ 448», «448 millones de dólares», «8 puntos», «3 veces». Una unidad suelta
 * en otra parte del texto («8 empleados … 2 puntos clave») no sirve para validar un «8 puntos».
 */
export const valoresConUnidad = (s: string): Map<string, Set<number>> => {
  const salida = new Map<string, Set<number>>();
  const poner = (u: string, v: number) => {
    if (!salida.has(u)) salida.set(u, new Set());
    salida.get(u)!.add(v);
  };
  for (const m of s.matchAll(CIFRA)) {
    const resto = s.slice((m.index ?? 0) + m[0].length);
    const k = leerEscala(m[3], hayMoneda(m, resto))?.k ?? 1;
    const antes = m[1]?.toUpperCase();
    for (const b of basesDe(m[2]!, true)) {
      if (!Number.isFinite(b)) continue;
      const v = redondea(b * k);
      if (antes) poner(antes, v);
      if (antes === "US$" || antes === "COP") poner("$", v);
      for (const [u, re] of UNIDAD_DESPUES) {
        if (!re.test(resto)) continue;
        poner(u, v);
        if (u === "US$" || u === "COP") poner("$", v);
      }
    }
  }
  return salida;
};

/** Porcentajes que dicen las fuentes («12,4%», «8 por ciento»): un «%» en pantalla se verifica contra estos, no contra cualquier 8. */
export const porcentajesDe = (s: string): Set<number> => {
  const salida = new Set<number>();
  for (const m of s.matchAll(/(\d(?:[\d.,]*\d)?)\s*(?:%|por ciento)/giu)) for (const b of basesDe(m[1]!, true)) if (Number.isFinite(b)) salida.add(redondea(b));
  return salida;
};

/**
 * Problemas de las cifras de un texto que sale en pantalla o en la voz. Solo se exime el entero suelto de 0 a 10: sin «%», sin
 * escala ni moneda, sin comas de miles y sin «de cada». Todo lo demás tiene que estar en una fuente con su escala («9 millones»
 * es 9000000, no 9) y un porcentaje contra los porcentajes de las fuentes. Una cifra ilegible, una escala que no se reconoce
 * y un número escrito con palabras se rechazan.
 */
export const problemasDeCifras = (t: string, validas: Set<number>, porcentajes: Set<number> = new Set()): string[] => {
  const salida: string[] = [];
  for (const m of t.matchAll(CIFRA)) {
    const crudo = m[0].trim();
    const raw = m[2]!;
    const sc = leerEscala(m[3], hayMoneda(m, t.slice((m.index ?? 0) + m[0].length)));
    const escala = sc ? m[3] : undefined;
    const comasMiles = /^\d{1,3}(,\d{3})+$/.test(raw);
    const base = basesDe(raw, false)[0]!;
    const fin = (m.index ?? 0) + m[0].length;
    const antes = t.slice(Math.max(0, (m.index ?? 0) - 10), m.index ?? 0).toLowerCase();
    const despues = t.slice(fin, fin + 14).toLowerCase();
    if (!Number.isFinite(base)) {
      salida.push(`«${crudo}» no se puede leer como cifra`);
      continue;
    }
    if (!escala && ESCALA_DESCONOCIDA.test(t.slice(fin))) {
      salida.push(`«${crudo}» va seguida de una escala que no se reconoce`);
      continue;
    }
    const v = redondea(base * (sc?.k ?? 1));
    const porciento = !!sc?.porciento;
    const suelto = !m[1] && !escala && !comasMiles && /^\d{1,2}$/.test(raw) && v <= LIMITES.enteroLibreMax && !/^\s+de\s+cada/.test(despues) && !/de\s+cada\s+$/.test(antes);
    if (suelto) continue;
    if (porciento ? !porcentajes.has(v) : !validas.has(v)) salida.push(`${porciento ? "el porcentaje" : "la cifra"} «${crudo}» (${sc && !porciento ? `leída como ${base} × ${sc.nombre} = ${v}` : v}) no está en ninguna fuente declarada`);
  }
  const palabra = t.replace(CIFRA, " ").match(NUMERO_EN_PALABRAS);
  if (palabra) salida.push(`número escrito con palabras («${palabra[0]}»): escríbelo en cifras para poder verificarlo`);
  return salida;
};

/** La aguja aparece en el pajar con las palabras completas (no dentro de otra palabra). */
const contieneCompleta = (pajar: string, aguja: string) => {
  for (let i = pajar.indexOf(aguja); i >= 0; i = pajar.indexOf(aguja, i + 1)) {
    const a = pajar[i - 1];
    const d = pajar[i + aguja.length];
    if (!(a && /[\p{L}\p{N}]/u.test(a)) && !(d && /[\p{L}\p{N}]/u.test(d))) return true;
  }
  return false;
};

// ── El control ───────────────────────────────────────────────────────────────────────────────────────────────────────

/** Criterio verificable del noticiero, en una lista: si no sale vacía, no se renderiza. */
export const validar = (s: Storyboard): Hallazgo[] => {
  const h: Hallazgo[] = [];
  const add = (id: string, msg: string, bloque?: string) => h.push({ id, msg, bloque });

  // Estructura.
  if (!(MEDIOS_REGISTRADOS as readonly string[]).includes(s.medio)) add("M-01", `El medio «${s.medio}» no tiene su marca registrada (${MEDIOS_REGISTRADOS.join(", ")}): no se cae en silencio a otra marca.`);
  if (new Set(s.bloques.map((b) => b.id)).size !== s.bloques.length) add("B-01", "Hay bloques con el id repetido.");
  if (s.bloques[0]!.tipo !== "apertura") add("B-01", `El primer bloque tiene que ser la apertura, no ${s.bloques[0]!.tipo}.`);
  if (s.bloques[s.bloques.length - 1]!.tipo !== "cierre") add("B-01", `El último bloque tiene que ser el cierre, no ${s.bloques[s.bloques.length - 1]!.tipo}.`);

  // Fuentes: lo único contra lo que se verifica.
  const fuentes = new Map(s.fuentes.map((f) => [f.id, f]));
  if (fuentes.size !== s.fuentes.length) add("F-01", "Hay fuentes con el id repetido.");
  const lecturas = new Map(s.fuentes.map((f) => [f.id, lecturasCifras(f.texto.normalize("NFC"))]));
  const todas = new Set([...lecturas.values()].flatMap((l) => [...l]));
  const unidades = new Map(s.fuentes.map((f) => [f.id, valoresConUnidad(f.texto.normalize("NFC"))]));
  const conUnidad = (fuente: string, unidad: string, v: number) => unidades.get(fuente)?.get(unidad)?.has(redondea(v)) ?? false;
  const porcentajes = new Set(s.fuentes.flatMap((f) => [...porcentajesDe(f.texto.normalize("NFC"))]));
  const textoFuente = new Map(s.fuentes.map((f) => [f.id, plano(f.texto)]));
  const fuenteDe = (id: string, que: string, bloque: string) => {
    if (!fuentes.has(id)) {
      add("F-01", `${que} declara la fuente «${id}», que no está entre las fuentes.`, bloque);
      return null;
    }
    return id;
  };
  const cifraEnFuente = (valor: number, id: string, que: string, bloque: string, factor = 1) => {
    const f = fuenteDe(id, que, bloque);
    if (f && !lecturas.get(f)!.has(redondea(valor * factor))) add("F-02", `${que}: la cifra ${valor}${factor === 1 ? "" : ` (por ${factor})`} no está en la fuente «${f}».`, bloque);
  };
  /** Cifras y números en un texto que sale en pantalla o en la voz: tienen que estar en alguna fuente (ver `problemasDeCifras`). */
  const cifrasLibres = (t: string, que: string, bloque: string) => {
    for (const msg of problemasDeCifras(t, todas, porcentajes)) add("F-04", `${que}: ${msg}.`, bloque);
  };

  // Recursos: todo material real trae crédito y una licencia del catálogo D-036 (el esquema ya lo exige).
  const recursos = new Map(s.recursos.map((r) => [r.id, r]));
  if (recursos.size !== s.recursos.length) add("R-04", "Hay recursos con el id repetido.");
  for (const r of s.recursos) {
    if (r.origen === "real") {
      if (r.licencia === "oficial" && !r.url_origen) add("R-03", `El recurso «${r.id}» es oficial y necesita la URL de la sala de prensa o del sitio.`);
      if (r.licencia === "permiso-escrito" && !r.url_origen && !r.permiso) add("R-03", `El recurso «${r.id}» tiene permiso escrito y necesita su URL o el archivo del permiso.`);
      if (r.tipo === "captura" && !(LICENCIAS_CAPTURA as readonly string[]).includes(r.licencia)) {
        add("R-03", `La captura «${r.id}» con licencia ${r.licencia}: solo se admiten capturas ${LICENCIAS_CAPTURA.join(", ")} (D-036: nada de artículos de otros medios).`);
      }
    } else if (r.tipo !== "foto") add("R-06", `El recurso de IA «${r.id}» tiene que ser una foto, no ${r.tipo}.`);
  }
  for (const r of s.recursos) {
    const ok = r.tipo === "video" ? /\.(mp4|webm)$/.test(r.archivo) : /\.(jpe?g|png|webp)$/.test(r.archivo);
    if (!ok) add("R-08", `El recurso «${r.id}» es ${r.tipo} y su archivo ${r.archivo} no tiene una extensión que le corresponda.`);
  }
  const hayCierre = s.bloques.some((b) => b.planos.some((p) => p.tipo === "rotulo" && p.estilo === "cierre"));
  if (!hayCierre && s.recursos.some((r) => r.origen === "real" && r.licencia === "cc-by")) add("R-07", "Hay recursos cc-by, que exigen atribución, y ningún plano rotulo de cierre que muestre los créditos.");
  const usados = new Set<string>();
  const recursoDe = (id: string, tipo: "video" | "foto" | "captura", que: string, bloque: string) => {
    const r = recursos.get(id);
    usados.add(id);
    if (!r) add("R-04", `${que} usa el recurso «${id}», que no está declarado.`, bloque);
    else if (r.tipo !== tipo) add("R-06", `${que} necesita un recurso ${tipo} y «${id}» es ${r.tipo}.`, bloque);
    return r;
  };

  for (const b of s.bloques) {
    const dondeB = `Bloque «${b.id}»`;
    const palabras = b.palabras;
    const finVoz = Math.max(...palabras.map((p) => p.fin));

    // Tiempos de la locución.
    palabras.forEach((p, i) => {
      if (p.fin < p.ini) add("T-03", `${dondeB}: la palabra «${p.texto}» termina antes de empezar.`, b.id);
      if (i > 0 && p.ini < palabras[i - 1]!.ini) add("T-03", `${dondeB}: «${p.texto}» empieza antes que la palabra anterior.`, b.id);
      else if (i > 0 && p.ini < Math.max(...palabras.slice(0, i).map((q) => q.fin)) - 0.05) add("T-03", `${dondeB}: «${p.texto}» se solapa con la palabra anterior.`, b.id);
    });
    if (b.duracion_s + 1e-6 < finVoz) add("T-03", `${dondeB} dura ${b.duracion_s} s y la voz termina en ${finVoz} s.`, b.id);
    cifrasLibres(palabras.map((p) => p.texto).join(" "), `${dondeB}, locución`, b.id);
    cifrasLibres(b.titulo, `${dondeB}, título`, b.id);

    const ancla = (a: { indice: number; palabra: string }, que: string) => {
      const p = palabras[a.indice];
      if (!p) {
        add("T-02", `${que} se ata a la palabra ${a.indice}, que no existe (la locución tiene ${palabras.length}).`, b.id);
        return null;
      }
      if (llave(p.texto) !== llave(a.palabra)) add("T-02", `${que} se ata a «${a.palabra}», pero la palabra ${a.indice} es «${p.texto}».`, b.id);
      return p;
    };

    // Planos.
    const tramos: [number, number][] = [];
    b.planos.forEach((p, i) => {
      const que = `${dondeB}, plano ${i + 1} (${p.tipo})`;
      const palabra = ancla(p.ancla, que);
      if (palabra) {
        tramos.push([palabra.ini, palabra.ini + p.dura_s]);
        if (palabra.ini + p.dura_s > b.duracion_s + 0.05) add("T-02", `${que} termina en ${(palabra.ini + p.dura_s).toFixed(2)} s, después del bloque (${b.duracion_s} s).`, b.id);
      }
      switch (p.tipo) {
        case "broll_video": {
          recursoDe(p.recurso, "video", que, b.id);
          if (p.hasta <= p.desde) add("V-01", `${que}: «hasta» (${p.hasta}) tiene que ser mayor que «desde» (${p.desde}).`, b.id);
          else if (p.hasta - p.desde + 0.05 < p.dura_s) add("V-01", `${que}: el tramo ${p.desde}–${p.hasta} s dura ${(p.hasta - p.desde).toFixed(2)} s y el plano ${p.dura_s} s.`, b.id);
          break;
        }
        case "foto_kenburns":
          recursoDe(p.recurso, "foto", que, b.id);
          break;
        case "captura":
          recursoDe(p.recurso, "captura", que, b.id);
          fuenteDe(p.fuente, que, b.id);
          break;
        case "cifra":
          const u = SUFIJOS[p.sufijo]!;
          const magnitud = Math.abs(p.valor);
          cifraEnFuente(magnitud, p.fuente, que, b.id, u.factor);
          if (u.porciento && !porcentajes.has(magnitud)) add("F-02", `${que}: el porcentaje ${magnitud} no está en las fuentes.`, b.id);
          cifrasLibres(p.etiqueta, `${que}, etiqueta`, b.id);
          if (fuentes.has(p.fuente)) {
            if (!u.dice.every((re) => re.test(textoFuente.get(p.fuente)!))) add("F-04", `${que}: el sufijo «${p.sufijo.trim()}» dice una escala, moneda o unidad que no está en la fuente «${p.fuente}».`, b.id);
            if (u.unidad && !conUnidad(p.fuente, u.unidad, magnitud * u.factor)) add("F-04", `${que}: el sufijo «${p.sufijo.trim()}» pide que la fuente «${p.fuente}» diga ${magnitud * u.factor} con su unidad (${u.unidad}) pegada al número.`, b.id);
            const pre = PREFIJOS[p.prefijo]!;
            if (pre.unidad && !conUnidad(p.fuente, pre.unidad, magnitud * u.factor)) add("F-04", `${que}: el prefijo «${p.prefijo.trim()}» pide que la fuente «${p.fuente}» diga ${magnitud * u.factor} con la moneda (${pre.unidad}) pegada al número.`, b.id);
          }
          if ((String(p.valor).split(".")[1] ?? "").length > p.decimales) add("F-06", `${que}: el valor ${p.valor} tiene más decimales que los ${p.decimales} que se muestran.`, b.id);
          break;
        case "grafico":
          const uni = UNIDADES[p.unidad]!;
          for (const pt of p.serie) {
            if (uni.porciento) {
              if (fuenteDe(p.fuente, que, b.id) && !porcentajes.has(pt.y)) add("F-02", `${que} («${pt.x}»): el porcentaje ${pt.y} no está en las fuentes.`, b.id);
            } else cifraEnFuente(pt.y, p.fuente, `${que} («${pt.x}»)`, b.id, uni.factor);
          }
          if (fuentes.has(p.fuente) && !uni.dice.every((re) => re.test(textoFuente.get(p.fuente)!))) add("F-04", `${que}: la unidad «${p.unidad}» dice una escala, moneda o unidad que no está en la fuente «${p.fuente}».`, b.id);
          if (uni.unidad && fuentes.has(p.fuente)) for (const pt of p.serie) if (!conUnidad(p.fuente, uni.unidad, pt.y * uni.factor)) add("F-04", `${que} («${pt.x}»): la unidad «${p.unidad}» pide que la fuente diga ${pt.y * uni.factor} con su unidad (${uni.unidad}) pegada al número.`, b.id);
          // De las etiquetas del eje x solo se verifican los años de 4 dígitos.
          cifrasLibres(`${p.titulo}. ${p.serie.flatMap((pt) => [...pt.x.matchAll(/\b\d{4}\b/g)].map((y) => y[0])).join(" ")}`, `${que}, textos`, b.id);
          break;
        case "mapa":
          fuenteDe(p.fuente, que, b.id);
          cifrasLibres(`${p.titulo}. ${p.regiones.map((r) => r.nombre).join(". ")}`, `${que}, textos`, b.id);
          for (const r of p.regiones) if (r.valor !== undefined) cifraEnFuente(r.valor, p.fuente, `${que} («${r.nombre}»)`, b.id);
          break;
        case "frase": {
          const f = fuenteDe(p.fuente, que, b.id);
          if (palabrasDe(p.texto) < 3) add("F-03", `${que}: una cita necesita 3 palabras o más.`, b.id);
          else if (f && !contieneCompleta(textoFuente.get(f)!, plano(p.texto))) add("F-03", `${que}: la cita «${p.texto.slice(0, 60)}» no aparece literal, con palabras completas, en la fuente «${f}».`, b.id);
          if (p.clave && !plano(p.texto).includes(plano(p.clave))) add("F-03", `${que}: la palabra clave «${p.clave}» no está en la cita.`, b.id);
          break;
        }
        case "rotulo": {
          const n = palabrasDe(p.texto);
          if (n > LIMITES.rotuloPalabrasMax) add("P-01", `${que}: el rótulo «${p.texto}» tiene ${n} palabras; máximo ${LIMITES.rotuloPalabrasMax}.`, b.id);
          cifrasLibres(p.texto, `${que}, rótulo`, b.id);
          break;
        }
      }
    });

    if (b.zocalo) {
      ancla(b.zocalo.ancla, `${dondeB}, zócalo`);
      cifrasLibres(`${b.zocalo.texto} ${b.zocalo.detalle}`, `${dondeB}, zócalo`, b.id);
    }

    // P-02: todo texto con caja cabe en su caja (y en la zona segura) con un tamaño de letra entre el de diseño y el mínimo.
    const letras = FUENTES_POR_MEDIO[s.medio] ?? FUENTES_ESTUDIO;
    const revisarTexto = (caja: keyof typeof CAJAS, t: string, que: string, ancho?: number) => {
      if (!t.trim()) return;
      if (!ajustarA(caja, t, letras, ancho).cabe) add("P-02", `${que}: «${t.slice(0, 60)}» no cabe en su caja (${caja}) ni con letra de ${CAJAS[caja].minimo} px; acórtalo.`, b.id);
    };
    b.planos.forEach((p, i) => {
      for (const [caja, t, ancho] of textosDePlano(p, fuentes)) revisarTexto(caja, t, `${dondeB}, plano ${i + 1} (${p.tipo})`, ancho);
    });
    if (b.zocalo) {
      revisarTexto("zocaloTexto", b.zocalo.texto, `${dondeB}, zócalo`);
      revisarTexto("zocaloDetalle", b.zocalo.detalle, `${dondeB}, zócalo (detalle)`);
    }
    if (s.capas.subtitulos.activos) {
      for (const g of trozosSubtitulo(palabras)) {
        revisarTexto("subtitulo", palabras.slice(g.desde, g.hasta + 1).map((p) => p.texto).join(" "), `${dondeB}, subtítulo`);
      }
    }

    // Más de 1,5 s sin ningún plano: desde el inicio del bloque hasta su final (no solo hasta que la voz termina).
    tramos.sort((x, y) => x[0] - y[0]);
    tramos.forEach(([ini], i) => {
      if (i > 0 && ini < Math.max(...tramos.slice(0, i).map((q) => q[1])) - 0.05) add("T-04", `${dondeB}: dos planos se solapan hacia los ${ini.toFixed(2)} s.`, b.id);
    });
    let cubierto = 0;
    let hueco: [number, number] | null = null;
    const cerrar = (hasta: number) => {
      if (hasta - cubierto > LIMITES.huecoMax_s + 1e-6 && !hueco) hueco = [cubierto, hasta];
    };
    for (const [ini, fin] of tramos) {
      if (ini > cubierto) cerrar(ini);
      cubierto = Math.max(cubierto, fin);
    }
    cerrar(b.duracion_s);
    if (hueco) {
      const [x, y] = hueco as [number, number];
      add("T-01", `${dondeB}: ${(y - x).toFixed(2)} s sin ningún plano bajo la voz (de ${x.toFixed(2)} a ${y.toFixed(2)} s); máximo ${LIMITES.huecoMax_s} s.`, b.id);
    }
  }

  const lineas = creditosDe(s.recursos.filter((r) => usados.has(r.id)));
  if (lineas.length > CREDITOS_MAX) add("C-01", `Hay ${lineas.length} créditos distintos y el cierre solo muestra ${CREDITOS_MAX}: no caben.`);
  for (const r of s.recursos) if (!usados.has(r.id)) add("R-05", `El recurso «${r.id}» está declarado y no se usa.`);
  return h;
};

/** Hallazgos de un storyboard sin validar: primero el esquema, y si pasa, las reglas de `validar`. */
export const controlar = (crudo: unknown): Hallazgo[] => {
  const r = zStoryboard.safeParse(crudo);
  if (!r.success) {
    return r.error.issues.map((i) => {
      const ruta = i.path.map(String);
      const ultima = ruta[ruta.length - 1] ?? "";
      const id = ultima === "credito" ? "R-01" : ultima === "licencia" ? "R-02" : ultima === "sufijo" || ultima === "unidad" || ultima === "prefijo" ? "F-05" : ultima === "volumen" || ultima === "audio" ? "A-01" : ultima === "fuente" ? "F-01" : "ESQ";
      return { id, msg: `${ruta.join(".")}: ${i.message}` };
    });
  }
  return validar(r.data);
};

/**
 * Storyboard que va a renderizar la composición: sin `storyboard` en las input props se usa el ejemplo; con uno, si falla el
 * esquema o el control se lanza el error, nunca se cae al ejemplo en silencio.
 */
export const cargarStoryboard = (storyboard: unknown, ejemplo: unknown): Storyboard => {
  if (!storyboard) return zStoryboard.parse(ejemplo);
  const sb = zStoryboard.parse(storyboard);
  const hallazgos = validar(sb);
  if (hallazgos.length) throw new Error(`El storyboard no pasa el control: ${hallazgos.map((h) => `${h.id} ${h.msg}`).join(" | ")}`);
  return sb;
};
