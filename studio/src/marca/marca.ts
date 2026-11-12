import { loadFont as cargarInter } from "@remotion/google-fonts/Inter";
import { loadFont as cargarMono } from "@remotion/google-fonts/JetBrainsMono";
import { loadFont as cargarTitulo } from "@remotion/google-fonts/SpaceGrotesk";
import datos from "./marca.json";

/**
 * Marca activa del estudio. Para otra marca (un cliente), copia `marca.json`, cambia colores y fuentes
 * y ajusta los `loadFont` de abajo: el linter (F-01) avisa si una fuente queda sin cargar.
 */
const titulo = cargarTitulo("normal", { weights: ["500", "700"], subsets: ["latin"] });
const texto = cargarInter("normal", { weights: ["400", "500", "600"], subsets: ["latin"] });
const mono = cargarMono("normal", { weights: ["400", "600"], subsets: ["latin"] });

export const marca = {
  ...datos,
  fuenteTitulo: titulo.fontFamily,
  fuenteTexto: texto.fontFamily,
  fuenteMono: mono.fontFamily,
};

export type Marca = typeof marca;
