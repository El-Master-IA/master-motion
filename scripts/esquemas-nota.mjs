#!/usr/bin/env node
/**
 * Publica como JSON Schema el contrato de NotaVertical, para quien lo consuma fuera de este repo (ai-news-factory).
 *   node scripts/esquemas-nota.mjs           escribe schemas/*.schema.json
 *   node scripts/esquemas-nota.mjs --check   sale 1 si están desactualizados
 */
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { zDireccion, zStoryboard } from "../studio/src/compositions/nota-vertical/esquema.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const { z } = createRequire(join(root, "studio/package.json"))("zod");
const dir = join(root, "schemas");
const check = process.argv.includes("--check");
const esquemas = { "direccion-video.schema.json": zDireccion, "storyboard-nota.schema.json": zStoryboard };

let viejos = 0;
mkdirSync(dir, { recursive: true });
for (const [nombre, esquema] of Object.entries(esquemas)) {
  const json = `${JSON.stringify(z.toJSONSchema(esquema, { io: "input" }), null, 2)}\n`;
  const ruta = join(dir, nombre);
  if (!check) writeFileSync(ruta, json);
  else if (!existsSync(ruta) || readFileSync(ruta, "utf8") !== json) {
    console.log(`desactualizado: schemas/${nombre}`);
    viejos++;
  }
}
console.log(viejos ? "esquemas-nota: corre node scripts/esquemas-nota.mjs" : `esquemas-nota: ${Object.keys(esquemas).length} esquemas al día`);
process.exit(viejos ? 1 : 0);
