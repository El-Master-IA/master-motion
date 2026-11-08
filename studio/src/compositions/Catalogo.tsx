import { AbsoluteFill, Audio, getStaticFiles, Sequence, staticFile, useCurrentFrame } from "remotion";
import { ImpactFrame, LogoSting, Look, MaskTitle, ScrambleResolve } from "../components/presets";
import { sfx } from "../lib/cues";
import { useEscala } from "../lib/escala";
import { arrive, leave } from "../lib/motion";
import { marca } from "../marca/marca";
import { EstiloTrabajo } from "./Estilo";
import manifest from "./presets.manifest.json";
import { presetScenes } from "./Presets";

/**
 * MasterMotion-Catálogo: explainer de la herramienta que muestra cada preset del estudio en su mejor momento
 * (brief y beats en studio/storyboards/MasterMotion-Catalogo.md). Música a 120 BPM: compás = 60 f. Todos los
 * cortes caen en compás; cada capítulo abre con una tarjeta de 1 compás y cada preset dura 1 o 2 compases.
 * La etiqueta de cada clip dice qué preset es y qué hace: el video explica la herramienta mostrándola.
 */

const COMPAS = 60;
const C = marca.colores;

type Clip = { id: string; que: string; compases?: number };
type Capitulo = { n: string; titulo: string; linea: string; clips: Clip[] };

export const CAPITULOS: Capitulo[] = [
  {
    n: "01",
    titulo: "Tipografía",
    linea: "Texto con curvas de autor, no presets de pack.",
    clips: [
      { id: "MaskTitle", que: "Líneas que salen de una máscara" },
      { id: "CharCascade", que: "Letra por letra con spring" },
      { id: "WordRotator", que: "Una palabra que cambia", compases: 2 },
      { id: "StretchRepeater", que: "Repetición suiza estirada" },
      { id: "VariableAxisType", que: "Peso variable en onda", compases: 2 },
      { id: "ScrambleResolve", que: "Texto que se descifra" },
      { id: "MarkerHighlight", que: "Resaltador a mano" },
    ],
  },
  {
    n: "02",
    titulo: "Retención",
    linea: "Lo que sostiene a alguien mirando un reel.",
    clips: [
      { id: "KaraokeCaption", que: "Subtítulo palabra a palabra" },
      { id: "WordWindowCaption", que: "Ventanas de 1 a 3 palabras", compases: 2 },
      { id: "PunchIn", que: "Golpe de encuadre por evento" },
      { id: "LowerThird", que: "Nombre y cargo" },
      { id: "SpeedLines", que: "Líneas de velocidad de anime" },
      { id: "ImpactFrame", que: "Flash invertido y temblor" },
    ],
  },
  {
    n: "03",
    titulo: "Datos",
    linea: "Un dato por plano, con escala real.",
    clips: [
      { id: "CountUp", que: "Cifra que cuenta" },
      { id: "BarRace", que: "Barras que se adelantan", compases: 2 },
      { id: "UnitGrid", que: "37 de cada 100" },
      { id: "MapTrace", que: "Ruta editorial sobre mapa", compases: 2 },
      { id: "LineDraw", que: "Trazo que se dibuja" },
    ],
  },
  {
    n: "04",
    titulo: "Texturas",
    linea: "Estilos de impresión, papel y película.",
    clips: [
      { id: "Look", que: "Grano, viñeta y temperatura" },
      { id: "RisoLayer", que: "Risografía con registro" },
      { id: "BayerDither", que: "Trama de un bit" },
      { id: "BoilLine", que: "Trazo que hierve" },
      { id: "PaperTear", que: "Papel que se arranca" },
      { id: "GlitchHit", que: "Glitch de acento" },
      { id: "LottieLayer", que: "After Effects por Bodymovin" },
    ],
  },
  {
    n: "05",
    titulo: "Forma y 3D",
    linea: "Morph, cámara y Blender en el servidor.",
    clips: [
      { id: "ShapeMorph", que: "Una forma que se convierte en otra", compases: 2 },
      { id: "GooeyMerge", que: "Ideas que se funden" },
      { id: "IsoScene", que: "Diagrama isométrico" },
      { id: "DepthCards", que: "Tarjetas con profundidad" },
      { id: "Parallax", que: "Planos a distinta velocidad" },
      { id: "CameraRig", que: "Cámara viva" },
      { id: "BlenderLayer", que: "3D real, no mockup" },
      { id: "DeviceOrbit", que: "Grabación real en un teléfono 3D", compases: 2 },
      { id: "ClayRebote", que: "Plastilina con squash & stretch", compases: 2 },
    ],
  },
  {
    n: "06",
    titulo: "Transiciones",
    linea: "Pocas por pieza, cada una con motivo.",
    clips: [
      { id: "Whip", que: "Barrido con blur" },
      { id: "ZoomThrough", que: "Zoom a través" },
      { id: "MaskWipe", que: "Cortina diagonal" },
      { id: "SplitReveal", que: "La escena se abre" },
      { id: "NoiseBlocks", que: "Bloques de ruido" },
      { id: "ClockWipe", que: "Reloj con spring" },
      { id: "LightLeak", que: "Fuga de luz" },
      { id: "Datamosh", que: "Datamosh real, sin filtro", compases: 2 },
    ],
  },
];

const dur = (id: string) => manifest.find((m) => m.id === id)?.duration ?? COMPAS;
const still = (id: string) => manifest.find((m) => m.id === id)?.still ?? 30;

/** Cuadro de la escena desde el que arranca el clip: el still de control cae en la segunda mitad del clip. */
const offset = (id: string, largo: number) => Math.max(0, Math.min(dur(id) - largo, still(id) - Math.round(largo * 0.55)));

// ── Línea de tiempo (en compases) ──
type Bloque =
  | { tipo: "intro"; desde: number; largo: number }
  | { tipo: "capitulo"; desde: number; largo: number; cap: Capitulo }
  | { tipo: "clip"; desde: number; largo: number; clip: Clip; cap: Capitulo }
  | { tipo: "control"; desde: number; largo: number }
  | { tipo: "cierre"; desde: number; largo: number };

const armar = (): Bloque[] => {
  const out: Bloque[] = [];
  let t = 0;
  // Omit sobre una unión colapsa los campos propios de cada tipo: se omite "desde" en cada miembro.
  type SinDesde<T> = T extends unknown ? Omit<T, "desde"> : never;
  const push = (b: SinDesde<Bloque>) => {
    out.push({ ...b, desde: t } as Bloque);
    t += b.largo;
  };
  push({ tipo: "intro", largo: 3 * COMPAS });
  for (const cap of CAPITULOS) {
    push({ tipo: "capitulo", largo: COMPAS, cap });
    for (const clip of cap.clips) push({ tipo: "clip", largo: (clip.compases ?? 1) * COMPAS, clip, cap });
  }
  push({ tipo: "control", largo: 3 * COMPAS });
  push({ tipo: "cierre", largo: 4 * COMPAS });
  return out;
};

export const BLOQUES = armar();
export const CATALOGO_DURACION = BLOQUES[BLOQUES.length - 1].desde + BLOQUES[BLOQUES.length - 1].largo;

// ── Piezas ──

/** Etiqueta del clip: capítulo, nombre del preset y qué hace. Arriba a la izquierda, sobre una placa. */
const Etiqueta: React.FC<{ cap: Capitulo; clip: Clip; largo: number }> = ({ cap, clip, largo }) => {
  const f = useCurrentFrame();
  const { u, zona } = useEscala();
  const p = arrive(f, 3, 12, "arrive");
  const fuera = leave(f, largo - 8, 7, "leave");
  return (
    <div
      style={{
        position: "absolute",
        left: zona.lados * 0.6,
        top: zona.arriba * 0.6,
        padding: `${14 * u}px ${20 * u}px`,
        background: `${C.fondo}e6`,
        borderRadius: marca.radios.chico * u,
        borderLeft: `${4 * u}px solid ${C.acento}`,
        opacity: p * (1 - fuera),
        transform: `translateX(${(1 - p) * -16 * u}px)`,
      }}
    >
      <div style={{ fontFamily: marca.fuenteMono, fontSize: 18 * u, color: C.suave, letterSpacing: "0.04em" }}>
        {cap.n} · {cap.titulo.toUpperCase()}
      </div>
      <div style={{ fontFamily: marca.fuenteTitulo, fontWeight: 700, fontSize: 34 * u, color: C.texto, letterSpacing: "-0.02em", marginTop: 4 * u }}>
        {clip.id}
      </div>
      <div style={{ fontFamily: marca.fuenteTexto, fontSize: 22 * u, color: C.suave, marginTop: 2 * u }}>{clip.que}</div>
    </div>
  );
};

const ClipPreset: React.FC<{ cap: Capitulo; clip: Clip; largo: number }> = ({ cap, clip, largo }) => {
  const Escena = presetScenes[clip.id];
  const off = offset(clip.id, largo);
  return (
    <AbsoluteFill style={{ background: C.fondo }}>
      <Sequence from={-off} layout="none">
        <AbsoluteFill>
          <Escena />
        </AbsoluteFill>
      </Sequence>
      <Etiqueta cap={cap} clip={clip} largo={largo} />
    </AbsoluteFill>
  );
};

/** Tarjeta de capítulo: número grande en acento, título con máscara y la línea que explica el capítulo. */
const TarjetaCapitulo: React.FC<{ cap: Capitulo }> = ({ cap }) => {
  const f = useCurrentFrame();
  const { u, zona } = useEscala();
  sfx(f, "whoosh.short", 0);
  const linea = arrive(f, 16, 14, "arrive");
  return (
    <AbsoluteFill style={{ background: C.fondo, padding: `${zona.arriba * 1.6}px ${zona.lados * 1.4}px`, justifyContent: "center" }}>
      <div style={{ fontFamily: marca.fuenteMono, fontSize: 30 * u, color: C.acento, marginBottom: 18 * u, opacity: arrive(f, 0, 8, "arriveGentle") }}>
        CAPÍTULO {cap.n}
      </div>
      <MaskTitle lines={[cap.titulo]} delay={2} />
      <div style={{ fontFamily: marca.fuenteTexto, fontSize: 40 * u, color: C.suave, marginTop: 28 * u, opacity: linea, transform: `translateY(${(1 - linea) * 12 * u}px)` }}>
        {cap.linea}
      </div>
      <Look />
    </AbsoluteFill>
  );
};

const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const { u, zona } = useEscala();
  sfx(f, "hit", 60);
  const sub = arrive(f, 84, 16, "arrive");
  const total = PRESETS_EN_VIDEO;
  return (
    <AbsoluteFill style={{ background: C.fondo }}>
      <ImpactFrame at={60} fx={0.3} fy={0.45}>
        <AbsoluteFill style={{ background: C.fondo, padding: `0 ${zona.lados * 1.4}px`, justifyContent: "center" }}>
          <div style={{ fontFamily: marca.fuenteMono, fontSize: 28 * u, color: C.suave, marginBottom: 24 * u }}>estudio-motion · MIT</div>
          <ScrambleResolve text="MASTER MOTION" delay={6} duration={30} size={150} font="titulo" />
          <div style={{ fontFamily: marca.fuenteTexto, fontSize: 46 * u, color: C.texto, marginTop: 36 * u, maxWidth: 1250 * u, opacity: sub, transform: `translateY(${(1 - sub) * 14 * u}px)` }}>
            Un estudio de motion graphics hecho en código. <span style={{ color: C.acento }}>{total} presets</span> con criterio de motion designer.
          </div>
        </AbsoluteFill>
      </ImpactFrame>
      <Look />
    </AbsoluteFill>
  );
};

/** Control: la salida real de verify (styleframe de trabajo) con la regla del estudio encima. */
const Control: React.FC = () => {
  const f = useCurrentFrame();
  const { u, zona } = useEscala();
  sfx(f, "click", 40);
  const t = arrive(f, 100, 16, "arrive");
  return (
    <AbsoluteFill>
      <EstiloTrabajo />
      <div
        style={{
          position: "absolute",
          // Arriba: abajo a la izquierda el styleframe ya tiene su propio texto.
          left: zona.lados,
          top: zona.arriba,
          padding: `${18 * u}px ${24 * u}px`,
          background: `${C.fondo}eb`,
          borderRadius: marca.radios.chico * u,
          borderLeft: `${4 * u}px solid ${C.acento}`,
          opacity: t,
          transform: `translateY(${(1 - t) * 16 * u}px)`,
        }}
      >
        <div style={{ fontFamily: marca.fuenteMono, fontSize: 20 * u, color: C.suave }}>07 · CONTROL</div>
        <div style={{ fontFamily: marca.fuenteTitulo, fontWeight: 700, fontSize: 44 * u, color: C.texto, letterSpacing: "-0.02em", marginTop: 6 * u }}>
          Nada sale sin <span style={{ color: C.acento }}>verify en verde</span>.
        </div>
        <div style={{ fontFamily: marca.fuenteTexto, fontSize: 26 * u, color: C.suave, marginTop: 4 * u }}>Tipos, linter anti-look-IA y auditoría de cada cuadro.</div>
      </div>
    </AbsoluteFill>
  );
};

const Cierre: React.FC = () => {
  const f = useCurrentFrame();
  const { u } = useEscala();
  const t = arrive(f, 96, 16, "arrive");
  return (
    <AbsoluteFill style={{ background: C.fondo, justifyContent: "center", alignItems: "center" }}>
      <LogoSting wordmark="Master Motion" tagline="Motion con criterio" delay={6} />
      <div style={{ position: "absolute", bottom: 120 * u, fontFamily: marca.fuenteMono, fontSize: 26 * u, color: C.suave, opacity: t }}>
        Remotion · Blender · ffmpeg · El Master IA
      </div>
      <Look />
    </AbsoluteFill>
  );
};

// La música sale de ACE-Step en servidor-casa (scripts/catalogo-audio.sh la elige, la recorta y la deja en public/).
// Mientras no esté, la pieza renderiza muda en vez de fallar.
const CON_MUSICA = getStaticFiles().some((f) => f.name === "musica/catalogo.mp3");

export const PRESETS_EN_VIDEO =CAPITULOS.reduce((n, c) => n + c.clips.length, 0);

export const Catalogo: React.FC = () => (
  <AbsoluteFill style={{ background: C.fondo }}>
    {BLOQUES.map((b, i) => (
      <Sequence key={i} from={b.desde} durationInFrames={b.largo} premountFor={30}>
        {b.tipo === "intro" ? (
          <Intro />
        ) : b.tipo === "capitulo" ? (
          <TarjetaCapitulo cap={b.cap} />
        ) : b.tipo === "clip" ? (
          <ClipPreset cap={b.cap} clip={b.clip} largo={b.largo} />
        ) : b.tipo === "control" ? (
          <Control />
        ) : (
          <Cierre />
        )}
      </Sequence>
    ))}
    {CON_MUSICA && <Audio src={staticFile("musica/catalogo.mp3")} />}
  </AbsoluteFill>
);
