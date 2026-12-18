import { random } from "remotion";
import { arrive, mix, tween } from "../../lib/motion";

/**
 * Esqueleto común de los personajes de «Personajes» (Bambú y El Máster). Cada personaje es SVG escrito en código,
 * de frente, con el origen en el suelo entre los pies (y negativa hacia arriba). La pose es un vector de números,
 * así dos poses se mezclan campo a campo y cualquier acción de `poses.ts` se encadena con cualquier otra.
 *
 * Brazos y piernas: A es la extremidad del lado izquierdo de la pantalla y B la del derecho. Los ángulos van en
 * grados y abren hacia afuera: 0 = colgando, 90 = horizontal hacia su lado, 180 = arriba. El codo (o la rodilla)
 * sigue la misma convención relativa al segmento de arriba: positivo sigue abriendo, negativo dobla hacia el cuerpo.
 */
export type Pose = {
  inclina: number; // grados del torso sobre la cadera (+ = hacia la derecha de pantalla)
  salto: number; // px hacia arriba
  aplasta: number; // 0 = normal; + aplasta (squash), − estira
  cabeza: number; // grados
  cabezaX: number;
  cabezaY: number;
  hombroA: number;
  codoA: number;
  hombroB: number;
  codoB: number;
  caderaA: number;
  rodillaA: number;
  caderaB: number;
  rodillaB: number;
  ojos: number; // apertura 0–1,3 (menos de 0,35 con sonrisa alta = ojos felices ^ ^)
  ojoX: number; // −1 a 1
  ojoY: number;
  cejas: number; // −1 (ceño) a 1 (arriba)
  sonrisa: number; // −1 a 1
  bocaO: number; // 0–1, boca abierta por gesto (sorpresa, risa); la voz suma la suya
  mira: number; // −1 a 1: gira la cara hacia un lado (desplaza ojos, nariz y boca)
  sudor: number; // 0–1
  golpe: number; // 0–1: destello de impacto en la punta del objeto de la mano B
  brillo: number; // 0–1: chispas de celebración
  manoObjeto: number; // > 0 el objeto va en la mano B; < 0 en la A
};

export const POSE_BASE: Pose = {
  inclina: 0,
  salto: 0,
  aplasta: 0,
  cabeza: 0,
  cabezaX: 0,
  cabezaY: 0,
  hombroA: 10,
  codoA: 6,
  hombroB: 10,
  codoB: 6,
  caderaA: 4,
  rodillaA: 0,
  caderaB: 4,
  rodillaB: 0,
  ojos: 1,
  ojoX: 0,
  ojoY: 0,
  cejas: 0,
  sonrisa: 0.35,
  bocaO: 0,
  mira: 0,
  sudor: 0,
  golpe: 0,
  brillo: 0,
  manoObjeto: 1,
};

export const mezclarPose = (a: Pose, b: Pose, k: number): Pose => {
  if (k <= 0) return a;
  if (k >= 1) return b;
  const r = { ...a };
  for (const c of Object.keys(a) as (keyof Pose)[]) r[c] = mix(k, a[c], b[c]);
  return r;
};

/** Medidas de un personaje en sus unidades (origen en el suelo). Las poses las usan para la cinemática inversa. */
export type Esqueleto = {
  cadera: number; // y de las articulaciones de la cadera
  caderaX: number;
  muslo: number;
  pierna: number;
  hombroX: number;
  hombroY: number;
  brazo: number;
  antebrazo: number;
  cuello: number; // y del pivote de la cabeza
  cabezaY: number; // centro de la cabeza
  cabezaR: number; // radio horizontal de la cabeza
  menton: number; // y del mentón
  frente: number; // y de la frente (para el brazo de secarse)
  alto: number; // de los pies a lo más alto
};

const RAD = 180 / Math.PI;

/**
 * Cinemática inversa de dos huesos: ángulos de hombro y codo (en la convención de arriba) para que la mano del
 * lado `lado` llegue a `objetivo`. `codoAbajo` elige hacia dónde se dobla el codo.
 */
export const alcanzar = (
  esq: Esqueleto,
  lado: "a" | "b",
  objetivo: { x: number; y: number },
  codoAbajo = true,
): { hombro: number; codo: number } => {
  const s = { x: lado === "a" ? -esq.hombroX : esq.hombroX, y: esq.hombroY };
  const L1 = esq.brazo;
  const L2 = esq.antebrazo;
  const dx = objetivo.x - s.x;
  const dy = objetivo.y - s.y;
  const d = Math.min(L1 + L2 - 0.5, Math.max(Math.abs(L1 - L2) + 0.5, Math.hypot(dx, dy)));
  // Ángulo SVG que lleva el vector (0, 1) hacia el objetivo.
  const tObj = Math.atan2(-dx, dy);
  const alfa = Math.acos(Math.min(1, Math.max(-1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
  const beta = Math.acos(Math.min(1, Math.max(-1, (L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2))));
  // Con el codo "abajo" el hueso de arriba gira hacia afuera del cuerpo y el antebrazo vuelve.
  const signo = (lado === "a" ? 1 : -1) * (codoAbajo ? 1 : -1);
  const t1 = tObj + signo * alfa;
  const rel = -signo * (Math.PI - beta);
  const k = lado === "a" ? 1 : -1;
  return { hombro: k * t1 * RAD, codo: k * rel * RAD };
};

/** Normaliza un ángulo a (−180, 180]. */
export const angulo = (a: number) => {
  let r = ((a + 180) % 360 + 360) % 360 - 180;
  if (r === -180) r = 180;
  return r;
};

// ── Voz: la boca se abre con las palabras (cada sílaba es un golpe de apertura) ──────────────────────────
export type Palabra = { text: string; start: number; end: number };

const silabas = (t: string) => Math.max(1, (t.toLowerCase().match(/[aeiouáéíóúü]+/g) ?? []).length);

/** Apertura 0–1 de la boca en `frame` según la palabra que suena. */
export const aperturaVoz = (palabras: Palabra[], frame: number) => {
  const w = palabras.find((p) => frame >= p.start && frame < Math.max(p.end, p.start + 3));
  if (!w) return 0;
  const dur = Math.max(3, w.end - w.start);
  const fase = (frame - w.start) / dur;
  const n = silabas(w.text);
  const amp = 0.55 + 0.45 * random(`voz-${w.start}`);
  return Math.abs(Math.sin(Math.PI * n * fase)) * amp;
};

// ── Parpadeo: cada personaje con su propio ritmo, irregular (no metrónomo) ──────────────────────────────
export const parpadeo = (semilla: string, frame: number) => {
  let t = 18 + Math.floor(random(`${semilla}-0`) * 30);
  for (let i = 1; t <= frame + 6; i++) {
    const d = frame - t;
    if (d >= 0 && d < 6) return d < 2 ? 1 - d * 0.45 : d < 3 ? 0.1 : (d - 2) / 4;
    t += 62 + Math.floor(random(`${semilla}-${i}`) * 80);
  }
  return 1;
};

// ── Utilidades de dibujo ────────────────────────────────────────────────────────────────────────────────
export const TINTA = "#1C1F18";
export const TRAZO = 5; // grosor de contorno de los personajes, en sus unidades

/** Extremidad de dos segmentos (brazo o pierna) dibujada como trazos redondos: primero el contorno, luego el color. */
export const Extremidad: React.FC<{
  x: number;
  y: number;
  rot1: number; // grados SVG del segmento de arriba (0 = colgando)
  rot2: number; // relativo
  l1: number;
  l2: number;
  grosor: number;
  color: string;
  /** Color del primer tramo del segmento de arriba (la manga) y qué fracción cubre. */
  manga?: { color: string; largo: number; grosor: number };
  /** Lo que va en la punta (mano, pie), en coordenadas de la punta del segundo segmento. */
  punta?: React.ReactNode;
  /** Pie: no gira con la pierna (queda paralelo al suelo). */
  pie?: React.ReactNode;
  /** Color del segundo segmento si cambia (antebrazo de piel bajo la manga). */
  color2?: string;
}> = ({ x, y, rot1, rot2, l1, l2, grosor, color, manga, punta, pie, color2 }) => {
  const seg = (pase: "c" | "r") => {
    const w = pase === "c" ? grosor + TRAZO * 2 : grosor;
    return (
      <g transform={`translate(${x} ${y}) rotate(${rot1})`}>
        <line x1={0} y1={0} x2={0} y2={l1} stroke={pase === "c" ? TINTA : color} strokeWidth={w} strokeLinecap="round" />
        <g transform={`translate(0 ${l1}) rotate(${rot2})`}>
          <line x1={0} y1={0} x2={0} y2={l2} stroke={pase === "c" ? TINTA : (color2 ?? color)} strokeWidth={w} strokeLinecap="round" />
        </g>
        {manga ? (
          <line
            x1={0}
            y1={-4}
            x2={0}
            y2={l1 * manga.largo}
            stroke={pase === "c" ? TINTA : manga.color}
            strokeWidth={pase === "c" ? manga.grosor + TRAZO * 2 : manga.grosor}
            strokeLinecap="round"
          />
        ) : null}
      </g>
    );
  };
  return (
    <g>
      {seg("c")}
      {seg("r")}
      <g transform={`translate(${x} ${y}) rotate(${rot1}) translate(0 ${l1}) rotate(${rot2}) translate(0 ${l2})`}>{punta}</g>
      {pie ? <g transform={`translate(${x} ${y}) rotate(${rot1}) translate(0 ${l1}) rotate(${rot2}) translate(0 ${l2}) rotate(${-(rot1 + rot2)})`}>{pie}</g> : null}
    </g>
  );
};

/** Boca: línea con la curva de la sonrisa o, abierta, una forma oscura con lengua. */
export const Boca: React.FC<{ x: number; y: number; ancho: number; sonrisa: number; abre: number; alto?: number }> = ({
  x,
  y,
  ancho,
  sonrisa,
  abre,
  alto = 30,
}) => {
  const w = ancho / 2;
  if (abre < 0.06) {
    return (
      <path
        d={`M ${x - w} ${y - sonrisa * 3} Q ${x} ${y + sonrisa * 16} ${x + w} ${y - sonrisa * 3}`}
        fill="none"
        stroke={TINTA}
        strokeWidth={4.5}
        strokeLinecap="round"
      />
    );
  }
  const h = abre * alto;
  const ww = w * (1 - abre * 0.25);
  const top = y - sonrisa * 3;
  return (
    <g>
      <path
        d={`M ${x - ww} ${top} Q ${x} ${top + sonrisa * 10} ${x + ww} ${top} Q ${x + ww * 0.6} ${top + h + sonrisa * 4} ${x} ${top + h + sonrisa * 6} Q ${x - ww * 0.6} ${top + h + sonrisa * 4} ${x - ww} ${top} Z`}
        fill="#4A1C17"
        stroke={TINTA}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      {abre > 0.35 ? <ellipse cx={x} cy={top + h * 0.82 + sonrisa * 4} rx={ww * 0.5} ry={h * 0.2} fill="#D9776B" /> : null}
    </g>
  );
};

/** Ojo: blanco con pupila; con `apertura` baja se cierra (párpado), y en modo feliz es un arco. */
export const Ojo: React.FC<{ x: number; y: number; r: number; apertura: number; mx: number; my: number; feliz?: boolean; pupila?: string }> = ({
  x,
  y,
  r,
  apertura,
  mx,
  my,
  feliz,
  pupila = "#2A1D14",
}) => {
  if (feliz) {
    return <path d={`M ${x - r} ${y + r * 0.3} Q ${x} ${y - r * 0.9} ${x + r} ${y + r * 0.3}`} fill="none" stroke={TINTA} strokeWidth={4.5} strokeLinecap="round" />;
  }
  const a = Math.max(0.08, apertura);
  if (a < 0.2) return <line x1={x - r} y1={y} x2={x + r} y2={y} stroke={TINTA} strokeWidth={4.5} strokeLinecap="round" />;
  return (
    <g transform={`translate(${x} ${y}) scale(1 ${Math.min(1.25, a)})`}>
      <circle r={r} fill="#FBFAF4" stroke={TINTA} strokeWidth={3.5} />
      <circle cx={mx * r * 0.38} cy={my * r * 0.38} r={r * 0.56} fill={pupila} />
      <circle cx={mx * r * 0.38 + r * 0.2} cy={my * r * 0.38 - r * 0.22} r={r * 0.17} fill="#FBFAF4" />
    </g>
  );
};

/** Gotas de sudor que nacen en la sien y caen, en ciclo, mientras `sudor` > 0. */
export const Sudor: React.FC<{ x: number; y: number; sudor: number; frame: number; lado?: 1 | -1 }> = ({ x, y, sudor, frame, lado = 1 }) => {
  if (sudor < 0.05) return null;
  return (
    <g opacity={Math.min(1, sudor * 1.5)}>
      {[0, 1].map((i) => {
        const ciclo = 26 + i * 7;
        const t = ((frame + i * 13) % ciclo) / ciclo;
        const dx = lado * (i ? 22 : 0);
        const caida = tween(t * ciclo, 0, ciclo, "leave") * 70;
        const op = t < 0.75 ? 1 : 1 - (t - 0.75) / 0.25;
        return (
          <path
            key={i}
            transform={`translate(${x + dx} ${y + caida + i * 18}) scale(${0.8 + i * 0.2})`}
            d="M 0 -16 Q 11 0 9 6 A 9 9 0 1 1 -9 6 Q -11 0 0 -16 Z"
            fill="#D6E9EE"
            stroke={TINTA}
            strokeWidth={3.5}
            opacity={op}
          />
        );
      })}
    </g>
  );
};

/** Chispas de celebración (lima con contorno) alrededor de un punto. */
export const Chispas: React.FC<{ x: number; y: number; brillo: number; frame: number; radio: number }> = ({ x, y, brillo, frame, radio }) => {
  if (brillo < 0.05) return null;
  return (
    <g>
      {[0, 1, 2, 3].map((i) => {
        const ciclo = 18 + i * 3;
        const t = ((frame + i * 5) % ciclo) / ciclo;
        const p = arrive(t * ciclo, 0, ciclo * 0.5, "arrive");
        const a = (-150 + i * 40 + random(`ch-${i}`) * 20) * (Math.PI / 180);
        const d = radio * (0.9 + p * 0.35);
        const s = (1 - Math.abs(t * 2 - 1)) * brillo * (0.8 + random(`chs-${i}`) * 0.5);
        if (s < 0.05) return null;
        return (
          <path
            key={i}
            transform={`translate(${x + Math.cos(a) * d} ${y + Math.sin(a) * d}) scale(${s})`}
            d="M 0 -18 Q 3 -3 18 0 Q 3 3 0 18 Q -3 3 -18 0 Q -3 -3 0 -18 Z"
            fill="#A3E635"
            stroke={TINTA}
            strokeWidth={3}
            strokeLinejoin="round"
          />
        );
      })}
    </g>
  );
};

/** Destello de impacto: rayas que salen de un punto. */
export const Impacto: React.FC<{ x: number; y: number; k: number; escala?: number }> = ({ x, y, k, escala = 1 }) => {
  if (k < 0.05) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`} opacity={k}>
      {[-70, -35, 0, 35, 70, 110].map((a, i) => {
        const r0 = 22 + (1 - k) * 16;
        const r1 = r0 + 22 * k + (i % 2) * 8;
        const ar = (a * Math.PI) / 180;
        return (
          <line
            key={i}
            x1={Math.sin(ar) * r0}
            y1={-Math.cos(ar) * r0}
            x2={Math.sin(ar) * r1}
            y2={-Math.cos(ar) * r1}
            stroke={TINTA}
            strokeWidth={5}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
};

/** Martillo en la mano: mango que sigue al antebrazo y cabeza perpendicular. Origen en la mano. */
export const Martillo: React.FC<{ golpe: number; escala?: number; espejo?: boolean }> = ({ golpe, escala = 1, espejo = false }) => (
  <g transform={`scale(${espejo ? -escala : escala} ${escala})`}>
    <line x1={0} y1={-6} x2={0} y2={84} stroke={TINTA} strokeWidth={19} strokeLinecap="round" />
    <line x1={0} y1={-6} x2={0} y2={84} stroke="#B9844E" strokeWidth={10} strokeLinecap="round" />
    <path d="M -34 78 L 26 78 L 30 84 L 26 104 L -34 104 Q -44 91 -34 78 Z" fill="#5E6459" stroke={TINTA} strokeWidth={4.5} strokeLinejoin="round" />
    <path d="M 26 80 Q 46 76 52 64" fill="none" stroke={TINTA} strokeWidth={8} strokeLinecap="round" />
    <Impacto x={-46} y={92} k={golpe} escala={0.9} />
  </g>
);

/** Para las manos: una garra de panda o una mano simple. */
export const Mano: React.FC<{ r: number; color: string }> = ({ r, color }) => <circle r={r} fill={color} stroke={TINTA} strokeWidth={TRAZO} />;

/** Pequeño respiro: valor senoidal lento con fase propia. */
export const respiro = (frame: number, semilla: string, periodo = 78) => Math.sin(((frame + random(semilla) * periodo) / periodo) * Math.PI * 2);
