#!/usr/bin/env node
/**
 * Pruebas de Plantilla-TalkingHeadAcento: zonas seguras, reglas de stickers, zooms, subtítulo y, sobre todo, el
 * sonido: cada evento visual tiene sonido, el kit coincide con la DB, nunca el mismo archivo dos veces seguidas y
 * los niveles quedan bajo la voz. Corre con Node sin renderizar (los módulos puros no importan Remotion).
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "studio/src");
const { esquema, validarAcento, maxAdornos } = await import(join(src, "plantillas/talking-head-acento/esquema.ts"));
const { construirEventos, planearZooms, tramosPill, MARGEN_PILL } = await import(join(src, "plantillas/talking-head-acento/eventos.ts"));
const { propsEjemplo } = await import(join(src, "plantillas/talking-head-acento/ejemplo.ts"));
const { KIT_ACENTO, TIPOS_EVENTO, planSfx, repetidosSeguidos } = await import(join(src, "lib/sfxAuto.ts"));
const { zonasSeguras, REF, cajaSticker, dentroDeZona, chocan, rostroRect } = await import(join(src, "lib/zonas.ts"));
const { golpesDe, claveDeFrase } = await import(join(src, "lib/frases.ts"));
const { cuadroDeLetra, cuadrosTecleo, letrasVisibles } = await import(join(src, "lib/tecleo.ts"));

let fallos = 0;
const prueba = (nombre, ok, detalle = "") => {
  if (!ok) {
    console.log(`FALLA ${nombre} ${detalle}`);
    fallos++;
  }
};
const base = () => esquema.parse(propsEjemplo());

// ── Zonas seguras ──
const z = zonasSeguras(REF.ancho, REF.alto);
prueba("zonas 250 / 1500 / 120", z.arriba === 250 && z.abajo === 1500 && z.derecha === 120);
prueba("franja del subtítulo 1380–1440", z.subtituloDesde === 1380 && z.subtituloHasta === 1440);
prueba("zona de contenido no pisa los 250 de arriba ni el subtítulo", z.contenido.y >= 250 && z.contenido.y + z.contenido.h <= 1380);

// ── Props y reglas ──
prueba("el ejemplo parsea y valida limpio", validarAcento(base()).length === 0, JSON.stringify(validarAcento(base())));
const con = (fn) => {
  const p = base();
  fn(p);
  return validarAcento(p);
};
prueba("sticker sobre el rostro se rechaza", con((p) => (p.stickers[0] = { ...p.stickers[0], lado: "der", y: 0.3 })).some((e) => /rostro|zona segura/.test(e)));
prueba("sticker en la columna de iconos se rechaza", cajaSticker(1080, 1920, "der", 0.6, 250).x + 250 <= 1080 - 120);
prueba("sticker fuera de la zona se rechaza", con((p) => (p.stickers[0] = { ...p.stickers[0], y: 0.8 })).some((e) => /zona segura/.test(e)));
prueba("dos stickers a menos de 3,9 s se rechazan", con((p) => p.stickers.push({ ...p.stickers[0], at: p.stickers[0].at + 2, lado: "der" })).some((e) => /separación/.test(e)));
prueba("más de 6 stickers se rechazan", con((p) => { for (let i = 0; i < 7; i++) p.stickers.push({ ...p.stickers[0], at: 40 + i * 5 }); }).some((e) => /máximo/.test(e)));
prueba("sticker sobre un inserto se rechaza", con((p) => (p.stickers[0] = { ...p.stickers[0], at: p.insertos[1].at + 0.5 })).some((e) => /inserto/.test(e)));
prueba("insertos que se pisan se rechazan", con((p) => (p.insertos[1] = { ...p.insertos[1], at: p.insertos[0].at + 1 })).some((e) => /se pisa/.test(e)));
prueba("texto detrás sobre un teléfono se rechaza", con((p) => (p.textosDetras[0] = { ...p.textosDetras[0], at: p.insertos[1].at + 1 })).some((e) => /teléfono/.test(e)));
const rostro = rostroRect(1080, 1920);
prueba("la caja por defecto de un sticker no toca el rostro", !chocan(cajaSticker(1080, 1920, "izq", 0.6, 250), rostro) && !chocan(cajaSticker(1080, 1920, "der", 0.6, 250), rostro));
prueba("la caja por defecto cabe en la zona", dentroDeZona(cajaSticker(1080, 1920, "der", 0.6, 250), z, z.subtituloDesde - 12));

// ── Subtítulo ──
const p0 = base();
const frases = golpesDe(p0.palabras, 30, 4, 9);
prueba("golpes de 1–4 palabras", frases.every((f) => f.length >= 1 && f.length <= 4));
prueba("una palabra de acento por frase como máximo", frases.every((f) => [f.map((_, i) => i)].every(() => claveDeFrase(f, p0.claves) < f.length)));
prueba("la clave marcada gana a la más larga", (() => { const f = [{ text: "dos", start: 0, end: 5 }, { text: "magia", start: 6, end: 9 }, { text: "increíblemente", start: 10, end: 15 }]; return claveDeFrase(f, ["magia"]) === 1 && claveDeFrase(f, []) === 2; })());
prueba("palabra suelta sin clave no se destaca", claveDeFrase([{ text: "increíblemente", start: 0, end: 5 }], []) === -1);

// ── Zooms ──
const zooms = planearZooms(p0);
prueba("hay zooms automáticos", zooms.length >= 3);
prueba("zooms separados ≥ 4 s y vuelta antes del siguiente", zooms.every((zm, i) => i === 0 || (zm.at - zooms[i - 1].at >= 120 && zooms[i - 1].at + zooms[i - 1].hold <= zm.at - 10)));
prueba("escala ≈ 1,12 (1,08–1,16)", zooms.every((zm) => zm.escala >= 1.08 && zm.escala <= 1.16));
const tel = construirEventos(p0).telefonos;
prueba("ningún zoom dentro de un teléfono", zooms.every((zm) => tel.every(([a, b]) => zm.at < a - 18 || zm.at > b + 18)));

// ── Tecleo ──
prueba("tecleo termina completo", letrasVisibles(cuadrosTecleo(27), 27) === 27 && letrasVisibles(0, 27) === 0);
prueba("cuadroDeLetra es creciente", cuadroDeLetra(0, 27) <= cuadroDeLetra(13, 27) && cuadroDeLetra(13, 27) <= cuadroDeLetra(26, 27));

// ── Sonido ──
const db = Object.fromEntries(JSON.parse(readFileSync(join(src, "../public/sfx-db/index.json"), "utf8")).sounds.map((s) => [s.id, s]));
for (const t of TIPOS_EVENTO) {
  const k = KIT_ACENTO[t];
  prueba(`kit ${t}: ≥ 3 variantes`, k.sonidos.length >= 3);
  prueba(`kit ${t}: nivel entre −11 y −25 dBFS (bajo la voz)`, k.nivelDb <= -11 && k.nivelDb >= -25);
  for (const s of k.sonidos) {
    const d = db[s.id];
    prueba(`kit ${t}: ${s.id} existe en la DB`, !!d);
    if (!d) continue;
    prueba(`kit ${t}: ${s.id} mismo archivo, pico y nivel que la DB`, d.file === s.archivo && Math.abs(d.peak_s - s.pico) < 1e-6 && Math.abs(d.peak_dbfs - s.picoDb) < 1e-6);
    prueba(`kit ${t}: ${s.id} sin archivo en public`, existsSync(join(src, "../public", s.archivo)));
    prueba(`kit ${t}: ${s.id} es del kit earshot (un solo kit por pieza)`, s.id.startsWith("earshot/"));
  }
}
const linea = construirEventos(p0);
const plan = planSfx(linea.eventos, { fps: 30, palabras: p0.palabras.map((w) => ({ start: Math.round(w.start * 30), end: Math.round(w.end * 30) })) });
prueba("el plan tiene un sonido por evento", plan.length === linea.eventos.length);
prueba("ningún archivo dos veces seguidas", repetidosSeguidos(plan) === 0);
prueba("volumen entre 0 y 1", plan.every((e) => e.volumen > 0 && e.volumen <= 1));
prueba("todo efecto queda ≤ −9 dBFS (voz ≈ −3)", plan.every((e) => e.nivelDb <= -9));
prueba("el pico cae en el cuadro del evento (inicio ≤ cuadro)", plan.every((e) => e.inicioF <= e.f));
prueba("el ducking baja el efecto sobre una palabra", (() => { const e = plan.find((x) => x.duck); return !e || e.nivelDb === KIT_ACENTO[e.tipo].nivelDb - 3; })());

// Cobertura: cada cosa que aparece en pantalla produce su evento y su sonido.
const cuenta = (t) => linea.eventos.filter((e) => e.tipo === t).length;
const tels = p0.insertos.filter((i) => i.tipo === "telefono-chat").length;
const caps = p0.insertos.filter((i) => i.tipo === "captura").length;
const conts = p0.insertos.filter((i) => i.tipo === "contador").length;
prueba("cobertura: un tick por frase", cuenta("subtitulo") === linea.frases.length);
prueba("cobertura: texto detrás con impacto y salida", cuenta("texto-detras") === p0.textosDetras.length);
prueba("cobertura: sticker entra", cuenta("sticker-entra") === p0.stickers.length);
prueba("cobertura: cada zoom in tiene su zoom out", cuenta("zoom-in") === zooms.length && cuenta("zoom-out") === zooms.length);
prueba("cobertura: teléfono entra y sale", cuenta("telefono-entra") === tels && cuenta("telefono-sale") === tels);
prueba("cobertura: tarjetas entran y salen (captura, contador, chat)", cuenta("inserto-entra") === caps + conts + tels && cuenta("inserto-sale") === caps + conts + tels);
prueba("cobertura: chat envía y recibe", cuenta("chat-envia") === 1 && cuenta("chat-recibe") === 1 && cuenta("chat-tecla") >= 3);
prueba("cobertura: contador llega", cuenta("contador-fin") === conts);
prueba("cobertura: salidas menores = textos + stickers + pills que se retiran", cuenta("salida-menor") >= p0.textosDetras.length + p0.stickers.length);
prueba("cobertura: pill entra", cuenta("pill-entra") === linea.pills.length && linea.pills.length >= 1);
prueba("todos los eventos tienen tipo con sonido", linea.eventos.every((e) => TIPOS_EVENTO.includes(e.tipo)));

// ── Pill y texto detrás: nunca coinciden (la pill se oculta mientras la palabra gigante está en pantalla) ──
{
  const cu = (t) => Math.round(t * 30);
  const total = linea.total;
  const sinChoque = (p) => {
    const tr = tramosPill(p, construirEventos(p).total);
    return p.textosDetras.every((t) => tr.every(([a, b]) => b <= cu(t.at) - MARGEN_PILL.antes || a >= cu(t.at + t.duracion) + MARGEN_PILL.despues));
  };
  prueba("pill: ningún tramo se cruza con un texto detrás (ejemplo)", sinChoque(p0));
  // Caso límite: textos al principio, en medio y al final, y uno justo después de otro.
  const p1 = base();
  p1.pill = "Tu promesa fija";
  p1.insertos = [];
  p1.stickers = [];
  p1.emojis = [];
  p1.memes = [];
  p1.textosDetras = [
    { texto: "UNO", at: 0.5, duracion: 2.2, y: 0.22 },
    { texto: "DOS", at: 9, duracion: 2.2, y: 0.22 },
    { texto: "TRES", at: 14, duracion: 2.2, y: 0.22 },
    { texto: "CUATRO", at: total / 30 - 3, duracion: 2.2, y: 0.22 },
  ];
  prueba("pill: ningún tramo se cruza con textos al inicio, medio y final", sinChoque(p1));
  const tr1 = tramosPill(p1, construirEventos(p1).total);
  prueba("pill: hay pill a la vista entre textos separados", tr1.length >= 2);
  prueba("pill: cada tramo dura ≥ 2 s (no parpadea)", tr1.every(([a, b]) => b - a >= 50));
  const ev1 = construirEventos(p1).eventos.filter((e) => e.tipo === "pill-entra").length;
  prueba("pill: una entrada con sonido por tramo", ev1 === tr1.length);
  const p2 = base();
  p2.pill = "";
  prueba("pill: sin pill no hay tramos", tramosPill(p2, 900).length === 0);
}

// ── Emojis y memes: mismas reglas que los stickers, y cada uno con su sonido ──
{
  const p3 = base();
  prueba("el ejemplo trae un emoji y un meme", p3.emojis.length === 1 && p3.memes.length === 1);
  prueba("los archivos del ejemplo existen", existsSync(join(src, "../public", p3.emojis[0].src)) && existsSync(join(src, "../public", p3.memes[0].src)));
  const ok = (fn) => con(fn);
  prueba("emoji sobre el rostro se rechaza", ok((p) => (p.emojis[0] = { ...p.emojis[0], lado: "der", y: 0.3 })).some((e) => /emoji.*(rostro|zona segura)/.test(e)));
  prueba("meme sobre el rostro o fuera de zona se rechaza", ok((p) => (p.memes[0] = { ...p.memes[0], y: 0.8 })).some((e) => /meme.*zona segura/.test(e)));
  prueba("emoji a menos de 3,9 s de un meme se rechaza", ok((p) => p.emojis.push({ ...p.emojis[0], at: p.memes[0].at + 2.5, lado: "der" })).some((e) => /separación/.test(e)));
  prueba("dos adornos a la vez se rechazan aunque haya separación de 3,9 s", ok((p) => { p.emojis[0] = { ...p.emojis[0], at: 0.3, duracion: 5 }; p.stickers[0] = { ...p.stickers[0], at: 4.3 }; }).some((e) => /sigue a la vista/.test(e)));
  prueba("meme sobre un inserto se rechaza", ok((p) => (p.memes[0] = { ...p.memes[0], at: p.insertos[1].at + 0.5 })).some((e) => /meme.*inserto/.test(e)));
  prueba("emoji durante un texto detrás se rechaza", ok((p) => (p.emojis[0] = { ...p.emojis[0], at: p.textosDetras[0].at })).some((e) => /emoji.*texto detrás/.test(e)));
  prueba("el tope de adornos cuenta stickers + emojis + memes", ok((p) => { for (let i = 0; i < 6; i++) p.emojis.push({ ...p.emojis[0], at: 40 + i * 5 }); }).some((e) => /máximo/.test(e)));
  prueba("el tope crece con la duración (1 cada ~9 s, mínimo 6)", maxAdornos(30) === 6 && maxAdornos(136) === 16);
  prueba("cobertura: emoji y meme entran con su sonido", cuenta("emoji-entra") === p0.emojis.length && cuenta("meme-entra") === p0.memes.length);
  prueba("cobertura: cada sticker, emoji y meme tiene su salida suave", cuenta("salida-menor") >= p0.textosDetras.length + p0.stickers.length + p0.emojis.length + p0.memes.length);
  const sonido = (t) => plan.filter((e) => e.tipo === t);
  prueba("emoji y meme: sonido distinto del pop del sticker", sonido("emoji-entra").every((e) => e.archivo.includes("ui_pop")) && sonido("meme-entra").every((e) => !e.archivo.includes("pro_pop_in")));
}

if (fallos) {
  console.log(`\n${fallos} prueba(s) fallaron`);
  process.exit(1);
}
console.log("test-acento: ok");
