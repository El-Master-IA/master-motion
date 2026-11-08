import { zColor } from "@remotion/zod-types";
import { staticFile } from "remotion";
import { z } from "zod";
import type { Formato } from "../lib/formatos";
import { marca } from "../marca/marca";

/**
 * Piezas compartidas de las plantillas replicadas desde referencias (kb/14-plantillas.md).
 * Cada plantilla declara sus props con zod: Remotion Studio las muestra en el panel de props y
 * `remotion render --props=archivo.json` las acepta, así la misma plantilla sirve para cualquier cliente.
 */

/** Colores sobre la marca activa. Vacío = marca del estudio. */
export const zColores = z
  .object({
    fondo: zColor().optional(),
    texto: zColor().optional(),
    acento: zColor().optional(),
  })
  .default({});

export const colores = (c: z.infer<typeof zColores>) => ({
  fondo: c.fondo ?? marca.colores.fondo,
  texto: c.texto ?? marca.colores.texto,
  acento: c.acento ?? marca.colores.acento,
  superficie: marca.colores.superficie,
});

/** Media del cliente: ruta dentro de `studio/public/` o URL. Vacío = panel de color (para maquetar sin material). */
export const zMedia = z.string().default("").describe("ruta en public/ o URL; vacío = panel liso");

export const resolverMedia = (m: string) => (/^https?:\/\//.test(m) ? m : staticFile(m.replace(/^\/+/, "")));
export const esVideo = (m: string) => /\.(mp4|mov|webm|m4v)(\?|$)/i.test(m);

/** Plantilla registrable: el componente recibe sus props ya validadas; la duración sale de las props. */
export type Plantilla<S extends z.ZodObject> = {
  id: string;
  /** De qué referencia viene (ficha en referentes/fichas/). */
  fuente: string;
  schema: S;
  componente: React.FC<z.infer<S>>;
  defaultProps: z.infer<S>;
  duracion: (props: z.infer<S>) => number;
  formatos: readonly Formato[];
};

// Las plantillas viven en un arreglo heterogéneo: el tipo genérico se borra al registrarlas.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type PlantillaRegistrada = Plantilla<any>;

export const definir = <S extends z.ZodObject>(p: Plantilla<S>): PlantillaRegistrada => p;
