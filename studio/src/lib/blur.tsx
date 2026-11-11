import { CameraMotionBlur, Trail } from "@remotion/motion-blur";
import { useCurrentFrame } from "remotion";
import { auditEvent, auditOn } from "./audit";

/**
 * Cuántas muestras necesita el obturador para que el barrido no se vea a escalones.
 *
 * Con velocidad `v` (px por cuadro en pantalla) y obturador `o`, lo que se mueve se barre
 * `v · o / 360` px. Las muestras reparten ese barrido en copias; si entre dos copias quedan más de
 * ~3 px, un borde duro se ve como una escalera de bandas en vez de un difuminado. Por eso:
 *
 *   muestras = ⌈ v · (o / 360) / paso ⌉      (paso = 3 px por defecto, tope `max`)
 *
 * A 180° (obturador de cine), medido en 1920 × 1080:
 *
 *   velocidad (px/cuadro)   barrido (px)   muestras
 *   hasta 6                 3              1 (no hace falta blur)
 *   24                      12             4
 *   48                      24             8
 *   72                      36             12
 *   96                      48             16
 *   144                     72             24
 *   192 o más               96             32 (tope; más rápido que esto ya es un whip: usa la transición)
 *
 * Con 8 muestras fijas, todo lo que pase de ~48 px/cuadro deja bandas. Bordes muy contrastados
 * (blanco sobre negro) agradecen `paso={2}`.
 */
export const muestrasPara = (velocidad: number, obturador = 180, paso = 3, max = 32) =>
  Math.max(1, Math.min(max, Math.ceil((Math.abs(velocidad) * (obturador / 360)) / Math.max(0.5, paso))));

type BlurProps = {
  children: React.ReactNode;
  obturador?: number; // grados; 180 = cine
  /** Muestras fijas. Se ignora si llega `velocidad`. */
  muestras?: number;
  /**
   * Velocidad en pantalla de lo más rápido que hay dentro, en px por cuadro (la de la cámara con
   * `velocidadCamara()` de mundo.tsx, la de un objeto con `velocidad()` de timeline.ts). Con ella las
   * muestras se ajustan cuadro a cuadro: pocas cuando casi nada se mueve (render barato) y las
   * necesarias en el pico (sin bandas).
   */
  velocidad?: number;
  paso?: number; // px máximos entre dos muestras
  maxMuestras?: number;
  activo?: boolean;
};

/**
 * Motion blur de obturador (el interruptor de motion blur de After Effects). Renderiza sus hijos
 * varias veces dentro del intervalo del obturador y las promedia: lo que se mueve rápido se barre
 * y lo quieto queda nítido. Va alrededor de lo que se mueve (el `<Mundo>`, una capa rápida), no
 * de toda la pieza: multiplica el costo del render por el número de muestras, así que el render
 * final corre en servidor-casa.
 *
 * Importante: lo animado tiene que calcularse DENTRO del blur (un componente hijo que llame a
 * `useCurrentFrame()`). Si los valores se calculan afuera y se pasan por props, todas las muestras
 * reciben el mismo instante y no hay barrido. La `velocidad`, en cambio, se calcula afuera.
 *
 * En la auditoría no se aplica (no hay píxeles) y deja constancia de que la pieza tiene blur, para
 * la regla B-01.
 */
export const BlurCamara: React.FC<BlurProps> = ({
  children,
  obturador = 180,
  muestras = 8,
  velocidad,
  paso = 3,
  maxMuestras = 32,
  activo = true,
}) => {
  const frame = useCurrentFrame();
  if (activo) auditEvent(frame, 0, { kind: "blur" });
  if (!activo || auditOn()) return <>{children}</>;
  const n = velocidad === undefined ? muestras : muestrasPara(velocidad, obturador, paso, maxMuestras);
  // Siempre el mismo árbol (aunque sea con 1 muestra): así React no desmonta la escena al cambiar el número.
  return (
    <CameraMotionBlur shutterAngle={obturador} samples={Math.max(1, Math.round(n))}>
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
