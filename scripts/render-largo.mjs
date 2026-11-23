#!/usr/bin/env node
/**
 * Renderiza un storyboard de NoticieroYouTube (1920x1080, 30 fps, minutos de duración) por bloques y de forma reanudable (MM-03).
 *
 *   node scripts/render-largo.mjs <storyboard.json> --salida <dir> [--medio ecn]
 *
 * Opcionales: --medios <dir> (material de los recursos; por defecto `medios/` junto al storyboard y, si el archivo no está
 * ahí, el del estudio) · --voz-doble (o RENDER_LARGO_VOZ_DOBLE=1: la voz es un silencio del largo de la frase, sin llamar a
 * ElevenLabs; solo con RENDER_LARGO_PRUEBA=1, fuera de pruebas sale con 3) · --concurrencia N (páginas de Chrome, 3 por defecto) · --candado <ruta> (o RENDER_LARGO_CANDADO).
 *
 * Qué hace, en orden:
 *   1. Control: `controlar` del contrato. Con hallazgos sale con 2 y no toca nada.
 *   2. Candado (por defecto `<carpeta de --salida>/.render-largo.lock`, vence a las 4 h) y recursos, música y voz.
 *   3. Locución por bloque con ElevenLabs (`previous_text` y `next_text` con el contexto de los vecinos). La voz de cada
 *      bloque se guarda en `<salida>/cache-voz/<huella>` y la huella es texto + voz + previous_text + next_text: un bloque
 *      que no cambió no se vuelve a locutar. Con los tiempos medidos se re-tiempan palabras, planos y duración del bloque.
 *   4. Un render por bloque (cuadros de Chrome → NVENC), cada uno con su huella en `<salida>/estado.json`. Si el render
 *      se corta, correr de nuevo con la misma --salida sigue desde el primer bloque sin terminar.
 *   5. `ffmpeg concat` de los bloques, y el audio de todo el video: voz, cama en loop con empalme entre camas distintas,
 *      cortinas, efectos de la auditoría, ducking con sidechaincompress y `master.sh` a −14 LUFS.
 *   6. Sonda 1920x1080, still, hoja de contactos, una tira por bloque e `informe.json`.
 *
 * Deja en <salida>: video.mp4, still.jpg, hoja.jpg, tiras/<bloque>.jpg, informe.json, storyboard.json (con los tiempos
 * medidos), estado.json y cache-voz/. Los intermedios van a <salida>/.trabajo y se borran al terminar bien.
 * La última línea de stdout es el resultado en JSON; el avance va a stderr.
 *
 * Salidas: 0 listo · 2 storyboard inválido · 3 falló la voz o un recurso · 4 falló el render o el control de calidad ·
 * 75 hay otro render en curso.
 *
 * El candado guarda host, pid, hora y un token; el render lo refresca cada minuto (latido). Sin latido por más de 5 min, o con más
 * de 4 h desde que se tomó, es huérfano y otro render lo retoma. La llave ELEVENLABS_API_KEY se saca del entorno al arrancar y solo
 * la ve la locución.
 *
 * Solo para las pruebas (test-render-largo.mjs): RENDER_LARGO_PRUEBA=1 (admite la voz doble), RENDER_LARGO_LATIDO_MS, RENDER_LARGO_CUADROS_DOBLE=1 pinta cada bloque con ffmpeg en vez de Chrome;
 * RENDER_LARGO_FALLAR_EN=<bloque> corta el render justo antes de ese bloque.
 *
 * El audio se arma solo con ffmpeg (sin numpy ni soundfile): `cama.py` no corre en el contenedor de render.
 */
import { spawn, spawnSync } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import { closeSync, cpSync, existsSync, mkdirSync, openSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { controlar, resolver, validar, zStoryboard } from "../studio/src/compositions/noticiero/esquema.ts";
import { LEAD_VOZ, retemparStoryboard } from "./lib/retiempo.mjs";
import { locutar, normalizarLectura, resolverVoz } from "./voz/proveedor.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const studio = join(root, "studio");
const COMP = "NoticieroYouTube-horizontal";
const FPS = 30;
const LOCK_MAX_MS = 4 * 60 * 60 * 1000; // tope duro: un candado tomado hace más que esto es de un render que murió colgado
const LOCK_ORFANO_MS = 5 * 60 * 1000; // sin latido en 5 min, el dueño ya no está
const LATIDO_MS = Number(process.env.RENDER_LARGO_LATIDO_MS ?? 60 * 1000);
const TOPE_ETAPA_MS = 30 * 60 * 1000; // ninguna llamada a ffmpeg, ffprobe o bash se queda colgada más que esto
const RENDER_VERSION = 2; // súbela si cambia algo del render que no está en el código de la composición
const CONTEXTO_VOZ = 250; // caracteres de los bloques vecinos que van como previous_text y next_text
const ESTILO_VOZ = "sobrio";
const TARIFA_POR_DEFECTO = 0.0003; // US$ 0,30 por 1000 caracteres
// Audio (youtube/estilo-ecn.yaml, sección audio).
const VOZ_LUFS = -15; // la voz de cada bloque antes del master
const CORTINA_DB_BAJO_VOZ = 6;
const EMPALME_S = 1.5; // crossfade entre dos camas distintas
// Efectos por minuto. La hoja de estilo medida pedía 3; Alexander pidió más efectos (2026-11-23): sutiles, uno por gesto
// (cifra, zócalo, transición, gráfico, cortina, cierre). Si en un minuto hay más, quedan los de más peso.
const SFX_MAX_POR_MIN = 12;
// Ducking de los efectos contra la voz: más suave que el de la cama, para que el golpe se oiga pero no tape una palabra.
const SFX_DUCK = "sidechaincompress=threshold=0.04:ratio=3:attack=5:release=180";
const PRIORIDAD_SFX = ["hit", "riser", "whoosh.long", "bell", "whoosh.short", "glitch", "snap", "land", "pop", "click", "tick"];

class Fallo extends Error {
  constructor(codigo, etapa, detalle) {
    super(`${etapa}: ${typeof detalle === "string" ? detalle : JSON.stringify(detalle)}`);
    this.codigo = codigo;
    this.etapa = etapa;
    this.detalle = detalle;
  }
}

const args = process.argv.slice(2);
const CON_VALOR = new Set(["salida", "medio", "medios", "concurrencia", "candado"]);
// Un valor que empieza con `--` es otra flag, no un valor: `opcion` lo ignora y `validarEntrada` lo rechaza con 2.
const opcion = (n) => {
  const i = args.indexOf(`--${n}`);
  const v = i >= 0 ? args[i + 1] : undefined;
  return v === undefined || v.startsWith("--") ? undefined : v;
};
const entrada = args.find((a, i) => !a.startsWith("--") && !(args[i - 1]?.startsWith("--") && CON_VALOR.has(args[i - 1].slice(2))));
const vozDoble = args.includes("--voz-doble") || process.env.RENDER_LARGO_VOZ_DOBLE === "1";
const cuadrosDoble = process.env.RENDER_LARGO_CUADROS_DOBLE === "1";
const concurrencia = Number(opcion("concurrencia") ?? 3);
// La llave sale del entorno ahora mismo: ningún hijo (Chrome, ffmpeg, lint) la hereda. Solo `locutar` la recibe.
const CLAVE_ELEVENLABS = process.env.ELEVENLABS_API_KEY;
delete process.env.ELEVENLABS_API_KEY;

const log = (...m) => console.error(`[render-largo ${new Date().toISOString().slice(11, 19)}]`, ...m);
const leerJson = (ruta) => JSON.parse(readFileSync(ruta, "utf8"));
const redondea = (n, d = 3) => +n.toFixed(d);

const canon = (v) => (Array.isArray(v) ? `[${v.map(canon).join(",")}]` : v && typeof v === "object" ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canon(v[k])}`).join(",")}}` : JSON.stringify(v ?? null));
const huella = (v) => createHash("sha256").update(canon(v)).digest("hex");

const correr = (etapa, cmd, cmdArgs, { codigo = 4, env = {} } = {}) => {
  const r = spawnSync(cmd, cmdArgs, { cwd: root, encoding: "utf8", maxBuffer: 256 * 1024 * 1024, env: { ...process.env, ...env }, timeout: TOPE_ETAPA_MS, killSignal: "SIGKILL" });
  if (r.status !== 0) throw new Fallo(codigo, etapa, `${r.error?.message ?? ""}${r.stdout ?? ""}${r.stderr ?? ""}`.slice(-4000));
  return r;
};

// Latido del candado: cada `ms` toca el archivo si sigue siendo suyo (mismo token) y se apaga cuando el render muere.
const CODIGO_LATIDO = `
const fs = require("node:fs");
const [ruta, padre, token, ms] = process.argv.slice(1);
setInterval(() => {
  try { process.kill(Number(padre), 0); } catch { process.exit(0); }
  try {
    if (JSON.parse(fs.readFileSync(ruta, "utf8")).token !== token) process.exit(0);
    const ahora = new Date();
    fs.utimesSync(ruta, ahora, ahora);
  } catch { process.exit(0); }
}, Number(ms));
`;

// ── Candado ─────────────────────────────────────────────────────────────────────────────────────────────────────────
const pidVivo = (pid) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return e.code === "EPERM";
  }
};

/** El candado guarda host, pid, hora y un token propio; el dueño refresca su mtime (latido). */
const leerCandado = (ruta) => {
  let txt;
  try {
    txt = readFileSync(ruta, "utf8");
  } catch (e) {
    if (e.code === "ENOENT") return null;
    throw e;
  }
  try {
    const j = JSON.parse(txt);
    if (j && typeof j === "object") return { txt, ...j };
  } catch {
    /* formato viejo (solo el pid) o archivo a medio escribir */
  }
  const pid = Number(txt);
  return { txt, pid: Number.isFinite(pid) && pid > 0 ? pid : null, host: null, t: null };
};

/**
 * Huérfano: pasó el tope de 4 h desde que se tomó, lleva más de 5 min sin latido, o es de este mismo host y su pid ya no existe.
 * `kill(pid, 0)` no sirve entre contenedores: de otro host solo cuenta el latido.
 */
const esHuerfano = (info, mtimeMs) => {
  const ahora = Date.now();
  if (ahora - (info.t ?? mtimeMs) > LOCK_MAX_MS) return true;
  if (ahora - mtimeMs > LOCK_ORFANO_MS) return true;
  return info.host === os.hostname() && !!info.pid && !pidVivo(info.pid);
};

const tomarCandado = (ruta) => {
  const mio = { host: os.hostname(), pid: process.pid, t: Date.now(), token: randomUUID() };
  for (let i = 0; i < 6; i++) {
    try {
      const fd = openSync(ruta, "wx");
      writeFileSync(fd, JSON.stringify(mio));
      closeSync(fd);
      return mio;
    } catch (e) {
      if (e.code !== "EEXIST") throw e;
    }
    const info = leerCandado(ruta);
    if (!info) continue; // lo soltaron entre el intento y la lectura
    let st;
    try {
      st = statSync(ruta);
    } catch (e) {
      if (e.code === "ENOENT") continue;
      throw e;
    }
    if (!esHuerfano(info, st.mtimeMs)) throw new Fallo(75, "candado", `render en curso (${info.host ?? "?"}, pid ${info.pid ?? "?"})`);
    // Robar un candado viejo: se aparta con un rename atómico y se comprueba que era el mismo que se juzgó huérfano.
    const apartado = `${ruta}.robado.${process.pid}`;
    try {
      renameSync(ruta, apartado);
    } catch (e) {
      if (e.code === "ENOENT") continue;
      throw e;
    }
    const leido = readFileSync(apartado, "utf8");
    if (leido === info.txt) {
      rmSync(apartado, { force: true });
      continue;
    }
    try {
      if (existsSync(ruta)) rmSync(apartado, { force: true });
      else renameSync(apartado, ruta);
    } catch {
      /* si no se puede devolver, el otro render ya lo repuso */
    }
    throw new Fallo(75, "candado", "otro render tomó el candado mientras se revisaba");
  }
  throw new Fallo(75, "candado", "no se pudo tomar el candado");
};

/** Solo suelta el candado si sigue siendo el suyo. */
const soltarCandado = (ruta, mio) => {
  try {
    const info = leerCandado(ruta);
    if (info?.token === mio.token) rmSync(ruta, { force: true });
  } catch {
    /* nada que soltar */
  }
};

// ── Control, recursos y música ──────────────────────────────────────────────────────────────────────────────────────
const validarEntrada = () => {
  for (const f of CON_VALOR) {
    const i = args.indexOf(`--${f}`);
    if (i >= 0 && (args[i + 1] === undefined || args[i + 1].startsWith("--"))) throw new Fallo(2, "argumentos", `--${f} necesita un valor y llegó ${args[i + 1] ?? "nada"}`);
  }
  if (!Number.isInteger(concurrencia) || concurrencia < 1 || concurrencia > 16) throw new Fallo(2, "argumentos", `--concurrencia tiene que ser un entero de 1 a 16 (llegó ${opcion("concurrencia")})`);
  if (!entrada) throw new Fallo(2, "entrada", "falta la ruta del storyboard");
  if (!opcion("salida")) throw new Fallo(2, "salida", "falta --salida <carpeta>");
  let crudo;
  try {
    crudo = leerJson(entrada);
  } catch (e) {
    throw new Fallo(2, "entrada", `no se pudo leer ${entrada}: ${e.message}`);
  }
  const hallazgos = controlar(crudo);
  if (hallazgos.length) throw new Fallo(2, "control", hallazgos);
  const sb = zStoryboard.parse(crudo);
  if (opcion("medio") && opcion("medio") !== sb.medio) throw new Fallo(2, "medio", `--medio ${opcion("medio")} no es el del storyboard (${sb.medio})`);
  const rutaMarca = join(studio, "src/marca/medios", `${sb.medio}.json`);
  if (!existsSync(rutaMarca)) throw new Fallo(2, "marca", `medio desconocido: ${sb.medio}`);
  return { sb, marca: leerJson(rutaMarca) };
};

/** Cada recurso sale del material del ejecutor (`--medios` o `medios/` junto al storyboard) o, si no está, del estudio. */
const resolverRecursos = (sb) => {
  const dirEjecutor = opcion("medios") ? resolve(opcion("medios")) : join(dirname(resolve(entrada)), "medios");
  const encontrar = (archivo) => {
    const propio = join(dirEjecutor, archivo);
    if (existsSync(propio)) return { origen: propio, copiar: true };
    const delEstudio = join(studio, "public/medios", archivo);
    if (existsSync(delEstudio)) return { origen: delEstudio, copiar: false };
    return null;
  };
  const recursos = new Map();
  for (const r of sb.recursos) {
    const f = encontrar(r.archivo);
    if (!f) throw new Fallo(3, "recursos", `falta el archivo del recurso «${r.id}»: ${r.archivo}`);
    const st = statSync(f.origen);
    recursos.set(r.id, { ...f, sello: `${st.size}:${Math.round(st.mtimeMs)}` });
  }
  const pregrabadas = new Map();
  for (const b of sb.bloques) {
    if (b.locucion.proveedor !== "pregrabada") continue;
    const f = encontrar(b.locucion.wav);
    if (!f) throw new Fallo(3, "voz", `falta la locución pregrabada del bloque «${b.id}»: ${b.locucion.wav}`);
    pregrabadas.set(b.id, f.origen);
  }
  return { recursos, pregrabadas };
};

/**
 * Encuadre de una foto en `auto`. `contener` (se ve entera, como tarjeta) si es un logo o una imagen de fondo plano (el
 * borde, reducido a 32x18, es de un solo color) o si es vertical o casi cuadrada (al llenar el cuadro se cortaría la
 * cabeza o el texto); si no, `cubrir`. Si no se puede leer la imagen, `cubrir`.
 */
const encuadreAuto = (ruta) => {
  const sonda = spawnSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", ruta], { encoding: "utf8", timeout: 60 * 1000, killSignal: "SIGKILL" });
  const [w, h] = (sonda.stdout ?? "").trim().split(",").map(Number);
  if (sonda.status !== 0 || !(w > 0 && h > 0)) return "cubrir";
  if (w / h < 1.3) return "contener";
  const W = 32;
  const H = 18;
  const r = spawnSync("ffmpeg", ["-loglevel", "error", "-i", ruta, "-frames:v", "1", "-vf", `scale=${W}:${H}:flags=area,format=rgb24`, "-f", "rawvideo", "-"], { maxBuffer: 1 << 20, timeout: 60 * 1000, killSignal: "SIGKILL" });
  if (r.status !== 0 || r.stdout.length < W * H * 3) return "cubrir";
  const px = (x, y) => [0, 1, 2].map((c) => r.stdout[(y * W + x) * 3 + c]);
  const borde = [];
  for (let x = 0; x < W; x++) borde.push(px(x, 0), px(x, H - 1));
  for (let y = 1; y < H - 1; y++) borde.push(px(0, y), px(W - 1, y));
  const media = [0, 1, 2].map((c) => borde.reduce((n, p) => n + p[c], 0) / borde.length);
  const desvio = Math.sqrt(borde.reduce((n, p) => n + [0, 1, 2].reduce((m, c) => m + (p[c] - media[c]) ** 2, 0) / 3, 0) / borde.length);
  return desvio < 6 ? "contener" : "cubrir";
};

const bancoMusica = () => {
  const m = leerJson(join(root, "scripts/musica/musica.json"));
  return new Map(m.entradas.map((e) => [e.id, e]));
};

const resolverMusica = (sb) => {
  const banco = bancoMusica();
  const usar = (id, tipo, bloque) => {
    const e = banco.get(id);
    if (!e) throw new Fallo(3, "musica", `el bloque «${bloque}» pide ${tipo} «${id}», que no está en el banco`);
    if (e.tipo !== tipo) throw new Fallo(3, "musica", `«${id}» es ${e.tipo} y el bloque «${bloque}» la pide como ${tipo}`);
    if (!["MIT", "CC0"].includes(e.licencia_codigo) || !["MIT", "CC0"].includes(e.licencia_pesos)) throw new Fallo(3, "musica", `licencia no admitida en «${id}»: ${e.licencia_codigo}/${e.licencia_pesos}`);
    const archivo = join(studio, "public/sfx-db/musica", e.archivo);
    if (!existsSync(archivo)) throw new Fallo(3, "musica", `falta el archivo de «${id}»: ${archivo}`);
    return { ...e, ruta: archivo };
  };
  const usadas = new Map();
  for (const b of sb.bloques) {
    if (b.musica) usadas.set(b.musica.id, usar(b.musica.id, "cama", b.id));
    if (b.cortina) usadas.set(b.cortina, usar(b.cortina, "cortina", b.id));
  }
  return usadas;
};

// ── Voz ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
const textoDe = (b) => b.palabras.map((p) => p.texto).join(" ");

/** El meta de una entrada de la caché, o null (cache miss) si falta, no se lee o no cuadra con las palabras del bloque. */
const metaVozValido = (wav, meta, nPalabras) => {
  try {
    if (!existsSync(wav) || statSync(wav).size < 100) return null;
    const m = leerJson(meta);
    const ok = Array.isArray(m.palabras) && m.palabras.length === nPalabras && m.palabras.every((p) => Number.isFinite(p?.start) && Number.isFinite(p?.end)) && Number.isFinite(m.caracteres) && typeof m.proveedor === "string";
    return ok ? m : null;
  } catch {
    return null;
  }
};

/** Locución de cada bloque, con caché por huella. Devuelve por bloque: wav, palabras medidas y desde dónde salió. */
const narrar = async (sb, marca, pregrabadas, cacheVoz) => {
  mkdirSync(cacheVoz, { recursive: true });
  const catalogo = vozDoble ? Object.fromEntries(Object.entries(marca.voces).map(([k, f]) => [k, { ...f, proveedor: "doble" }])) : marca.voces;
  const hablados = sb.bloques.map((b) => normalizarLectura(textoDe(b)).hablado);
  const proveedorEfectivo = vozDoble ? "doble" : "elevenlabs";
  const salida = new Map();
  let sintetizados = 0;
  let desdeCache = 0;
  let caracteresReales = 0;
  for (const [i, b] of sb.bloques.entries()) {
    if (b.locucion.proveedor === "pregrabada") {
      salida.set(b.id, { wav: pregrabadas.get(b.id), medida: null, caracteres: 0, cache: false, proveedor: "pregrabada" });
      continue;
    }
    if (!resolverVoz(b.locucion.voz, catalogo)) throw new Fallo(2, "voz", `voz fuera del catálogo del medio: ${b.locucion.voz}`);
    const texto = textoDe(b);
    const ficha = resolverVoz(b.locucion.voz, catalogo);
    const { tokens } = normalizarLectura(texto);
    if (tokens.length !== b.palabras.length) throw new Fallo(2, "palabras", `el bloque «${b.id}» tiene palabras con espacios: no se puede tiempar la voz`);
    const previous_text = i > 0 ? hablados[i - 1].slice(-CONTEXTO_VOZ) : "";
    const next_text = i < sb.bloques.length - 1 ? hablados[i + 1].slice(0, CONTEXTO_VOZ) : "";
    const h = huella({ texto: hablados[i], voz: b.locucion.voz, voz_id: ficha.id, estilo: ESTILO_VOZ, previous_text, next_text, proveedor: proveedorEfectivo, modelo: process.env.ELEVENLABS_MODELO ?? "eleven_multilingual_v2" });
    const wav = join(cacheVoz, `${h}.wav`);
    const meta = join(cacheVoz, `${h}.json`);
    const m = metaVozValido(wav, meta, tokens.length);
    if (m) {
      salida.set(b.id, { wav, medida: m.palabras, caracteres: m.caracteres, cache: true, proveedor: m.proveedor, huella: h });
      desdeCache++;
      continue;
    }
    log(`voz: locutando «${b.id}» (${hablados[i].length} caracteres, ${proveedorEfectivo})`);
    const tmpWav = join(cacheVoz, `${h}.parcial.wav`);
    let r;
    try {
      r = await locutar({ texto, voz: b.locucion.voz, estilo: ESTILO_VOZ, wav: tmpWav, catalogo, respaldo: null, opciones: { previous_text, next_text, clave: CLAVE_ELEVENLABS } });
    } catch (e) {
      rmSync(tmpWav, { force: true });
      throw new Fallo(3, "voz", `bloque «${b.id}»: ${String(e.message ?? e).slice(0, 300)}`);
    }
    renameSync(tmpWav, wav);
    const palabras = r.palabras.map((p) => ({ word: p.word, start: p.start, end: p.end }));
    // El meta es lo que da por buena la entrada de la caché: se escribe completo (tmp + rename) y después del wav.
    writeFileSync(`${meta}.tmp`, JSON.stringify({ huella: h, bloque: b.id, caracteres: hablados[i].length, duracion: r.duracion, alineacion: r.alineacion, proveedor: r.proveedor, palabras }));
    renameSync(`${meta}.tmp`, meta);
    salida.set(b.id, { wav, medida: palabras, caracteres: hablados[i].length, cache: false, proveedor: r.proveedor, huella: h });
    sintetizados++;
    if (r.proveedor === "elevenlabs") caracteresReales += hablados[i].length;
  }
  return { porBloque: salida, resumen: { proveedor: proveedorEfectivo, sintetizados, desde_cache: desdeCache, caracteres_facturados: caracteresReales } };
};

// ── Cuadros y codificación ──────────────────────────────────────────────────────────────────────────────────────────
const nvencDisponible = () => {
  if (process.env.RENDER_LARGO_CODIFICADOR) return process.env.RENDER_LARGO_CODIFICADOR === "h264_nvenc";
  return spawnSync("ffmpeg", ["-loglevel", "error", "-f", "lavfi", "-i", "color=s=256x256:d=0.2", "-c:v", "h264_nvenc", "-f", "null", "-"], { timeout: 60 * 1000, killSignal: "SIGKILL" }).status === 0;
};

/** Mismos parámetros que render-brief. Sin cuadros B: así los bloques se pegan con `-c copy` sin saltos de tiempo. */
const argsCodificador = (codificador) =>
  codificador === "h264_nvenc"
    ? ["-c:v", "h264_nvenc", "-preset", "p5", "-tune", "hq", "-rc", "vbr", "-cq", "19", "-b:v", "12M", "-maxrate", "18M", "-bufsize", "24M", "-profile:v", "high", "-bf", "0", "-g", "60"]
    : ["-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-profile:v", "high", "-bf", "0", "-g", "60"];
const COLOR_TV = ["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"];

// ── Auditoría de movimiento (el subconjunto de motion-audit que se mide por bloque) ─────────────────────────────────
const auditarBloque = (id, eventos) => {
  const hallazgos = [];
  const motion = eventos.filter((e) => e.kind !== "sfx" && e.kind !== "blur");
  const grupos = new Map();
  for (const e of motion.filter((x) => x.kind === "arrive")) {
    const k = `${e.start}|${e.duration}|${e.curve}`;
    grupos.set(k, (grupos.get(k) ?? 0) + 1);
  }
  for (const [k, n] of grupos) if (n >= 3) hallazgos.push(`${id}: AI-02 ${n} entradas arrancan juntas en el cuadro ${k.split("|")[0]} con la misma duración`);
  if (!eventos.some((e) => e.kind === "blur")) {
    const rapidos = motion.filter((e) => e.dist && e.duration && (e.dist / e.duration) * 1.8 > 30);
    if (rapidos.length) hallazgos.push(`${id}: B-01 ${rapidos.length} movimiento(s) superan 30 px por cuadro sin motion blur`);
  }
  const sonidos = eventos.filter((e) => e.kind === "sfx").sort((a, b) => a.start - b.start);
  const n = (r) => sonidos.filter((s) => s.role === r).length;
  if (n("riser") > 1) hallazgos.push(`${id}: S-01 ${n("riser")} risers`);
  if (n("whoosh.long") > 2) hallazgos.push(`${id}: S-02 ${n("whoosh.long")} whoosh largos`);
  for (const s of sonidos) {
    if (sonidos.filter((x) => x.start >= s.start && x.start < s.start + 10 * FPS).length > 10) {
      hallazgos.push(`${id}: S-03 más de 10 sonidos en 10 s desde el cuadro ${s.start}`);
      break;
    }
  }
  return hallazgos;
};

// ── Audio ───────────────────────────────────────────────────────────────────────────────────────────────────────────
const cues = (eventosPorBloque) => {
  const paleta = leerJson(join(studio, "src/marca/sonido.json"));
  const db = new Map(leerJson(join(studio, "public/sfx-db/index.json")).sounds.map((s) => [s.id, s]));
  const todos = [];
  for (const eventos of eventosPorBloque) {
    for (const e of eventos.filter((x) => x.kind === "sfx")) {
      const id = e.sound || paleta.roles[e.role];
      if (!id || !db.has(id)) continue;
      todos.push({ role: e.role, id, t: e.start / FPS, s: db.get(id), nivel: (paleta.niveles_db[e.role] ?? -12) + (e.gain ?? 0) });
    }
  }
  // sfx_por_min: como mucho 3 por minuto, los de más peso primero.
  const porMinuto = new Map();
  for (const c of todos) porMinuto.set(Math.floor(c.t / 60), [...(porMinuto.get(Math.floor(c.t / 60)) ?? []), c]);
  const peso = (r) => (PRIORIDAD_SFX.includes(r) ? PRIORIDAD_SFX.indexOf(r) : 99);
  return [...porMinuto.values()].flatMap((l) => l.sort((a, b) => peso(a.role) - peso(b.role) || a.t - b.t).slice(0, SFX_MAX_POR_MIN)).sort((a, b) => a.t - b.t);
};

/**
 * Voz de cada bloque (loudnorm), cama en loop (empalme entre camas distintas), cortinas y efectos. La cama y las cortinas
 * se agachan con sidechaincompress cuando habla la voz; la cama va `db_bajo_voz` dB bajo la voz. Todo en un solo grafo de ffmpeg.
 */
const construirAudio = ({ tl, musica, eventos, tmp, destino }) => {
  const T = tl.total_f / FPS;
  const entradas = [];
  const nodos = [];
  const entrada = (ruta, pre = []) => entradas.push([...pre, "-i", ruta]) - 1;
  const ms = (s) => Math.round(s * 1000);

  const voces = [];
  for (const r of tl.bloques) {
    if (!r.voz) continue;
    const i = entrada(r.voz.wav);
    nodos.push(`[${i}:a]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=${VOZ_LUFS}:TP=-3:LRA=7,aresample=48000,adelay=${ms(r.t0 + r.voz.desfase)}:all=1[v${voces.length}]`);
    voces.push(`[v${voces.length}]`);
  }
  nodos.push(`${voces.join("")}amix=inputs=${voces.length}:normalize=0:duration=longest[voz0]`);

  // Camas: los bloques seguidos con la misma cama son una sola pasada en loop; entre camas distintas hay un empalme.
  const pasadas = [];
  for (const r of tl.bloques) {
    const m = r.bloque.musica;
    if (!m) continue;
    const ultima = pasadas[pasadas.length - 1];
    if (ultima && ultima.id === m.id && ultima.db === m.db_bajo_voz && Math.abs(ultima.fin - r.t0) < 1e-6) ultima.fin = r.t0 + r.dur_s;
    else pasadas.push({ id: m.id, db: m.db_bajo_voz, ini: r.t0, fin: r.t0 + r.dur_s });
  }
  const camas = new Map();
  const decodificada = (id) => {
    if (!camas.has(id)) {
      const wav = join(tmp, `cama-${id}.wav`);
      correr("cama", "ffmpeg", ["-loglevel", "error", "-y", "-i", musica.get(id).ruta, "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", wav]);
      camas.set(id, wav);
    }
    return camas.get(id);
  };
  const bus = [];
  pasadas.forEach((p, k) => {
    const previa = k > 0 && Math.abs(pasadas[k - 1].fin - p.ini) < 1e-6;
    const siguiente = k < pasadas.length - 1 && Math.abs(pasadas[k + 1].ini - p.fin) < 1e-6;
    const ini = Math.max(0, p.ini - (previa ? EMPALME_S / 2 : 0));
    const fin = Math.min(T, p.fin + (siguiente ? EMPALME_S / 2 : 0));
    const dur = fin - ini;
    const entra = previa ? EMPALME_S : 0.6;
    const sale = siguiente ? EMPALME_S : Math.min(2.5, dur);
    const ganancia = VOZ_LUFS - p.db - musica.get(p.id).medicion.lufs;
    const i = entrada(decodificada(p.id), ["-stream_loop", "-1"]);
    nodos.push(`[${i}:a]atrim=0:${dur.toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:st=0:d=${entra},afade=t=out:st=${(dur - sale).toFixed(3)}:d=${sale.toFixed(3)},volume=${ganancia.toFixed(2)}dB,adelay=${ms(ini)}:all=1[m${bus.length}]`);
    bus.push(`[m${bus.length}]`);
  });
  for (const r of tl.bloques) {
    if (!r.bloque.cortina) continue;
    const c = musica.get(r.bloque.cortina);
    const dur = Math.min(c.medicion.duracion_s, r.dur_s);
    const i = entrada(c.ruta);
    const ganancia = VOZ_LUFS - CORTINA_DB_BAJO_VOZ - c.medicion.lufs;
    nodos.push(`[${i}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:${dur.toFixed(3)},asetpts=PTS-STARTPTS,afade=t=out:st=${Math.max(0, dur - 0.6).toFixed(3)}:d=0.6,volume=${ganancia.toFixed(2)}dB,adelay=${ms(r.t0 + r.dur_s - dur)}:all=1[m${bus.length}]`);
    bus.push(`[m${bus.length}]`);
  }

  const efectos = cues(eventos);
  // La voz se reparte: una va a la mezcla y las otras manejan el ducking de la cama y el de los efectos.
  const ramas = ["[voz]", ...(bus.length ? ["[vozsc]"] : []), ...(efectos.length ? ["[vozsfx]"] : [])];
  nodos.push(ramas.length > 1 ? `[voz0]asplit=${ramas.length}${ramas.join("")}` : "[voz0]anull[voz]");
  const finales = ["[voz]"];
  if (bus.length) {
    nodos.push(`${bus.join("")}amix=inputs=${bus.length}:normalize=0:duration=longest[mus]`);
    nodos.push("[mus][vozsc]sidechaincompress=threshold=0.02:ratio=10:attack=15:release=320[fondo]");
    finales.push("[fondo]");
  }

  const sfx = [];
  for (const c of efectos) {
    const i = entrada(join(studio, "public", c.s.file));
    const pico = c.s.peak_s ?? 0;
    const inicio = c.t - pico;
    const gan = (c.nivel - (c.s.peak_dbfs ?? 0)).toFixed(2);
    nodos.push(`[${i}:a]aresample=48000,aformat=channel_layouts=stereo,${inicio < 0 ? `atrim=start=${(-inicio).toFixed(4)},asetpts=PTS-STARTPTS,` : ""}volume=${gan}dB,adelay=${ms(Math.max(0, inicio))}:all=1[s${sfx.length}]`);
    sfx.push(`[s${sfx.length}]`);
  }
  if (sfx.length) {
    nodos.push(`${sfx.join("")}amix=inputs=${sfx.length}:normalize=0:duration=longest[sfx0]`);
    nodos.push(`[sfx0][vozsfx]${SFX_DUCK}[sfx]`);
    finales.push("[sfx]");
  }
  nodos.push(`${finales.join("")}amix=inputs=${finales.length}:normalize=0:duration=longest,apad=whole_dur=${T.toFixed(3)},atrim=0:${T.toFixed(3)},asetpts=PTS-STARTPTS[mezcla]`);

  const guion = join(tmp, "audio.filtro");
  writeFileSync(guion, nodos.join(";\n"));
  const mezcla = join(tmp, "mezcla.wav");
  correr("mezcla", "ffmpeg", ["-loglevel", "error", "-y", ...entradas.flat(), "-filter_complex_script", guion, "-map", "[mezcla]", "-t", T.toFixed(3), "-ar", "48000", "-c:a", "pcm_s24le", mezcla]);

  // master.sh sube la mezcla a −14 LUFS y, si le toca subir mucho, los golpes se pasan de pico: la mezcla llega ya en −14 y limitada.
  const medicion = spawnSync("ffmpeg", ["-hide_banner", "-i", mezcla, "-af", "ebur128", "-f", "null", "-"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, timeout: TOPE_ETAPA_MS, killSignal: "SIGKILL" }).stderr;
  const integrado = Number(medicion.slice(medicion.lastIndexOf("Summary:")).match(/I:\s+(-?[\d.]+) LUFS/)?.[1]);
  if (!Number.isFinite(integrado)) throw new Fallo(4, "limitador", "no se pudo medir la mezcla (¿todo en silencio?)");
  correr("limitador", "ffmpeg", ["-loglevel", "error", "-y", "-i", mezcla, "-af", `volume=${(-14 - integrado).toFixed(2)}dB,alimiter=limit=0.56:level=false:attack=3:release=60`, "-ar", "48000", "-c:a", "pcm_s24le", destino]);
  // Cada efecto con su origen y su licencia (vienen de public/sfx-db/index.json): quedan en el informe del render.
  const usados = new Map();
  for (const c of efectos) usados.set(c.id, { id: c.id, rol: c.role, veces: (usados.get(c.id)?.veces ?? 0) + 1, licencia: c.s.license, origen: c.s.source });
  return { sonidos: efectos.length, efectos: [...usados.values()], camas: pasadas.length, cortinas: tl.bloques.filter((r) => r.bloque.cortina).length };
};

// ── Principal ───────────────────────────────────────────────────────────────────────────────────────────────────────
const principal = async () => {
  const { sb: sbEntrada, marca } = validarEntrada();
  if (vozDoble && process.env.RENDER_LARGO_PRUEBA !== "1") throw new Fallo(3, "voz", "la voz doble solo se admite en pruebas (RENDER_LARGO_PRUEBA=1): un video de verdad lleva la voz del medio");
  const salida = resolve(opcion("salida"));
  mkdirSync(salida, { recursive: true });
  const candado = resolve(opcion("candado") ?? process.env.RENDER_LARGO_CANDADO ?? join(dirname(salida), ".render-largo.lock"));
  mkdirSync(dirname(candado), { recursive: true });
  const mioCandado = tomarCandado(candado);
  // El dueño refresca el mtime del candado: sin latido por más de 5 min, otro render lo da por huérfano.
  // Lo hace un proceso aparte: el render se queda minutos en llamadas síncronas (ffmpeg) y un setInterval propio no correría.
  const latido = spawn(process.execPath, ["-e", CODIGO_LATIDO, candado, String(process.pid), mioCandado.token, String(LATIDO_MS)], { stdio: "ignore" });
  latido.unref();
  const alSenal = (senal, salidaCodigo) => process.once(senal, () => {
    latido.kill();
    soltarCandado(candado, mioCandado);
    process.exit(salidaCodigo);
  });
  alSenal("SIGTERM", 143);
  alSenal("SIGINT", 130);
  try {
  try {
    os.setPriority(0, 15);
  } catch {
    /* si no se puede bajar la prioridad, se sigue */
  }
  const trabajo = join(salida, ".trabajo");
  const tmp = join(trabajo, "tmp");
  const dirBloques = join(trabajo, "bloques");
  mkdirSync(tmp, { recursive: true });
  mkdirSync(dirBloques, { recursive: true });
  // Todo temporal (webpack, Chrome, mktemp de master.sh) al disco de datos: / está casi lleno.
  Object.assign(process.env, { TMPDIR: tmp, TMP: tmp, TEMP: tmp, XDG_CACHE_HOME: join(tmp, "cache"), XDG_CONFIG_HOME: join(tmp, "config") });

    const rutas = { video: join(salida, "video.mp4"), still: join(salida, "still.jpg"), hoja: join(salida, "hoja.jpg"), tiras: join(salida, "tiras"), informe_json: join(salida, "informe.json") };
    const tarifaCruda = process.env.ELEVENLABS_USD_POR_CARACTER;
    const tarifa = tarifaCruda === undefined ? TARIFA_POR_DEFECTO : tarifaCruda.trim() === "" ? NaN : Number(tarifaCruda);
    if (!Number.isFinite(tarifa) || tarifa < 0) throw new Fallo(4, "costo", `ELEVENLABS_USD_POR_CARACTER tiene que ser un número de dólares por carácter, no «${tarifaCruda}»`);
    const rutaEstado = join(salida, "estado.json");
    let estado = null;
    try {
      estado = leerJson(rutaEstado);
    } catch {
      estado = null; // sin estado o corrupto: render nuevo (la voz de cache-voz se aprovecha igual)
    }
    const estadoSano = estado && typeof estado === "object" && estado.bloques && typeof estado.bloques === "object" && !Array.isArray(estado.bloques) && estado.tiempos_s && typeof estado.tiempos_s === "object";
    if (!estadoSano) estado = null;
    const codificador = nvencDisponible() ? "h264_nvenc" : "libx264";
    const codigo = createHash("sha256")
      .update(readdirSync(join(studio, "src/compositions/noticiero")).sort().map((f) => readFileSync(join(studio, "src/compositions/noticiero", f))).join("\n"))
      .digest("hex")
      .slice(0, 16);
    if (!estado || estado.version !== 1 || estado.id !== sbEntrada.id || estado.codificador !== codificador || estado.codigo !== codigo) {
      estado = { version: 1, id: sbEntrada.id, codificador, codigo, bloques: {}, tiempos_s: {}, terminado: false };
    }
    const eraTerminado = estado.terminado === true;
    estado.terminado = false;
    const guardar = () => {
      writeFileSync(`${rutaEstado}.tmp`, JSON.stringify(estado, null, 2));
      renameSync(`${rutaEstado}.tmp`, rutaEstado);
    };
    const medir = async (nombre, fn) => {
      const t0 = Date.now();
      try {
        return await fn();
      } finally {
        estado.tiempos_s[nombre] = redondea((estado.tiempos_s[nombre] ?? 0) + (Date.now() - t0) / 1000, 1);
      }
    };
    const { recursos, pregrabadas } = resolverRecursos(sbEntrada);
    for (const r of sbEntrada.recursos) if (r.tipo === "foto" && r.encuadre === "auto") r.encuadre = encuadreAuto(recursos.get(r.id).origen);
    const musica = resolverMusica(sbEntrada);

    // Voz: todo el video antes de renderizar, para que una falla de voz no cueste un render.
    const voz = await medir("voz", () => narrar(sbEntrada, marca, pregrabadas, join(salida, "cache-voz")));
    const sb = retemparStoryboard(sbEntrada, voz.porBloque);
    const parseado = zStoryboard.parse(sb);
    const hallazgos = validar(parseado);
    if (hallazgos.length) throw new Fallo(4, "control-con-voz", hallazgos);
    const { bloques: resueltos, total_f } = resolver(parseado);
    const tl = {
      total_f,
      bloques: resueltos.map((r) => {
        const v = voz.porBloque.get(r.bloque.id);
        return { ...r, t0: r.ini_f / FPS, dur_s: r.dur_f / FPS, voz: v ? { wav: v.wav, desfase: v.medida ? LEAD_VOZ : 0 } : null };
      }),
    };
    writeFileSync(join(salida, "storyboard.json"), JSON.stringify(parseado, null, 2));

    const huellaBloque = (r) => {
      const usados = new Set(r.bloque.planos.flatMap((p) => ("recurso" in p ? [p.recurso] : [])));
      const cierre = r.bloque.planos.some((p) => p.tipo === "rotulo" && p.estilo === "cierre");
      return huella({
        version: RENDER_VERSION,
        codigo: estado.codigo,
        codificador,
        medio: parseado.medio,
        capas: parseado.capas,
        bloque: r.bloque,
        recursos: parseado.recursos.filter((x) => cierre || usados.has(x.id)).map((x) => [x, recursos.get(x.id).sello]),
        fuentes: parseado.fuentes.filter((f) => r.bloque.planos.some((p) => p.fuente === f.id)).map((f) => ({ id: f.id, medio: f.medio, titulo: f.titulo })),
      });
    };
    const sellar = (f) => {
      const st = statSync(f);
      return `${st.size}:${Math.round(st.mtimeMs)}`;
    };
    // El sello cubre lo que entra al video sin pasar por los bloques: la voz (huella y archivo), las camas y las cortinas.
    const sello = huella({
      bloques: tl.bloques.map((r) => huellaBloque(r)),
      voz: tl.bloques.map((r) => [voz.porBloque.get(r.bloque.id)?.huella ?? null, r.voz ? sellar(r.voz.wav) : null]),
      musica: [...musica.entries()].sort().map(([id, e]) => [id, sellar(e.ruta)]),
      cortinas: tl.bloques.map((r) => r.bloque.cortina),
    });
    const caracteres = [...voz.porBloque.values()].reduce((n, v) => n + v.caracteres, 0);
    const costoTotal = redondea([...voz.porBloque.values()].filter((v) => v.proveedor === "elevenlabs").reduce((n, v) => n + v.caracteres * tarifa, 0), 4);
    const costo = redondea(voz.resumen.caracteres_facturados * tarifa, 4);
    if (!Number.isFinite(costo) || !Number.isFinite(costoTotal)) throw new Fallo(4, "costo", "el costo de la voz no es un número");

    // Un render ya terminado y sin cambios no se rehace.
    if (estado.terminado_con === sello && existsSync(join(salida, "video.mp4")) && existsSync(join(salida, "informe.json"))) {
      const previo = leerJson(join(salida, "informe.json"));
      estado.terminado = true;
      guardar();
      rmSync(trabajo, { recursive: true, force: true });
      return { ok: true, ...rutas, ...previo, costo_usd: costo, voz: { ...previo.voz, ...voz.resumen }, voz_proveedor: voz.resumen.proveedor, bloques_reutilizados: tl.bloques.map((r) => r.bloque.id), bloques_renderizados: [] };
    }
    // Un render nuevo sobre una carpeta ya terminada no hereda los tiempos del anterior.
    if (eraTerminado) estado.tiempos_s = {};

    const pendientes = tl.bloques.filter((r) => {
      const e = estado.bloques[r.bloque.id];
      return !(e?.hecho && e.huella === huellaBloque(r) && existsSync(join(dirBloques, `${r.bloque.id}.mp4`)) && existsSync(join(dirBloques, `${r.bloque.id}.eventos.json`)));
    });
    for (const r of tl.bloques) if (pendientes.includes(r)) delete estado.bloques[r.bloque.id];
    guardar();
    const renderizados = [];
    const reutilizados = tl.bloques.filter((r) => !pendientes.includes(r)).map((r) => r.bloque.id);
    if (reutilizados.length) log(`reanudando: ${reutilizados.length} bloques ya hechos (${reutilizados.join(", ")})`);

    if (pendientes.length) {
      let serveUrl = null;
      let composition = null;
      let inputProps = null;
      let renderFrames = null;
      if (!cuadrosDoble) {
        const require = createRequire(join(studio, "package.json"));
        const { bundle } = require("@remotion/bundler");
        const remotion = require("@remotion/renderer");
        renderFrames = remotion.renderFrames;
        await medir("lint", async () => {
          const r = spawnSync(process.execPath, [join(root, "scripts/lint-motion.mjs")], { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, timeout: 10 * 60 * 1000, killSignal: "SIGKILL" });
          if (r.status !== 0) throw new Fallo(4, "lint-motion", `${r.stdout}${r.stderr}`.slice(-4000));
        });
        serveUrl = await medir("bundle", () => bundle({ entryPoint: join(studio, "src/index.ts"), onProgress: () => {}, outDir: join(trabajo, "bundle") }));
        for (const [id, f] of recursos) {
          if (!f.copiar) continue;
          const destino = join(serveUrl, "public/medios", parseado.recursos.find((x) => x.id === id).archivo);
          mkdirSync(dirname(destino), { recursive: true });
          cpSync(f.origen, destino);
        }
        // La marca del medio (colores y fuentes de marca/medios/<medio>.json): sin esto el noticiero salía con la del estudio.
        inputProps = { storyboard: parseado, marcaMedio: { nombre: marca.nombre, colores: marca.colores, fuentes: marca.fuentes }, __motionAudit: true };
        const seleccionada = await remotion.selectComposition({ serveUrl, id: COMP, inputProps, logLevel: "error" });
        composition = { ...seleccionada, durationInFrames: total_f };
      }

      for (const r of pendientes) {
        const id = r.bloque.id;
        if (process.env.RENDER_LARGO_FALLAR_EN === id) throw new Fallo(4, "render", `corte simulado antes del bloque «${id}»`);
        const t0 = Date.now();
        const h = huellaBloque(r);
        const seg = join(dirBloques, `${id}.mp4`);
        const parcial = join(dirBloques, `${id}.parcial.mp4`);
        let eventos = [];
        log(`bloque ${tl.bloques.indexOf(r) + 1}/${tl.bloques.length} «${id}» (${r.dur_f} cuadros)`);
        if (cuadrosDoble) {
          correr("cuadros-doble", "ffmpeg", ["-loglevel", "error", "-y", "-f", "lavfi", "-i", `color=c=0x${h.slice(0, 6)}:s=1920x1080:r=${FPS}`, "-frames:v", String(r.dur_f), "-vf", "format=yuv420p", ...argsCodificador(codificador), ...COLOR_TV, "-an", parcial]);
        } else {
          const cuadros = join(trabajo, "cuadros", id);
          rmSync(cuadros, { recursive: true, force: true });
          mkdirSync(cuadros, { recursive: true });
          await renderFrames({
            composition,
            serveUrl,
            inputProps,
            outputDir: cuadros,
            imageFormat: "jpeg",
            jpegQuality: 92,
            concurrency: concurrencia,
            frameRange: [r.ini_f, r.ini_f + r.dur_f - 1],
            onStart: () => {},
            onFrameUpdate: () => {},
            onBrowserLog: (l) => {
              if (l.text.startsWith("MOTION_AUDIT ")) eventos.push(JSON.parse(l.text.slice(13)));
            },
            logLevel: "error",
          });
          const n = readdirSync(cuadros).filter((f) => f.endsWith(".jpeg")).length;
          if (n !== r.dur_f) throw new Fallo(4, "render", `el bloque «${id}» dio ${n} cuadros y debía dar ${r.dur_f}`);
          const malos = auditarBloque(id, eventos);
          if (malos.length) throw new Fallo(4, "motion-audit", malos);
          correr("nvenc", "ffmpeg", ["-loglevel", "error", "-y", "-framerate", String(FPS), "-pattern_type", "glob", "-i", join(cuadros, "element-*.jpeg"), "-vf", "scale=out_range=tv:out_color_matrix=bt709,format=yuv420p", ...argsCodificador(codificador), ...COLOR_TV, "-an", parcial]);
          rmSync(cuadros, { recursive: true, force: true });
        }
        renameSync(parcial, seg);
        writeFileSync(join(dirBloques, `${id}.eventos.json`), JSON.stringify(eventos));

        // Tira del bloque (6 cuadros) y el cuadro del bloque para la hoja de contactos.
        const indices = [...new Set(Array.from({ length: 6 }, (_, k) => Math.min(r.dur_f - 1, Math.round(((k + 0.5) / 6) * r.dur_f))))];
        mkdirSync(join(salida, "tiras"), { recursive: true });
        mkdirSync(join(trabajo, "hoja"), { recursive: true });
        const seleccion = indices.map((f) => `eq(n\\,${f})`).join("+");
        correr("tira", "ffmpeg", ["-loglevel", "error", "-y", "-i", seg, "-vf", `select='${seleccion}',scale=320:-1,tile=${indices.length}x1`, "-frames:v", "1", "-vsync", "0", "-q:v", "3", join(salida, "tiras", `${id}.jpg`)]);
        correr("hoja", "ffmpeg", ["-loglevel", "error", "-y", "-ss", ((r.dur_f * 0.6) / FPS).toFixed(3), "-i", seg, "-frames:v", "1", "-vf", "scale=384:-1", "-q:v", "3", join(trabajo, "hoja", `${String(tl.bloques.indexOf(r)).padStart(3, "0")}.jpg`)]);

        const seg_s = redondea((Date.now() - t0) / 1000, 1);
        estado.bloques[id] = { huella: h, hecho: true, dur_f: r.dur_f, render_s: seg_s };
        estado.tiempos_s.bloques = redondea((estado.tiempos_s.bloques ?? 0) + seg_s, 1);
        guardar();
        renderizados.push(id);
      }
    }
    // La hoja se arma con todos los bloques, también los que vienen de una corrida anterior.
    const dirHoja = join(trabajo, "hoja");
    mkdirSync(dirHoja, { recursive: true });
    for (const [k, r] of tl.bloques.entries()) {
      const f = join(dirHoja, `${String(k).padStart(3, "0")}.jpg`);
      if (!existsSync(f)) correr("hoja", "ffmpeg", ["-loglevel", "error", "-y", "-ss", ((r.dur_f * 0.6) / FPS).toFixed(3), "-i", join(dirBloques, `${r.bloque.id}.mp4`), "-frames:v", "1", "-vf", "scale=384:-1", "-q:v", "3", f]);
    }

    // Auditoría de movimiento de todo el video: efectos y comprobación de los bloques que vienen de antes.
    const eventosPorBloque = tl.bloques.map((r) => {
      const e = leerJson(join(dirBloques, `${r.bloque.id}.eventos.json`));
      return e.map((x) => ({ ...x, start: x.start }));
    });
    const malos = tl.bloques.flatMap((r, k) => auditarBloque(r.bloque.id, eventosPorBloque[k]));
    if (malos.length) throw new Fallo(4, "motion-audit", malos);

    // Unión de los bloques.
    const crudo = join(trabajo, "crudo.mp4");
    const lista = join(trabajo, "bloques.txt");
    writeFileSync(lista, tl.bloques.map((r) => `file '${join(dirBloques, `${r.bloque.id}.mp4`).replaceAll("'", "'\\''")}'`).join("\n"));
    await medir("union", async () => correr("concat", "ffmpeg", ["-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", lista, "-c", "copy", "-movflags", "+faststart", crudo]));

    const audioFinal = join(trabajo, "audio-final.wav");
    const detalleAudio = await medir("audio", async () => construirAudio({ tl, musica, eventos: eventosPorBloque, tmp, destino: audioFinal }));
    const final = join(trabajo, "video.mp4");
    const master = await medir("master", async () => correr("master", "bash", [join(root, "scripts/master.sh"), crudo, final, "--audio", audioFinal]).stdout);

    // Sonda: 1920x1080 y duración.
    const sondaCruda = JSON.parse(correr("sonda", "ffprobe", ["-v", "error", "-show_entries", "stream=codec_type,codec_name,width,height,r_frame_rate:format=duration,size", "-of", "json", final]).stdout);
    const v = sondaCruda.streams.find((s) => s.codec_type === "video");
    if (v.width !== 1920 || v.height !== 1080) throw new Fallo(4, "sonda", `salió en ${v.width}x${v.height}`);
    const duracion = Number(sondaCruda.format.duration);
    if (Math.abs(duracion - total_f / FPS) > 0.5) throw new Fallo(4, "sonda", `dura ${duracion} s y el storyboard ${total_f / FPS} s`);
    const lufs = Number(master.match(/loudness integrado:\s*(-?[\d.]+) LUFS/)?.[1]);
    if (!Number.isFinite(lufs) || Math.abs(lufs + 14) > 1) throw new Fallo(4, "master", `loudness fuera de −14 ±1: ${master.slice(-400)}`);

    // Still, hoja y entrega.
    await medir("entrega", async () => {
      correr("still", "ffmpeg", ["-loglevel", "error", "-y", "-ss", String(Math.min(3, Math.max(0, duracion - 1))), "-i", final, "-frames:v", "1", "-q:v", "2", join(salida, "still.jpg")]);
      const columnas = Math.min(6, tl.bloques.length);
      const filas = Math.ceil(tl.bloques.length / columnas);
      correr("hoja", "ffmpeg", ["-loglevel", "error", "-y", "-framerate", "1", "-i", join(dirHoja, "%03d.jpg"), "-vf", `tile=${columnas}x${filas}:padding=4:color=black`, "-frames:v", "1", "-q:v", "3", join(salida, "hoja.jpg")]);
      renameSync(final, join(salida, "video.mp4"));
    });

    const renderS = redondea(Object.entries(estado.tiempos_s).filter(([k]) => k !== "voz").reduce((n, [, s]) => n + s, 0), 1);
    const informe = {
      id: parseado.id,
      medio: parseado.medio,
      titulo: parseado.titulo,
      duracion_s: redondea(duracion, 2),
      bloques: tl.bloques.map((r) => ({
        id: r.bloque.id,
        tipo: r.bloque.tipo,
        titulo: r.bloque.titulo,
        inicio_s: redondea(r.t0, 2),
        duracion_s: redondea(r.dur_s, 2),
        caracteres_voz: voz.porBloque.get(r.bloque.id)?.caracteres ?? 0,
        voz_desde_cache: voz.porBloque.get(r.bloque.id)?.cache ?? false,
        voz_huella: voz.porBloque.get(r.bloque.id)?.huella ?? null,
      })),
      caracteres_voz: caracteres,
      costo_usd: costo, // lo gastado en esta corrida; el de toda la voz del video va aparte
      costo_total_usd: costoTotal,
      render_s: renderS,
      minutos_render_por_minuto: redondea(renderS / duracion, 2),
      lufs,
      sonda: {
        ancho: v.width,
        alto: v.height,
        codec: v.codec_name,
        fps: v.r_frame_rate,
        codificador,
        peso_mb: redondea(Number(sondaCruda.format.size) / 1048576, 1),
        audio: sondaCruda.streams.find((s) => s.codec_type === "audio")?.codec_name ?? null,
      },
      voz: voz.resumen,
      voz_proveedor: voz.resumen.proveedor,
      audio: detalleAudio,
      tiempos_s: estado.tiempos_s,
      master: master.trim().split("\n"),
    };
    writeFileSync(join(salida, "informe.json"), JSON.stringify(informe, null, 2));
    estado.terminado = true;
    estado.terminado_con = sello;
    guardar();
    rmSync(trabajo, { recursive: true, force: true });
    return {
      ok: true,
      ...rutas,
      ...informe,
      bloques_reutilizados: reutilizados,
      bloques_renderizados: renderizados,
    };
  } finally {
    latido.kill();
    soltarCandado(candado, mioCandado);
  }
};

const t0 = Date.now();
try {
  const r = await principal();
  r.total_s = redondea((Date.now() - t0) / 1000, 1);
  console.log(JSON.stringify(r));
} catch (e) {
  const codigo = e instanceof Fallo ? e.codigo : 4;
  console.log(JSON.stringify({ ok: false, codigo, etapa: e.etapa ?? "interno", detalle: e.detalle ?? String(e?.stack ?? e), ...(vozDoble ? { voz_proveedor: "doble" } : {}) }));
  process.exit(codigo);
}
