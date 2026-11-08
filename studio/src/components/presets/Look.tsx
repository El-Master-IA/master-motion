import { AbsoluteFill, useCurrentFrame } from "remotion";
import { marca } from "../../marca/marca";

type Props = {
  grain?: number; // opacidad del grano, 0.04–0.10
  vignette?: number; // 0–1
  warmth?: string; // tinte de sombras (temperatura), color CSS
};

/**
 * Pase de look final (kb/06): grano animado, viñeta y un tinte de la marca en las sombras.
 * Va como última capa de toda composición: quita el "plano digital" (AI-25, AI-32).
 */
export const Look: React.FC<Props> = ({ grain = 0.07, vignette = 0.5, warmth = marca.colores.sombraCalida }) => {
  const frame = useCurrentFrame();
  // Semilla distinta cada 2 frames: el grano vive, pero no parpadea como estática.
  const seed = Math.floor(frame / 2) % 97;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: warmth, mixBlendMode: "soft-light", opacity: 0.35 }} />
      <AbsoluteFill
        style={{
          background: `radial-gradient(130% 100% at 50% 45%, transparent 45%, rgba(8,6,4,${vignette}) 100%)`,
        }}
      />
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: grain, mixBlendMode: "overlay" }}>
        <filter id={`grain-${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#grain-${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};
