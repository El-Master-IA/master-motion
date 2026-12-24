import { zColor } from "@remotion/zod-types";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { cuadros } from "../../lib/formatos";
import { arrive, leave, tween } from "../../lib/motion";
import { marca as activa } from "../../marca/marca";
import { definir, esVideo, resolverMedia } from "../base";
import { fragmentar, type Fragmento, type PalabraDicha } from "./fragmentos";

/**
 * Plantilla `recap-evento`: recap vertical de un evento con voz en off. Clips y fotos a
 * pantalla completa en el orden del guion, subtítulos por palabra en la franja baja, título de
 * apertura, rótulo, palabras clave en placa, etiqueta de inserto y cierre de marca.
 *
 * Se renderiza muda: la voz, la música y los efectos se mezclan aparte y `scripts/master.sh --audio` los une.
 * La marca llega por props, y si no llega se usa la marca activa (`marca.json`). Solo 9:16.
 */

/** Franja baja de subtítulos y zona segura. */
const FRANJA_BAJA = { x0: 64, y0: 1264, x1: 940, y1: 1440 };
const SEGURA = { x0: 64, y0: 270, x1: 940 };
/** Caja del personaje o producto del cierre, y la placa sobre la que se apoya. */
const ANCHO = 1080;
const CAJA_PERSONAJE = { x0: 440, y0: 1000, x1: 940, y1: 1720 };
const PLACA_PERSONAJE = { x0: 440, y0: 1260, x1: 940, y1: 1720 };
const EMPUJE_F = 10;
const BARRIDO_F = 12;

/** Marca de la pieza. Por defecto, la activa. */
const zFuente = z.string().min(1).describe("familia tipográfica cargada (marca/fuentes.ts)");
const zMarca = z.object({
  fondo: zColor(),
  texto: zColor(),
  acento: zColor(),
  acentoClaro: zColor(),
  acentoProfundo: zColor(),
  sombraCalida: zColor(),
  fuentes: z.object({ titulo: zFuente, cuerpo: zFuente, mono: zFuente }),
});
type Marca = z.infer<typeof zMarca>;

const zTramo = { desde: z.number().min(0).describe("segundos"), hasta: z.number().min(0).describe("segundos") };

export const zClip = z.object({
  src: z.string().min(1).describe("video o foto en public/ o URL"),
  ...zTramo,
  entrada: z.number().min(0).default(0).describe("segundo del clip donde arranca"),
  ritmo: z.number().min(0.25).max(2).default(1).describe("velocidad de reproducción"),
  foto: z.boolean().default(false),
  transicion: z.enum(["corte", "empuje", "barrido"]).default("corte").describe("cómo entra"),
  zoom: z.number().min(0).max(0.2).default(0.05).describe("acercamiento lento a lo largo del clip"),
  foco: z.string().default("50% 50%").describe("object-position del encuadre"),
});
type Clip = z.infer<typeof zClip>;

export const schema = z.object({
  marca: zMarca,
  clips: z.array(zClip),
  palabras: z.array(z.object({ word: z.string(), start: z.number().min(0), end: z.number().min(0) })),
  titulo: z.object({ palabras: z.array(z.object({ texto: z.string(), desde: z.number().min(0) })), hasta: z.number().min(0) }),
  rotulo: z.object({ nombre: z.string(), detalle: z.string(), ...zTramo }),
  claves: z.object({ lineas: z.array(z.object({ texto: z.string(), desde: z.number().min(0) })), hasta: z.number().min(0) }),
  etiqueta: z.object({ texto: z.string(), ...zTramo }),
  cierre: z.object({
    desde: z.number().min(0),
    antetitulo: z.string(),
    titular: z.string(),
    cuerpo: z.string(),
    cuenta: z.string(),
    personaje: z.string().default("").describe("imagen o video con alfa de tu mascota o producto para el cierre; vacío = sin personaje"),
  }),
  duracionS: z.number().min(1),
});
type Props = z.infer<typeof schema>;

const u = (px: number, ancho: number) => (px * ancho) / ANCHO;
const titulos = (m: Marca) => `"${m.fuentes.titulo}", sans-serif`;
const mono = (m: Marca) => `"${m.fuentes.mono}", monospace`;

/** Un clip o foto a pantalla completa con acercamiento lento. Cuadro local. */
const Plano: React.FC<{ clip: Clip; durF: number }> = ({ clip, durF }) => {
  const f = useCurrentFrame();
  const entra = clip.transicion === "empuje" ? arrive(f, 0, EMPUJE_F, "arrive") : 1;
  const k = tween(f, 0, durF, "glide");
  const estilo: React.CSSProperties = {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    objectPosition: clip.foco,
    transform: `scale(${1 + clip.zoom * k})`,
  };
  return (
    <AbsoluteFill style={{ transform: `translateX(${(1 - entra) * 100}%)`, overflow: "hidden" }}>
      {clip.foto ? (
        <Img src={resolverMedia(clip.src)} style={estilo} />
      ) : (
        <OffthreadVideo src={resolverMedia(clip.src)} trimBefore={cuadros(clip.entrada)} playbackRate={clip.ritmo} muted style={estilo} />
      )}
    </AbsoluteFill>
  );
};

/** Barrido de máscara de acento de 12 f centrado en el corte: tapa el cuadro justo cuando cambia el plano. */
const Barrido: React.FC<{ marca: Marca; corte: number }> = ({ marca, corte }) => {
  const f = useCurrentFrame();
  const ini = corte - BARRIDO_F / 2;
  if (f < ini || f >= ini + BARRIDO_F) return null;
  const k = tween(f, ini, BARRIDO_F, "move");
  return <AbsoluteFill style={{ background: marca.acento, transform: `translateX(${(k * 2 - 1) * 104}%)` }} />;
};

const Placa: React.FC<{ marca: Marca; opacidad: number; radio: number }> = ({ marca, opacidad, radio }) => (
  <div style={{ position: "absolute", inset: 0, background: marca.fondo, opacity: opacidad, borderRadius: radio }} />
);

const Subtitulo: React.FC<{ frag: Fragmento; marca: Marca; ancho: number }> = ({ frag, marca, ancho }) => {
  const f = useCurrentFrame();
  const entra = arrive(f, cuadros(frag.inicio), 4, "arriveGentle");
  const dichas = frag.palabras.filter((p) => f >= cuadros(p.start)).length;
  return (
    <div
      style={{
        position: "absolute",
        left: u(FRANJA_BAJA.x0, ancho),
        top: u(FRANJA_BAJA.y0, ancho),
        maxWidth: u(FRANJA_BAJA.x1 - FRANJA_BAJA.x0, ancho),
        opacity: entra,
        transform: `translateY(${(1 - entra) * u(12, ancho)}px)`,
      }}
    >
      <Placa marca={marca} opacidad={0.82} radio={u(12, ancho)} />
      <div
        style={{
          position: "relative",
          padding: `${u(16, ancho)}px ${u(24, ancho)}px`,
          fontFamily: `"${marca.fuentes.cuerpo}", sans-serif`,
          fontWeight: 600,
          fontSize: u(52, ancho),
          lineHeight: `${u(60, ancho)}px`,
          color: marca.texto,
        }}
      >
        {frag.palabras.map((p, i) => (
          <span key={i} style={{ visibility: i < dichas ? "visible" : "hidden" }}>
            {p.word}
            {i < frag.palabras.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};

/** Apertura: las palabras del título caen una por una sobre fondo liso. */
const Titulo: React.FC<{ titulo: Props["titulo"]; marca: Marca; ancho: number }> = ({ titulo, marca, ancho }) => {
  const f = useCurrentFrame();
  if (f >= cuadros(titulo.hasta)) return null;
  return (
    <AbsoluteFill style={{ background: marca.fondo, justifyContent: "center", paddingLeft: u(SEGURA.x0, ancho) }}>
      <div style={{ fontFamily: titulos(marca), fontWeight: 700, fontSize: u(300, ancho), lineHeight: 0.92, color: marca.acento, letterSpacing: u(-8, ancho) }}>
        {titulo.palabras.map((p, i) => {
          const k = arrive(f, cuadros(p.desde), 7, "arrive");
          return (
            <div key={i} style={{ overflow: "hidden", paddingTop: u(70, ancho), marginTop: u(-70, ancho), paddingBottom: u(16, ancho) }}>
              <div style={{ transform: `translateY(${(1 - k) * 105}%)`, opacity: f >= cuadros(p.desde) ? 1 : 0 }}>{p.texto}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Rotulo: React.FC<{ rotulo: Props["rotulo"]; marca: Marca; ancho: number }> = ({ rotulo, marca, ancho }) => {
  const f = useCurrentFrame();
  const ini = cuadros(rotulo.desde);
  const fin = cuadros(rotulo.hasta);
  if (f < ini || f >= fin) return null;
  const k = arrive(f, ini, 12, "arriveSoft") * (1 - leave(f, fin - 8, 8, "leave"));
  return (
    <div style={{ position: "absolute", left: u(SEGURA.x0, ancho), top: u(1066, ancho), opacity: k, transform: `translateX(${(1 - k) * u(-40, ancho)}px)` }}>
      <Placa marca={marca} opacidad={0.92} radio={u(12, ancho)} />
      <div style={{ position: "relative", display: "flex", gap: u(20, ancho), padding: `${u(18, ancho)}px ${u(28, ancho)}px ${u(18, ancho)}px ${u(20, ancho)}px` }}>
        <div style={{ width: u(8, ancho), background: marca.acento, borderRadius: 999 }} />
        <div>
          <div style={{ fontFamily: titulos(marca), fontWeight: 700, fontSize: u(54, ancho), lineHeight: 1.1, color: marca.texto }}>{rotulo.nombre}</div>
          <div style={{ fontFamily: mono(marca), fontWeight: 500, fontSize: u(27, ancho), lineHeight: 1.5, color: marca.acento, letterSpacing: u(1.5, ancho) }}>
            {rotulo.detalle}
          </div>
        </div>
      </div>
    </div>
  );
};

/** Palabras clave apiladas, cada una en su placa, al ritmo de la voz. */
const Claves: React.FC<{ claves: Props["claves"]; marca: Marca; ancho: number }> = ({ claves, marca, ancho }) => {
  const f = useCurrentFrame();
  const fin = cuadros(claves.hasta);
  if (claves.lineas.length === 0 || f < cuadros(claves.lineas[0].desde) || f >= fin) return null;
  const sale = leave(f, fin - 6, 6, "leave");
  return (
    <div style={{ position: "absolute", left: u(SEGURA.x0, ancho), top: u(300, ancho), display: "flex", flexDirection: "column", alignItems: "flex-start", gap: u(14, ancho), opacity: 1 - sale }}>
      {claves.lineas.map((l, i) => {
        const ini = cuadros(l.desde);
        const k = arrive(f, ini, 8, "arrive");
        return (
          <div key={i} style={{ position: "relative", opacity: f >= ini ? 1 : 0, transform: `translateY(${(1 - k) * u(36, ancho)}px)` }}>
            <Placa marca={marca} opacidad={0.92} radio={u(12, ancho)} />
            <div style={{ position: "relative", padding: `${u(10, ancho)}px ${u(26, ancho)}px`, fontFamily: titulos(marca), fontWeight: 700, fontSize: u(72, ancho), lineHeight: 1.12, color: i === claves.lineas.length - 1 ? marca.acento : marca.texto }}>
              {l.texto}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const Etiqueta: React.FC<{ etiqueta: Props["etiqueta"]; marca: Marca; ancho: number }> = ({ etiqueta, marca, ancho }) => {
  const f = useCurrentFrame();
  const ini = cuadros(etiqueta.desde);
  const fin = cuadros(etiqueta.hasta);
  if (f < ini || f >= fin) return null;
  const k = arrive(f, ini + 4, 8, "arriveGentle") * (1 - leave(f, fin - 6, 6, "leave"));
  return (
    <div style={{ position: "absolute", left: u(SEGURA.x0, ancho), top: u(290, ancho), opacity: k }}>
      <Placa marca={marca} opacidad={0.92} radio={999} />
      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: u(14, ancho), padding: `${u(12, ancho)}px ${u(26, ancho)}px`, fontFamily: mono(marca), fontWeight: 700, fontSize: u(28, ancho), color: marca.texto, letterSpacing: u(1.5, ancho) }}>
        <div style={{ width: u(14, ancho), height: u(14, ancho), borderRadius: 999, background: marca.acento }} />
        {etiqueta.texto}
      </div>
    </div>
  );
};

/** Cierre de marca: bloque sobre fondo liso; todo queda quieto al final. Cuadro local. */
const Cierre: React.FC<{ cierre: Props["cierre"]; marca: Marca; ancho: number }> = ({ cierre, marca, ancho }) => {
  const f = useCurrentFrame();
  const paso = (i: number) => {
    const k = arrive(f, 6 + i * 5, 12, "arriveSoft");
    return { opacity: k, transform: `translateY(${(1 - k) * u(28, ancho)}px)` } as React.CSSProperties;
  };
  const placa = arrive(f, 18, 12, "arriveSoft");
  return (
    <AbsoluteFill style={{ background: marca.fondo }}>
      <div style={{ position: "absolute", left: u(SEGURA.x0, ancho), top: u(330, ancho), width: u(SEGURA.x1 - SEGURA.x0, ancho) }}>
        <div style={{ ...paso(1), display: "inline-block", background: marca.acento, color: marca.fondo, borderRadius: 999, padding: `${u(8, ancho)}px ${u(26, ancho)}px`, fontFamily: mono(marca), fontWeight: 700, fontSize: u(34, ancho), letterSpacing: u(2, ancho) }}>
          {cierre.antetitulo}
        </div>
        <div style={{ ...paso(2), marginTop: u(30, ancho), fontFamily: titulos(marca), fontWeight: 700, fontSize: u(118, ancho), lineHeight: 1.02, letterSpacing: u(-3, ancho), color: marca.texto }}>
          {cierre.titular}
        </div>
        <div style={{ ...paso(3), marginTop: u(36, ancho), fontFamily: `"${marca.fuentes.cuerpo}", sans-serif`, fontWeight: 500, fontSize: u(46, ancho), lineHeight: 1.3, color: marca.texto, opacity: undefined }}>
          <span style={{ opacity: 0.86 }}>{cierre.cuerpo}</span>
        </div>
        <div style={{ ...paso(4), marginTop: u(44, ancho), fontFamily: mono(marca), fontWeight: 700, fontSize: u(50, ancho), color: marca.acento }}>{cierre.cuenta}</div>
      </div>
      {cierre.personaje ? (
        <>
          <div
            style={{
              position: "absolute",
              left: u(PLACA_PERSONAJE.x0, ancho),
              top: u(PLACA_PERSONAJE.y0, ancho),
              width: u(PLACA_PERSONAJE.x1 - PLACA_PERSONAJE.x0, ancho),
              height: u(PLACA_PERSONAJE.y1 - PLACA_PERSONAJE.y0, ancho),
              background: marca.acentoClaro,
              borderRadius: u(24, ancho),
              opacity: placa,
              transform: `translateY(${(1 - placa) * u(40, ancho)}px)`,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: u(CAJA_PERSONAJE.x0, ancho),
              top: u(CAJA_PERSONAJE.y0, ancho),
              width: u(CAJA_PERSONAJE.x1 - CAJA_PERSONAJE.x0, ancho),
              height: u(CAJA_PERSONAJE.y1 - CAJA_PERSONAJE.y0, ancho),
              opacity: arrive(f, 22, 12, "arriveSoft"),
            }}
          >
            {esVideo(cierre.personaje) ? (
              <OffthreadVideo src={resolverMedia(cierre.personaje)} transparent muted style={{ width: "100%", height: "100%", objectFit: "contain", objectPosition: "center bottom" }} />
            ) : (
              <Img src={resolverMedia(cierre.personaje)} style={{ width: "100%", height: "100%", objectFit: "contain", objectPosition: "center bottom" }} />
            )}
          </div>
        </>
      ) : null}
    </AbsoluteFill>
  );
};

export const RecapEvento: React.FC<Props> = ({ marca, clips, palabras, titulo, rotulo, claves, etiqueta, cierre, duracionS }) => {
  const { width } = useVideoConfig();
  const f = useCurrentFrame();
  const total = cuadros(duracionS);
  const cierreF = cuadros(cierre.desde);
  // Un subtítulo no mezcla dos frases: se fragmenta frase por frase. En el cierre habla el bloque de marca.
  const frases: PalabraDicha[][] = [[]];
  for (const p of [...palabras].sort((a, b) => a.start - b.start)) {
    if (p.start >= cierre.desde) break;
    frases[frases.length - 1].push(p);
    if (/[.?!]$/.test(p.word)) frases.push([]);
  }
  const frags = frases.flatMap((fr) => fragmentar(fr));
  for (let i = 0; i < frags.length - 1; i++) frags[i].fin = Math.min(frags[i].fin, frags[i + 1].inicio);
  if (frags.length > 0) frags[frags.length - 1].fin = Math.min(frags[frags.length - 1].fin, cierre.desde);
  const barridos = [...clips.filter((c) => c.transicion === "barrido").map((c) => cuadros(c.desde)), cierreF];
  return (
    <AbsoluteFill style={{ background: marca.fondo }}>
      {clips.map((c, i) => {
        const ini = cuadros(c.desde);
        // El plano se sostiene unos cuadros más para quedar debajo del empuje del siguiente.
        const dur = Math.min(cuadros(c.hasta) + EMPUJE_F, total) - ini;
        return (
          <Sequence key={i} from={ini} durationInFrames={dur} layout="none">
            <Plano clip={c} durF={dur} />
          </Sequence>
        );
      })}
      <Sequence from={cierreF} layout="none">
        <Cierre cierre={cierre} marca={marca} ancho={width} />
      </Sequence>
      <Titulo titulo={titulo} marca={marca} ancho={width} />
      <Etiqueta etiqueta={etiqueta} marca={marca} ancho={width} />
      <Claves claves={claves} marca={marca} ancho={width} />
      <Rotulo rotulo={rotulo} marca={marca} ancho={width} />
      {frags.map((fr, i) => (f >= cuadros(fr.inicio) && f < cuadros(fr.fin) ? <Subtitulo key={i} frag={fr} marca={marca} ancho={width} /> : null))}
      {barridos.map((b, i) => (
        <Barrido key={i} marca={marca} corte={b} />
      ))}
    </AbsoluteFill>
  );
};

export const recapEvento = definir({
  id: "Plantilla-RecapEvento",
  fuente: "plantilla del estudio: recap de evento con voz en off",
  resumen: "Recap vertical de un evento con voz en off: clips y fotos a pantalla completa, subtítulos por palabra, título, rótulo, claves en placa y cierre de marca.",
  cuando: "Resumir un evento, charla o lanzamiento en 9:16 a partir de clips propios y una voz en off ya grabada.",
  schema,
  componente: RecapEvento,
  // Valores de muestra para maquetar en Studio; en producción todo llega por --props.
  defaultProps: {
    marca: {
      fondo: activa.colores.fondo,
      texto: activa.colores.texto,
      acento: activa.colores.acento,
      acentoClaro: activa.colores.acentoClaro,
      acentoProfundo: activa.colores.acentoProfundo,
      sombraCalida: activa.colores.sombraCalida,
      fuentes: { titulo: activa.fuentes.titulo, cuerpo: activa.fuentes.texto, mono: activa.fuentes.mono },
    },
    clips: [],
    palabras: [
      { word: "Esto", start: 1.2, end: 1.5 },
      { word: "pasó", start: 1.5, end: 1.9 },
      { word: "en", start: 1.9, end: 2.0 },
      { word: "el", start: 2.0, end: 2.1 },
      { word: "evento.", start: 2.1, end: 2.6 },
    ],
    titulo: { palabras: [{ texto: "UN", desde: 0.2 }, { texto: "AÑO.", desde: 0.5 }], hasta: 1 },
    rotulo: { nombre: "Tu nombre", detalle: "EVENTO · CIUDAD", desde: 1.2, hasta: 3 },
    claves: { lineas: [{ texto: "Una persona", desde: 3.2 }, { texto: "Un negocio", desde: 3.8 }], hasta: 5 },
    etiqueta: { texto: "ANTES DE LA CHARLA", desde: 1.2, hasta: 3 },
    cierre: { desde: 5, antetitulo: "COMENTA", titular: "¿De qué es tu negocio?", cuerpo: "Te dejo el paso a paso.", cuenta: activa.handle, personaje: "" },
    duracionS: 8,
  },
  duracion: (p) => cuadros(p.duracionS),
  formatos: ["vertical"],
});
