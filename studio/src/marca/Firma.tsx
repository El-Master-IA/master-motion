import { Img, staticFile } from "remotion";
import { marca } from "./marca";

/** El nombre partido en dos: la última palabra es la que lleva el acento. Con una sola palabra, toda va con acento. */
export const partirNombre = (nombre: string) => {
  const partes = nombre.trim().split(/\s+/);
  const final = partes.pop() ?? "";
  return { inicio: partes.join(" "), final };
};

export const NOMBRE = partirNombre(marca.nombre);

/** Cuerpo del nombre en una línea: el máximo pedido, o menos si el nombre es largo. `ancho` en las mismas unidades. */
export const tamNombre = (max: number, ancho = 936, nombre = marca.nombre) => Math.round(Math.min(max, ancho / (Math.max(1, nombre.length) * 0.58)));

/**
 * Logo de la marca (`marca.json` › `logo`, ruta en `studio/public/` o URL). Sin logo no dibuja nada.
 * `sobreClaro`: en las piezas de papel usa `logoSobreClaro` si existe, para que un logo blanco no se pierda.
 */
export const LogoMarca: React.FC<{ alto: number; margen?: number; sobreClaro?: boolean }> = ({ alto, margen = 0, sobreClaro = false }) => {
  const logo = (sobreClaro && marca.logoSobreClaro) || marca.logo;
  return logo ? (
    <Img
      src={/^https?:\/\//.test(logo) ? logo : staticFile(logo.replace(/^\/+/, ""))}
      style={{ display: "block", height: alto, maxWidth: "100%", objectFit: "contain", objectPosition: "left center", marginBottom: margen }}
    />
  ) : null;
};
