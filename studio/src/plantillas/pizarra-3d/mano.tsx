import { useCurrentFrame } from "remotion";
import { PIELES } from "../../components/anotacion";
import { arrive, tween } from "../../lib/motion";
import { marca } from "../../marca/marca";

// Papel claro: tinta casi negra y verde oscuro legible. El acento solo va como resaltador o relleno, nunca como letra.
export const PAPEL = "#F6F4EC";
export const TINTA = "#1C1F18";
export const ACENTO = marca.colores.acentoProfundo;
export const RESALTADOR = marca.colores.acento;
export const MANO = PIELES.marcador;

/** Ancho aproximado de un texto en la letra a mano (Caveat 700), en px. */
export const anchoMano = (texto: string, px: number) => texto.length * px * 0.4;

const limpia = (s: string) => s.toLowerCase().replace(/[.,;:!?¡¿«»"()]/g, "");

/**
 * Texto que se escribe de izquierda a derecha, a doses como el marcador, renglón por renglón (el mismo de la Pizarra).
 * Las palabras de `resaltar` reciben después una pasada de resaltador de acento detrás; la letra sigue en tinta.
 */
export const Escrito: React.FC<{
  lineas: string[];
  x: number;
  y: number;
  px: number;
  inicio: number;
  color: string;
  resaltar?: string[];
  alinear?: "izq" | "centro";
  escalon?: number;
}> = ({ lineas, x, y, px, inicio, color, resaltar = [], alinear = "izq", escalon }) => {
  const frame = useCurrentFrame();
  const todo = resaltar.includes("*");
  const marcar = new Set(resaltar.map(limpia));
  let t = inicio;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: alinear === "centro" ? "translateX(-50%)" : undefined }}>
      {lineas.map((linea, i) => {
        const dur = Math.min(22, Math.max(7, Math.round(linea.length * 1.1)));
        const t0 = escalon === undefined ? t : inicio + i * escalon;
        t += dur;
        const cuadro = t0 + Math.floor((frame - t0) / MANO.paso) * MANO.paso;
        const p = arrive(cuadro, t0, dur, "move");
        if (p <= 0) return <div key={i} style={{ height: px * 1.1 }} />;
        const resalte = tween(frame, t0 + dur - 2, 8, "move");
        const palabras = linea.split(" ");
        return (
          <div
            key={i}
            style={{
              fontFamily: MANO.fuente,
              fontWeight: 700,
              fontSize: px,
              lineHeight: 1.1,
              color,
              whiteSpace: "pre",
              textAlign: alinear === "centro" ? "center" : "left",
              clipPath: `inset(-30% ${((1 - p) * 112 - 8).toFixed(1)}% -30% -6%)`,
            }}
          >
            {palabras.map((palabra, j) => {
              const con = todo || marcar.has(limpia(palabra));
              return (
                <span key={j} style={{ position: "relative", display: "inline-block" }}>
                  {con ? (
                    <span
                      style={{
                        position: "absolute",
                        left: -px * 0.08,
                        right: -px * 0.08,
                        top: "34%",
                        height: "52%",
                        background: RESALTADOR,
                        opacity: 0.62,
                        borderRadius: px * 0.06,
                        transform: `scaleX(${resalte}) rotate(-1.2deg)`,
                        transformOrigin: "0% 50%",
                      }}
                    />
                  ) : null}
                  <span style={{ position: "relative" }}>{palabra}</span>
                  {j < palabras.length - 1 ? " " : ""}
                </span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};
