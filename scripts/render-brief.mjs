#!/usr/bin/env node
/**
 * Renderiza un storyboard de NotaVertical sin puertas de aprobación humanas. La única puerta es el control:
 * esquema y criterio editorial, lint-motion y motion-audit. Si algo no pasa, no se publica nada.
 *
 *   node scripts/render-brief.mjs <storyboard.json> [--direccion dir.json] [--raiz /srv/data/news-factory/video]
 *                                 [--concurrencia 3]
 *
 * Publica en <raiz>/<id>/: video.mp4, still.jpg, storyboard.json e informe.json.
 * Los intermedios van a <raiz>/.tmp (mismo disco de datos) y se borran al terminar, salga bien o mal.
 * Corre con baja prioridad y de a un render por vez. La última línea de stdout es el resultado en JSON.
 *
 * Salidas: 0 publicado · 2 storyboard inválido · 3 no pasó el control · 4 falló el render · 75 hay otro render en curso.
 */
import { spawnSync } from "node:child_process";
import { closeSync, cpSync, existsSync, mkdirSync, openSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { etiquetaVariante, validarContraDireccion, validarStoryboard, zDireccion, zMarcaMedio, zStoryboard } from "../studio/src/compositions/nota-vertical/esquema.ts";
import { locutar, resolverVoz } from "./voz/proveedor.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const studio = join(root, "studio");
const COMP = "NotaVertical-vertical";
const LOCK_MAX_MS = 45 * 60 * 1000; // un candado más viejo que esto es de un proceso que murió colgado

class Fallo extends Error {
  constructor(codigo, etapa, detalle) {
    super(`${etapa}: ${typeof detalle === "string" ? detalle : JSON.stringify(detalle)}`);
    this.codigo = codigo;
    this.etapa = etapa;
    this.detalle = detalle;
  }
}

const args = process.argv.slice(2);
const opcion = (n) => {
  const i = args.indexOf(`--${n}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const entrada = args.find((a, i) => !a.startsWith("--") && !args[i - 1]?.startsWith("--"));
const raiz = resolve(opcion("raiz") ?? "/srv/data/news-factory/video");
const concurrencia = Number(opcion("concurrencia") ?? 3);
const pythonCama = process.env.CAMA_PY ?? "/srv/data/master-motion-sfx/.venv/bin/python";

const leerJson = (ruta) => JSON.parse(readFileSync(ruta, "utf8"));

const correr = (etapa, cmd, cmdArgs, env) => {
  const r = spawnSync(cmd, cmdArgs, { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, env: { ...process.env, ...env } });
  if (r.status !== 0) throw new Fallo(4, etapa, `${r.error?.message ?? ""}${r.stdout ?? ""}${r.stderr ?? ""}`.slice(-4000));
  return r.stdout;
};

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

const validar = () => {
  if (!entrada) throw new Fallo(2, "entrada", "falta la ruta del storyboard");
  const crudo = zStoryboard.safeParse(leerJson(entrada));
  if (!crudo.success) throw new Fallo(2, "esquema", crudo.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`));
  const storyboard = crudo.data;
  const hallazgos = validarStoryboard(storyboard);
  const rutaDireccion = opcion("direccion");
  if (rutaDireccion) {
    const d = zDireccion.safeParse(leerJson(rutaDireccion));
    if (!d.success) throw new Fallo(2, "direccion", d.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`));
    hallazgos.push(...validarContraDireccion(storyboard, d.data));
  }
  if (hallazgos.length) throw new Fallo(2, "criterio", hallazgos);
  return storyboard;
};

// El medio y la música solo se resuelven por id contra rutas fijas: el storyboard nunca da una ruta.
const resolverMarca = (s) => {
  const ruta = join(studio, "src/marca/medios", `${s.medio}.json`);
  if (!existsSync(ruta)) throw new Fallo(2, "marca", `medio desconocido: ${s.medio}`);
  const m = zMarcaMedio.parse(leerJson(ruta));
  const logo = join(raiz, "_marcas", m.logo);
  if (!existsSync(logo)) throw new Fallo(4, "marca", `falta el logo real en ${logo}`);
  return { marca: m, logo: `data:image/png;base64,${readFileSync(logo).toString("base64")}` };
};

const resolverMusica = (s, tmp, duracion) => {
  if (!s.musica) return null;
  const dir = join(raiz, "_musica", s.musica);
  const manifiesto = join(dir, "musica.json");
  if (!existsSync(manifiesto)) throw new Fallo(2, "musica", `no está en el banco: ${s.musica}`);
  const m = leerJson(manifiesto);
  if (!["MIT", "CC0"].includes(m.licencia)) throw new Fallo(2, "musica", `licencia no admitida: ${m.licencia}`);
  const pista = join(tmp, "musica.wav");
  // Entra en 0,2 s y se apaga en el cierre, para que la música no termine cortada (kb/07 §4).
  correr("musica", "ffmpeg", ["-loglevel", "error", "-y", "-i", join(dir, m.archivo), "-t", String(duracion), "-af", `afade=in:d=0.2,afade=out:st=${(duracion - 1.5).toFixed(2)}:d=1.5`, "-ar", "48000", "-ac", "2", pista]);
  return pista;
};

const PALETAS = { seca: "marca/sonido.json", cinetica: "marca/paletas/cinetica.json", suave: "marca/paletas/suave.json" };

const copiarMedios = (s, serveUrl) => {
  for (const m of s.medios) {
    const origen = join(raiz, "_medios", m.archivo);
    if (!existsSync(origen)) throw new Fallo(2, "medios", `falta la imagen: ${m.archivo}`);
    const destino = join(serveUrl, "public/medios", m.archivo);
    mkdirSync(dirname(destino), { recursive: true });
    cpSync(origen, destino);
  }
};

const LEAD_VOZ = 0.25;
const COLA_VOZ = 0.45;

/** Narra cada escena y alarga la que no alcance. El video funciona igual si `voz` es null. */
const narrar = async (s, tmp, marca) => {
  if (!s.voz) return { storyboard: s, locucion: [], segmentos: [], alineacion: null };
  if (!resolverVoz(s.voz.voz, marca.voces)) throw new Fallo(2, "voz", `voz fuera del catálogo del medio: ${s.voz.voz}`);
  const salida = join(tmp, "voz");
  mkdirSync(salida, { recursive: true });
  const escenas = s.escenas.map((e) => ({ ...e }));
  const locucion = [];
  const segmentos = [];
  const alineaciones = new Set();
  const usadas = new Set();
  const avisos = new Set();
  const proveedores = new Set();
  for (const g of s.voz.guion) {
    const r = await locutar({ texto: g.texto, voz: s.voz.voz, estilo: s.voz.estilo, wav: join(salida, `e${g.escena}.wav`), catalogo: marca.voces, respaldo: marca.respaldo_voz });
    alineaciones.add(r.alineacion);
    usadas.add(r.voz_usada);
    proveedores.add(r.proveedor);
    if (r.motivo_respaldo) avisos.add(r.motivo_respaldo);
    escenas[g.escena].duracion_f = Math.max(escenas[g.escena].duracion_f, Math.ceil((LEAD_VOZ + r.duracion + COLA_VOZ) * 30));
    locucion.push({ escena: g.escena, enfasis: g.enfasis, palabras: r.palabras.map((p) => ({ word: p.word, start: p.start + LEAD_VOZ, end: p.end + LEAD_VOZ })) });
    segmentos.push({ escena: g.escena, wav: r.wav });
  }
  // Si sonó la voz de respaldo, el storyboard publicado y su variante lo dicen: las métricas no se mezclan.
  const vozUsada = usadas.size === 1 ? [...usadas][0] : s.voz.voz;
  const voz = { ...s.voz, voz: vozUsada };
  const final = { ...s, escenas, voz };
  final.variante = etiquetaVariante(final);
  return { storyboard: final, locucion, segmentos, alineacion: [...alineaciones].join("+"), proveedor: [...proveedores].join("+"), respaldo: [...avisos] };
};

/** Coloca cada frase al inicio de su escena y deja la voz por delante de música y efectos (kb/07 §4). */
const mezclarVoz = (s, segmentos, cama, salida) => {
  let t = 0;
  const inicio = s.escenas.map((e) => {
    const r = t;
    t += e.duracion_f / 30;
    return r;
  });
  const entradas = segmentos.flatMap((x) => ["-i", x.wav]);
  const voces = segmentos.map((x, i) => `[${i + 1}:a]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-15:TP=-3:LRA=7,adelay=${Math.round((inicio[x.escena] + LEAD_VOZ) * 1000)}:all=1[v${i}]`);
  const suma = `${segmentos.map((_, i) => `[v${i}]`).join("")}amix=inputs=${segmentos.length}:normalize=0:duration=longest,asplit=2[voz1][voz2]`;
  const duck = "[0:a][voz1]sidechaincompress=threshold=0.02:ratio=10:attack=15:release=320[fondo];[fondo]volume=-3dB[fondo2];[fondo2][voz2]amix=inputs=2:normalize=0:duration=first[salida]";
  correr("mezcla-voz", "ffmpeg", ["-loglevel", "error", "-y", "-i", cama, ...entradas, "-filter_complex", [...voces, suma, duck].join(";"), "-map", "[salida]", "-ar", "48000", "-c:a", "pcm_s24le", salida]);
};

const crono = {};
const medir = async (nombre, fn) => {
  const t0 = Date.now();
  const r = await fn();
  crono[nombre] = +((Date.now() - t0) / 1000).toFixed(1);
  return r;
};

const principal = async () => {
  const storyboardBase = validar();
  mkdirSync(raiz, { recursive: true });
  try {
    os.setPriority(0, 15);
  } catch {
    /* si no se puede bajar la prioridad, se sigue */
  }

  const candado = join(raiz, ".render.lock");
  tomarCandado(candado);
  const tmp = join(raiz, ".tmp", `${storyboardBase.id}-${process.pid}`);
  mkdirSync(tmp, { recursive: true });
  // Todo temporal (webpack, Chrome, mktemp de master.sh) al disco de datos: / y Docker están casi llenos.
  Object.assign(process.env, { TMPDIR: tmp, TMP: tmp, TEMP: tmp, XDG_CACHE_HOME: join(tmp, "cache"), XDG_CONFIG_HOME: join(tmp, "config") });

  try {
    const { marca, logo } = resolverMarca(storyboardBase);
    const { storyboard, locucion, segmentos, alineacion, proveedor, respaldo } = await medir("voz_s", () => narrar(storyboardBase, tmp, marca));
    const total = storyboard.escenas.reduce((n, e) => n + e.duracion_f, 0);
    const inputProps = { storyboard, logo, sitio: marca.sitio, marcaMedio: marca, locucion };
    const rutaProps = join(tmp, "props.json");
    writeFileSync(rutaProps, JSON.stringify(inputProps));

    const require = createRequire(join(studio, "package.json"));
    const { bundle } = require("@remotion/bundler");
    const { renderFrames, selectComposition } = require("@remotion/renderer");

    const serveUrl = await medir("bundle_s", () => bundle({ entryPoint: join(studio, "src/index.ts"), onProgress: () => {}, outDir: join(tmp, "bundle") }));

    copiarMedios(storyboard, serveUrl);

    // Puerta: el linter sobre el código y la auditoría dinámica sobre este storyboard.
    const auditDir = join(tmp, "audit");
    const puerta = (etapa, cmdArgs) => {
      const r = spawnSync(process.execPath, cmdArgs, { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
      const salto = String.fromCharCode(10);
      const salida = `${r.stdout}${r.stderr}`.split(salto).filter((l) => l.trim() && !l.includes("MOTION_AUDIT")).join(salto);
      if (r.status !== 0) throw new Fallo(3, etapa, salida.slice(-4000));
      return salida;
    };
    const lint = await medir("lint_s", () => puerta("lint-motion", [join(root, "scripts/lint-motion.mjs")]));
    const auditoria = await medir("auditoria_s", () =>
      puerta("motion-audit", [join(root, "scripts/motion-audit.mjs"), "--comp", COMP, "--genre", storyboard.genero, "--props", rutaProps, "--serve-url", serveUrl, "--dir", auditDir, "--concurrencia", String(concurrencia)]),
    );

    const composition = await selectComposition({ serveUrl, id: COMP, inputProps, logLevel: "error" });
    const cuadros = join(tmp, "cuadros");
    mkdirSync(cuadros);
    await medir("cuadros_s", () =>
      renderFrames({ composition, serveUrl, inputProps, outputDir: cuadros, imageFormat: "jpeg", jpegQuality: 92, concurrency: concurrencia, onStart: () => {}, onFrameUpdate: () => {}, logLevel: "error" }),
    );

    const duracion = total / composition.fps;
    const musica = resolverMusica(storyboard, tmp, duracion);
    const cama = join(tmp, "cama.wav");
    await medir("cama_s", () => correr("cama", pythonCama, [join(root, "scripts/sfx-db/cama.py"), join(auditDir, `${COMP}.sfx-cues.json`), "-o", cama, "--paleta", join(studio, "src", PALETAS[storyboard.paleta_sfx]), ...(musica ? ["--musica", musica, "--musica-db", storyboard.voz ? "-10" : "-4"] : [])]));
    let camaFinal = cama;
    if (segmentos.length) {
      camaFinal = join(tmp, "cama-voz.wav");
      mezclarVoz(storyboard, segmentos, cama, camaFinal);
    }

    // master.sh sube la mezcla a −14 LUFS y, si le toca subir mucho, los golpes se pasan de pico. Por eso la cama llega
    // ya en −14 LUFS y limitada: al master solo le queda un ajuste pequeño.
    const camaLimitada = join(tmp, "cama-limitada.wav");
    const medicion = spawnSync("ffmpeg", ["-hide_banner", "-i", camaFinal, "-af", "ebur128", "-f", "null", "-"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }).stderr;
    const integrado = Number(medicion.slice(medicion.lastIndexOf("Summary:")).match(/I:\s+(-?[\d.]+) LUFS/)?.[1]);
    if (!Number.isFinite(integrado)) throw new Fallo(4, "limitador", "no se pudo medir la cama");
    correr("limitador", "ffmpeg", ["-loglevel", "error", "-y", "-i", camaFinal, "-af", `volume=${(-14 - integrado).toFixed(2)}dB,alimiter=limit=0.56:level=false:attack=3:release=60`, "-ar", "48000", "-c:a", "pcm_s24le", camaLimitada]);

    const crudo = join(tmp, "crudo.mp4");
    await medir("nvenc_s", () =>
      correr("nvenc", "ffmpeg", [
        "-loglevel", "error", "-y", "-framerate", String(composition.fps), "-pattern_type", "glob", "-i", join(cuadros, "element-*.jpeg"),
        "-vf", "scale=out_range=tv:out_color_matrix=bt709,format=yuv420p",
        "-c:v", "h264_nvenc", "-preset", "p5", "-tune", "hq", "-rc", "vbr", "-cq", "19", "-b:v", "12M", "-maxrate", "18M", "-bufsize", "24M", "-profile:v", "high",
        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-movflags", "+faststart", crudo,
      ]),
    );

    const final = join(tmp, "video.mp4");
    const master = await medir("master_s", () => correr("master", "bash", [join(root, "scripts/master.sh"), crudo, final, "--audio", camaLimitada]));

    // El still es el titular ya asentado: la portada del Reel.
    const lista = readdirSync(cuadros).filter((f) => f.endsWith(".jpeg")).sort();
    const stillCuadro = Math.max(0, storyboard.escenas[0].duracion_f - 8);
    const still = join(tmp, "still.jpg");
    cpSync(join(cuadros, lista[stillCuadro]), still);

    // Hoja de control para la revisión de fotogramas: un cuadro por escena, ya asentada.
    let acumulado = 0;
    const cuadrosHoja = storyboard.escenas.map((e) => {
      const f = acumulado + Math.max(0, e.duracion_f - 10);
      acumulado += e.duracion_f;
      return f;
    });
    const hoja = join(tmp, "hoja.jpg");
    const seleccion = cuadrosHoja.map((f) => `eq(n\\,${f})`).join("+");
    correr("hoja", "ffmpeg", ["-loglevel", "error", "-y", "-i", crudo, "-vf", `select='${seleccion}',scale=360:-1,tile=${cuadrosHoja.length}x1`, "-frames:v", "1", "-vsync", "0", hoja]);

    const sonda = JSON.parse(correr("sonda", "ffprobe", ["-v", "error", "-show_entries", "stream=codec_name,width,height,r_frame_rate:format=duration,size", "-of", "json", final]));
    const v = sonda.streams.find((s) => s.width);
    if (v.width !== 1080 || v.height !== 1920) throw new Fallo(4, "sonda", `salió en ${v.width}x${v.height}`);

    const informe = {
      id: storyboard.id,
      nota: storyboard.fuente.url,
      duracion_s: +Number(sonda.format.duration).toFixed(2),
      peso_mb: +(Number(sonda.format.size) / 1048576).toFixed(1),
      video_codec: v.codec_name,
      formato: storyboard.formato,
      variante: storyboard.variante,
      musica: storyboard.musica,
      paleta_sfx: storyboard.paleta_sfx,
      voz: storyboard.voz ? { voz: storyboard.voz.voz, pedida: storyboardBase.voz.voz, estilo: storyboard.voz.estilo, proveedor, alineacion, respaldo } : null,
      medios: storyboard.medios.map((m) => ({ id: m.id, origen: m.origen, credito: m.credito, fuente: m.fuente })),
      lint: lint.split("\n").pop(),
      auditoria,
      master: master.trim().split("\n"),
      tiempos: crono,
    };

    // Publicación atómica: la carpeta aparece completa o no aparece.
    const destino = join(raiz, opcion("subcarpeta") ?? "", storyboard.id);
    mkdirSync(dirname(destino), { recursive: true });
    const nueva = join(tmp, "publicar");
    mkdirSync(nueva);
    cpSync(final, join(nueva, "video.mp4"));
    cpSync(still, join(nueva, "still.jpg"));
    cpSync(hoja, join(nueva, "hoja.jpg"));
    writeFileSync(join(nueva, "storyboard.json"), JSON.stringify(storyboard, null, 2));
    writeFileSync(join(nueva, "informe.json"), JSON.stringify(informe, null, 2));
    rmSync(destino, { recursive: true, force: true });
    renameSync(nueva, destino);
    return { ok: true, video: join(destino, "video.mp4"), still: join(destino, "still.jpg"), hoja: join(destino, "hoja.jpg"), ...informe };
  } finally {
    rmSync(tmp, { recursive: true, force: true });
    rmSync(candado, { force: true });
  }
};

const t0 = Date.now();
try {
  const r = await principal();
  r.tiempos.total_s = +((Date.now() - t0) / 1000).toFixed(1);
  console.log(JSON.stringify(r));
} catch (e) {
  const codigo = e instanceof Fallo ? e.codigo : 4;
  console.log(JSON.stringify({ ok: false, codigo, etapa: e.etapa ?? "interno", detalle: e.detalle ?? String(e) }));
  process.exit(codigo);
}
