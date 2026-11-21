#!/usr/bin/env node
// Verifica la DB de SFX: cada archivo del índice existe y cada rol de la paleta apunta a un id real.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const pub = join(root, "studio/public");
const db = JSON.parse(readFileSync(join(pub, "sfx-db/index.json"), "utf8"));
const marca = join(root, "studio/src/marca");
// Todas las paletas: la principal (sonido.json) y las de paletas/*.json.
const paletas = [
  ["sonido.json", JSON.parse(readFileSync(join(marca, "sonido.json"), "utf8"))],
  ...readdirSync(join(marca, "paletas"))
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => [`paletas/${f}`, JSON.parse(readFileSync(join(marca, "paletas", f), "utf8"))]),
];
const ids = new Set(db.sounds.map((s) => s.id));
const faltanArchivos = db.sounds.filter((s) => !existsSync(join(pub, s.file))).map((s) => s.file);
for (const f of faltanArchivos.slice(0, 10)) console.log(`FALTA archivo ${f}`);
let ok = !faltanArchivos.length;
for (const [nombre, paleta] of paletas) {
  const faltanIds = Object.entries(paleta.roles).filter(([, id]) => !ids.has(id));
  const sinNivel = Object.keys(paleta.roles).filter((r) => typeof paleta.niveles_db?.[r] !== "number");
  for (const [r, id] of faltanIds) console.log(`FALTA en la DB el id de la paleta ${nombre}: ${r} → ${id}`);
  for (const r of sinNivel) console.log(`FALTA nivel en la paleta ${nombre} para el rol ${r}`);
  ok = ok && !faltanIds.length && !sinNivel.length;
}
const roles = paletas.reduce((n, [, p]) => n + Object.keys(p.roles).length, 0);
console.log(`sfx-db: ${db.count} sonidos · ${paletas.length} paletas (${roles} roles)${ok ? " · OK" : " · FALLA"}`);
process.exit(ok ? 0 : 1);
