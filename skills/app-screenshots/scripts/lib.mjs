// Utilidades compartidas por capture.mjs y record.mjs (app-flow-recorder las importa desde aquí).
import { existsSync, readFileSync } from "node:fs";

export function loadConfig(file) {
  if (!existsSync(file)) throw new Error(`No existe ${file}. Copia video.config.example.json (skill video-director) a la raíz del repo.`);
  return JSON.parse(readFileSync(file, "utf8"));
}

/** Lee un .env sin imprimirlo. La contraseña nunca va en el config ni en el chat. */
export function readEnv(file) {
  const env = { ...process.env };
  if (!file || !existsSync(file)) return env;
  for (const l of readFileSync(file, "utf8").split(/\r?\n/)) {
    if (!l.includes("=") || l.trim().startsWith("#")) continue;
    env[l.slice(0, l.indexOf("=")).trim()] = l.slice(l.indexOf("=") + 1).trim().replace(/^"|"$/g, "");
  }
  return env;
}

/** Perfil del dispositivo: "phone" (iPhone 393x852 @3x = 1179x2556) o "laptop"
 * (MacBook Pro 14": 1512x982 @2x = 3024x1964, el panel exacto de blender-macbook-3d).
 * Se elige con --device; si no, cfg.device; si no, phone. app.viewport sigue valiendo para phone. */
export function deviceProfile(cfg, argv) {
  const name = argv.includes("--device") ? argv[argv.indexOf("--device") + 1] : cfg.device ?? "phone";
  const vps = cfg.app.viewports ?? {};
  if (name === "laptop") {
    const vp = vps.laptop ?? { width: 1512, height: 982, scale: 2 };
    return { name, ...vp, isMobile: false, hasTouch: false, sub: "laptop/" };
  }
  if (name !== "phone") throw new Error(`--device ${name}: usa phone o laptop`);
  const vp = vps.phone ?? cfg.app.viewport ?? { width: 393, height: 852, scale: 3 };
  return { name, ...vp, isMobile: true, hasTouch: true, sub: "" };
}

export const slug =(r) => r.replace(/^\//, "").replace(/[/?=&]+/g, "_") || "home";

/** Cookies (opción más privada) y avisos emergentes que tapan la pantalla. */
export async function dismiss(page, app) {
  for (const t of app.dismissText ?? []) await page.getByText(t).first().click({ timeout: 1200 }).catch(() => {});
  for (const name of app.dismissButtons ?? []) {
    await page.getByRole("button", { name, exact: true }).first().click({ timeout: 600 }).catch(() => {});
  }
}

/** Datos de demostración: nombres de ejemplo en vez de la cuenta dev y sin tarjetas vacías.
 * app.hideSelectors: elementos que no deben salir (banners, avisos de la cuenta).
 * app.hideScrollbars (por defecto true): sin barras de desplazamiento en la captura. */
export async function polish(page, app) {
  await page.evaluate(
    ({ replaceText, replaceInputs, hide, hideSelectors, hideScrollbars }) => {
      let st = document.getElementById("avs-polish");
      if (!st) {
        st = document.createElement("style");
        st.id = "avs-polish";
        document.head.appendChild(st);
      }
      st.textContent =
        (hideSelectors.length ? `${hideSelectors.join(",")}{display:none!important}` : "") +
        (hideScrollbars ? "*::-webkit-scrollbar{width:0!important;height:0!important}*{scrollbar-width:none!important}" : "");
      const res = replaceText.map(([a, b]) => [new RegExp(a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), b]);
      const fix = (n) => {
        for (const [re, b] of res) {
          re.lastIndex = 0;
          if (re.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(re, b);
        }
      };
      const fixTree = (root) => {
        const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        for (let n; (n = walk.nextNode()); ) fix(n);
      };
      fixTree(document.body);
      // Contenido que llega después (respuestas de chat, tablas que cargan solas): se reemplaza
      // en el mismo instante en que aparece, para que ningún fotograma muestre el dato real.
      if (res.length && !window.__avsObserver) {
        window.__avsObserver = new MutationObserver((muts) => {
          for (const m of muts) {
            if (m.type === "characterData") fix(m.target);
            for (const node of m.addedNodes) node.nodeType === 3 ? fix(node) : node.nodeType === 1 && fixTree(node);
          }
        });
        window.__avsObserver.observe(document.body, { childList: true, subtree: true, characterData: true });
      }
      for (const inp of document.querySelectorAll("input")) {
        for (const [a, b] of replaceInputs) if (inp.value === a) inp.value = b;
      }
      const route = location.pathname.replace(/^\//, "");
      if (hide && hide.routes.some((r) => route.startsWith(r))) {
        for (const grid of document.querySelectorAll(hide.gridSelector)) {
          for (const card of grid.children) {
            const img = card.querySelector("img");
            const lines = (card.innerText ?? "").split("\n").map((s) => s.trim()).filter(Boolean);
            if (!(img && img.naturalWidth > 0) || lines.length < (hide.minLines ?? 2)) card.style.display = "none";
          }
        }
      }
    },
    {
      replaceText: app.replaceText ?? [],
      replaceInputs: app.replaceInputs ?? [],
      hide: app.hideEmptyCards ?? null,
      hideSelectors: app.hideSelectors ?? [],
      hideScrollbars: app.hideScrollbars ?? true,
    },
  );
}

/** Navegador + página. Con manual, usa un perfil persistente (<out>/.chrome-profile) para que
 * la sesión iniciada a mano sirva en las siguientes corridas; headed muestra la ventana. */
export async function openSession(chromium, cfg, vp, { manual = false, headed = false, args = [] } = {}) {
  const app = cfg.app;
  const opts = {
    ...(existsSync(app.chrome ?? "") ? { executablePath: app.chrome } : {}),
    headless: !headed,
    args,
  };
  const ctxOpts = {
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: vp.scale,
    isMobile: vp.isMobile,
    hasTouch: vp.hasTouch,
    colorScheme: app.colorScheme ?? "dark",
    locale: app.locale ?? "es-CO",
    ...(app.geolocation ? { geolocation: app.geolocation, permissions: ["geolocation", "notifications"] } : {}),
  };
  if (manual) {
    const ctx = await chromium.launchPersistentContext(app.profileDir ?? `${cfg.out}/.chrome-profile`, { ...opts, ...ctxOpts });
    const page = ctx.pages()[0] ?? (await ctx.newPage());
    return { ctx, page, newPage: () => ctx.newPage(), close: () => ctx.close() };
  }
  const browser = await chromium.launch(opts);
  const ctx = await browser.newContext(ctxOpts);
  return { ctx, page: await ctx.newPage(), newPage: () => ctx.newPage(), close: () => browser.close() };
}

/** Preferencias de la cuenta que deben quedar puestas antes de capturar, p. ej. el tema oscuro:
 * app.setup = [{ "unless": "body.tema-dark", "click": "#tema_light_dark" }]. Se guardan en la cuenta. */
async function setup(page, app) {
  for (const s of app.setup ?? []) {
    if (await page.locator(s.unless).count()) continue;
    await page.locator(s.click).first().click({ timeout: 8000 }).catch((e) => console.log("setup", s.click, e.message.split("\n")[0]));
    await page.waitForTimeout(2000);
  }
}

/** Con { manual: true } no escribe credenciales: abre la página de ingreso y espera (hasta 10 min)
 * a que la persona inicie sesión. Si el perfil ya tiene sesión, sigue de largo. */
export async function login(page, app, base, env, { manual = false } = {}) {
  const L = app.login;
  if (manual) {
    const home = `${base}${app.homePath ?? "/"}`;
    await page.goto(home, { waitUntil: "load", timeout: 120000 }).catch(() => {});
    const inLogin = () => new URL(page.url()).pathname.startsWith(L.leavePathPrefix ?? L.path);
    if (!inLogin() && app.homePath) return setup(page, app);
    if (!inLogin()) await page.goto(`${base}${L.path}`, { waitUntil: "load", timeout: 120000 });
    console.log(">> Inicia sesión en la ventana de Chrome que se abrió. Espero hasta 10 minutos…");
    await page.waitForURL((u) => !u.pathname.startsWith(L.leavePathPrefix ?? L.path), { timeout: 600000 });
    await page.waitForTimeout(2500);
    console.log(">> Sesión iniciada:", page.url());
    if (app.homePath) await page.goto(home, { waitUntil: "load", timeout: 120000 }).catch(() => {});
    return setup(page, app);
  }
  await page.goto(`${base}${L.path}`, { waitUntil: "load", timeout: 120000 });
  await page.waitForTimeout(1500);
  await dismiss(page, app);
  await page.fill(L.emailSelector, L.email);
  await page.fill(L.passwordSelector, env[L.passwordEnv] ?? "");
  await page.click(L.submitSelector);
  await page.waitForURL((u) => !u.pathname.startsWith(L.leavePathPrefix ?? L.path), { timeout: 30000 });
}
