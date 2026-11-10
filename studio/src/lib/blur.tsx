import { CameraMotionBlur, Trail } from "@remotion/motion-blur";
import { useCurrentFrame } from "remotion";
import { auditEvent, auditOn } from "./audit";

/**
 * Motion blur de obturador (el interruptor de motion blur de After Effects). Renderiza sus hijos
 * varias veces dentro del intervalo del obturador y las promedia: lo que se mueve rápido se barre
 * y lo quieto queda nítido. Va alrededor de lo que se mueve (el `<Mundo>`, una capa rápida), no
 * de toda la pieza: multiplica el costo del render por `muestras`, así que el render final corre
 * en servidor-casa.
 *
 * Importante: lo animado tiene que calcularse DENTRO del blur (un componente hijo que llame a
 * `useCurrentFrame()`). Si los valores se calculan afuera y se pasan por props, todas las muestras
 * reciben el mismo instante y no hay barrido.
 *
 * 180° es el obturador de cine. En la auditoría no se aplica (no hay píxeles) y deja constancia de
 * que la pieza tiene blur, para la regla B-01.
 */
export const BlurCamara: React.FC<{ children: React.ReactNode; obturador?: number; muestras?: number; activo?: boolean }> = ({
  children,
  obturador = 180,
  muestras = 8,
  activo = true,
}) => {
  const frame = useCurrentFrame();
  if (activo) auditEvent(frame, 0, { kind: "blur" });
  if (!activo || auditOn()) return <>{children}</>;
  return (
    <CameraMotionBlur shutterAngle={obturador} samples={muestras}>
      {children}
    </CameraMotionBlur>
  );
};

/** Estela: copias atrasadas que se desvanecen (el efecto Echo de After Effects). Para trazos y objetos lanzados. */
export const Estela: React.FC<{ children: React.ReactNode; capas?: number; atraso?: number; opacidad?: number }> = ({
  children,
  capas = 4,
  atraso = 0.4,
  opacidad = 0.5,
}) => {
  const frame = useCurrentFrame();
  auditEvent(frame, 0, { kind: "blur" });
  if (auditOn()) return <>{children}</>;
  return (
    <Trail layers={capas} lagInFrames={atraso} trailOpacity={opacidad}>
      {children}
    </Trail>
  );
};
