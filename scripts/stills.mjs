#!/usr/bin/env node
/**
 * Renderiza el still de cada preset (cuadro `still` de presets.manifest.json) en studio/out/stills/.
 * Uso: node scripts/stills.mjs [Id1,Id2,...]   — correr en servidor-casa (render pesado).
 */
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const studio = join(dirname(fileURLToPath(import.meta.url)), "..", "studio");
const manifest = JSON.parse(readFileSync(join(studio, "src/compositions/presets.manifest.json"), "utf8"));
const only = process.argv[2]?.split(",");
mkdirSync(join(studio, "out/stills"), { recursive: true });
let failed = 0;
for (const p of manifest.filter((m) => !only || only.includes(m.id))) {
  const out = `out/stills/${p.id}.png`;
  const r = spawnSync("npx", ["remotion", "still", "src/index.ts", `Preset-${p.id}-landscape`, out, `--frame=${p.still}`, "--log=error"], {
    cwd: studio,
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  if (r.status !== 0) failed++;
  console.log(`${r.status === 0 ? "ok   " : "FALLA"} ${p.id} → ${out}`);
}
process.exit(failed ? 1 : 0);
