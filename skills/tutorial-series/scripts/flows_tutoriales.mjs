// Recorridos para app-flow-recorder generados desde los guion.json de una serie de tutoriales.
// Cada video es una sección (su id); cada paso deja una marca de tiempo en marks.json para
// cortar la grabación paso a paso al montar. Un paso que falla no detiene la grabación:
// queda en fallos.json para corregir su "acciones" en el guion.
// Uso (desde la raíz del repo):
//   SERIE=tools/video/tutoriales node <app-flow-recorder>/scripts/record.mjs \
//     <skill>/scripts/flows_tutoriales.mjs R0-01,M13-01 --device laptop --manual-login
// Acciones admitidas en guion.pasos[].acciones:
//   {"go"|"goto": "/app/ruta"} {"click": "texto o selector"} {"hover": "..."} {"fill": "selector", "value": "..."}
//   {"select": "selector", "value": "..." | "index": n} {"wait": ms} {"scroll": px} {"reveal": "selector"}
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SERIE = process.env.SERIE ?? "tools/video/tutoriales";
const cfg = JSON.parse(readFileSync(process.env.VIDEO_CONFIG ?? "video.config.json", "utf8"));
const REC = `${cfg.out}/rec/laptop`;

// Solo elementos visibles: muchos sistemas dejan copias ocultas de tablas, menús y botones (plantillas, otras pestañas)
const esCss = (s) => /^[#.\[:]|^\w+[#.\[ ]/.test(s);
const loc = (page, s) => (esCss(s) || s.startsWith("text=") ? page.locator(`${s} >> visible=true`) : page.locator(`text=${s} >> visible=true`));

/** Selector Chosen (jQuery): abre la lista y elige por texto (escribe y Enter) o por posición. */
async function chosen(r, page, sel, { value, index }) {
  await r.tap(page.locator(`${sel}_chosen .chosen-single, ${sel}_chosen .chosen-choices`).first(), sel);
  await r.hold(400);
  if (value !== undefined) {
    await page.keyboard.type(String(value), { delay: 60 });
    await r.hold(700);
    await page.keyboard.press("Enter");
  } else {
    const items = page.locator(`${sel}_chosen li.active-result`);
    const n = await items.count();
    if (!n) throw new Error(`${sel}: lista vacía`);
    await r.tap(items.nth(Math.min(index ?? 1, n - 1)), `${sel}[${index}]`);
  }
  await r.hold(600);
  // si quedó abierta (opción no encontrada), se cierra para no tapar lo que sigue
  if (await page.locator(`${sel}_chosen.chosen-with-drop`).count()) await page.keyboard.press("Escape");
}

async function accion(r, page, go, a) {
  if (a.go || a.goto) return go(page, a.go ?? a.goto);
  if (a.hover) return loc(page, a.hover).first().hover({ timeout: 4000 }).then(() => r.hold(600));
  if (a.wait) return r.hold(a.wait);
  if (a.key) return page.keyboard.press(a.key).then(() => r.hold(500));
  if (a.scroll) return r.scroll(a.scroll);
  if (a.reveal) return r.reveal(loc(page, a.reveal));
  if (a.click) return r.tap(loc(page, a.click), a.click);
  if (a.fill) return r.type(loc(page, a.fill), String(a.value ?? ""));
  if (a.select) {
    const el = page.locator(a.select).first();
    // Chosen (jQuery) pinta su propio control junto al select: #id -> #id_chosen
    if (a.select.startsWith("#") && (await page.locator(`${a.select}_chosen >> visible=true`).count())) return chosen(r, page, a.select, a);
    await r.tap(el, a.select);
    if (a.index !== undefined) return el.selectOption({ index: a.index });
    return el.selectOption({ label: a.value }).catch(() => el.selectOption(a.value));
  }
  throw new Error(`acción desconocida: ${JSON.stringify(a)}`);
}

/** Cuánto dura la narración de cada paso (timing.json de subs.py sync). Grabar DESPUÉS de la voz:
 * así cada paso se sostiene exactamente lo que se habla de él y el montaje no acelera ni congela. */
function duraciones(id, guion) {
  const f = join(SERIE, id, "timing.json");
  if (!existsSync(f)) return null;
  const ini = JSON.parse(readFileSync(f, "utf8")).inicios;
  const ns = (guion.pasos ?? []).map((p) => p.n);
  return Object.fromEntries(ns.map((n, i) => [n, (ini[`paso${ns[i + 1]}`] ?? ini.accion) - ini[`paso${n}`]]));
}

function seccion(id, guion) {
  return async ({ newPage, go, recorder }) => {
    const dur = duraciones(id, guion);
    if (!dur) console.log(`!! ${id}: sin timing.json (graba primero la voz y corre subs.py sync)`);
    const page = await newPage(true);
    // Datos de personas que replaceText no alcanza (listados de terceros, buscadores): se difuminan.
    // guion.difuminar = ["selector", ...]; por defecto, las celdas de las tablas de los módulos de terceros.
    const blur = guion.difuminar ?? (/^0?4-|terceros/.test(guion.modulo ?? "") ? ["table tbody td"] : []);
    if (blur.length) {
      await page.addInitScript((css) => {
        document.addEventListener("DOMContentLoaded", () => {
          const s = document.createElement("style");
          s.textContent = css;
          document.head.appendChild(s);
        });
      }, `${blur.join(",")}{filter:blur(6px)!important}`);
    }
    await go(page, guion.url ?? cfg.app.homePath ?? "/");
    const r = recorder(page, id);
    await r.start();
    await r.hold(1200);
    const marks = [];
    const fallos = [];
    for (const p of guion.pasos ?? []) {
      const t0 = r.now();
      marks.push({ n: p.n, t: +t0.toFixed(3) });
      for (const a of p.acciones ?? []) {
        try {
          // con la voz ya medida, las esperas de relleno sobran: el paso se completa abajo
          await accion(r, page, go, dur && a.wait > 1200 ? { wait: 800 } : a);
          await r.polish();
        } catch (e) {
          fallos.push({ paso: p.n, accion: a, error: e.message.split("\n")[0] });
          await r.hold(300);
        }
      }
      const falta = dur ? dur[p.n] - (r.now() - t0) : 1.5;
      if (dur && falta < -1) console.log(`!! ${id} paso ${p.n}: las acciones duran ${(-falta).toFixed(1)} s más que la voz`);
      await r.hold(Math.max(300, falta * 1000)); // sostener el paso hasta que termine su narración
    }
    marks.push({ n: "fin", t: +r.now().toFixed(3) });
    await r.stop();
    writeFileSync(join(REC, id, "marks.json"), JSON.stringify(marks, null, 1));
    writeFileSync(join(REC, id, "fallos.json"), JSON.stringify(fallos, null, 1));
    if (fallos.length) console.log(`!! ${id}: ${fallos.length} acciones fallaron (ver fallos.json)`);
    await page.close();
  };
}

const flows = {};
for (const id of readdirSync(SERIE)) {
  const f = join(SERIE, id, "guion.json");
  if (!id.startsWith("_") && existsSync(f)) flows[id] = seccion(id, JSON.parse(readFileSync(f, "utf8")));
}
export default flows;
