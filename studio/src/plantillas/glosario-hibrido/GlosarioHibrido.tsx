import { zColor } from "@remotion/zod-types";
import { AbsoluteFill, Img, OffthreadVideo, random, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { cuadros } from "../../lib/formatos";
import { arrive, leave, tween } from "../../lib/motion";
import { definir, resolverMedia } from "../base";
import { fragmentar, type Fragmento, type PalabraDicha } from "./fragmentos";
import { ANCHO, CAJA_BAMBU, FRANJA_MEDIA, PLACA_BAMBU, TOMA_MAX_S, TOMA_MIN_S } from "./geometria";

/**
 * Plantilla `glosario-hibrido` (MON-003, MON-004, MON-009): video de Alexander a pantalla completa con el
 * panda Bambú (tomas con alfa, o imagen fija con movimiento leve como plan B) en su caja y placa de
 * DESIGN.md, y subtítulos por palabra: Alexander en `texto` (blanco), Bambú en `acento` (lima) con el chip
 * "BAMBÚ" la primera vez y la onda de 3 barras cuando habla sin toma visible.
 *
 * La plantilla NO trae paleta propia: la marca llega por props (`config/marca.json` del proyecto) y se
 * rechaza si falta (MON-009). Solo 9:16: la geometría es la de DESIGN.md.
 */

const zFuente = z.string().min(1).describe("familia tipográfica ya cargada en el servidor de render");

/** Marca recibida por props. Sin valores por defecto a propósito. */
export const zMarca = z.object({
  fondo: zColor().describe("fondo liso"),
  texto: zColor().describe("texto y subtítulos de Alexander (blanco)"),
  acento: zColor().describe("lima: lo que habla Bambú"),
  acentoClaro: zColor().describe("placa de Bambú"),
  acentoProfundo: zColor().describe("énfasis sobre claro"),
  sombraCalida: zColor().describe("viñeta de dos verdes casi negros"),
  fuentes: z.object({ titulo: zFuente, cuerpo: zFuente, mono: zFuente }),
});
export type Marca = z.infer<typeof zMarca>;

export const zToma = z
  .object({
    gesto: z.string().min(1).describe("gesto del catálogo (formato.md): entra-saluda, explica, remata…"),
    video: z.string().default("").describe("clip con alfa (webm/mov) en public/ o URL"),
    imagen: z.string().default("").describe("imagen fija del panda con alfa: plan B"),
    planB: z.boolean().default(false).describe("fuerza la imagen fija aunque haya video"),
    inicio: z.number().min(0).describe("segundos"),
    fin: z.number().min(0).describe("segundos"),
  })
  .refine((t) => t.fin - t.inicio >= TOMA_MIN_S && t.fin - t.inicio <= TOMA_MAX_S, {
    message: `una toma de Bambú dura entre ${TOMA_MIN_S} y ${TOMA_MAX_S} s`,
  })
  .refine((t) => t.video !== "" || t.imagen !== "", { message: "una toma necesita video o imagen" })
  .refine((t) => !t.planB || t.imagen !== "", { message: "planB exige imagen" });
export type Toma = z.infer<typeof zToma>;

export const schema = z.object({
  marca: zMarca,
  alexander: z.string().default("").describe("video de Alexander (9:16 ya recortado) en public/ o URL; vacío = fondo liso"),
  palabras: z
    .array(
      z.object({
        word: z.string(),
        start: z.number().min(0),
        end: z.number().min(0),
        quien: z.enum(["alexander", "bambu"]),
      }),
    )
    .describe("palabras con tiempos en segundos y quién las dice"),
  tomas: z.array(zToma).default([]),
  duracionS: z.number().min(0).default(0).describe("0 = hasta la última palabra o toma, más 0,4 s"),
});
type Props = z.infer<typeof schema>;

const u = (px: number, ancho: number) => (px * ancho) / ANCHO;

/** Envolvente de la onda de Bambú: ataque 2 f, reposo 5 f. Usa el cuadro global. */
const Onda: React.FC<{ marca: Marca; desde: number; hasta: number; ancho: number }> = ({ marca, desde, hasta, ancho }) => {
  const f = useCurrentFrame();
  const env = Math.min(tween(f, desde, 2, "arriveGentle"), 1 - tween(f, hasta, 5, "leave"));
  const t = Math.floor(f / 3);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: u(6, ancho), height: u(44, ancho) }}>
      {[0, 1, 2].map((i) => {
        const h = 12 + (44 - 12) * random(`onda-${i}-${t}`);
        return (
          <div
            key={i}
            style={{ width: u(10, ancho), height: u(12 + (h - 12) * env, ancho), background: marca.acento, borderRadius: 999 }}
          />
        );
      })}
    </div>
  );
};

const Subtitulo: React.FC<{ frag: Fragmento; marca: Marca; ancho: number; conChip: boolean; conOnda: boolean }> = ({
  frag,
  marca,
  ancho,
  conChip,
  conOnda,
}) => {
  const f = useCurrentFrame();
  const desde = cuadros(frag.inicio);
  const entra = arrive(f, desde, 4, "arriveGentle");
  const color = frag.quien === "bambu" ? marca.acento : marca.texto;
  const dichas = frag.palabras.filter((p) => f >= cuadros(p.start)).length;
  const onda = conOnda ? <Onda marca={marca} desde={desde} hasta={cuadros(frag.fin)} ancho={ancho} /> : null;
  return (
    <div
      style={{
        position: "absolute",
        left: u(FRANJA_MEDIA.x0, ancho),
        top: u(FRANJA_MEDIA.y0, ancho),
        maxWidth: u(FRANJA_MEDIA.x1 - FRANJA_MEDIA.x0, ancho),
        opacity: entra,
        transform: `translateY(${(1 - entra) * u(12, ancho)}px)`,
      }}
    >
      <div style={{ position: "absolute", inset: 0, background: marca.fondo, opacity: 0.82, borderRadius: u(12, ancho) }} />
      <div
        style={{
          position: "relative",
          padding: `${u(16, ancho)}px ${u(24, ancho)}px`,
          fontFamily: `"${marca.fuentes.cuerpo}", sans-serif`,
          fontWeight: 600,
          fontSize: u(52, ancho),
          lineHeight: `${u(60, ancho)}px`,
          color,
        }}
      >
        {frag.palabras.map((p, i) => (
          <span key={i} style={{ visibility: i < dichas ? "visible" : "hidden" }}>
            {p.word}
            {i < frag.palabras.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
      {conChip || onda ? (
        <div style={{ position: "absolute", left: u(24, ancho), top: -u(22, ancho), display: "flex", alignItems: "center", gap: u(16, ancho) }}>
          {conChip ? (
            <div
              style={{
                height: u(44, ancho),
                padding: `0 ${u(20, ancho)}px`,
                display: "flex",
                alignItems: "center",
                background: marca.acento,
                color: marca.fondo,
                borderRadius: 999,
                fontFamily: `"${marca.fuentes.mono}", monospace`,
                fontWeight: 700,
                fontSize: u(28, ancho),
              }}
            >
              BAMBÚ
            </div>
          ) : null}
          {onda}
        </div>
      ) : null}
    </div>
  );
};

/** Una toma: la placa sube 12 f, la toma entra 4 f después y sale en 6 f hacia la derecha. Cuadro local. */
const TomaBambu: React.FC<{ toma: Toma; marca: Marca; ancho: number; durF: number }> = ({ toma, marca, ancho, durF }) => {
  const f = useCurrentFrame();
  const placa = arrive(f, 0, 12, "arriveSoft");
  const entra = arrive(f, 4, 12, "arriveSoft");
  const sale = leave(f, durF - 6, 6, "leave");
  const usaImagen = toma.planB || toma.video === "";
  // Plan B: imagen fija con movimiento leve (deriva de 3 % y flote de 6 px).
  const deriva = tween(f, 0, durF, "glide");
  const flote = Math.sin((f / 45) * Math.PI) * 6;
  const w = u(CAJA_BAMBU.x1 - CAJA_BAMBU.x0, ancho);
  const estilo: React.CSSProperties = { width: "100%", height: "100%", objectFit: "contain", objectPosition: "center bottom" };
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: u(PLACA_BAMBU.x0, ancho),
          top: u(PLACA_BAMBU.y0, ancho),
          width: w,
          height: u(PLACA_BAMBU.y1 - PLACA_BAMBU.y0, ancho),
          background: marca.acentoClaro,
          borderRadius: u(24, ancho),
          opacity: placa * (1 - sale),
          transform: `translateY(${(1 - placa) * u(40, ancho)}px) translateX(${sale * u(60, ancho)}px)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: u(CAJA_BAMBU.x0, ancho),
          top: u(CAJA_BAMBU.y0, ancho),
          width: w,
          height: u(CAJA_BAMBU.y1 - CAJA_BAMBU.y0, ancho),
          opacity: entra * (1 - sale),
          transform: `translateX(${sale * u(60, ancho)}px)`,
        }}
      >
        {usaImagen ? (
          <Img
            src={resolverMedia(toma.imagen)}
            style={{ ...estilo, transform: `translateY(${flote}px) scale(${1 + 0.03 * deriva})`, transformOrigin: "50% 100%" }}
          />
        ) : (
          <OffthreadVideo src={resolverMedia(toma.video)} transparent muted style={estilo} />
        )}
      </div>
    </>
  );
};

export const GlosarioHibrido: React.FC<Props> = ({ marca, alexander, palabras, tomas }) => {
  const { width } = useVideoConfig();
  const f = useCurrentFrame();
  const frags = fragmentar(palabras as PalabraDicha[]);
  const primeraBambu = frags.findIndex((x) => x.quien === "bambu");
  const conToma = (s: number) => tomas.some((t) => s >= t.inicio && s < t.fin);
  return (
    <AbsoluteFill style={{ background: marca.fondo }}>
      {alexander ? (
        <OffthreadVideo src={resolverMedia(alexander)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      ) : (
        <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 35%, ${marca.sombraCalida}, ${marca.fondo} 75%)` }} />
      )}
      {tomas.map((t, i) => (
        <Sequence key={i} from={cuadros(t.inicio)} durationInFrames={cuadros(t.fin) - cuadros(t.inicio)} layout="none">
          <TomaBambu toma={t} marca={marca} ancho={width} durF={cuadros(t.fin) - cuadros(t.inicio)} />
        </Sequence>
      ))}
      {frags.map((fr, i) =>
        f >= cuadros(fr.inicio) && f < cuadros(fr.fin) ? (
          <Subtitulo
            key={i}
            frag={fr}
            marca={marca}
            ancho={width}
            conChip={i === primeraBambu}
            conOnda={fr.quien === "bambu" && !conToma(fr.inicio)}
          />
        ) : null,
      )}
    </AbsoluteFill>
  );
};

const FRASE = (quien: "alexander" | "bambu", texto: string, desde: number, paso = 0.38) =>
  texto.split(" ").map((word, i) => ({ word, start: desde + i * paso, end: desde + i * paso + paso - 0.05, quien }));

const muestra: Props["palabras"] = [
  ...FRASE("alexander", "Bambú, ¿qué es un MCP?", 0.4),
  ...FRASE("bambu", "Fácil, Máster. Imagina un enchufe para la IA.", 3.6),
  ...FRASE("alexander", "Entonces conecta mis cosas.", 9.2),
];

export const glosarioHibrido = definir({
  id: "Plantilla-GlosarioHibrido",
  fuente: "masterplan/formato.md (Formato A, D-014) y DESIGN.md · Componentes base de video",
  resumen: "Glosario de un término con Alexander a cámara y tomas de Bambú, sobre la marca del Máster IA.",
  cuando: "Las piezas de glosario de El Master IA (formato A): un término, su definición y un ejemplo.",
  schema,
  componente: GlosarioHibrido,
  // Valores de muestra solo para maquetar en Studio; en producción la marca llega por props desde config/marca.json.
  defaultProps: {
    marca: {
      fondo: "#050705",
      texto: "#FFFFFF",
      acento: "#A3E635",
      acentoClaro: "#ECFCCB",
      acentoProfundo: "#3F6212",
      sombraCalida: "#0B1406",
      fuentes: { titulo: "Space Grotesk", cuerpo: "Inter", mono: "JetBrains Mono" },
    },
    alexander: "",
    palabras: muestra,
    tomas: [{ gesto: "entra-saluda", video: "", imagen: "marca/panda.png", planB: true, inicio: 3.4, fin: 8.4 }],
    duracionS: 0,
  },
  duracion: (p) => {
    const fin = Math.max(p.duracionS, ...p.palabras.map((w) => w.end), ...p.tomas.map((t) => t.fin));
    return Math.max(1, cuadros(p.duracionS > 0 ? p.duracionS : fin + 0.4));
  },
  formatos: ["vertical"],
});
