#!/usr/bin/env node
/**
 * Línea de tiempo de una pieza de Plantilla-TalkingHeadAcento como JSON (para scripts/acento-qa.py y para mirarla):
 *   node scripts/acento-linea.mjs props.json > linea.json
 * Lleva zooms, teléfonos, pills, textos detrás, adornos (stickers, emojis, memes), eventos y el plan de sonido
 * (archivo y nivel de cada efecto). Los tiempos van en segundos; los eventos y el plan, también en cuadros (`f`).
 */
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const src = join(resolve(dirname(fileURLToPath(import.meta.url)), ".."), "studio/src");
const { esquema, validarAcento } = await import(join(src, "plantillas/talking-head-acento/esquema.ts"));
const { construirEventos, MARGEN_PILL } = await import(join(src, "plantillas/talking-head-acento/eventos.ts"));
const { planSfx } = await import(join(src, "lib/sfxAuto.ts"));

const p = esquema.parse(JSON.parse(readFileSync(process.argv[2], "utf8")));
const l = construirEventos(p);
const s = (f) => Math.round((f / 30) * 1000) / 1000;
const plan = planSfx(l.eventos, { fps: 30, palabras: p.palabras.map((w) => ({ start: Math.round(w.start * 30), end: Math.round(w.end * 30) })), nivelDb: p.sfx.nivelDb });
const adorno = (tipo) => (a) => ({ tipo, src: a.src, at: a.at, fin: a.at + a.duracion, lado: a.lado, y: a.y, ancho: a.ancho });
console.log(
  JSON.stringify({
    total: l.total,
    segundos: s(l.total),
    problemas: validarAcento(p),
    margenPill: MARGEN_PILL,
    zooms: l.zooms.map((z) => ({ at: s(z.at), fin: s(z.at + z.hold + 6), escala: z.escala })),
    telefonos: l.telefonos.map(([a, b]) => [s(a), s(b)]),
    pills: l.pills.map(([a, b]) => [s(a), s(b)]),
    textos: p.textosDetras.map((t) => ({ texto: t.texto, at: t.at, fin: t.at + t.duracion })),
    adornos: [...p.stickers.map(adorno("sticker")), ...p.emojis.map(adorno("emoji")), ...p.memes.map(adorno("meme"))].sort((a, b) => a.at - b.at),
    eventos: l.eventos,
    plan: plan.map((e) => ({ f: e.f, tipo: e.tipo, id: e.id, archivo: e.archivo, inicioF: e.inicioF, nivelDb: e.nivelDb, duck: e.duck })),
  }),
);
