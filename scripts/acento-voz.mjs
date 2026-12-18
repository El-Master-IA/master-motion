#!/usr/bin/env node
/**
 * Revisión de la transcripción de Whisper antes del plan creativo.
 *
 *   acento-voz.mjs frases voz.json                      una línea por frase: [inicio-fin] texto (para leerla y marcar errores)
 *   acento-voz.mjs corregir voz.json "va a=>voy a" ...  reemplaza secuencias de palabras CONSERVANDO los tiempos
 *        [--out otro.json]                              (sin --out sobrescribe voz.json; haz antes una copia pre.fix.voz.json)
 *   acento-voz.mjs solapes voz.json                     palabras que empiezan antes de que termine la anterior (> 20 ms)
 *
 * El texto de las frases es lo que ve el espectador en el subtítulo: Whisper confunde nombres y cifras ("va"/"voy",
 * "están"/"gastan"), y esos errores salen en pantalla. Corrige solo lo que se oye claramente distinto en el audio.
 * Reemplazo con distinto número de palabras: las nuevas se reparten el tramo de las viejas por partes iguales.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { frasesDe } from "./lib/acento.mjs";

const [, , cmd, ruta, ...resto] = process.argv;
const j = JSON.parse(readFileSync(ruta, "utf8"));
const palabras = j.words ?? j;
const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9ñ]+/g, "");

if (cmd === "frases") {
  console.log(frasesDe(palabras).join("\n"));
} else if (cmd === "solapes") {
  const m = palabras.slice(1).map((w, i) => [palabras[i], w]).filter(([a, b]) => b.start < a.end - 0.02);
  console.log(m.length ? m.map(([a, b]) => `${a.word} (${a.end}) pisa a ${b.word} (${b.start})`).join("\n") : "sin solapes");
} else if (cmd === "corregir") {
  const salida = resto.includes("--out") ? resto[resto.indexOf("--out") + 1] : ruta;
  const reglas = resto.filter((r) => r.includes("=>"));
  let n = 0;
  for (const regla of reglas) {
    const [de, a] = regla.split("=>").map((x) => x.trim().split(/\s+/));
    for (let i = 0; i + de.length <= palabras.length; i++) {
      if (!de.every((t, k) => norm(palabras[i + k].word) === norm(t))) continue;
      const ini = palabras[i].start;
      const fin = palabras[i + de.length - 1].end;
      const paso = (fin - ini) / a.length;
      const nuevas = a.map((t, k) => ({ word: t, start: Math.round((ini + k * paso) * 100) / 100, end: Math.round((ini + (k + 1) * paso) * 100) / 100 }));
      if (a.length === de.length) nuevas.forEach((w, k) => ((w.start = palabras[i + k].start), (w.end = palabras[i + k].end)));
      palabras.splice(i, de.length, ...nuevas);
      i += a.length - 1;
      n++;
    }
  }
  writeFileSync(salida, JSON.stringify(j, null, 1));
  console.log(`acento-voz: ${n} reemplazo(s) → ${salida}`);
} else {
  console.error("uso: acento-voz.mjs frases|corregir|solapes voz.json [\"a b=>c d\" ...]");
  process.exit(2);
}
