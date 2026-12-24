import { useId } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Flecha, Tachado, Trazo } from "../../components/anotacion";
import { arrive, leave, springPreset, tween } from "../../lib/motion";
import { track, trackObj } from "../../lib/timeline";
import type { Dibujo, Pieza, Rotulo } from "./esquema";
import { ACENTO, Escrito, RESALTADOR, TINTA, anchoMano } from "./mano";
import {
  alSuelo,
  aplicar,
  aplicarNormal,
  caja,
  cilindro,
  desplazar,
  envolvente,
  proyector,
  punto,
  sombrear,
  techo,
  type Cam,
  type Pose,
  type Solido,
  type V3,
} from "./motor";

/** Colores de las piezas: neutros de papel y cartón, el acento solo para lo que estaba bien pensado. */
export const COLOR3D: Record<Pieza["color"], string> = {
  papel: "#FBFAF4",
  crema: "#E6DDC3",
  gris: "#A9AC9E",
  tinta: "#3A3E33",
  resaltador: RESALTADOR,
  verde: ACENTO,
};
const HOJA = "#FBFAF6";
const GROSOR_SUELO = 6;

// ── Estado de una pieza en un cuadro ────────────────────────────────────────────────────────────────

type Estado = { pose: Pose; opacidad: number };

export const estadoPieza = (p: Pieza, frame: number, fps: number): Estado | null => {
  const { entra, sale } = p;
  if (entra.modo !== "ya" && frame < entra.f) return null;
  let base = { x: p.x, y: p.y, z: p.z, rot: p.rot };
  if (p.mueve.length > 0) {
    let actual = { ...base };
    const keys = p.mueve.map((k) => {
      actual = { x: k.x ?? actual.x, y: k.y ?? actual.y, z: k.z ?? actual.z, rot: k.rot ?? actual.rot };
      return { t: k.f, ...actual };
    });
    base = trackObj(frame, keys);
  }
  const pose: Pose = { ...base, sx: 1, sy: 1, sz: 1, vuelco: 0, dir: "+y", w: p.w, d: p.d };
  let opacidad = 1;
  switch (entra.modo) {
    case "sube":
      pose.sz = Math.max(0.002, springPreset(frame, fps, "snappy", entra.f));
      break;
    case "cae":
      pose.z += (1 - springPreset(frame, fps, "heavy", entra.f)) * entra.alto;
      break;
    case "levanta":
      pose.vuelco = 90 * (1 - springPreset(frame, fps, "snappy", entra.f));
      pose.dir = entra.dir;
      break;
    case "aparece": {
      const a = arrive(frame, entra.f, 12, "arriveSoft");
      opacidad = a;
      pose.sx = pose.sy = pose.sz = 0.9 + 0.1 * a;
      break;
    }
    default:
      break;
  }
  if (p.inclina && pose.vuelco === 0) {
    pose.vuelco = p.inclina.ang;
    pose.dir = p.inclina.dir;
  }
  if (sale && frame >= sale.f) {
    if (sale.modo === "cae") {
      // Se vence: arranca lento, acelera como cae algo pesado, rebota una vez en el suelo y se asienta.
      pose.vuelco = track(frame, [
        { t: sale.f, v: 0 },
        { t: sale.f + 13, v: 90, curva: "leave" },
        { t: sale.f + 17, v: 83, curva: "arriveGentle" },
        { t: sale.f + 22, v: 90, curva: "move" },
      ]);
      pose.dir = sale.dir;
    } else if (sale.modo === "hunde") {
      const q = leave(frame, sale.f, 11, "leave");
      if (q >= 1) return null;
      pose.sz *= 1 - q;
      pose.sx *= 1 - 0.12 * q;
      pose.sy *= 1 - 0.12 * q;
    } else {
      const q = leave(frame, sale.f, 18, "leave");
      if (q >= 1) return null;
      pose.z += q * 1100;
      pose.rot += q * 24;
    }
  }
  if (p.pulso && frame >= p.pulso.f && (p.pulso.hasta === undefined || frame < p.pulso.hasta)) {
    // Latido: sube y vuelve con media onda de coseno (arranca y termina quieto, sin salto).
    const t = (frame - p.pulso.f) / p.pulso.periodo;
    const k = 1 + p.pulso.amp * (0.5 - 0.5 * Math.cos(t * Math.PI * 2));
    pose.sx *= k;
    pose.sy *= k;
    pose.sz *= k;
  }
  if (p.fin !== undefined && frame >= p.fin) {
    // Se recoge hacia su base, sin importar cómo quedó (de pie, volcada, torcida).
    const q = leave(frame, p.fin, 12, "leave");
    if (q >= 1) return null;
    pose.sx *= 1 - q;
    pose.sy *= 1 - q;
    pose.sz *= 1 - q;
  }
  return { pose, opacidad };
};

/** Sólidos de una pieza en sus coordenadas locales, cada uno con su color. */
const geometria = (p: Pieza): { s: Solido; color: string }[] => {
  const c = COLOR3D[p.color];
  if (p.forma === "techo") return [{ s: techo(p.w, p.d, p.h, p.eje), color: c }];
  if (p.forma === "cilindro") return [{ s: cilindro(p.w, p.d, p.h), color: c }];
  if (p.forma === "peon") {
    const s = p.w;
    const cuerpo = 1.25 * s;
    const out = [
      { s: caja(s, s * 0.8, cuerpo), color: c },
      { s: desplazar(caja(0.7 * s, 0.7 * s, 0.62 * s), { x: 0, y: 0, z: cuerpo + 0.04 * s }), color: COLOR3D.crema },
    ];
    if (p.casco) out.push({ s: desplazar(caja(0.86 * s, 0.86 * s, 0.17 * s), { x: 0, y: 0, z: cuerpo + 0.58 * s }), color: COLOR3D[p.casco] });
    return out;
  }
  return [{ s: caja(p.w, p.d, p.h, p.ventanas), color: c }];
};

// ── Render ─────────────────────────────────────────────────────────────────────────────────────────

type Poligono = { pts: string; fill: string; stroke?: string; dash?: string; fillOpacity?: number; ancho?: number };
type Item = { capa: number; prof: number; opacidad: number; polis: Poligono[] };

const aPuntos = (ps: { x: number; y: number }[]) => ps.map((q) => `${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(" ");

const Hoja: React.FC<{ plano: string }> = ({ plano }) => (
  <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: plano }}>
    <div
      style={{
        position: "absolute",
        left: -900,
        top: -800,
        width: 1800,
        height: 1600,
        background: HOJA,
        backgroundImage: `linear-gradient(to right, rgba(28,31,24,0.075) 2px, transparent 2px), linear-gradient(to bottom, rgba(28,31,24,0.075) 2px, transparent 2px)`,
        backgroundSize: "50px 50px",
        backgroundPosition: "-1px -1px",
        border: `3px solid rgba(28,31,24,0.22)`,
        borderRadius: 8,
        boxShadow: "18px 22px 0 rgba(28,31,24,0.06)",
      }}
    />
  </div>
);

const tonoDibujo = (c: Dibujo["color"]) => (c === "acento" ? ACENTO : c === "resaltador" ? RESALTADOR : TINTA);

const DibujoSuelo: React.FC<{ d: Dibujo; plano: string; semilla: string }> = ({ d, plano, semilla }) => {
  const frame = useCurrentFrame();
  if (frame < d.f) return null;
  const q = d.hasta !== undefined ? leave(frame, d.hasta, 9, "leaveSoft") : 0;
  if (q >= 1) return null;
  const color = tonoDibujo(d.color);
  const g = GROSOR_SUELO;
  const punteado: [number, number] | undefined = d.punteado ? [16, 12] : undefined;
  let cuerpo: React.ReactNode = null;
  switch (d.tipo) {
    case "rect": {
      const x0 = d.x - d.w / 2;
      const y0 = d.y - d.h / 2;
      const p = `M ${x0} ${y0} L ${x0 + d.w} ${y0} L ${x0 + d.w} ${y0 + d.h} L ${x0} ${y0 + d.h} Z`;
      cuerpo = <Trazo d={p} inicio={d.f} semilla={semilla} anclar={false} grosor={g} color={color} punteado={punteado} />;
      break;
    }
    case "linea": {
      const de = d.de ?? { x: d.x, y: d.y };
      const a = d.a ?? { x: d.x + d.w, y: d.y };
      cuerpo = <Trazo d={`M ${de.x} ${de.y} L ${a.x} ${a.y}`} inicio={d.f} semilla={semilla} grosor={g} color={color} punteado={punteado} />;
      break;
    }
    case "flecha":
      cuerpo = (
        <Flecha de={d.de ?? { x: d.x, y: d.y }} a={d.a ?? { x: d.x + d.w, y: d.y }} curvatura={d.curvatura} inicio={d.f} semilla={semilla} grosor={g} color={color} cabeza={30} sonido={false} />
      );
      break;
    case "texto":
      cuerpo = <Escrito lineas={d.texto.split("\n")} x={d.x} y={d.y - d.tam * 0.55} px={d.tam} inicio={d.f} color={color} alinear="centro" />;
      break;
    case "arco": {
      const a0 = (d.desde_ang * Math.PI) / 180;
      const a1 = (d.hasta_ang * Math.PI) / 180;
      const p0 = { x: d.x + d.r * Math.cos(a0), y: d.y + d.r * Math.sin(a0) };
      const p1 = { x: d.x + d.r * Math.cos(a1), y: d.y + d.r * Math.sin(a1) };
      const grande = Math.abs(d.hasta_ang - d.desde_ang) > 180 ? 1 : 0;
      const barre = d.hasta_ang > d.desde_ang ? 1 : 0;
      cuerpo = (
        <>
          <Trazo d={`M ${d.x} ${d.y} L ${p1.x} ${p1.y}`} inicio={d.f} semilla={`${semilla}-h`} grosor={g * 0.8} color={color} />
          <Trazo d={`M ${p0.x} ${p0.y} A ${d.r} ${d.r} 0 ${grande} ${barre} ${p1.x} ${p1.y}`} inicio={d.f + 4} semilla={semilla} grosor={g * 0.6} color={color} punteado={[10, 9]} />
        </>
      );
      break;
    }
    case "check": {
      const s = d.w;
      cuerpo = (
        <Trazo
          d={`M ${d.x - 0.5 * s} ${d.y - 0.02 * s} L ${d.x - 0.14 * s} ${d.y + 0.34 * s} L ${d.x + 0.52 * s} ${d.y - 0.46 * s}`}
          inicio={d.f}
          dur={11}
          semilla={semilla}
          grosor={g * 1.9}
          color={color}
          curva="snap"
        />
      );
      break;
    }
    case "mancha": {
      const k = tween(frame, d.f, 10, "move");
      cuerpo = (
        <div
          style={{
            position: "absolute",
            left: d.x - d.w / 2,
            top: d.y - d.h / 2,
            width: d.w,
            height: d.h,
            background: RESALTADOR,
            opacity: 0.5,
            borderRadius: 10,
            transform: `scaleX(${k})`,
            transformOrigin: "0% 50%",
          }}
        />
      );
      break;
    }
    case "cota": {
      const de = d.de ?? { x: d.x, y: d.y };
      const a = d.a ?? { x: d.x + d.w, y: d.y };
      const ang = Math.atan2(a.y - de.y, a.x - de.x);
      const nx = -Math.sin(ang) * 14;
      const ny = Math.cos(ang) * 14;
      cuerpo = (
        <>
          <Trazo d={`M ${de.x - nx} ${de.y - ny} L ${de.x + nx} ${de.y + ny}`} inicio={d.f} semilla={`${semilla}-1`} grosor={g * 0.8} color={color} />
          <Trazo d={`M ${de.x} ${de.y} L ${a.x} ${a.y}`} inicio={d.f + 3} semilla={semilla} grosor={g * 0.8} color={color} />
          <Trazo d={`M ${a.x - nx} ${a.y - ny} L ${a.x + nx} ${a.y + ny}`} inicio={d.f + 12} semilla={`${semilla}-2`} grosor={g * 0.8} color={color} />
          {d.texto ? (
            <Escrito lineas={[d.texto]} x={(de.x + a.x) / 2 + nx * 3} y={(de.y + a.y) / 2 + ny * 3 - d.tam * 0.55} px={d.tam} inicio={d.f + 14} color={color} alinear="centro" />
          ) : null}
        </>
      );
      break;
    }
  }
  return (
    <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: plano, opacity: 1 - q }}>
      {cuerpo}
    </div>
  );
};

/** Rótulo a mano en la pantalla, con su flecha clavada en un punto del mundo que sigue a la cámara. */
const RotuloAnclado: React.FC<{ r: Rotulo; en: { x: number; y: number }; semilla: string }> = ({ r, en, semilla }) => {
  const frame = useCurrentFrame();
  if (frame < r.f) return null;
  const q = r.hasta !== undefined ? leave(frame, r.hasta, 8, "leaveSoft") : 0;
  if (q >= 1) return null;
  const color = r.color === "acento" ? ACENTO : TINTA;
  const largo = Math.hypot(r.dx, r.dy);
  const conFlecha = r.ancla !== undefined && largo > r.tam * 1.3;
  const u = { x: r.dx / (largo || 1), y: r.dy / (largo || 1) };
  const de = { x: u.x * (largo - r.tam * 0.72), y: u.y * (largo - r.tam * 0.72) };
  const a = { x: u.x * 18, y: u.y * 18 };
  const lineas = r.texto.split("\n");
  const ancho = Math.max(...lineas.map((l) => anchoMano(l, r.tam)));
  return (
    <div style={{ position: "absolute", left: en.x, top: en.y, opacity: 1 - q, transform: `translateY(${-q * 10}px)` }}>
      <Escrito lineas={lineas} x={r.dx} y={r.dy - r.tam * 0.55 * lineas.length} px={r.tam} inicio={r.f} color={color} resaltar={r.resaltar} alinear="centro" />
      {conFlecha ? <Flecha de={de} a={a} curvatura={0.22} inicio={r.f + 6} semilla={semilla} grosor={5} color={color} cabeza={22} sonido={false} /> : null}
      {r.tachar !== undefined ? (
        <Tachado de={{ x: r.dx - ancho / 2, y: r.dy - r.tam * 0.05 }} ancho={ancho} inicio={r.tachar} semilla={`${semilla}-t`} grosor={7} color={ACENTO} sonido={false} />
      ) : null}
    </div>
  );
};

export const Escena3D: React.FC<{
  grupos: string[];
  piezas: Pieza[];
  suelo: Dibujo[];
  rotulos: Rotulo[];
  cam: Cam;
  ancho: number;
  alto: number;
  cx: number;
  cy: number;
  semilla: string;
}> = ({ grupos, piezas, suelo, rotulos, cam, ancho, alto, cx, cy, semilla }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const idFiltro = `sombra-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const pr = proyector(cam, cx, cy);
  const enGrupo = (g: string) => grupos.includes(g);
  // Desde arriba las sombras de los muros ensucian el plano: se apagan al pasar de 45° a cenital.
  const sombraVista = 1 - 0.75 * Math.min(1, Math.max(0, (cam.pitch - 45) / 40));

  const items: Item[] = [];
  const sombras: { pts: string; opacidad: number }[] = [];
  piezas.forEach((p) => {
    if (!enGrupo(p.grupo)) return;
    const est = estadoPieza(p, frame, fps);
    if (!est) return;
    for (const { s, color } of geometria(p)) {
      const caras = s.caras.map((c) => ({
        pts: c.pts.map((q) => aplicar(est.pose, q)),
        n: aplicarNormal(est.pose, c.n),
        marcas: c.marcas.map((m) => ({ tipo: m.tipo, pts: m.pts.map((q) => aplicar(est.pose, q)) })),
      }));
      const todos: V3[] = caras.flatMap((c) => c.pts);
      const centro = todos.reduce((acc, q) => ({ x: acc.x + q.x / todos.length, y: acc.y + q.y / todos.length, z: acc.z + q.z / todos.length }), { x: 0, y: 0, z: 0 });
      const polis: Poligono[] = [];
      if (p.estilo === "alambre") {
        for (const c of caras) {
          polis.push({ pts: aPuntos(c.pts.map(pr.pantalla)), fill: RESALTADOR, fillOpacity: 0.16, stroke: ACENTO, dash: "9 7", ancho: 2.6 });
        }
      } else {
        for (const c of caras) {
          if (punto(c.n, pr.vista) <= 0.015) continue;
          polis.push({ pts: aPuntos(c.pts.map(pr.pantalla)), fill: sombrear(color, c.n, TINTA), stroke: TINTA, ancho: 2.6 });
          for (const m of c.marcas) {
            polis.push({ pts: aPuntos(m.pts.map(pr.pantalla)), fill: m.tipo === "puerta" ? ACENTO : m.tipo === "luz" ? RESALTADOR : "#2E3229", stroke: TINTA, ancho: 1.6 });
          }
        }
        if (p.capa >= 0) {
          const h = envolvente(todos.map((q) => pr.pantalla(alSuelo(q))));
          sombras.push({ pts: aPuntos(h), opacidad: est.opacidad });
        }
      }
      items.push({ capa: p.capa, prof: pr.pantalla(centro).prof, opacidad: est.opacidad, polis });
    }
  });
  items.sort((a, b) => a.capa - b.capa || a.prof - b.prof);
  const debajo = items.filter((i) => i.capa < 0);
  const encima = items.filter((i) => i.capa >= 0);

  const dibujarItems = (lista: Item[]) => (
    <svg width={ancho} height={alto} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      {lista.map((it, i) => (
        <g key={i} opacity={it.opacidad} strokeLinejoin="round">
          {it.polis.map((q, j) => (
            <polygon key={j} points={q.pts} fill={q.fill} fillOpacity={q.fillOpacity ?? 1} stroke={q.stroke} strokeWidth={q.ancho} strokeDasharray={q.dash} />
          ))}
        </g>
      ))}
    </svg>
  );

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: ancho, height: alto, overflow: "hidden" }}>
      <Hoja plano={pr.plano(0)} />
      {dibujarItems(debajo)}
      <svg width={ancho} height={alto} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <filter id={idFiltro} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation={5 * pr.zoom} />
          </filter>
        </defs>
        {/* Una sola capa a 15 %: donde se cruzan dos sombras no se oscurece el doble. */}
        <g filter={`url(#${idFiltro})`} opacity={0.15 * sombraVista}>
          {sombras.map((s, i) => (
            <polygon key={i} points={s.pts} fill={TINTA} opacity={s.opacidad} />
          ))}
        </g>
      </svg>
      {suelo
        .filter((d) => enGrupo(d.grupo))
        .map((d, i) => (
          <DibujoSuelo key={i} d={d} plano={pr.plano(d.z)} semilla={`${semilla}-s${i}`} />
        ))}
      {dibujarItems(encima)}
      {rotulos
        .filter((r) => enGrupo(r.grupo))
        .map((r, i) => {
          const en = r.ancla ? pr.pantalla(r.ancla) : (r.pos ?? { x: cx, y: cy });
          return <RotuloAnclado key={i} r={r} en={en} semilla={`${semilla}-r${i}`} />;
        })}
    </div>
  );
};
