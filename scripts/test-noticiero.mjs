#!/usr/bin/env node
/**
 * Pruebas del contrato de NoticieroYouTube (MM-02 y MM-05): cada regla del control rechaza lo que tiene que rechazar.
 *
 *   node scripts/test-noticiero.mjs                          corre las pruebas
 *   node scripts/test-noticiero.mjs --escribir-esquema       publica schemas/storyboard-noticiero.schema.json
 *   node scripts/test-noticiero.mjs --control <storyboard>   pasa un storyboard por el control y lista los hallazgos
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { LICENCIAS, LIMITES, controlar, recorteBroll, resolver, zStoryboard } from "../studio/src/compositions/noticiero/esquema.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const carpeta = join(root, "studio/src/compositions/noticiero");
const leer = (ruta) => JSON.parse(readFileSync(ruta, "utf8"));
const argv = process.argv.slice(2);

// ── Esquema publicado ───────────────────────────────────────────────────────────────────────────────────────────────
const { z } = createRequire(join(root, "studio/package.json"))("zod");
const rutaEsquema = join(root, "schemas/storyboard-noticiero.schema.json");
const esquemaJson = `${JSON.stringify(z.toJSONSchema(zStoryboard, { io: "input" }), null, 2)}\n`;
if (argv.includes("--escribir-esquema")) {
  mkdirSync(dirname(rutaEsquema), { recursive: true });
  writeFileSync(rutaEsquema, esquemaJson);
  console.log("escrito schemas/storyboard-noticiero.schema.json");
  process.exit(0);
}

// ── Un storyboard cualquiera por el control ─────────────────────────────────────────────────────────────────────────
if (argv.includes("--control")) {
  const hallazgos = controlar(leer(resolve(argv[argv.indexOf("--control") + 1])));
  for (const h of hallazgos) console.log(`${h.id}${h.bloque ? ` [${h.bloque}]` : ""}  ${h.msg}`);
  console.log(hallazgos.length ? `control: ${hallazgos.length} hallazgos` : "control: limpio");
  process.exit(hallazgos.length ? 1 : 0);
}

// ── Pruebas ─────────────────────────────────────────────────────────────────────────────────────────────────────────
const base = () => leer(join(carpeta, "ejemplo-60s.json"));
const ids = (s) => controlar(s).map((h) => h.id);
let fallos = 0;
let total = 0;
const prueba = (nombre, ok) => {
  total++;
  if (!ok) {
    console.log(`FALLA ${nombre}`);
    fallos++;
  }
};
/** Aplica un cambio al ejemplo y devuelve los ids de lo que rechaza el control. */
const con = (fn) => {
  const s = base();
  fn(s);
  return ids(s);
};
const plano = (s, bloque, tipo, n = 0) => s.bloques.find((b) => b.id === bloque).planos.filter((p) => p.tipo === tipo)[n];

// El ejemplo de 60 s.
const ejemplo = base();
const { total_f } = resolver(zStoryboard.parse(ejemplo));
prueba("MM-02 · el ejemplo pasa el control", controlar(ejemplo).length === 0);
prueba(`MM-02 · el ejemplo dura unos 60 s (${(total_f / 30).toFixed(1)} s)`, total_f / 30 >= 55 && total_f / 30 <= 65);
prueba("MM-02 · el ejemplo usa todos los planos que no necesitan geodatos", ["broll_video", "foto_kenburns", "captura", "cifra", "grafico", "frase", "rotulo"].every((t) => ejemplo.bloques.some((b) => b.planos.some((p) => p.tipo === t))));
prueba("MM-02 · 1920x1080 a 30 fps", LIMITES.ancho === 1920 && LIMITES.alto === 1080 && LIMITES.fps === 30);

// SI un broll_video trae desde y hasta ENTONCES se recorta y su audio va en silencio o bajo.
const broll = zStoryboard.parse(ejemplo).bloques.flatMap((b) => b.planos).filter((p) => p.tipo === "broll_video");
prueba("MM-02 · el broll se recorta en cuadros del clip", broll.every((p) => recorteBroll(p).desde_f === Math.round(p.desde * 30) && recorteBroll(p).hasta_f === Math.round(p.hasta * 30) && recorteBroll(p).hasta_f > recorteBroll(p).desde_f));
prueba("MM-02 · el audio del broll en silencio vale 0", broll.filter((p) => p.audio === "silencio").every((p) => recorteBroll(p).volumen === 0));
prueba("MM-02 · el audio del broll bajo no pasa de 0,15", broll.filter((p) => p.audio === "bajo").every((p) => recorteBroll(p).volumen > 0 && recorteBroll(p).volumen <= 0.15));
prueba("MM-02 · el broll sin audio declarado va en silencio", (() => {
  const s = base();
  delete plano(s, "apertura", "broll_video").audio;
  return recorteBroll(zStoryboard.parse(s).bloques[0].planos.find((p) => p.tipo === "broll_video")).volumen === 0;
})());
prueba("MM-02 · audio original a volumen normal se rechaza", con((s) => (plano(s, "apertura", "broll_video").audio = "normal")).includes("A-01"));
prueba("MM-02 · volumen del broll de 0,9 se rechaza", con((s) => {
  const p = plano(s, "resultados", "broll_video");
  p.audio = "bajo";
  p.volumen = 0.9;
}).includes("A-01"));
prueba("MM-02 · broll con hasta antes que desde se rechaza", con((s) => (plano(s, "apertura", "broll_video").hasta = 0.5)).includes("V-01"));
prueba("MM-02 · broll con un tramo más corto que el plano se rechaza", con((s) => (plano(s, "apertura", "broll_video").hasta = plano(s, "apertura", "broll_video").desde + 0.5)).includes("V-01"));
const fuenteComp = readFileSync(join(carpeta, "Noticiero.tsx"), "utf8");
prueba("MM-02 · la composición recorta con recorteBroll y no deja sonar el audio entero", fuenteComp.includes("recorteBroll(") && /trimBefore/.test(fuenteComp) && /trimAfter/.test(fuenteComp) && /volume=\{/.test(fuenteComp));

// SI una cifra o cita no está en ninguna fuente ENTONCES el control la rechaza.
prueba("MM-02 · cifra sin fuente se rechaza", con((s) => delete plano(s, "apertura", "cifra").fuente).includes("F-01"));
prueba("MM-02 · cifra con una fuente no declarada se rechaza", con((s) => (plano(s, "apertura", "cifra").fuente = "otra")).includes("F-01"));
prueba("MM-02 · cifra que no está en la fuente se rechaza", con((s) => (plano(s, "apertura", "cifra").valor = 99999)).includes("F-02"));
prueba("MM-02 · punto de un gráfico que no está en la fuente se rechaza", con((s) => (plano(s, "resultados", "grafico").serie[1].y = 12345)).includes("F-02"));
prueba("MM-02 · cita sin fuente se rechaza", con((s) => delete plano(s, "contexto", "frase").fuente).includes("F-01"));
prueba("MM-02 · cita que no aparece literal en la fuente se rechaza", con((s) => (plano(s, "contexto", "frase").texto = "Mercado Libre duplicó sus ganancias")).includes("F-03"));
prueba("MM-02 · palabra clave que no está en la cita se rechaza", con((s) => (plano(s, "contexto", "frase").clave = "inflación")).includes("F-03"));
prueba("MM-02 · cifra inventada en la locución se rechaza", con((s) => {
  const p = s.bloques[1].palabras.find((w) => w.texto === "10.750");
  p.texto = "99.999";
  s.bloques[1].planos.find((q) => q.ancla.palabra === "10.750").ancla.palabra = "99.999";
}).includes("F-04"));
prueba("MM-02 · cifra inventada en un rótulo se rechaza", con((s) => (plano(s, "apertura", "rotulo").texto = "Cae 99% hoy")).includes("F-04"));
prueba("MM-02 · una cifra pequeña de conteo («3 claves») no se pide a la fuente", !con((s) => (plano(s, "apertura", "rotulo").texto = "Las 3 claves")).includes("F-04"));
prueba("MM-02 · una cita literal con otras comillas y mayúsculas pasa", !con((s) => (plano(s, "contexto", "frase").texto = "«MERCADO LIBRE cedió margen operativo para ganar escala»")).includes("F-03"));

// SI un recurso real no trae crédito o su licencia no está en D-036 ENTONCES el control lo rechaza.
prueba("MM-02 · recurso real sin crédito se rechaza", con((s) => delete s.recursos[0].credito).includes("R-01"));
prueba("MM-02 · recurso real con crédito en blanco se rechaza", con((s) => (s.recursos[0].credito = "   ")).includes("R-01"));
prueba("MM-02 · recurso real sin licencia se rechaza", con((s) => delete s.recursos[0].licencia).includes("R-02"));
prueba("MM-02 · licencia fuera de D-036 se rechaza", ["getty", "all-rights-reserved", "youtube", "cc-by-nc", "ia", "fair-use"].every((l) => con((s) => (s.recursos[0].licencia = l)).includes("R-02")));
prueba("MM-02 · las 8 licencias de D-036 pasan el esquema", LICENCIAS.length === 8 && LICENCIAS.every((l) => !con((s) => (s.recursos[1].licencia = l)).includes("R-02")));
prueba("MM-02 · licencia oficial sin URL de origen se rechaza", con((s) => (s.recursos[0].licencia = "oficial")).includes("R-03"));
prueba("MM-02 · permiso escrito sin URL ni archivo se rechaza", con((s) => (s.recursos[0].licencia = "permiso-escrito")).includes("R-03"));
prueba("MM-02 · permiso escrito con archivo del permiso pasa", !con((s) => {
  s.recursos[0].licencia = "permiso-escrito";
  s.recursos[0].permiso = "permisos/bolsa.pdf";
}).includes("R-03"));
prueba("MM-02 · captura de un artículo con licencia de stock se rechaza (D-036)", con((s) => (s.recursos[2].licencia = "pexels")).includes("R-03"));
prueba("MM-02 · recurso usado y no declarado se rechaza", con((s) => (plano(s, "apertura", "broll_video").recurso = "no-existe")).includes("R-04"));
prueba("MM-02 · un video donde va una foto se rechaza", con((s) => (plano(s, "resultados", "foto_kenburns").recurso = "bolsa-generico")).includes("R-06"));
prueba("MM-02 · imagen de IA sin las tres confirmaciones se rechaza", con((s) => {
  s.recursos[1] = { origen: "ia", id: "oficinas-generico", tipo: "foto", archivo: "noticiero-ejemplo/oficinas-generico.jpg", descripcion: "x", credito: "Magnific", representa: "concepto", sin_personas_reales: false, sin_logos_ajenos: true, no_presenta_el_hecho: true };
}).includes("ESQ"));

// SI hay más de 1,5 s sin plano bajo la voz ENTONCES el control lo rechaza.
const huecoDe = (extra) => {
  const s = base();
  const b = s.bloques[0];
  const siguiente = b.palabras[b.planos[1].ancla.indice].ini;
  b.planos[0].dura_s = +(siguiente - b.palabras[b.planos[0].ancla.indice].ini - extra).toFixed(2);
  return ids(s);
};
prueba("MM-02 · un hueco de 1,4 s sin plano pasa", !huecoDe(1.4).includes("T-01"));
prueba("MM-02 · un hueco de 1,7 s sin plano se rechaza", huecoDe(1.7).includes("T-01"));
prueba("MM-02 · todo el bloque con un solo plano corto se rechaza", con((s) => {
  s.bloques[1].planos = [s.bloques[1].planos[0]];
  s.bloques[1].planos[0].dura_s = 3;
}).includes("T-01"));
prueba("MM-02 · la voz que sigue después del último plano se rechaza", con((s) => {
  const b = s.bloques[2];
  b.planos[b.planos.length - 1].dura_s = 0.5;
}).includes("T-01"));
prueba("MM-02 · un plano atado a una palabra que no existe se rechaza", con((s) => (s.bloques[0].planos[1].ancla.indice = 999)).includes("T-02"));
prueba("MM-02 · un plano atado a otra palabra (el guion cambió) se rechaza", con((s) => (s.bloques[0].planos[1].ancla.palabra = "otra")).includes("T-02"));
prueba("MM-02 · un plano que se sale del bloque se rechaza", con((s) => (s.bloques[0].planos[3].dura_s = 20)).includes("T-02"));
prueba("MM-02 · una palabra que empieza antes que la anterior se rechaza", con((s) => (s.bloques[0].palabras[5].ini = 0)).includes("T-03"));
prueba("MM-02 · un bloque más corto que su voz se rechaza", con((s) => (s.bloques[0].duracion_s = 5)).includes("T-03"));

// SI un rótulo tiene más de 6 palabras ENTONCES el control lo rechaza.
prueba("MM-02 · rótulo de 6 palabras pasa", !con((s) => (plano(s, "apertura", "rotulo").texto = "Menor valor desde abril de 2024")).includes("P-01"));
prueba("MM-02 · rótulo de 7 palabras se rechaza", con((s) => (plano(s, "apertura", "rotulo").texto = "El menor valor desde abril de 2024")).includes("P-01"));
prueba("MM-02 · el título de episodio y el cierre también cuentan sus palabras", con((s) => (plano(s, "resumen", "rotulo").texto = "Un resumen que no cabe en una cartela")).includes("P-01"));

// Bloques y locución.
prueba("MM-02 · el primer bloque tiene que ser la apertura", con((s) => (s.bloques[0].tipo = "nota")).includes("B-01"));
prueba("MM-02 · el último bloque tiene que ser el cierre", con((s) => (s.bloques[s.bloques.length - 1].tipo = "resumen")).includes("B-01"));
prueba("MM-02 · bloque de un tipo que no existe se rechaza", con((s) => (s.bloques[1].tipo = "anuncio")).includes("ESQ"));
prueba("MM-02 · locución pregrabada con tiempos estimados se rechaza", con((s) => (s.bloques[0].locucion = { proveedor: "pregrabada", wav: "voz/apertura.wav", tiempos: "estimados" })).includes("ESQ"));
prueba("MM-02 · locución pregrabada con wav y tiempos medidos pasa", controlar((() => {
  const s = base();
  s.bloques[0].locucion = { proveedor: "pregrabada", wav: "voz/apertura.wav", tiempos: "medidos" };
  return s;
})()).length === 0);
prueba("MM-02 · la música es por bloque y puede cambiar", ejemplo.bloques.every((b) => b.musica === null || typeof b.musica.id === "string"));
prueba("MM-02 · la música a más de 24 dB bajo la voz se rechaza", con((s) => (s.bloques[0].musica.db_bajo_voz = 30)).includes("ESQ"));
prueba("MM-02 · el storyboard no admite campos de más (colores, rutas)", !zStoryboard.safeParse({ ...ejemplo, colores: { acento: "#00FF00" } }).success);
prueba("MM-02 · el id con ruta se rechaza", con((s) => (s.id = "../fuera")).includes("ESQ"));
prueba("MM-02 · el archivo de un recurso no puede salir de su carpeta", con((s) => (s.recursos[0].archivo = "../../etc/passwd")).includes("ESQ"));

// Esquema publicado y registro.
prueba("MM-02 · schemas/storyboard-noticiero.schema.json está al día", existsSync(rutaEsquema) && readFileSync(rutaEsquema, "utf8") === esquemaJson);
const indice = readFileSync(join(root, "studio/src/compositions/index.ts"), "utf8");
prueba("MM-02 · NoticieroYouTube está registrado en horizontal", /id: "NoticieroYouTube"[^}]*formatos: \["horizontal"\]/.test(indice));
const PRESETS = ["EtiquetaBarra", "PanelFuente", "ResaltadoCaptura", "TarjetaCita", "GraficaLinea", "MapaRegiones", "TituloEpisodio", "CierreCreditos"];
const presets = readFileSync(join(carpeta, "presets.tsx"), "utf8");
const demos = readFileSync(join(carpeta, "demos.tsx"), "utf8");
for (const p of PRESETS) {
  prueba(`MM-05 · ${p} existe como preset`, new RegExp(`export const ${p}\\b`).test(presets));
  prueba(`MM-05 · ${p} tiene su demo registrada`, demos.includes(`id: "${p}"`) && indice.includes("demosNoticiero"));
}
prueba("MM-05 · la composición usa los presets de MM-05", ["EtiquetaBarra", "PanelFuente", "ResaltadoCaptura", "TarjetaCita", "GraficaLinea", "MapaRegiones", "TituloEpisodio", "CierreCreditos"].every((p) => fuenteComp.includes(`<${p}`)));

// SI se corre verify ENTONCES NotaVertical sigue en verde.
const nota = spawnSync(process.execPath, [join(root, "scripts/test-nota.mjs")], { cwd: root, encoding: "utf8" });
prueba("MM-02 · NotaVertical sigue en verde (scripts/test-nota.mjs)", nota.status === 0);

if (fallos) {
  console.log(`\ntest-noticiero: ${fallos} de ${total} pruebas fallan`);
  process.exit(1);
}
console.log(`test-noticiero: OK (${total} pruebas)`);
