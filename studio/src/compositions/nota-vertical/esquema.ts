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
  medio: idSeguro,
  nota: zNota,
  objetivo: texto(240),
  gancho: texto(160),
  tono: z.enum(["urgente", "analitico", "sobrio", "cercano"]),
  duracion_s: z.number().min(15).max(45),
  referencias: z.array(texto(300)).max(3).default([]),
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

const zCierre = z.strictObject({ tipo: z.literal("cierre"), ...comun, llamado: texto(40) });

export const zEscena = z.discriminatedUnion("tipo", [zTitular, zCifra, zComparacion, zFrase, zCierre]);

export const zStoryboard = z.strictObject({
  version: z.literal(1),
  id: idSeguro,
  medio: idSeguro,
  genero: z.enum(["anuncio", "explainer"]),
  fuente: zNota,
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
});

/** Props de la composición: el storyboard más lo que resuelve render-brief. */
export const zPropsNota = z.object({
  storyboard: zStoryboard,
  sitio: z.string().default(""),
  logo: z.string().default(""),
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
    case "cierre":
      return { palabras: palabras(e.llamado), entrada: 24 };
  }
};

export const holdLectura = (n: number, fps = LIMITES.fps) => Math.round(Math.max(1, 0.4 + n / 3.5) * fps * 0.85);

const RELLENO = /\b(revoluciona\w*|incre[ií]ble\w*|no (te )?(lo )?creer[aá]s|imperdible\w*|impactante\w*|descubre|sorprendente\w*)\b/i;

/** Criterio verificable del video noticioso, en una lista: si no sale vacía, no se renderiza. */
export const validarStoryboard = (s: Storyboard): Hallazgo[] => {
  const h: Hallazgo[] = [];
  const add = (id: string, msg: string, escena?: number) => h.push({ id, msg, escena });
  const total = s.escenas.reduce((n, e) => n + e.duracion_f, 0);
  const nota = plano(`${s.fuente.titulo} ${s.fuente.extracto} ${s.fuente.cuerpo}`);
  const cifrasNota = new Set(cifrasDe(nota));
  const cifraValida = (n: number) => cifrasNota.has(n);

  if (total < LIMITES.duracionMin || total > LIMITES.duracionMax) add("N-01", `Duración de ${total} f, fuera de [${LIMITES.duracionMin}, ${LIMITES.duracionMax}] f.`);
  const primera = s.escenas[0];
  if (primera.tipo !== "titular") add("N-02", "La primera escena tiene que ser el titular: el gancho va primero.", 0);
  else if (primera.duracion_f > LIMITES.ganchoMax) add("N-02", `El gancho dura ${primera.duracion_f} f; máximo ${LIMITES.ganchoMax} f.`, 0);
  const ultima = s.escenas[s.escenas.length - 1];
  if (ultima.tipo !== "cierre") add("N-03", "La última escena tiene que ser el cierre con el logo.");
  else if (ultima.duracion_f < LIMITES.cierreMin) add("N-03", `El cierre dura ${ultima.duracion_f} f; mínimo ${LIMITES.cierreMin} f.`);
  if (new Set(s.escenas.map((e) => e.duracion_f)).size < 3) add("N-08", "Menos de 3 duraciones distintas: ritmo plano (AI-11).");
  if (s.escenas.filter((e) => e.tipo === "frase").length > Math.ceil(s.escenas.length / 2)) add("N-09", "Demasiadas escenas de texto corrido (AI-49).");
  if (s.escenas.some((e, i) => i > 0 && e.tipo === s.escenas[i - 1].tipo)) add("N-09", "Dos escenas seguidas con la misma composición (AI-52).");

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
    if (e.tipo === "comparacion") {
      for (const b of [e.referencia, e.dato]) if (!cifraValida(b.valor)) add("N-06", `La cifra ${b.valor} no está en la nota.`, i);
    }
    if (e.tipo === "titular") {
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
  if (Math.abs(total - d.duracion_s) > 3) h.push({ id: "D-03", msg: `Dura ${total.toFixed(1)} s y la dirección pidió ${d.duracion_s} s (±3 s).` });
  return h;
};
