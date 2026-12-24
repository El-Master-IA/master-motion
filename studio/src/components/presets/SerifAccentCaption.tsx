import { loadFont as cargarSerif } from "@remotion/google-fonts/InstrumentSerif";
import { loadFont as cargarInter } from "@remotion/google-fonts/Inter";
import { useCurrentFrame } from "remotion";
import { arrive, leave, mix } from "../../lib/motion";
import { useEscala, useZonasSeguras } from "../../lib/escala";
import { claveDeFrase, type PalabraCuadros } from "../../lib/frases";
import type { TipoEvento } from "../../lib/sfxAuto";
import { marca } from "../../marca/marca";

// Inter (Rasmus Andersson, SIL OFL 1.1) en 700 para la grotesca y Instrument Serif (Instrument, SIL OFL 1.1) en
// itálica para el acento. Las dos son Google Fonts de licencia libre y se cargan con @remotion/google-fonts.
const sans = cargarInter("normal", { weights: ["700"], subsets: ["latin", "latin-ext"] });
const serif = cargarSerif("italic", { weights: ["400"], subsets: ["latin", "latin-ext"] });

/** Sonido por defecto del preset: un tick suave al aparecer cada frase (la plantilla lo coloca en el cuadro de su primera palabra). */
export const sfxSerifAccentCaption: TipoEvento[] = ["subtitulo"];

type Props = {
  /** Golpes de 1–4 palabras con tiempos en cuadros (`golpesDe` de lib/frases.ts los saca de Whisper). */
  frases: PalabraCuadros[][];
  /** Palabras de acento (una por frase). Sin tildes ni puntuación, da igual. */
  claves?: string[];
  /** Largo mínimo para que la regla "más larga de la frase" elija acento cuando no hay clave. */
  minLargo?: number;
  /** Tamaño de la grotesca, px sobre 1080. */
  size?: number;
  /** Línea base, en fracción del alto: 0,745 ≈ y 1430 en 1080×1920 (franja 1380–1440, sobre la zona segura de abajo). */
  y?: number;
  /** El acento serif es 1,15× la grotesca: su ojo medio es más bajo y a igual cuerpo se vería chico. */
  escalaSerif?: number;
  colorTexto?: string;
  colorAcento?: string;
};

/**
 * Subtítulo con acento serif: frase de 1–4 palabras en grotesca bold, minúscula, blanca y centrada, con UNA palabra
 * clave por frase en serif itálica ~1,15× y color de acento (de acento de la marca).
 *
 * Técnica: la frase se maqueta completa y centrada desde el primer cuadro (las palabras que aún no se dicen ocupan su
 * sitio con opacidad 0), así cada palabra aparece EN SU SITIO, sin reflujo. Entrada por palabra, en el cuadro en que
 * se dice: blur 10 → 0 px, escala 0,96 → 1 y opacidad, 6 f con `arriveGentle`; el acento serif llega 2 f después de
 * su momento, como en la referencia. Sin rebote. Si hay un silencio tras la frase, sale con blur y subida (5 f);
 * si le sigue otra, se reemplaza en corte (lenguaje del género). Contorno de 1–2 px y doble sombra cálida para leerse sobre cualquier fondo.
 *
 * Medido de: la referencia R1 y la referencia R2 (receta de subtítulo: sans bold minúscula,
 * acento serif itálica ~1,15×, línea base al 74–77 % del alto, entrada por palabra con desenfoque de 5–6 cuadros).
 * No se copió: su fuente comercial, su dorado/granate ni sus textos; aquí van Inter + Instrument Serif y el acento de la marca.
 */
export const SerifAccentCaption: React.FC<Props> = ({
  frases,
  claves = [],
  minLargo = 6,
  size = 64,
  y = 0.745,
  escalaSerif = 1.15,
  colorTexto = marca.colores.texto,
  colorAcento = marca.colores.acento,
}) => {
  const frame = useCurrentFrame();
  const { u, alto } = useEscala();
  const z = useZonasSeguras();

  let idx = -1;
  frases.forEach((g, i) => {
    if (frame >= g[0].start) idx = i;
  });
  if (idx < 0) return null;
  const actual = frases[idx];
  const siguiente = frases[idx + 1];
  const fin = actual[actual.length - 1].end;
  const salidaEn = fin + 10;
  const hayHueco = !siguiente || siguiente[0].start > salidaEn + 4;
  const out = hayHueco ? leave(frame, salidaEn, 5, "leaveSoft") : 0;
  if (out >= 1) return null;

  const clave = claveDeFrase(actual, claves, minLargo);
  const s = size * u;
  // Margen simétrico igual a la columna de iconos de la derecha: la frase queda centrada y nunca la pisa.
  const margen = Math.max(z.derecha, z.lados);

  return (
    <div
      style={{
        position: "absolute",
        left: margen,
        right: margen,
        // Ancla en el borde inferior de la última línea: si la frase pasa a dos líneas crece hacia arriba y la línea base no se mueve.
        bottom: alto - y * alto - 0.22 * s,
        display: "flex",
        justifyContent: "center",
        alignItems: "baseline",
        flexWrap: "wrap",
        gap: `${0.08 * s}px ${0.27 * s}px`,
        lineHeight: 1.1,
        opacity: 1 - out,
        transform: `translateY(${-out * 14 * u}px)`,
        filter: out > 0 ? `blur(${out * 10 * u}px)` : undefined,
      }}
    >
      {actual.map((w, i) => {
        const esAcento = i === clave;
        // 5–7 f según el largo de la palabra (las largas se asientan más lento, kb/02) y el acento serif, 7 f.
        const p = arrive(frame, w.start + (esAcento ? 2 : 0), esAcento ? 7 : Math.min(7, 5 + Math.floor(w.text.length / 5)), "arriveGentle");
        return (
          <span
            key={`${idx}-${i}`}
            style={{
              display: "inline-block",
              fontFamily: esAcento ? serif.fontFamily : sans.fontFamily,
              fontStyle: esAcento ? "italic" : "normal",
              fontWeight: esAcento ? 400 : 700,
              fontSize: esAcento ? s * escalaSerif : s,
              letterSpacing: esAcento ? "-0.01em" : "-0.02em",
              textTransform: "lowercase",
              color: esAcento ? colorAcento : colorTexto,
              // Contorno sutil + doble sombra: el acento no se pierde sobre el cuerpo o la ropa del presentador.
              WebkitTextStroke: `${(esAcento ? 2.2 : 1.2) * u}px ${marca.colores.sombraCalida}${esAcento ? "b0" : "70"}`,
              paintOrder: "stroke fill",
              textShadow: `0 ${2 * u}px ${6 * u}px ${marca.colores.sombraCalida}${esAcento ? "f0" : "c0"}, 0 ${4 * u}px ${22 * u}px ${marca.colores.sombraCalida}e0`,
              opacity: Math.min(1, p / 0.6),
              filter: `blur(${(1 - p) * 10 * u}px)`,
              transform: `scale(${mix(p, 0.96, 1)})`,
              transformOrigin: "50% 70%",
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};
