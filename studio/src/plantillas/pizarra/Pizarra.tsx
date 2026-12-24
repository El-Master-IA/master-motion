import { AbsoluteFill, Freeze, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { useMemo } from "react";
import { z } from "zod";
import { Anotaciones, Circulo, Flecha, PIELES, Subrayado, Tachado, Trazo, cifra, durTrazo } from "../../components/anotacion";
import { bordeHacia, type Punto } from "../../lib/anclas";
import { useEscala } from "../../lib/escala";
import { arrive, leave, mix, readingHold, tween } from "../../lib/motion";
import { LogoMarca, NOMBRE, tamNombre } from "../../marca/Firma";
import { marca } from "../../marca/marca";
import { definir, resolverMedia } from "../base";
import { disposicion, VentanaCamara, zCamara, zEncuadres, type Disposicion, type Geo } from "./camaras";
import { dNube, figuraEnPaths, NOMBRES_FIGURAS } from "./figuras";

/**
 * Pizarra blanca con marcador para clips verticales de una clase en vivo: mientras el profesor habla, en la pizarra
 * se dibuja lo que dice (figuras, flechas, tachados, cifras, listas), cada trazo en el cuadro de su palabra. La cara
 * sale en un círculo chico recortado del video de la clase; los subtítulos van abajo, tinta sobre papel, con la
 * palabra activa resaltada en el color de acento detrás. La pizarra se borra con un barrido al cambiar de escena.
 *
 * Coordenadas de la pizarra: x de 0 a 1080 e y de 0 a 880, con el origen arriba a la izquierda de la zona útil
 * (entre el título y los subtítulos). Con la cara abajo queda reservada la esquina x > 740, y > 600.
 */

// Geometría en u (lienzo de 1080 de ancho).
const PROGRESO_Y = 258;
const TITULO_Y = 282;
const PIZ_Y = 420;
const PIZ_H = 880;
const SUBS_Y = 1336;
const CARA_D = 250;
const CIERRE_F = 72;
const BORRA_F = 10;
const ACHICA_F = 14;
const ESCALA_TITULO = 0.58;

// Papel claro: tinta casi negra y un verde oscuro legible. El acento solo va como resaltador, nunca como letra.
const PAPEL = "#F6F4EC";
const TINTA = "#1C1F18";
const ACENTO = marca.colores.acentoProfundo;
const RESALTADOR = marca.colores.acento;
const tono = (c: "tinta" | "acento") => (c === "acento" ? ACENTO : TINTA);

const MANO = PIELES.marcador;
/** Ancho aproximado de un texto en la letra a mano (Caveat 700), en px. */
const anchoMano = (texto: string, px: number) => texto.length * px * 0.4;

const zPunto = z.object({ x: z.number(), y: z.number() });
const zRef = z.union([z.string(), zPunto]).describe("id de otro elemento de la escena o un punto {x, y}");
const zColor = z.enum(["tinta", "acento"]).default("tinta").describe("acento = verde oscuro de la marca");
const base = {
  id: z.string().optional().describe("para que flechas, tachados y círculos lo señalen"),
  f: z.number().describe("cuadro en que empieza a dibujarse (el de la palabra)"),
  color: zColor,
};

const zElemento = z.discriminatedUnion("tipo", [
  z.object({
    ...base,
    tipo: z.literal("texto"),
    x: z.number(),
    y: z.number().describe("borde de arriba del bloque"),
    texto: z.string().describe("\\n parte en líneas"),
    tam: z.number().default(60).describe("cuerpo de la letra en px"),
    alinear: z.enum(["izq", "centro"]).default("izq").describe("centro: x es el centro del bloque"),
    resaltar: z.array(z.string()).default([]).describe("palabras con resaltador de acento detrás; [\"*\"] = todo"),
  }),
  z.object({
    ...base,
    tipo: z.literal("nodo"),
    x: z.number().describe("centro"),
    y: z.number().describe("centro"),
    ancho: z.number(),
    alto: z.number(),
    texto: z.string(),
    tam: z.number().default(48),
  }),
  z.object({
    ...base,
    tipo: z.literal("icono"),
    figura: z.enum(NOMBRES_FIGURAS),
    x: z.number().describe("centro"),
    y: z.number().describe("centro"),
    tam: z.number().default(200).describe("lado de la caja de la figura"),
    rotulo: z.string().optional().describe("texto escrito debajo cuando termina la figura"),
  }),
  z.object({
    ...base,
    tipo: z.literal("nube"),
    x: z.number().describe("centro"),
    y: z.number().describe("centro"),
    ancho: z.number(),
    alto: z.number(),
    cola: zRef.optional().describe("hacia dónde bajan las burbujas (la cabeza de quien piensa)"),
  }),
  z.object({
    ...base,
    tipo: z.enum(["flecha", "conector"]),
    de: zRef,
    a: zRef,
    curvatura: z.number().default(0.15),
  }),
  z.object({
    ...base,
    tipo: z.literal("tachado"),
    objetivo: z.string().optional().describe("id del elemento a tachar; si no, x, y, ancho"),
    x: z.number().optional(),
    y: z.number().optional(),
    ancho: z.number().optional(),
    alto: z.number().optional(),
    forma: z.enum(["linea", "x"]).default("linea"),
  }),
  z.object({
    ...base,
    tipo: z.literal("circulo"),
    objetivo: z.string().optional(),
    x: z.number().optional(),
    y: z.number().optional(),
    rx: z.number().optional(),
    ry: z.number().optional(),
    margen: z.number().default(22),
  }),
  z.object({
    ...base,
    tipo: z.literal("subrayado"),
    objetivo: z.string().optional(),
    x: z.number().optional(),
    y: z.number().optional(),
    ancho: z.number().optional(),
    doble: z.boolean().default(false),
  }),
  z.object({
    ...base,
    tipo: z.literal("lista"),
    f: z.number().default(0).describe("sin uso: cada renglón tiene su f"),
    x: z.number(),
    y: z.number().describe("borde de arriba"),
    tam: z.number().default(56),
    items: z.array(z.object({ texto: z.string(), f: z.number() })).describe("cada renglón entra en su propio cuadro"),
  }),
  z.object({
    ...base,
    tipo: z.literal("dato"),
    x: z.number(),
    y: z.number().describe("borde de arriba"),
    valor: z.number(),
    desde: z.number().default(0),
    decimales: z.number().default(0),
    prefijo: z.string().default(""),
    unidad: z.string().default(""),
    rotulo: z.string().optional(),
    tam: z.number().default(140),
  }),
]);
type Elemento = z.infer<typeof zElemento>;

export const zEscena = z.object({
  desde: z.number().describe("cuadro en que la pizarra anterior se borra y empieza esta"),
  elementos: z.array(zElemento).default([]),
});

const zPalabra = z.object({ text: z.string(), start: z.number(), end: z.number() });

export const zPropsPizarra = z.object({
  video: z.string().default("").describe("clip ya cortado en public/; de ahí sale la cara (se usa sin sonido)"),
  cara: z
    .object({ x: z.number(), y: z.number(), w: z.number(), h: z.number() })
    .default({ x: 1477, y: 798, w: 270, h: 203 })
    .describe("rectángulo de la cara en el video fuente (1920×1080)"),
  cara_fuente: z.object({ w: z.number(), h: z.number() }).default({ w: 1920, h: 1080 }),
  cara_zoom: z.number().default(1).describe(">1 acerca la cara dentro del círculo"),
  cara_tramos: z
    .array(z.tuple([z.number(), z.number()]))
    .default([])
    .describe("tramos con cara buena; fuera de ellos se congela el último cuadro bueno. Vacío = siempre en vivo"),
  cara_lugar: z.enum(["abajo", "arriba"]).default("abajo"),
  voz_f: z.number().default(300),
  palabras: z.array(zPalabra).default([]),
  gancho: z.array(z.string()).default(["Gancho del clip", "en dos líneas"]),
  resaltar: z.array(z.string()).default([]).describe("palabras del gancho con resaltador"),
  gancho_f: z.number().default(60).describe("cuadro en que el gancho se achica a título"),
  handle: z.string().default(marca.handle),
  escenas: z.array(zEscena).default([
    {
      desde: 0,
      elementos: [
        { tipo: "icono", figura: "casa", f: 70, x: 300, y: 400, tam: 280, color: "tinta", rotulo: "tu idea" },
        { tipo: "icono", figura: "plano", f: 100, x: 720, y: 360, tam: 260, color: "acento" },
        { tipo: "flecha", f: 130, de: { x: 460, y: 420 }, a: { x: 600, y: 380 }, curvatura: 0.15, color: "tinta" },
      ],
    },
  ]),
  camaras: z
    .array(zCamara)
    .default([])
    .describe("línea de tiempo de cámara (circulo, dividida, completa, lateral); vacía = la cara en círculo fijo como siempre"),
  encuadres: zEncuadres,
  /** Los cues de sonido de los trazos (lib/cues) quedan apagados por defecto: el audio lo pone otro paso. */
  sonidos: z.boolean().default(false),
});
export type PropsPizarra = z.infer<typeof zPropsPizarra>;

// ── Cajas: dónde queda cada elemento, para que flechas, círculos y tachados lo señalen ───────────
type Caja = { x: number; y: number; ancho: number; alto: number }; // x, y = centro

const cajaDe = (e: Elemento): Caja | null => {
  switch (e.tipo) {
    case "texto": {
      const lineas = e.texto.split("\n");
      const ancho = Math.max(...lineas.map((l) => anchoMano(l, e.tam)));
      const alto = lineas.length * e.tam * 1.1;
      return { x: e.alinear === "centro" ? e.x : e.x + ancho / 2, y: e.y + alto / 2, ancho, alto };
    }
    case "nodo":
    case "nube":
      return { x: e.x, y: e.y, ancho: e.ancho, alto: e.alto };
    case "icono":
      return { x: e.x, y: e.y, ancho: e.tam, alto: e.tam };
    case "lista": {
      const ancho = Math.max(...e.items.map((i) => anchoMano(`– ${i.texto}`, e.tam)));
      const alto = e.items.length * e.tam * 1.25;
      return { x: e.x + ancho / 2, y: e.y + alto / 2, ancho, alto };
    }
    case "dato": {
      const ancho = anchoMano(`${e.prefijo}${cifra(e.valor, e.decimales)}${e.unidad}`, e.tam);
      return { x: e.x + ancho / 2, y: e.y + e.tam / 2, ancho, alto: e.tam };
    }
    default:
      return null;
  }
};

const punto = (r: z.infer<typeof zRef>, cajas: Map<string, Caja>): { p: Punto; caja?: Caja } => {
  if (typeof r !== "string") return { p: r };
  const c = cajas.get(r);
  return c ? { p: { x: c.x, y: c.y }, caja: c } : { p: { x: 540, y: 440 } };
};

/** Caja de un gesto que señala: la del objetivo, o la que dan sus x, y, ancho, alto. */
const cajaObjetivo = (
  e: { objetivo?: string; x?: number; y?: number; ancho?: number; alto?: number },
  cajas: Map<string, Caja>,
): Caja => (e.objetivo && cajas.get(e.objetivo)) || { x: e.x ?? 540, y: e.y ?? 440, ancho: e.ancho ?? 200, alto: e.alto ?? 60 };

// ── Letra a mano ─────────────────────────────────────────────────────────────────────────────────
const limpia = (s: string) => s.toLowerCase().replace(/[.,;:!?¡¿«»"()]/g, "");

/**
 * Texto que se escribe de izquierda a derecha, a doses como el marcador, renglón por renglón. Las palabras de
 * `resaltar` reciben después una pasada de resaltador de acento detrás (la letra sigue en tinta).
 */
const Escrito: React.FC<{
  lineas: string[];
  x: number;
  y: number;
  px: number;
  inicio: number;
  color: string;
  resaltar?: string[];
  alinear?: "izq" | "centro";
  /** Cuadros entre el arranque de un renglón y el del siguiente; sin valor, cada renglón espera al anterior. */
  escalon?: number;
}> = ({ lineas, x, y, px, inicio, color, resaltar = [], alinear = "izq", escalon }) => {
  const frame = useCurrentFrame();
  const todo = resaltar.includes("*");
  const marcar = new Set(resaltar.map(limpia));
  let t = inicio;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: alinear === "centro" ? "translateX(-50%)" : undefined }}>
      {lineas.map((linea, i) => {
        const dur = Math.min(22, Math.max(7, Math.round(linea.length * 1.1)));
        const t0 = escalon === undefined ? t : inicio + i * escalon;
        t += dur;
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
              color,
              whiteSpace: "pre",
              textAlign: alinear === "centro" ? "center" : "left",
              clipPath: `inset(-30% ${((1 - p) * 112 - 8).toFixed(1)}% -30% -6%)`,
            }}
          >
            {linea.split(" ").map((palabra, j) => {
              const con = todo || marcar.has(limpia(palabra));
              return (
                <span key={j} style={{ position: "relative", display: "inline-block" }}>
                  {con ? (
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
                  {j < linea.split(" ").length - 1 ? " " : ""}
                </span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};


// ── Elementos ────────────────────────────────────────────────────────────────────────────────────
const GROSOR = 6;

/** Trazos en orden, cada uno cuando termina el anterior. Devuelve el cuadro en que termina el último. */
const encadenar = (paths: { d: string; cerrada: boolean }[], inicio: number) => {
  let t = inicio;
  return {
    pasos: paths.map((p) => {
      const t0 = t;
      const dur = durTrazo(p.d);
      t += dur - 2;
      return { ...p, t0, dur };
    }),
    fin: t,
  };
};

const Figura: React.FC<{ e: Extract<Elemento, { tipo: "icono" }>; semilla: string }> = ({ e, semilla }) => {
  const { pasos, fin } = encadenar(figuraEnPaths(e.figura, e.x, e.y, e.tam), e.f);
  return (
    <>
      {pasos.map((p, i) => (
        <Trazo key={i} d={p.d} inicio={p.t0} dur={p.dur} semilla={`${semilla}-${i}`} anclar={!p.cerrada} grosor={GROSOR} color={tono(e.color)} />
      ))}
      {e.rotulo ? (
        <Escrito lineas={[e.rotulo]} x={e.x} y={e.y + e.tam * 0.52} px={50} inicio={fin} color={tono(e.color)} alinear="centro" />
      ) : null}
    </>
  );
};

const Nube: React.FC<{ e: Extract<Elemento, { tipo: "nube" }>; cajas: Map<string, Caja>; semilla: string }> = ({ e, cajas, semilla }) => {
  const d = dNube(e.x, e.y, e.ancho, e.alto);
  const dur = 16;
  const burbujas: { c: Punto; r: number }[] = [];
  if (e.cola) {
    const { p, caja } = punto(e.cola, cajas);
    const destino = caja ? { x: caja.x, y: caja.y - caja.alto / 2 - 18 } : p;
    const salida = bordeHacia({ x: e.x, y: e.y }, e.ancho, e.alto, destino, 6);
    [0.3, 0.58, 0.82].forEach((k, i) => burbujas.push({ c: { x: mix(k, salida.x, destino.x), y: mix(k, salida.y, destino.y) }, r: [15, 10, 6][i] }));
  }
  return (
    <>
      <Trazo d={d} inicio={e.f} dur={dur} semilla={semilla} anclar={false} grosor={GROSOR - 1} color={tono(e.color)} curva="move" />
      {burbujas.map((b, i) => {
        const db = `M ${b.c.x + b.r} ${b.c.y} A ${b.r} ${b.r} 0 1 1 ${b.c.x - b.r} ${b.c.y} A ${b.r} ${b.r} 0 1 1 ${b.c.x + b.r} ${b.c.y}`;
        return <Trazo key={i} d={db} inicio={e.f + dur - 2 + i * 3} dur={5} semilla={`${semilla}-b${i}`} anclar={false} grosor={GROSOR - 2} color={tono(e.color)} />;
      })}
    </>
  );
};

const Dato: React.FC<{ e: Extract<Elemento, { tipo: "dato" }> }> = ({ e }) => {
  const frame = useCurrentFrame();
  const p = arrive(frame, e.f, 8, "arriveGentle");
  const cuenta = arrive(frame, e.f, 26, "arriveSoft");
  if (p <= 0) return null;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: e.x,
          top: e.y,
          fontFamily: MANO.fuente,
          fontWeight: 700,
          fontSize: e.tam,
          lineHeight: 1,
          color: tono(e.color),
          whiteSpace: "nowrap",
          fontVariantNumeric: "tabular-nums",
          opacity: p,
          transform: `translateY(${(1 - p) * 14}px)`,
        }}
      >
        {e.prefijo}
        {cifra(mix(cuenta, e.desde, e.valor), e.decimales)}
        {e.unidad ? <span style={{ fontSize: "0.45em", marginLeft: "0.12em" }}>{e.unidad}</span> : null}
      </div>
      {e.rotulo ? <Escrito lineas={[e.rotulo]} x={e.x} y={e.y + e.tam * 1.02} px={48} inicio={e.f + 18} color={tono(e.color)} /> : null}
    </>
  );
};

const Lista: React.FC<{ e: Extract<Elemento, { tipo: "lista" }>; semilla: string }> = ({ e, semilla }) => (
  <>
    {e.items.map((it, i) => {
      const y = e.y + i * e.tam * 1.25;
      const raya = `M ${e.x} ${y + e.tam * 0.62} L ${e.x + e.tam * 0.42} ${y + e.tam * 0.6}`;
      return (
        <div key={i}>
          <Trazo d={raya} inicio={it.f} dur={5} semilla={`${semilla}-${i}`} grosor={GROSOR} color={tono(e.color)} />
          <Escrito lineas={[it.texto]} x={e.x + e.tam * 0.62} y={y} px={e.tam} inicio={it.f + 3} color={tono(e.color)} />
        </div>
      );
    })}
  </>
);

const ElementoPizarra: React.FC<{ e: Elemento; cajas: Map<string, Caja>; semilla: string }> = ({ e, cajas, semilla }) => {
  const color = tono(e.color);
  switch (e.tipo) {
    case "texto":
      return <Escrito lineas={e.texto.split("\n")} x={e.x} y={e.y} px={e.tam} inicio={e.f} color={color} resaltar={e.resaltar} alinear={e.alinear} />;
    case "nodo": {
      const r = 14;
      const x0 = e.x - e.ancho / 2;
      const y0 = e.y - e.alto / 2;
      const x1 = x0 + e.ancho;
      const y1 = y0 + e.alto;
      const d = `M ${x0 + r} ${y0} L ${x1 - r} ${y0} Q ${x1} ${y0} ${x1} ${y0 + r} L ${x1} ${y1 - r} Q ${x1} ${y1} ${x1 - r} ${y1} L ${x0 + r} ${y1} Q ${x0} ${y1} ${x0} ${y1 - r} L ${x0} ${y0 + r} Q ${x0} ${y0} ${x0 + r} ${y0} L ${x0 + r + 10} ${y0}`;
      const dur = durTrazo(d);
      return (
        <>
          <Trazo d={d} inicio={e.f} dur={dur} semilla={semilla} anclar={false} grosor={GROSOR} color={color} />
          <div style={{ position: "absolute", left: e.x, top: e.y - e.tam * 0.55 }}>
            <Escrito lineas={[e.texto]} x={0} y={0} px={e.tam} inicio={e.f + dur - 3} color={color} alinear="centro" />
          </div>
        </>
      );
    }
    case "icono":
      return <Figura e={e} semilla={semilla} />;
    case "nube":
      return <Nube e={e} cajas={cajas} semilla={semilla} />;
    case "flecha":
    case "conector": {
      const de = punto(e.de, cajas);
      const a = punto(e.a, cajas);
      const pDe = de.caja ? bordeHacia(de.p, de.caja.ancho, de.caja.alto, a.p, 14) : de.p;
      const pA = a.caja ? bordeHacia(a.p, a.caja.ancho, a.caja.alto, de.p, 20) : a.p;
      return <Flecha de={pDe} a={pA} curvatura={e.curvatura} inicio={e.f} semilla={semilla} grosor={GROSOR} color={color} cabeza={28} />;
    }
    case "tachado": {
      const c = cajaObjetivo(e, cajas);
      if (e.forma === "x") {
        const m = 10;
        const d1 = `M ${c.x - c.ancho / 2 - m} ${c.y - c.alto / 2 - m} L ${c.x + c.ancho / 2 + m} ${c.y + c.alto / 2 + m}`;
        const d2 = `M ${c.x + c.ancho / 2 + m} ${c.y - c.alto / 2 - m} L ${c.x - c.ancho / 2 - m} ${c.y + c.alto / 2 + m}`;
        return (
          <>
            <Trazo d={d1} inicio={e.f} semilla={`${semilla}-1`} grosor={GROSOR + 3} color={color} curva="snap" />
            <Trazo d={d2} inicio={e.f + durTrazo(d1) - 1} semilla={`${semilla}-2`} grosor={GROSOR + 3} color={color} curva="snap" />
          </>
        );
      }
      return <Tachado de={{ x: c.x - c.ancho / 2, y: c.y + c.alto * 0.06 }} ancho={c.ancho} inicio={e.f} semilla={semilla} grosor={GROSOR + 1} color={color} />;
    }
    case "circulo": {
      const c = cajaObjetivo({ objetivo: e.objetivo, x: e.x, y: e.y, ancho: (e.rx ?? 100) * 2, alto: (e.ry ?? e.rx ?? 80) * 2 }, cajas);
      const rx = e.objetivo ? c.ancho / 2 + e.margen : (e.rx ?? 100);
      const ry = e.objetivo ? c.alto / 2 + e.margen : (e.ry ?? rx * 0.8);
      return <Circulo en={{ x: c.x, y: c.y }} rx={rx} ry={ry} inicio={e.f} semilla={semilla} grosor={GROSOR} color={color} />;
    }
    case "subrayado": {
      const c = cajaObjetivo(e, cajas);
      const y = e.objetivo ? c.y + c.alto / 2 + 4 : c.y;
      return <Subrayado de={{ x: c.x - c.ancho / 2, y }} ancho={c.ancho} doble={e.doble} inicio={e.f} semilla={semilla} grosor={GROSOR} color={color} />;
    }
    case "lista":
      return <Lista e={e} semilla={semilla} />;
    case "dato":
      return <Dato e={e} />;
  }
};

/** Una página de la pizarra. Al llegar `fin`, un borrador la barre de izquierda a derecha en BORRA_F cuadros. Exportada para Plantilla-Portada. */
export const Pagina: React.FC<{ escena: z.infer<typeof zEscena>; fin: number; indice: number }> = ({ escena, fin, indice }) => {
  const frame = useCurrentFrame();
  if (frame < escena.desde || frame >= fin + BORRA_F) return null;
  const cajas = new Map<string, Caja>();
  for (const e of escena.elementos) {
    const c = cajaDe(e);
    if (e.id && c) cajas.set(e.id, c);
  }
  const b = tween(frame, fin, BORRA_F, "move");
  return (
    <>
      <div style={{ position: "absolute", inset: 0, clipPath: b > 0 ? `inset(0 0 0 ${(b * 100).toFixed(2)}%)` : undefined }}>
        {escena.elementos.map((e, i) => (
          <ElementoPizarra key={i} e={e} cajas={cajas} semilla={`e${indice}-${i}`} />
        ))}
      </div>
      {/* El borrador: una pasada gris muy tenue que deja el papel apenas sucio y se apaga. */}
      {b > 0 && b < 1 ? (
        <div
          style={{
            position: "absolute",
            top: -20,
            bottom: -20,
            left: `${(b * 100).toFixed(2)}%`,
            width: 150,
            transform: "translateX(-100%) skewX(-8deg)",
            background: TINTA,
            opacity: 0.05 * (1 - b * 0.6),
            borderRadius: 30,
          }}
        />
      ) : null}
    </>
  );
};

// ── Capas fijas ──────────────────────────────────────────────────────────────────────────────────
const Papel: React.FC = () => (
  <AbsoluteFill style={{ background: PAPEL }}>
    <Img src={staticFile("texturas/papel-blanco.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.55 }} />
  </AbsoluteFill>
);

/** Gancho escrito grande al inicio; en `gancho_f` se achica a título y queda arriba toda la pieza. */
const Gancho: React.FC<{ lineas: string[]; resaltar: string[]; en: number }> = ({ lineas, resaltar, en }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  const largo = Math.max(...lineas.map((l) => l.length));
  const px = Math.min(118, Math.floor(920 / (largo * 0.4)));
  const k = tween(frame, en, ACHICA_F, "move");
  const s = mix(k, 1, ESCALA_TITULO);
  return (
    <div style={{ position: "absolute", left: 72 * u, top: mix(k, TITULO_Y + 24, TITULO_Y) * u, transformOrigin: "0 0", transform: `scale(${s * u})` }}>
      <Escrito lineas={lineas} x={0} y={0} px={px} inicio={0} color={TINTA} resaltar={resaltar} escalon={8} />
    </div>
  );
};

/** Banda de papel detrás de la cabecera cuando la cámara llena el cuadro: sigue el tamaño del gancho. */
const BandaCabecera: React.FC<{ lineas: string[]; en: number; papel: number }> = ({ lineas, en, papel }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  if (papel <= 0.01) return null;
  const largo = Math.max(...lineas.map((l) => l.length));
  const px = Math.min(118, Math.floor(920 / (largo * 0.4)));
  const k = tween(frame, en, ACHICA_F, "move");
  const s = mix(k, 1, ESCALA_TITULO);
  const abajo = mix(k, TITULO_Y + 24, TITULO_Y) + lineas.length * px * 1.1 * s + 26;
  const arriba = PROGRESO_Y - 30;
  return (
    <div
      style={{
        position: "absolute",
        left: 40 * u,
        right: 40 * u,
        top: arriba * u,
        height: (abajo - arriba) * u,
        background: PAPEL,
        borderRadius: 18 * u,
        opacity: papel,
        boxShadow: `0 ${10 * u}px ${30 * u}px rgba(28, 31, 24, 0.22)`,
      }}
    />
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

/** La cara de la clase en un círculo con borde de tinta. Fuera de `tramos` se congela el último cuadro bueno. */
const Cara: React.FC<{ props: PropsPizarra }> = ({ props }) => {
  const frame = useCurrentFrame();
  const { u, ancho } = useEscala();
  const { video, cara, cara_tramos: tramos, cara_lugar, cara_fuente: fuente } = props;
  if (!video) return null;
  const dentro = tramos.length === 0 || tramos.some(([a, b]) => frame >= a && frame < b);
  const previo = [...tramos].reverse().find(([, b]) => b <= frame);
  const congelar = dentro ? null : previo ? previo[1] - 1 : (tramos[0]?.[0] ?? 0);
  const s = (CARA_D / Math.min(cara.w, cara.h)) * props.cara_zoom;
  const cx = cara.x + cara.w / 2;
  const cy = cara.y + cara.h / 2;
  const v = <OffthreadVideo src={resolverMedia(video)} muted style={{ width: fuente.w, height: fuente.h }} />;
  const entra = arrive(frame, 4, 14, "arriveSoft");
  const top = cara_lugar === "abajo" ? PIZ_Y + PIZ_H - CARA_D - 8 : TITULO_Y + 4;
  return (
    <div
      style={{
        position: "absolute",
        left: ancho - (CARA_D + 56) * u,
        top: top * u,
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
        {congelar !== null ? <Freeze frame={congelar}>{v}</Freeze> : v}
      </div>
    </div>
  );
};

type Palabra = z.infer<typeof zPalabra>;

/** Páginas de hasta 5 palabras cortadas en pausas y signos (mismo criterio que ClipClase). */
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

/** Subtítulos sobrios: tinta sobre papel; la palabra que suena lleva el resaltador de acento detrás. */
const Subtitulos: React.FC<{ palabras: Palabra[]; d?: Disposicion }> = ({ palabras, d }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  if (!palabras.length) return null;
  const paginas = paginar(palabras);
  const pagina = paginas.find((p) => frame < p[p.length - 1].end + 2) ?? paginas[paginas.length - 1];
  const px = 58;
  // Con línea de cámara: los subtítulos se apoyan arriba o abajo de su y, y sobre video llevan papel detrás.
  const papel = d && d.sPapel > 0.01 ? d.sPapel : 0;
  const disp = d
    ? {
        transform: d.sAncla > 0.001 ? `translateY(${(-d.sAncla * 100).toFixed(2)}%)` : undefined,
        background: papel ? `rgba(246, 244, 236, ${(papel * 0.94).toFixed(3)})` : undefined,
        boxShadow: papel ? `0 0 0 ${22 * u}px rgba(246, 244, 236, ${(papel * 0.94).toFixed(3)})` : undefined,
        borderRadius: papel ? 4 * u : undefined,
      }
    : {};
  return (
    <div
      style={{
        position: "absolute",
        left: 72 * u,
        right: 72 * u,
        top: (d ? d.sy : SUBS_Y) * u,
        ...disp,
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

/** Cierre de marca sobre la pizarra: el nombre de la marca, con la última palabra resaltada, y el handle. */
const Cierre: React.FC<{ handle: string }> = ({ handle }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  const nombre = arrive(frame, 2, 16, "arriveSoft");
  const ia = arrive(frame, 6, 14, "arriveSoft");
  const resalte = tween(frame, 14, 10, "move");
  const usuario = arrive(frame, 12, 12);
  return (
    <AbsoluteFill style={{ justifyContent: "center", padding: `0 ${72 * u}px` }}>
      <LogoMarca sobreClaro alto={120 * u} margen={40 * u} />
      <div style={{ fontFamily: marca.fuenteTitulo, fontWeight: 700, fontSize: tamNombre(132) * u, letterSpacing: "-0.025em", lineHeight: 1, whiteSpace: "nowrap", color: TINTA }}>
        <span style={{ display: "inline-block", opacity: Math.min(1, nombre * 1.6), transform: `translateY(${(1 - nombre) * 40 * u}px)` }}>{NOMBRE.inicio}</span>{NOMBRE.inicio ? " " : ""}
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
          <span style={{ position: "relative" }}>{NOMBRE.final}</span>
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

export const Pizarra: React.FC<PropsPizarra> = (crudas) => {
  // Remotion mezcla las props de entrada con las por defecto solo en el primer nivel: se vuelven a pasar por el
  // esquema para que los valores por defecto de cada elemento (tam, margen, color…) también se apliquen.
  const props = useMemo(() => {
    const r = zPropsPizarra.safeParse(crudas);
    if (!r.success) throw new Error(`Props de Pizarra: ${JSON.stringify(r.error.issues.slice(0, 3))}`);
    return r.data;
  }, [crudas]);
  const { voz_f, escenas, palabras, gancho, resaltar, gancho_f, handle } = props;
  const { u } = useEscala();
  const orden = [...escenas].sort((a, b) => a.desde - b.desde);
  if (props.camaras.length > 0) return <PizarraConCamaras props={props} />;
  return (
    <AbsoluteFill style={{ background: PAPEL }}>
      <Papel />
      {/* La última página se borra con el mismo barrido justo cuando termina la voz, antes del cierre. */}
      <div style={{ position: "absolute", left: 0, top: PIZ_Y * u, width: 1080, height: PIZ_H, transformOrigin: "0 0", transform: `scale(${u})` }}>
        <Anotaciones piel="marcador" color={TINTA} fondo={PAPEL} mudo={!props.sonidos}>
          {orden.map((e, i) => (
            <Pagina key={i} escena={e} indice={i} fin={orden[i + 1]?.desde ?? voz_f} />
          ))}
        </Anotaciones>
      </div>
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

/**
 * La misma pieza con línea de tiempo de cámara: la cámara va debajo de la pizarra (que en pantalla completa es una
 * tarjeta de papel), los subtítulos y la cabecera encima.
 */
const PizarraConCamaras: React.FC<{ props: PropsPizarra }> = ({ props }) => {
  const frame = useCurrentFrame();
  const { u, alto } = useEscala();
  const { voz_f, escenas, palabras, gancho, resaltar, gancho_f, handle } = props;
  const orden = [...escenas].sort((a, b) => a.desde - b.desde);
  const geo: Geo = { alto: alto / u, pizY: PIZ_Y, pizH: PIZ_H, tituloY: TITULO_Y, subsY: SUBS_Y, caraD: CARA_D };
  const d = disposicion(frame, props.camaras, props.encuadres, props.cara, props.cara_zoom, geo);
  const primera = [...props.camaras].sort((a, b) => a.f - b.f)[0];
  return (
    <AbsoluteFill style={{ background: PAPEL }}>
      <Papel />
      <Salida en={voz_f - 4}>
        <VentanaCamara
          d={d}
          video={props.video}
          fuente={props.cara_fuente}
          tramos={props.cara_tramos}
          entrada={primera.modo === "circulo"}
          tinta={TINTA}
          papel={PAPEL}
        />
      </Salida>
      <div
        style={{
          position: "absolute",
          left: d.px * u,
          top: d.py * u,
          width: 1080,
          height: PIZ_H,
          transformOrigin: "0 0",
          transform: `scale(${u * d.ps}) rotate(${d.prot.toFixed(3)}deg)`,
          opacity: d.pop,
        }}
      >
        {d.tarjeta > 0.01 ? (
          <div
            style={{
              position: "absolute",
              inset: -28,
              background: PAPEL,
              borderRadius: 40,
              border: `6px solid ${TINTA}`,
              opacity: d.tarjeta,
              boxShadow: "0 18px 50px rgba(28, 31, 24, 0.3)",
            }}
          />
        ) : null}
        <Anotaciones piel="marcador" color={TINTA} fondo={PAPEL} mudo={!props.sonidos}>
          {orden.map((e, i) => (
            <Pagina key={i} escena={e} indice={i} fin={orden[i + 1]?.desde ?? voz_f} />
          ))}
        </Anotaciones>
      </div>
      <Salida en={voz_f - 14}>
        <Subtitulos palabras={palabras} d={d} />
      </Salida>
      <Salida en={voz_f - 4}>
        <AbsoluteFill style={{ opacity: d.cab }}>
          <BandaCabecera lineas={gancho} en={gancho_f} papel={d.cabPapel} />
          <Gancho lineas={gancho} resaltar={resaltar} en={gancho_f} />
          <Progreso total={voz_f} />
        </AbsoluteFill>
      </Salida>
      <Sequence from={voz_f + 6}>
        <Cierre handle={handle} />
      </Sequence>
    </AbsoluteFill>
  );
};

export const pizarra = definir({
  id: "Plantilla-Pizarra",
  fuente: "clases en vivo del estudio: clase en vivo explicada en pizarra blanca con marcador; kit de anotación (kb/17)",
  resumen:
    "Clip vertical de una clase: pizarra blanca donde se dibuja a mano lo que se dice, sincronizado a la palabra, con la cara en un círculo, subtítulos en tinta y cierre de marca.",
  cuando:
    "Recortes de 20 a 90 s de una clase o charla donde la pantalla compartida no aporta y conviene explicar con diagramas, metáforas dibujadas, tachados y cifras.",
  schema: zPropsPizarra,
  componente: Pizarra,
  defaultProps: zPropsPizarra.parse({}),
  duracion: (p: PropsPizarra) => p.voz_f + 6 + CIERRE_F,
  formatos: ["vertical"],
});
