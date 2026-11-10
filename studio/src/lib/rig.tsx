import { escalaXY, type Xf } from "./anclas";

/**
 * Capa con transformación propia que hereda la de su padre: el parenting y los null objects de
 * After Effects. Una `<Capa>` dentro de otra se mueve, gira y escala con ella, y además tiene su
 * movimiento propio alrededor de su pivote. Una `<Capa>` sin contenido visible es un null.
 *
 * El origen de la capa es su punto (x, y); el contenido se dibuja alrededor de ese origen. Con
 * `centrar`, el contenido queda centrado en él. El pivote va en px medidos desde el origen
 * (por ejemplo el hombro de un brazo: `pivote={[0, 0]}` y el brazo dibujado hacia abajo).
 *
 * Para el retraso entre padre e hijo (overlap, drag) usa `conRetraso` de `timeline.ts`; para saber
 * dónde queda un punto de la capa en el mundo, `enMundo` de `anclas.ts` con las mismas `Xf`.
 */
type Props = Xf & {
  children?: React.ReactNode;
  opacidad?: number;
  centrar?: boolean;
  desenfoque?: number; // px
  estilo?: React.CSSProperties;
};

export const Capa: React.FC<Props> = ({ x = 0, y = 0, rot = 0, escala, pivote = [0, 0], opacidad = 1, centrar = false, desenfoque = 0, estilo, children }) => {
  const [sx, sy] = escalaXY(escala);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 0,
        height: 0,
        transformOrigin: `${pivote[0]}px ${pivote[1]}px`,
        transform: `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${sx}, ${sy})`,
        opacity: opacidad,
        filter: desenfoque > 0.05 ? `blur(${desenfoque.toFixed(2)}px)` : undefined,
        ...estilo,
      }}
    >
      {centrar ? <div style={{ position: "absolute", left: 0, top: 0, transform: "translate(-50%, -50%)", width: "max-content" }}>{children}</div> : children}
    </div>
  );
};
