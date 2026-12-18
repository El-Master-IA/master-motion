/**
 * Motor 3D mínimo de la Pizarra 3D: sólidos convexos (cajas, techos a dos aguas, peones) en un mundo con el
 * suelo en z = 0, proyectados con una cámara ortográfica que orbita (yaw), se inclina (pitch: 90 = vista cenital)
 * y hace zoom. Sin three.js: cada cara es un polígono SVG, pintado por profundidad, con sombreado de Lambert
 * contra una luz fija del mundo y sombras proyectadas al suelo. Todo en unidades de mundo (1 u = 1 px con zoom 1).
 */

export type V3 = { x: number; y: number; z: number };
export type Dir = "+x" | "-x" | "+y" | "-y";

export type Marca = { pts: V3[]; tipo: "ventana" | "puerta" | "luz" };
export type Cara = { pts: V3[]; n: V3; marcas: Marca[] };
export type Solido = { caras: Cara[] };

export type Cam = { x: number; y: number; z: number; yaw: number; pitch: number; zoom: number };

const rad = (g: number) => (g * Math.PI) / 180;
const v = (x: number, y: number, z: number): V3 => ({ x, y, z });
const norm = (a: V3): V3 => {
  const l = Math.hypot(a.x, a.y, a.z) || 1;
  return { x: a.x / l, y: a.y / l, z: a.z / l };
};
export const punto = (a: V3, b: V3) => a.x * b.x + a.y * b.y + a.z * b.z;

/** Luz del mundo: viene de arriba, a la izquierda y del fondo. Las sombras caen hacia +x, +y. */
export const LUZ = norm({ x: -0.5, y: -0.35, z: 0.79 });

// ── Sólidos en coordenadas locales: centro de la planta en (0, 0), base en z = 0 ─────────────────────

export type Ventana = { cara: Dir; u: number; v: number; w: number; h: number; tipo: "ventana" | "puerta" | "luz" };

const marcaEn = (vent: Ventana, w: number, d: number): Marca => {
  const e = 0.8; // se despega un poco de la pared para no pelear con ella
  const { u, v: alto, w: an, h } = vent;
  const a = an / 2;
  const pts =
    vent.cara === "+y" || vent.cara === "-y"
      ? (() => {
          const y = vent.cara === "+y" ? d / 2 + e : -d / 2 - e;
          return [v(u - a, y, alto), v(u + a, y, alto), v(u + a, y, alto + h), v(u - a, y, alto + h)];
        })()
      : (() => {
          const x = vent.cara === "+x" ? w / 2 + e : -w / 2 - e;
          return [v(x, u - a, alto), v(x, u + a, alto), v(x, u + a, alto + h), v(x, u - a, alto + h)];
        })();
  return { pts, tipo: vent.tipo };
};

export const caja = (w: number, d: number, h: number, ventanas: Ventana[] = []): Solido => {
  const x = w / 2;
  const y = d / 2;
  const de = (c: Dir) => ventanas.filter((q) => q.cara === c).map((q) => marcaEn(q, w, d));
  return {
    caras: [
      { pts: [v(-x, -y, h), v(x, -y, h), v(x, y, h), v(-x, y, h)], n: v(0, 0, 1), marcas: [] },
      { pts: [v(-x, -y, 0), v(x, -y, 0), v(x, y, 0), v(-x, y, 0)], n: v(0, 0, -1), marcas: [] },
      { pts: [v(x, -y, 0), v(x, y, 0), v(x, y, h), v(x, -y, h)], n: v(1, 0, 0), marcas: de("+x") },
      { pts: [v(-x, -y, 0), v(-x, y, 0), v(-x, y, h), v(-x, -y, h)], n: v(-1, 0, 0), marcas: de("-x") },
      { pts: [v(-x, y, 0), v(x, y, 0), v(x, y, h), v(-x, y, h)], n: v(0, 1, 0), marcas: de("+y") },
      { pts: [v(-x, -y, 0), v(x, -y, 0), v(x, -y, h), v(-x, -y, h)], n: v(0, -1, 0), marcas: de("-y") },
    ],
  };
};

/** Techo a dos aguas; la cumbrera va a lo largo de `eje`. */
export const techo = (w: number, d: number, h: number, eje: "x" | "y"): Solido => {
  // Se construye con la cumbrera en x y, si hace falta, se cambian x por y.
  const [W, D] = eje === "x" ? [w, d] : [d, w];
  const x = W / 2;
  const y = D / 2;
  const caras: Cara[] = [
    { pts: [v(-x, y, 0), v(x, y, 0), v(x, 0, h), v(-x, 0, h)], n: norm(v(0, h, y)), marcas: [] },
    { pts: [v(-x, -y, 0), v(x, -y, 0), v(x, 0, h), v(-x, 0, h)], n: norm(v(0, -h, y)), marcas: [] },
    { pts: [v(x, -y, 0), v(x, y, 0), v(x, 0, h)], n: v(1, 0, 0), marcas: [] },
    { pts: [v(-x, -y, 0), v(-x, y, 0), v(-x, 0, h)], n: v(-1, 0, 0), marcas: [] },
    { pts: [v(-x, -y, 0), v(x, -y, 0), v(x, y, 0), v(-x, y, 0)], n: v(0, 0, -1), marcas: [] },
  ];
  if (eje === "x") return { caras };
  const sw = (p: V3): V3 => ({ x: p.y, y: p.x, z: p.z });
  return { caras: caras.map((c) => ({ pts: c.pts.map(sw), n: sw(c.n), marcas: [] })) };
};

/** Cilindro (prisma de `lados` caras) de diámetro `w` en x, `d` en y y alto `h`: bases de datos, postes, monedas. */
export const cilindro = (w: number, d: number, h: number, lados = 16): Solido => {
  const pts = Array.from({ length: lados }, (_, i) => {
    const a = (i / lados) * Math.PI * 2;
    return { x: (Math.cos(a) * w) / 2, y: (Math.sin(a) * d) / 2 };
  });
  const caras: Cara[] = [
    { pts: pts.map((p) => v(p.x, p.y, h)), n: v(0, 0, 1), marcas: [] },
    { pts: pts.map((p) => v(p.x, p.y, 0)), n: v(0, 0, -1), marcas: [] },
  ];
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % lados];
    const a = ((i + 0.5) / lados) * Math.PI * 2;
    caras.push({ pts: [v(p.x, p.y, 0), v(q.x, q.y, 0), v(q.x, q.y, h), v(p.x, p.y, h)], n: norm(v(Math.cos(a) / w, Math.sin(a) / d, 0)), marcas: [] });
  });
  return { caras };
};

/** Mueve un sólido dentro de su pieza (para piezas de varios sólidos, como el peón). */
export const desplazar = (s: Solido, o: V3): Solido => ({
  caras: s.caras.map((c) => ({
    ...c,
    pts: c.pts.map((p) => v(p.x + o.x, p.y + o.y, p.z + o.z)),
    marcas: c.marcas.map((m) => ({ ...m, pts: m.pts.map((p) => v(p.x + o.x, p.y + o.y, p.z + o.z)) })),
  })),
});

// ── Transformación de una pieza ─────────────────────────────────────────────────────────────────────

export type Pose = {
  x: number;
  y: number;
  z: number;
  rot: number; // giro sobre z, grados
  sx: number;
  sy: number;
  sz: number;
  vuelco: number; // grados que la pieza se vuelca sobre el canto de abajo del lado `dir`
  dir: Dir;
  w: number; // planta de la pieza, para ubicar el canto del vuelco
  d: number;
};

/** Punto local → mundo: escala, vuelco sobre el canto, giro y traslado (en ese orden). */
export const aplicar = (pose: Pose, p: V3): V3 => {
  let x = p.x * pose.sx;
  let y = p.y * pose.sy;
  let z = p.z * pose.sz;
  if (pose.vuelco !== 0) {
    const t = rad(pose.vuelco);
    const c = Math.cos(t);
    const s = Math.sin(t);
    const signo = pose.dir[0] === "+" ? 1 : -1;
    if (pose.dir[1] === "x") {
      const piv = (signo * pose.w * pose.sx) / 2;
      const r = x - piv;
      x = piv + r * c + signo * z * s;
      z = -signo * r * s + z * c;
    } else {
      const piv = (signo * pose.d * pose.sy) / 2;
      const r = y - piv;
      y = piv + r * c + signo * z * s;
      z = -signo * r * s + z * c;
    }
  }
  const g = rad(pose.rot);
  const cg = Math.cos(g);
  const sg = Math.sin(g);
  return { x: pose.x + x * cg - y * sg, y: pose.y + x * sg + y * cg, z: pose.z + z };
};

/** La normal sigue la escala (inversa transpuesta) y los giros. */
export const aplicarNormal = (pose: Pose, n: V3): V3 => {
  const p = norm({ x: n.x / Math.max(pose.sx, 1e-3), y: n.y / Math.max(pose.sy, 1e-3), z: n.z / Math.max(pose.sz, 1e-3) });
  const q = aplicar({ ...pose, x: 0, y: 0, z: 0, sx: 1, sy: 1, sz: 1, w: 0, d: 0 }, p);
  return norm(q);
};

// ── Cámara ─────────────────────────────────────────────────────────────────────────────────────────

export type Proyector = {
  pantalla: (p: V3) => { x: number; y: number; prof: number };
  /** Dirección hacia quien mira, en el mundo: una cara se ve si su normal apunta hacia acá. */
  vista: V3;
  /** matrix() de CSS que lleva el plano horizontal z = h del mundo a la pantalla. */
  plano: (h: number) => string;
  zoom: number;
};

export const proyector = (cam: Cam, cx: number, cy: number): Proyector => {
  const k = cam.zoom;
  const c = Math.cos(rad(cam.yaw));
  const s = Math.sin(rad(cam.yaw));
  const se = Math.sin(rad(cam.pitch));
  const ce = Math.cos(rad(cam.pitch));
  return {
    zoom: k,
    vista: { x: ce * s, y: ce * c, z: se },
    pantalla: (p) => {
      const dx = p.x - cam.x;
      const dy = p.y - cam.y;
      const dz = p.z - cam.z;
      const xr = c * dx - s * dy;
      const yr = s * dx + c * dy;
      return { x: cx + k * xr, y: cy + k * (yr * se - dz * ce), prof: yr * ce + dz * se };
    },
    plano: (h) => {
      const a = k * c;
      const b = k * se * s;
      const cc = -k * s;
      const d = k * se * c;
      const e = cx - k * (c * cam.x - s * cam.y);
      const f = cy - k * se * (s * cam.x + c * cam.y) - k * ce * (h - cam.z);
      return `matrix(${[a, b, cc, d, e, f].map((n) => n.toFixed(5)).join(",")})`;
    },
  };
};

/** Sombra de un punto sobre el suelo, siguiendo la luz. */
export const alSuelo = (p: V3): V3 => ({ x: p.x - (p.z * LUZ.x) / LUZ.z, y: p.y - (p.z * LUZ.y) / LUZ.z, z: 0 });

/** Envolvente convexa (cadena monótona) de puntos 2D. */
export const envolvente = (pts: { x: number; y: number }[]) => {
  const p = [...pts].sort((a, b) => a.x - b.x || a.y - b.y);
  if (p.length < 3) return p;
  const cruz = (o: { x: number; y: number }, a: { x: number; y: number }, b: { x: number; y: number }) =>
    (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const abajo: typeof p = [];
  for (const q of p) {
    while (abajo.length >= 2 && cruz(abajo[abajo.length - 2], abajo[abajo.length - 1], q) <= 0) abajo.pop();
    abajo.push(q);
  }
  const arriba: typeof p = [];
  for (const q of [...p].reverse()) {
    while (arriba.length >= 2 && cruz(arriba[arriba.length - 2], arriba[arriba.length - 1], q) <= 0) arriba.pop();
    arriba.push(q);
  }
  return [...abajo.slice(0, -1), ...arriba.slice(0, -1)];
};

// ── Color ──────────────────────────────────────────────────────────────────────────────────────────

const hexA = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const aHex = (c: number[]) => `#${c.map((n) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, "0")).join("")}`;
export const mezclar = (a: string, b: string, t: number) => {
  const x = hexA(a);
  const y = hexA(b);
  return aHex(x.map((n, i) => n + (y[i] - n) * t));
};

/** Sombreado de Lambert: la cara de frente a la luz queda casi en su color; la de espaldas, 42 % hacia la tinta. */
export const sombrear = (base: string, n: V3, tinta: string) => mezclar(base, tinta, (1 - Math.max(0, punto(n, LUZ))) * 0.42);
