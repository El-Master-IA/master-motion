import { z } from "zod";

/**
 * Contrato de `NoticieroYouTube`: el video noticioso 1920x1080 a 30 fps por bloques (D-035, MM-02).
 * Sin imports relativos a propósito: `scripts/test-noticiero.mjs` y el ejecutor lo cargan directo con Node, y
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
export const LICENCIAS = ["nota-ecn", "oficial", "pexels", "unsplash", "magnific-stock", "cc0", "cc-by", "permiso-escrito"] as const;
/** D-036: no se usan capturas de artículos de otros medios; una captura solo puede ser propia, oficial o con permiso. */
export const LICENCIAS_CAPTURA = ["nota-ecn", "oficial", "permiso-escrito"] as const;
/** Medios con su marca en `marca/medios/<id>.json`. La composición toma de ahí el nombre; un medio que no esté aquí no pasa el control. */
export const MEDIOS_REGISTRADOS = ["ecn"] as const;
export const TIPOS_BLOQUE = ["apertura", "nota", "contexto", "resumen", "cierre"] as const;
export const TIPOS_PLANO = ["broll_video", "foto_kenburns", "captura", "cifra", "grafico", "mapa", "frase", "rotulo"] as const;
export const ESTILOS_ROTULO = ["nombre", "frase", "titulo_episodio", "cierre"] as const;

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
  movimiento: z.enum(["acercar", "alejar", "izquierda", "derecha"]).default("acercar"),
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
  valor: z.number().min(0).max(1e12),
  decimales: z.number().int().min(0).max(2).default(0),
  prefijo: z.string().max(6).default(""),
  sufijo: z.string().max(6).default(""),
  etiqueta: texto(70),
  /** Toda cifra declara su fuente, y el valor tiene que estar en ella. */
  fuente: idSeguro,
});

const zGrafico = z.strictObject({
  tipo: z.literal("grafico"),
  ...comunPlano,
  titulo: texto(70),
  unidad: z.string().trim().max(20).default(""),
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
});

export const zStoryboard = z.strictObject({
  version: z.literal(1),
  id: idSeguro,
  medio: idSeguro,
  titulo: texto(120),
  fuentes: z.array(zFuente).min(1).max(30),
  recursos: z.array(zRecurso).max(120).default([]),
  capas: zCapas.default({ zocalo: { activo: true }, mosca: { activa: true, posicion: "arriba-derecha" }, subtitulos: { activos: true } }),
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

/**
 * Recorte de un broll en cuadros del clip original y volumen con el que suena su audio: en silencio es 0 y «bajo» nunca pasa
 * de `LIMITES.volumenBrollMax`. La composición lo usa tal cual (`trimBefore`, `trimAfter` y `volume` de OffthreadVideo).
 */
export const recorteBroll = (p: Extract<Plano, { tipo: "broll_video" }>) => ({
  desde_f: cuadros(p.desde),
  hasta_f: cuadros(p.hasta),
  volumen: p.audio === "silencio" ? 0 : Math.min(p.volumen, LIMITES.volumenBrollMax),
});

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
 * Escalas de una cifra pegada a su palabra o sigla. «Billón» es 10^12 (uso colombiano); «bn» y «B» son mil millones (inglés);
 * «MM» son millones. Cualquier otra palabra de escala que siga a una cifra se rechaza en vez de eximirla.
 */
const FACTORES: Record<string, number> = { "miles de millones": 1e9, "mil millones": 1e9, billones: 1e12, billon: 1e12, millones: 1e6, millon: 1e6, miles: 1e3, mil: 1e3, mm: 1e6, bn: 1e9, b: 1e9, k: 1e3, m: 1e6 };
const claveEscala = (e: string) => e.toLowerCase().replace(/ó/g, "o").replace(/\s+/g, " ").trim();
const factorEscala = (e: string | undefined) => (!e || e === "%" || /^por ciento$/i.test(e) ? 1 : (FACTORES[claveEscala(e)] ?? NaN));
const redondea = (n: number) => Math.round(n * 100) / 100;

const CIFRA = /(US\$|\$)?\s*(\d(?:[\d.,]*\d)?)(?:\s*(%|por ciento|mil millones|miles de millones|billones|bill[oó]n|millones|mill[oó]n|miles|mil|mm|bn|b|k|m)(?![\p{L}\d]))?/giu;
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
    const k = factorEscala(m[3]);
    if (!Number.isFinite(k)) continue;
    for (const b of basesDe(m[2]!, true)) if (Number.isFinite(b)) salida.add(redondea(b * k));
  }
  // Sin cifra delante: «un millón», «mil millones», «mil».
  for (const m of s.matchAll(/(?<![\p{L}\d.,]|\d\s)(un millón|un millon|mil millones|mil)(?!\p{L})/giu)) salida.add(/^un/i.test(m[1]!) ? 1e6 : /millones/i.test(m[1]!) ? 1e9 : 1e3);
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
    const escala = m[3];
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
    const v = redondea(base * factorEscala(escala));
    const porciento = escala === "%" || /^por ciento$/i.test(escala ?? "");
    const suelto = !m[1] && !escala && !comasMiles && /^\d{1,2}$/.test(raw) && v <= LIMITES.enteroLibreMax && !/^\s+de\s+cada/.test(despues) && !/de\s+cada\s+$/.test(antes);
    if (suelto) continue;
    if (porciento ? !porcentajes.has(v) : !validas.has(v)) salida.push(`${porciento ? "el porcentaje" : "la cifra"} «${crudo}» (${v}) no está en ninguna fuente declarada`);
  }
  const palabra = t.replace(CIFRA, " ").match(NUMERO_EN_PALABRAS);
  if (palabra) salida.push(`número escrito con palabras («${palabra[0]}»): escríbelo en cifras para poder verificarlo`);
  return salida;
};

/** La escala o el signo de un sufijo («M», «mil», «%») tiene que estar dicho en la fuente. */
const SUFIJO_EN_FUENTE: [RegExp, RegExp][] = [
  [/^%$/, /%|por ciento/],
  [/^(m|mm|millones|millón|millon)$/i, /mill[oó]n/],
  [/^(mil|miles|k)$/i, /(?<![\p{L}])mil(?![\p{L}])/u],
  [/^(b|bn|mil millones|miles de millones)$/i, /mil millones|miles de millones|bill[oó]n/],
  [/^(billones|billón|billon)$/i, /bill[oó]n/],
];
export const sufijoEnFuente = (sufijo: string, textoFuente: string) => {
  const s = sufijo.trim();
  const regla = SUFIJO_EN_FUENTE.find(([r]) => r.test(s));
  return !regla || regla[1].test(textoFuente);
};
/** Factor que un sufijo o una unidad («M», «US$ millones») aplica al valor que se muestra; 1 si no trae escala. */
const factorSufijo = (s: string) => {
  const m = s.trim().match(/(?<![\p{L}])(mil millones|miles de millones|billones|bill[oó]n|millones|mill[oó]n|miles|mil|mm|bn|k|m|b)$/iu);
  const k = m ? factorEscala(m[1]) : 1;
  return Number.isFinite(k) ? k : 1;
};
const factorUnidad = (u: string) => {
  const m = u.match(/(mil millones|miles de millones|billones|bill[oó]n|millones|mill[oó]n|miles)(?![\p{L}])/iu);
  return m ? factorEscala(m[1]) : 1;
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
  const lecturas = new Map(s.fuentes.map((f) => [f.id, lecturasCifras(plano(f.texto))]));
  const todas = new Set([...lecturas.values()].flatMap((l) => [...l]));
  const porcentajes = new Set(s.fuentes.flatMap((f) => [...porcentajesDe(plano(f.texto))]));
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
          cifraEnFuente(p.valor, p.fuente, que, b.id, factorSufijo(p.sufijo));
          if (p.sufijo.trim() === "%" && !porcentajes.has(p.valor)) add("F-02", `${que}: el porcentaje ${p.valor} no está en las fuentes.`, b.id);
          cifrasLibres(p.etiqueta, `${que}, etiqueta`, b.id);
          cifrasLibres(p.prefijo, `${que}, prefijo`, b.id);
          if (/\d/.test(p.sufijo)) cifrasLibres(p.sufijo, `${que}, sufijo`, b.id);
          if (fuentes.has(p.fuente) && !sufijoEnFuente(p.sufijo, textoFuente.get(p.fuente)!)) add("F-04", `${que}: el sufijo «${p.sufijo.trim()}» dice una escala que no está en la fuente «${p.fuente}».`, b.id);
          if ((String(p.valor).split(".")[1] ?? "").length > p.decimales) add("F-06", `${que}: el valor ${p.valor} tiene más decimales que los ${p.decimales} que se muestran.`, b.id);
          break;
        case "grafico":
          for (const pt of p.serie) cifraEnFuente(pt.y, p.fuente, `${que} («${pt.x}»)`, b.id, factorUnidad(p.unidad));
          // De las etiquetas del eje x solo se verifican los años de 4 dígitos.
          cifrasLibres(`${p.titulo}. ${p.unidad}. ${p.serie.map((pt) => pt.x.match(/\b\d{4}\b/)?.[0] ?? "").join(" ")}`, `${que}, textos`, b.id);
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
      const id = ultima === "credito" ? "R-01" : ultima === "licencia" ? "R-02" : ultima === "volumen" || ultima === "audio" ? "A-01" : ultima === "fuente" ? "F-01" : "ESQ";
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
