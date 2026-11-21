#!/usr/bin/env node
/** Pruebas del contrato de NotaVertical: cada regla del criterio rechaza lo que tiene que rechazar. */
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { FORMATOS, VOCES, cifrasDe, zMarcaMedio, etiquetaVariante, validarContraDireccion, validarStoryboard, zDireccion, zStoryboard } from "../studio/src/compositions/nota-vertical/esquema.ts";

import { PROVEEDORES, desdeHabladas, emparejar, locutar, normalizarLectura, palabrasDesdeCaracteres, resolverVoz, vozRotativa, numeroATexto, tiemposEstimados } from "./voz/proveedor.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const base = () => JSON.parse(readFileSync(join(root, "studio/src/data/nota-vertical.ejemplo.json"), "utf8"));
const ids = (s) => validarStoryboard(zStoryboard.parse(s)).map((h) => h.id);
let fallos = 0;
const prueba = (nombre, ok) => {
  if (!ok) {
    console.log(`FALLA ${nombre}`);
    fallos++;
  }
};
const conCambio = (fn) => {
  const s = base();
  fn(s);
  return ids(s);
};

prueba("el ejemplo pasa limpio", ids(base()).length === 0);
prueba("cifras en español", cifrasDe("US$ 10.750 y 12,4% en 2024.").join() === "10750,12.4,2024");
prueba("N-06 cifra inventada en texto", conCambio((s) => (s.escenas[0].lineas[1] = "cae 19,9%")).includes("N-06"));
prueba("N-06 cifra inventada en valor", conCambio((s) => (s.escenas[1].valor = 99999)).includes("N-06"));
prueba("N-07 cita que no está en la nota", conCambio((s) => (s.escenas[1].cita = "Mercado Libre duplicó sus ganancias")).includes("N-07"));
prueba("N-02 gancho largo", conCambio((s) => (s.escenas[0].duracion_f = 120)).includes("N-02"));
prueba("N-02 sin titular primero", conCambio((s) => s.escenas.reverse()).includes("N-02"));
prueba("N-03 cierre corto", conCambio((s) => (s.escenas[5].duracion_f = 40)).includes("N-03"));
prueba("N-04 sin tiempo de lectura", conCambio((s) => (s.escenas[4].duracion_f = 40)).includes("N-04"));
prueba("N-05 demasiadas palabras", conCambio((s) => (s.escenas[4].texto = "una dos tres cuatro cinco seis siete ocho nueve diez once")).includes("N-05"));
prueba("N-08 ritmo plano", conCambio((s) => s.escenas.forEach((e) => (e.duracion_f = 96))).includes("N-08"));
prueba("N-09 composición repetida", conCambio((s) => (s.escenas[2] = { ...s.escenas[1] })).includes("N-09"));
prueba("N-10 relleno", conCambio((s) => (s.escenas[4].texto = "Descubre lo que pasó en Wall Street")).includes("N-10"));
prueba("N-11 resaltado ausente", conCambio((s) => (s.escenas[0].resaltar = ["Amazon"])).includes("N-11"));

// El storyboard no puede traer marca, rutas ni campos de más.
const inyectado = base();
inyectado.marca = { acento: "#00FF00" };
prueba("rechaza campos fuera de contrato", !zStoryboard.safeParse(inyectado).success);
const ruta = base();
ruta.musica = "../../etc/passwd";
prueba("rechaza una ruta como música", !zStoryboard.safeParse(ruta).success);
const idMalo = base();
idMalo.id = "../fuera";
prueba("rechaza un id con ruta", !zStoryboard.safeParse(idMalo).success);

const s = zStoryboard.parse(base());
const d = zDireccion.parse({ version: 1, medio: "ecn", nota: s.fuente, objetivo: "Explicar la caída", gancho: "La cifra primero", tono: "urgente", duracion_s: 22 });
prueba("dirección coherente", validarContraDireccion(s, d).length === 0);
prueba("D-03 duración distinta", validarContraDireccion(s, { ...d, duracion_s: 40 }).some((h) => h.id === "D-03"));
prueba("D-02 otra nota", validarContraDireccion(s, { ...d, nota: { ...d.nota, url: "https://ecomnoticias.com/otra/" } }).some((h) => h.id === "D-02"));

// Formatos, medios, voz y variante.
const muestra = (f) => JSON.parse(readFileSync(join(root, "examples/notas", `${f}.json`), "utf8"));
const de = (f, fn) => {
  const m = muestra(f);
  fn(m);
  return ids(m);
};
prueba("catálogo con 5 formatos o más", Object.keys(FORMATOS).length >= 5);
for (const f of Object.keys(FORMATOS)) {
  prueba(`muestra de ${f} limpia`, ids(muestra(f)).length === 0);
  prueba(`variante de ${f}`, etiquetaVariante(zStoryboard.parse(muestra(f))).startsWith(f));
}
prueba("F-01 formato sin su escena", de("collage", (m) => (m.escenas = m.escenas.filter((e) => e.tipo !== "collage"))).length > 0);
prueba("V-01 variante mal escrita", de("collage", (m) => (m.variante = "otra")).includes("V-01"));
const realSin = muestra("foto-protagonista");
realSin.medios[0] = { id: "tienda", archivo: "m/a.jpg", origen: "real", descripcion: "x", fuente: "ECN" };
prueba("real sin crédito no pasa el esquema", !zStoryboard.safeParse(realSin).success);
const iaSinConfirmar = muestra("foto-protagonista");
iaSinConfirmar.medios[0].sin_personas_reales = false;
prueba("IA sin confirmar no pasa el esquema", !zStoryboard.safeParse(iaSinConfirmar).success);
prueba("M-05 IA con rostro o logo", de("recorte", (m) => (m.medios[0].descripcion = "Retrato del presidente de la empresa")).includes("M-05"));
prueba("M-06 IA con nombre de la nota", de("collage", (m) => (m.medios[0].descripcion = "Una caja de Amazon")).includes("M-06"));
prueba("M-03 recorte sin alfa", de("recorte", (m) => (m.medios[0].recortado = false)).includes("M-03"));
prueba("M-04 medio sin usar", de("recorte", (m) => m.medios.push({ ...m.medios[0], id: "otro" })).includes("M-04"));
prueba("G-02 guion sin cita", de("foto-protagonista", (m) => (m.voz.guion[0].cita = "algo que no está")).includes("G-02"));
prueba("G-03 guion con cifra inventada", de("foto-protagonista", (m) => (m.voz.guion[3].texto = "La meta es 95 % más ventas.")).includes("G-03"));
prueba("el video funciona sin voz", muestra("recorte").voz === null);
const ecn = zMarcaMedio.parse(JSON.parse(readFileSync(join(root, "studio/src/marca/medios/ecn.json"), "utf8")));
prueba("voz fuera del catálogo del medio", resolverVoz("alexander-clon", ecn.voces) === null);
prueba("6 voces de ElevenLabs del medio, 3 y 3", Object.values(ecn.voces).filter((v) => v.proveedor === "elevenlabs").length === 6 && Object.values(ecn.voces).filter((v) => v.genero === "masculina").length === 3);
prueba("rotación entre las 6", new Set([0, 1, 2, 3, 4, 5].map((n) => vozRotativa(ecn.voces, n))).size === 6);
prueba("respaldo local", resolverVoz(ecn.respaldo_voz, ecn.voces)?.proveedor === "kokoro");
prueba("rotación estable", [0, 1, 2, 3].map((n) => vozRotativa(ecn.voces, n, "femenina")).join() === "eleven-f1,eleven-f2,eleven-f3,eleven-f1");
prueba("la voz va en la variante", etiquetaVariante({ ...zStoryboard.parse(muestra("foto-protagonista")), voz: { voz: "eleven-f2", estilo: "sobrio", guion: [] } }).includes("|eleven-f2|"));
prueba("número a palabras", numeroATexto(1530) === "mil quinientos treinta" && numeroATexto(21) === "veintiuno");
prueba("cifras al hablar", normalizarLectura("cae 12,4% y US$ 1.530").hablado === "cae doce coma cuatro por ciento y mil quinientos treinta dólares");
prueba("millones de dólares", normalizarLectura("ingresos de $2,185 millones").hablado.endsWith("dos mil ciento ochenta y cinco millones de dólares"));
const lect = normalizarLectura("Sube 30 % hoy");
const t = tiemposEstimados(lect.tokens, 2);
prueba("tiempos crecientes y dentro del audio", t.every((w, i) => w.end > w.start && (i === 0 || w.start >= t[i - 1].start)) && Math.abs(t[t.length - 1].end - 2) < 0.01);
prueba("hay doble y proveedor real", Boolean(PROVEEDORES.doble && PROVEEDORES.kokoro) && Object.values(VOCES).every((v) => PROVEEDORES[v.proveedor]));
const sfxDb = new Set(JSON.parse(readFileSync(join(root, "studio/public/sfx-db/index.json"), "utf8")).sounds.map((x) => x.id));
for (const f of readdirSync(join(root, "studio/src/marca/paletas"))) {
  const pal = JSON.parse(readFileSync(join(root, "studio/src/marca/paletas", f), "utf8"));
  for (const [r, id] of Object.entries(pal.roles)) prueba(`paleta ${f}: ${r} existe en sfx-db`, sfxDb.has(id));
}

const oidas = [" Cae", " 12", ",4", "%", " y", " $1,530."].map((word, i) => ({ word, start: i, end: i + 1 }));
const par = emparejar(normalizarLectura("Cae 12,4% y US$ 1.530.").tokens, oidas);
prueba("alineación con Whisper", par !== null && par[1].start === 1 && par[1].end === 4 && par[4].start === 5);
prueba("alineación que no cuadra cae a estimada", emparejar(normalizarLectura("otra cosa").tokens, oidas) === null);

// ElevenLabs con un fetch doble: comprueba la llamada y los tiempos sin tocar la red.
{
  const { mkdtempSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const dir = mkdtempSync(join(tmpdir(), "nota-voz-"));
  const hablado = normalizarLectura("Sube 30 % hoy").hablado;
  const chars = [...hablado];
  let pedido = null;
  const fetchDoble = async (url, init) => {
    pedido = { url, init };
    return {
      ok: true,
      json: async () => ({
        audio_base64: Buffer.alloc(24000 * 2).toString("base64"),
        alignment: { characters: chars, character_start_times_seconds: chars.map((_, i) => i * 0.05), character_end_times_seconds: chars.map((_, i) => i * 0.05 + 0.05) },
      }),
    };
  };
  const r = await locutar({ texto: "Sube 30 % hoy", voz: "eleven-f1", estilo: "sobrio", wav: join(dir, "e.wav"), catalogo: ecn.voces, opciones: { fetchImpl: fetchDoble, clave: "llave-de-prueba" } });
  prueba("elevenlabs: voz e id correctos", pedido.url.includes("/v1/text-to-speech/kkVq6PNERLu5ZPsq0Xqv/with-timestamps") && pedido.init.headers["xi-api-key"] === "llave-de-prueba");
  prueba("elevenlabs: tiempos del proveedor", r.alineacion === "proveedor" && r.palabras.length === 4 && r.palabras[1].word === "30" && Math.abs(r.duracion - 1) < 0.01);
  const sinLlave = await locutar({ texto: "Hola", voz: "eleven-f1", estilo: "sobrio", wav: join(dir, "f.wav"), catalogo: { ...ecn.voces, doble: { proveedor: "doble", id: "doble", nombre: "Doble", genero: "prueba" } }, respaldo: "doble", opciones: { clave: "" } });
  prueba("sin llave entra el respaldo y se registra", sinLlave.voz_usada === "doble" && /ELEVENLABS_API_KEY/.test(sinLlave.motivo_respaldo));
  prueba("alineación por caracteres", desdeHabladas(normalizarLectura("Hola mundo").tokens, palabrasDesdeCaracteres({ characters: [..."hola mundo"], character_start_times_seconds: [...Array(10).keys()], character_end_times_seconds: [...Array(10).keys()].map((x) => x + 1) }))[1].start === 5);
}

console.log(fallos ? `test-nota: ${fallos} fallos` : "test-nota: OK");
process.exit(fallos ? 1 : 0);
