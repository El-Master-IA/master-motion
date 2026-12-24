#!/usr/bin/env node
/**
 * Pruebas de `render-largo.mjs` (MM-03): reanudación, caché de voz por huella, candado, storyboard inválido y la salida
 * completa (1920x1080, −14 LUFS, still, hoja, tiras e informe). Nunca llama a ElevenLabs: la voz va con el doble, y los
 * cuadros de las pruebas rápidas salen de un doble de ffmpeg (`RENDER_LARGO_CUADROS_DOBLE`), sin Chrome.
 *
 *   node scripts/test-render-largo.mjs                    pruebas rápidas (sin Chrome)
 *   node scripts/test-render-largo.mjs --ejemplo 5min     arma un storyboard de unos 5 min, lo renderiza de verdad (Chrome,
 *                                                         voz doble) y deja en informe.json los minutos de render por minuto
 *                                                         de video. Correr dentro de la imagen de render (podman).
 *                                                         [--dir <carpeta de trabajo>]  [--repeticiones <n>]
 */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, utimesSync, writeFileSync } from "node:fs";
import os, { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { controlar, validar, zStoryboard } from "../studio/src/compositions/noticiero/esquema.ts";
import { HUECO_MAX_S, retemparStoryboard } from "./lib/retiempo.mjs";
import { PROVEEDORES } from "./voz/proveedor.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const script = join(root, "scripts/render-largo.mjs");
const argv = process.argv.slice(2);
const opt = (n) => (argv.includes(`--${n}`) ? argv[argv.indexOf(`--${n}`) + 1] : undefined);
const leer = (ruta) => JSON.parse(readFileSync(ruta, "utf8"));
const ejemplo = () => leer(join(root, "studio/src/compositions/noticiero/ejemplo-60s.json"));

// ── Storyboards de prueba ───────────────────────────────────────────────────────────────────────────────────────────
/** Música del banco real (el ejemplo de 60 s trae ids de un banco anterior). Alterna dos camas para probar el empalme. */
const MUSICA = { apertura: "cama-nota-2-01", resultados: "cama-nota-2-01", contexto: "cama-nota-3-01", resumen: "cama-nota-3-01", cierre: "cama-nota-3-01" };

/** El ejemplo de 60 s con la música del banco; con `repeticiones` > 1 repite nota, contexto y resumen para llegar a más minutos. */
const armar = (repeticiones = 1) => {
  const s = ejemplo();
  const [apertura, ...resto] = s.bloques;
  const cierre = resto.pop();
  const medio = [];
  for (let k = 1; k <= repeticiones; k++) {
    for (const b of resto) {
      const copia = structuredClone(b);
      if (k > 1) {
        copia.id = `${b.id}-${k}`;
        copia.titulo = `${b.titulo} (${k})`.slice(0, 100);
      }
      medio.push(copia);
    }
  }
  s.id = repeticiones > 1 ? "noticiero-ejemplo-largo" : s.id;
  s.bloques = [apertura, ...medio, cierre];
  for (const b of s.bloques) {
    const base = b.id.replace(/-\d+$/, "");
    b.musica = { id: MUSICA[base], db_bajo_voz: 18 };
    b.cortina = b.cortina ? "cortina-nota-1-01" : null;
  }
  return s;
};

// ── Ejecución ───────────────────────────────────────────────────────────────────────────────────────────────────────
const ENV_LIMPIO = { ...process.env };
delete ENV_LIMPIO.ELEVENLABS_API_KEY; // las pruebas no tienen llave: si algo intentara llamar al servicio real, fallaría
delete ENV_LIMPIO.RENDER_LARGO_FALLAR_EN;
ENV_LIMPIO.RENDER_LARGO_PRUEBA = "1"; // la voz doble solo se admite en pruebas
const correr = (args, env = {}) => {
  const r = spawnSync(process.execPath, [script, ...args], { cwd: root, encoding: "utf8", maxBuffer: 256 * 1024 * 1024, env: { ...ENV_LIMPIO, ...env } });
  const ultima = r.stdout.trim().split("\n").pop() ?? "";
  let json = null;
  try {
    json = JSON.parse(ultima);
  } catch {
    /* sin JSON en la última línea */
  }
  return { codigo: r.status, json, stderr: r.stderr, stdout: r.stdout };
};

const sonda = (video) => {
  const r = spawnSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,codec_name:format=duration", "-of", "json", video], { encoding: "utf8" });
  const j = JSON.parse(r.stdout);
  return { ancho: j.streams[0].width, alto: j.streams[0].height, duracion: Number(j.format.duration) };
};
const lufs = (video) => {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-i", video, "-af", "ebur128", "-f", "null", "-"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }).stderr;
  return Number(r.slice(r.lastIndexOf("Summary:")).match(/I:\s+(-?[\d.]+) LUFS/)?.[1]);
};

let fallos = 0;
let total = 0;
const prueba = (nombre, ok, detalle = "") => {
  total++;
  if (!ok) {
    fallos++;
    console.log(`FALLA ${nombre}${detalle ? `\n      ${String(detalle).slice(0, 1500).replace(/\n/g, "\n      ")}` : ""}`);
  } else console.log(`ok    ${nombre}`);
};

const trabajo = opt("dir") ? resolve(opt("dir")) : mkdtempSync(join(tmpdir(), "render-largo-test-"));
mkdirSync(trabajo, { recursive: true });
const escribir = (nombre, storyboard) => {
  const ruta = join(trabajo, nombre);
  writeFileSync(ruta, typeof storyboard === "string" ? storyboard : JSON.stringify(storyboard, null, 2));
  return ruta;
};

// ── Ejemplo de unos 5 min, con Chrome de verdad ─────────────────────────────────────────────────────────────────────
if (opt("ejemplo")) {
  if (opt("ejemplo") !== "5min") {
    console.log(`--ejemplo solo admite 5min (llegó ${opt("ejemplo")})`);
    process.exit(2);
  }
  const salida = join(trabajo, "5min");
  const sb = armar(Number(opt("repeticiones") ?? 7));
  const ruta = escribir("storyboard-5min.json", sb);
  console.log(`storyboard de ${sb.bloques.length} bloques en ${ruta}; salida en ${salida}`);
  const r = correr([ruta, "--salida", salida, "--medio", "medio-ejemplo", "--voz-doble"]);
  console.log(r.stderr.split("\n").slice(-40).join("\n"));
  prueba("MM-03 · el render de 5 min sale con 0", r.codigo === 0, r.stdout.slice(-2000));
  if (r.codigo !== 0) process.exit(1);
  const informe = leer(join(salida, "informe.json"));
  const v = sonda(join(salida, "video.mp4"));
  const l = lufs(join(salida, "video.mp4"));
  prueba(`MM-03 · el video es 1920x1080 (${v.ancho}x${v.alto})`, v.ancho === 1920 && v.alto === 1080);
  prueba(`MM-03 · −14 LUFS ±1 (${l})`, Math.abs(l + 14) <= 1);
  prueba(`MM-03 · dura unos 5 min (${informe.duracion_s} s)`, informe.duracion_s >= 270 && informe.duracion_s <= 360);
  prueba("MM-03 · informe.json trae minutos_render_por_minuto", typeof informe.minutos_render_por_minuto === "number" && informe.minutos_render_por_minuto > 0);
  console.log(`\nduración ${informe.duracion_s} s · ${informe.bloques.length} bloques · render ${informe.render_s} s · ${informe.minutos_render_por_minuto} minutos de render por minuto de video`);
  console.log(`tiempos: ${JSON.stringify(informe.tiempos_s)} · codificador ${informe.sonda.codificador}`);
  console.log(fallos ? `\ntest-render-largo --ejemplo 5min: ${fallos} FALLAS` : "\ntest-render-largo --ejemplo 5min: OK");
  process.exit(fallos ? 1 : 0);
}

// ── Pruebas rápidas ─────────────────────────────────────────────────────────────────────────────────────────────────
const RAPIDO = { RENDER_LARGO_CUADROS_DOBLE: "1" };
const base = armar(1);
const ruta = escribir("sb.json", base);
const CAJAS = ["apertura", "resultados", "contexto", "resumen", "cierre"];

// MM-03 · código 2: storyboard inválido.
{
  const malo = armar(1);
  malo.bloques[1].planos.find((p) => p.tipo === "cifra").valor = 99.9; // cifra que la fuente no trae
  const r = correr([escribir("malo.json", malo), "--salida", join(trabajo, "s-malo")], RAPIDO);
  prueba("MM-03 · un storyboard con hallazgos sale con 2 y los lista", r.codigo === 2 && r.json?.codigo === 2 && JSON.stringify(r.json.detalle).includes("F-02"), r.stdout + r.stderr);
  prueba("MM-03 · un storyboard inválido no deja trabajo a medias", !existsSync(join(trabajo, "s-malo", "video.mp4")));
  const roto = correr([escribir("roto.json", "{ no es json"), "--salida", join(trabajo, "s-roto")], RAPIDO);
  prueba("MM-03 · un JSON roto sale con 2", roto.codigo === 2, roto.stdout + roto.stderr);
  const sinSalida = correr([ruta], RAPIDO);
  prueba("MM-03 · sin --salida sale con 2", sinSalida.codigo === 2, sinSalida.stdout + sinSalida.stderr);
  const otroMedio = correr([ruta, "--salida", join(trabajo, "s-medio"), "--medio", "otro"], RAPIDO);
  prueba("MM-03 · un --medio que no es el del storyboard sale con 2", otroMedio.codigo === 2, otroMedio.stdout + otroMedio.stderr);
}

// MM-03 · código 75: otro render en curso. El candado trae host, pid y hora, y el dueño lo refresca (latido).
{
  const salida = join(trabajo, "s-candado");
  const candado = join(trabajo, ".render-largo.lock");
  const dueno = (extra = {}) => JSON.stringify({ host: os.hostname(), pid: process.pid, t: Date.now(), token: "ajeno", ...extra });
  const antes = (ms) => {
    const d = new Date(Date.now() - ms);
    utimesSync(candado, d, d);
  };
  writeFileSync(candado, dueno());
  const r = correr([ruta, "--salida", salida, "--voz-doble"], RAPIDO);
  prueba("MM-03 · con el candado tomado sale con 75", r.codigo === 75 && r.json?.codigo === 75, r.stdout + r.stderr);
  prueba("MM-03 · el 75 no toca el candado del otro render", existsSync(candado) && JSON.parse(readFileSync(candado, "utf8")).token === "ajeno");
  prueba("MM-03 · el 75 no empieza a renderizar", !existsSync(join(salida, "estado.json")));
  // Otro contenedor: su pid no se puede mirar. Con latido reciente, está vivo aunque el pid no exista aquí.
  writeFileSync(candado, dueno({ host: "otro-contenedor", pid: 999999 }));
  const otroHost = correr([ruta, "--salida", salida, "--voz-doble"], RAPIDO);
  prueba("MM-03 · el candado de otro contenedor con latido reciente sale con 75", otroHost.codigo === 75, otroHost.stdout + otroHost.stderr);
  // Sin latido hace más de 5 min es huérfano; las 4 h son el tope aunque haya latido.
  writeFileSync(candado, dueno({ host: "otro-contenedor", pid: 999999 }));
  antes(6 * 60 * 1000);
  const huerfano = correr([ruta, "--salida", join(trabajo, "s-huerfano"), "--voz-doble"], RAPIDO);
  prueba("MM-03 · un candado sin latido hace más de 5 min es huérfano y se retoma", huerfano.codigo === 0, huerfano.stdout.slice(-800) + huerfano.stderr.slice(-800));
  writeFileSync(candado, dueno({ t: Date.now() - 5 * 3600 * 1000 }));
  var corrida = correr([ruta, "--salida", salida, "--voz-doble"], RAPIDO);
  prueba("MM-03 · un candado de más de 4 h se retoma aunque tenga latido, y el render sale con 0", corrida.codigo === 0, corrida.stdout.slice(-1500) + corrida.stderr.slice(-1500));
  prueba("MM-03 · al terminar suelta el candado", !existsSync(candado));
  // Un candado de otro dueño no se borra al terminar (la carrera de «soltar»): el render suelta solo el suyo.
  writeFileSync(candado, dueno({ host: "otro-contenedor", pid: 999999, t: Date.now() - 5 * 3600 * 1000 }));
  const sinCarrera = correr([ruta, "--salida", join(trabajo, "s-huerfano"), "--voz-doble"], RAPIDO);
  prueba("MM-03 · tras retomar un candado viejo, el render suelta solo el suyo", sinCarrera.codigo === 0 && !existsSync(candado), sinCarrera.stdout.slice(-500));
  // Latido: mientras renderiza, el candado se refresca.
  const hijo = spawn(process.execPath, [script, ruta, "--salida", join(trabajo, "s-latido"), "--voz-doble"], { cwd: root, env: { ...ENV_LIMPIO, ...RAPIDO, RENDER_LARGO_LATIDO_MS: "300" }, stdio: "ignore" });
  const cerrado = new Promise((res) => hijo.on("close", res));
  const marcas = new Set();
  let vivo = true;
  cerrado.then(() => (vivo = false));
  while (vivo && marcas.size < 3) {
    await new Promise((res) => setTimeout(res, 200));
    try {
      marcas.add(statSync(candado).mtimeMs);
    } catch {
      /* aún no existe o ya se soltó */
    }
  }
  hijo.kill("SIGTERM");
  await cerrado;
  prueba("MM-03 · el candado se refresca mientras el render corre (latido)", marcas.size >= 2, [...marcas].join());
  prueba("MM-03 · con SIGTERM el render suelta su candado", !existsSync(candado));
}

// MM-03 · salida completa.
const salidaA = join(trabajo, "s-candado");
if (corrida.codigo === 0) {
  const video = join(salidaA, "video.mp4");
  const v = sonda(video);
  const l = lufs(video);
  prueba(`MM-03 · el MP4 es 1920x1080 (${v.ancho}x${v.alto})`, v.ancho === 1920 && v.alto === 1080);
  prueba(`MM-03 · el MP4 está en −14 LUFS ±1 (${l})`, Math.abs(l + 14) <= 1);
  const informe = leer(join(salidaA, "informe.json"));
  prueba("MM-03 · trae still.jpg y hoja.jpg", existsSync(join(salidaA, "still.jpg")) && existsSync(join(salidaA, "hoja.jpg")) && statSync(join(salidaA, "hoja.jpg")).size > 1000);
  const tiras = existsSync(join(salidaA, "tiras")) ? readdirSync(join(salidaA, "tiras")).sort() : [];
  prueba("MM-03 · una tira por bloque", JSON.stringify(tiras) === JSON.stringify(CAJAS.map((c) => `${c}.jpg`).sort()), tiras.join(","));
  prueba(
    "MM-03 · informe.json trae duracion_s, bloques, caracteres_voz, costo_usd, minutos_render_por_minuto, lufs y sonda",
    ["duracion_s", "bloques", "caracteres_voz", "costo_usd", "minutos_render_por_minuto", "lufs", "sonda"].every((k) => k in informe),
    Object.keys(informe).join(","),
  );
  prueba("MM-03 · la duración del informe es la del video", Math.abs(informe.duracion_s - v.duracion) < 0.1, `${informe.duracion_s} vs ${v.duracion}`);
  prueba("MM-03 · el informe lista un bloque por bloque del storyboard", informe.bloques.map((b) => b.id).join() === CAJAS.join());
  prueba("MM-03 · los caracteres de voz son la suma de los bloques y la voz doble no cuesta", informe.caracteres_voz > 300 && informe.caracteres_voz === informe.bloques.reduce((n, b) => n + b.caracteres_voz, 0) && informe.costo_usd === 0);
  prueba("MM-03 · la sonda y el lufs del informe son los del video", informe.sonda.ancho === 1920 && informe.sonda.alto === 1080 && Math.abs(informe.lufs - l) < 0.6);
  prueba("MM-03 · las pruebas usan la voz doble", informe.voz?.proveedor === "doble");
  prueba("MM-03 · no deja intermedios", !existsSync(join(salidaA, ".trabajo")));

  // MM-03 · caché por huella: sin tocar nada, nada se vuelve a locutar.
  const antes = informe.voz;
  prueba("MM-03 · la primera corrida locuta los 5 bloques", antes.sintetizados === 5 && antes.desde_cache === 0, JSON.stringify(antes));
  rmSync(join(salidaA, "estado.json"));
  rmSync(video);
  const otra = correr([ruta, "--salida", salidaA, "--voz-doble"], RAPIDO);
  prueba("MM-03 · volver a correr sale con 0", otra.codigo === 0, otra.stdout.slice(-1500) + otra.stderr.slice(-1500));
  prueba("MM-03 · SI ningún bloque cambió ENTONCES no se vuelve a locutar (caché por huella)", otra.json?.voz?.sintetizados === 0 && otra.json?.voz?.desde_cache === 5, JSON.stringify(otra.json?.voz));

  // Cambiar una palabra de un bloque: se locuta ese bloque y sus dos vecinos (su previous_text o next_text cambió), no los demás.
  const editado = armar(1);
  const resumen = editado.bloques.find((b) => b.id === "resumen");
  const usadas = new Set([...resumen.planos.map((p) => p.ancla.indice), resumen.zocalo?.ancla.indice]);
  const k = resumen.palabras.findIndex((p, i) => !usadas.has(i) && /^[a-záéíóúñ]+$/i.test(p.texto) && i > 2 && i < resumen.palabras.length - 3);
  resumen.palabras[k].texto = "bien";
  const cambio = correr([escribir("editado.json", editado), "--salida", salidaA, "--voz-doble"], RAPIDO);
  prueba("MM-03 · cambiar una palabra locuta solo ese bloque y sus vecinos", cambio.codigo === 0 && cambio.json?.voz?.sintetizados === 3 && cambio.json?.voz?.desde_cache === 2, `${cambio.stdout.slice(-800)} ${cambio.stderr.slice(-800)}`);
}

// MM-03 · reanudar tras un corte: el reintento sigue desde el bloque que falló.
{
  const salida = join(trabajo, "s-corte");
  const corte = correr([ruta, "--salida", salida, "--voz-doble"], { ...RAPIDO, RENDER_LARGO_FALLAR_EN: "contexto" });
  prueba("MM-03 · un corte en el bloque «contexto» sale con 4", corte.codigo === 4 && corte.json?.codigo === 4, corte.stdout + corte.stderr.slice(-800));
  const estado = existsSync(join(salida, "estado.json")) ? leer(join(salida, "estado.json")) : { bloques: {} };
  const hechos = Object.entries(estado.bloques).filter(([, b]) => b.hecho).map(([id]) => id);
  prueba("MM-03 · el estado guarda los bloques hechos antes del corte, con su huella", hechos.join() === "apertura,resultados" && hechos.every((id) => /^[0-9a-f]{64}$/.test(estado.bloques[id].huella)), JSON.stringify(Object.keys(estado.bloques)));
  const tira = join(salida, "tiras", "apertura.jpg");
  const mtime = existsSync(tira) ? statSync(tira).mtimeMs : 0;
  const retoma = correr([ruta, "--salida", salida, "--voz-doble"], RAPIDO);
  prueba("MM-03 · el reintento termina con 0", retoma.codigo === 0, retoma.stdout.slice(-1500) + retoma.stderr.slice(-800));
  prueba("MM-03 · SI el render se corta ENTONCES el reintento sigue desde el bloque que falló", retoma.json?.bloques_reutilizados?.join() === "apertura,resultados" && retoma.json?.bloques_renderizados?.join() === "contexto,resumen,cierre", JSON.stringify([retoma.json?.bloques_reutilizados, retoma.json?.bloques_renderizados]));
  prueba("MM-03 · los bloques hechos no se vuelven a renderizar", statSync(tira).mtimeMs === mtime);
  prueba("MM-03 · la voz del corte tampoco se vuelve a locutar", retoma.json?.voz?.sintetizados === 0 && retoma.json?.voz?.desde_cache === 5, JSON.stringify(retoma.json?.voz));
  const video = join(salida, "video.mp4");
  prueba("MM-03 · lo reanudado también sale en 1920x1080 y −14 LUFS", existsSync(video) && sonda(video).ancho === 1920 && Math.abs(lufs(video) + 14) <= 1);
  // Un render ya terminado no se rehace.
  const igual = correr([ruta, "--salida", salida, "--voz-doble"], RAPIDO);
  prueba("MM-03 · correr de nuevo un render terminado sale con 0 sin renderizar nada", igual.codigo === 0 && igual.json?.bloques_renderizados?.length === 0, igual.stdout.slice(-800));
  prueba(
    "MM-03 · el render terminado y sin cambios devuelve las mismas rutas que uno nuevo",
    igual.json?.video === video && igual.json?.still === join(salida, "still.jpg") && igual.json?.hoja === join(salida, "hoja.jpg") && igual.json?.tiras === join(salida, "tiras") && igual.json?.informe_json === join(salida, "informe.json") && existsSync(igual.json.video),
    JSON.stringify(Object.keys(igual.json ?? {})),
  );
  prueba("MM-03 · la voz doble se declara en el primer nivel del JSON", igual.json?.voz_proveedor === "doble" && retoma.json?.voz_proveedor === "doble");
}

// MM-03 · estado.json corrupto y meta de voz corrupto: se tratan como si no hubiera nada, no como un fallo.
if (corrida.codigo === 0) {
  writeFileSync(join(salidaA, "estado.json"), "{ esto no es json");
  const sinEstado = correr([ruta, "--salida", salidaA, "--voz-doble"], RAPIDO);
  prueba("MM-03 · un estado.json corrupto no tumba el render: empieza de nuevo y sale con 0", sinEstado.codigo === 0 && sinEstado.json?.bloques_renderizados?.length === 5, sinEstado.stdout.slice(-800) + sinEstado.stderr.slice(-800));
  const huellas = leer(join(salidaA, "informe.json")).bloques.map((b) => b.voz_huella);
  writeFileSync(join(salidaA, "cache-voz", `${huellas[2]}.json`), "{ truncado");
  writeFileSync(join(salidaA, "cache-voz", `${huellas[3]}.json`), JSON.stringify({ caracteres: 10, palabras: [] }));
  const metaMala = correr([ruta, "--salida", salidaA, "--voz-doble"], RAPIDO);
  prueba("MM-03 · un meta de voz corrupto o con otro número de palabras es un cache miss", metaMala.codigo === 0 && metaMala.json?.voz?.sintetizados === 2 && metaMala.json?.voz?.desde_cache === 3, JSON.stringify(metaMala.json?.voz) + metaMala.stderr.slice(-500));
  prueba("MM-03 · el meta de voz se vuelve a escribir completo", leer(join(salidaA, "cache-voz", `${huellas[3]}.json`)).palabras.length > 5);
}

// MM-03 · la llave de ElevenLabs no llega a los hijos ni queda en ninguna salida.
{
  const llave = "sk-llave-secreta-de-prueba-123";
  const salida = join(trabajo, "s-llave");
  const r = correr([ruta, "--salida", salida, "--voz-doble"], { ...RAPIDO, ELEVENLABS_API_KEY: llave });
  const archivos = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? archivos(join(d, e.name)) : [join(d, e.name)]));
  const huecos = archivos(salida).filter((f) => readFileSync(f).includes(llave));
  prueba("MM-03 · la llave no aparece en la salida, el estado, el informe ni en stdout o stderr", r.codigo === 0 && huecos.length === 0 && !r.stdout.includes(llave) && !r.stderr.includes(llave), `${r.codigo} ${huecos.join()}`);
}

// MM-03 · la voz doble solo se admite en pruebas; flags mal escritas y variables inválidas.
{
  const sinPrueba = correr([ruta, "--salida", join(trabajo, "s-sinprueba"), "--voz-doble"], { ...RAPIDO, RENDER_LARGO_PRUEBA: "" });
  prueba("MM-03 · fuera de pruebas la voz doble sale con 3 y lo declara", sinPrueba.codigo === 3 && sinPrueba.json?.voz_proveedor === "doble", sinPrueba.stdout + sinPrueba.stderr);
  const valorFlag = correr([ruta, "--salida", "--voz-doble"], RAPIDO);
  prueba("MM-03 · un valor de flag que empieza con -- se rechaza con 2", valorFlag.codigo === 2, valorFlag.stdout + valorFlag.stderr);
  const conc = correr([ruta, "--salida", join(trabajo, "s-conc"), "--voz-doble", "--concurrencia", "0"], RAPIDO);
  prueba("MM-03 · una concurrencia inválida se rechaza con 2", conc.codigo === 2, conc.stdout + conc.stderr);
  const tarifa = correr([ruta, "--salida", join(trabajo, "s-tarifa"), "--voz-doble"], { ...RAPIDO, ELEVENLABS_USD_POR_CARACTER: "mucho" });
  prueba("MM-03 · una tarifa que no es número se rechaza y el costo nunca sale NaN", tarifa.codigo === 4 && tarifa.json?.etapa === "costo", tarifa.stdout + tarifa.stderr);
}

// YT-T07 · el ejemplo de 60 s usa música que existe en el banco.
{
  const banco = new Map(leer(join(root, "scripts/musica/musica.json")).entradas.map((e) => [e.id, e.tipo]));
  const sb = ejemplo();
  prueba("MM-03 · el ejemplo de 60 s usa camas y cortinas del banco real", sb.bloques.every((b) => (!b.musica || banco.get(b.musica.id) === "cama") && (!b.cortina || banco.get(b.cortina) === "cortina")));
}

// MM-03 · el cuerpo que va a ElevenLabs lleva previous_text y next_text. Sin red: un fetch de mentira.
{
  const cuerpos = [];
  const fetchImpl = async (url, init) => {
    cuerpos.push({ url, cuerpo: JSON.parse(init.body) });
    const pcm = Buffer.alloc(4800).toString("base64");
    return { ok: true, status: 200, json: async () => ({ audio_base64: pcm, alignment: { characters: [..."hola"], character_start_times_seconds: [0, 0.05, 0.1, 0.15], character_end_times_seconds: [0.05, 0.1, 0.15, 0.2] } }) };
  };
  const wav = join(trabajo, "eleven.wav");
  await PROVEEDORES.elevenlabs.sintetizar({ hablado: "hola", id: "voz-x", velocidad: 1, wav, previous_text: "lo anterior", next_text: "lo siguiente", fetchImpl, clave: "llave-de-prueba" });
  await PROVEEDORES.elevenlabs.sintetizar({ hablado: "hola", id: "voz-x", velocidad: 1, wav, fetchImpl, clave: "llave-de-prueba" });
  prueba("MM-03 · ElevenLabs recibe previous_text y next_text", cuerpos[0].cuerpo.previous_text === "lo anterior" && cuerpos[0].cuerpo.next_text === "lo siguiente" && cuerpos[0].url.includes("/with-timestamps"), JSON.stringify(cuerpos[0]));
  prueba("MM-03 · sin vecinos no manda previous_text ni next_text", !("previous_text" in cuerpos[1].cuerpo) && !("next_text" in cuerpos[1].cuerpo));
}

// MM-03 · re-tiempar con la voz medida: los planos seguidos no se pisan y no quedan huecos de más.
{
  /** Voz medida de un bloque: la estimada escalada por `factor` (0,8 = 20 % más rápida), con un poco de variación por palabra. */
  const vozMedida = (sb, factor) =>
    new Map(
      sb.bloques.map((b) => {
        let t = 0;
        let previoFin = b.palabras[0].ini;
        const medida = b.palabras.map((p, i) => {
          const start = t + Math.max(0, p.ini - previoFin) * factor;
          const end = start + (p.fin - p.ini) * factor * (1 + 0.08 * Math.sin(i * 1.3));
          t = end;
          previoFin = p.fin;
          return { start, end };
        });
        return [b.id, { medida }];
      }),
    );
  /** Solapes y huecos de un bloque ya re-tiempado, medidos a mano (no con el control). */
  const medirBloque = (b) => {
    const tramos = b.planos.map((p) => [b.palabras[p.ancla.indice].ini, b.palabras[p.ancla.indice].ini + p.dura_s]).sort((x, y) => x[0] - y[0]);
    let cubierto = 0;
    let finPrevio = -Infinity;
    let peorSolape = 0;
    let peorHueco = 0;
    for (const [ini, fin] of tramos) {
      peorSolape = Math.max(peorSolape, finPrevio - ini);
      peorHueco = Math.max(peorHueco, ini - cubierto);
      cubierto = Math.max(cubierto, fin);
      finPrevio = Math.max(finPrevio, fin);
    }
    peorHueco = Math.max(peorHueco, b.duracion_s - cubierto);
    return { peorSolape, peorHueco };
  };
  const real = leer(join(root, "scripts/fixtures/storyboard-nota-larga.json"));
  const casos = [
    ["el storyboard real de la fábrica (planos seguidos sin margen)", real],
    ["el ejemplo de 60 s", armar(1)],
  ];
  for (const [nombre, sbBase] of casos) {
    prueba(`MM-03 · ${nombre} pasa el control antes de re-tiempar`, controlar(sbBase).length === 0, JSON.stringify(controlar(sbBase).slice(0, 3)));
    for (const [etiqueta, factor] of [["20 % más rápida", 0.8], ["20 % más lenta", 1.2], ["igual", 1]]) {
      const r = retemparStoryboard(sbBase, vozMedida(sbBase, factor));
      const medidas = r.bloques.map(medirBloque);
      const solape = Math.max(...medidas.map((m) => m.peorSolape));
      const hueco = Math.max(...medidas.map((m) => m.peorHueco));
      prueba(`MM-03 · ${nombre}, voz ${etiqueta}: 0 solapes (peor ${solape.toFixed(3)} s)`, solape <= 0.05, JSON.stringify(medidas.map((m, i) => [r.bloques[i].id, +m.peorSolape.toFixed(2)]).filter(([, x]) => x > 0.05)));
      prueba(`MM-03 · ${nombre}, voz ${etiqueta}: 0 huecos de más de ${HUECO_MAX_S} s (peor ${hueco.toFixed(3)} s)`, hueco <= HUECO_MAX_S, JSON.stringify(medidas.map((m, i) => [r.bloques[i].id, +m.peorHueco.toFixed(2)]).filter(([, x]) => x > HUECO_MAX_S)));
      const hallazgos = validar(zStoryboard.parse(r));
      prueba(`MM-03 · ${nombre}, voz ${etiqueta}: el control con la voz medida no da hallazgos`, hallazgos.length === 0, hallazgos.map((h) => `${h.id} ${h.msg}`).join("\n"));
      if (factor === 0.8) {
        const conserva = r.bloques.every((b, k) => b.planos.every((p, j) => p.ancla.indice === sbBase.bloques[k].planos[j].ancla.indice && p.ancla.palabra === sbBase.bloques[k].planos[j].ancla.palabra && p.dura_s >= 0.4));
        prueba(`MM-03 · ${nombre}: cifras, citas y rótulos siguen atados a su palabra`, conserva);
        const ultimo = r.bloques.every((b) => {
          const fines = b.planos.map((p) => b.palabras[p.ancla.indice].ini + p.dura_s);
          return Math.max(...fines) >= Math.max(...b.palabras.map((w) => w.fin)) - 0.05;
        });
        prueba(`MM-03 · ${nombre}: el último plano de cada bloque llega hasta el final de la voz`, ultimo);
      }
    }
  }
  // Un storyboard con planos contiguos, de punta a punta por la CLI: antes salía con 4 en control-con-voz (T-04).
  const contiguo = armar(1);
  for (const b of contiguo.bloques) {
    const orden = b.planos.map((p, i) => ({ p, i, ini: b.palabras[p.ancla.indice].ini })).sort((x, y) => x.ini - y.ini);
    orden.forEach((o, k) => {
      if (k < orden.length - 1) o.p.dura_s = Math.max(0.4, +(orden[k + 1].ini - o.ini - 0.01).toFixed(2));
      if (o.p.tipo === "broll_video") o.p.hasta = +(o.p.desde + o.p.dura_s).toFixed(2);
    });
  }
  prueba("MM-03 · el storyboard de planos contiguos pasa el control de entrada", controlar(contiguo).length === 0, JSON.stringify(controlar(contiguo).slice(0, 3)));
  const rc = correr([escribir("contiguo.json", contiguo), "--salida", join(trabajo, "s-contiguo"), "--voz-doble"], RAPIDO);
  prueba("MM-03 · un storyboard con planos contiguos ya no da T-04 en control-con-voz y sale con 0", rc.codigo === 0, rc.stdout.slice(-1500));
}

if (!opt("dir")) rmSync(trabajo, { recursive: true, force: true });
console.log(fallos ? `\ntest-render-largo: ${fallos} de ${total} FALLAN` : `\ntest-render-largo: OK (${total} pruebas)`);
process.exit(fallos ? 1 : 0);
