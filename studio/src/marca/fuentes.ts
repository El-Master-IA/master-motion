import * as anton from "@remotion/google-fonts/Anton";
import * as archivo from "@remotion/google-fonts/Archivo";
import * as bricolageGrotesque from "@remotion/google-fonts/BricolageGrotesque";
import * as dMSans from "@remotion/google-fonts/DMSans";
import * as fraunces from "@remotion/google-fonts/Fraunces";
import * as inter from "@remotion/google-fonts/Inter";
import * as lora from "@remotion/google-fonts/Lora";
import * as manrope from "@remotion/google-fonts/Manrope";
import * as montserrat from "@remotion/google-fonts/Montserrat";
import * as oswald from "@remotion/google-fonts/Oswald";
import * as outfit from "@remotion/google-fonts/Outfit";
import * as playfairDisplay from "@remotion/google-fonts/PlayfairDisplay";
import * as plusJakartaSans from "@remotion/google-fonts/PlusJakartaSans";
import * as poppins from "@remotion/google-fonts/Poppins";
import * as sora from "@remotion/google-fonts/Sora";
import * as spaceGrotesk from "@remotion/google-fonts/SpaceGrotesk";
import * as workSans from "@remotion/google-fonts/WorkSans";
import * as firaCode from "@remotion/google-fonts/FiraCode";
import * as iBMPlexMono from "@remotion/google-fonts/IBMPlexMono";
import * as jetBrainsMono from "@remotion/google-fonts/JetBrainsMono";

/**
 * Fuentes que puede usar la marca (Google Fonts, licencia abierta). Se eligen por nombre en `marca.json` › `fuentes`.
 * Solo se descarga la que se usa. `scripts/marca.mjs` lee esta lista para validar: para agregar otra, impórtala arriba y
 * súmala aquí con el nombre exacto de Google Fonts.
 */
type Modulo = {
  getInfo: () => { fonts: Record<string, Record<string, unknown>> };
  loadFont: (estilo: never, o: { weights: never; subsets: never }) => { fontFamily: string };
};
/** Pide solo los pesos que la familia tiene (Anton, por ejemplo, viene en uno). */
const cargar = (m: unknown) => (pesos: readonly string[]) => {
  const { getInfo, loadFont } = m as Modulo;
  const hay = Object.keys(getInfo().fonts.normal);
  const usar = pesos.filter((p) => hay.includes(p));
  return loadFont("normal" as never, { weights: (usar.length ? usar : hay.slice(0, 1)) as never, subsets: ["latin", "latin-ext"] as never }).fontFamily;
};

export const FUENTES: Record<string, (pesos: readonly string[]) => string> = {
  "Anton": cargar(anton),
  "Archivo": cargar(archivo),
  "Bricolage Grotesque": cargar(bricolageGrotesque),
  "DM Sans": cargar(dMSans),
  "Fraunces": cargar(fraunces),
  "Inter": cargar(inter),
  "Lora": cargar(lora),
  "Manrope": cargar(manrope),
  "Montserrat": cargar(montserrat),
  "Oswald": cargar(oswald),
  "Outfit": cargar(outfit),
  "Playfair Display": cargar(playfairDisplay),
  "Plus Jakarta Sans": cargar(plusJakartaSans),
  "Poppins": cargar(poppins),
  "Sora": cargar(sora),
  "Space Grotesk": cargar(spaceGrotesk),
  "Work Sans": cargar(workSans),
};

export const FUENTES_MONO: Record<string, (pesos: readonly string[]) => string> = {
  "Fira Code": cargar(firaCode),
  "IBM Plex Mono": cargar(iBMPlexMono),
  "JetBrains Mono": cargar(jetBrainsMono),
};

/** Una familia de un solo peso (Anton) no recibe negrita inventada por el navegador: le engorda y pega las letras. */
if (typeof document !== "undefined") {
  const estilo = document.createElement("style");
  estilo.textContent = "* { font-synthesis-weight: none; }";
  document.head.appendChild(estilo);
}
