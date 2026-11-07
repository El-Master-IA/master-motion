// Capturas de pantallas de la app (texturas del teléfono 3D, mockups, tutoriales en imagen).
// Uso (desde la raíz del repo de la app, con el servidor corriendo):
//   node <skill>/scripts/capture.mjs [--device phone|laptop] [--config video.config.json] [--base URL] [--routes a,b,c] [--no-login] [--manual-login]
// Salida: <out>/screens/<ruta>.png (viewport) y <ruta>-full.png (página completa).
// Con --device laptop: <out>/screens/laptop/ a 3024x1964 (lo que lee blender-macbook-3d).
// Con --manual-login: abre Chrome visible en la página de ingreso, la persona inicia sesión a mano
// y la captura sigue sola; la sesión queda en <out>/.chrome-profile para las siguientes corridas.
// Requiere @playwright/test en el repo (npm i -D @playwright/test) y Chrome instalado.
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { deviceProfile, dismiss, loadConfig, login, openSession, polish, readEnv, slug } from "./lib.mjs";

const argv = process.argv.slice(2);
const opt = (name, def) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : def);
const cfg = loadConfig(opt("--config", "video.config.json"));
const app = cfg.app;
const base = opt("--base", app.baseUrl);
const routes = (opt("--routes") ?? cfg.routes.join(",")).split(",").filter(Boolean);
const vp = deviceProfile(cfg, argv);
const out = `${cfg.out}/screens/${vp.sub}`.replace(/\/$/, "");
mkdirSync(out, { recursive: true });

const manual = argv.includes("--manual-login");
const { page, close } = await openSession(chromium, cfg, vp, { manual, headed: manual });

if (manual) await login(page, app, base, null, { manual: true });
else if (!argv.includes("--no-login") && app.login) await login(page, app, base, readEnv(app.login.envFile));

for (const r of routes) {
  const name = slug(r);
  await page.goto(`${base}/${r.replace(/^\//, "")}`, { waitUntil: "load", timeout: 120000 }).catch(() => {});
  await page.waitForTimeout(2500);
  await dismiss(page, app);
  await polish(page, app);
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${out}/${name}.png` });
  // Versión larga para recorridos con scroll dentro de la pantalla.
  await page
    .screenshot({ path: `${out}/${name}-full.png`, fullPage: true, timeout: 20000 })
    .catch(() => console.log("sin full", name));
  console.log("ok", name, page.url());
}
await close();
