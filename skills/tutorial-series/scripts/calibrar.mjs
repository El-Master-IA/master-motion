// Calibración: abre la pantalla de cada guion en la app real y guarda lo que de verdad hay
// (botones, enlaces, campos y selects visibles, con texto, id y name) en <serie>/<id>/dom.json.
// Abre también las ventanas «Crear…» de la cabecera y las cierra con Escape: no guarda nada.
// Con dom.json, los agentes corrigen las "acciones" del guion sin tocar el navegador.
// Uso (desde la raíz del repo, sesión manual ya iniciada en el perfil):
//   NODE_PATH=<plugin>/node_modules SERIE=tools/video/tutoriales node <skill>/scripts/calibrar.mjs [id,id,...]
import { chromium } from "@playwright/test";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { deviceProfile, loadConfig, login, openSession, polish } from "../../app-screenshots/scripts/lib.mjs";

const SERIE = process.env.SERIE ?? "tools/video/tutoriales";
const only = process.argv[2]?.split(",");
const cfg = loadConfig(process.env.VIDEO_CONFIG ?? "video.config.json");
const vp = deviceProfile(cfg, ["--device", "laptop"]);
const s = await openSession(chromium, cfg, vp, { manual: true, headed: true });
await login(s.page, cfg.app, cfg.app.baseUrl, null, { manual: true });
const page = s.page;

/** Elementos interactivos visibles dentro de root (documento o la ventana abierta). */
const volcar = (root) => page.evaluate((rootSel) => {
  const base = rootSel ? [...document.querySelectorAll(rootSel)].find((m) => m.offsetParent) : document;
  if (!base) return [];
  const vis = (e) => !!(e.offsetWidth || e.offsetHeight) && getComputedStyle(e).visibility !== "hidden";
  return [...base.querySelectorAll("button, a, input, select, textarea, [role=button], .chosen-container")]
    .filter(vis).slice(0, 250).map((e) => ({
      tag: e.tagName.toLowerCase(), texto: (e.innerText || e.value || e.placeholder || e.title || "").trim().replace(/\s+/g, " ").slice(0, 70),
      id: e.id || undefined, name: e.getAttribute("name") || undefined, type: e.getAttribute("type") || undefined,
      opciones: e.tagName === "SELECT" ? [...e.options].slice(0, 15).map((o) => o.text.trim()) : undefined,
    })).filter((x) => x.texto || x.id || x.name);
}, root);

// Pantallas a calibrar: la de cada guion (-> <id>/dom.json) y toda otra URL que los guiones visiten
// con {"go": ...} (-> _dom/<url>.json), porque los flujos y la ruta pasan por pantallas sin carpeta propia.
const objetivos = [];
const vistas = new Set();
for (const id of readdirSync(SERIE)) {
  const f = join(SERIE, id, "guion.json");
  if (id.startsWith("_") || !existsSync(f) || (only && !only.includes(id))) continue;
  const g = JSON.parse(readFileSync(f, "utf8"));
  objetivos.push({ id, url: g.url ?? cfg.app.homePath, archivo: join(SERIE, id, "dom.json") });
  vistas.add(g.url);
  for (const p of g.pasos ?? []) for (const a of p.acciones ?? []) if (a.go) vistas.has(a.go) || objetivos.push({ go: a.go });
}
mkdirSync(join(SERIE, "_dom"), { recursive: true });
const extra = new Set();
for (const o of objetivos.filter((o) => o.go)) {
  if (vistas.has(o.go) || extra.has(o.go)) continue;
  extra.add(o.go);
  objetivos.push({ id: o.go, url: o.go, archivo: join(SERIE, "_dom", `${o.go.replace(/^\//, "").replace(/[/?=&]+/g, "_")}.json`) });
}

for (const { id, url, archivo } of objetivos.filter((o) => o.archivo)) {
  const out = { id, url, pagina: [], ventanas: {}, error: null };
  try {
    await page.goto(`${cfg.app.baseUrl}${url}`, { waitUntil: "load", timeout: 120000 });
    await page.waitForTimeout(3000);
    await polish(page, cfg.app);
    out.url_final = page.url().replace(cfg.app.baseUrl, "");
    out.pagina = await volcar(null);
    // Lo que abre un clic = lo que aparece nuevo en pantalla (sirve para cualquier tipo de modal o menú)
    const firma = (x) => `${x.tag}|${x.texto}|${x.id}|${x.name}`;
    const antes = new Set(out.pagina.map(firma));
    const nuevo = async () => (await volcar(null)).filter((x) => !antes.has(firma(x)));
    const cerrar = async () => {
      await page.keyboard.press("Escape");
      await page.waitForTimeout(700);
      await page.locator(".modal:visible .close, .modal:visible [data-dismiss=modal]").first().click({ timeout: 1500 }).catch(() => {});
      await page.waitForTimeout(500);
    };
    const crear = page.locator("button:visible, a:visible").filter({ hasText: /^\s*(\+\s*)?Crear/ });
    for (let i = 0; i < Math.min(await crear.count(), 2); i++) {
      const b = crear.nth(i);
      const t = (await b.innerText()).trim();
      await b.click({ timeout: 4000 }).catch(() => {});
      await page.waitForTimeout(2200);
      out.ventanas[t] = await nuevo();
      await cerrar();
    }
    // menú de acciones de la primera fila del listado
    const menu = page.locator("table tbody tr:visible .dropdown-toggle, table tbody tr:visible [data-toggle=dropdown]").first();
    if (await menu.count()) {
      await menu.click({ timeout: 4000 }).catch(() => {});
      await page.waitForTimeout(1200);
      out.menu_fila = await nuevo();
      await cerrar();
    }
  } catch (e) {
    out.error = e.message.split("\n")[0];
  }
  writeFileSync(archivo, JSON.stringify(out, null, 1));
  console.log(id, out.pagina.length, "elementos", Object.keys(out.ventanas).length, "ventanas", out.error ?? "");
}
await s.close();
