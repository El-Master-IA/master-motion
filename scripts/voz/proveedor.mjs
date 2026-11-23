/**
 * Voz en off. Un proveedor recibe texto hablable y deja un WAV: `{ sintetizar({ hablado, id, velocidad, wav }) }`.
 * Para enchufar otro (TTS de pago, otro local): agrega su entrada en PROVEEDORES y sus voces en VOCES (esquema.ts).
 * El catálogo es cerrado y solo admite voces sintéticas: aquí no se clonan voces de personas reales.
 *
 * El subtítulo muestra siempre el guion (con cifras). Lo que se manda al TTS va en palabras: «12,4%» → «doce coma cuatro por ciento».
 */
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { ESTILOS_VOZ, VOCES } from "../../studio/src/compositions/nota-vertical/esquema.ts";

const SPEACHES = process.env.SPEACHES_URL ?? "http://127.0.0.1:8000";
const KOKORO = "speaches-ai/Kokoro-82M-v1.0-ONNX";
const WHISPER = "deepdml/faster-whisper-large-v3-turbo-ct2";
const VRAM_LIBRE_WHISPER = 5000; // MiB; por debajo no se toca la GPU: el worker de noticias manda

const UNIDADES = ["cero", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once", "doce", "trece", "catorce", "quince", "dieciséis", "diecisiete", "dieciocho", "diecinueve", "veinte", "veintiuno", "veintidós", "veintitrés", "veinticuatro", "veinticinco", "veintiséis", "veintisiete", "veintiocho", "veintinueve"];
const DECENAS = ["", "", "", "treinta", "cuarenta", "cincuenta", "sesenta", "setenta", "ochenta", "noventa"];
const CENTENAS = ["", "ciento", "doscientos", "trescientos", "cuatrocientos", "quinientos", "seiscientos", "setecientos", "ochocientos", "novecientos"];

export const numeroATexto = (n) => {
  if (n < 30) return UNIDADES[n];
  if (n < 100) return DECENAS[Math.floor(n / 10)] + (n % 10 ? ` y ${UNIDADES[n % 10]}` : "");
  if (n === 100) return "cien";
  if (n < 1000) return `${CENTENAS[Math.floor(n / 100)]}${n % 100 ? ` ${numeroATexto(n % 100)}` : ""}`;
  if (n < 1e6) {
    const miles = Math.floor(n / 1000);
    return `${miles === 1 ? "mil" : `${numeroATexto(miles).replace(/uno$/, "un")} mil`}${n % 1000 ? ` ${numeroATexto(n % 1000)}` : ""}`;
  }
  const millones = Math.floor(n / 1e6);
  return `${millones === 1 ? "un millón" : `${numeroATexto(millones).replace(/uno$/, "un")} millones`}${n % 1e6 ? ` ${numeroATexto(n % 1e6)}` : ""}`;
};

const leerCifra = (crudo) => {
  const c = crudo.replace(/[.,]+$/, "");
  if (/^\d{1,3}(,\d{3})+$/.test(c)) return numeroATexto(Number(c.replace(/,/g, "")));
  if (/^\d{1,3}(\.\d{3})+$/.test(c)) return numeroATexto(Number(c.replace(/\./g, "")));
  const [ent, dec] = c.split(/[,.]/);
  return dec ? `${numeroATexto(Number(ent))} coma ${[...dec].map((d) => numeroATexto(Number(d))).join(" ")}` : numeroATexto(Number(ent));
};

const siglas = { "EE.": "Estados", "UU.": "Unidos" };

/** Cada palabra del guion con las palabras que realmente se dicen; `hablado` es lo que va al TTS. */
export const normalizarLectura = (texto) => {
  const crudos = texto.trim().split(/\s+/);
  const tokens = [];
  let moneda = false;
  crudos.forEach((t, i) => {
    let token = t;
    if (/^(US\$|\$)$/.test(token)) {
      moneda = true;
      tokens.push({ texto: t, palabras: [] });
      return;
    }
    const prefijo = token.match(/^(US\$|\$)/);
    if (prefijo) {
      moneda = true;
      token = token.slice(prefijo[0].length);
    }
    const num = token.match(/^(\d[\d.,]*)(%?)([.,;:]?)$/);
    if (!num) {
      if (siglas[token.replace(/,$/, "")]) return tokens.push({ texto: t, palabras: [siglas[token.replace(/,$/, "")]] });
      const palabras = [token.replace(/[«»"]/g, "")];
      if (moneda && !/^(millones|mil)/i.test(token)) moneda = false;
      if (moneda && /^millones/i.test(token)) {
        palabras[0] = `${palabras[0].replace(/[.,;:]$/, "")} de dólares${/[.,;:]$/.test(token) ? token.slice(-1) : ""}`;
        moneda = false;
      }
      return tokens.push({ texto: t, palabras });
    }
    const hablada = `${leerCifra(num[1])}${num[2] ? " por ciento" : ""}`;
    const siguiente = crudos[i + 1] ?? "";
    let fin = hablada;
    if (moneda && !/^millones/i.test(siguiente)) {
      fin += " dólares";
      moneda = false;
    }
    tokens.push({ texto: t, palabras: `${fin}${num[3]}`.split(" ") });
  });
  return { tokens, hablado: tokens.flatMap((t) => t.palabras).join(" ") };
};

const duracionWav = (wav) => {
  const r = spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wav], { encoding: "utf8" });
  const d = Number(r.stdout);
  if (!Number.isFinite(d) || d <= 0) throw new Error(`audio inválido: ${wav}`);
  return d;
};

/** WAV mono de 16 bits a partir de PCM crudo. */
const wavDesdePcm = (pcm, sr) => {
  const cab = Buffer.alloc(44);
  cab.write("RIFF", 0);
  cab.writeUInt32LE(36 + pcm.length, 4);
  cab.write("WAVEfmt ", 8);
  cab.writeUInt32LE(16, 16);
  cab.writeUInt16LE(1, 20);
  cab.writeUInt16LE(1, 22);
  cab.writeUInt32LE(sr, 24);
  cab.writeUInt32LE(sr * 2, 28);
  cab.writeUInt16LE(2, 32);
  cab.writeUInt16LE(16, 34);
  cab.write("data", 36);
  cab.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([cab, pcm]);
};

/** Palabras dichas con sus tiempos, a partir de la alineación por carácter de ElevenLabs. */
export const palabrasDesdeCaracteres = (al) => {
  const out = [];
  let actual = null;
  al.characters.forEach((c, i) => {
    if (/\s/.test(c)) {
      if (actual) out.push(actual);
      actual = null;
      return;
    }
    if (!actual) actual = { word: "", start: al.character_start_times_seconds[i], end: 0 };
    actual.word += c;
    actual.end = al.character_end_times_seconds[i];
  });
  if (actual) out.push(actual);
  return out;
};

/** Cada palabra del guion toma el tramo de las palabras que se dijeron por ella. Si no cuadra, null. */
export const desdeHabladas = (tokens, habladas) => {
  const dichas = tokens.reduce((n, t) => n + t.palabras.length, 0);
  if (dichas !== habladas.length) return null;
  let k = 0;
  let previo = 0;
  return tokens.map((t) => {
    if (!t.palabras.length) return { word: t.texto, start: previo, end: previo };
    const a = habladas[k];
    const b = habladas[k + t.palabras.length - 1];
    k += t.palabras.length;
    previo = b.end;
    return { word: t.texto, start: a.start, end: b.end };
  });
};

const ELEVEN_URL = process.env.ELEVENLABS_URL ?? "https://api.elevenlabs.io";

export const PROVEEDORES = {
  /**
   * ElevenLabs con tiempos por carácter (`/with-timestamps`) y PCM a 24 kHz: no hace falta Whisper ni ffmpeg.
   * La llave sale de ELEVENLABS_API_KEY; sin llave falla y entra la voz de respaldo. `fetchImpl` permite probar con un doble.
   * `previous_text` y `next_text` (opcionales, ya en palabras como `hablado`) dan a la voz el contexto de los bloques vecinos
   * para que la entonación enlace entre un bloque y el siguiente (render-largo, MM-03).
   */
  elevenlabs: {
    async sintetizar({ hablado, id, velocidad, wav, previous_text, next_text, fetchImpl = fetch, clave = process.env.ELEVENLABS_API_KEY }) {
      if (!clave) throw new Error("elevenlabs: falta ELEVENLABS_API_KEY en el entorno");
      const r = await fetchImpl(`${ELEVEN_URL}/v1/text-to-speech/${encodeURIComponent(id)}/with-timestamps?output_format=pcm_24000`, {
        method: "POST",
        headers: { "xi-api-key": clave, "content-type": "application/json" },
        body: JSON.stringify({
          text: hablado,
          model_id: process.env.ELEVENLABS_MODELO ?? "eleven_multilingual_v2",
          language_code: "es",
          ...(previous_text ? { previous_text } : {}),
          ...(next_text ? { next_text } : {}),
          voice_settings: { stability: 0.55, similarity_boost: 0.8, style: 0.15, speed: Math.min(1.15, Math.max(0.85, velocidad)) },
        }),
        signal: AbortSignal.timeout(120000),
      });
      if (!r.ok) throw new Error(`elevenlabs respondió ${r.status}`);
      const j = await r.json();
      writeFileSync(wav, wavDesdePcm(Buffer.from(j.audio_base64, "base64"), 24000));
      return { habladas: j.alignment ? palabrasDesdeCaracteres(j.alignment) : null };
    },
  },
  kokoro: {
    async sintetizar({ hablado, id, velocidad, wav }) {
      const r = await fetch(`${SPEACHES}/v1/audio/speech`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ model: KOKORO, voice: id, input: hablado, response_format: "wav", speed: velocidad, lang_code: "e" }),
        signal: AbortSignal.timeout(120000),
      });
      if (!r.ok) throw new Error(`kokoro respondió ${r.status}: ${(await r.text()).slice(0, 200)}`);
      writeFileSync(wav, Buffer.from(await r.arrayBuffer()));
    },
  },
  /** Doble de prueba: un WAV en silencio del largo que tomaría decirlo. No usa red ni GPU. */
  doble: {
    async sintetizar({ hablado, velocidad, wav }) {
      const n = Math.round(((hablado.length * 0.065) / velocidad) * 24000);
      writeFileSync(wav, wavDesdePcm(Buffer.alloc(n * 2), 24000));
    },
  },
};

/** Reparte el tiempo por lo que se tarda en decir cada palabra, con pausa en la puntuación. */
export const tiemposEstimados = (tokens, duracion) => {
  const pesos = tokens.map((t) => {
    const dicho = t.palabras.join(" ");
    return Math.max(1, dicho.length) + (/[,;:]$/.test(t.texto) ? 4 : /[.!?]$/.test(t.texto) ? 6 : 0);
  });
  const total = pesos.reduce((a, b) => a + b, 0);
  let t = 0;
  return tokens.map((tk, i) => {
    const d = (pesos[i] / total) * duracion;
    const w = { word: tk.texto, start: +t.toFixed(3), end: +(t + d).toFixed(3) };
    t += d;
    return w;
  });
};

const vramLibre = () => {
  const r = spawnSync("nvidia-smi", ["--query-gpu=memory.free", "--format=csv,noheader,nounits"], { encoding: "utf8" });
  return r.status === 0 ? Number(r.stdout) : 0;
};

const plano = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9ñ]/g, "");

/**
 * Empareja cada palabra del guion con las que oyó Whisper comparando solo letras y dígitos: Whisper escribe
 * «12», «,4», «%» donde el guion dice «12,4%». Si algo no cuadra, devuelve null y se usan tiempos estimados.
 */
export const emparejar = (tokens, oidas) => {
  let k = 0;
  let previo = 0;
  const salida = [];
  for (const t of tokens) {
    const meta = plano(t.texto);
    if (!meta || /^(us)?$/.test(meta) && /\$/.test(t.texto)) {
      salida.push({ word: t.texto, start: previo, end: previo });
      continue;
    }
    let acumulado = "";
    const inicio = k;
    while (k < oidas.length && acumulado.length < meta.length) acumulado += plano(oidas[k++].word);
    if (acumulado !== meta) return null;
    while (k < oidas.length && !plano(oidas[k].word)) k++; // «%» y signos sueltos van con la palabra anterior
    previo = oidas[k - 1].end;
    salida.push({ word: t.texto, start: oidas[inicio].start, end: previo });
  }
  return k === oidas.length ? salida : null;
};

/** Con la GPU libre, usa los tiempos reales de Whisper. Solo sirve si cuadran palabra por palabra; si no, estima. */
const alinearConWhisper = async (tokens, wav) => {
  if (vramLibre() < VRAM_LIBRE_WHISPER) return null;
  try {
    const form = new FormData();
    form.set("file", new Blob([readFileSync(wav)], { type: "audio/wav" }), "voz.wav");
    form.set("model", WHISPER);
    form.set("language", "es");
    form.set("response_format", "verbose_json");
    form.append("timestamp_granularities[]", "word");
    const r = await fetch(`${SPEACHES}/v1/audio/transcriptions`, { method: "POST", body: form, signal: AbortSignal.timeout(90000) });
    if (!r.ok) return null;
    const j = await r.json();
    const oidas = j.words ?? (j.segments ?? []).flatMap((s) => s.words ?? []);
    return emparejar(tokens, oidas);
  } catch {
    return null;
  }
};

/** Ficha de una voz: primero el catálogo del medio, después las voces locales. Fuera de los dos, no hay voz. */
export const resolverVoz = (voz, catalogo = {}) => catalogo[voz] ?? VOCES[voz] ?? null;

/** Rotación de voces para probar cuál rinde más: la n-ésima pieza toma la voz n del catálogo, en orden estable. */
export const vozRotativa = (catalogo, n, genero) => {
  const ids = Object.keys(catalogo).filter((k) => !genero || catalogo[k].genero === genero).sort();
  return ids.length ? ids[((n % ids.length) + ids.length) % ids.length] : null;
};

const sintetizarCon = async (ficha, { tokens, hablado, estilo, wav, opciones }) => {
  const r = (await PROVEEDORES[ficha.proveedor].sintetizar({ hablado, id: ficha.id, velocidad: ESTILOS_VOZ[estilo], wav, ...opciones })) ?? {};
  const duracion = duracionWav(wav);
  const delProveedor = r.habladas ? desdeHabladas(tokens, r.habladas) : null;
  if (delProveedor) return { duracion, palabras: delProveedor, alineacion: "proveedor" };
  const reales = ficha.proveedor === "doble" ? null : await alinearConWhisper(tokens, wav);
  return { duracion, palabras: reales ?? tiemposEstimados(tokens, duracion), alineacion: reales ? "whisper" : "estimada" };
};

/**
 * Narra un texto. Si la voz principal falla (sin llave, sin red, error del proveedor) entra la de respaldo y se avisa
 * en `voz_usada`, para que la variante registre la voz que de verdad sonó.
 */
export const locutar = async ({ texto, voz, estilo, wav, catalogo = {}, respaldo = null, opciones = {} }) => {
  const ficha = resolverVoz(voz, catalogo);
  if (!ficha) throw new Error(`voz fuera del catálogo: ${voz}`);
  const { tokens, hablado } = normalizarLectura(texto);
  try {
    return { wav, voz_usada: voz, proveedor: ficha.proveedor, ...(await sintetizarCon(ficha, { tokens, hablado, estilo, wav, opciones })) };
  } catch (e) {
    const ficha2 = respaldo ? resolverVoz(respaldo, catalogo) : null;
    if (!ficha2 || respaldo === voz) throw e;
    const r = await sintetizarCon(ficha2, { tokens, hablado, estilo, wav, opciones: {} });
    return { wav, voz_usada: respaldo, proveedor: ficha2.proveedor, motivo_respaldo: String(e.message ?? e).slice(0, 160), ...r };
  }
};
