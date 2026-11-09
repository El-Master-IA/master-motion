#!/usr/bin/env node
/** Pruebas del contrato de NotaVertical: cada regla del criterio rechaza lo que tiene que rechazar. */
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { cifrasDe, validarContraDireccion, validarStoryboard, zDireccion, zStoryboard } from "../studio/src/compositions/nota-vertical/esquema.ts";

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

console.log(fallos ? `test-nota: ${fallos} fallos` : "test-nota: OK (21 pruebas)");
process.exit(fallos ? 1 : 0);
