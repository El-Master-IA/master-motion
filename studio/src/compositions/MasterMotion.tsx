import { TransitionSeries } from "@remotion/transitions";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import {
  BlenderLayer,
  CameraRig,
  CountUp,
  GlitchHit,
  LineDraw,
  LogoSting,
  Look,
  MarkerHighlight,
  MaskTitle,
  Parallax,
  maskWipe,
  snapTiming,
  whip,
} from "../components/presets";
import datos from "../data/master-motion.json";
import { sfx } from "../lib/cues";
import { useEscala } from "../lib/escala";
import { arrive, staggerDelay, tween } from "../lib/motion";
import { marca } from "../marca/marca";

/**
 * Demo v0.1.0 · Master Motion (brief y beats en studio/storyboards/MasterMotion.md).
 * Música: opción 1 de ACE-Step, 112 BPM (un pulso = 16 f, un compás = 64 f). Los cortes caen en compases;
 * la música termina sola a los 17 s y el logo queda quieto en silencio hasta el final.
 */

// Límites de escena en cuadros absolutos (compases de la música).
const B = [0, 65, 130, 193, 256, 320, 384, 464, 570] as const;
const WHIP = 10; // transición en el límite 4 (curvas → cámara)
const WIPE = 14; // transición en el límite 6 (3D → linter)
export const MASTER_MOTION_DURACION = B[B.length - 1];

const C = marca.colores;

// ── Piezas comunes ──

/** Bloque de texto anclado al tercio superior izquierdo, dentro de la zona segura. */
const Bloque: React.FC<{ children: React.ReactNode; arriba?: number; extra?: number }> = ({ children, arriba, extra = 0 }) => {
  const { zona, alto, vertical } = useEscala();
  return (
    <AbsoluteFill
      style={{
        paddingLeft: zona.lados + extra,
        paddingRight: zona.lados,
        paddingTop: Math.max(zona.arriba, alto * (arriba ?? (vertical ? 0.3 : 0.2))),
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** Fondo de marca con un brillo de acento que deriva lento y la cámara viva de cada escena. */
const Escena: React.FC<{ children: React.ReactNode; brillo?: [number, number]; seed: string }> = ({ children, brillo = [20, 25], seed }) => (
  <AbsoluteFill style={{ background: C.fondo }}>
    <CameraRig push={0.045} drift={5} seed={seed}>
      <AbsoluteFill style={{ background: `radial-gradient(65% 45% at ${brillo[0]}% ${brillo[1]}%, ${C.acento}17 0%, transparent 70%)` }} />
      {children}
    </CameraRig>
  </AbsoluteFill>
);

const titulo = (vertical: boolean, horizontal: number, vert: number) => (vertical ? vert : horizontal);

// ── 1 · Gancho: "Todos hacen motion con IA." ──
const S1: React.FC = () => {
  const f = useCurrentFrame();
  const { u, vertical } = useEscala();
  const linea = arrive(f, 26, 18, "arriveSoft");
  sfx(f, "pop", 2);
  return (
    <Escena seed="s1">
      <Bloque>
        <MaskTitle lines={vertical ? ["Todos hacen", "motion", "con IA."] : ["Todos hacen", "motion con IA."]} delay={2} size={titulo(vertical, 128, 158)} />
        <div style={{ height: 8 * u, width: 360 * u, marginTop: 34 * u, background: C.linea, borderRadius: 4 }}>
          <div style={{ height: "100%", width: `${linea * 100}%`, background: C.suave, borderRadius: 4 }} />
        </div>
        {/* Caricatura del look de IA que la escena 2 tacha: degradado morado-azul, glow neón y destello. */}
        <div style={{ display: "flex", gap: 22 * u, marginTop: 46 * u, alignItems: "center" }}>
          {MUESTRAS.map((m, i) => {
            const p = arrive(f, 34 + i * 7, 12, "arriveSoft");
            return (
              <div key={i} style={{ opacity: Math.min(1, p / 0.6), transform: `translateY(${(1 - p) * 20 * u}px) scale(${0.9 + 0.1 * p})` }}>
                {m(u)}
              </div>
            );
          })}
        </div>
      </Bloque>
    </Escena>
  );
};

const MUESTRAS: ((u: number) => React.ReactNode)[] = [
  // motion-lint-disable AI-20: caricatura intencional del look de IA (escena 1 de la demo)
  (u) => <div style={{ width: 150 * u, height: 64 * u, borderRadius: 32 * u, background: "linear-gradient(90deg, #7C3AED, #06B6D4)" }} />,
  (u) => <div style={{ width: 64 * u, height: 64 * u, borderRadius: "50%", background: "#22D3EE", boxShadow: `0 0 ${40 * u}px ${12 * u}px #22D3EE88` }} />,
  (u) => <div style={{ fontSize: 58 * u, lineHeight: 1 }}>✨</div>,
];

// ── 2 · "Y se nota." + los tells que lo delatan ──
const TELLS = ["easing lineal", "todo entra a la vez", "glow neón"];
const S2: React.FC = () => {
  const f = useCurrentFrame();
  const { u, vertical } = useEscala();
  sfx(f, "glitch", 0);
  sfx(f, "click", 44);
  return (
    <GlitchHit at={0} frames={4} seed="nota">
      <Escena seed="s2" brillo={[70, 30]}>
        <Bloque>
          <MarkerHighlight before="Y" mark="se nota." delay={8} size={titulo(vertical, 150, 196)} />
          <div style={{ display: "flex", flexDirection: "column", gap: 14 * u, marginTop: 48 * u }}>
            {TELLS.map((t, i) => {
              const ini = 22 + staggerDelay(i, TELLS.length, 10);
              const p = arrive(f, ini, 14);
              const raya = arrive(f, ini + 10, 10, "arriveGentle");
              return (
                <div
                  key={t}
                  style={{
                    position: "relative",
                    fontFamily: marca.fuenteMono,
                    fontSize: (vertical ? 50 : 40) * u,
                    color: C.texto,
                    opacity: Math.min(1, p / 0.6) * 0.82,
                    transform: `translateX(${(1 - p) * -24 * u}px)`,
                    alignSelf: "flex-start",
                  }}
                >
                  {t}
                  <div style={{ position: "absolute", left: -6 * u, right: -6 * u, top: "52%", height: 6 * u, background: C.acento, transform: `scaleX(${raya})`, transformOrigin: "0% 50%" }} />
                </div>
              );
            })}
          </div>
        </Bloque>
      </Escena>
    </GlitchHit>
  );
};

// ── 3 · "Estudiamos 16 referentes que no se notan." ──
const S3: React.FC = () => {
  const f = useCurrentFrame();
  const { u, zona, alto } = useEscala();
  const kicker = arrive(f, 0, 12);
  const pie = arrive(f, 26, 14, "arriveGentle");
  const pulso = arrive(f, 44, 16, "arriveSoft");
  sfx(f, "tick", 44);
  return (
    <Escena seed="s3" brillo={[30, 60]}>
      <Bloque arriba={0.24}>
        <div
          style={{
            fontFamily: marca.fuenteTexto,
            fontWeight: 600,
            fontSize: 34 * u,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: C.acento,
            marginBottom: 18 * u,
            opacity: Math.min(1, kicker / 0.6),
            transform: `translateY(${(1 - kicker) * 14 * u}px)`,
          }}
        >
          Estudiamos
        </div>
        <CountUp to={datos.referentes} label="referentes que no se notan." delay={6} duration={38} />
        <div
          style={{
            fontFamily: marca.fuenteMono,
            fontSize: 30 * u,
            color: C.suave,
            marginTop: 26 * u,
            opacity: Math.min(1, pie / 0.6),
            transform: `translateY(${(1 - pie) * 10 * u}px)`,
          }}
        >
          proceso · técnica · resultados · qué se toma
        </div>
      </Bloque>
      {/* Pulso de acento cuando el número se fija (en el tick). */}
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <div
          style={{
            position: "absolute",
            left: zona.lados - 40 * u,
            top: alto * 0.24 + 40 * u,
            width: 320 * u,
            height: 320 * u,
            borderRadius: "50%",
            border: `${4 * u}px solid ${C.acento}`,
            opacity: pulso > 0 ? 0.6 * (1 - pulso) : 0,
            transform: `scale(${0.6 + 0.8 * pulso})`,
          }}
        />
      </AbsoluteFill>
    </Escena>
  );
};

// ── 4 · "Curvas de autor." ──
const CURVA = "M 40 360 C 200 360, 260 40, 960 40"; // forma de arrive (0.16, 1, 0.3, 1) en un lienzo 1000×400
const S4: React.FC = () => {
  const f = useCurrentFrame();
  const { u, vertical } = useEscala();
  const codigo = arrive(f, 34, 14, "arriveGentle");
  sfx(f, "land", 10);
  return (
    <Escena seed="s4" brillo={[75, 70]}>
      <Bloque>
        <MaskTitle lines={["Curvas", "de autor."]} delay={6} size={titulo(vertical, 128, 178)} highlight={["autor"]} />
        <div style={{ width: (vertical ? 900 : 1100) * u, marginTop: 40 * u }}>
          <LineDraw d={CURVA} delay={0} duration={30} width={9} />
        </div>
        <div
          style={{
            fontFamily: marca.fuenteMono,
            fontSize: 30 * u,
            color: C.suave,
            marginTop: 16 * u,
            opacity: Math.min(1, codigo / 0.6),
            transform: `translateY(${(1 - codigo) * 10 * u}px)`,
          }}
        >
          arrive · cubic-bezier(0.16, 1, 0.3, 1)
        </div>
      </Bloque>
    </Escena>
  );
};

// ── 5 · "Cámara con intención." ──
const S5: React.FC = () => {
  const f = useCurrentFrame();
  const { u, vertical, ancho, alto, zona } = useEscala();
  const anillo = tween(f, 12, 26, "arriveSoft");
  const foco = tween(f, 40, 18, "move"); // cambio de foco: el primer plano se aclara, el anillo se aleja
  const pie = arrive(f, 28, 14, "arriveGentle");
  sfx(f, "whoosh.short", 0);
  return (
    <AbsoluteFill style={{ background: C.fondo }}>
      <Parallax
        travel={vertical ? 90 : 200}
        push={0.06}
        layers={[
          { depth: 0.15, node: <AbsoluteFill style={{ background: `radial-gradient(70% 55% at 65% 45%, ${C.acentoProfundo}55 0%, ${C.fondo} 75%)` }} /> },
          {
            depth: 0.3,
            blur: foco * 6,
            node: (
              <AbsoluteFill>
                <div
                  style={{
                    position: "absolute",
                    left: ancho * 0.5,
                    top: alto * (vertical ? 0.58 : 0.42),
                    width: 420 * u,
                    height: 420 * u,
                    borderRadius: "50%",
                    border: `${6 * u}px solid ${C.acento}`,
                    opacity: 0.55 * anillo,
                    transform: `scale(${0.7 + 0.3 * anillo})`,
                  }}
                />
              </AbsoluteFill>
            ),
          },
          {
            depth: 0.4,
            node: (
              <AbsoluteFill>
                <Bloque extra={zona.lados * 0.8}>
                  <MaskTitle lines={["Cámara con", "intención."]} delay={4} size={titulo(vertical, 128, 150)} highlight={["intención"]} />
                  <div
                    style={{
                      fontFamily: marca.fuenteMono,
                      fontSize: (vertical ? 32 : 28) * u,
                      color: C.suave,
                      marginTop: 22 * u,
                      opacity: Math.min(1, pie / 0.6),
                      transform: `translateY(${(1 - pie) * 10 * u}px)`,
                    }}
                  >
                    push · parallax de 4 planos · foco
                  </div>
                </Bloque>
              </AbsoluteFill>
            ),
          },
          {
            depth: 1,
            blur: 12 - foco * 8,
            node: (
              <AbsoluteFill>
                <div style={{ position: "absolute", right: -80 * u, bottom: alto * 0.12, width: 260 * u, height: 260 * u, borderRadius: "50%", background: C.acento, opacity: 0.7 }} />
              </AbsoluteFill>
            ),
          },
        ]}
      />
    </AbsoluteFill>
  );
};

// ── 6 · "3D real, no mockup." ──
const S6: React.FC = () => {
  const f = useCurrentFrame();
  const { u, vertical } = useEscala();
  const dato = arrive(f, 30, 14, "arriveGentle");
  sfx(f, "land", 14);
  return (
    <Escena seed="s6" brillo={[60, 65]}>
      <Bloque arriba={vertical ? 0.14 : 0.22}>
        <div style={{ display: "flex", flexDirection: vertical ? "column" : "row", alignItems: vertical ? "flex-start" : "center", gap: (vertical ? 40 : 120) * u, width: "100%" }}>
          <div>
            <MaskTitle lines={["3D real,", "no mockup."]} delay={2} size={titulo(vertical, 120, 158)} highlight={["mockup"]} />
            <div
              style={{
                fontFamily: marca.fuenteMono,
                fontSize: 28 * u,
                color: C.suave,
                marginTop: 20 * u,
                opacity: Math.min(1, dato / 0.6),
                transform: `translateY(${(1 - dato) * 10 * u}px)`,
              }}
            >
              Blender · {datos.blenderGpuSegPorCuadro.toLocaleString("es-CO")} s por cuadro en GPU
            </div>
          </div>
          <div style={{ alignSelf: vertical ? "center" : undefined }}>
            <BlenderLayer src={staticFile("blender/telefono-giro.webm")} width={vertical ? 560 : 440} delay={2} />
          </div>
        </div>
      </Bloque>
    </Escena>
  );
};

// ── 7 · "Un linter que no deja pasar el look de IA." ──
const REGLAS = ["AI-01", "AI-02", "AI-11", "AI-20", "F-01"];
const S7: React.FC = () => {
  const f = useCurrentFrame();
  const { u, vertical } = useEscala();
  const verde = arrive(f, 58, 14, "arriveSoft");
  sfx(f, "click", 58);
  return (
    <Escena seed="s7" brillo={[25, 70]}>
      <Bloque>
        <MaskTitle lines={["Un linter que", "no deja pasar", "el look de IA."]} delay={4} size={titulo(vertical, 112, 142)} highlight={["IA"]} />
        <div style={{ display: "flex", flexWrap: "wrap", gap: 14 * u, marginTop: 44 * u, maxWidth: 900 * u }}>
          {REGLAS.map((r, i) => {
            const ini = 30 + staggerDelay(i, REGLAS.length, 14);
            const p = arrive(f, ini, 12, "arriveSoft");
            const ok = arrive(f, ini + 8, 8, "arriveGentle");
            return (
              <div
                key={r}
                style={{
                  fontFamily: marca.fuenteMono,
                  fontWeight: 600,
                  fontSize: 30 * u,
                  padding: `${10 * u}px ${18 * u}px`,
                  borderRadius: marca.radios.chico * u,
                  border: `${2 * u}px solid ${ok > 0.5 ? C.acento : C.linea}`,
                  color: ok > 0.5 ? C.acento : C.suave,
                  opacity: Math.min(1, p / 0.6),
                  transform: `translateY(${(1 - p) * 18 * u}px)`,
                }}
              >
                {r} {ok > 0.5 ? "✓" : ""}
              </div>
            );
          })}
        </div>
        <div
          style={{
            fontFamily: marca.fuenteMono,
            fontSize: (vertical ? 34 : 30) * u,
            color: C.acento,
            marginTop: 30 * u,
            opacity: Math.min(1, verde / 0.6),
            transform: `translateY(${(1 - verde) * 12 * u}px)`,
          }}
        >
          verify: todo en verde
        </div>
      </Bloque>
    </Escena>
  );
};

// ── 8 · Logo: "Master Motion" / "Motion con criterio" ──

/** Símbolo de la herramienta: dos «m» que son la misma curva de velocidad. */
const Simbolo: React.FC = () => {
  const { u } = useEscala();
  return (
    <div style={{ width: 150 * u, height: 150 * u, borderRadius: 26 * u, background: C.acento, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <svg width={104 * u} height={104 * u} viewBox="0 0 104 104" fill="none" stroke={C.fondo} strokeWidth={11} strokeLinecap="round">
        <path d="M 10 80 C 22 80 22 24 32 24 C 42 24 42 80 52 80 C 62 80 62 24 72 24 C 82 24 82 80 94 80" />
      </svg>
    </div>
  );
};
const S8: React.FC = () => {
  const f = useCurrentFrame();
  const { vertical } = useEscala();
  sfx(f, "hit", 8, { keep: true }); // el logo termina quieto: hold de ~3 s en silencio (AI-44)
  return (
    <Escena seed="s8" brillo={[50, 50]}>
      <AbsoluteFill style={{ justifyContent: "center", paddingLeft: vertical ? 72 : 160 }}>
        <LogoSting wordmark="Master Motion" tagline="Motion con criterio" delay={2} mark={<Simbolo />} />
      </AbsoluteFill>
    </Escena>
  );
};

// Duración de cada secuencia para que cada transición quede centrada en su compás.
const dur = (i: number) => {
  const largo = B[i + 1] - B[i];
  const antes = i === 4 ? WHIP / 2 : i === 6 ? WIPE / 2 : 0;
  const despues = i === 3 ? WHIP / 2 : i === 5 ? WIPE / 2 : 0;
  return largo + antes + despues;
};

export const MasterMotion: React.FC = () => (
  <AbsoluteFill style={{ background: C.fondo }}>
    <Audio src={staticFile("musica/master-motion.mp3")} />
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={dur(0)}>
        <S1 />
      </TransitionSeries.Sequence>
      <TransitionSeries.Sequence durationInFrames={dur(1)}>
        <S2 />
      </TransitionSeries.Sequence>
      <TransitionSeries.Sequence durationInFrames={dur(2)}>
        <S3 />
      </TransitionSeries.Sequence>
      <TransitionSeries.Sequence durationInFrames={dur(3)}>
        <S4 />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={whip({ direction: "left" })} timing={snapTiming(WHIP)} />
      <TransitionSeries.Sequence durationInFrames={dur(4)}>
        <S5 />
      </TransitionSeries.Sequence>
      <TransitionSeries.Sequence durationInFrames={dur(5)}>
        <S6 />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={maskWipe()} timing={snapTiming(WIPE)} />
      <TransitionSeries.Sequence durationInFrames={dur(6)}>
        <S7 />
      </TransitionSeries.Sequence>
      <TransitionSeries.Sequence durationInFrames={dur(7)}>
        <S8 />
      </TransitionSeries.Sequence>
    </TransitionSeries>
    <Look grain={0.07} vignette={0.55} />
  </AbsoluteFill>
);
