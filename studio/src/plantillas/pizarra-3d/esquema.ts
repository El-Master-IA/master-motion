import { z } from "zod";
import { marca } from "../../marca/marca";

/**
 * Props de la Pizarra 3D. Todo va en cuadros (30 fps) tomados de las palabras del JSON, y en unidades de mundo:
 * el suelo es el plano z = 0, x crece a la derecha e y hacia quien mira cuando la cámara está en yaw 0.
 */

export const COLORES = ["papel", "crema", "gris", "tinta", "resaltador", "verde"] as const;
const zColor3d = z.enum(COLORES).default("papel");
const zDir = z.enum(["+x", "-x", "+y", "-y"]);
const zV3 = z.object({ x: z.number(), y: z.number(), z: z.number().default(0) });

export const zPieza = z.object({
  id: z.string().optional(),
  grupo: z.string().default("A").describe("mundo al que pertenece; la vista dividida muestra un grupo por lado"),
  forma: z.enum(["caja", "techo", "peon", "cilindro"]).default("caja").describe("cilindro: w y d son los diámetros"),
  x: z.number().default(0).describe("centro de la planta"),
  y: z.number().default(0),
  z: z.number().default(0).describe("altura de la base"),
  w: z.number().default(100).describe("ancho en x"),
  d: z.number().default(100).describe("fondo en y"),
  h: z.number().default(100).describe("alto"),
  rot: z.number().default(0).describe("giro sobre el eje vertical, grados (torcido = 5 a 15)"),
  eje: z.enum(["x", "y"]).default("x").describe("techo: dirección de la cumbrera"),
  color: zColor3d,
  casco: z.enum(COLORES).optional().describe("peón: color del casco (maestro de obra)"),
  estilo: z.enum(["solido", "alambre"]).default("solido").describe("alambre = idea: aristas punteadas y relleno tenue"),
  capa: z.number().default(0).describe("-1 = losa o piso: se pinta debajo de todo y no hace sombra"),
  ventanas: z
    .array(
      z.object({
        cara: zDir,
        u: z.number().default(0).describe("centro horizontal sobre la cara"),
        v: z.number().default(30).describe("altura del borde de abajo"),
        w: z.number().default(40),
        h: z.number().default(40),
        tipo: z.enum(["ventana", "puerta", "luz"]).default("ventana").describe("luz = panel encendido en el color de acento (pantalla, botón)"),
      }),
    )
    .default([]),
  inclina: z.object({ dir: zDir, ang: z.number() }).optional().describe("vuelco fijo (pieza pegada torcida)"),
  entra: z
    .object({
      f: z.number(),
      modo: z.enum(["sube", "cae", "levanta", "aparece", "ya"]).default("sube"),
      dir: zDir.default("+y").describe("levanta: hacia dónde estaba acostada"),
      alto: z.number().default(420).describe("cae: desde qué altura"),
    })
    .default({ f: 0, modo: "ya", dir: "+y", alto: 420 }),
  sale: z
    .object({
      f: z.number(),
      modo: z.enum(["cae", "hunde", "vuela"]).default("cae"),
      dir: zDir.default("+y").describe("cae: hacia dónde se vuelca"),
    })
    .optional(),
  pulso: z
    .object({ f: z.number(), hasta: z.number().optional(), amp: z.number().default(0.12), periodo: z.number().default(24) })
    .optional()
    .describe("late (crece y vuelve) desde f hasta `hasta`: botones con pulso, algo vivo"),
  fin: z.number().optional().describe("cuadro en que se encoge hasta desaparecer (después de su salida, si tiene)"),
  mueve: z
    .array(z.object({ f: z.number(), x: z.number().optional(), y: z.number().optional(), z: z.number().optional(), rot: z.number().optional() }))
    .default([])
    .describe("keyframes de posición; el primero fija cuándo arranca"),
});
export type Pieza = z.infer<typeof zPieza>;

export const zDibujo = z.object({
  f: z.number(),
  hasta: z.number().optional(),
  grupo: z.string().default("A"),
  z: z.number().default(0).describe("altura del plano donde se dibuja (10 = encima de una losa de 10)"),
  tipo: z.enum(["rect", "linea", "flecha", "texto", "arco", "check", "mancha", "cota"]),
  x: z.number().default(0),
  y: z.number().default(0),
  w: z.number().default(100),
  h: z.number().default(100),
  de: z.object({ x: z.number(), y: z.number() }).optional(),
  a: z.object({ x: z.number(), y: z.number() }).optional(),
  r: z.number().default(60),
  desde_ang: z.number().default(0),
  hasta_ang: z.number().default(90),
  curvatura: z.number().default(0.2),
  texto: z.string().default(""),
  tam: z.number().default(56),
  color: z.enum(["tinta", "acento", "resaltador"]).default("tinta"),
  punteado: z.boolean().default(false),
});
export type Dibujo = z.infer<typeof zDibujo>;

export const zRotulo = z.object({
  f: z.number(),
  hasta: z.number().optional(),
  grupo: z.string().default("A"),
  texto: z.string(),
  ancla: zV3.optional().describe("punto del mundo al que apunta la flecha (sigue a la cámara)"),
  pos: z.object({ x: z.number(), y: z.number() }).optional().describe("sin ancla: lugar fijo en el cuadro de la vista"),
  dx: z.number().default(0).describe("dónde va el texto respecto del ancla, en px de pantalla"),
  dy: z.number().default(-160),
  tam: z.number().default(58),
  color: z.enum(["tinta", "acento"]).default("tinta"),
  resaltar: z.array(z.string()).default([]),
  tachar: z.number().optional().describe("cuadro en que se tacha"),
});
export type Rotulo = z.infer<typeof zRotulo>;

export const zCamKey = z.object({
  f: z.number(),
  x: z.number(),
  y: z.number(),
  z: z.number().default(0),
  yaw: z.number().describe("órbita, grados"),
  pitch: z.number().describe("inclinación: 90 = cenital"),
  zoom: z.number(),
  curva: z.enum(["move", "glide", "arrive", "arriveSoft", "snap", "aeEasy"]).default("move"),
});
export type CamKey = z.infer<typeof zCamKey>;

const zLado = z.object({
  grupo: z.string(),
  camara: z.array(zCamKey).min(1),
  titulo: z.string().default(""),
  titulo_f: z.number().default(0),
  color: z.enum(["tinta", "acento"]).default("tinta"),
});

export const zDividida = z.object({
  desde: z.number(),
  hasta: z.number(),
  izq: zLado,
  der: zLado,
  distinto: z.number().optional().describe("cuadro en que se dibuja ≠ sobre la línea"),
});

const zPalabra = z.object({ text: z.string(), start: z.number(), end: z.number() });

export const zPropsPizarra3D = z.object({
  video: z.string().default("").describe("clip ya cortado en public/; de ahí sale la cara (sin sonido)"),
  cara: z.object({ x: z.number(), y: z.number(), w: z.number(), h: z.number() }).default({ x: 1477, y: 798, w: 270, h: 203 }),
  cara_fuente: z.object({ w: z.number(), h: z.number() }).default({ w: 1920, h: 1080 }),
  cara_zoom: z.number().default(1),
  voz_f: z.number().default(300),
  palabras: z.array(zPalabra).default([]),
  gancho: z.array(z.string()).default(["Gancho del clip", "en dos líneas"]),
  resaltar: z.array(z.string()).default([]),
  gancho_f: z.number().default(60),
  handle: z.string().default(marca.handle),
  grupos: z.array(z.string()).default(["A"]).describe("grupos que se ven en la vista principal"),
  camara: z.array(zCamKey).min(1).default([{ f: 0, x: 0, y: 0, z: 40, yaw: -45, pitch: 38, zoom: 1.2, curva: "move" }]),
  piezas: z.array(zPieza).default(() =>
    [
      { w: 300, d: 260, h: 10, color: "crema", capa: -1, entra: { f: 10, modo: "sube" } },
      { w: 260, d: 220, h: 130, z: 10, entra: { f: 20, modo: "sube" } },
      { forma: "techo", w: 300, d: 260, h: 90, z: 140, color: "resaltador", entra: { f: 40, modo: "cae" } },
    ].map((p) => zPieza.parse(p)),
  ),
  suelo: z.array(zDibujo).default([]),
  rotulos: z.array(zRotulo).default([]),
  dividida: z.array(zDividida).default([]),
  sonidos: z.boolean().default(false),
});
export type PropsPizarra3D = z.infer<typeof zPropsPizarra3D>;
