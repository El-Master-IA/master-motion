import { z } from "zod";

/**
 * Contrato del video noticioso vertical: la dirección que dicta la estratega y el storyboard que devuelve el agente
 * `audiovisual-noticias`. Sin imports relativos a propósito: `scripts/render-brief.mjs` lo carga directo con Node.
 * Los JSON Schema de `schemas/` salen de aquí (`node scripts/esquemas-nota.mjs`).
 *
 * El storyboard no trae colores, fuentes, logo ni rutas: la marca sale del medio y la música de un id del banco.
 * Así, un texto malicioso dentro de una nota no puede cambiar la marca ni apuntar a un archivo del servidor.
 */

export const LIMITES = {
  fps: 30,
  duracionMin: 15 * 30,
  duracionMax: 45 * 30,
  ganchoMax: 96, // el gancho se resuelve en menos de 3,2 s (kb/02 §4)
  cierreMin: 60, // entrada + hold final de 1,5 s o más (AI-44)
  palabrasMax: 9, // kb/03 §3
  caracteresLinea: 18,
};

/**
 * Catálogo cerrado de formatos: cada uno se ve y se mueve distinto. `requiere` es el tipo de escena que lo define,
 * `abre` los tipos que pueden ir primero y `preset` la familia que se registra en la variante.
 */
export const FORMATOS = {
  "datos-tipografico": { requiere: "cifra", abre: ["titular"], preset: "mask-countup", desc: "Tipografía y cifras grandes con losas de color. Para notas con números fuertes.", medios: false },
  "foto-protagonista": { requiere: "foto", abre: ["foto"], preset: "parallax-split", desc: "Una imagen a pantalla completa con parallax y apertura en dos paneles. Para notas con imagen potente.", medios: true },
  recorte: { requiere: "recorte", abre: ["recorte"], preset: "cutout-sticker", desc: "Un objeto recortado sobre la marca, con cámara viva. Para explicar una cosa concreta.", medios: true },
  collage: { requiere: "collage", abre: ["collage"], preset: "cutout-ritmo", desc: "Varios recortes que caen a ritmo. Para historias con varios elementos.", medios: true },
  "grafico-animado": { requiere: "grafico", abre: ["titular", "grafico"], preset: "barrace", desc: "Barras con escala real que crecen. Para comparar varias empresas o países.", medios: false },
} as const;
export type Formato = keyof typeof FORMATOS;
const zFormato = z.enum(Object.keys(FORMATOS) as [Formato, ...Formato[]]);

/**
 * Voces locales, de respaldo: sintéticas y con licencia abierta. Las voces principales las declara cada medio en
 * `marca/medios/<medio>.json › voces` (por ejemplo, las de ElevenLabs que eligió el medio). Nunca clones de personas reales.
 */
export const VOCES = {
  "kokoro-dora": { proveedor: "kokoro", id: "ef_dora", genero: "femenina" },
  "kokoro-alex": { proveedor: "kokoro", id: "em_alex", genero: "masculina" },
  doble: { proveedor: "doble", id: "doble", genero: "prueba" },
} as const;
export type VozId = keyof typeof VOCES;
export const ESTILOS_VOZ = { sobrio: 1, urgente: 1.08, cercano: 0.97 } as const;

export const PALETAS_SFX = ["seca", "cinetica", "suave"] as const;

const texto = (max: number) => z.string().trim().min(1).max(max);
const idSeguro = z.string().regex(/^[a-z0-9][a-z0-9-]{0,63}$/);

export const zNota = z.object({
  url: z.url(),
  titulo: texto(300),
  extracto: texto(800),
  cuerpo: z.string().max(40000).default(""),
});

export const zDireccion = z.strictObject({
  version: z.literal(1),
  /** Formato que pide la estratega. Si falta, lo elige el agente. */
  formato: zFormato.optional(),
  /** Si es true, el agente puede proponer alternativas en `alternativas`, sin cambiar el formato pedido. */
  admite_alternativas: z.boolean().default(true),
  medio: idSeguro,
  nota: zNota,
  objetivo: texto(240),
  gancho: texto(160),
  tono: z.enum(["urgente", "analitico", "sobrio", "cercano"]),
  duracion_s: z.number().min(15).max(45),
  referencias: z.array(texto(300)).max(3).default([]),
});

const zArchivoMedio = z.string().regex(/^[a-z0-9-]+\/[a-z0-9-]+\.(jpg|jpeg|png|webp)$/);
const comunMedio = {
  id: idSeguro,
  archivo: zArchivoMedio,
  credito: texto(80),
  fuente: texto(120),
  /** Qué muestra la imagen, en palabras simples. */
  descripcion: texto(200),
  recortado: z.boolean().default(false),
  encuadre_x: z.number().min(0).max(1).default(0.5),
};

/** Una imagen real no entra sin crédito y fuente: los dos son obligatorios en el contrato. */
const zMedioReal = z.strictObject({ origen: z.literal("real"), ...comunMedio });

/** Una imagen de IA solo ilustra. Las tres confirmaciones son obligatorias y solo admiten `true`. */
const zMedioIa = z.strictObject({
  origen: z.literal("ia"),
  ...comunMedio,
  representa: z.enum(["concepto", "objeto", "lugar-generico", "escena-ilustrativa"]),
  sin_personas_reales: z.literal(true),
  sin_logos_ajenos: z.literal(true),
  no_presenta_el_hecho: z.literal(true),
});

export const zMedio = z.discriminatedUnion("origen", [zMedioReal, zMedioIa]);

const zGuion = z.strictObject({
  escena: z.number().int().min(0),
  texto: texto(240),
  cita: texto(400),
  /** Palabra del guion en la que cae el golpe de sonido de la escena. */
  enfasis: z.string().trim().max(24).default(""),
});

export const zVoz = z.strictObject({
  /** Id de una voz del catálogo del medio o de las voces locales (lo comprueba render-brief). */
  voz: idSeguro,
  estilo: z.enum(["sobrio", "urgente", "cercano"]),
  guion: z.array(zGuion).min(1).max(10),
});

const zSfx = z.enum(["hit", "land", "pop", "snap", "ninguno"]);

const comun = {
  duracion_f: z.number().int().min(24).max(180),
  transicion: z.enum(["corte", "barrido"]),
  sfx: zSfx,
  /** Fragmento literal de la nota que respalda lo que se dice en la escena. */
  cita: texto(400),
};

const zTitular = z.strictObject({
  tipo: z.literal("titular"),
  ...comun,
  antetitulo: texto(28),
  lineas: z.array(texto(LIMITES.caracteresLinea)).min(1).max(4),
  resaltar: z.array(texto(24)).max(3).default([]),
});

const zCifra = z.strictObject({
  tipo: z.literal("cifra"),
  ...comun,
  lado: z.enum(["arriba", "abajo"]),
  etiqueta: texto(70),
  previo: z.string().trim().max(28).default(""),
  valor: z.number().min(0).max(1e12),
  decimales: z.number().int().min(0).max(2).default(0),
  prefijo: z.string().max(6).default(""),
  sufijo: z.string().max(4).default(""),
  unidad: z.string().trim().max(28).default(""),
});

const zBarra = z.strictObject({ etiqueta: texto(24), valor: z.number().positive(), rotulo: texto(24) });

const zComparacion = z.strictObject({
  tipo: z.literal("comparacion"),
  ...comun,
  titulo: z.array(texto(LIMITES.caracteresLinea)).min(1).max(2),
  referencia: zBarra,
  dato: zBarra,
});

const zFrase = z.strictObject({
  tipo: z.literal("frase"),
  ...comun,
  texto: texto(110),
  atribucion: z.string().trim().max(40).default(""),
});

const zFoto = z.strictObject({
  tipo: z.literal("foto"),
  ...comun,
  medio: idSeguro,
  antetitulo: texto(28),
  lineas: z.array(texto(LIMITES.caracteresLinea)).min(1).max(3),
  resaltar: z.array(texto(24)).max(2).default([]),
  movimiento: z.enum(["parallax", "empuje"]),
});

const zRecorte = z.strictObject({
  tipo: z.literal("recorte"),
  ...comun,
  medio: idSeguro,
  lineas: z.array(texto(LIMITES.caracteresLinea)).min(1).max(3),
  resaltar: z.array(texto(24)).max(2).default([]),
});

const zCollage = z.strictObject({
  tipo: z.literal("collage"),
  ...comun,
  piezas: z.array(idSeguro).min(2).max(4),
  lineas: z.array(texto(LIMITES.caracteresLinea)).min(1).max(3),
  resaltar: z.array(texto(24)).max(2).default([]),
});

const zGrafico = z.strictObject({
  tipo: z.literal("grafico"),
  ...comun,
  titulo: z.array(texto(LIMITES.caracteresLinea)).min(1).max(2),
  series: z.array(z.strictObject({ nombre: texto(14), valor: z.number().positive() })).min(2).max(6),
  destacar: texto(14),
});

const zCierre = z.strictObject({ tipo: z.literal("cierre"), ...comun, llamado: texto(40) });

export const zEscena = z.discriminatedUnion("tipo", [zTitular, zCifra, zComparacion, zFrase, zFoto, zRecorte, zCollage, zGrafico, zCierre]);

export const zStoryboard = z.strictObject({
  version: z.literal(1),
  id: idSeguro,
  medio: idSeguro,
  genero: z.enum(["anuncio", "explainer"]),
  formato: zFormato,
  /** Hasta dos formatos que el agente propone para probar, con su motivo. No cambian este render. */
  alternativas: z.array(z.strictObject({ formato: zFormato, motivo: texto(160) })).max(2).default([]),
  fuente: zNota,
  medios: z.array(zMedio).max(8).default([]),
  /** Narrador, o null para un video sin voz. */
  voz: zVoz.nullable().default(null),
  paleta_sfx: z.enum(PALETAS_SFX),
  /** Etiqueta para las métricas: formato|voz|música|sonido|preset (ver `etiquetaVariante`). */
  variante: texto(160),
  /** Id de una pista del banco local (`_musica/<id>/`), o null para ir solo con efectos. */
  musica: idSeguro.nullable(),
  escenas: z.array(zEscena).min(3).max(10),
});

export const zMarcaMedio = z.strictObject({
  id: idSeguro,
  nombre: texto(60),
  sitio: texto(80),
  colores: z.strictObject({
    fondo: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    superficie: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    linea: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    texto: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    suave: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    acento: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    acentoProfundo: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    acentoClaro: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    sombraCalida: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  }),
  fuentes: z.strictObject({ titulo: z.enum(["Archivo"]), texto: z.enum(["Archivo"]) }),
  logo: z.string().regex(/^[a-z0-9-]+\/[a-z0-9-]+\.png$/),
  /** Voces del medio. Se rotan como variante; el id del proveedor no es secreto, la llave sí y va en el entorno. */
  voces: z
    .record(
      idSeguro,
      z.strictObject({
        proveedor: z.enum(["elevenlabs", "kokoro", "doble"]),
        id: z.string().regex(/^[A-Za-z0-9_-]{1,64}$/),
        nombre: texto(60),
        genero: z.enum(["femenina", "masculina", "prueba"]),
      }),
    )
    .default({}),
  /** Voz local que entra si la principal falla (sin llave, sin red o error del proveedor). */
  respaldo_voz: z.enum(Object.keys(VOCES) as [VozId, ...VozId[]]).default("kokoro-dora"),
});

/** Props de la composición: el storyboard más lo que resuelve render-brief. */
export const zPropsNota = z.object({
  storyboard: zStoryboard,
  sitio: z.string().default(""),
  logo: z.string().default(""),
  /** Palabras con tiempos por escena, ya alineadas con el audio. Las calcula render-brief. */
  locucion: z
    .array(z.object({ escena: z.number(), palabras: z.array(z.object({ word: z.string(), start: z.number(), end: z.number() })), enfasis: z.string().default("") }))
    .default([]),
});

export type Storyboard = z.infer<typeof zStoryboard>;
export type Escena = z.infer<typeof zEscena>;
export type Direccion = z.infer<typeof zDireccion>;
export type MarcaMedio = z.infer<typeof zMarcaMedio>;
export type PropsNota = z.infer<typeof zPropsNota>;
export type Hallazgo = { id: string; escena?: number; msg: string };

const plano = (s: string) =>
  s
    .normalize("NFC")
    .replace(/[«»“”"‘’']/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

const palabras = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

/** Valor de una cifra escrita en español: 10.750 → 10750, 12,4 → 12.4, 1530 → 1530. */
export const valorCifra = (s: string) => {
  const limpio = s.replace(/[.,]+$/, "");
  const sinMiles = /^\d{1,3}(\.\d{3})+(,\d+)?$/.test(limpio) ? limpio.replace(/\./g, "") : limpio;
  return Number(sinMiles.replace(",", "."));
};

/** Palabras de escala que multiplican la cifra que va antes («2 millones», «1,5 mil millones»). */
const ESCALAS: [RegExp, number][] = [
  [/^mil millones$/, 1e9],
  [/^(millones|millón|millon)$/, 1e6],
  [/^mil$/, 1e3],
];

/**
 * Todas las lecturas posibles de las cifras de un texto: «2,185» puede ser 2,185 o, en formato inglés, 2185; «2 millones»
 * es también 2000000 y «mil» suelto, 1000. Es la misma cifra escrita de otra forma, no una cifra nueva (AUD-026).
 */
const lecturasCifras = (s: string) => {
  const salida = cifrasDe(s);
  for (const c of s.match(/\d{1,3}(,\d{3})+/g) ?? []) salida.push(Number(c.replace(/,/g, "")));
  for (const m of s.matchAll(/(\d[\d.,]*)\s*(mil millones|millones|millón|millon|mil)(?!\p{L})/gu)) {
    const escala = ESCALAS.find(([p]) => p.test(m[2]!))![1];
    for (const base of [valorCifra(m[1]!), Number(m[1]!.replace(/,/g, ""))]) if (Number.isFinite(base)) salida.push(Math.round(base * escala * 100) / 100);
  }
  // Sin cifra delante: «un millón», «mil millones», «mil».
  for (const m of s.matchAll(/(?<![\p{L}\d.,]|\d\s)(un millón|un millon|mil millones|mil)(?!\p{L})/gu)) salida.push(m[1]!.startsWith("un") ? 1e6 : m[1] === "mil millones" ? 1e9 : 1e3);
  return salida;
};

export const etiquetaVariante = (s: { formato: Formato; voz: { voz: string } | null; musica: string | null; paleta_sfx: string }) =>
  [s.formato, s.voz?.voz ?? "sin-voz", s.musica ?? "sin-musica", s.paleta_sfx, FORMATOS[s.formato].preset].join("|");

export const cifrasDe = (s: string) => (s.match(/\d[\d.,]*/g) ?? []).map(valorCifra).filter((n) => Number.isFinite(n));

const textosEnPantalla = (e: Escena): string[] => {
  switch (e.tipo) {
    case "titular":
      return [e.antetitulo, ...e.lineas];
    case "cifra":
      return [e.etiqueta, e.previo, e.unidad];
    case "comparacion":
      return [...e.titulo, e.referencia.etiqueta, e.referencia.rotulo, e.dato.etiqueta, e.dato.rotulo];
    case "frase":
      return [e.texto, e.atribucion];
    case "foto":
      return [e.antetitulo, ...e.lineas];
    case "recorte":
    case "collage":
      return e.lineas;
    case "grafico":
      return [...e.titulo, ...e.series.map((x) => x.nombre)];
    case "cierre":
      return [e.llamado];
  }
};

/** Palabras que hay que alcanzar a leer y cuadros que tarda en quedar quieto lo principal. */
export const lecturaDe = (e: Escena): { palabras: number; entrada: number } => {
  switch (e.tipo) {
    case "titular":
      return { palabras: palabras(e.lineas.join(" ")), entrada: 22 };
    case "cifra":
      return { palabras: 1 + palabras(`${e.etiqueta} ${e.previo} ${e.unidad}`), entrada: 35 };
    case "comparacion":
      return { palabras: palabras(e.titulo.join(" ")) + palabras(`${e.referencia.etiqueta} ${e.dato.etiqueta}`) + 2, entrada: 46 };
    case "frase":
      return { palabras: palabras(e.texto), entrada: 8 };
    case "foto":
      return { palabras: palabras(e.lineas.join(" ")), entrada: 34 };
    case "recorte":
      return { palabras: palabras(e.lineas.join(" ")), entrada: 26 };
    case "collage":
      return { palabras: palabras(e.lineas.join(" ")), entrada: 48 };
    case "grafico":
      return { palabras: palabras(e.titulo.join(" ")) + 2, entrada: 50 };
    case "cierre":
      return { palabras: palabras(e.llamado), entrada: 24 };
  }
};

export const holdLectura = (n: number, fps = LIMITES.fps) => Math.round(Math.max(1, 0.4 + n / 3.5) * fps * 0.85);

const RELLENO = /\b(revoluciona\w*|incre[ií]ble\w*|no (te )?(lo )?creer[aá]s|imperdible\w*|impactante\w*|descubre|sorprendente\w*)\b/i;

const ROSTRO_O_HECHO = /\b(rostro|retrato|cara de|presidente|presidenta|ministro|ministra|ceo|fundador|fundadora|vocero|logo|logotipo|marca de|foto real|fotografia real|momento exacto|escena real)\b/;

/** Nombres propios de la nota: palabras con mayúscula que no abren una frase. */
const nombresPropios = (s: string) => {
  const out = new Set<string>();
  for (const m of s.matchAll(/(?<![.:;!?¿¡»]\s)(?<!^)\b\p{Lu}[\p{L}]{3,}\b/gu)) out.add(plano(m[0]));
  return out;
};

/** Criterio verificable del video noticioso, en una lista: si no sale vacía, no se renderiza. */
export const validarStoryboard = (s: Storyboard): Hallazgo[] => {
  const h: Hallazgo[] = [];
  const add = (id: string, msg: string, escena?: number) => h.push({ id, msg, escena });
  const total = s.escenas.reduce((n, e) => n + e.duracion_f, 0);
  const nota = plano(`${s.fuente.titulo} ${s.fuente.extracto} ${s.fuente.cuerpo}`);
  const cifrasNota = new Set(lecturasCifras(nota));
  const cifraValida = (n: number) => cifrasNota.has(n);

  if (total < LIMITES.duracionMin || total > LIMITES.duracionMax) add("N-01", `Duración de ${total} f, fuera de [${LIMITES.duracionMin}, ${LIMITES.duracionMax}] f.`);
  const primera = s.escenas[0];
  const ficha = FORMATOS[s.formato];
  if (!(ficha.abre as readonly string[]).includes(primera.tipo)) add("N-02", `El formato ${s.formato} abre con ${ficha.abre.join(" o ")}, no con ${primera.tipo}.`, 0);
  else if (primera.duracion_f > LIMITES.ganchoMax) add("N-02", `El gancho dura ${primera.duracion_f} f; máximo ${LIMITES.ganchoMax} f.`, 0);
  const ultima = s.escenas[s.escenas.length - 1];
  if (ultima.tipo !== "cierre") add("N-03", "La última escena tiene que ser el cierre con el logo.");
  else if (ultima.duracion_f < LIMITES.cierreMin) add("N-03", `El cierre dura ${ultima.duracion_f} f; mínimo ${LIMITES.cierreMin} f.`);
  if (new Set(s.escenas.map((e) => e.duracion_f)).size < 3) add("N-08", "Menos de 3 duraciones distintas: ritmo plano (AI-11).");
  if (s.escenas.filter((e) => e.tipo === "frase").length > Math.ceil(s.escenas.length / 2)) add("N-09", "Demasiadas escenas de texto corrido (AI-49).");
  if (s.escenas.some((e, i) => i > 0 && e.tipo === s.escenas[i - 1].tipo)) add("N-09", "Dos escenas seguidas con la misma composición (AI-52).");

  if (!s.escenas.some((e) => e.tipo === ficha.requiere)) add("F-01", `El formato ${s.formato} necesita al menos una escena ${ficha.requiere}.`);
  if (s.variante !== etiquetaVariante(s)) add("V-01", `La variante debe ser «${etiquetaVariante(s)}».`);

  // Medios: todo lo declarado se usa, todo lo usado existe, y la IA solo ilustra.
  const porId = new Map(s.medios.map((m) => [m.id, m]));
  if (porId.size !== s.medios.length) add("M-01", "Hay medios con el id repetido.");
  const usados = new Set<string>();
  s.escenas.forEach((e, i) => {
    const ids = e.tipo === "foto" || e.tipo === "recorte" ? [e.medio] : e.tipo === "collage" ? e.piezas : [];
    for (const id of ids) {
      usados.add(id);
      const m = porId.get(id);
      if (!m) add("M-02", `La escena usa el medio «${id}», que no está declarado.`, i);
      else if ((e.tipo === "recorte" || e.tipo === "collage") && !m.recortado) add("M-03", `«${id}» no está marcado como recortado.`, i);
    }
  });
  for (const id of porId.keys()) if (!usados.has(id)) add("M-04", `El medio «${id}» está declarado y no se usa.`);
  const nombres = nombresPropios(`${s.fuente.titulo}. ${s.fuente.extracto}. ${s.fuente.cuerpo}`);
  for (const m of s.medios) {
    if (m.origen !== "ia") continue;
    const desc = plano(m.descripcion);
    if (ROSTRO_O_HECHO.test(desc)) add("M-05", `La imagen de IA «${m.id}» parece mostrar una persona real, un logo o el hecho noticioso: «${m.descripcion.slice(0, 60)}».`);
    for (const nombre of nombres) if (new RegExp(`\\b${nombre}\\b`).test(desc)) add("M-06", `La imagen de IA «${m.id}» nombra a «${nombre}», que sale en la nota: solo puede ser genérica.`);
  }

  // Voz: el guion cumple lo mismo que la pantalla.
  for (const g of s.voz?.guion ?? []) {
    if (g.escena >= s.escenas.length) add("G-01", `El guion apunta a la escena ${g.escena}, que no existe.`);
    if (!nota.includes(plano(g.cita))) add("G-02", `La cita del guion no aparece literal en la nota: «${g.cita.slice(0, 60)}».`, g.escena);
    for (const c of cifrasDe(g.texto)) if (!cifraValida(c) && !cifrasNota.has(Number(String(c).replace(".", "")))) add("G-03", `La cifra ${c} del guion no está en la nota.`, g.escena);
    if (RELLENO.test(g.texto)) add("G-04", `Guion con relleno: «${g.texto.slice(0, 60)}» (AI-40).`, g.escena);
    if (g.enfasis && !plano(g.texto).includes(plano(g.enfasis))) add("G-05", `«${g.enfasis}» no está en el guion.`, g.escena);
  }
  if (new Set(s.voz?.guion.map((g) => g.escena)).size !== (s.voz?.guion.length ?? 0)) add("G-01", "Dos guiones para la misma escena.");

  s.escenas.forEach((e, i) => {
    const { palabras: n, entrada } = lecturaDe(e);
    if (n > LIMITES.palabrasMax) add("N-05", `${n} palabras en pantalla; máximo ${LIMITES.palabrasMax}.`, i);
    const minimo = entrada + holdLectura(n);
    if (e.duracion_f < minimo) add("N-04", `Dura ${e.duracion_f} f y necesita ${minimo} f para leerse.`, i);
    if (!nota.includes(plano(e.cita))) add("N-07", `La cita no aparece literal en la nota: «${e.cita.slice(0, 60)}».`, i);

    for (const t of textosEnPantalla(e)) {
      for (const c of cifrasDe(t)) if (!cifraValida(c)) add("N-06", `La cifra ${c} no está en la nota.`, i);
      if (RELLENO.test(t)) add("N-10", `Texto de relleno o gancho barato: «${t}» (AI-40).`, i);
    }
    if (e.tipo === "cifra" && !cifraValida(e.valor)) add("N-06", `La cifra ${e.valor} no está en la nota.`, i);
    if (e.tipo === "grafico") {
      for (const b of e.series) if (!cifraValida(b.valor)) add("N-06", `La cifra ${b.valor} no está en la nota.`, i);
      if (!e.series.some((b) => b.nombre === e.destacar)) add("N-11", `«${e.destacar}» no es una de las series.`, i);
    }
    if (e.tipo === "comparacion") {
      for (const b of [e.referencia, e.dato]) if (!cifraValida(b.valor)) add("N-06", `La cifra ${b.valor} no está en la nota.`, i);
    }
    if (e.tipo === "titular" || e.tipo === "foto" || e.tipo === "recorte" || e.tipo === "collage") {
      const enLineas = plano(e.lineas.join(" "));
      for (const r of e.resaltar) if (!enLineas.includes(plano(r))) add("N-11", `«${r}» no está en el titular.`, i);
    }
  });
  return h;
};

/** Coherencia entre lo que dictó la estratega y el storyboard. */
export const validarContraDireccion = (s: Storyboard, d: Direccion): Hallazgo[] => {
  const h: Hallazgo[] = [];
  if (s.medio !== d.medio) h.push({ id: "D-01", msg: `El medio ${s.medio} no es el de la dirección (${d.medio}).` });
  if (s.fuente.url !== d.nota.url || plano(s.fuente.titulo) !== plano(d.nota.titulo)) h.push({ id: "D-02", msg: "La nota del storyboard no es la de la dirección." });
  const total = s.escenas.reduce((n, e) => n + e.duracion_f, 0) / LIMITES.fps;
  if (d.formato && s.formato !== d.formato) h.push({ id: "D-04", msg: `La dirección pidió ${d.formato} y el storyboard es ${s.formato}. Si crees que hay uno mejor, proponlo en alternativas.` });
  if (!d.admite_alternativas && s.alternativas.length) h.push({ id: "D-05", msg: "La dirección no admite alternativas." });
  if (Math.abs(total - d.duracion_s) > 3) h.push({ id: "D-03", msg: `Dura ${total.toFixed(1)} s y la dirección pidió ${d.duracion_s} s (±3 s).` });
  return h;
};
