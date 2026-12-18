#!/usr/bin/env node
/**
 * Arma los props de Plantilla-TalkingHeadAcento para un crudo.
 *
 *   node scripts/acento-props.mjs --voz studio/src/data/<pieza>.voz.json --media clientes/x/crudo.mp4 \
 *        [--matte clientes/x/matte] [--hasta 15.4] [--extra extra.json] [--out props.json]
 *
 * Toma las palabras de Whisper (salida de scripts/voz/transcribir.sh), las recorta en `--hasta` segundos si se pide,
 * elige las palabras de acento (las 14 más largas y distintas, de 6+ letras) y mezcla `--extra` encima (pill, stickers,
 * emojis, memes, textosDetras, insertos, colores…; `extra` puede ser el plan creativo ya validado). Los zooms salen solos
 * de las claves. `--matte` es la CARPETA de máscaras PNG que deja scripts/matte-persona.py. Con eso ya renderiza:
 *   cd studio && npx remotion render src/index.ts Plantilla-TalkingHeadAcento-vertical out/pieza.mp4 --props=props.json
 */
import { readFileSync, writeFileSync } from "node:fs";
import { armarProps, leerPalabras } from "./lib/acento.mjs";

const arg = (n) => (process.argv.includes(`--${n}`) ? process.argv[process.argv.indexOf(`--${n}`) + 1] : undefined);
const voz = arg("voz");
const media = arg("media");
if (!voz || !media) {
  console.error("uso: acento-props.mjs --voz voz.json --media ruta [--matte carpeta] [--hasta s] [--extra extra.json] [--out props.json]");
  process.exit(1);
}
const props = armarProps({
  palabras: leerPalabras(voz),
  media,
  matte: arg("matte") ?? "",
  hasta: arg("hasta") ? Number(arg("hasta")) : Infinity,
  extra: arg("extra") ? JSON.parse(readFileSync(arg("extra"), "utf8")) : {},
});
const out = arg("out") ?? "props.json";
writeFileSync(out, JSON.stringify(props, null, 2));
console.log(`${out}: ${props.palabras.length} palabras, ${props.claves.length} claves`);
