import { loadFont as cargarMontserrat } from "@remotion/google-fonts/Montserrat";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FPS } from "../lib/formatos";

/**
 * «EntradaDigitalex 3D»: B-roll sin voz ni música. El iPhone 3D (Blender, servidor-casa) con la grabación real
 * del flujo en su pantalla (editada a 1,4x, sin tiempos muertos y con los datos personales desenfocados),
 * sobre la marca de DigitaleX 2.0 (dossier: turquesa #00A7B7, negro y blanco, píldoras blancas).
 *
 * Los cuadros del teléfono viven en public/assets/entrada-digitalex/3d/0001.png… (render con alfa de
 * studio/out/entrada-digitalex-3d/blender/pantalla_3d.py). La grabación arranca en el segundo 2.
 */
const { fontFamily: MONT } = cargarMontserrat("normal", { weights: ["600", "800", "900"], subsets: ["latin"] });
const C = { turquesa: "#00A7B7", negro: "#000000", blanco: "#FFFFFF" };
const A = (f: string) => staticFile(`assets/entrada-digitalex/${f}`);

const CUADROS_3D = 1139; // 38 s a 30 fps
export const ENTRADA_DIGITALEX_3D_DURACION = CUADROS_3D;

// Pasos en segundos de la escena (grabación desde 2 s + tiempos de editado-v2.mp4).
const s = (t: number) => Math.round(t * FPS);
const PASOS = [
  { n: 1, texto: "Descarga la app", t0: s(0.4), t1: s(7.71) },
  { n: 2, texto: "Crea tu cuenta", t0: s(7.71), t1: s(20.71) },
  { n: 3, texto: "Toca DigitaleX", t0: s(20.71), t1: s(23.43) },
  { n: 4, texto: "Solicita tu entrada", t0: s(23.43), t1: s(28.0) },
  { n: 5, texto: "Recibe tu QR", t0: s(28.0), t1: s(35.0) },
];
const CIERRE = s(35.0);

const Paso: React.FC<{ n: number; texto: string; t0: number; t1: number }> = ({ n, texto, t0, t1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < t0 - 2 || frame > t1 + 10) return null;
  const entra = spring({ frame: frame - t0, fps, config: { damping: 14, stiffness: 170, mass: 0.7 } });
  const sale = interpolate(frame, [t1 - 2, t1 + 8], [0, 1], { easing: Easing.in(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const num = spring({ frame: frame - t0 - 5, fps, config: { damping: 14, stiffness: 200, mass: 0.6 } });
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 96,
        display: "flex",
        justifyContent: "center",
        opacity: Math.min(entra * 1.4, 1) * (1 - sale),
        transform: `translateY(${(1 - entra) * 46 - sale * 40}px) scale(${0.86 + 0.14 * entra - 0.06 * sale})`,
      }}
    >
      <div style={{ display: "inline-flex", alignItems: "center", gap: 22, background: C.blanco, borderRadius: 999, padding: "14px 44px 14px 14px", fontFamily: MONT, boxShadow: "0 14px 34px rgba(0,60,70,.28)" }}>
        <div style={{ width: 88, height: 88, borderRadius: "50%", background: C.turquesa, color: C.blanco, fontWeight: 900, fontSize: 50, display: "grid", placeItems: "center", transform: `scale(${num})` }}>{n}</div>
        <div style={{ color: C.negro, fontWeight: 900, fontSize: 46, textTransform: "uppercase", whiteSpace: "nowrap" }}>{texto}</div>
      </div>
    </div>
  );
};

const Info: React.FC<{ titulo: string; detalle: string; desde: number }> = ({ titulo, detalle, desde }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = spring({ frame: frame - desde, fps, config: { damping: 15, stiffness: 160 } });
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 18, background: C.blanco, borderRadius: 999, padding: "12px 36px 12px 12px", fontFamily: MONT, opacity: k, transform: `translateX(${(1 - k) * -60}px)` }}>
      <div style={{ width: 66, height: 66, borderRadius: "50%", background: C.turquesa }} />
      <div>
        <div style={{ fontWeight: 900, fontSize: 32, color: C.negro, lineHeight: 1 }}>{titulo}</div>
        <div style={{ fontWeight: 600, fontSize: 22, color: C.negro, marginTop: 4 }}>{detalle}</div>
      </div>
    </div>
  );
};

export const EntradaDigitalex3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const cierre = spring({ frame: frame - CIERRE, fps, config: { damping: 18, stiffness: 90, mass: 1 } });
  const n = Math.min(CUADROS_3D, frame + 1);
  // La retícula se desliza despacio: el fondo nunca está muerto.
  const deriva = (frame * 0.35) % 96;
  return (
    <AbsoluteFill style={{ background: C.turquesa }}>
      <AbsoluteFill
        style={{
          backgroundImage: "linear-gradient(rgba(255,255,255,.08) 2px,transparent 2px),linear-gradient(90deg,rgba(255,255,255,.08) 2px,transparent 2px)",
          backgroundSize: "96px 96px",
          backgroundPosition: `${-deriva}px ${-deriva * 0.5}px`,
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 55% at 50% 58%, rgba(255,255,255,.10), rgba(0,50,60,.30) 100%)" }} />
      <Img
        src={A(`3d/${String(n).padStart(4, "0")}.png`)}
        style={{
          position: "absolute",
          inset: 0,
          width,
          height,
          transform: `translateY(${cierre * 470}px) scale(${1 - cierre * 0.42})`,
          transformOrigin: "50% 60%",
        }}
      />
      {PASOS.map((p) => (
        <Paso key={p.n} {...p} />
      ))}
      {frame >= CIERRE - 2 && (
        <div style={{ position: "absolute", left: 60, right: 60, top: 120, display: "flex", flexDirection: "column", alignItems: "center", opacity: Math.min(1, cierre * 1.3) }}>
          <Img src={A("marca/digitalex-wordmark.png")} style={{ width: 900, transform: `scale(${0.8 + 0.2 * cierre})` }} />
          <div style={{ display: "flex", flexDirection: "column", gap: 18, alignItems: "center", marginTop: 34 }}>
            <Info titulo="30 DE NOVIEMBRE" detalle="De 9:00 a.m. a 8:00 p.m." desde={CIERRE + 8} />
            <Info titulo="PLAZA MAYOR" detalle="Gran Salón · Medellín" desde={CIERRE + 13} />
            <Info titulo="ENTRADA GRATUITA" detalle="Pídela en la app Feria Effix" desde={CIERRE + 18} />
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
