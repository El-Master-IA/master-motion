import { getInputProps } from "remotion";
import { FUENTES, FUENTES_MONO } from "./fuentes";
import datos from "./marca.json";

/**
 * Marca activa del estudio. Todo sale de `marca.json`: nombre, cuenta, web, logo, colores y fuentes. Para poner la tuya usa
 * `/mm-marca` en Claude Code o `node scripts/marca.mjs`, que además revisa el contraste y que la fuente exista.
 */

/** Marca de un medio, si la composición la recibe por input props (`marcaMedio`, ver scripts/render-brief.mjs). */
type MarcaMedio = { nombre: string; colores: typeof datos.colores; fuentes: { titulo: string; texto: string } };
const medio = (() => {
  try {
    return (getInputProps() as { marcaMedio?: MarcaMedio }).marcaMedio;
  } catch {
    return undefined;
  }
})();

const cargar = (lista: typeof FUENTES, nombre: string, pesos: readonly string[]) => {
  const f = lista[nombre];
  if (!f) throw new Error(`La fuente "${nombre}" no está en studio/src/marca/fuentes.ts. Disponibles: ${Object.keys(lista).join(", ")}`);
  return f(pesos);
};
// Todos los pesos que usan los presets: si falta uno, el navegador sintetiza otro y la medida de los textos ya no calza.
const PESOS_MEDIO = ["400", "500", "600", "700"] as const;

export const marca = {
  ...datos,
  ...(medio ? { nombre: medio.nombre, colores: medio.colores } : {}),
  fuenteTitulo: medio ? cargar(FUENTES, medio.fuentes.titulo, PESOS_MEDIO) : cargar(FUENTES, datos.fuentes.titulo, ["500", "700"]),
  fuenteTexto: medio ? cargar(FUENTES, medio.fuentes.texto, PESOS_MEDIO) : cargar(FUENTES, datos.fuentes.texto, ["400", "500", "600"]),
  fuenteMono: cargar(FUENTES_MONO, datos.fuentes.mono, ["400", "600"]),
};

export type Marca = typeof marca;
