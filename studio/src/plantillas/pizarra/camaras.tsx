import { Freeze, OffthreadVideo, useCurrentFrame } from "remotion";
import { z } from "zod";
import { useEscala } from "../../lib/escala";
import { arrive, mix, tween } from "../../lib/motion";
import { resolverMedia } from "../base";

/**
 * Línea de tiempo de cámara de la Pizarra. Cada cambio cae en un golpe del discurso (`f` = cuadro de la palabra) y
 * pasa del modo anterior al nuevo en `dur` cuadros (≤ 12, curva `move`): la ventana de la cámara, el recorte del
 * video, la pizarra, los subtítulos y la cabecera se interpolan juntos, así que un círculo se abre en pantalla
 * partida o en pantalla completa sin corte.
 *
 * Modos:
 * - `circulo`: la cara en un círculo chico en una esquina (`lugar`); la pizarra a tamaño completo.
 * - `dividida`: pizarra arriba (58 %) y cámara abajo a sangre; la costura es la línea de tinta del borde. La
 *   pizarra se reescala para caber entre el título y los subtítulos, que bajan a apoyarse en la costura.
 * - `completa`: la cámara llena el cuadro con un punch-in suave (`zoom`). La pizarra queda como tarjeta de papel
 *   flotante arriba (`pizarra: "tarjeta"`, la cabecera se aparta) o desaparece (`"oculta"`, la cabecera va sobre
 *   una banda de papel). Los subtítulos llevan papel detrás.
 * - `lateral`: tira vertical de cámara pegada a un borde (`lado`) mientras la pizarra, más chica, sigue dibujando.
 */

const zEncuadre = z
  .object({ x: z.number().describe("centro en el video fuente"), y: z.number(), alto: z.number().describe("alto del video fuente que cabe en la ventana") })
  .describe("qué parte del video fuente se ve en ese modo");

export const zCamara = z.object({
  f: z.number().describe("cuadro del golpe del discurso en que empieza el cambio"),
  modo: z.enum(["circulo", "dividida", "completa", "lateral"]),
  lugar: z.enum(["abajo-der", "abajo-izq", "arriba-der", "arriba-izq"]).default("abajo-der").describe("solo circulo"),
  lado: z.enum(["der", "izq"]).default("der").describe("solo lateral"),
  zoom: z.number().default(1.08).describe("solo completa: punch-in sobre el encuadre (1 = sin acercar)"),
  pizarra: z.enum(["tarjeta", "oculta"]).default("tarjeta").describe("solo completa: la pizarra como tarjeta flotante o fuera"),
  dur: z.number().min(4).max(12).default(10).describe("cuadros de la transición desde el modo anterior"),
});
export type Camara = z.infer<typeof zCamara>;

export const zEncuadres = z
  .object({ circulo: zEncuadre.optional(), dividida: zEncuadre.optional(), completa: zEncuadre.optional(), lateral: zEncuadre.optional() })
  .default({})
  .describe("recorte del video por modo; sin valor sale de `cara`");

/** Todo lo que se interpola entre modos, en u (lienzo de 1080 de ancho). */
export type Disposicion = {
  /** Ventana de la cámara: esquina, tamaño y radio. */
  wx: number;
  wy: number;
  ww: number;
  wh: number;
  wr: number;
  /** Recorte del video: centro y alto visibles en px del video fuente; `z` es el punch-in. */
  fx: number;
  fy: number;
  fa: number;
  z: number;
  /** Pizarra: esquina, escala, giro, papel de tarjeta detrás y opacidad. */
  px: number;
  py: number;
  ps: number;
  prot: number;
  tarjeta: number;
  pop: number;
  /** Subtítulos: y, ancla (0 = y es el borde de arriba, 1 = el de abajo) y papel detrás. */
  sy: number;
  sAncla: number;
  sPapel: number;
  /** Cabecera (progreso + gancho/título): opacidad y banda de papel detrás. */
  cab: number;
  cabPapel: number;
};

export type Geo = {
  alto: number; // alto del lienzo en u
  pizY: number;
  pizH: number;
  tituloY: number;
  subsY: number;
  caraD: number;
};

type Encuadre = z.infer<typeof zEncuadre>;
type Cara = { x: number; y: number; w: number; h: number };

const COSTURA = 0.58;
const BORDE = 4;

export const encuadreDe = (modo: Camara["modo"], encuadres: z.infer<typeof zEncuadres>, cara: Cara, caraZoom: number): Encuadre => {
  const dado = encuadres[modo];
  if (dado) return dado;
  const x = cara.x + cara.w / 2;
  const y = cara.y + cara.h / 2;
  const base = Math.min(cara.w, cara.h);
  if (modo === "circulo") return { x, y, alto: base / caraZoom };
  return { x, y: y + base * 0.35, alto: base * (modo === "dividida" ? 2.2 : 3.6) };
};

/** Disposición fija de un modo (sin transición). */
const disposicionDe = (c: Camara, enc: Encuadre, g: Geo): Disposicion => {
  const fuente = { fx: enc.x, fy: enc.y, fa: enc.alto, z: 1 };
  const pizCompleta = { px: 0, py: g.pizY, ps: 1, prot: 0, tarjeta: 0, pop: 1 };
  const subsNormal = { sy: g.subsY, sAncla: 0, sPapel: 0 };
  const cabNormal = { cab: 1, cabPapel: 0 };
  switch (c.modo) {
    case "circulo": {
      const D = g.caraD;
      const der = c.lugar.endsWith("der");
      const arriba = c.lugar.startsWith("arriba");
      const wy = arriba ? (der ? g.tituloY + 4 : g.pizY + 8) : g.pizY + g.pizH - D - 8;
      return { wx: der ? 1080 - D - 56 : 56, wy, ww: D, wh: D, wr: D / 2, ...fuente, ...pizCompleta, ...subsNormal, ...cabNormal };
    }
    case "dividida": {
      const costura = Math.round(g.alto * COSTURA);
      // La pizarra cabe entre el título y dos renglones de subtítulos apoyados en la costura.
      const ps = (costura - 160 - g.pizY) / g.pizH;
      return {
        wx: -BORDE - 2,
        wy: costura,
        ww: 1080 + 2 * (BORDE + 2),
        wh: g.alto - costura + BORDE + 2,
        wr: 0,
        ...fuente,
        px: (1080 - 1080 * ps) / 2,
        py: g.pizY,
        ps,
        prot: 0,
        tarjeta: 0,
        pop: 1,
        sy: costura - 22,
        sAncla: 1,
        sPapel: 0,
        ...cabNormal,
      };
    }
    case "completa": {
      const tarjeta = c.pizarra === "tarjeta";
      return {
        wx: -BORDE - 2,
        wy: -BORDE - 2,
        ww: 1080 + 2 * (BORDE + 2),
        wh: g.alto + 2 * (BORDE + 2),
        wr: 0,
        ...fuente,
        z: c.zoom,
        px: 64,
        py: 176,
        ps: 0.56,
        prot: -1.5,
        tarjeta: tarjeta ? 1 : 0,
        pop: tarjeta ? 1 : 0,
        sy: g.subsY,
        sAncla: 0,
        sPapel: 1,
        cab: tarjeta ? 0 : 1,
        cabPapel: 1,
      };
    }
    case "lateral": {
      const tira = 340;
      const ps = 0.66;
      const der = c.lado === "der";
      return {
        wx: der ? 1080 - tira : -40,
        wy: g.pizY - 16,
        ww: tira + 40,
        wh: g.subsY - g.pizY - 10,
        wr: 36,
        ...fuente,
        px: der ? 16 : 1080 - 16 - 1080 * ps,
        py: g.pizY + 50,
        ps,
        prot: 0,
        tarjeta: 0,
        pop: 1,
        ...subsNormal,
        ...cabNormal,
      };
    }
  }
};

/**
 * Lo que cubre o descubre texto no se mezcla parejo: la cabecera y el papel de los subtítulos se van en el primer
 * tercio de la transición y vuelven en el último, para que nunca queden a medias encima de la tarjeta o del video
 * (texto gris sobre color).
 */
const TEMPRANO = 0.35;
const pronto = (k: number, sube: boolean) => (sube ? Math.max(0, (k - (1 - TEMPRANO)) / TEMPRANO) : Math.min(1, k / TEMPRANO));
const papelPronto = (k: number, sube: boolean) => (sube ? Math.min(1, k / TEMPRANO) : Math.max(0, (k - (1 - TEMPRANO)) / TEMPRANO));

const mezclar = (k: number, a: Disposicion, b: Disposicion): Disposicion => {
  const r = {} as Disposicion;
  for (const key of Object.keys(a) as (keyof Disposicion)[]) r[key] = mix(k, a[key], b[key]);
  r.cab = mix(pronto(k, b.cab > a.cab), a.cab, b.cab);
  r.cabPapel = mix(papelPronto(k, b.cabPapel > a.cabPapel), a.cabPapel, b.cabPapel);
  // A mitad de camino la ventana puede pasar por detrás de los subtítulos: el papel los acompaña en el cruce (sobre
  // el papel de fondo no se ve; solo tapa video).
  r.sPapel = Math.max(mix(papelPronto(k, b.sPapel > a.sPapel), a.sPapel, b.sPapel), Math.sin(Math.PI * k));
  r.pop = mix(pronto(k, b.pop > a.pop), a.pop, b.pop);
  return r;
};

/** Disposición en `frame`: la del modo vigente, mezclada con la del anterior mientras dura la transición. */
export const disposicion = (
  frame: number,
  camaras: Camara[],
  encuadres: z.infer<typeof zEncuadres>,
  cara: Cara,
  caraZoom: number,
  g: Geo,
): Disposicion => {
  const orden = [...camaras].sort((a, b) => a.f - b.f);
  let i = 0;
  orden.forEach((c, j) => {
    if (c.f <= frame) i = j;
  });
  const de = (c: Camara) => {
    const d = disposicionDe(c, encuadreDe(c.modo, encuadres, cara, caraZoom), g);
    // Punch-in: en pantalla completa el acercamiento llega después del cambio de ventana, despacio.
    if (c.modo === "completa") d.z = mix(tween(frame, c.f + 2, 24, "arriveSoft"), 1, c.zoom);
    return d;
  };
  const actual = de(orden[i]);
  if (i === 0) return actual;
  const k = tween(frame, orden[i].f, orden[i].dur, "move");
  return k >= 1 ? actual : mezclar(k, de(orden[i - 1]), actual);
};

/** La ventana de la cámara con el borde de tinta. Fuera de `tramos` se congela el último cuadro bueno. */
export const VentanaCamara: React.FC<{
  d: Disposicion;
  video: string;
  fuente: { w: number; h: number };
  tramos: [number, number][];
  entrada: boolean;
  tinta: string;
  papel: string;
}> = ({ d, video, fuente, tramos, entrada, tinta, papel }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  if (!video) return null;
  const dentro = tramos.length === 0 || tramos.some(([a, b]) => frame >= a && frame < b);
  const previo = [...tramos].reverse().find(([, b]) => b <= frame);
  const congelar = dentro ? null : previo ? previo[1] - 1 : (tramos[0]?.[0] ?? 0);
  // Escala del video: el alto visible del encuadre llena el alto de la ventana; el punch-in multiplica.
  const s = (d.wh / d.fa) * d.z;
  const v = <OffthreadVideo src={resolverMedia(video)} muted style={{ width: fuente.w, height: fuente.h }} />;
  const entra = entrada ? arrive(frame, 4, 14, "arriveSoft") : 1;
  return (
    <div
      style={{
        position: "absolute",
        left: d.wx * u,
        top: d.wy * u,
        width: d.ww * u,
        height: d.wh * u,
        borderRadius: d.wr * u,
        overflow: "hidden",
        border: `${BORDE * u}px solid ${tinta}`,
        boxSizing: "border-box",
        background: papel,
        opacity: Math.min(1, entra * 1.5),
        transform: entrada ? `scale(${0.95 + 0.05 * entra})` : undefined,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: -BORDE * u,
          top: -BORDE * u,
          transformOrigin: "0 0",
          transform: `scale(${u}) translate(${d.ww / 2 - d.fx * s}px, ${d.wh / 2 - d.fy * s}px) scale(${s})`,
        }}
      >
        {congelar !== null ? <Freeze frame={congelar}>{v}</Freeze> : v}
      </div>
    </div>
  );
};
