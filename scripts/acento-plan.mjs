#!/usr/bin/env node
/**
 * Plan creativo de Plantilla-TalkingHeadAcento: arma el prompt para el modelo, valida lo que devuelve con las mismas
 * reglas del render (validarAcento) y copia los assets que el plan usa.
 *
 *   acento-plan.mjs prompt  --voz voz.json [--out prompt.txt]
 *       Prompt = studio/src/plantillas/talking-head-acento/plan-creativo.md con la transcripción por frases y los
 *       catálogos reales: stickers de marca, emojis 3D y memes aptos (sin descartados) de la biblioteca.
 *   acento-plan.mjs validar --voz voz.json --plan plan.json --pieza <id> --media ruta [--matte carpeta] \
 *                           [--rostro x,y,w,h] [--out props.json] [--errores errores.txt]
 *       Limpia el JSON del modelo (cercas ```), traduce `emojis[].id` y `memes[].id` a rutas, arma props.json y corre
 *       validarAcento. Sale con 0 si no hay problemas; si los hay los escribe en español (uno por línea) y sale con 1.
 *   acento-plan.mjs reparar --voz voz.json --plan plan.json --errores errores.txt [--out prompt.txt]
 *       Prompt de corrección: el plan anterior + la lista de errores, para pedir el JSON corregido.
 *   acento-plan.mjs assets  --props props.json --pieza <id>
 *       Copia los stickers y memes que usa el plan desde la biblioteca a studio/public (clientes/<pieza>/memes/).
 *
 * BIBLIOTECA (env) = carpeta de la biblioteca de contenido; por defecto ./biblioteca en la raíz del repo
 * (subcarpetas stickers/<carpeta>/*.png y gifs/indice.json + gifs/<id>.mp4).
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { armarProps, frasesDe, leerPalabras } from "./lib/acento.mjs";

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const publico = join(raiz, "studio/public");
const plantilla = join(raiz, "studio/src/plantillas/talking-head-acento");
const biblioteca = process.env.BIBLIOTECA ?? join(raiz, "biblioteca");

const [, , cmd, ...resto] = process.argv;
const arg = (n, def) => (resto.includes(`--${n}`) ? resto[resto.indexOf(`--${n}`) + 1] : def);
const salida = (txt, ruta) => (ruta ? writeFileSync(ruta, txt) : process.stdout.write(txt));

/** El JSON del modelo, aunque venga entre cercas ``` o con una línea de texto delante. */
const limpiarJson = (txt) => {
  const sinCercas = txt.replace(/```(?:json)?/gi, "");
  const a = sinCercas.indexOf("{");
  const b = sinCercas.lastIndexOf("}");
  if (a < 0 || b < a) throw new Error("la respuesta no contiene un objeto JSON");
  return JSON.parse(sinCercas.slice(a, b + 1));
};

const indiceEmojis = () => JSON.parse(readFileSync(join(publico, "assets/emojis/indice.json"), "utf8"));

const indiceMemes = () => {
  const d = JSON.parse(readFileSync(join(biblioteca, "gifs/indice.json"), "utf8"));
  return Object.entries(d)
    .filter(([, v]) => v.estado === "apto" && existsSync(join(biblioteca, "gifs", v.archivo)))
    .map(([id, v]) => ({ id, busqueda: v.busqueda, titulo: v.titulo, sfx: v.sfx }));
};

const stickersDisponibles = () => {
  const out = [];
  for (const c of ["marca", "con-bambu"]) {
    const dir = join(biblioteca, "stickers", c);
    if (!existsSync(dir)) continue;
    for (const f of execFileSync("ls", [dir], { encoding: "utf8" }).split("\n").filter((x) => x.endsWith(".png"))) out.push(`assets/stickers/${c}/${f}`);
  }
  return out;
};

const duracionDe = (ruta) => {
  try {
    return Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", ruta], { encoding: "utf8" }).trim()) || undefined;
  } catch {
    return undefined;
  }
};

const rellenar = (tpl, vars) => Object.entries(vars).reduce((t, [k, v]) => t.replaceAll(`{{${k}}}`, v), tpl);

if (cmd === "prompt" || cmd === "reparar") {
  const palabras = leerPalabras(arg("voz"));
  const dur = palabras.reduce((m, w) => Math.max(m, w.end), 0);
  const maxAd = Math.max(6, Math.ceil(dur / 9));
  const stk = stickersDisponibles();
  const base = rellenar(readFileSync(join(plantilla, "plan-creativo.md"), "utf8"), {
    DURACION: dur.toFixed(1),
    MAX_ADORNOS: String(maxAd),
    MAX_MEMES: String(Math.max(2, Math.min(5, Math.round(dur / 30)))),
    CATALOGO_STICKERS: `  Archivos disponibles (cada logo tiene variante "marca" y variante "con-bambu", con el panda abrazandolo; prefiere con-bambu para el CTA): ${stk.join(", ")}`,
    CATALOGO_EMOJIS:
      "  Catalogo de emojis (id | emocion | cuando):\n" +
      Object.entries(indiceEmojis())
        .map(([id, v]) => `  ${id} | ${v.emocion} | ${v.cuando}`)
        .join("\n"),
    CATALOGO_MEMES:
      "  Catalogo de memes (id | busqueda | titulo):\n" +
      indiceMemes()
        .map((m) => `  ${m.id} | ${m.busqueda} | ${m.titulo || "-"}`)
        .join("\n"),
    ROSTRO: arg("rostro", "0.33,0.24,0.45,0.32"),
    TRANSCRIPCION: frasesDe(palabras).join("\n"),
  });
  if (cmd === "prompt") salida(base, arg("out"));
  else {
    const plan = readFileSync(arg("plan"), "utf8");
    const errores = readFileSync(arg("errores"), "utf8");
    salida(
      `${base}\n\n---\nTU RESPUESTA ANTERIOR (JSON):\n${plan}\n\nESTOS SON LOS ERRORES QUE ENCONTRO EL VALIDADOR (corrigelos todos, cambia lo minimo, respeta el resto del plan):\n${errores}\n\nDevuelve de nuevo SOLO el JSON completo y corregido.\n`,
      arg("out"),
    );
  }
} else if (cmd === "validar") {
  const pieza = arg("pieza", "pieza");
  const plan = limpiarJson(readFileSync(arg("plan"), "utf8"));
  const emojis = indiceEmojis();
  const memes = Object.fromEntries(indiceMemes().map((m) => [m.id, m]));
  const errores = [];
  const extra = { ...plan };
  extra.emojis = (plan.emojis ?? []).flatMap(({ id, ...e }) => {
    if (!emojis[id]) return errores.push(`emoji "${id}" no está en el catálogo de emojis`), [];
    return [{ src: emojis[id].archivo, ...e }];
  });
  extra.memes = (plan.memes ?? []).flatMap(({ id, ...m }) => {
    if (!memes[id]) return errores.push(`meme "${id}" no está en el catálogo de memes (o está descartado)`), [];
    const clip = duracionDe(join(biblioteca, "gifs", `${id}.mp4`));
    return [{ src: `clientes/${pieza}/memes/${id}.mp4`, ...(clip ? { clip: Math.round(clip * 100) / 100 } : {}), ...m }];
  });
  const disponibles = new Set(stickersDisponibles());
  for (const s of plan.stickers ?? []) if (!disponibles.has(s.src)) errores.push(`sticker "${s.src}" no existe en la biblioteca`);
  const rostro = arg("rostro");
  if (rostro) {
    const [x, y, w, h] = rostro.split(",").map(Number);
    extra.rostro = { x, y, w, h };
  }
  const { esquema, validarAcento } = await import(join(plantilla, "esquema.ts"));
  const { zonasSeguras, REF, cajaSticker, chocan, rostroRect, ROSTRO_DEFECTO } = await import(join(raiz, "studio/src/lib/zonas.ts"));
  // Ajuste determinista de posición (el modelo falla por unos píxeles): sube o baja la `y` hasta que el recuadro cabe en la
  // zona segura y, si sigue sobre el rostro, lo pasa al otro lado. Lo que no se puede arreglar así lo reporta el validador.
  const zs = zonasSeguras(REF.ancho, REF.alto);
  const cara = rostroRect(REF.ancho, REF.alto, extra.rostro ?? ROSTRO_DEFECTO);
  for (const lista of [extra.stickers, extra.emojis, extra.memes]) {
    for (const a of lista ?? []) {
      const ancho = a.ancho ?? 250;
      const y0 = a.y ?? 0.6;
      a.y = Math.min(Math.max(y0, (zs.arriba + ancho / 2) / REF.alto, 0.3), (zs.subtituloDesde - 12 - ancho / 2) / REF.alto, 0.8);
      a.y = Math.round(a.y * 1000) / 1000;
      const choca = (lado, y) => chocan(cajaSticker(REF.ancho, REF.alto, lado, y, ancho, zs), cara);
      if (choca(a.lado ?? "izq", a.y)) {
        // Primero baja el recuadro por debajo del rostro (conserva la alternancia izq/der); si no cabe, cambia de lado.
        const tope = (zs.subtituloDesde - 12 - ancho / 2) / REF.alto;
        let y = a.y;
        while (y <= tope && choca(a.lado ?? "izq", y)) y = Math.round((y + 0.005) * 1000) / 1000;
        if (y <= tope) a.y = y;
        else a.lado = (a.lado ?? "izq") === "izq" ? "der" : "izq";
      }
      if (a.y !== y0) console.log(`acento-plan: ajuste y ${y0} → ${a.y} (${a.src ?? a.id}, ${a.at} s)`);
    }
  }
  const props = armarProps({ palabras: leerPalabras(arg("voz")), media: arg("media"), matte: arg("matte", ""), extra });
  const analisis = esquema.safeParse(props);
  if (!analisis.success) analisis.error.issues.forEach((i) => errores.push(`${i.path.join(".")}: ${i.message}`));
  else errores.push(...validarAcento(analisis.data));
  const claves = new Set(props.palabras.map((w) => w.word.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9ñ]+/g, "")));
  for (const c of plan.claves ?? []) if (!claves.has(c.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9ñ]+/g, ""))) errores.push(`la clave "${c}" no aparece en la transcripción`);
  writeFileSync(arg("out", "props.json"), JSON.stringify(props, null, 2));
  if (!errores.length && arg("errores") && existsSync(arg("errores"))) rmSync(arg("errores"));
  if (errores.length) {
    if (arg("errores")) writeFileSync(arg("errores"), errores.join("\n") + "\n");
    else console.error(errores.join("\n"));
    console.error(`acento-plan: ${errores.length} problema(s)`);
    process.exit(1);
  }
  console.log(`acento-plan: plan válido → ${arg("out", "props.json")} (${props.stickers.length} stickers, ${props.emojis.length} emojis, ${props.memes.length} memes, ${props.textosDetras.length} textos detrás, ${props.insertos.length} insertos)`);
} else if (cmd === "assets") {
  const props = JSON.parse(readFileSync(arg("props"), "utf8"));
  const pieza = arg("pieza", "pieza");
  let n = 0;
  for (const s of props.stickers ?? []) {
    const dest = join(publico, s.src);
    if (!existsSync(dest)) {
      mkdirSync(dirname(dest), { recursive: true });
      copyFileSync(join(biblioteca, s.src.replace(/^assets\//, "")), dest);
      n++;
    }
  }
  for (const m of props.memes ?? []) {
    const dest = join(publico, m.src);
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(join(biblioteca, "gifs", m.src.split("/").pop()), dest);
    n++;
  }
  console.log(`acento-plan: ${n} asset(s) copiados a studio/public (pieza ${pieza})`);
} else {
  console.error("uso: acento-plan.mjs prompt|validar|reparar|assets (ver cabecera del archivo)");
  process.exit(2);
}
