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
import { LICENCIAS, LIMITES, MEDIOS_REGISTRADOS, PREFIJOS, valoresConUnidad, SUFIJOS, UNIDADES, CREDITOS_MAX, cargarStoryboard, controlar, lecturasCifras, problemasDeCifras, recorteBroll, resolver, tramosVisibles, trozosSubtitulo, zStoryboard } from "../studio/src/compositions/noticiero/esquema.ts";
import { CAJAS, FUENTES_ESTUDIO, FUENTES_POR_MEDIO, ZONA, ajustarA, colorLegible, contraste, fondoPildora, anchoEjeGrafico, anchoTexto, formatoCifra, letraDe, unidadAparte } from "../studio/src/compositions/noticiero/medida.ts";
import { SFX_NOTICIERO } from "../studio/src/compositions/noticiero/sonido-noticiero.ts";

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
const presets = readFileSync(join(carpeta, "presets.tsx"), "utf8");
const demos = readFileSync(join(carpeta, "demos.tsx"), "utf8");
const fuenteComp = readFileSync(join(carpeta, "Noticiero.tsx"), "utf8");
prueba("MM-02 · la composición recorta con recorteBroll y no deja sonar el audio entero", fuenteComp.includes("recorteBroll(") && /trimBefore/.test(fuenteComp) && /trimAfter/.test(fuenteComp) && /volume=\{/.test(fuenteComp));

// SI una cifra o cita no está en ninguna fuente ENTONCES el control la rechaza.
prueba("MM-02 · cifra sin fuente se rechaza", con((s) => delete plano(s, "apertura", "cifra").fuente).includes("F-01"));
prueba("MM-02 · cifra con una fuente no declarada se rechaza", con((s) => (plano(s, "apertura", "cifra").fuente = "otra")).includes("F-01"));
prueba("MM-02 · cifra que no está en la fuente se rechaza", con((s) => (plano(s, "apertura", "cifra").valor = 99999)).includes("F-02"));
prueba("MM-02 · punto de un gráfico que no está en la fuente se rechaza", con((s) => (plano(s, "resultados", "grafico").serie[1].y = 12345)).includes("F-02"));
prueba("MM-02 · cita sin fuente se rechaza", con((s) => delete plano(s, "contexto", "frase").fuente).includes("F-01"));
prueba("MM-02 · cita que no aparece literal en la fuente se rechaza", con((s) => (plano(s, "contexto", "frase").texto = "Tienda Andina duplicó sus ganancias")).includes("F-03"));
prueba("MM-02 · palabra clave que no está en la cita se rechaza", con((s) => (plano(s, "contexto", "frase").clave = "inflación")).includes("F-03"));
prueba("MM-02 · cifra inventada en la locución se rechaza", con((s) => {
  const p = s.bloques[1].palabras.find((w) => w.texto === "10.750");
  p.texto = "99.999";
  s.bloques[1].planos.find((q) => q.ancla.palabra === "10.750").ancla.palabra = "99.999";
}).includes("F-04"));
prueba("MM-02 · cifra inventada en un rótulo se rechaza", con((s) => (plano(s, "apertura", "rotulo").texto = "Cae 99% hoy")).includes("F-04"));
prueba("MM-02 · una cifra pequeña de conteo («3 claves») no se pide a la fuente", !con((s) => (plano(s, "apertura", "rotulo").texto = "Las 3 claves")).includes("F-04"));
prueba("MM-02 · una cita literal con otras comillas y mayúsculas pasa", !con((s) => (plano(s, "contexto", "frase").texto = "«TIENDA ANDINA cedió margen operativo para ganar escala»")).includes("F-03"));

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

// Cifras inventadas: solo se exime el entero suelto de 0 a 10; todo lo demás se verifica con su escala (revisión de c53f7ba).
const rotulo = (texto) => con((s) => (plano(s, "apertura", "rotulo").texto = texto));
for (const falso of ["9 millones", "10 mil millones", "Cae 8%", "9 de cada 10", "Son 1,000", "Son 5,000", "Son 9,000,000", "Cifra 1.2.3.4", "US$ 99 millones", "cien millones", "quince por ciento", "nueve de cada diez", "nueve millones"]) {
  prueba(`MM-02 · «${falso}» se rechaza como cifra inventada`, rotulo(falso).includes("F-04"));
}
for (const bueno of ["Las 3 claves", "Cae 12,4%", "US$ 1.530", "Menor valor desde abril de 2024", "10.750 millones", "448 millones"]) {
  prueba(`MM-02 · «${bueno}» sí está en la fuente o es un entero suelto`, !rotulo(bueno).includes("F-04"));
}
prueba("MM-02 · problemasDeCifras no filtra en silencio lo que no se puede leer", problemasDeCifras("1.2.3.4", new Set()).length === 1 && problemasDeCifras("9,000,000", new Set()).length === 1);
prueba("MM-02 · «9 millones» se compara como 9000000, no como 9", problemasDeCifras("9 millones", new Set([9])).length === 1 && problemasDeCifras("9 millones", new Set([9e6])).length === 0);
prueba("MM-02 · el título del bloque verifica sus cifras", con((s) => (s.bloques[0].titulo = "Cae 77%")).includes("F-04"));
prueba("MM-02 · el título y las etiquetas de año de un gráfico verifican sus cifras", con((s) => (plano(s, "resultados", "grafico").titulo = "Subió 99 millones")).includes("F-04") && con((s) => (plano(s, "resultados", "grafico").serie[0].x = "2031")).includes("F-04") && con((s) => (plano(s, "resultados", "grafico").unidad = "Subió 99 millones")).includes("F-05"));
prueba("MM-02 · un prefijo fuera de la lista se rechaza (F-05)", ["US$99", "¥ ", "−", "+", "US$", "USD "].every((p) => con((s) => (plano(s, "apertura", "cifra").prefijo = p)).includes("F-05")) && Object.keys(PREFIJOS).join("|") === "|US$ |€ |COP |$ ");
prueba("MM-02 · un sufijo con una escala que no está en la fuente se rechaza", con((s) => (plano(s, "apertura", "cifra").sufijo = " mil")).includes("F-04"));
prueba("MM-02 · el sufijo «M» pasa si la fuente dice millones", !con((s) => (plano(s, "resultados", "cifra").sufijo = " M")).includes("F-04"));
prueba("MM-02 · una cifra con más decimales que los que muestra se rechaza", con((s) => (plano(s, "apertura", "cifra").decimales = 0)).includes("F-06"));

const mapa = (fn) =>
  con((s) => {
    const b = s.bloques[2];
    const m = { tipo: "mapa", ancla: { indice: 0, palabra: b.palabras[0].texto }, dura_s: 1, titulo: "Resultados", caja: { oeste: 0, este: 2, sur: 0, norte: 2 }, regiones: [{ nombre: "Norte", poligono: [[0, 0], [1, 0], [1, 1]], destacar: true, valor: 12.4 }], fuente: "nota-propia" };
    fn(m);
    b.planos.push(m);
  });
prueba("MM-02 · un mapa con un valor que está en la fuente pasa las reglas de fuente", !mapa((m) => (m.regiones[0].valor = 12.4)).some((i) => i.startsWith("F-")));
prueba("MM-02 · el valor de una región que no está en la fuente se rechaza (F-02)", mapa((m) => (m.regiones[0].valor = 999)).includes("F-02"));
prueba("MM-02 · un mapa con una fuente no declarada se rechaza", mapa((m) => (m.fuente = "otra")).includes("F-01"));
prueba("MM-02 · el nombre de una región verifica sus cifras", mapa((m) => (m.regiones[0].nombre = "Zona 55")).includes("F-04"));
prueba("MM-02 · el título de un mapa verifica sus cifras", mapa((m) => (m.titulo = "Cae 77%")).includes("F-04"));

// El hueco se mide hasta el final del bloque.
prueba("MM-02 · voz de 3 s, bloque de 120 s y un plano de 3 s se rechaza", con((s) => {
  const b = s.bloques[0];
  b.palabras = b.palabras.slice(0, 6);
  b.planos = [b.planos[0]];
  b.planos[0].dura_s = 3;
  b.zocalo = null;
  b.duracion_s = 120;
}).includes("T-01"));
prueba("MM-02 · dos planos que se solapan se rechazan (T-04)", con((s) => (s.bloques[0].planos[0].dura_s += 2)).includes("T-04"));
prueba("MM-02 · la voz termina donde termina su palabra más tardía", con((s) => (s.bloques[0].palabras[2].fin = s.bloques[0].duracion_s + 5)).includes("T-03"));
prueba("MM-02 · palabras solapadas avisan", con((s) => (s.bloques[0].palabras[3].ini = s.bloques[0].palabras[2].fin - 0.5)).includes("T-03"));

// Citas, recursos y créditos.
prueba("MM-02 · una cita de menos de 3 palabras se rechaza", con((s) => (plano(s, "contexto", "frase").texto = "Tienda Andina")).includes("F-03"));
prueba("MM-02 · una cita que empieza a mitad de palabra se rechaza", con((s) => (plano(s, "contexto", "frase").texto = "ienda Andina cedió margen operativo")).includes("F-03"));
prueba("MM-02 · un video con extensión de imagen se rechaza (R-08)", con((s) => (s.recursos[0].archivo = "noticiero-ejemplo/bolsa-generico.jpg")).includes("R-08"));
prueba("MM-02 · una foto con extensión de video se rechaza (R-08)", con((s) => (s.recursos[1].archivo = "noticiero-ejemplo/oficinas-generico.mp4")).includes("R-08"));
prueba("MM-02 · un crédito de menos de 3 letras se rechaza", con((s) => (s.recursos[0].credito = "ab")).includes("R-01"));
prueba("MM-02 · recursos con el id repetido se rechazan (R-04)", con((s) => s.recursos.push({ ...s.recursos[0] })).includes("R-04"));
prueba("MM-02 · un recurso declarado y sin usar se rechaza (R-05)", con((s) => s.recursos.push({ ...s.recursos[1], id: "sobra" })).includes("R-05"));
prueba("MM-02 · un recurso cc-by sin rótulo de cierre se rechaza (R-07)", con((s) => {
  s.recursos[1].licencia = "cc-by";
  s.bloques[4].planos = s.bloques[4].planos.filter((p) => p.estilo !== "cierre");
}).includes("R-07"));
prueba("MM-02 · un recurso cc-by con rótulo de cierre pasa", !con((s) => (s.recursos[1].licencia = "cc-by")).includes("R-07"));
prueba("MM-02 · una imagen de IA con sus tres confirmaciones pasa el control", (() => {
  const s = base();
  s.recursos[1] = { origen: "ia", id: "oficinas-generico", tipo: "foto", archivo: "noticiero-ejemplo/oficinas-generico.jpg", descripcion: "Concepto de oficinas", credito: "Magnific", representa: "concepto", sin_personas_reales: true, sin_logos_ajenos: true, no_presenta_el_hecho: true };
  return controlar(s).length === 0;
})());
prueba("MM-02 · una imagen de IA que es un video se rechaza (R-06)", con((s) => {
  s.recursos[0] = { origen: "ia", id: "bolsa-generico", tipo: "video", archivo: "noticiero-ejemplo/bolsa-generico.mp4", descripcion: "x", credito: "Magnific", representa: "concepto", sin_personas_reales: true, sin_logos_ajenos: true, no_presenta_el_hecho: true };
}).includes("R-06"));

// La composición: un storyboard que falla no cae al ejemplo, la mosca es la del medio y los créditos no se recortan.
prueba("MM-02 · la composición carga el storyboard con cargarStoryboard", fuenteComp.includes("cargarStoryboard(props.storyboard, ejemplo)"));
prueba("MM-02 · un storyboard inválido lanza error y no cae al ejemplo", (() => {
  const malo = base();
  malo.bloques[0].titulo = "Cae 77%";
  let lanza = false;
  try {
    cargarStoryboard(malo, base());
  } catch (e) {
    lanza = /no pasa el control/.test(String(e));
  }
  let lanzaEsquema = false;
  try {
    cargarStoryboard({ version: 1 }, base());
  } catch {
    lanzaEsquema = true;
  }
  return lanza && lanzaEsquema && cargarStoryboard(base(), base()).id === base().id && cargarStoryboard(undefined, base()).id === base().id;
})());
prueba("MM-02 · un medio sin marca registrada se rechaza", con((s) => (s.medio = "otro")).includes("M-01") && MEDIOS_REGISTRADOS.every((m) => existsSync(join(root, `studio/src/marca/medios/${m}.json`)) && fuenteComp.includes(`marca/medios/${m}.json`)));
const moscaTexto = fuenteComp.slice(fuenteComp.indexOf("const Mosca"), fuenteComp.indexOf("const BloquePlanos"));
const nombreMedio = leer(join(root, "studio/src/marca/medios/medio-ejemplo.json")).nombre;
prueba(`MM-02 · la mosca usa el nombre del medio del storyboard (${nombreMedio}), no el de la marca por defecto`, nombreMedio === "DiarioDemo" && fuenteComp.includes("marca/medios/medio-ejemplo.json") && fuenteComp.includes("NOMBRES_MEDIO[sb.medio]") && !moscaTexto.includes("marca.nombre"));
prueba("MM-05 · CierreCreditos muestra todos los créditos, sin recortar a 8", !/creditos\.slice\(/.test(presets) && presets.includes("columnCount"));
prueba("MM-02 · verify.mjs corre este control («Contrato de NoticieroYouTube»)", readFileSync(join(root, "scripts/verify.mjs"), "utf8").includes('"Contrato de NoticieroYouTube"'));


// Segunda revisión: escalas, sufijos y porcentajes.
for (const falso of ["9 billones", "9 MILLONES", "9 miles", "5K", "9 MM", "9 bn", "US$ 9 B", "9 trillones", "9 decenas", "quinientos", "9 miles de millones"]) {
  prueba(`MM-02 · «${falso}» no se exime como entero suelto`, rotulo(falso).includes("F-04"));
}
prueba("MM-02 · «12 billones» no se valida contra una fuente que dice «12 millones»", (() => {
  const l = lecturasCifras("la empresa vale 12 millones");
  return l.has(12e6) && !l.has(12) && problemasDeCifras("12 billones", l).length === 1 && problemasDeCifras("12 millones", l).length === 0;
})());
prueba("MM-02 · las escalas billón, miles, MM, bn y K se leen con su valor", problemasDeCifras("2 billones, 3 miles, 4 MM, 5 bn, 6 K", new Set([2e12, 3e3, 4e6, 5e9, 6e3])).length === 0);
prueba("MM-02 · «de cada uno» no es un número escrito con palabras", !rotulo("Lo mejor de cada uno").includes("F-04") && !rotulo("Un caso de cada una").includes("F-04"));

const conSufijo = (sufijo, fn = () => {}) =>
  controlar(
    (() => {
      const s = base();
      const p = plano(s, "apertura", "cifra");
      p.valor = 448;
      p.decimales = 0;
      p.sufijo = sufijo;
      fn(s);
      return s;
    })(),
  );
prueba("MM-02 · el sufijo « mil» con la fuente «448 mil» pasa", !conSufijo(" mil", (s) => (s.fuentes[0].texto += " Emitió bonos por 448 mil dólares.")).some((h) => h.id === "F-04" || h.id === "F-02"));
prueba("MM-02 · el sufijo « mil» sin «mil» en la fuente se rechaza por sufijoEnFuente", conSufijo(" mil").some((h) => h.id === "F-04" && /sufijo/.test(h.msg)));
prueba("MM-02 · el sufijo « km» no está en la lista y se rechaza", conSufijo(" km").some((h) => h.id === "F-05"));

prueba("MM-02 · «8%» con la fuente «8 empleados» se rechaza", (() => {
  const s = base();
  s.fuentes[0].texto += " La planta tiene 8 empleados.";
  plano(s, "apertura", "rotulo").texto = "Cae 8%";
  return ids(s).includes("F-04");
})());
prueba("MM-02 · un porcentaje que sí dice la fuente pasa", (() => {
  const s = base();
  s.fuentes[0].texto += " El desempleo bajó 8 por ciento.";
  plano(s, "apertura", "rotulo").texto = "Cae 8%";
  return !ids(s).includes("F-04");
})());
prueba("MM-02 · la cifra con sufijo % se verifica contra los porcentajes", con((s) => {
  const p = plano(s, "apertura", "cifra");
  p.valor = 1530;
  p.sufijo = "%";
}).includes("F-02"));
prueba("MM-02 · del eje x de un gráfico solo se verifican los años de 4 dígitos", !con((s) => (plano(s, "resultados", "grafico").serie[0].x = "Q3 abril")).includes("F-04") && con((s) => (plano(s, "resultados", "grafico").serie[0].x = "2031")).includes("F-04"));
prueba("MM-05 · hay una demo de CierreCreditos con 30 créditos y un alto tope", demos.includes("CierreCreditosLargo") && demos.includes("length: 30") && presets.includes("TOPE") && presets.includes("maxHeight: TOPE"));


// Tercera revisión: sufijos y unidades de lista cerrada, escalas con mayúscula y créditos.
const hallazgosSufijo = (sufijo) => conSufijo(sufijo, (s) => (s.fuentes[0].texto += " Emitió bonos por 448 mil dólares y 448 millones de pesos, 448 puntos y 448 veces, 448 pp, 448 euros, 448 K, 448 MM, 448 mil millones, 448 billones."));
for (const malo of [" M€", "% anual", "% a/a", "M€", " millones de dólares", " MILLONES", " k", " m", " bn"]) {
  prueba(`MM-02 · el sufijo «${malo}» fuera de la lista se rechaza (F-05)`, hallazgosSufijo(malo).some((h) => h.id === "F-05"));
}
prueba("MM-02 · la lista de sufijos tiene los 15 básicos más las combinaciones de moneda con escala", ["", "%", " mil", " millones", " mil millones", " billones", " M", " MM", " K", " pp", " puntos", " US$", " COP", " €", " veces", " millones de US$", " mil millones de COP", " billones de €"].every((s) => s in SUFIJOS) && Object.keys(UNIDADES).includes("US$ millones"));
prueba("MM-02 · cada sufijo de la lista pasa el esquema", Object.keys(SUFIJOS).every((s) => !hallazgosSufijo(s).some((h) => h.id === "F-05")));
prueba("MM-02 · un sufijo de moneda dice que la fuente tiene que nombrarla", (() => {
  const s = base();
  const p = plano(s, "apertura", "cifra");
  p.sufijo = " millones de COP";
  p.valor = 448;
  return controlar(s).some((h) => h.id === "F-04" && /sufijo/.test(h.msg));
})());
prueba("MM-02 · el sufijo % exige el porcentaje en las fuentes", con((s) => {
  s.fuentes[0].texto += " La planta tiene 8 empleados.";
  const p = plano(s, "apertura", "cifra");
  p.valor = 8;
  p.sufijo = "%";
}).includes("F-02"));
const graficoEn = (unidad, ys, extra = "") =>
  con((s) => {
    s.fuentes[0].texto += ` La planta tiene 8 empleados.${extra}`;
    const g = plano(s, "resultados", "grafico");
    g.unidad = unidad;
    g.serie = ys.map((y, i) => ({ x: `P${i}`, y }));
  });
prueba("MM-02 · un gráfico en % contra la fuente «8 empleados» se rechaza", graficoEn("%", [8, 8]).includes("F-02"));
prueba("MM-02 · un gráfico en % con porcentajes de la fuente pasa", !graficoEn("%", [8, 12.4], " Bajó 8 por ciento.").some((i) => i.startsWith("F-")));
prueba("MM-02 · una unidad de gráfico fuera de la lista se rechaza", ["% anual", "M€", "millones de dólares", "u$s"].every((u) => graficoEn(u, [8, 9]).includes("F-05")));

const sinEscala = (t, validas) => problemasDeCifras(t, new Set(validas));
prueba("MM-02 · «Top 10 K-pop» no se lee como escala", sinEscala("Top 10 K-pop", []).length === 0);
prueba("MM-02 · «100 m» no se lee como cien millones", sinEscala("100 m", [100]).length === 0 && sinEscala("100 m", [1e8]).length === 1);
prueba("MM-02 · «250 mm» no se lee como 250 millones", sinEscala("250 mm", [250]).length === 0 && sinEscala("250 mm", [2.5e8]).length === 1);
prueba("MM-02 · «Vitamina 12 B» no se lee como 12 mil millones", sinEscala("Vitamina 12 B", [12]).length === 0 && sinEscala("Vitamina 12 B", [1.2e10]).length === 1);
prueba("MM-02 · «US$ 9 B» con moneda sí es mil millones", sinEscala("US$ 9 B", [9e9]).length === 0 && sinEscala("US$ 9 B", [9]).length === 1);
prueba("MM-02 · las siglas M, MM, K y bn en mayúscula sí son escala", sinEscala("2 M, 3 MM, 4 K, 5 bn", [2e6, 3e6, 4e3, 5e9]).length === 0 && sinEscala("2 M", [2]).length === 1 && sinEscala("4 K", [4]).length === 1);
prueba("MM-02 · el mensaje dice qué escala leyó", /leída como 9 × millones = 9000000/.test(sinEscala("9 millones", [9])[0] ?? "") && /leída como 5 × K = 5000/.test(sinEscala("5 K", [5])[0] ?? ""));

const conCreditos = (extras) =>
  con((s) => {
    const b = s.bloques[2];
    for (let i = 0; i < extras; i++) {
      s.recursos.push({ origen: "real", id: `extra-${i}`, tipo: "foto", archivo: `noticiero-ejemplo/extra-${i}.jpg`, descripcion: "x", credito: `Autor ${i}`, licencia: "cc0" });
      b.planos.push({ tipo: "foto_kenburns", ancla: { indice: 0, palabra: b.palabras[0].texto }, dura_s: 1, recurso: `extra-${i}`, movimiento: "acercar", escala_final: 1.08 });
    }
  });
prueba(`MM-02 · hasta ${CREDITOS_MAX} créditos distintos caben`, !conCreditos(CREDITOS_MAX - 2).includes("C-01"));
prueba(`MM-02 · más de ${CREDITOS_MAX} créditos distintos se rechazan (C-01)`, conCreditos(CREDITOS_MAX - 1).includes("C-01"));
prueba("MM-02 · los archivos del contrato llevan fin de línea LF", [join(carpeta, "esquema.ts"), join(carpeta, "presets.tsx"), join(carpeta, "Noticiero.tsx"), join(carpeta, "demos.tsx"), join(root, "scripts/test-noticiero.mjs"), rutaEsquema].every((f) => !readFileSync(f, "utf8").includes("\r")));


// Cuarta revisión: prefijos cerrados, unidades pegadas al número y «B» con moneda.
const conPrefijo = (prefijo, texto, valor = 448, sufijo = "") =>
  controlar(
    (() => {
      const s = base();
      const p = plano(s, "apertura", "cifra");
      p.valor = valor;
      p.decimales = 0;
      p.prefijo = prefijo;
      p.sufijo = sufijo;
      if (texto !== undefined) s.fuentes[0].texto = texto;
      return s;
    })(),
  );
const prefijoMalo = (h) => h.some((x) => x.id === "F-04" && /plano 1 \(cifra\)/.test(x.msg) && /prefijo/.test(x.msg));
prueba("MM-02 · el prefijo «US$ » con la fuente «448 empleados» se rechaza", prefijoMalo(conPrefijo("US$ ", "Hubo 448 empleados en la planta. Cayó 12,4%.")));
prueba("MM-02 · el prefijo «US$ » con una fuente sin dólares se rechaza", prefijoMalo(conPrefijo("US$ ", "Hubo 448 empleados en la planta. Cayó 12,4%.")) && prefijoMalo(conPrefijo("€ ", "Pagó US$ 448 millones. Cayó 12,4%.")));
prueba("MM-02 · el prefijo «US$ » pasa con «US$ 448» o «448 dólares» en la fuente", ["Pagó US$ 448 por acción. Cayó 12,4%.", "Pagó 448 dólares por acción. Cayó 12,4%."].every((x) => !prefijoMalo(conPrefijo("US$ ", x))));
prueba("MM-02 · los prefijos € y COP exigen su moneda pegada al número", !prefijoMalo(conPrefijo("€ ", "Pagó 448 euros. Cayó 12,4%.")) && prefijoMalo(conPrefijo("€ ", "Pagó 448 dólares. Cayó 12,4%.")) && !prefijoMalo(conPrefijo("COP ", "Pagó COP 448. Cayó 12,4%.")) && prefijoMalo(conPrefijo("COP ", "Pagó 448 empleados. Cayó 12,4%.")));
prueba("MM-02 · el prefijo con escala usa el valor escalado («US$ 448 millones»)", !prefijoMalo(conPrefijo("US$ ", "Pagó US$ 448 millones. Cayó 12,4%.", 448, " M")) && prefijoMalo(conPrefijo("US$ ", "Pagó 448 millones de pesos y US$ 448. Cayó 12,4%.", 448, " M")));
prueba("MM-02 · la cifra negativa se verifica por su magnitud (el signo va en el valor)", !controlar(base()).length && plano(base(), "apertura", "cifra").valor === -12.4);

const sufijoMalo = (h) => h.some((x) => x.id === "F-04" && /plano 1 \(cifra\)/.test(x.msg) && /sufijo/.test(x.msg));
prueba("MM-02 · « puntos» con «8 empleados … 2 puntos clave» se rechaza", sufijoMalo(conPrefijo("", "Hubo 8 empleados en la planta, con 2 puntos clave. Cayó 12,4%.", 8, " puntos")));
prueba("MM-02 · « puntos» con «8 puntos» en la fuente pasa", !sufijoMalo(conPrefijo("", "El indicador subió 8 puntos. Cayó 12,4%.", 8, " puntos")));
prueba("MM-02 · « pp» solo vale como palabra suelta", sufijoMalo(conPrefijo("", "Hubo 8 empleados en la app. Cayó 12,4%.", 8, " pp")) && !sufijoMalo(conPrefijo("", "Subió 8 pp en el año. Cayó 12,4%.", 8, " pp")) && !sufijoMalo(conPrefijo("", "Subió 8 puntos porcentuales. Cayó 12,4%.", 8, " pp")));
prueba("MM-02 · « veces», « US$», « COP» y « €» van pegados al número en la fuente", sufijoMalo(conPrefijo("", "Hubo 3 empleados y 2 veces más. Cayó 12,4%.", 3, " veces")) && !sufijoMalo(conPrefijo("", "Creció 3 veces. Cayó 12,4%.", 3, " veces")) && sufijoMalo(conPrefijo("", "Hubo 448 empleados en US$. Cayó 12,4%.", 448, " US$")) && !sufijoMalo(conPrefijo("", "Costó 448 dólares. Cayó 12,4%.", 448, " US$")) && !sufijoMalo(conPrefijo("", "Costó 448 pesos. Cayó 12,4%.", 448, " COP")) && !sufijoMalo(conPrefijo("", "Costó 448 euros. Cayó 12,4%.", 448, " €")));
prueba("MM-02 · valoresConUnidad guarda solo lo que lleva la unidad pegada", (() => {
  const m = valoresConUnidad("Hubo 8 empleados y 2 puntos clave, US$ 5 y 7 euros, 3 millones de dólares");
  return m.get("puntos")?.has(2) && !m.get("puntos")?.has(8) && m.get("US$")?.has(5) && m.get("US$")?.has(3e6) && m.get("€")?.has(7) && !m.get("US$")?.has(8);
})());
const graficoMoneda = (texto) => {
  const s = base();
  s.fuentes[0].texto = texto;
  const g = plano(s, "resultados", "grafico");
  g.unidad = "US$";
  g.serie = [{ x: "A", y: 473 }, { x: "B", y: 448 }];
  return controlar(s).some((h) => h.id === "F-04" && /plano 4 \(grafico\)/.test(h.msg));
};
prueba("MM-02 · un gráfico con unidad de moneda exige la moneda pegada a cada valor", graficoMoneda("La ganancia fue de 448 empleados y 473 dólares. Cayó 12,4%.") && !graficoMoneda("La ganancia fue de 448 dólares y 473 dólares. Cayó 12,4%."));
prueba("MM-02 · « mil millones» no se valida con «billón» en la fuente", !SUFIJOS[" mil millones"].dice.some((re) => re.test("un billón de pesos")) && SUFIJOS[" billones"].dice.some((re) => re.test("un billón de pesos")));
prueba("MM-02 · la «B» es mil millones con moneda antes o después", ["€ 9 B", "COP 9 B", "US$ 9 B", "9 B €", "9 B COP", "9 B de dólares", "9 B de pesos"].every((x) => sinEscala(x, [9e9]).length === 0 && sinEscala(x, [9]).length === 1) && sinEscala("Vitamina 12 B", [12]).length === 0);
prueba("MM-02 · la fuente «US$ 9 B» y «9 B €» da 9 mil millones", lecturasCifras("US$ 9 B").has(9e9) && lecturasCifras("9 B €").has(9e9) && !lecturasCifras("Vitamina 12 B").has(1.2e10));


// ── Textos dentro de su caja y de la zona segura (P-02) ─────────────────────────────────────────────────────────────
prueba("P-02 · toda caja de texto queda dentro de la zona segura de 1920x1080", Object.entries(CAJAS).every(([, c]) => c.x >= ZONA.lados && c.x + c.ancho <= ZONA.ancho - ZONA.lados && c.lineas * c.tamano * c.altoLinea <= c.alto + 1 && c.alto <= ZONA.alto - ZONA.arriba - ZONA.abajo));
prueba("P-02 · las fuentes de medio-ejemplo en la medida son las de marca/medios/medio-ejemplo.json", JSON.stringify(FUENTES_POR_MEDIO["medio-ejemplo"]) === JSON.stringify({ titulo: leer(join(root, "studio/src/marca/medios/medio-ejemplo.json")).fuentes.titulo, texto: leer(join(root, "studio/src/marca/medios/medio-ejemplo.json")).fuentes.texto }));
const textosFixture = (sb) => {
  const salida = [];
  const fuentes = new Map(sb.fuentes.map((f) => [f.id, f]));
  for (const b of sb.bloques) {
    for (const p of b.planos) {
      if (fuentes.has(p.fuente)) salida.push(["fuente", `Fuente: ${fuentes.get(p.fuente).medio}`]);
      if (p.tipo === "cifra") {
        const aparte = unidadAparte(p.sufijo);
        salida.push(["cifraNumero", `${p.prefijo}${formatoCifra(p.valor, p.decimales)}${aparte ? "" : p.sufijo}`], ["cifraEtiqueta", p.etiqueta]);
        if (aparte) salida.push(["cifraUnidad", p.sufijo.trim()]);
      }
      if (p.tipo === "grafico") salida.push(["graficoTitulo", p.titulo], ...p.serie.map((pt) => ["graficoEje", pt.x, anchoEjeGrafico(p.serie.length)]));
      if (p.tipo === "mapa") salida.push(["mapaTitulo", p.titulo]);
      if (p.tipo === "frase") salida.push(["cita", p.texto]);
      if (p.tipo === "rotulo") salida.push([p.estilo === "nombre" ? "rotuloNombre" : p.estilo === "frase" ? "rotuloFrase" : p.estilo === "titulo_episodio" ? "tituloEpisodio" : "cierreLlamado", p.texto]);
    }
    if (b.zocalo) salida.push(["zocaloTexto", b.zocalo.texto], ["zocaloDetalle", b.zocalo.detalle]);
    for (const g of trozosSubtitulo(b.palabras)) salida.push(["subtitulo", b.palabras.slice(g.desde, g.hasta + 1).map((w) => w.texto).join(" ")]);
  }
  return salida.filter(([, t]) => t && t.trim());
};
/** Cada línea ajustada mide menos que el ancho de su caja y el bloque de líneas cabe en su alto. */
const fueraDeCaja = (sb, fuentes) =>
  textosFixture(sb).filter(([nombre, t, ancho]) => {
    const c = CAJAS[nombre];
    const a = ajustarA(nombre, t, fuentes, ancho);
    const letra = letraDe(c, fuentes);
    return !a.cabe || a.lineas.length > c.lineas || a.lineas.some((l) => anchoTexto(l, letra, a.tamano) > (ancho ?? c.ancho) + 0.5) || a.lineas.length * a.tamano * c.altoLinea > c.alto + 1;
  });
const fixtureLarga = leer(join(root, "scripts/fixtures/storyboard-nota-larga.json"));
for (const [nombre, sb] of [["el ejemplo de 60 s", base()], ["la muestra nota-larga", fixtureLarga]]) {
  for (const [marca_, fuentes] of [["medio-ejemplo", FUENTES_POR_MEDIO["medio-ejemplo"]], ["el estudio", FUENTES_ESTUDIO]]) {
    const fuera = fueraDeCaja(sb, fuentes);
    prueba(`P-02 · ningún texto de ${nombre} se sale de su caja con las fuentes de ${marca_}${fuera.length ? ` (${fuera.map(([n, t]) => `${n}: ${t}`).join(" | ")})` : ""}`, fuera.length === 0);
  }
}
const cifras5200 = fixtureLarga.bloques.flatMap((b) => b.planos).filter((p) => p.tipo === "cifra" && p.valor >= 1000);
prueba("P-02 · «5.200 millones de US$»: la unidad va en su línea y el número no baja de 200 px", cifras5200.length > 0 && cifras5200.every((p) => unidadAparte(p.sufijo) && ajustarA("cifraNumero", formatoCifra(p.valor, p.decimales), FUENTES_POR_MEDIO["medio-ejemplo"]).tamano >= 200));
prueba("P-02 · una etiqueta en dos líneas no deja una palabra sola abajo", (() => {
  const a = ajustarA("cifraEtiqueta", "Países de la región con Orbi Ads desde el 21 de octubre", FUENTES_POR_MEDIO["medio-ejemplo"], 900);
  return a.cabe && a.lineas.length === 2 && a.lineas[1].split(" ").length >= 3;
})());
prueba("P-02 · un zócalo demasiado largo se rechaza", con((s) => {
  s.bloques.find((b) => b.zocalo).zocalo.texto = "Comunicado oficial completo de la compañía sobre resultados";
}).includes("P-02"));
prueba("P-02 · etiquetas de eje largas en un gráfico de muchos puntos se rechazan", (() => {
  const s = base();
  const g = plano(s, "resultados", "grafico");
  const y = g.serie[0].y;
  g.serie = Array.from({ length: 12 }, (_, i) => ({ x: `Trimestre largo ${i % 10}`.slice(0, 16), y }));
  return controlar(s).some((h) => h.id === "P-02" && /graficoEje/.test(h.msg));
})());
prueba("P-02 · el ejemplo de 60 s y la muestra nota-larga pasan P-02", !controlar(base()).some((h) => h.id === "P-02") && !controlar(fixtureLarga).some((h) => h.id === "P-02"));

// ── Contraste del resaltado de los subtítulos ───────────────────────────────────────────────────────────────────────
const marcas = [["medio-ejemplo", leer(join(root, "studio/src/marca/medios/medio-ejemplo.json")).colores], ["el estudio", leer(join(root, "studio/src/marca/marca.json")).colores]];
for (const [nombre, c] of marcas) {
  const r = colorLegible(c.acento, fondoPildora(c.fondo));
  prueba(`A-02 · el resaltado del subtítulo con ${nombre} tiene contraste ≥ 4,5 contra la píldora en el peor caso (${contraste(r.color, fondoPildora(c.fondo)).toFixed(2)}:1)`, contraste(r.color, fondoPildora(c.fondo)) >= 4.5);
  prueba(`A-02 · el texto normal del subtítulo con ${nombre} tiene contraste ≥ 4,5`, contraste(c.texto, fondoPildora(c.fondo)) >= 4.5);
}
prueba("A-02 · el rojo del medio no llega solo: se aclara y se subraya con el rojo de marca", (() => {
  const c = leer(join(root, "studio/src/marca/medios/medio-ejemplo.json")).colores;
  const r = colorLegible(c.acento, fondoPildora(c.fondo));
  return contraste(c.acento, fondoPildora(c.fondo)) < 4.5 && r.subrayado && r.color.toLowerCase() !== c.acento.toLowerCase();
})());
prueba("A-02 · un acento que ya se lee no se toca", (() => {
  const r = colorLegible("#FFB020", fondoPildora("#050705"));
  return !r.subrayado && r.color.toLowerCase() === "#ffb020";
})());
prueba("A-02 · los subtítulos usan colorLegible y no el acento a secas", fuenteComp.includes("colorLegible(marca.colores.acento, fondoPildora(marca.colores.fondo))") && !/i === actual \? marca\.colores\.acento/.test(fuenteComp));

// ── Sin cuadros vacíos y transiciones ───────────────────────────────────────────────────────────────────────────────
const cubreTodo = (sb) =>
  resolver(zStoryboard.parse(sb)).bloques.every((r) => {
    const t = tramosVisibles(r);
    return t[0].vis_ini_f === 0 && t.every((x, k) => (k === t.length - 1 ? x.vis_ini_f + x.vis_dur_f === r.dur_f : x.vis_ini_f + x.vis_dur_f === t[k + 1].vis_ini_f));
  });
prueba("T-05 · los planos visibles cubren cada bloque de punta a punta (el ejemplo y la muestra)", cubreTodo(base()) && cubreTodo(fixtureLarga));
prueba("T-05 · un hueco de 1,4 s entre planos no deja la pantalla vacía", (() => {
  const s = base();
  const b = s.bloques.find((x) => x.planos.length >= 2);
  b.planos[0].dura_s = Math.max(0.4, b.planos[0].dura_s - 1.4);
  return cubreTodo(s);
})());
const transiciones = resolver(zStoryboard.parse(fixtureLarga)).bloques.flatMap((r) => tramosVisibles(r).map((t) => t.entrada));
prueba("T-06 · las transiciones auto mezclan corte, empuje y máscara, con mayoría de cortes", transiciones.filter((t) => t === "corte").length > transiciones.length / 2 && transiciones.includes("empuje") && transiciones.includes("mascara"));
prueba("T-06 · nunca dos empujes o dos máscaras seguidos en un bloque", resolver(zStoryboard.parse(fixtureLarga)).bloques.every((r) => tramosVisibles(r).every((t, k, a) => k === 0 || t.entrada === "corte" || t.entrada !== a[k - 1].entrada)));
prueba("T-06 · la transición pedida en el plano manda sobre auto", (() => {
  const s = base();
  s.bloques[1].planos[1].transicion = "mascara";
  return tramosVisibles(resolver(zStoryboard.parse(s)).bloques[1])[1].entrada === "mascara";
})());
prueba("T-06 · una transición o un encuadre fuera de la lista se rechaza", con((s) => (s.bloques[1].planos[0].transicion = "giro")).includes("ESQ") && con((s) => (s.recursos[0].encuadre = "estirar")).includes("ESQ"));

// ── Efectos de sonido ───────────────────────────────────────────────────────────────────────────────────────────────
const bancoSfx = new Map(leer(join(root, "studio/public/sfx-db/index.json")).sounds.map((x) => [x.id, x]));
prueba("S-04 · cada efecto del noticiero está en el banco, con archivo y licencia libre registrada", Object.values(SFX_NOTICIERO).every((e) => bancoSfx.has(e.id) && existsSync(join(root, "studio/public", bancoSfx.get(e.id).file)) && ["MIT", "CC0"].includes(bancoSfx.get(e.id).license) && bancoSfx.get(e.id).source));
prueba("S-04 · los presets marcan efectos en cifra, zócalo, gráfico, cita, cortina y cierre", ["cifraEntra", "cifraLlega", "zocalo", "graficoPunto", "cita", "cortina", "cierre"].every((k) => presets.includes(`"${k}"`)) && fuenteComp.includes('"transicion"'));

// Esquema publicado y registro.
prueba("MM-02 · schemas/storyboard-noticiero.schema.json está al día", existsSync(rutaEsquema) && readFileSync(rutaEsquema, "utf8") === esquemaJson);
const indice = readFileSync(join(root, "studio/src/compositions/index.ts"), "utf8");
prueba("MM-02 · NoticieroYouTube está registrado en horizontal", /id: "NoticieroYouTube"[^}]*formatos: \["horizontal"\]/.test(indice));
const PRESETS = ["EtiquetaBarra", "PanelFuente", "ResaltadoCaptura", "TarjetaCita", "GraficaLinea", "MapaRegiones", "TituloEpisodio", "CierreCreditos"];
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
