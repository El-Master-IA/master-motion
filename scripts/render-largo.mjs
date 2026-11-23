#!/usr/bin/env node
/**
 * Renderiza un storyboard de NoticieroYouTube (1920x1080, 30 fps, minutos de duración) por bloques y de forma reanudable (MM-03).
 *
 *   node scripts/render-largo.mjs <storyboard.json> --salida <dir> [--medio ecn]
 *
 * Opcionales: --medios <dir> (material de los recursos; por defecto `medios/` junto al storyboard y, si el archivo no está
 * ahí, el del estudio) · --voz-doble (o RENDER_LARGO_VOZ_DOBLE=1: la voz es un silencio del largo de la frase, sin llamar a
 * ElevenLabs) · --concurrencia N (páginas de Chrome, 3 por defecto) · --candado <ruta> (o RENDER_LARGO_CANDADO).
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
 * Solo para las pruebas (test-render-largo.mjs): RENDER_LARGO_CUADROS_DOBLE=1 pinta cada bloque con ffmpeg en vez de Chrome;
 * RENDER_LARGO_FALLAR_EN=<bloque> corta el render justo antes de ese bloque.
 *
 * El audio se arma solo con ffmpeg (sin numpy ni soundfile): `cama.py` no corre en el contenedor de render.
 */
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { closeSync, cpSync, existsSync, mkdirSync, openSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { controlar, resolver, validar, zStoryboard } from "../studio/src/compositions/noticiero/esquema.ts";
import { locutar, normalizarLectura, resolverVoz } from "./voz/proveedor.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const studio = join(root, "studio");
const COMP = "NoticieroYouTube-horizontal";
const FPS = 30;
const LOCK_MAX_MS = 4 * 60 * 60 * 1000; // un candado más viejo que esto es de un proceso que murió colgado
const RENDER_VERSION = 1; // súbela si cambia algo del render que no está en el código de la composición
const LEAD_VOZ = 0.25; // la voz de cada bloque arranca 0,25 s después de su primer cuadro
const COLA_MIN = 0.5; // y el bloque dura al menos 0,5 s más que la voz
const CONTEXTO_VOZ = 250; // caracteres de los bloques vecinos que van como previous_text y next_text
const ESTILO_VOZ = "sobrio";
const USD_POR_CARACTER = Number(process.env.ELEVENLABS_USD_POR_CARACTER ?? 0.0003); // US$ 0,30 por 1000 caracteres
// Audio (youtube/estilo-ecn.yaml, sección audio).
const VOZ_LUFS = -15; // la voz de cada bloque antes del master
const CORTINA_DB_BAJO_VOZ = 6;
const EMPALME_S = 1.5; // crossfade entre dos camas distintas
const SFX_MAX_POR_MIN = 3; // sfx_por_min.max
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
const opcion = (n) => {
  const i = args.indexOf(`--${n}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const entrada = args.find((a, i) => !a.startsWith("--") && !(args[i - 1]?.startsWith("--") && CON_VALOR.has(args[i - 1].slice(2))));
const vozDoble = args.includes("--voz-doble") || process.env.RENDER_LARGO_VOZ_DOBLE === "1";
const cuadrosDoble = process.env.RENDER_LARGO_CUADROS_DOBLE === "1";
const concurrencia = Number(opcion("concurrencia") ?? 3);

const log = (...m) => console.error(`[render-largo ${new Date().toISOString().slice(11, 19)}]`, ...m);
const leerJson = (ruta) => JSON.parse(readFileSync(ruta, "utf8"));
const redondea = (n, d = 3) => +n.toFixed(d);

const canon = (v) => (Array.isArray(v) ? `[${v.map(canon).join(",")}]` : v && typeof v === "object" ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canon(v[k])}`).join(",")}}` : JSON.stringify(v ?? null));
const huella = (v) => createHash("sha256").update(canon(v)).digest("hex");

const correr = (etapa, cmd, cmdArgs, { codigo = 4, env = {} } = {}) => {
  const r = spawnSync(cmd, cmdArgs, { cwd: root, encoding: "utf8", maxBuffer: 256 * 1024 * 1024, env: { ...process.env, ...env } });
  if (r.status !== 0) throw new Fallo(codigo, etapa, `${r.error?.message ?? ""}${r.stdout ?? ""}${r.stderr ?? ""}`.slice(-4000));
  return r;
};

// ── Candado ─────────────────────────────────────────────────────────────────────────────────────────────────────────
const pidVivo = (pid) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};

const tomarCandado = (ruta) => {
  for (let i = 0; i < 2; i++) {
    try {
      const fd = openSync(ruta, "wx");
      writeFileSync(fd, String(process.pid));
      closeSync(fd);
      return;
    } catch (e) {
      if (e.code !== "EEXIST") throw e;
      const pid = Number(readFileSync(ruta, "utf8"));
      const viejo = Date.now() - statSync(ruta).mtimeMs > LOCK_MAX_MS;
      if (pidVivo(pid) && !viejo) throw new Fallo(75, "candado", `render en curso (pid ${pid})`);
      rmSync(ruta, { force: true });
    }
  }
  throw new Fallo(75, "candado", "no se pudo tomar el candado");
};

// ── Control, recursos y música ──────────────────────────────────────────────────────────────────────────────────────
const validarEntrada = () => {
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

/** Locución de cada bloque, con caché por huella. Devuelve por bloque: wav, palabras medidas y desde dónde salió. */
const narrar = async (sb, marca, pregrabadas, cacheVoz) => {
  mkdirSync(cacheVoz, { recursive: true });
  const catalogo = vozDoble ? Object.fromEntries(Object.entries(marca.voces).map(([k, f]) => [k, { ...f, proveedor: "doble" }])) : marca.voces;
  const hablados = sb.bloques.map((b) => normalizarLectura(textoDe(b)).hablado);
  const proveedorEfectivo = vozDoble ? "doble" : "elevenlabs";
  const salida = new Map();
  let sintetizados = 0;
  let desdeCache = 0;
  for (const [i, b] of sb.bloques.entries()) {
    if (b.locucion.proveedor === "pregrabada") {
      salida.set(b.id, { wav: pregrabadas.get(b.id), medida: null, caracteres: 0, cache: false, proveedor: "pregrabada" });
      continue;
    }
    if (!resolverVoz(b.locucion.voz, catalogo)) throw new Fallo(2, "voz", `voz fuera del catálogo del medio: ${b.locucion.voz}`);
    const texto = textoDe(b);
    const { tokens } = normalizarLectura(texto);
    if (tokens.length !== b.palabras.length) throw new Fallo(2, "palabras", `el bloque «${b.id}» tiene palabras con espacios: no se puede tiempar la voz`);
    const previous_text = i > 0 ? hablados[i - 1].slice(-CONTEXTO_VOZ) : "";
    const next_text = i < sb.bloques.length - 1 ? hablados[i + 1].slice(0, CONTEXTO_VOZ) : "";
    const h = huella({ texto: hablados[i], voz: b.locucion.voz, previous_text, next_text, proveedor: proveedorEfectivo, modelo: process.env.ELEVENLABS_MODELO ?? "eleven_multilingual_v2" });
    const wav = join(cacheVoz, `${h}.wav`);
    const meta = join(cacheVoz, `${h}.json`);
    if (existsSync(wav) && existsSync(meta)) {
      const m = leerJson(meta);
      salida.set(b.id, { wav, medida: m.palabras, caracteres: m.caracteres, cache: true, proveedor: m.proveedor, huella: h });
      desdeCache++;
      continue;
    }
    log(`voz: locutando «${b.id}» (${hablados[i].length} caracteres, ${proveedorEfectivo})`);
    const tmpWav = join(cacheVoz, `${h}.parcial.wav`);
    let r;
    try {
      r = await locutar({ texto, voz: b.locucion.voz, estilo: ESTILO_VOZ, wav: tmpWav, catalogo, respaldo: null, opciones: { previous_text, next_text } });
    } catch (e) {
      rmSync(tmpWav, { force: true });
      throw new Fallo(3, "voz", `bloque «${b.id}»: ${String(e.message ?? e).slice(0, 300)}`);
    }
    renameSync(tmpWav, wav);
    const palabras = r.palabras.map((p) => ({ word: p.word, start: p.start, end: p.end }));
    writeFileSync(meta, JSON.stringify({ huella: h, bloque: b.id, caracteres: hablados[i].length, duracion: r.duracion, alineacion: r.alineacion, proveedor: r.proveedor, palabras }));
    salida.set(b.id, { wav, medida: palabras, caracteres: hablados[i].length, cache: false, proveedor: r.proveedor, huella: h });
    sintetizados++;
  }
  return { porBloque: salida, resumen: { proveedor: proveedorEfectivo, sintetizados, desde_cache: desdeCache } };
};

/** Función creciente que lleva el tiempo del bloque con la voz estimada al del bloque con la voz medida, por tramos entre palabras. */
const construirWarp = (puntos) => {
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
 * Pone en el storyboard los tiempos medidos de la voz. Cada palabra toma su inicio y fin medidos; cada plano sigue atado a su
 * palabra y su duración se estira o encoge con el mismo ajuste (así lo que se tapaba sigue tapado); el bloque dura hasta el
 * fin de la voz más su cola. Devuelve el storyboard nuevo.
 */
const retemparStoryboard = (sb, voz) => {
  const nuevo = structuredClone(sb);
  for (const b of nuevo.bloques) {
    const v = voz.get(b.id);
    if (!v?.medida) continue;
    const viejasPalabras = b.palabras;
    const nuevasPalabras = viejasPalabras.map((p, i) => ({ texto: p.texto, ini: redondea(v.medida[i].start + LEAD_VOZ), fin: redondea(v.medida[i].end + LEAD_VOZ) }));
    const viejoFin = Math.max(...viejasPalabras.map((p) => p.fin));
    const nuevoFin = Math.max(...nuevasPalabras.map((p) => p.fin));
    const viejaDur = b.duracion_s;
    const nuevaDur = redondea(Math.max(2, nuevoFin + Math.max(viejaDur - viejoFin, COLA_MIN)), 2);
    const puntos = viejasPalabras.map((p, i) => [p.ini, nuevasPalabras[i].ini]);
    puntos.push([viejoFin, nuevoFin], [viejaDur, nuevaDur]);
    puntos.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
    const warp = construirWarp(puntos);
    const ajustar = (ini, dura, min, max) => {
      const fin = warp(ini + dura);
      return redondea(Math.min(max, Math.max(min, fin - warp(ini))), 2);
    };
    for (const p of b.planos) {
      const ini = viejasPalabras[p.ancla.indice].ini;
      p.dura_s = ajustar(ini, p.dura_s, 0.4, 30);
      // Si el plano creció más que su tramo de clip, el tramo se alarga lo justo (el clip se congela en su último cuadro si no alcanza).
      if (p.tipo === "broll_video" && p.hasta - p.desde < p.dura_s) p.hasta = redondea(p.desde + p.dura_s, 2);
    }
    if (b.zocalo) b.zocalo.dura_s = ajustar(viejasPalabras[b.zocalo.ancla.indice].ini, b.zocalo.dura_s, 0.8, 12);
    b.palabras = nuevasPalabras;
    b.duracion_s = Math.min(300, nuevaDur);
    b.locucion = { ...b.locucion, tiempos: "medidos" };
  }
  return nuevo;
};

// ── Cuadros y codificación ──────────────────────────────────────────────────────────────────────────────────────────
const nvencDisponible = () => {
  if (process.env.RENDER_LARGO_CODIFICADOR) return process.env.RENDER_LARGO_CODIFICADOR === "h264_nvenc";
  return spawnSync("ffmpeg", ["-loglevel", "error", "-f", "lavfi", "-i", "color=s=256x256:d=0.2", "-c:v", "h264_nvenc", "-f", "null", "-"]).status === 0;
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
      todos.push({ role: e.role, t: e.start / FPS, s: db.get(id), nivel: (paleta.niveles_db[e.role] ?? -12) + (e.gain ?? 0) });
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

  const finales = ["[voz]"];
  if (bus.length) {
    nodos.push("[voz0]asplit=2[voz][vozsc]");
    nodos.push(`${bus.join("")}amix=inputs=${bus.length}:normalize=0:duration=longest[mus]`);
    nodos.push("[mus][vozsc]sidechaincompress=threshold=0.02:ratio=10:attack=15:release=320[fondo]");
    finales.push("[fondo]");
  } else nodos.push("[voz0]anull[voz]");

  const efectos = cues(eventos);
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
    nodos.push(`${sfx.join("")}amix=inputs=${sfx.length}:normalize=0:duration=longest[sfx]`);
    finales.push("[sfx]");
  }
  nodos.push(`${finales.join("")}amix=inputs=${finales.length}:normalize=0:duration=longest,apad=whole_dur=${T.toFixed(3)},atrim=0:${T.toFixed(3)},asetpts=PTS-STARTPTS[mezcla]`);

  const guion = join(tmp, "audio.filtro");
  writeFileSync(guion, nodos.join(";\n"));
  const mezcla = join(tmp, "mezcla.wav");
  correr("mezcla", "ffmpeg", ["-loglevel", "error", "-y", ...entradas.flat(), "-filter_complex_script", guion, "-map", "[mezcla]", "-t", T.toFixed(3), "-ar", "48000", "-c:a", "pcm_s24le", mezcla]);

  // master.sh sube la mezcla a −14 LUFS y, si le toca subir mucho, los golpes se pasan de pico: la mezcla llega ya en −14 y limitada.
  const medicion = spawnSync("ffmpeg", ["-hide_banner", "-i", mezcla, "-af", "ebur128", "-f", "null", "-"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }).stderr;
  const integrado = Number(medicion.slice(medicion.lastIndexOf("Summary:")).match(/I:\s+(-?[\d.]+) LUFS/)?.[1]);
  if (!Number.isFinite(integrado)) throw new Fallo(4, "limitador", "no se pudo medir la mezcla (¿todo en silencio?)");
  correr("limitador", "ffmpeg", ["-loglevel", "error", "-y", "-i", mezcla, "-af", `volume=${(-14 - integrado).toFixed(2)}dB,alimiter=limit=0.56:level=false:attack=3:release=60`, "-ar", "48000", "-c:a", "pcm_s24le", destino]);
  return { sonidos: efectos.length, camas: pasadas.length, cortinas: tl.bloques.filter((r) => r.bloque.cortina).length };
};

// ── Principal ───────────────────────────────────────────────────────────────────────────────────────────────────────
const principal = async () => {
  const { sb: sbEntrada, marca } = validarEntrada();
  const salida = resolve(opcion("salida"));
  mkdirSync(salida, { recursive: true });
  const candado = resolve(opcion("candado") ?? process.env.RENDER_LARGO_CANDADO ?? join(dirname(salida), ".render-largo.lock"));
  mkdirSync(dirname(candado), { recursive: true });
  tomarCandado(candado);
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

  try {
    const rutaEstado = join(salida, "estado.json");
    let estado = null;
    try {
      estado = leerJson(rutaEstado);
    } catch {
      /* sin estado: render nuevo */
    }
    const codificador = nvencDisponible() ? "h264_nvenc" : "libx264";
    const codigo = createHash("sha256")
      .update(readdirSync(join(studio, "src/compositions/noticiero")).sort().map((f) => readFileSync(join(studio, "src/compositions/noticiero", f))).join("\n"))
      .digest("hex")
      .slice(0, 16);
    if (!estado || estado.version !== 1 || estado.id !== sbEntrada.id || estado.codificador !== codificador || estado.codigo !== codigo) {
      estado = { version: 1, id: sbEntrada.id, codificador, codigo, bloques: {}, tiempos_s: {}, terminado: false };
    }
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
    const sello = huella({ bloques: tl.bloques.map((r) => huellaBloque(r)), voz: tl.bloques.map((r) => voz.porBloque.get(r.bloque.id)?.huella ?? null) });
    const caracteres = [...voz.porBloque.values()].reduce((n, v) => n + v.caracteres, 0);
    const costo = redondea([...voz.porBloque.values()].filter((v) => v.proveedor === "elevenlabs").reduce((n, v) => n + v.caracteres * USD_POR_CARACTER, 0), 4);

    // Un render ya terminado y sin cambios no se rehace.
    if (estado.terminado_con === sello && existsSync(join(salida, "video.mp4")) && existsSync(join(salida, "informe.json"))) {
      const previo = leerJson(join(salida, "informe.json"));
      estado.terminado = true;
      guardar();
      rmSync(trabajo, { recursive: true, force: true });
      return { ok: true, ...previo, voz: { ...previo.voz, ...voz.resumen }, bloques_reutilizados: tl.bloques.map((r) => r.bloque.id), bloques_renderizados: [] };
    }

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
          const r = spawnSync(process.execPath, [join(root, "scripts/lint-motion.mjs")], { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
          if (r.status !== 0) throw new Fallo(4, "lint-motion", `${r.stdout}${r.stderr}`.slice(-4000));
        });
        serveUrl = await medir("bundle", () => bundle({ entryPoint: join(studio, "src/index.ts"), onProgress: () => {}, outDir: join(trabajo, "bundle") }));
        for (const [id, f] of recursos) {
          if (!f.copiar) continue;
          const destino = join(serveUrl, "public/medios", parseado.recursos.find((x) => x.id === id).archivo);
          mkdirSync(dirname(destino), { recursive: true });
          cpSync(f.origen, destino);
        }
        inputProps = { storyboard: parseado, __motionAudit: true };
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
      })),
      caracteres_voz: caracteres,
      costo_usd: costo,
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
      video: join(salida, "video.mp4"),
      still: join(salida, "still.jpg"),
      hoja: join(salida, "hoja.jpg"),
      tiras: join(salida, "tiras"),
      informe_json: join(salida, "informe.json"),
      ...informe,
      bloques_reutilizados: reutilizados,
      bloques_renderizados: renderizados,
    };
  } finally {
    rmSync(candado, { force: true });
  }
};

const t0 = Date.now();
try {
  const r = await principal();
  r.total_s = redondea((Date.now() - t0) / 1000, 1);
  console.log(JSON.stringify(r));
} catch (e) {
  const codigo = e instanceof Fallo ? e.codigo : 4;
  console.log(JSON.stringify({ ok: false, codigo, etapa: e.etapa ?? "interno", detalle: e.detalle ?? String(e?.stack ?? e) }));
  process.exit(codigo);
}
