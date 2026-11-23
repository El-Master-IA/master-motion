import { getInputProps } from "remotion";
import { loadFont as cargarArchivo } from "@remotion/google-fonts/Archivo";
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

/** Marca de un medio, si la composición la recibe por input props (`marcaMedio`, ver scripts/render-brief.mjs). */
type MarcaMedio = { nombre: string; colores: typeof datos.colores; fuentes: { titulo: string; texto: string } };
const medio = (() => {
  try {
    return (getInputProps() as { marcaMedio?: MarcaMedio }).marcaMedio;
  } catch {
    return undefined;
  }
})();

const FUENTES_MEDIO: Record<string, () => string> = {
  // Todos los pesos que usan los presets: si falta uno, el navegador sintetiza otro y la medida de los textos ya no calza.
  Archivo: () => cargarArchivo("normal", { weights: ["400", "500", "600", "700", "800"], subsets: ["latin", "latin-ext"] }).fontFamily,
};

export const marca = {
  ...datos,
  ...(medio ? { nombre: medio.nombre, colores: medio.colores } : {}),
  fuenteTitulo: medio ? FUENTES_MEDIO[medio.fuentes.titulo]() : titulo.fontFamily,
  fuenteTexto: medio ? FUENTES_MEDIO[medio.fuentes.texto]() : texto.fontFamily,
  fuenteMono: mono.fontFamily,
};

export type Marca = typeof marca;
