// Graba flujos de la app con el screencast de Chrome (fotogramas nítidos a 3x) y registra
// cada toque para dibujar el indicador en el tutorial.
// Uso (desde la raíz del repo de la app, con el servidor corriendo):
//   node <skill>/scripts/record.mjs <flows.mjs> [seccion,...] [--device phone|laptop] [--manual-login] [--config video.config.json] [--base URL]
// Salida: <out>/rec/<seccion>/frames/*.jpg, list.txt y taps.json. El MP4 lo arma frames2mp4.sh.
// Con --device laptop graba a 3024x1964 en <out>/rec/laptop/<seccion>/.
//
// El archivo de flujos exporta por defecto un objeto { nombre: async (kit) => {...} }.
// kit = { newPage(loggedIn), go(page, path), recorder(page, name) }. Ver flows.example.mjs.
import { chromium } from "@playwright/test";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { deviceProfile, dismiss, loadConfig, login, openSession, polish, readEnv } from "../../app-screenshots/scripts/lib.mjs";

const argv = process.argv.slice(2);
const opt = (name, def) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : def);
const positional = argv.filter((a, i) => !a.startsWith("--") && !(i > 0 && argv[i - 1].startsWith("--")));
const flowsFile = positional[0];
if (!flowsFile) throw new Error("Falta el archivo de flujos: node record.mjs tools/video/flows.mjs [seccion,...]");
const only = positional[1]?.split(",");
const cfg = loadConfig(opt("--config", "video.config.json"));
const app = cfg.app;
const base = opt("--base", app.baseUrl);
const vp = deviceProfile(cfg, argv);
const OUT = `${cfg.out}/rec/${vp.sub}`.replace(/\/$/, "");
const { width: W, height: H, scale: DSF } = vp;
const env = readEnv(app.login?.envFile);

// d3d11 solo existe en Windows; en Linux (servidor con Xvfb, sin GPU) Chromium usa su render por software
const GPU = [`--force-device-scale-factor=${DSF}`,
  ...(process.platform === "win32" ? ["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu-rasterization"]
    : ["--lang=es-CO", "--disable-features=Translate"])];
// --manual-login: una sola sesión persistente (<out>/.chrome-profile) iniciada a mano; todas las
// secciones usan pestañas de ese mismo navegador. Sin la opción: un contexto limpio por sección.
const MANUAL = argv.includes("--manual-login");
const shared = MANUAL ? await openSession(chromium, cfg, vp, { manual: true, headed: true, args: GPU }) : null;
if (MANUAL) await login(shared.page, app, base, null, { manual: true });

const sessions = shared ? [shared] : [];
async function newPage(loggedIn) {
  if (MANUAL) return shared.newPage();
  const s = await openSession(chromium, cfg, vp, { args: GPU });
  sessions.push(s);
  if (loggedIn && app.login) await login(s.page, app, base, env);
  return s.page;
}

async function go(page, path) {
  await page.goto(`${base}${path}`, { waitUntil: "load", timeout: 240000 });
  await page.waitForTimeout(2500);
  await dismiss(page, app);
  await polish(page, app);
  await page.waitForTimeout(400);
}

let current = null;

/** Contexto de grabación de una sección. */
function recorder(page, name) {
  const dir = `${OUT}/${name}`;
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(`${dir}/frames`, { recursive: true });
  const frames = [];
  const taps = [];
  let t0 = 0;
  let cdp;
  const rec = {
    page,
    async abort() {
      await cdp?.send("Page.stopScreencast").catch(() => {});
    },
    async start() {
      cdp = await page.context().newCDPSession(page);
      cdp.on("Page.screencastFrame", async (f) => {
        const i = frames.length;
        writeFileSync(`${dir}/frames/${String(i).padStart(5, "0")}.jpg`, Buffer.from(f.data, "base64"));
        frames.push(f.metadata.timestamp);
        await cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
      });
      await cdp.send("Page.startScreencast", { format: "jpeg", quality: 92, maxWidth: W * DSF, maxHeight: H * DSF });
      await page.waitForTimeout(300);
      t0 = frames[0] ?? Date.now() / 1000;
    },
    now() {
      return Date.now() / 1000 - t0;
    },
    /** Toca un elemento y guarda dónde (0..1) para el indicador de toque. */
    async tap(locator, label = "") {
      const el = typeof locator === "string" ? page.locator(locator).first() : locator.first();
      await el.scrollIntoViewIfNeeded({ timeout: 4000 }).catch(() => {});
      const box = await el.boundingBox({ timeout: 5000 }).catch(() => null);
      if (!box) throw new Error(`sin caja: ${label}`);
      taps.push({ t: this.now(), x: (box.x + box.width / 2) / W, y: (box.y + box.height / 2) / H, label });
      await page.waitForTimeout(260);
      await el.click({ timeout: 4000 });
    },
    async type(locator, text) {
      await this.tap(locator, "type");
      await page.keyboard.type(text, { delay: 55 });
    },
    /** Desplazamiento suave sobre el contenedor que realmente hace scroll. */
    async scroll(dy) {
      await page.evaluate((dy) => {
        const cands = [document.scrollingElement, ...document.querySelectorAll("main, div, section")];
        const el = cands.find((e) => e && e.scrollHeight > e.clientHeight + 40 &&
          (e === document.scrollingElement || /(auto|scroll)/.test(getComputedStyle(e).overflowY)));
        (el ?? document.scrollingElement).scrollBy({ top: dy, behavior: "smooth" });
      }, dy);
      await page.waitForTimeout(700);
    },
    async reveal(locator) {
      await (typeof locator === "string" ? page.locator(locator) : locator)
        .first().evaluate((e) => e.scrollIntoView({ behavior: "smooth", block: "center" }))
        .catch(() => {});
      await page.waitForTimeout(900);
    },
    async hold(ms) {
      await page.waitForTimeout(ms);
    },
    async polish() {
      await polish(page, app);
    },
    async stop() {
      await page.waitForTimeout(400);
      await cdp.send("Page.stopScreencast");
      // Fotogramas de tiempo variable -> lista concat con duraciones reales.
      const lines = [];
      for (let i = 0; i < frames.length; i++) {
        const d = i + 1 < frames.length ? frames[i + 1] - frames[i] : 0.5;
        lines.push(`file 'frames/${String(i).padStart(5, "0")}.jpg'`, `duration ${Math.max(d, 0.001).toFixed(4)}`);
      }
      lines.push(`file 'frames/${String(frames.length - 1).padStart(5, "0")}.jpg'`);
      writeFileSync(`${dir}/list.txt`, lines.join("\n"));
      const t0f = frames[0];
      writeFileSync(`${dir}/taps.json`, JSON.stringify(taps.map((t) => ({ ...t, t: +(t.t - (t0f - t0)).toFixed(3) })), null, 1));
      console.log("ok", name, frames.length, "fotogramas", taps.length, "toques");
    },
  };
  current = rec;
  return rec;
}

const flows = (await import(pathToFileURL(resolve(flowsFile)).href)).default;
for (const [name, fn] of Object.entries(flows)) {
  if (only && !only.includes(name)) continue;
  try {
    await fn({ newPage, go, recorder });
  } catch (e) {
    await current?.abort();
    console.log("FALLO", name, e.message.split("\n")[0]);
  }
  current = null;
}
for (const s of sessions) await s.close();
