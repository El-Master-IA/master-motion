import { AbsoluteFill, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { useMemo } from "react";
import { z } from "zod";
import { PIELES } from "../../components/anotacion";
import { useEscala } from "../../lib/escala";
import { arrive, leave, mix, readingHold, tween, wiggle } from "../../lib/motion";
import { marca } from "../../marca/marca";
import { definir, resolverMedia } from "../base";
import { NOMBRES_FIGURAS } from "../pizarra/figuras";
import { Bambu, ESQ_BAMBU } from "./bambu";
import { Ampliacion, BanderaMeta, Cable, CajaRotulada, Cartel, CasaRara, Nube, Pantalla, PlanoAtril, Rotulo, Suelo } from "./escenario";
import { ESQ_MASTER, Master } from "./master";
import { ACCION, ACCIONES, type Accion } from "./poses";
import { aperturaVoz, mezclarPose, parpadeo, POSE_BASE, type Esqueleto, type Pose } from "./rig";

/**
 * «Personajes»: clip vertical de una clase donde dos personajes hechos en código, Bambú (el panda) y El Máster
 * (caricatura de Alexander), hacen la mímica de lo que se va diciendo. Una línea de tiempo de acciones
 * (`acciones: [{f, personaje, accion, …}]`, cada `f` en el cuadro de su palabra) mueve a los personajes con la
 * biblioteca de poses de `poses.ts`; la utilería (casa, pared, ampliaciones, plano) se arma y se derrumba en su
 * cuadro; una cámara 2D hace paneos, acercamientos y cortes entre ellos. Arriba el gancho, la cara real de la clase
 * en un círculo chico, subtítulos karaoke abajo y cierre de marca, como en Pizarra.
 *
 * Mundo: el suelo es y = 0 (negativo hacia arriba) y x crece a la derecha; la cámara pone su (x, y) en el centro
 * del escenario con su zoom. Un personaje mide unos 600 (Bambú) y 670 (El Máster) unidades.
 */

// Geometría en u (lienzo de 1080 de ancho).
const PROGRESO_Y = 258;
const TITULO_Y = 282;
const ESC_Y = 430;
const ESC_H = 900;
const SUBS_Y = 1346;
const CARA_D = 210;
const CIERRE_F = 72;
const ACHICA_F = 14;
const ESCALA_TITULO = 0.58;
const MEZCLA_F = 7;

const PAPEL = "#F6F4EC";
const TINTA = "#1C1F18";
const RESALTADOR = marca.colores.acento;
const MANO = PIELES.marcador;

const IDS = ["master", "bambu"] as const;
type Id = (typeof IDS)[number];
const ESQ: Record<Id, Esqueleto> = { master: ESQ_MASTER, bambu: ESQ_BAMBU };

const zPunto = z.object({ x: z.number(), y: z.number() });
const zHacia = z.union([z.string(), zPunto]).describe("id de un personaje u objeto, o un punto {x, y} del mundo");

const zAccion = z.object({
  f: z.number().describe("cuadro en que arranca (el de la palabra)"),
  personaje: z.enum(IDS),
  accion: z.enum(ACCIONES),
  dur: z.number().optional().describe("cuadros que dura; al terminar vuelve a idle. Sin valor, sigue hasta la próxima acción"),
  hacia: zHacia.optional().describe("a quién o a dónde mira o señala"),
  x: z.number().optional().describe("caminar: x de llegada. En otra acción: lo coloca ahí en ese cuadro (para un corte)"),
  nube: z.enum(NOMBRES_FIGURAS).optional().describe("pensar: figura de la pizarra dentro de la nube"),
  objeto: z.enum(["ninguno", "martillo"]).optional().describe("lo que lleva en la mano; martillar pone el martillo"),
  sudor: z.boolean().default(false),
});
type AccionT = z.infer<typeof zAccion>;

const zPersonaje = z.object({
  id: z.enum(IDS),
  x: z.number().describe("posición inicial en el mundo"),
  casco: z.boolean().default(false).describe("casco de obra (Bambú)"),
});

const zObjeto = z.object({
  id: z.string(),
  tipo: z.enum(["casa_rara", "ampliacion", "plano", "pantalla", "bandera", "caja", "cartel", "cable"]),
  x: z.number(),
  y: z.number().default(0).describe("altura de la base (negativo = arriba del suelo)"),
  desde: z.number().describe("cuadro en que empieza a armarse"),
  hasta: z.number().optional().describe("cuadro en que desaparece (corte de escena)"),
  derribar: z.number().optional().describe("casa_rara: cuadro en que cae la pared de ladrillos"),
  grietas: z.number().optional().describe("casa_rara: desde qué cuadro se raja la pared"),
  ancho: z.number().default(220),
  alto: z.number().default(220),
  rotulo: z.string().optional(),
  marcar: z.number().optional().describe("plano: cuadro del visto bueno; bandera: cuadro en que se enciende (llegaste)"),
  texto: z.string().default("").describe("caja y cartel: lo que dice"),
  color: z.enum(["papel", "lima", "verde", "gris"]).default("papel").describe("caja y cartel"),
  ui: z.enum(["pagina", "codigo", "chat", "lista", "botones", "vacia"]).default("pagina").describe("pantalla: qué muestra"),
  items: z.array(z.object({ texto: z.string(), f: z.number() })).default([]).describe("pantalla lista o chat: renglones, cada uno en su cuadro"),
  pulso: z.number().optional().describe("pantalla: cuadro desde el que los botones laten"),
  tachar: z.number().optional().describe("caja, cartel o pantalla: cuadro en que se tacha con una X"),
});
type ObjetoT = z.infer<typeof zObjeto>;

const zCamara = z.object({
  f: z.number(),
  x: z.number(),
  y: z.number(),
  zoom: z.number(),
  corte: z.boolean().default(false).describe("salta sin paneo (corte de escena)"),
  dur: z.number().default(22).describe("cuadros del paneo desde la toma anterior"),
});

const zRotulo = z.object({
  f: z.number(),
  hasta: z.number(),
  texto: z.string(),
  sobre: z.string().describe("id del personaje u objeto sobre el que va"),
});

const zPalabra = z.object({ text: z.string(), start: z.number(), end: z.number() });

export const zPropsPersonajes = z.object({
  video: z.string().default("").describe("clip ya cortado en public/; de ahí sale la cara (se usa sin sonido)"),
  cara: z
    .object({ x: z.number(), y: z.number(), w: z.number(), h: z.number() })
    .default({ x: 1477, y: 798, w: 270, h: 203 })
    .describe("rectángulo de la cara en el video fuente (1920×1080)"),
  cara_fuente: z.object({ w: z.number(), h: z.number() }).default({ w: 1920, h: 1080 }),
  cara_zoom: z.number().default(1),
  voz_f: z.number().default(300),
  palabras: z.array(zPalabra).default([]),
  gancho: z.array(z.string()).default(["Gancho del clip", "en dos líneas"]),
  resaltar: z.array(z.string()).default([]),
  gancho_f: z.number().default(70),
  handle: z.string().default("@elmaster.ia"),
  personajes: z.array(zPersonaje).default([
    { id: "master", x: -300, casco: false },
    { id: "bambu", x: 300, casco: true },
  ]),
  acciones: z.array(zAccion).default([
    { f: 20, personaje: "master", accion: "hablar", dur: 60, sudor: false },
    { f: 60, personaje: "bambu", accion: "pensar", nube: "casa", sudor: false },
    { f: 130, personaje: "bambu", accion: "celebrar", sudor: false },
  ]),
  objetos: z.array(zObjeto).default([]),
  camara: z.array(zCamara).default([{ f: 0, x: 0, y: -430, zoom: 0.74, corte: true, dur: 22 }]),
  rotulos: z.array(zRotulo).default([]),
  voz: z
    .array(z.object({ f: z.number(), personaje: z.enum(["master", "bambu", "nadie"]) }))
    .default([{ f: 0, personaje: "master" }])
    .describe("quién mueve la boca con la voz desde cada cuadro"),
  sacudir: z.array(z.number()).default([]).describe("cuadros con sacudida de cámara (golpes, derrumbes)"),
  hoja: z.boolean().default(false).describe("muestra la hoja de personajes (ambos en cuatro poses) en vez del clip"),
});
export type PropsPersonajes = z.infer<typeof zPropsPersonajes>;

// ── Línea de tiempo de cada personaje ───────────────────────────────────────────────────────────────
type Segmento = AccionT & { fin: number; teletransporte: boolean };

/** Acciones de un personaje en orden, con un idle insertado donde una acción con `dur` termina antes de la próxima. */
const segmentos = (acciones: AccionT[], id: Id): Segmento[] => {
  const propias = acciones.filter((a) => a.personaje === id).sort((a, b) => a.f - b.f);
  const r: Segmento[] = [];
  propias.forEach((a, i) => {
    const prox = propias[i + 1]?.f ?? Infinity;
    const finDur = a.dur !== undefined ? a.f + a.dur : Infinity;
    const teletransporte = a.x !== undefined && a.accion !== "caminar";
    r.push({ ...a, fin: Math.min(prox, finDur), teletransporte });
    if (finDur < prox) r.push({ ...a, f: finDur, accion: "idle", dur: undefined, x: undefined, nube: undefined, fin: prox, teletransporte: false });
  });
  return r;
};

/** x de un personaje en el cuadro: arranca en su x inicial, camina con `caminar` y salta con `x` en un corte. */
const posicionX = (segs: Segmento[], inicial: number, frame: number) => {
  let x = inicial;
  for (const s of segs) {
    if (s.f > frame) break;
    if (s.x === undefined) continue;
    if (s.accion === "caminar") {
      const dur = s.dur ?? 30;
      x = mix(tween(frame, s.f, dur, "move"), x, s.x);
    } else x = s.x;
  }
  return x;
};

type Mundo = {
  props: PropsPersonajes;
  segs: Record<Id, Segmento[]>;
  inicial: Record<Id, number>;
};

/** Punto del mundo al que apunta un `hacia`. */
const resolverHacia = (m: Mundo, h: AccionT["hacia"], frame: number): { x: number; y: number } | null => {
  if (h === undefined) return null;
  if (typeof h !== "string") return h;
  if ((IDS as readonly string[]).includes(h)) {
    const id = h as Id;
    return { x: posicionX(m.segs[id], m.inicial[id], frame), y: ESQ[id].cabezaY };
  }
  const o = m.props.objetos.find((ob) => ob.id === h);
  if (!o) return null;
  const alto =
    o.tipo === "casa_rara"
      ? 200
      : o.tipo === "plano"
        ? 330
        : o.tipo === "pantalla"
          ? 150 + o.alto / 2
          : o.tipo === "cartel"
            ? 200 + o.alto / 2
            : o.tipo === "bandera"
              ? o.alto - 60
              : o.tipo === "cable"
                ? -o.y
                : o.alto / 2 - o.y;
  return { x: o.x, y: o.y - alto };
};

const otro = (id: Id): Id => (id === "master" ? "bambu" : "master");

/** Pose de un segmento evaluada en `frame`. */
const evaluar = (m: Mundo, id: Id, s: Segmento | null, frame: number, x: number): Pose => {
  const esq = ESQ[id];
  const objetivoMundo = s ? resolverHacia(m, s.hacia, frame) : null;
  // Sin objetivo, cada personaje mira al otro.
  const o = objetivoMundo ?? { x: posicionX(m.segs[otro(id)], m.inicial[otro(id)], frame), y: ESQ[otro(id)].cabezaY };
  const accion: Accion = s?.accion ?? "idle";
  const xPrev = s && s.accion === "caminar" ? posicionX(m.segs[id], m.inicial[id], s.f - 1) : x;
  return ACCION[accion]({
    t: s ? frame - s.f : frame,
    dur: s?.dur ?? (s ? (s.accion === "caminar" ? 30 : s.fin - s.f) : 0),
    frame,
    esq,
    semilla: id,
    objetivo: { x: o.x - x, y: o.y },
    rumbo: s && s.x !== undefined ? Math.sign(s.x - xPrev) || 1 : 1,
    sudor: s?.sudor ?? false,
  });
};

/** Pose final de un personaje en `frame`: la acción actual mezclada con la anterior en sus primeros cuadros. */
const poseDe = (m: Mundo, id: Id, frame: number) => {
  const segs = m.segs[id];
  let i = -1;
  for (let k = 0; k < segs.length; k++) if (segs[k].f <= frame) i = k;
  const x = posicionX(segs, m.inicial[id], frame);
  const actual = i >= 0 ? segs[i] : null;
  const pose = evaluar(m, id, actual, frame, x);
  const previo = i > 0 ? segs[i - 1] : null;
  const w = actual && !actual.teletransporte ? tween(frame, actual.f, MEZCLA_F, "move") : 1;
  const mezclada = w < 1 ? mezclarPose(evaluar(m, id, previo, frame, x), pose, w) : pose;
  const usaMartillo = (s: Segmento | null) => (s?.objeto ?? (s?.accion === "martillar" ? "martillo" : "ninguno")) === "martillo";
  const objeto = usaMartillo(actual) || (w < 1 && usaMartillo(previo)) ? "martillo" : "ninguno";
  return { pose: mezclada, x, objeto: objeto as "martillo" | "ninguno", actual, i };
};

// ── Cámara ───────────────────────────────────────────────────────────────────────────────────────────
const camaraEn = (props: PropsPersonajes, frame: number) => {
  const keys = [...props.camara].sort((a, b) => a.f - b.f);
  let i = 0;
  for (let k = 0; k < keys.length; k++) if (keys[k].f <= frame) i = k;
  const cur = keys[i];
  let { x, y, zoom } = cur;
  if (i > 0 && !cur.corte && frame >= cur.f) {
    const prev = keys[i - 1];
    const p = tween(frame, cur.f, cur.dur, "move");
    x = mix(p, prev.x, cur.x);
    y = mix(p, prev.y, cur.y);
    zoom = mix(p, prev.zoom, cur.zoom);
  }
  // Cada toma empuja un poco hacia adentro mientras dura, con una deriva leve de cámara en mano.
  const asentada = cur.corte || i === 0 ? cur.f : cur.f + cur.dur;
  zoom *= 1 + 0.03 * tween(frame, asentada, 160, "glide");
  x += wiggle("cam-x", frame, 30, 0.25, 7);
  y += wiggle("cam-y", frame, 30, 0.2, 5);
  for (const s of props.sacudir) {
    const d = frame - s;
    if (d >= 0 && d < 16) {
      const a = 16 * (1 - d / 16);
      x += Math.sin(d * 2.3) * a;
      y += Math.cos(d * 2.9) * a * 0.7;
    }
  }
  return { x, y, zoom };
};

// ── Escenario ────────────────────────────────────────────────────────────────────────────────────────
const PersonajeDibujo: React.FC<{ id: Id; pose: Pose; voz: number; parpadea: number; frame: number; casco: boolean; objeto: "martillo" | "ninguno" }> = (p) =>
  p.id === "bambu" ? (
    <Bambu pose={p.pose} voz={p.voz} parpadea={p.parpadea} frame={p.frame} casco={p.casco} objeto={p.objeto} />
  ) : (
    <Master pose={p.pose} voz={p.voz} parpadea={p.parpadea} frame={p.frame} objeto={p.objeto} />
  );

const Objeto: React.FC<{ o: ObjetoT; frame: number }> = ({ o, frame }) => {
  if (o.hasta !== undefined && frame >= o.hasta) return null;
  return (
    <g transform={`translate(${o.x} 0)`}>
      {o.tipo === "casa_rara" ? <CasaRara f={frame} desde={o.desde} derribar={o.derribar} grietas={o.grietas} /> : null}
      {o.tipo === "ampliacion" ? <Ampliacion f={frame} desde={o.desde} ancho={o.ancho} alto={o.alto} rotulo={o.rotulo} y={o.y} /> : null}
      {o.tipo === "plano" ? <PlanoAtril f={frame} desde={o.desde} marcar={o.marcar} /> : null}
      {o.tipo === "pantalla" ? (
        <Pantalla f={frame} desde={o.desde} ancho={o.ancho} alto={o.alto} ui={o.ui} items={o.items} pulso={o.pulso} tachar={o.tachar} rotulo={o.rotulo} y={o.y} />
      ) : null}
      {o.tipo === "bandera" ? <BanderaMeta f={frame} desde={o.desde} marcar={o.marcar} rotulo={o.rotulo} alto={o.alto} /> : null}
      {o.tipo === "caja" ? <CajaRotulada f={frame} desde={o.desde} ancho={o.ancho} alto={o.alto} texto={o.texto} color={o.color} tachar={o.tachar} y={o.y} /> : null}
      {o.tipo === "cartel" ? <Cartel f={frame} desde={o.desde} ancho={o.ancho} alto={o.alto} texto={o.texto} tachar={o.tachar} color={o.color} /> : null}
      {o.tipo === "cable" ? <Cable f={frame} desde={o.desde} ancho={o.ancho} y={o.y} /> : null}
    </g>
  );
};

const vozActiva = (props: PropsPersonajes, frame: number) => {
  let quien: string = "nadie";
  for (const v of [...props.voz].sort((a, b) => a.f - b.f)) if (v.f <= frame) quien = v.personaje;
  return quien;
};

const Escenario: React.FC<{ props: PropsPersonajes }> = ({ props }) => {
  const frame = useCurrentFrame();
  const m: Mundo = useMemo(() => {
    const segs = { master: segmentos(props.acciones, "master"), bambu: segmentos(props.acciones, "bambu") };
    const inicial = { master: 0, bambu: 0 } as Record<Id, number>;
    for (const p of props.personajes) inicial[p.id] = p.x;
    return { props, segs, inicial };
  }, [props]);
  const cam = camaraEn(props, frame);
  const habla = vozActiva(props, frame);
  const apertura = aperturaVoz(props.palabras, frame);
  const estados = props.personajes.map((pj) => ({ pj, ...poseDe(m, pj.id, frame) }));

  // Nubes: la de cada `pensar` con figura, mientras dura su segmento (y 8 cuadros para irse).
  const nubes = IDS.flatMap((id) =>
    m.segs[id]
      .filter((s) => s.accion === "pensar" && s.nube && frame >= s.f && frame < s.fin + 8)
      .map((s) => {
        const x = posicionX(m.segs[id], m.inicial[id], frame);
        const ox = posicionX(m.segs[otro(id)], m.inicial[otro(id)], frame);
        const lado = ox >= x ? 1 : -1;
        const alto = ESQ[id].alto;
        const c = { x: x + lado * 150, y: -alto - 120 };
        return (
          <g key={`${id}-${s.f}`} transform={`translate(${c.x} ${c.y})`}>
            <Nube t={frame - s.f} figura={s.nube!} ancho={300} alto={220} cola={{ x: -lado * 130, y: 150 }} sale={tween(frame, s.fin, 8, "leave")} />
          </g>
        );
      }),
  );

  return (
    <svg width={1080} height={ESC_H} viewBox={`0 0 1080 ${ESC_H}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <g transform={`translate(540 ${ESC_H / 2}) scale(${cam.zoom}) translate(${-cam.x} ${-cam.y})`}>
        <Suelo desde={-3000} hasta={3000} />
        {props.objetos.map((o) => (
          <Objeto key={o.id} o={o} frame={frame} />
        ))}
        {estados.map(({ pj, pose, x, objeto }) => (
          <g key={pj.id} transform={`translate(${x} 0)`}>
            <PersonajeDibujo
              id={pj.id}
              pose={pose}
              voz={habla === pj.id ? apertura : 0}
              parpadea={parpadeo(pj.id, frame)}
              frame={frame}
              casco={pj.casco}
              objeto={objeto}
            />
          </g>
        ))}
        {nubes}
        {props.rotulos.map((r, i) => {
          if (frame < r.f || frame >= r.hasta + 10) return null;
          const destino = resolverHacia(m, r.sobre, frame);
          if (!destino) return null;
          const esPj = (IDS as readonly string[]).includes(r.sobre);
          const y = esPj ? -ESQ[r.sobre as Id].alto - 90 : destino.y - 260;
          return (
            <g key={i} transform={`translate(${destino.x} ${y})`}>
              <Rotulo t={frame - r.f} texto={r.texto} sale={tween(frame, r.hasta, 10, "leave")} />
            </g>
          );
        })}
      </g>
    </svg>
  );
};

// ── Hoja de personajes ────────────────────────────────────────────────────────────────────────────────
type Celda = { id: Id; accion: Accion; t: number; rotulo: string; nube?: (typeof NOMBRES_FIGURAS)[number]; hacia?: { x: number; y: number }; sudor?: boolean };
const CELDAS: Celda[] = [
  { id: "bambu", accion: "idle", t: 10, rotulo: "idle" },
  { id: "bambu", accion: "pensar", t: 44, rotulo: "pensar", nube: "casa_otra" },
  { id: "bambu", accion: "martillar", t: 27, rotulo: "martillar", sudor: true },
  { id: "bambu", accion: "celebrar", t: 7, rotulo: "celebrar" },
  { id: "master", accion: "hablar", t: 18, rotulo: "hablar" },
  { id: "master", accion: "señalar", t: 22, rotulo: "señalar", hacia: { x: 420, y: -380 } },
  { id: "master", accion: "negar", t: 5, rotulo: "negar" },
  { id: "master", accion: "sorpresa", t: 7, rotulo: "sorpresa" },
];

const Hoja: React.FC = () => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  const esc = 0.5;
  return (
    <AbsoluteFill style={{ background: PAPEL }}>
      <Img src={staticFile("texturas/papel-blanco.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.55 }} />
      <div style={{ position: "absolute", left: 60 * u, top: 70 * u, fontFamily: marca.fuenteTitulo, fontWeight: 700, fontSize: 64 * u, color: TINTA, letterSpacing: "-0.02em" }}>
        Bambú y El Máster
      </div>
      <svg width={1080 * u} height={1920 * u} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        {CELDAS.map((c, i) => {
          const col = i % 2;
          const fila = Math.floor(i / 2);
          const cx = 270 + col * 540;
          const suelo = 520 + fila * 420;
          const esq = ESQ[c.id];
          const pose = ACCION[c.accion]({
            t: c.t,
            dur: 60,
            frame: frame + c.t,
            esq,
            semilla: c.id,
            objetivo: c.hacia ?? { x: c.id === "master" ? 300 : -300, y: esq.cabezaY },
            rumbo: 1,
            sudor: c.sudor ?? false,
          });
          return (
            <g key={i}>
              <line x1={cx - 200} y1={suelo} x2={cx + 200} y2={suelo} stroke={TINTA} strokeWidth={4} strokeLinecap="round" opacity={0.5} />
              <g transform={`translate(${cx + (c.nube ? 60 : 0)} ${suelo}) scale(${esq.alto > 640 ? esc * 0.92 : esc})`}>
                <PersonajeDibujo
                  id={c.id}
                  pose={pose}
                  voz={c.accion === "hablar" ? 0.6 : 0}
                  parpadea={1}
                  frame={frame + c.t}
                  casco={c.id === "bambu"}
                  objeto={c.accion === "martillar" ? "martillo" : "ninguno"}
                />
                {c.nube ? (
                  <g transform={`translate(-170 ${-esq.alto - 90})`}>
                    <Nube t={c.t} figura={c.nube} ancho={280} alto={200} cola={{ x: 120, y: 140 }} />
                  </g>
                ) : null}
              </g>
              <text x={cx - 200} y={suelo + 44} fontFamily={MANO.fuente} fontWeight={700} fontSize={40} fill={TINTA}>
                {c.rotulo}
              </text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

// ── Capas de la pieza (las mismas de Pizarra) ───────────────────────────────────────────────────────────
const limpia = (s: string) => s.toLowerCase().replace(/[.,;:!?¡¿«»"()]/g, "");

/** Texto que se escribe a mano de izquierda a derecha, renglón por renglón, con resaltador lima opcional. */
const Escrito: React.FC<{ lineas: string[]; px: number; resaltar: string[]; escalon: number }> = ({ lineas, px, resaltar, escalon }) => {
  const frame = useCurrentFrame();
  const marcar = new Set(resaltar.map(limpia));
  return (
    <div>
      {lineas.map((linea, i) => {
        const dur = Math.min(22, Math.max(7, Math.round(linea.length * 1.1)));
        const t0 = i * escalon;
        const cuadro = t0 + Math.floor((frame - t0) / MANO.paso) * MANO.paso;
        const p = arrive(cuadro, t0, dur, "move");
        if (p <= 0) return <div key={i} style={{ height: px * 1.1 }} />;
        const resalte = tween(frame, t0 + dur - 2, 8, "move");
        return (
          <div
            key={i}
            style={{
              fontFamily: MANO.fuente,
              fontWeight: 700,
              fontSize: px,
              lineHeight: 1.1,
              color: TINTA,
              whiteSpace: "pre",
              clipPath: `inset(-30% ${((1 - p) * 112 - 8).toFixed(1)}% -30% -6%)`,
            }}
          >
            {linea.split(" ").map((palabra, j, arr) => (
              <span key={j} style={{ position: "relative", display: "inline-block" }}>
                {marcar.has(limpia(palabra)) ? (
                  <span
                    style={{
                      position: "absolute",
                      left: -px * 0.08,
                      right: -px * 0.08,
                      top: "34%",
                      height: "52%",
                      background: RESALTADOR,
                      opacity: 0.62,
                      borderRadius: px * 0.06,
                      transform: `scaleX(${resalte}) rotate(-1.2deg)`,
                      transformOrigin: "0% 50%",
                    }}
                  />
                ) : null}
                <span style={{ position: "relative" }}>{palabra}</span>
                {j < arr.length - 1 ? " " : ""}
              </span>
            ))}
          </div>
        );
      })}
    </div>
  );
};

const Gancho: React.FC<{ lineas: string[]; resaltar: string[]; en: number }> = ({ lineas, resaltar, en }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  const largo = Math.max(...lineas.map((l) => l.length));
  const px = Math.min(118, Math.floor(920 / (largo * 0.4)));
  const k = tween(frame, en, ACHICA_F, "move");
  const s = mix(k, 1, ESCALA_TITULO);
  return (
    <div style={{ position: "absolute", left: 72 * u, top: mix(k, TITULO_Y + 24, TITULO_Y) * u, transformOrigin: "0 0", transform: `scale(${s * u})` }}>
      <Escrito lineas={lineas} px={px} resaltar={resaltar} escalon={8} />
    </div>
  );
};

const Progreso: React.FC<{ total: number }> = ({ total }) => {
  const frame = useCurrentFrame();
  const { u, ancho } = useEscala();
  // Progreso en tiempo real: avance lineal, como el reloj del video (kb/01 lo permite solo aquí).
  // motion-lint-disable AI-01
  const p = interpolate(frame, [0, total], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <div style={{ position: "absolute", top: PROGRESO_Y * u, left: 72 * u, width: (ancho - 144 * u) * p, height: 4 * u, borderRadius: 2 * u, background: TINTA, opacity: 0.28 }} />;
};

/** La cara de la clase en un círculo chico arriba a la derecha, junto al título (recorte igual que Pizarra). */
const Cara: React.FC<{ props: PropsPersonajes }> = ({ props }) => {
  const frame = useCurrentFrame();
  const { u, ancho } = useEscala();
  const { video, cara, cara_fuente: fuente } = props;
  if (!video) return null;
  const s = (CARA_D / Math.min(cara.w, cara.h)) * props.cara_zoom;
  const cx = cara.x + cara.w / 2;
  const cy = cara.y + cara.h / 2;
  const entra = arrive(frame, 4, 14, "arriveSoft");
  return (
    <div
      style={{
        position: "absolute",
        left: ancho - (CARA_D + 56) * u,
        top: (TITULO_Y - 10) * u,
        width: CARA_D * u,
        height: CARA_D * u,
        borderRadius: "50%",
        overflow: "hidden",
        border: `${4 * u}px solid ${TINTA}`,
        background: PAPEL,
        opacity: Math.min(1, entra * 1.5),
        transform: `scale(${0.95 + 0.05 * entra})`,
      }}
    >
      <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `scale(${u}) translate(${CARA_D / 2 - cx * s}px, ${CARA_D / 2 - cy * s}px) scale(${s})` }}>
        <OffthreadVideo src={resolverMedia(video)} muted style={{ width: fuente.w, height: fuente.h }} />
      </div>
    </div>
  );
};

type Palabra = z.infer<typeof zPalabra>;

/** Páginas de hasta 5 palabras cortadas en pausas y signos (mismo criterio que ClipClase y Pizarra). */
const paginar = (palabras: Palabra[]) => {
  const paginas: Palabra[][] = [];
  let actual: Palabra[] = [];
  for (const w of palabras) {
    const previa = actual[actual.length - 1];
    const corte = actual.length >= 3 && (w.start - previa.end > 6 || /[,.?!;:]$/.test(previa.text));
    if (actual.length && (actual.length >= 5 || corte)) {
      paginas.push(actual);
      actual = [];
    }
    actual.push(w);
  }
  if (actual.length) paginas.push(actual);
  for (let i = 0; i < paginas.length - 1; ) {
    const p = paginas[i];
    const dura = paginas[i + 1][0].start - p[0].start;
    if (dura < readingHold(p.length) && p.length + paginas[i + 1].length <= 8) paginas.splice(i, 2, [...p, ...paginas[i + 1]]);
    else i++;
  }
  return paginas;
};

/** Subtítulos karaoke: tinta sobre papel; la palabra que suena lleva el resaltador lima detrás. */
const Subtitulos: React.FC<{ palabras: Palabra[] }> = ({ palabras }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  if (!palabras.length) return null;
  const paginas = paginar(palabras);
  const pagina = paginas.find((p) => frame < p[p.length - 1].end + 2) ?? paginas[paginas.length - 1];
  const px = 58;
  return (
    <div
      style={{
        position: "absolute",
        left: 72 * u,
        right: 72 * u,
        top: SUBS_Y * u,
        display: "flex",
        flexWrap: "wrap",
        gap: `${4 * u}px ${0.26 * px * u}px`,
        fontFamily: marca.fuenteTitulo,
        fontWeight: 700,
        fontSize: px * u,
        lineHeight: 1.2,
        letterSpacing: "-0.015em",
        color: TINTA,
      }}
    >
      {pagina.map((w, i) => {
        const on = arrive(frame, w.start, 4, "arriveGentle");
        const off = arrive(frame, w.end, 5, "arriveGentle");
        const activa = on * (1 - off);
        return (
          <span key={i} style={{ position: "relative", display: "inline-block", opacity: frame >= w.start ? 1 : 0.32 }}>
            <span
              style={{
                position: "absolute",
                left: -6 * u,
                right: -6 * u,
                top: "16%",
                bottom: "4%",
                background: RESALTADOR,
                borderRadius: 6 * u,
                transform: `scaleX(${activa})`,
                transformOrigin: "0% 50%",
              }}
            />
            <span style={{ position: "relative" }}>{w.text}</span>
          </span>
        );
      })}
    </div>
  );
};

/** Cierre de marca: "El Máster" en tinta, "IA" con el resaltador lima detrás y el handle. */
const Cierre: React.FC<{ handle: string }> = ({ handle }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  const nombre = arrive(frame, 2, 16, "arriveSoft");
  const ia = arrive(frame, 6, 14, "arriveSoft");
  const resalte = tween(frame, 14, 10, "move");
  const usuario = arrive(frame, 12, 12);
  return (
    <AbsoluteFill style={{ justifyContent: "center", padding: `0 ${72 * u}px` }}>
      <div style={{ fontFamily: marca.fuenteTitulo, fontWeight: 700, fontSize: 132 * u, letterSpacing: "-0.025em", lineHeight: 1, whiteSpace: "nowrap", color: TINTA }}>
        <span style={{ display: "inline-block", opacity: Math.min(1, nombre * 1.6), transform: `translateY(${(1 - nombre) * 40 * u}px)` }}>El Máster</span>{" "}
        <span style={{ position: "relative", display: "inline-block", opacity: Math.min(1, ia * 1.6), transform: `translateY(${(1 - ia) * 40 * u}px)` }}>
          <span
            style={{
              position: "absolute",
              left: -10 * u,
              right: -12 * u,
              top: "30%",
              bottom: "-2%",
              background: RESALTADOR,
              borderRadius: 8 * u,
              transform: `scaleX(${resalte}) rotate(-1.5deg)`,
              transformOrigin: "0% 50%",
            }}
          />
          <span style={{ position: "relative" }}>IA</span>
        </span>
      </div>
      <div style={{ marginTop: 36 * u, fontFamily: marca.fuenteTexto, fontWeight: 500, fontSize: 54 * u, color: TINTA, opacity: Math.min(1, usuario * 1.8) * 0.72, transform: `translateY(${(1 - usuario) * 18 * u}px)` }}>
        {handle}
      </div>
    </AbsoluteFill>
  );
};

const Salida: React.FC<{ en: number; children: React.ReactNode }> = ({ en, children }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  const s = leave(frame, en, 12, "leaveSoft");
  return <AbsoluteFill style={{ opacity: 1 - s, transform: `translateY(${-s * 24 * u}px)` }}>{children}</AbsoluteFill>;
};

export const Personajes: React.FC<PropsPersonajes> = (crudas) => {
  // Remotion mezcla las props con las por defecto solo en el primer nivel: se vuelven a pasar por el esquema.
  const props = useMemo(() => {
    const r = zPropsPersonajes.safeParse(crudas);
    if (!r.success) throw new Error(`Props de Personajes: ${JSON.stringify(r.error.issues.slice(0, 3))}`);
    return r.data;
  }, [crudas]);
  const { u } = useEscala();
  if (props.hoja) return <Hoja />;
  const { voz_f, palabras, gancho, resaltar, gancho_f, handle } = props;
  return (
    <AbsoluteFill style={{ background: PAPEL }}>
      <AbsoluteFill>
        <Img src={staticFile("texturas/papel-blanco.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.55 }} />
      </AbsoluteFill>
      <Salida en={voz_f - 2}>
        {/* Escenario: el suelo y los personajes se funden arriba y abajo con el papel. */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: ESC_Y * u,
            width: 1080,
            height: ESC_H,
            transformOrigin: "0 0",
            transform: `scale(${u})`,
            overflow: "hidden",
            WebkitMaskImage: "linear-gradient(to bottom, transparent 0px, black 36px, black 820px, transparent 900px)",
            maskImage: "linear-gradient(to bottom, transparent 0px, black 36px, black 820px, transparent 900px)",
          }}
        >
          <Escenario props={props} />
        </div>
      </Salida>
      <Salida en={voz_f - 14}>
        <Subtitulos palabras={palabras} />
      </Salida>
      <Salida en={voz_f - 4}>
        <Gancho lineas={gancho} resaltar={resaltar} en={gancho_f} />
        <Progreso total={voz_f} />
        <Cara props={props} />
      </Salida>
      <Sequence from={voz_f + 6}>
        <Cierre handle={handle} />
      </Sequence>
    </AbsoluteFill>
  );
};

export const personajes = definir({
  id: "Plantilla-Personajes",
  fuente: "pedido de El Máster IA (2026-12-17): personajes hechos en código (Bambú y El Máster) que hacen la mímica de la clase",
  resumen:
    "Clip vertical de una clase actuado por dos personajes vectoriales articulados (Bambú y El Máster) con biblioteca de poses, utilería que se arma y se derrumba, cámara 2D con paneos y cortes, cara en círculo, subtítulos karaoke y cierre de marca.",
  cuando:
    "Recortes de 20 a 90 s de una clase que cuentan una historia o una metáfora con personas (cliente y proveedor, antes y después, error y arreglo) y conviene actuarla en vez de diagramarla.",
  schema: zPropsPersonajes,
  componente: Personajes,
  defaultProps: zPropsPersonajes.parse({}),
  duracion: (p: PropsPersonajes) => (p.hoja ? 60 : p.voz_f + 6 + CIERRE_F),
  formatos: ["vertical"],
});

// Re-exporta para quien quiera usar los personajes sueltos en otra composición.
export { Bambu, Master, POSE_BASE };
