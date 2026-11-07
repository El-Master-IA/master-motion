import { linearTiming, type TransitionPresentation, type TransitionPresentationComponentProps } from "@remotion/transitions";
import { AbsoluteFill } from "remotion";
import { curves } from "../lib/motion";

/**
 * Transiciones del estudio (kb/04). Regla AI-14: máximo 2–3 tipos por pieza.
 * Todas usan la curva snap; la "velocidad" se vende con blur, no con duración.
 */

/** Timing estándar: 10 f con curva snap (whip, zoom). */
export const snapTiming = (durationInFrames = 10) => linearTiming({ durationInFrames, easing: curves.snap });

// ── Whip pan: barrido lateral con blur direccional (SVG, solo en X) ──
type WhipProps = { direction?: "left" | "right" };

const Whip: React.FC<TransitionPresentationComponentProps<WhipProps>> = ({
  children,
  presentationDirection,
  presentationProgress: p,
  passedProps,
}) => {
  const dir = passedProps.direction === "right" ? 1 : -1;
  const entering = presentationDirection === "entering";
  const x = entering ? (1 - p) * -dir * 100 : p * dir * 100;
  const blur = Math.sin(p * Math.PI) * 60;
  const id = `whip-${presentationDirection}`;
  return (
    <AbsoluteFill>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <filter id={id}>
          <feGaussianBlur stdDeviation={`${blur} 0`} />
        </filter>
      </svg>
      <AbsoluteFill style={{ transform: `translateX(${x}%)`, filter: blur > 0.5 ? `url(#${id})` : undefined }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

export const whip = (props: WhipProps = {}): TransitionPresentation<WhipProps> => ({ component: Whip, props });

// ── Zoom-through: la escena saliente se acerca y se desenfoca; la entrante llega desde atrás ──
const ZoomThrough: React.FC<TransitionPresentationComponentProps<Record<string, never>>> = ({
  children,
  presentationDirection,
  presentationProgress: p,
}) => {
  const entering = presentationDirection === "entering";
  const scale = entering ? 0.82 + 0.18 * p : 1 + 0.6 * p;
  const blur = entering ? (1 - p) * 14 : p * 18;
  const opacity = entering ? Math.min(1, p * 2) : 1 - Math.max(0, p * 2 - 1);
  return <AbsoluteFill style={{ transform: `scale(${scale})`, filter: `blur(${blur}px)`, opacity }}>{children}</AbsoluteFill>;
};

export const zoomThrough = (): TransitionPresentation<Record<string, never>> => ({ component: ZoomThrough, props: {} });

// ── Mask wipe diagonal: la entrante se destapa con un borde inclinado ──
const MaskWipe: React.FC<TransitionPresentationComponentProps<Record<string, never>>> = ({
  children,
  presentationDirection,
  presentationProgress: p,
}) => {
  if (presentationDirection === "exiting") {
    return <AbsoluteFill style={{ transform: `translateX(${-p * 8}%)` }}>{children}</AbsoluteFill>;
  }
  const edge = p * 140 - 20; // % del ancho
  return (
    <AbsoluteFill style={{ clipPath: `polygon(0 0, ${edge + 20}% 0, ${edge}% 100%, 0 100%)` }}>
      <AbsoluteFill style={{ transform: `translateX(${(1 - p) * 6}%)` }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

export const maskWipe = (): TransitionPresentation<Record<string, never>> => ({ component: MaskWipe, props: {} });
