import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { Look, PlanoInclinado, Terminal } from "../components/presets";
import type { LineaTerminal } from "../components/presets/Terminal";
import { useEscala } from "../lib/escala";
import { arrive, tween } from "../lib/motion";
import { marca } from "../marca/marca";

/**
 * Styleframes de la v2 de la demo (studio/storyboards/MasterMotion-estilo.md): material real de la herramienta
 * sobre un fondo físico renderizado en Blender. Sin titulares: el producto es el héroe y el texto es chico.
 */
export const ESTILO_DURACION = 150;
const C = marca.colores;

// Salida real de `node scripts/verify.mjs --genre anuncio --comp MasterMotion-vertical` (2026-11-07).
const VERIFY: LineaTerminal[] = [
  { texto: "node scripts/verify.mjs --genre anuncio --comp MasterMotion-vertical", tipo: "comando" },
  { texto: "" },
  { texto: "ok    Tipos (tsc)                4.0 s  ok", tipo: "ok" },
  { texto: "ok    Linter anti-look-IA        0.6 s  motion-lint: 31 archivos · 0 errores", tipo: "ok" },
  { texto: "ok    Prueba del linter          0.5 s  test-lint: OK (13 reglas detectadas)", tipo: "ok" },
  { texto: "ok    KB con fuentes             0.1 s  check-kb: 14 archivos · 0 con problemas", tipo: "ok" },
  { texto: "ok    DB de SFX y paleta         0.2 s  sfx-db: 512 sonidos · paleta 11/11 roles", tipo: "ok" },
  { texto: "ok    Prueba de la auditoría     8.8 s  test-audit: OK (7 reglas detectadas)", tipo: "ok" },
  { texto: "ok    Auditoría dinámica        41.3 s  motion-audit: 0 warnings/errores", tipo: "ok" },
  { texto: "" },
  { texto: "verify: todo en verde", tipo: "final" },
];

const Fondo: React.FC = () => {
  const { vertical } = useEscala();
  const f = useCurrentFrame();
  const deriva = tween(f, 0, ESTILO_DURACION, "glide");
  return (
    <AbsoluteFill style={{ background: "#020302" }}>
      <Img
        src={staticFile(`estilo/fondo-${vertical ? "vertical" : "horizontal"}.jpg`)}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.04 + 0.03 * deriva})` }}
      />
    </AbsoluteFill>
  );
};

/** Rótulo chico al estilo de las referencias: frase corta en minúscula y una etiqueta mono, sobre un velo oscuro local. */
const Rotulo: React.FC<{ frase: string; etiqueta: string; abajo?: boolean; derecha?: boolean }> = ({ frase, etiqueta, abajo = true, derecha = false }) => {
  const f = useCurrentFrame();
  const { u, zona } = useEscala();
  const p = arrive(f, 20, 18, "arriveGentle");
  return (
    <AbsoluteFill
      style={{
        justifyContent: abajo ? "flex-end" : "flex-start",
        alignItems: derecha ? "flex-end" : "flex-start",
        textAlign: derecha ? "right" : "left",
        padding: `${zona.arriba}px ${zona.lados}px ${zona.abajo}px`,
      }}
    >
      <div
        style={{
          position: "relative",
          opacity: Math.min(1, p / 0.6),
          transform: `translateY(${(1 - p) * 10 * u}px)`,
        }}
      >
        <div style={{ position: "absolute", inset: `${-90 * u}px ${-140 * u}px`, background: "radial-gradient(closest-side, rgba(2,3,2,0.92), rgba(2,3,2,0))" }} />
        <div style={{ position: "relative", fontFamily: marca.fuenteMono, fontSize: 22 * u, letterSpacing: "0.22em", textTransform: "uppercase", color: C.acento, marginBottom: 12 * u }}>
          {etiqueta}
        </div>
        <div style={{ position: "relative", fontFamily: marca.fuenteTitulo, fontWeight: 500, fontSize: 40 * u, letterSpacing: "-0.01em", color: C.texto }}>{frase}</div>
      </div>
    </AbsoluteFill>
  );
};

export const EstiloTrabajo: React.FC = () => {
  const { vertical } = useEscala();
  return (
    <AbsoluteFill>
      <Fondo />
      <PlanoInclinado rotX={vertical ? 30 : 24} rotY={vertical ? -18 : -18} rotZ={vertical ? 12 : 8} escala={vertical ? 0.78 : 1.1} foco={[62, 98]} desenfoque={7} deslizar={60} x={vertical ? 8 : 0} y={vertical ? -10 : -6}>
        <Terminal titulo="master-motion — verify" lineas={VERIFY} delay={4} ancho={vertical ? 1250 : 1500} />
      </PlanoInclinado>
      <Rotulo etiqueta="verify" frase="cada pieza pasa por la misma revisión." />
      <Look grain={0.06} vignette={0.5} />
    </AbsoluteFill>
  );
};

export const EstiloEstudio: React.FC = () => {
  const { vertical, u } = useEscala();
  return (
    <AbsoluteFill>
      <Fondo />
      <PlanoInclinado rotX={vertical ? 26 : 20} rotY={vertical ? 24 : 20} rotZ={vertical ? -12 : -6} escala={vertical ? 0.85 : 0.95} foco={[70, 100]} desenfoque={8} deslizar={50} x={vertical ? 6 : 14} y={vertical ? -8 : -10}>
        <Img src={staticFile("estilo/studio-captura.jpg")} style={{ width: 1600 * u, borderRadius: 14 * u, boxShadow: `0 ${60 * u}px ${140 * u}px rgba(0,0,0,0.7)`, display: "block" }} />
      </PlanoInclinado>
      {/* Un segundo plano en primer término, desenfocado: el cuadro que After Effects armó por MCP. */}
      <AbsoluteFill style={{ perspective: 1800 * u }}>
        <Img
          src={staticFile("estilo/ae-still.png")}
          style={{
            position: "absolute",
            width: (vertical ? 760 : 820) * u,
            left: vertical ? -180 * u : -120 * u,
            top: vertical ? 220 * u : 60 * u,
            borderRadius: 12 * u,
            filter: `blur(${10 * u}px) grayscale(1) brightness(0.7)`,
            opacity: 0.85,
            transform: "rotateY(28deg) rotateX(14deg)",
          }}
        />
      </AbsoluteFill>
      <Rotulo etiqueta="remotion · after effects · blender" frase="la pieza vive en su línea de tiempo." />
      <Look grain={0.06} vignette={0.5} />
    </AbsoluteFill>
  );
};

export const EstiloCierre: React.FC = () => {
  const { vertical, u, zona } = useEscala();
  const f = useCurrentFrame();
  const empuje = tween(f, 0, ESTILO_DURACION, "glide");
  const p = arrive(f, 24, 20, "arriveSoft");
  return (
    <AbsoluteFill style={{ background: "#030403" }}>
      <Img
        src={staticFile(`estilo/panda-${vertical ? "vertical" : "horizontal"}.jpg`)}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1 + 0.035 * empuje})` }}
      />
      <AbsoluteFill
        style={{
          padding: `${zona.arriba}px ${zona.lados}px ${zona.abajo * (vertical ? 0.55 : 1)}px`,
          justifyContent: vertical ? "flex-end" : "center",
          alignItems: vertical ? "flex-start" : "flex-end",
          textAlign: vertical ? "left" : "right",
          opacity: Math.min(1, p / 0.6),
          transform: `translateY(${(1 - p) * 12 * u}px)`,
        }}
      >
        <div style={{ fontFamily: marca.fuenteTitulo, fontWeight: 500, fontSize: (vertical ? 64 : 58) * u, letterSpacing: "-0.02em", color: C.texto }}>master motion</div>
        <div style={{ fontFamily: marca.fuenteMono, fontSize: 22 * u, letterSpacing: "0.24em", textTransform: "uppercase", color: C.acento, marginTop: 14 * u }}>
          motion con criterio · el master ia
        </div>
      </AbsoluteFill>
      <Look grain={0.05} vignette={0.45} />
    </AbsoluteFill>
  );
};
