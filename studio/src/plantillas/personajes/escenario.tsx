import { evolvePath } from "@remotion/paths";
import { random } from "remotion";
import { PIELES } from "../../components/anotacion";
import { arrive, mix, springs, tween } from "../../lib/motion";
import { dNube, figuraEnPaths, type Figura } from "../pizarra/figuras";
import { TINTA, TRAZO } from "./rig";
import { spring } from "remotion";
import { useId } from "react";

const useClip = () => `clip${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

/**
 * Utilería del escenario de «Personajes», en la misma ilustración plana con contorno que los personajes:
 * suelo de papel, la casa rara que levanta el maestro de obra (por piezas, con una pared de ladrillos que se
 * puede tumbar), ampliaciones que se le pegan, el plano en su atril y la nube de pensamiento (con las figuras
 * de la pizarra adentro). Todo en coordenadas del mundo: el suelo es y = 0.
 */
const PAPEL = "#F6F4EC";
const MURO = "#E9E2CD";
const MURO_OSC = "#D3C9AC";
const LADRILLO = "#D8C7A2";
const VERDE = "#3F6212";
const LIMA = "#A3E635";
const INTERIOR = "#BDB297";
const MANO = PIELES.marcador;
const FPS = 30;

/** Suelo: línea de tinta apenas ondulada y una franja de papel más oscuro con rayitas de textura. */
export const Suelo: React.FC<{ desde: number; hasta: number }> = ({ desde, hasta }) => {
  const pts: string[] = [];
  for (let x = desde, i = 0; x <= hasta; x += 60, i++) pts.push(`${i ? "L" : "M"} ${x} ${((random(`suelo-${i}`) - 0.5) * 3).toFixed(1)}`);
  const rayas = Array.from({ length: Math.floor((hasta - desde) / 90) }, (_, i) => {
    const x = desde + i * 90 + random(`r-${i}`) * 40;
    const y = 30 + random(`ry-${i}`) * 120;
    return `M ${x.toFixed(0)} ${y.toFixed(0)} l ${(22 + random(`rl-${i}`) * 26).toFixed(0)} 0`;
  });
  return (
    <g>
      <rect x={desde} y={0} width={hasta - desde} height={900} fill="#ECE7D6" />
      <path d={rayas.join(" ")} stroke={TINTA} strokeWidth={3} strokeLinecap="round" opacity={0.16} />
      <path d={pts.join(" ")} fill="none" stroke={TINTA} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

/** Una pieza que cae en su lugar con un spring y se asienta (construir). */
const Pieza: React.FC<{ f: number; en: number; children: React.ReactNode; pivote?: [number, number]; alto?: number }> = ({
  f,
  en,
  children,
  pivote = [0, 0],
  alto = 70,
}) => {
  if (f < en) return null;
  const s = spring({ frame: f - en, fps: FPS, config: springs.snappy });
  const op = arrive(f, en, 4, "arriveGentle");
  return (
    <g opacity={op} transform={`translate(0 ${(1 - s) * -alto}) translate(${pivote[0]} ${pivote[1]}) scale(${0.96 + 0.04 * s} ${mix(s, 1.06, 1)}) translate(${-pivote[0]} ${-pivote[1]})`}>
      {children}
    </g>
  );
};

// Geometría de la casa rara (origen en el suelo, centro de la casa).
const LAD_X0 = 60;
const LAD_X1 = 172;
const LAD_FILAS = 6;
const LAD_ALTO = 260 / LAD_FILAS;

type Ladrillo = { x: number; y: number; w: number; fila: number; i: number };
const LADRILLOS: Ladrillo[] = (() => {
  const r: Ladrillo[] = [];
  let i = 0;
  for (let fila = 0; fila < LAD_FILAS; fila++) {
    const y = -LAD_ALTO * (fila + 1);
    const off = fila % 2 ? 18 : 0;
    const xs = [LAD_X0, LAD_X0 + off + 37, LAD_X0 + off + 74, LAD_X1].filter((v, k, a) => k === 0 || v > a[k - 1] + 6);
    for (let k = 0; k < xs.length - 1; k++) r.push({ x: xs[k], y, w: Math.min(xs[k + 1], LAD_X1) - xs[k], fila, i: i++ });
  }
  return r;
})();

/**
 * La casa que el maestro hace «a su gusto»: torre torcida a un lado, techo plano con la pendiente al revés,
 * puerta corrida, ventana de ojo de buey, chimenea chueca y una pared de ladrillos a la derecha. `construir` la
 * arma pieza por pieza desde `desde`; `derribar` hace caer la pared (los ladrillos ruedan y se levanta polvo) y el
 * techo se vence sobre el hueco. `grietas` marca los cuadros de martillazos previos (la pared se va rajando).
 */
export const CasaRara: React.FC<{ f: number; desde: number; derribar?: number; grietas?: number }> = ({ f, desde, derribar, grietas }) => {
  const paso = 14;
  const en = (i: number) => desde + i * paso;
  const cae = derribar !== undefined && f >= derribar ? f - derribar : -1;
  const vence = derribar !== undefined ? tween(f, derribar + 6, 16, "move") : 0;
  const raja = grietas !== undefined && derribar !== undefined ? tween(f, grietas, Math.max(1, derribar - grietas), "move") : 0;
  return (
    <g>
      {/* Torre torcida */}
      <Pieza f={f} en={en(1)} pivote={[-200, 0]}>
        <g transform="rotate(-2.5 -200 0)">
          <rect x={-252} y={-430} width={104} height={430} fill={MURO} stroke={TINTA} strokeWidth={TRAZO} strokeLinejoin="round" />
          <rect x={-230} y={-382} width={30} height={34} fill="#F3F7E6" stroke={TINTA} strokeWidth={4} />
          <rect x={-212} y={-292} width={30} height={34} fill="#F3F7E6" stroke={TINTA} strokeWidth={4} />
          <rect x={-232} y={-196} width={30} height={34} fill="#F3F7E6" stroke={TINTA} strokeWidth={4} />
        </g>
      </Pieza>
      <Pieza f={f} en={en(4)} pivote={[-205, -430]} alto={90}>
        <path d="M -268 -424 L -222 -548 L -138 -432 Z" fill={VERDE} stroke={TINTA} strokeWidth={TRAZO} strokeLinejoin="round" />
      </Pieza>
      {/* Bloque principal e interior que asoma cuando cae la pared */}
      <Pieza f={f} en={en(0)}>
        <rect x={LAD_X0 - 4} y={-262} width={LAD_X1 - LAD_X0 + 4} height={262} fill={INTERIOR} stroke={TINTA} strokeWidth={TRAZO} />
        <rect x={-150} y={-262} width={214} height={262} fill={MURO} stroke={TINTA} strokeWidth={TRAZO} strokeLinejoin="round" />
        <path d="M -150 -40 L 64 -40" stroke={MURO_OSC} strokeWidth={6} />
      </Pieza>
      {/* Pared de ladrillos: aparece por filas y se puede tumbar */}
      {LADRILLOS.map((l) => {
        const nace = en(2) + l.fila * 3;
        if (f < nace) return null;
        const s = spring({ frame: f - nace, fps: FPS, config: springs.snappy });
        let x = l.x;
        let y = l.y + (1 - s) * -40;
        let rot = 0;
        if (cae >= 0) {
          const retraso = (LAD_FILAS - 1 - l.fila) * 1.5 + random(`lad-${l.i}`) * 3;
          const t = Math.max(0, cae - retraso);
          const vx = 2.2 + random(`vx-${l.i}`) * 4.5;
          const suelo = -LAD_ALTO + 4 - random(`pila-${l.i}`) * 16 - (l.fila < 2 ? 0 : 10);
          const yLibre = l.y + 0.9 * t * t;
          const tope = yLibre >= suelo;
          const tPara = Math.sqrt(Math.max(0, (suelo - l.y) / 0.9));
          const tx = Math.min(t, tPara + 6);
          x = l.x + vx * tx;
          y = tope ? suelo : yLibre;
          rot = (random(`rot-${l.i}`) - 0.3) * 80 * Math.min(1, tx / 14);
        }
        return (
          <rect
            key={l.i}
            x={x}
            y={y}
            width={l.w}
            height={LAD_ALTO}
            transform={`rotate(${rot} ${x + l.w / 2} ${y + LAD_ALTO / 2})`}
            fill={LADRILLO}
            stroke={TINTA}
            strokeWidth={3.5}
            strokeLinejoin="round"
          />
        );
      })}
      {/* Grietas mientras lo martillan */}
      {raja > 0 && cae < 0 ? (
        <path
          d="M 168 -150 L 142 -136 L 150 -112 L 120 -96 M 150 -112 L 160 -82 M 142 -136 L 128 -168"
          fill="none"
          stroke={TINTA}
          strokeWidth={4}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={evolvePath(raja, "M 168 -150 L 142 -136 L 150 -112 L 120 -96 M 150 -112 L 160 -82 M 142 -136 L 128 -168").strokeDasharray}
          strokeDashoffset={evolvePath(raja, "M 168 -150 L 142 -136 L 150 -112 L 120 -96 M 150 -112 L 160 -82 M 142 -136 L 128 -168").strokeDashoffset}
        />
      ) : null}
      {/* Puerta corrida y ojo de buey */}
      <Pieza f={f} en={en(5)} alto={40}>
        <path d="M -128 0 L -128 -96 Q -103 -124 -78 -96 L -78 0 Z" fill={VERDE} stroke={TINTA} strokeWidth={TRAZO} strokeLinejoin="round" />
        <circle cx={-88} cy={-46} r={4.5} fill={LIMA} />
      </Pieza>
      <Pieza f={f} en={en(5) + 6} alto={40}>
        <circle cx={-4} cy={-168} r={32} fill="#F3F7E6" stroke={TINTA} strokeWidth={TRAZO} />
        <path d="M -4 -198 L -4 -138 M -34 -168 L 26 -168" stroke={TINTA} strokeWidth={4} />
      </Pieza>
      {/* Techo plano con la caída al revés; se vence cuando cae la pared */}
      <Pieza f={f} en={en(3)} pivote={[-160, -250]} alto={90}>
        <g transform={`rotate(${vence * 9} -160 -250)`}>
          <path d="M -168 -246 L 192 -300 L 196 -262 L -164 -228 Z" fill={LIMA} stroke={TINTA} strokeWidth={TRAZO} strokeLinejoin="round" />
          <Pieza f={f} en={en(6)} alto={50}>
            <g transform="rotate(9 120 -300)">
              <rect x={104} y={-350} width={34} height={64} fill={MURO_OSC} stroke={TINTA} strokeWidth={TRAZO} />
              <rect x={98} y={-360} width={46} height={14} fill={VERDE} stroke={TINTA} strokeWidth={4} />
            </g>
          </Pieza>
        </g>
      </Pieza>
      {cae >= 0 ? <Polvo f={cae} x={150} /> : null}
    </g>
  );
};

/** Nube de polvo: bolas de papel oscuro que crecen y se apagan a ras de suelo. */
export const Polvo: React.FC<{ f: number; x: number }> = ({ f, x }) => {
  if (f > 40) return null;
  return (
    <g>
      {Array.from({ length: 7 }, (_, i) => {
        const t = Math.max(0, f - i * 1.5);
        const k = arrive(t, 0, 26, "arriveSoft");
        const op = (1 - tween(t, 10, 26, "leave")) * 0.85;
        const dx = (i - 3) * 30 + k * (i - 3) * 22;
        return <circle key={i} cx={x + dx} cy={-18 - k * (20 + (i % 3) * 16)} r={14 + k * (18 + (i % 2) * 10)} fill="#DCD5C0" stroke={TINTA} strokeWidth={3} opacity={op} />;
      })}
    </g>
  );
};

/** Ampliación pegada a la casa (habitación, baño): sube desde abajo y se escribe su rótulo adentro. */
export const Ampliacion: React.FC<{ f: number; desde: number; ancho: number; alto: number; rotulo?: string; y?: number }> = ({
  f,
  desde,
  ancho,
  alto,
  rotulo,
  y = 0,
}) => {
  const clip = useClip();
  if (f < desde) return null;
  const k = arrive(f, desde, 14, "arriveSoft");
  const s = spring({ frame: f - desde - 10, fps: FPS, config: springs.pop });
  const x0 = -ancho / 2;
  const tope = mix(k, 10, -alto - 30);
  return (
    <g transform={`translate(0 ${y})`}>
      <clipPath id={clip}>
        <rect x={x0 - 30} y={tope} width={ancho + 60} height={20 - tope} />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <rect x={x0} y={-alto} width={ancho} height={alto} fill={MURO} stroke={TINTA} strokeWidth={TRAZO} strokeLinejoin="round" />
        <rect x={x0 - 10} y={-alto - 16} width={ancho + 20} height={20} fill={VERDE} stroke={TINTA} strokeWidth={TRAZO} strokeLinejoin="round" />
        <rect x={ancho / 2 - 58} y={-alto + 30} width={34} height={36} fill="#F3F7E6" stroke={TINTA} strokeWidth={4} />
      </g>
      {rotulo ? (
        <g transform={`translate(${x0 + 18} ${-alto * 0.42}) scale(${0.9 + 0.1 * s})`} opacity={Math.min(1, s * 1.4)}>
          <text x={0} y={0} fontFamily={MANO.fuente} fontWeight={700} fontSize={56} fill={TINTA}>
            {rotulo}
          </text>
          <path d={`M 0 12 l ${rotulo.length * 23} -2`} stroke={LIMA} strokeWidth={12} strokeLinecap="round" opacity={0.75} />
        </g>
      ) : null}
    </g>
  );
};

/** Trazos de una figura de la pizarra que se dibujan en orden (avance 0–1). */
const FiguraTrazada: React.FC<{ figura: Figura; x: number; y: number; tam: number; avance: number; color?: string; grosor?: number }> = ({
  figura,
  x,
  y,
  tam,
  avance,
  color = TINTA,
  grosor = 6,
}) => {
  const paths = figuraEnPaths(figura, x, y, tam);
  const n = paths.length;
  return (
    <g fill="none" stroke={color} strokeWidth={grosor} strokeLinecap="round" strokeLinejoin="round">
      {paths.map((p, i) => {
        const a = Math.min(1, Math.max(0, avance * n - i));
        if (a <= 0) return null;
        const ev = evolvePath(a, p.d);
        return <path key={i} d={p.d} strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset} />;
      })}
    </g>
  );
};

/**
 * El plano en su atril: la hoja aparece, el plano de planta se dibuja trazo a trazo y la cota encima; con
 * `marcar` se le pone un visto bueno en lima y se resalta el título.
 */
export const PlanoAtril: React.FC<{ f: number; desde: number; marcar?: number }> = ({ f, desde, marcar }) => {
  if (f < desde) return null;
  const s = spring({ frame: f - desde, fps: FPS, config: springs.snappy });
  const dibuja = tween(f, desde + 8, 44, "move");
  const visto = marcar !== undefined ? tween(f, marcar, 12, "move") : 0;
  const titulo = tween(f, desde + 14, 14, "move");
  return (
    <g opacity={Math.min(1, s * 1.6)} transform={`translate(0 ${(1 - s) * 40})`}>
      {/* Patas del atril */}
      <path d="M -120 0 L -70 -200 M 120 0 L 70 -200 M 0 -120 L 0 0" stroke={TINTA} strokeWidth={14} strokeLinecap="round" />
      <path d="M -120 0 L -70 -200 M 120 0 L 70 -200 M 0 -120 L 0 0" stroke="#B9844E" strokeWidth={6} strokeLinecap="round" />
      {/* Hoja */}
      <rect x={-200} y={-500} width={400} height={330} rx={6} fill="#EEF4DE" stroke={TINTA} strokeWidth={TRAZO} />
      <path d="M -200 -186 L 200 -186" stroke={TINTA} strokeWidth={3} opacity={0.25} />
      <rect x={-214} y={-182} width={428} height={22} rx={6} fill="#B9844E" stroke={TINTA} strokeWidth={TRAZO} />
      <g transform="translate(-168 -456)">
        <rect x={-8} y={-10} width={130 * titulo} height={26} rx={6} fill={LIMA} opacity={0.75} />
        <text x={0} y={12} fontFamily={MANO.fuente} fontWeight={700} fontSize={44} fill={TINTA}>
          el plano
        </text>
      </g>
      <FiguraTrazada figura="plano" x={0} y={-318} tam={230} avance={dibuja} color={VERDE} grosor={6} />
      {visto > 0 ? <FiguraTrazada figura="check" x={150} y={-430} tam={90} avance={visto} color={TINTA} grosor={9} /> : null}
    </g>
  );
};

/**
 * Nube de pensamiento sobre la cabeza: contorno ondulado sobre papel, burbujas hacia la cabeza y adentro una
 * figura de la pizarra que se dibuja. `cola` es el punto de la cabeza (relativo al centro de la nube).
 */
export const Nube: React.FC<{ t: number; figura: Figura; ancho: number; alto: number; cola: { x: number; y: number }; sale?: number }> = ({
  t,
  figura,
  ancho,
  alto,
  cola,
  sale = 0,
}) => {
  if (t < 0) return null;
  const burbujas = [0.82, 0.55, 0.28].map((k, i) => ({ k, i }));
  const crece = arrive(t, 6, 12, "arriveSoft");
  const op = (1 - sale) * Math.min(1, crece * 1.8);
  const dibuja = tween(t, 8, 22, "move");
  return (
    <g opacity={1 - sale}>
      {burbujas.map(({ k, i }) => {
        const b = arrive(t, i * 2, 6, "arriveGentle");
        if (b <= 0) return null;
        const r = [9, 14, 19][i];
        return <circle key={i} cx={cola.x * k} cy={cola.y * k} r={r * (0.85 + 0.15 * b)} fill={PAPEL} stroke={TINTA} strokeWidth={4} opacity={b} />;
      })}
      <g opacity={op} transform={`scale(${0.92 + 0.08 * crece})`}>
        <path d={dNube(0, 0, ancho, alto)} fill={PAPEL} stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
        <FiguraTrazada figura={figura} x={0} y={4} tam={Math.min(ancho, alto) * 0.62} avance={dibuja} grosor={5} />
      </g>
    </g>
  );
};

/** Rótulo a mano en el escenario (con flechita opcional hacia abajo), que se escribe de izquierda a derecha. */
export const Rotulo: React.FC<{ t: number; texto: string; sale: number; flecha?: boolean; tam?: number }> = ({ t, texto, sale, flecha = true, tam = 56 }) => {
  const clip = useClip();
  if (t < 0) return null;
  const p = arrive(t - (t % MANO.paso), 0, Math.max(8, texto.length * 1.3), "move");
  const ancho = texto.length * tam * 0.42;
  const fl = tween(t, 8, 8, "move");
  return (
    <g opacity={1 - sale}>
      <clipPath id={clip}>
        <rect x={-ancho / 2 - 20} y={-tam * 1.2} width={(ancho + 50) * p} height={tam * 1.8} />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <text x={-ancho / 2} y={0} fontFamily={MANO.fuente} fontWeight={700} fontSize={tam} fill={TINTA}>
          {texto}
        </text>
      </g>
      {flecha && fl > 0 ? (
        <path
          d="M 0 16 Q 6 40 0 60 M -12 46 L 0 62 L 12 46"
          fill="none"
          stroke={TINTA}
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={evolvePath(fl, "M 0 16 Q 6 40 0 60 M -12 46 L 0 62 L 12 46").strokeDasharray}
          strokeDashoffset={evolvePath(fl, "M 0 16 Q 6 40 0 60 M -12 46 L 0 62 L 12 46").strokeDashoffset}
        />
      ) : null}
    </g>
  );
};

// ── Utilería genérica para clips de herramientas: pantalla, bandera, caja, cartel y cable ─────────────

type ItemTexto = { texto: string; f: number };

/** Texto a mano que se escribe de izquierda a derecha desde `t0` (cuadros relativos al cuadro global `f`). */
const TextoMano: React.FC<{ f: number; t0: number; texto: string; x: number; y: number; tam: number; color?: string; anclaCentro?: boolean }> = ({
  f,
  t0,
  texto,
  x,
  y,
  tam,
  color = TINTA,
  anclaCentro = false,
}) => {
  const clip = useClip();
  if (f < t0) return null;
  const t = f - t0;
  const p = arrive(t - (t % MANO.paso), 0, Math.max(8, texto.length * 1.2), "move");
  const ancho = texto.length * tam * 0.44;
  const x0 = anclaCentro ? x - ancho / 2 : x;
  return (
    <g>
      <clipPath id={clip}>
        <rect x={x0 - 12} y={y - tam * 1.1} width={(ancho + 30) * p} height={tam * 1.6} />
      </clipPath>
      <text x={x0} y={y} clipPath={`url(#${clip})`} fontFamily={MANO.fuente} fontWeight={700} fontSize={tam} fill={color}>
        {texto}
      </text>
    </g>
  );
};

/** Tachado en X a mano sobre una caja (centro y tamaño), trazado en 10 cuadros desde `en`. */
const Tache: React.FC<{ f: number; en?: number; ancho: number; alto: number; cx: number; cy: number }> = ({ f, en, ancho, alto, cx, cy }) => {
  if (en === undefined || f < en) return null;
  const a = tween(f, en, 6, "move");
  const b = tween(f, en + 5, 6, "move");
  const d1 = `M ${cx - ancho / 2} ${cy - alto / 2} L ${cx + ancho / 2} ${cy + alto / 2}`;
  const d2 = `M ${cx + ancho / 2} ${cy - alto / 2} L ${cx - ancho / 2} ${cy + alto / 2}`;
  return (
    <g fill="none" stroke={VERDE} strokeWidth={14} strokeLinecap="round">
      <path d={d1} strokeDasharray={evolvePath(a, d1).strokeDasharray} strokeDashoffset={evolvePath(a, d1).strokeDashoffset} />
      {b > 0 ? <path d={d2} strokeDasharray={evolvePath(b, d2).strokeDasharray} strokeDashoffset={evolvePath(b, d2).strokeDashoffset} /> : null}
    </g>
  );
};

/** Latido 0–1 (media onda de coseno) desde `en`, con período de 24 cuadros. */
const latido = (f: number, en?: number) => (en === undefined || f < en ? 0 : 0.5 - 0.5 * Math.cos(((f - en) / 24) * Math.PI * 2));

export type UiPantalla = "pagina" | "codigo" | "chat" | "lista" | "botones" | "vacia";

/**
 * Monitor sobre su pie, apoyado en el suelo. La pantalla (`ancho` × `alto`) muestra una interfaz que se arma desde
 * `desde`: una página (barra, título, foto y botón), código que corre sin parar, un chat, una lista que se va
 * tildando (`items`, cada uno en su cuadro) o una fila de botones. Con `pulso`, los botones laten y echan ondas.
 */
export const Pantalla: React.FC<{
  f: number;
  desde: number;
  ancho: number;
  alto: number;
  ui: UiPantalla;
  items: ItemTexto[];
  pulso?: number;
  tachar?: number;
  rotulo?: string;
  y?: number;
}> = ({ f, desde, ancho, alto, ui, items, pulso, tachar, rotulo, y = 0 }) => {
  const clip = useClip();
  if (f < desde) return null;
  const s = spring({ frame: f - desde, fps: FPS, config: springs.snappy });
  const pie = 150;
  const x0 = -ancho / 2;
  const y0 = -pie - alto;
  const enc = tween(f, desde + 6, 10, "move");
  const pieza = (i: number) => arrive(f, desde + 10 + i * 5, 10, "arriveSoft");
  const lat = latido(f, pulso);
  const boton = (cx: number, cy: number, w: number, h: number, k: number, i: number) => {
    const e = 1 + 0.12 * lat;
    const ondas = pulso !== undefined && f >= pulso ? [0, 12] : [];
    return (
      <g key={`b${i}`} opacity={Math.min(1, k * 1.5)} transform={`translate(${cx} ${cy}) scale(${(0.9 + 0.1 * k) * e})`}>
        {ondas.map((o) => {
          const t = ((f - (pulso ?? 0) + o) % 24) / 24;
          return <rect key={o} x={-w / 2 - t * 26} y={-h / 2 - t * 26} width={w + t * 52} height={h + t * 52} rx={h / 2 + t * 26} fill="none" stroke={LIMA} strokeWidth={6} opacity={(1 - t) * 0.9} />;
        })}
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={LIMA} stroke={TINTA} strokeWidth={4} />
        <path d={`M ${-w * 0.26} 0 L ${w * 0.26} 0`} stroke={TINTA} strokeWidth={6} strokeLinecap="round" />
      </g>
    );
  };
  let contenido: React.ReactNode = null;
  const ix = x0 + 26;
  const iy = y0 + 54;
  const iw = ancho - 52;
  if (ui === "pagina") {
    contenido = (
      <g>
        <g opacity={pieza(0)}>
          <rect x={ix} y={iy} width={iw * 0.5} height={22} rx={6} fill={TINTA} opacity={0.75} />
          <rect x={ix} y={iy + 34} width={iw * 0.34} height={14} rx={5} fill={TINTA} opacity={0.3} />
        </g>
        <g opacity={pieza(1)}>
          <rect x={ix + iw * 0.56} y={iy} width={iw * 0.44} height={alto - 140} rx={8} fill="#DDE7C6" stroke={TINTA} strokeWidth={3} />
          <path d={`M ${ix + iw * 0.6} ${iy + alto - 160} L ${ix + iw * 0.72} ${iy + alto * 0.42} L ${ix + iw * 0.8} ${iy + alto - 170} L ${ix + iw * 0.86} ${iy + alto * 0.5} L ${ix + iw * 0.96} ${iy + alto - 160}`} fill="none" stroke={VERDE} strokeWidth={4} strokeLinejoin="round" />
        </g>
        {boton(ix + iw * 0.2, iy + alto - 130, iw * 0.36, 40, pieza(2), 0)}
      </g>
    );
  } else if (ui === "botones") {
    contenido = <g>{[0, 1, 2].map((i) => boton(ix + iw * (0.17 + i * 0.33), iy + (alto - 110) / 2, iw * 0.27, 44, pieza(i), i))}</g>;
  } else if (ui === "codigo") {
    const corre = Math.max(0, f - desde - 8) * 2.2;
    const lineas = Array.from({ length: 40 }, (_, i) => i);
    contenido = (
      <g clipPath={`url(#${clip})`}>
        {lineas.map((i) => {
          const yy = iy + i * 26 - (corre % (26 * 20));
          if (yy < y0 + 36 || yy > -pie - 16) return null;
          const sang = (i * 7) % 4;
          const w1 = 40 + ((i * 37) % 90);
          const w2 = 30 + ((i * 53) % 120);
          return (
            <g key={i}>
              <rect x={ix + sang * 22} y={yy} width={w1} height={12} rx={4} fill={i % 3 === 0 ? VERDE : TINTA} opacity={0.65} />
              <rect x={ix + sang * 22 + w1 + 10} y={yy} width={w2} height={12} rx={4} fill={TINTA} opacity={0.3} />
            </g>
          );
        })}
      </g>
    );
  } else if (ui === "lista" || ui === "chat") {
    const paso = Math.min(58, (alto - 70) / Math.max(1, items.length));
    contenido = (
      <g>
        {items.map((it, i) => {
          if (f < it.f) return null;
          const k = arrive(f, it.f, 8, "arriveSoft");
          const yy = iy + 8 + i * paso;
          if (ui === "chat") {
            const der = i % 2 === 1;
            const w = Math.min(iw * 0.86, it.texto.length * 15 + 40);
            const bx = der ? ix + iw - w : ix;
            return (
              <g key={i} opacity={Math.min(1, k * 1.4)} transform={`translate(0 ${(1 - k) * 14})`}>
                <rect x={bx} y={yy - 6} width={w} height={paso - 12} rx={14} fill={der ? LIMA : PAPEL} stroke={TINTA} strokeWidth={3} />
                <text x={bx + 18} y={yy + paso * 0.48} fontFamily={MANO.fuente} fontWeight={700} fontSize={30} fill={TINTA}>
                  {it.texto}
                </text>
              </g>
            );
          }
          const visto = tween(f, it.f + 6, 8, "move");
          const dv = `M ${ix + 6} ${yy + 16} L ${ix + 16} ${yy + 28} L ${ix + 34} ${yy + 4}`;
          return (
            <g key={i} opacity={Math.min(1, k * 1.4)}>
              <rect x={ix} y={yy} width={30} height={30} rx={6} fill={PAPEL} stroke={TINTA} strokeWidth={3} />
              {visto > 0 ? <path d={dv} fill="none" stroke={VERDE} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={evolvePath(visto, dv).strokeDasharray} strokeDashoffset={evolvePath(visto, dv).strokeDashoffset} /> : null}
              <TextoMano f={f} t0={it.f} texto={it.texto} x={ix + 48} y={yy + 27} tam={34} />
            </g>
          );
        })}
      </g>
    );
  }
  return (
    <g transform={`translate(0 ${y + (1 - s) * 30})`} opacity={Math.min(1, s * 1.6)}>
      <clipPath id={clip}>
        <rect x={x0 + 10} y={y0 + 40} width={ancho - 20} height={alto - 50} />
      </clipPath>
      <path d={`M -16 ${-pie} L -22 -14 M 16 ${-pie} L 22 -14`} stroke={TINTA} strokeWidth={TRAZO} />
      <rect x={-26} y={-pie} width={52} height={pie - 10} fill={MURO_OSC} stroke={TINTA} strokeWidth={TRAZO} />
      <rect x={-90} y={-18} width={180} height={18} rx={8} fill={MURO_OSC} stroke={TINTA} strokeWidth={TRAZO} />
      <rect x={x0 - 12} y={y0 - 12} width={ancho + 24} height={alto + 24} rx={18} fill={TINTA} />
      <rect x={x0} y={y0} width={ancho} height={alto} rx={8} fill="#F3F7E6" />
      <g opacity={enc}>
        <rect x={x0} y={y0} width={ancho} height={30} fill="#DCD5C0" />
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={x0 + 20 + i * 20} cy={y0 + 15} r={6} fill={i === 0 ? LIMA : PAPEL} stroke={TINTA} strokeWidth={2} />
        ))}
      </g>
      {contenido}
      <Tache f={f} en={tachar} ancho={ancho * 0.8} alto={alto * 0.8} cx={0} cy={y0 + alto / 2} />
      {rotulo ? <TextoMano f={f} t0={desde + 10} texto={rotulo} x={0} y={-pie + 60} tam={48} anclaCentro /> : null}
    </g>
  );
};

/**
 * Bandera de meta: el mástil crece desde el suelo y el paño a cuadros flamea. Con `marcar`, el paño se enciende en
 * lima con destellos (llegaste). `rotulo` se escribe al pie.
 */
export const BanderaMeta: React.FC<{ f: number; desde: number; marcar?: number; rotulo?: string; alto: number }> = ({ f, desde, marcar, rotulo, alto }) => {
  if (f < desde) return null;
  const crece = arrive(f, desde, 14, "arriveSoft");
  const top = -alto * crece;
  const paño = spring({ frame: f - desde - 10, fps: FPS, config: springs.pop });
  const on = marcar !== undefined ? tween(f, marcar, 10, "move") : 0;
  const ola = (i: number) => Math.sin((f - desde) * 0.22 + i * 0.9) * 10;
  const W = 190;
  const H = 120;
  const celdas: React.ReactNode[] = [];
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 4; c++) {
      if ((r + c) % 2) continue;
      const x = 8 + (c * W) / 4;
      const y = top + (r * H) / 3 + ola(c) * (c / 4);
      celdas.push(<rect key={`${r}-${c}`} x={x} y={y} width={W / 4} height={H / 3} fill={TINTA} />);
    }
  const borde = `M 8 ${top} Q ${W / 2} ${top + ola(1) - 6} ${W + 8} ${top + ola(4)} L ${W + 8} ${top + H + ola(4)} Q ${W / 2} ${top + H + ola(1) - 6} 8 ${top + H} Z`;
  return (
    <g>
      <rect x={-70} y={-14} width={140} height={14} rx={6} fill={MURO_OSC} stroke={TINTA} strokeWidth={TRAZO} />
      <rect x={-6} y={top - 10} width={14} height={-top + 2} fill="#B9844E" stroke={TINTA} strokeWidth={TRAZO} />
      <g opacity={Math.min(1, paño * 1.5)} transform={`translate(8 ${top}) scale(${paño} 1) translate(-8 ${-top})`}>
        <path d={borde} fill={on > 0 ? LIMA : PAPEL} stroke={TINTA} strokeWidth={TRAZO} />
        {celdas}
        <path d={borde} fill="none" stroke={TINTA} strokeWidth={TRAZO} />
      </g>
      {on > 0
        ? [0, 1, 2, 3, 4].map((i) => {
            const a = (i / 5) * Math.PI * 2 + 0.4;
            const r = 90 + 70 * on;
            const k = Math.sin(Math.min(1, on) * Math.PI) * 0.6 + 0.4 * on;
            const cx = W / 2 + Math.cos(a) * r;
            const cy = top + H / 2 + Math.sin(a) * r * 0.8;
            return <path key={i} d={`M ${cx} ${cy - 18 * k} L ${cx + 5 * k} ${cy - 5 * k} L ${cx + 18 * k} ${cy} L ${cx + 5 * k} ${cy + 5 * k} L ${cx} ${cy + 18 * k} L ${cx - 5 * k} ${cy + 5 * k} L ${cx - 18 * k} ${cy} L ${cx - 5 * k} ${cy - 5 * k} Z`} fill={LIMA} stroke={TINTA} strokeWidth={3} />;
          })
        : null}
      {rotulo ? <TextoMano f={f} t0={desde + 14} texto={rotulo} x={0} y={70} tam={52} anclaCentro /> : null}
    </g>
  );
};

const COLOR_CAJA = { papel: MURO, lima: LIMA, verde: VERDE, gris: "#A9AC9E" } as const;
export type ColorCaja = keyof typeof COLOR_CAJA;

/** Caja con el nombre de una herramienta: cae con un spring y se asienta (se apila con `y`). `tachar` la cruza. */
export const CajaRotulada: React.FC<{ f: number; desde: number; ancho: number; alto: number; texto: string; color: ColorCaja; tachar?: number; y?: number }> = ({
  f,
  desde,
  ancho,
  alto,
  texto,
  color,
  tachar,
  y = 0,
}) => {
  if (f < desde) return null;
  const tam = Math.min(54, (ancho - 30) / Math.max(3, texto.length * 0.44), alto * 0.5);
  const tintaTexto = color === "verde" ? PAPEL : TINTA;
  return (
    <g transform={`translate(0 ${y})`}>
      <Pieza f={f} en={desde} alto={160} pivote={[0, 0]}>
        <rect x={-ancho / 2} y={-alto} width={ancho} height={alto} rx={10} fill={COLOR_CAJA[color]} stroke={TINTA} strokeWidth={TRAZO} strokeLinejoin="round" />
        <path d={`M ${-ancho / 2 + 10} ${-alto + 14} L ${ancho / 2 - 10} ${-alto + 14}`} stroke={TINTA} strokeWidth={3} opacity={0.2} />
        <text x={0} y={-alto / 2 + tam * 0.34} textAnchor="middle" fontFamily={MANO.fuente} fontWeight={700} fontSize={tam} fill={tintaTexto}>
          {texto}
        </text>
      </Pieza>
      <Tache f={f} en={tachar} ancho={ancho * 0.9} alto={alto * 0.9} cx={0} cy={-alto / 2} />
    </g>
  );
};

/** Cartel en un poste con un texto grande (precio, «gratis»…). Sale del suelo; `tachar` lo cruza. */
export const Cartel: React.FC<{ f: number; desde: number; ancho: number; alto: number; texto: string; tachar?: number; color: ColorCaja }> = ({
  f,
  desde,
  ancho,
  alto,
  texto,
  tachar,
  color,
}) => {
  if (f < desde) return null;
  const s = spring({ frame: f - desde, fps: FPS, config: springs.pop });
  const poste = 200;
  const tam = Math.min(110, (ancho - 40) / Math.max(2, texto.length * 0.46), alto * 0.62);
  return (
    <g transform={`translate(0 ${(1 - s) * 60}) scale(1 ${mix(Math.min(1, s), 0.6, 1)})`} opacity={Math.min(1, s * 2)}>
      <rect x={-8} y={-poste - 10} width={16} height={poste + 10} fill="#B9844E" stroke={TINTA} strokeWidth={TRAZO} />
      <rect x={-ancho / 2} y={-poste - alto} width={ancho} height={alto} rx={14} fill={COLOR_CAJA[color]} stroke={TINTA} strokeWidth={TRAZO} />
      <text x={0} y={-poste - alto / 2 + tam * 0.34} textAnchor="middle" fontFamily={MANO.fuente} fontWeight={700} fontSize={tam} fill={color === "verde" ? PAPEL : TINTA}>
        {texto}
      </text>
      <Tache f={f} en={tachar} ancho={ancho * 0.92} alto={alto * 0.92} cx={0} cy={-poste - alto / 2} />
    </g>
  );
};

/** Cable entre dos puntos a la altura `y` (de 0 a `ancho` a la derecha): se tiende desde `desde` y un dato lo recorre. */
export const Cable: React.FC<{ f: number; desde: number; ancho: number; y: number; hasta?: number }> = ({ f, desde, ancho, y }) => {
  if (f < desde) return null;
  const d = `M 0 ${y} C ${ancho * 0.3} ${y + 90} ${ancho * 0.7} ${y + 90} ${ancho} ${y}`;
  const p = tween(f, desde, 14, "move");
  const ev = evolvePath(p, d);
  const t = f - desde - 14;
  const u = t >= 0 ? (t % 30) / 30 : -1;
  const bez = (k: number) => {
    const a = (1 - k) ** 3 * 0 + 3 * (1 - k) ** 2 * k * ancho * 0.3 + 3 * (1 - k) * k * k * ancho * 0.7 + k ** 3 * ancho;
    const b = (1 - k) ** 3 * y + 3 * (1 - k) ** 2 * k * (y + 90) + 3 * (1 - k) * k * k * (y + 90) + k ** 3 * y;
    return { x: a, y: b };
  };
  const pt = u >= 0 ? bez(u) : null;
  return (
    <g>
      <path d={d} fill="none" stroke={TINTA} strokeWidth={7} strokeLinecap="round" strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset} />
      <circle cx={0} cy={y} r={10} fill={PAPEL} stroke={TINTA} strokeWidth={4} opacity={p} />
      <circle cx={ancho} cy={y} r={10} fill={PAPEL} stroke={TINTA} strokeWidth={4} opacity={p} />
      {pt ? <circle cx={pt.x} cy={pt.y} r={12} fill={LIMA} stroke={TINTA} strokeWidth={4} /> : null}
    </g>
  );
};
