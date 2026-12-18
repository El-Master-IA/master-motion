import { zColor } from "@remotion/zod-types";
import { z } from "zod";
import { cajaSticker, chocan, dentroDeZona, REF, ROSTRO_DEFECTO, rostroRect, zonasSeguras } from "../../lib/zonas.ts";

/**
 * Props de `Plantilla-TalkingHeadAcento`. Vive aparte de la composición (que importa React y Remotion) para que
 * `scripts/test-acento.mjs` pueda validar los props y la lista de eventos con Node, sin renderizar.
 */

const zMedia = z.string().default("").describe("ruta en public/ o URL; vacío = panel liso");

export const zColores = z
  .object({
    fondo: zColor().optional().describe("fondo de los insertos y de la pieza sin media"),
    texto: zColor().optional().describe("texto del subtítulo (blanco cálido de la marca)"),
    acento: zColor().optional().describe("palabra serif, texto detrás, troquel y chips (lima de la marca)"),
  })
  .default({})
  .describe("vacío = marca activa (studio/src/marca): fondo #050705, texto #F7FEE7, acento lima #A3E635");

const zPalabra = z.object({ word: z.string(), start: z.number().min(0), end: z.number().min(0) });

const zZona = z.object({
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
  w: z.number().min(0.05).max(1),
  h: z.number().min(0.05).max(1),
  en: z.number().min(0).describe("segundo, desde que entra el inserto, en que la cámara llega a esta zona"),
  nota: z.string().default("").describe("texto de la nota; vacío = solo zoom"),
});

const zSticker = z.object({
  src: z.string().describe("PNG con alfa en public/ o URL: logo 3D, Bambú o panda (assets/stickers/…)"),
  at: z.number().min(0).describe("segundo en que entra"),
  duracion: z.number().min(1).max(6).default(2.4).describe("segundos en pantalla"),
  lado: z.enum(["izq", "der"]).default("izq").describe("siempre a un lado: nunca centro, nunca sobre el rostro"),
  y: z.number().min(0.3).max(0.8).default(0.6).describe("centro vertical en fracción del alto (0,3–0,8)"),
  ancho: z.number().min(160).max(340).default(250).describe("px sobre 1080"),
  giro: z.number().min(-4).max(4).optional().describe("grados; vacío = −3° a la izquierda, +3° a la derecha"),
});

/** Campos comunes de lo que aparece a un lado: sticker de marca, emoji y meme. */
const zAdorno = z.object({
  at: z.number().min(0).describe("segundo en que entra"),
  duracion: z.number().min(1).max(6).default(2.4).describe("segundos en pantalla"),
  lado: z.enum(["izq", "der"]).default("izq").describe("siempre a un lado: nunca centro, nunca sobre el rostro"),
  y: z.number().min(0.3).max(0.8).default(0.6).describe("centro vertical en fracción del alto (0,3–0,8)"),
  ancho: z.number().min(160).max(340).default(250).describe("px sobre 1080"),
  giro: z.number().min(-4).max(4).optional().describe("grados; vacío = −3° a la izquierda, +3° a la derecha"),
});

const zEmoji = zAdorno.extend({
  src: z.string().describe("PNG con alfa del emoji 3D (assets/emojis/<id>.png) o de Bambú con la emoción"),
  emocion: z.string().default("").describe("humor, sorpresa, frustracion… (documenta por qué está aquí)"),
});

const zMeme = zAdorno.extend({
  src: z.string().describe("mp4/webm de la biblioteca de memes (assets/memes/<id>.mp4 o clientes/<pieza>/memes/<id>.mp4)"),
  ancho: z.number().min(220).max(340).default(300).describe("px sobre 1080 (el meme va cuadrado)"),
  clip: z.number().min(0.5).max(30).optional().describe("segundos que dura el archivo; si es menor que `duracion` el meme se repite. Vacío = se reproduce una vez"),
  emocion: z.string().default("").describe("humor, frustracion, sorpresa…"),
});

const zTextoDetras = z.object({
  texto: z.string().min(1).max(14).describe("UNA palabra clave de la frase, se pone en mayúsculas"),
  at: z.number().min(0).describe("segundo en que cae"),
  duracion: z.number().min(0.8).max(6).default(2.4),
  y: z.number().min(0.2).max(0.5).default(0.27).describe("centro vertical en fracción del alto: entre la barra de la app y la cabeza"),
});

const zMensaje = z.object({
  quien: z.enum(["tu", "ia"]).describe("tu = se escribe en la caja y se envía · ia = llega como respuesta"),
  texto: z.string().max(140),
  en: z.number().min(0).describe("segundo, desde que entra el inserto, en que empieza a escribirse o a llegar"),
});

const zInserto = z.object({
  tipo: z
    .enum(["captura", "contador", "telefono-chat"])
    .describe("captura = grabación de pantalla a cuadro completo con zoom · contador = cifra que cuenta · telefono-chat = el video se encoge a un teléfono y debajo se escribe un chat"),
  at: z.number().min(0).describe("segundo en que entra"),
  duracion: z.number().min(1.2).max(40),
  titulo: z.string().default("").describe("captura: texto de la nota inicial · contador: etiqueta bajo la cifra"),
  media: zMedia.describe("solo captura: grabación o captura de pantalla"),
  zonas: z.array(zZona).default([]).describe("solo captura: zonas a las que se acerca la cámara"),
  valor: z.number().default(0).describe("solo contador: cifra final"),
  prefijo: z.string().default("").describe("solo contador: antes de la cifra, p. ej. US$"),
  sufijo: z.string().default("").describe("solo contador: después de la cifra, p. ej. % o x"),
  chat: z
    .object({
      titulo: z.string().default("Asistente"),
      mensajes: z.array(zMensaje).default([]),
    })
    .default({ titulo: "Asistente", mensajes: [] })
    .describe("solo telefono-chat"),
});

/** Separación mínima entre stickers: 1 cada ~4 s (receta de referencia: ≤ 1 cada 4 s, ≤ 6 por video). */
export const SEPARACION_STICKERS = 3.9;
export const MAX_STICKERS = 6;
/** Adornos laterales (stickers + emojis + memes) que caben en un video: 6 como mínimo y 1 cada ~9 s de voz. */
export const maxAdornos = (finVoz: number) => Math.max(MAX_STICKERS, Math.ceil(finVoz / 9));

export const esquema = z.object({
  media: zMedia.describe("video del presentador CON su voz (suena); vacío = silueta de maqueta"),
  matte: z
    .string()
    .default("")
    .describe(
      "carpeta en public/ con las máscaras PNG de la persona (scripts/matte-persona.py): un PNG por cuadro, NNNNNN.png (número de cuadro de la pieza), con alfa 1 donde NO hay persona. El texto detrás se recorta con ellas y la persona sale del MISMO video base, así el color no cambia. Vacío = sin recorte: el texto detrás va fantasma y esquiva el rostro",
    ),
  palabras: z.array(zPalabra).describe("palabras de Whisper en segundos: [{word, start, end}]"),
  claves: z
    .array(z.string())
    .default([])
    .describe("palabra de acento serif de cada frase (una por frase). Si la frase no tiene ninguna, se usa la más larga de 6+ letras"),
  maxPalabrasFrase: z.number().int().min(1).max(4).default(4).describe("palabras por golpe de subtítulo (1–4)"),
  pill: z.string().default("").describe("promesa fija arriba (3–4 palabras); vacío = sin pill"),
  golpes: z
    .array(z.number().min(0))
    .default([])
    .describe("segundos de cada zoom in seco; vacío = automático sobre las claves, uno cada 4–7 s. Cada zoom vuelve solo (zoomSostener)"),
  zoomEscala: z.number().min(1.04).max(1.25).default(1.12).describe("escala del zoom in (≈1,12 en el género)"),
  zoomSostener: z.number().min(0.8).max(5).default(2.2).describe("segundos que dura cada zoom antes de volver al plano abierto"),
  textosDetras: z.array(zTextoDetras).default([]),
  stickers: z
    .array(zSticker)
    .default([])
    .describe("máx. 6 por video, 1 cada ~4 s, siempre a un lado y fuera del rostro y de la columna de iconos de IG"),
  emojis: z
    .array(zEmoji)
    .default([])
    .describe("emojis estilo sticker (troquel lima) en momentos de humor, frustración o sorpresa; mismas reglas que los stickers"),
  memes: z
    .array(zMeme)
    .default([])
    .describe("memes de la biblioteca (sin descartados) en un recuadro con troquel lima; mismas reglas que los stickers"),
  insertos: z.array(zInserto).default([]).describe("beats de inserto: captura, contador o teléfono con chat"),
  sfx: z
    .object({
      activo: z.boolean().default(true).describe("false si el sonido se mezcla aparte con scripts/sfx-db/cama.py"),
      nivelDb: z.number().min(-24).max(6).default(0).describe("ajuste global de los efectos en dB (negativo = más bajo bajo la voz)"),
    })
    .default({ activo: true, nivelDb: 0 }),
  rostro: z
    .object({ x: z.number(), y: z.number(), w: z.number(), h: z.number() })
    .default(ROSTRO_DEFECTO)
    .describe("rostro del presentador en fracciones del cuadro (para esquivarlo con stickers y texto detrás sin matte)"),
  segundosCola: z.number().min(0.3).max(4).default(1.2),
  colores: zColores,
});

export type PropsAcento = z.infer<typeof esquema>;
export type Sticker = PropsAcento["stickers"][number];
export type Inserto = PropsAcento["insertos"][number];
export type Emoji = PropsAcento["emojis"][number];
export type Meme = PropsAcento["memes"][number];
export type TextoDetras = PropsAcento["textosDetras"][number];

/**
 * Reglas que el esquema solo no expresa. Devuelve los problemas en español (lista vacía = props válidos):
 * stickers (máximo, separación, zona segura, rostro) e insertos que se pisan.
 */
export const validarAcento = (p: PropsAcento): string[] => {
  const e: string[] = [];
  const z = zonasSeguras(REF.ancho, REF.alto);
  const rostro = rostroRect(REF.ancho, REF.alto, p.rostro);
  // Stickers, emojis y memes comparten reglas: a un lado, fuera del rostro, 1 cada ~4 s y nunca dos a la vez.
  type Adorno = { tipo: "sticker" | "emoji" | "meme"; at: number; duracion: number; lado: "izq" | "der"; y: number; ancho: number };
  const adornos: Adorno[] = [
    ...p.stickers.map((s): Adorno => ({ tipo: "sticker", ...s })),
    ...p.emojis.map((s): Adorno => ({ tipo: "emoji", ...s })),
    ...p.memes.map((s): Adorno => ({ tipo: "meme", ...s })),
  ].sort((a, b) => a.at - b.at);
  const finVoz = p.palabras.reduce((m, w) => Math.max(m, w.end), 0);
  const tope = maxAdornos(finVoz);
  if (adornos.length > tope) e.push(`hay ${adornos.length} adornos (stickers + emojis + memes) y el máximo para ${Math.round(finVoz)} s es ${tope}`);
  if (p.stickers.length > MAX_STICKERS && adornos.length <= tope) e.push(`hay ${p.stickers.length} stickers y el máximo es ${MAX_STICKERS}`);
  adornos.forEach((s, i) => {
    const prev = adornos[i - 1];
    if (prev && s.at - prev.at < SEPARACION_STICKERS)
      e.push(`${s.tipo} en ${s.at} s: el anterior (${prev.tipo}) entró en ${prev.at} s (separación mínima ${SEPARACION_STICKERS} s)`);
    else if (prev && s.at < prev.at + prev.duracion)
      e.push(`${s.tipo} en ${s.at} s: el anterior (${prev.tipo}) sigue a la vista hasta ${prev.at + prev.duracion} s`);
    const caja = cajaSticker(REF.ancho, REF.alto, s.lado, s.y, s.ancho, z);
    if (!dentroDeZona(caja, z, z.subtituloDesde - 12)) e.push(`${s.tipo} en ${s.at} s: sale de la zona segura (250 px arriba, el subtítulo desde 1380, 120 a la derecha)`);
    if (chocan(caja, rostro)) e.push(`${s.tipo} en ${s.at} s: cae sobre el rostro; baja la y o cámbialo de lado`);
  });
  const tel = p.insertos.filter((i) => i.tipo === "telefono-chat").sort((a, b) => a.at - b.at);
  tel.forEach((t, i) => {
    if (i > 0 && t.at < tel[i - 1].at + tel[i - 1].duracion + 0.8) e.push(`teléfono en ${t.at} s: se pisa con el anterior (deja ≥ 0,8 s)`);
  });
  const todos = [...p.insertos].sort((a, b) => a.at - b.at);
  todos.forEach((t, i) => {
    if (i > 0 && t.at < todos[i - 1].at + todos[i - 1].duracion) e.push(`inserto ${t.tipo} en ${t.at} s: se pisa con el anterior`);
  });
  adornos.forEach((s) => {
    const fin = s.at + s.duracion;
    const choca = p.insertos.find((i) => s.at < i.at + i.duracion + 0.5 && fin > i.at - 0.1);
    if (choca) e.push(`${s.tipo} en ${s.at} s: cae sobre un inserto ${choca.tipo} (${choca.at} s); muévelo o quita uno de los dos`);
  });
  adornos.forEach((s) => {
    const choca = p.textosDetras.find((t) => s.at < t.at + t.duracion + 0.3 && s.at + s.duracion > t.at - 0.3);
    if (choca) e.push(`${s.tipo} en ${s.at} s: coincide con el texto detrás "${choca.texto}" (${choca.at} s); no se juntan dos protagonistas`);
  });
  p.textosDetras.forEach((t) => {
    const fin = t.at + t.duracion;
    if (tel.some((x) => t.at < x.at + x.duracion + 0.7 && fin > x.at - 0.3)) e.push(`texto "${t.texto}" en ${t.at} s: cae sobre un teléfono (el video no está a cuadro completo)`);
  });
  return e;
};
