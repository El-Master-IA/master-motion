#!/usr/bin/env node
/**
 * Checklist de cierre (kb/12 §3 paso 7): todo lo que tiene que pasar antes de mostrar o entregar.
 *
 *   node scripts/verify.mjs            tipos, linter, pruebas de las herramientas, KB y auditoría dinámica
 *   node scripts/verify.mjs --fast     sin auditoría dinámica (la que renderiza)
 *   node scripts/verify.mjs --genre vsl --comp MiVsl-vertical
 *                                      además audita esa composición con la densidad de su género
 *
 * Sale 1 en el primer paso que falle.
 */
import { spawnSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const argv = process.argv.slice(2);
const fast = argv.includes("--fast");
const passthrough = argv.filter((a) => a !== "--fast");
const node = process.execPath;
const s = (f) => join(root, "scripts", f);

const steps = [
  ["Tipos (tsc)", node, [join(root, "studio/node_modules/typescript/bin/tsc"), "--noEmit"], join(root, "studio")],
  ["Linter anti-look-IA", node, [s("lint-motion.mjs")]],
  ["Prueba del linter", node, [s("test-lint.mjs")]],
  ["KB con fuentes", node, [s("check-kb.mjs")]],
  ["DB de SFX y paleta", node, [s("sfx-db/check.mjs")]],
  ["Contrato de NotaVertical", node, [s("test-nota.mjs")]],
  ["Esquemas de NotaVertical", node, [s("esquemas-nota.mjs"), "--check"]],
  ...(fast
    ? []
    : [
        ["Prueba de la auditoría", node, [s("test-audit.mjs")]],
        ["Auditoría dinámica", node, [s("motion-audit.mjs"), ...passthrough]],
      ]),
];

for (const [name, cmd, args, cwd = root] of steps) {
  const t0 = Date.now();
  const r = spawnSync(cmd, args, { cwd, encoding: "utf8" });
  const secs = ((Date.now() - t0) / 1000).toFixed(1);
  if (r.status !== 0) {
    console.log(`FALLA ${name} (${secs} s)\n${r.stdout}${r.stderr}`);
    process.exit(1);
  }
  const last = (r.stdout.trim().split("\n").pop() || "ok").trim();
  console.log(`ok    ${name.padEnd(24)} ${secs.padStart(5)} s  ${last}`);
}
console.log("\nverify: todo en verde");
