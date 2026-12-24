#!/usr/bin/env node
/**
 * Pone tu marca en el estudio: nombre, cuenta, web, logo, colores y fuentes de `studio/src/marca/marca.json`.
 *
 *   node scripts/marca.mjs                       muestra la marca activa y la revisa
 *   node scripts/marca.mjs --fuentes             lista las fuentes que puedes elegir
 *   node scripts/marca.mjs --nombre "Café Sur" --handle @cafesur --web cafesur.com \
 *        --acento "#E4572E" --fondo "#14110F" --texto "#FBF7F2" --titulo "Sora" --cuerpo "Work Sans" --logo ruta/logo.png
 *   node scripts/marca.mjs --desde mi-marca.json     lee un JSON con esos mismos datos, o el perfil/brief.json de
 *                                                    Master Video Editor (toma su bloque «marca»)
 *   --logo-claro ruta/logo-oscuro.png   versión del logo para fondos claros (las pizarras): útil si tu logo es blanco
 *   --firma "Tu frase"  --mono "Fira Code"  --probar (revisa sin escribir)  --sin-catalogo (no regenera catalogo/)
 *
 * Solo cambia lo que pasas; lo demás queda igual. Los colores que no das (superficie, línea, texto suave y los dos tonos
 * del acento) se calculan a partir de fondo, texto y acento. Revisa contraste y fuentes, y si algo no se lee, no escribe.
 */
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, extname, isAbsolute, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ruta = join(raiz, "studio/src/marca/marca.json");
const publico = join(raiz, "studio/public");
const texto = { type: "string" };
const si = { type: "boolean" };

const salir = (msg) => {
  console.error(msg);
  process.exit(1);
};

let o;
try {
  o = parseArgs({
    options: {
      nombre: texto, firma: texto, handle: texto, web: texto, logo: texto, "logo-claro": texto, fondo: texto, texto, acento: texto,
      titulo: texto, cuerpo: texto, mono: texto, desde: texto, fuentes: si, probar: si, "sin-catalogo": si, help: si,
    },
  }).values;
} catch (e) {
  salir(`${e.message}\nMira las opciones con: node scripts/marca.mjs --help`);
}
if (o.help) {
  console.log(readFileSync(fileURLToPath(import.meta.url), "utf8").match(/\/\*\*([\s\S]*?)\*\//)[1].replace(/^ \* ?/gm, "").trim());
  process.exit(0);
}

// ── Fuentes disponibles: las de studio/src/marca/fuentes.ts ─────────────────────────────────────────────────────────
const ts = readFileSync(join(raiz, "studio/src/marca/fuentes.ts"), "utf8");
const lista = (nombre) => [...ts.slice(ts.indexOf(`export const ${nombre}:`)).split("\n};")[0].matchAll(/^ {2}"([^"]+)":/gm)].map((m) => m[1]);
const FUENTES = lista("FUENTES");
const FUENTES_MONO = lista("FUENTES_MONO");
if (o.fuentes) {
  console.log(`Títulos y texto: ${FUENTES.join(" · ")}\nMonoespaciadas:  ${FUENTES_MONO.join(" · ")}`);
  process.exit(0);
}

// ── Color ───────────────────────────────────────────────────────────────────────────────────────────────────────────
const errores = [];
const avisos = [];
const hex = (v, campo) => {
  const t = String(v).trim().replace(/^#?/, "#");
  const largo = /^#[0-9a-f]{3}$/i.test(t) ? `#${[...t.slice(1)].map((c) => c + c).join("")}` : t;
  if (/^#[0-9a-f]{6}$/i.test(largo)) return largo.toUpperCase();
  errores.push(`${campo}: «${v}» no es un color hex (ejemplo: #FFB020)`);
  return undefined;
};
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const aHex = (c) => `#${c.map((x) => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, "0")).join("")}`.toUpperCase();
const mezcla = (a, b, t) => aHex(rgb(a).map((x, i) => x + (rgb(b)[i] - x) * t));
const luz = (h) => {
  const [r, g, b] = rgb(h).map((x) => x / 255).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contraste = (a, b) => {
  const [x, y] = [luz(a), luz(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
/** Lleva un color hacia otro hasta que se lea contra el fondo dado. */
const hasta = (color, destino, fondo, minimo) => {
  for (let t = 0; t <= 1; t += 0.05) if (contraste(mezcla(color, destino, t), fondo) >= minimo) return mezcla(color, destino, t);
  return destino;
};

// ── Datos nuevos ────────────────────────────────────────────────────────────────────────────────────────────────────
const actual = JSON.parse(readFileSync(ruta, "utf8"));
const nuevo = structuredClone(actual);
let d = {};
let base = process.cwd();
if (o.desde) {
  const f = resolve(o.desde);
  if (!existsSync(f)) salir(`No existe ${f}`);
  let j;
  try {
    j = JSON.parse(readFileSync(f, "utf8").replace(/^\uFEFF/, ""));
  } catch (e) {
    salir(`${f} no es un JSON válido: ${e.message}`);
  }
  const m = j.marca ?? j;
  const c = m.colores ?? {};
  const t = m.tipografias ?? m.fuentes ?? {};
  d = { nombre: m.nombre, firma: m.firma, handle: m.handle, web: m.web, logo: m.logo, "logo-claro": m.logoSobreClaro, fondo: c.fondo, texto: c.texto,
    acento: c.acento ?? c.primario, titulo: t.titulos ?? t.titulo, cuerpo: t.texto, mono: t.mono };
  // En el brief del editor las rutas son relativas a la raíz de ese proyecto (perfil/brief.json está un nivel abajo).
  base = j.marca ? resolve(dirname(f), "..") : dirname(f);
}
const dado = (k) => o[k] ?? (d[k] || undefined);
const pedido = ["nombre", "firma", "handle", "web", "logo", "logo-claro", "fondo", "texto", "acento", "titulo", "cuerpo", "mono"].filter((k) => dado(k) !== undefined);

for (const k of ["nombre", "firma"]) if (dado(k) !== undefined) nuevo[k] = String(dado(k)).trim();
if (dado("handle") !== undefined) nuevo.handle = `@${String(dado("handle")).trim().replace(/^@/, "")}`;
if (dado("web") !== undefined) nuevo.web = String(dado("web")).trim().replace(/^https?:\/\//, "").replace(/\/$/, "");
if (!nuevo.nombre) errores.push("nombre: no puede quedar vacío");

for (const k of ["fondo", "texto", "acento"]) if (dado(k) !== undefined) nuevo.colores[k] = hex(dado(k), k) ?? nuevo.colores[k];
const c = nuevo.colores;
if (["fondo", "texto", "acento"].some((k) => dado(k) !== undefined)) {
  const claro = luz(c.fondo) > 0.4;
  c.superficie = mezcla(c.fondo, c.texto, claro ? 0.04 : 0.06);
  c.linea = mezcla(c.fondo, c.texto, claro ? 0.16 : 0.15);
  c.suave = hasta(mezcla(c.fondo, c.texto, 0.62), c.texto, c.fondo, 4.5);
  c.acentoProfundo = hasta(c.acento, "#000000", "#FFFFFF", 5);
  c.acentoClaro = mezcla(c.acento, "#FFFFFF", 0.82);
  c.sombraCalida = mezcla(claro ? c.texto : c.fondo, c.acento, 0.05);
}

const elegir = (k, campo, opciones) => {
  const v = dado(k);
  if (v === undefined) return;
  const f = opciones.find((x) => x.toLowerCase() === String(v).trim().toLowerCase());
  if (f) nuevo.fuentes[campo] = f;
  // Desde un archivo se sigue con la que había: la fuente del editor puede no estar aquí. Pedida a mano es un error.
  else if (o[k] === undefined) avisos.push(`fuente de ${campo}: «${v}» no está en el estudio; queda ${nuevo.fuentes[campo]}`);
  else errores.push(`fuente de ${campo}: «${v}» no está. Elige una de: ${opciones.join(", ")}`);
};
elegir("titulo", "titulo", FUENTES);
elegir("cuerpo", "texto", FUENTES);
elegir("mono", "mono", FUENTES_MONO);

const copias = [];
const ponerLogo = (k, campo, archivo) => {
  const logo = dado(k);
  if (logo === undefined) return;
  if (logo === "" || /^https?:\/\//.test(logo)) {
    nuevo[campo] = logo;
    return;
  }
  const f = isAbsolute(logo) ? logo : resolve(base, logo);
  if (existsSync(f)) {
    const ext = extname(f).toLowerCase();
    if ([".png", ".svg", ".webp", ".jpg", ".jpeg"].includes(ext)) {
      nuevo[campo] = `marca/${archivo}${ext}`;
      copias.push([f, join(publico, nuevo[campo])]);
    } else errores.push(`logo: ${ext || "sin extensión"} no sirve; usa PNG, SVG, WebP o JPG`);
  } else if (o[k] === undefined) avisos.push(`logo: no encontré ${f}; la marca queda sin cambiar el logo`);
  else errores.push(`logo: no existe ${f}`);
};
ponerLogo("logo", "logo", "logo");
ponerLogo("logo-claro", "logoSobreClaro", "logo-sobre-claro");

// ── Revisión ────────────────────────────────────────────────────────────────────────────────────────────────────────
const pide = (a, b, minimo, que) => {
  const r = contraste(c[a], c[b]);
  if (r < minimo) errores.push(`${que}: ${c[a]} sobre ${c[b]} da ${r.toFixed(1)}:1 y hace falta ${minimo}:1`);
};
if (!errores.length) {
  pide("texto", "fondo", 7, "el texto no se lee bien sobre el fondo");
  pide("suave", "fondo", 4.5, "el texto suave no se lee sobre el fondo");
  pide("acento", "fondo", 3, "el acento se pierde en el fondo; aclara el acento u oscurece el fondo");
  if (luz(c.fondo) > 0.4) avisos.push("fondo claro: las plantillas se diseñaron sobre fondo oscuro; mira los fotogramas antes de renderizar");
  if (nuevo.nombre.length > 24) avisos.push(`el nombre tiene ${nuevo.nombre.length} letras: en los cierres saldrá pequeño`);
}
if (!FUENTES.includes(nuevo.fuentes.titulo)) errores.push(`fuente de título: «${nuevo.fuentes.titulo}» no está en marca/fuentes.ts`);
if (!FUENTES.includes(nuevo.fuentes.texto)) errores.push(`fuente de texto: «${nuevo.fuentes.texto}» no está en marca/fuentes.ts`);
if (!FUENTES_MONO.includes(nuevo.fuentes.mono)) errores.push(`fuente mono: «${nuevo.fuentes.mono}» no está en marca/fuentes.ts`);

for (const a of avisos) console.log(`aviso  ${a}`);
if (errores.length) salir(`${errores.map((e) => `FALLA  ${e}`).join("\n")}\nNo se cambió nada.`);

console.log(`${nuevo.nombre} · ${nuevo.handle} · ${nuevo.web}
colores  fondo ${c.fondo} · texto ${c.texto} (${contraste(c.texto, c.fondo).toFixed(1)}:1) · acento ${c.acento} (${contraste(c.acento, c.fondo).toFixed(1)}:1)
fuentes  título ${nuevo.fuentes.titulo} · texto ${nuevo.fuentes.texto} · mono ${nuevo.fuentes.mono}
logo     ${nuevo.logo || "(sin logo: se usa el nombre)"}`);
if (!pedido.length || o.probar) {
  console.log(pedido.length ? "\nPrueba: no se escribió nada." : "\nPara cambiarla: /mm-marca en Claude Code, o node scripts/marca.mjs --help");
  process.exit(0);
}

nuevo.origen = o.desde ? "Escrita con scripts/marca.mjs desde un archivo de marca" : "Escrita con scripts/marca.mjs";
for (const [de, a] of copias.filter(([de, a]) => resolve(de) !== resolve(a))) {
  mkdirSync(dirname(a), { recursive: true });
  copyFileSync(de, a);
}
writeFileSync(ruta, `${JSON.stringify(nuevo, null, 2)}\n`);
console.log("\nListo: studio/src/marca/marca.json");
if (!o["sin-catalogo"]) {
  const r = spawnSync(process.execPath, [join(raiz, "scripts/catalogo.mjs")], { cwd: raiz, encoding: "utf8" });
  if (r.status !== 0) salir(`La marca quedó guardada, pero el catálogo no se pudo regenerar:\n${r.stderr || r.stdout}\nCorre: node scripts/catalogo.mjs`);
  console.log("Catálogo al día. Mira cómo queda: node scripts/plantilla.mjs Portada --props catalogo/ejemplos/Plantilla-Portada.json --stills");
}
