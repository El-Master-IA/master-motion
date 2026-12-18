import { arrive, mix, springs, tween, wiggle } from "../../lib/motion";
import { alcanzar, POSE_BASE, respiro, type Esqueleto, type Pose } from "./rig";
import { spring } from "remotion";

/**
 * Biblioteca de acciones de los personajes. Cada acción es una función del tiempo local (`t`, cuadros desde que
 * arranca) que devuelve una pose completa; la línea de tiempo de la plantilla mezcla la pose de la acción anterior
 * con la nueva en los primeros cuadros, así cualquier acción sigue a cualquier otra sin saltos.
 *
 * `objetivo` es el punto al que la acción mira o señala, en coordenadas del personaje (origen en sus pies).
 */
export const ACCIONES = [
  "idle",
  "hablar",
  "señalar",
  "pensar",
  "sorpresa",
  "martillar",
  "celebrar",
  "negar",
  "caminar",
  "mirar",
  "secarse",
] as const;
export type Accion = (typeof ACCIONES)[number];

export type Ctx = {
  t: number; // cuadros desde que arrancó la acción
  dur: number; // duración prevista (para caminar y las acciones con fin)
  frame: number; // cuadro global (respiración, parpadeo)
  esq: Esqueleto;
  semilla: string;
  objetivo: { x: number; y: number } | null;
  /** Dirección de la marcha: 1 hacia la derecha, −1 hacia la izquierda. */
  rumbo: number;
  /** Con `sudor`, el personaje suda mientras hace la acción. */
  sudor: boolean;
};

const FPS = 30;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Hacia dónde gira la cara para mirar un punto: −1 a 1. */
const miraA = (ctx: Ctx) => (ctx.objetivo ? clamp(ctx.objetivo.x / 260, -1, 1) : 0);
const ojosA = (ctx: Ctx) => {
  if (!ctx.objetivo) return { ojoX: 0, ojoY: 0 };
  const dx = ctx.objetivo.x;
  const dy = ctx.objetivo.y - ctx.esq.cabezaY;
  const d = Math.hypot(dx, dy) || 1;
  return { ojoX: clamp(dx / d, -1, 1), ojoY: clamp(dy / d, -0.8, 0.8) };
};

const idle = (ctx: Ctx): Pose => {
  const b = respiro(ctx.frame, `${ctx.semilla}-r`);
  const deriva = wiggle(`${ctx.semilla}-d`, ctx.frame, FPS, 0.35, 1);
  return {
    ...POSE_BASE,
    inclina: b * 0.5 + deriva * 0.8,
    aplasta: b * 0.012,
    cabeza: deriva * 2.5,
    hombroA: 9 + b * 2,
    hombroB: 9 - b * 2,
    codoA: 8,
    codoB: 8,
    mira: miraA(ctx) * 0.7,
    ...ojosA(ctx),
    sudor: ctx.sudor ? 0.8 : 0,
  };
};

const hablar = (ctx: Ctx): Pose => {
  const base = idle(ctx);
  const w1 = wiggle(`${ctx.semilla}-h1`, ctx.frame, FPS, 1.4, 1);
  const w2 = wiggle(`${ctx.semilla}-h2`, ctx.frame, FPS, 1.1, 1);
  const entra = arrive(ctx.t, 0, 10, "arriveSoft");
  return {
    ...base,
    hombroB: mix(entra, base.hombroB, 30 + w1 * 10),
    codoB: mix(entra, base.codoB, 85 + w1 * 22),
    hombroA: mix(entra, base.hombroA, 22 + w2 * 6),
    codoA: mix(entra, base.codoA, 40 + w2 * 18),
    cabeza: base.cabeza + w2 * 3,
    cejas: 0.15 + Math.max(0, w1) * 0.4,
    sonrisa: 0.4,
  };
};

const señalar = (ctx: Ctx): Pose => {
  const base = idle(ctx);
  const o = ctx.objetivo ?? { x: 400, y: ctx.esq.hombroY };
  const lado: "a" | "b" = o.x < 0 ? "a" : "b";
  const hx = lado === "a" ? -ctx.esq.hombroX : ctx.esq.hombroX;
  const ang = Math.atan2(o.y - ctx.esq.hombroY, o.x - hx);
  const largo = (ctx.esq.brazo + ctx.esq.antebrazo) * 0.96;
  const punta = { x: hx + Math.cos(ang) * largo, y: ctx.esq.hombroY + Math.sin(ang) * largo };
  const brazo = alcanzar(ctx.esq, lado, punta, true);
  // Anticipa: el brazo se recoge un poco y después se estira con un spring.
  const s = spring({ frame: ctx.t - 3, fps: FPS, config: springs.snappy });
  const recoge = 1 - tween(ctx.t, 0, 5, "move");
  const otro = alcanzar(ctx.esq, lado === "a" ? "b" : "a", { x: (lado === "a" ? 1 : -1) * ctx.esq.hombroX * 0.85, y: ctx.esq.cadera - 14 }, true);
  const k = arrive(ctx.t, 0, 8, "arriveSoft");
  const r: Pose = {
    ...base,
    inclina: (lado === "a" ? -1 : 1) * 4 * s,
    mira: miraA(ctx),
    ...ojosA(ctx),
    cejas: 0.35,
    sonrisa: 0.45,
  };
  if (lado === "b") {
    r.hombroB = mix(s, base.hombroB + 12 * recoge, brazo.hombro);
    r.codoB = mix(s, 60 * recoge, brazo.codo);
    r.hombroA = mix(k, base.hombroA, otro.hombro);
    r.codoA = mix(k, base.codoA, otro.codo);
  } else {
    r.hombroA = mix(s, base.hombroA + 12 * recoge, brazo.hombro);
    r.codoA = mix(s, 60 * recoge, brazo.codo);
    r.hombroB = mix(k, base.hombroB, otro.hombro);
    r.codoB = mix(k, base.codoB, otro.codo);
  }
  return r;
};

const pensar = (ctx: Ctx): Pose => {
  const base = idle(ctx);
  const k = arrive(ctx.t, 0, 12, "arriveSoft");
  const menton = alcanzar(ctx.esq, "b", { x: 18, y: ctx.esq.menton + 4 }, true);
  const cruza = { hombro: 14, codo: 34 };
  const golpecito = Math.max(0, Math.sin((ctx.t / 22) * Math.PI * 2)) * 3;
  return {
    ...base,
    hombroB: mix(k, base.hombroB, menton.hombro),
    codoB: mix(k, base.codoB, menton.codo + golpecito),
    hombroA: mix(k, base.hombroA, cruza.hombro),
    codoA: mix(k, base.codoA, cruza.codo),
    cabeza: mix(k, base.cabeza, -7),
    ojoX: mix(k, 0, 0.45),
    ojoY: mix(k, 0, -0.85),
    cejas: mix(k, 0, 0.55),
    sonrisa: mix(k, 0.35, 0.05),
    mira: mix(k, 0, 0.25),
  };
};

const sorpresa = (ctx: Ctx): Pose => {
  const base = idle(ctx);
  const t = ctx.t;
  // Brinco corto: sube en 6 cuadros, cae en 6, aplasta al llegar.
  const sube = t < 6 ? arrive(t, 0, 6, "arrive") : 1 - tween(t, 6, 6, "leave");
  const llega = t >= 12 ? Math.max(0, 1 - (t - 12) / 6) : 0;
  const k = arrive(t, 0, 5, "arrive");
  const asienta = tween(t, 16, 14, "move");
  return {
    ...base,
    salto: sube * 34,
    aplasta: -sube * 0.05 + llega * 0.06,
    inclina: -3 * k,
    hombroA: mix(asienta, 128, 62),
    codoA: mix(asienta, 26, 70),
    hombroB: mix(asienta, 128, 62),
    codoB: mix(asienta, 26, 70),
    ojos: 1.25,
    cejas: 1,
    sonrisa: 0,
    bocaO: mix(asienta, 0.95, 0.55),
    mira: miraA(ctx) * 0.5,
    ...ojosA(ctx),
    caderaA: 10 * k,
    caderaB: 10 * k,
  };
};

/** Ciclo de martillazo: sube despacio, baja de golpe, rebota. `golpe` marca el impacto. */
const CICLO_MARTILLO = 15;
/** Refleja una pose: lo que hacía el brazo B lo hace el A (para golpear hacia la izquierda). */
const espejo = (p: Pose): Pose => ({
  ...p,
  hombroA: p.hombroB,
  codoA: p.codoB,
  hombroB: p.hombroA,
  codoB: p.codoA,
  inclina: -p.inclina,
  cabeza: -p.cabeza,
  mira: -p.mira,
  ojoX: -p.ojoX,
  manoObjeto: -p.manoObjeto,
});

const martillar = (ctx: Ctx): Pose => (ctx.objetivo && ctx.objetivo.x < 0 ? espejo(martillarDer(ctx)) : martillarDer(ctx));
const martillarDer = (ctx: Ctx): Pose => {
  const base = idle(ctx);
  const t = ctx.t;
  const c = (t % CICLO_MARTILLO) / CICLO_MARTILLO;
  const sube = c < 0.6 ? tween(c * CICLO_MARTILLO, 0, CICLO_MARTILLO * 0.6, "move") : 0;
  const baja = c >= 0.6 && c < 0.78 ? tween(c * CICLO_MARTILLO, CICLO_MARTILLO * 0.6, CICLO_MARTILLO * 0.18, "leave") : c >= 0.78 ? 1 : 0;
  // 0 = brazo abajo (golpeó), 1 = brazo arriba.
  const alto = c < 0.6 ? sube : 1 - baja;
  const golpe = c >= 0.78 ? Math.max(0, 1 - (c - 0.78) / 0.22) : 0;
  const k = arrive(t, 0, 8, "arriveSoft");
  return {
    ...base,
    hombroB: mix(k, base.hombroB, 62 + alto * 98),
    codoB: mix(k, base.codoB, 4 + alto * 52),
    hombroA: mix(k, base.hombroA, 26),
    codoA: mix(k, base.codoA, 34),
    inclina: mix(k, 0, 5 - alto * 6),
    aplasta: golpe * 0.03,
    cabeza: 4 - alto * 4,
    ojos: 0.62,
    cejas: -0.6,
    sonrisa: -0.15,
    bocaO: golpe * 0.25,
    golpe: t > 6 ? golpe : 0,
    mira: 0.55,
    ojoX: 0.7,
    ojoY: 0.25,
    sudor: ctx.sudor ? Math.min(1, t / 24) : 0,
  };
};

const celebrar = (ctx: Ctx): Pose => {
  const base = idle(ctx);
  const t = ctx.t;
  const brinco = t < 36 ? Math.abs(Math.sin((t / 12) * Math.PI)) : Math.abs(Math.sin((t / 12) * Math.PI)) * 0.25;
  const w = wiggle(`${ctx.semilla}-c`, ctx.frame, FPS, 2.2, 1);
  const k = arrive(t, 0, 7, "arrive");
  return {
    ...base,
    salto: brinco * 36,
    aplasta: brinco < 0.15 ? 0.05 : -brinco * 0.03,
    hombroA: mix(k, base.hombroA, 148 + w * 10),
    codoA: mix(k, base.codoA, 14),
    hombroB: mix(k, base.hombroB, 148 - w * 10),
    codoB: mix(k, base.codoB, 14),
    cabeza: w * 4,
    ojos: 0.2,
    sonrisa: 1,
    bocaO: 0.45,
    cejas: 0.6,
    brillo: k,
    caderaA: brinco * 8,
    caderaB: brinco * 8,
  };
};

const negar = (ctx: Ctx): Pose => {
  const base = idle(ctx);
  const t = ctx.t;
  const amort = Math.max(0.25, 1 - t / 40);
  const vaiven = Math.sin((t / 9) * Math.PI * 2);
  const k = arrive(t, 0, 7, "arriveSoft");
  const dedo = alcanzar(ctx.esq, "b", { x: ctx.esq.hombroX + 80, y: ctx.esq.hombroY - 30 }, true);
  return {
    ...base,
    cabeza: vaiven * 11 * amort,
    cabezaX: vaiven * 6 * amort,
    hombroB: mix(k, base.hombroB, dedo.hombro),
    codoB: mix(k, base.codoB, dedo.codo + Math.sin((t / 6) * Math.PI * 2) * 16),
    hombroA: mix(k, base.hombroA, 26),
    codoA: mix(k, base.codoA, -70),
    cejas: -0.5,
    sonrisa: -0.55,
    ojos: 0.85,
    mira: vaiven * 0.3 * amort,
  };
};

const caminar = (ctx: Ctx): Pose => {
  const base = idle(ctx);
  if (ctx.t >= ctx.dur) return base;
  const ph = (ctx.t / 16) * Math.PI * 2;
  const s = Math.sin(ph);
  const fin = 1 - tween(ctx.t, ctx.dur - 6, 6, "move");
  const r = ctx.rumbo;
  return {
    ...base,
    salto: Math.abs(Math.sin(ph)) * 9 * fin,
    inclina: r * 4 * fin,
    // Piernas en péndulo sobre la pantalla: A abre hacia afuera = izquierda, B al revés.
    caderaA: (4 - r * s * 22) * fin + 4 * (1 - fin),
    rodillaA: Math.max(0, r * s) * -26 * fin,
    caderaB: (4 + r * s * 22) * fin + 4 * (1 - fin),
    rodillaB: Math.max(0, -r * s) * -26 * fin,
    hombroA: 12 + r * s * 18 * fin,
    hombroB: 12 - r * s * 18 * fin,
    codoA: 14,
    codoB: 14,
    mira: r * 0.6 * fin,
    ojoX: r * 0.6 * fin,
  };
};

const mirar = (ctx: Ctx): Pose => {
  const base = idle(ctx);
  const k = arrive(ctx.t, 0, 10, "arriveSoft");
  return { ...base, mira: miraA(ctx) * k, ...ojosA(ctx), cabeza: base.cabeza + (ctx.objetivo ? clamp(ctx.objetivo.x / 400, -1, 1) * 5 : 0) * k, cejas: 0.2 };
};

const secarse = (ctx: Ctx): Pose => {
  const base = idle(ctx);
  const t = ctx.t;
  const k = arrive(t, 0, 10, "arriveSoft");
  const pasa = Math.sin((t / 16) * Math.PI) * 26;
  const frente = alcanzar(ctx.esq, "b", { x: 40 - pasa, y: ctx.esq.frente + 8 }, true);
  return {
    ...base,
    hombroB: mix(k, base.hombroB, frente.hombro),
    codoB: mix(k, base.codoB, frente.codo),
    hombroA: mix(k, base.hombroA, 6),
    codoA: mix(k, base.codoA, 4),
    inclina: -2 * k,
    cabeza: -4 * k,
    ojos: 0.45,
    cejas: -0.3,
    sonrisa: -0.3,
    bocaO: 0.25 + Math.abs(Math.sin(t / 7)) * 0.15,
    sudor: 1,
  };
};

export const ACCION: Record<Accion, (ctx: Ctx) => Pose> = {
  idle,
  hablar,
  señalar,
  pensar,
  sorpresa,
  martillar,
  celebrar,
  negar,
  caminar,
  mirar,
  secarse,
};
