import { loadFont as cargarCaveat } from "@remotion/google-fonts/Caveat";
import { createContext, useContext } from "react";
import { marca } from "../../marca/marca";

/**
 * Pieles del kit de anotación: la misma flecha o el mismo círculo se dibuja como marcador sobre
 * foto (documental), como vector limpio (diagrama) o como tiza/lápiz (pizarra). La piel y el color
 * se fijan una vez por pieza con `<Anotaciones>` y cada pieza del kit los toma de ahí.
 */
const caveat = cargarCaveat("normal", {
  weights: ["600", "700"],
  subsets: ["latin"],
});

export type Piel = "marcador" | "vector" | "tiza";

export type PielCfg = {
  temblor: number; // px que se desvía el pulso (0 = geometría exacta)
  grosor: number; // px del trazo
  pasadas: number; // veces que la mano repasa la línea
  hierve: number; // cada cuántos cuadros se redibuja (0 = quieto)
  sobrepaso: number; // cuánto se pasa un círculo al cerrar (fracción de vuelta)
  opacidad: number;
  rugoso: boolean; // borde roto de tiza
  fuente: string;
  pesoFuente: number;
  escalaFuente: number; // la manuscrita necesita más cuerpo para leerse igual
};

export const PIELES: Record<Piel, PielCfg> = {
  marcador: {
    temblor: 2.4,
    grosor: 7,
    pasadas: 1,
    hierve: 0,
    sobrepaso: 0.08,
    opacidad: 0.97,
    rugoso: false,
    fuente: caveat.fontFamily,
    pesoFuente: 700,
    escalaFuente: 1.3,
  },
  vector: {
    temblor: 0,
    grosor: 5,
    pasadas: 1,
    hierve: 0,
    sobrepaso: 0,
    opacidad: 1,
    rugoso: false,
    fuente: marca.fuenteTexto,
    pesoFuente: 600,
    escalaFuente: 1,
  },
  tiza: {
    temblor: 1.9,
    grosor: 8,
    pasadas: 2,
    hierve: 4,
    sobrepaso: 0.05,
    opacidad: 0.9,
    rugoso: true,
    fuente: caveat.fontFamily,
    pesoFuente: 600,
    escalaFuente: 1.3,
  },
};

type Ctx = { piel: Piel; color: string };
const AnotacionCtx = createContext<Ctx>({
  piel: "marcador",
  color: marca.colores.texto,
});

export const Anotaciones: React.FC<{
  piel: Piel;
  color?: string;
  children: React.ReactNode;
}> = ({ piel, color = marca.colores.texto, children }) => (
  <AnotacionCtx.Provider value={{ piel, color }}>
    {children}
  </AnotacionCtx.Provider>
);

/** Piel y color vigentes; las props de la pieza mandan sobre el contexto. */
export const usePiel = (piel?: Piel, color?: string) => {
  const ctx = useContext(AnotacionCtx);
  const nombre = piel ?? ctx.piel;
  return { nombre, cfg: PIELES[nombre], color: color ?? ctx.color };
};
