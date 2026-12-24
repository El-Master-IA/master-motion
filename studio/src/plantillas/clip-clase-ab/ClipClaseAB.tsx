import { AbsoluteFill, Freeze, interpolate, OffthreadVideo, Sequence, useCurrentFrame } from "remotion";
import { KaraokeCaption, type TimedWord } from "../../components/presets/KaraokeCaption";
import { Look } from "../../components/presets/Look";
import { MaskTitle } from "../../components/presets/MaskTitle";
import { useEscala } from "../../lib/escala";
import { arrive, leave, readingHold, tween } from "../../lib/motion";
import { LogoMarca, NOMBRE, tamNombre } from "../../marca/Firma";
import { marca } from "../../marca/marca";
import { definir, resolverMedia } from "../base";
import { type PropsClipClase, zPropsClipClase } from "../clip-clase/ClipClase";

/**
 * Variantes A/B de Plantilla-ClipClase. Mismos props que el control
 * (out/props-cdc/<nn>.json); solo cambia el motion:
 *  B · Inmersivo: la pantalla ocupa casi todo el cuadro, cara en placa y subtítulos grandes en placa.
 *  C · Kinético: panel con punch-in en las cifras y reencuadre cada 2,8–3,9 s, palabra activa gigante.
 *  D · Editorial: pantalla en tarjeta, cara en placa con los subtítulos al lado, rótulo de serie.
 * La cámara de la clase solo existe como PiP de ~490×270 px: ninguna variante la escala más de ~2,2×.
 */

const FUENTE_W = 1920;
const FUENTE_H = 1080;
const PIP_EXT = { x: 1350, y: 700, w: 550, h: 360 };
// Interior del PiP sin el borde de acento ni el rótulo.
const CARA = { x: 1384, y: 772, w: 490, h: 270 };
// Zona útil de la fuente: sin el borde superior de la ventana ni la barra de tareas de Windows.
const Y_MIN = 4;
// En pantalla también se deja fuera la cabecera de la app (en el 14, el número del chat).
const Y_MIN_PANTALLA = 100;
const Y_MAX = 1036;
const CIERRE_F = 69;
// Viajes largos (vuelta 2 del crítico: frenazos V-01 con 22 f).
const MOVER_F = 32;

type Toma = PropsClipClase["tomas"][number];
type Caja = { x: number; y: number; w: number; h: number };
const mezcla = (a: number, b: number, p: number) => a + (b - a) * p;
const dentro = (frame: number, tramos: [number, number][]) => tramos.some(([a, b]) => frame >= a && frame < b);
const normal = (t: string) => t.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

/** Recorte vigente: viaja a cada toma con `move` y, quieto, empuja 4,5 % con `glide` (AI-08). */
const estadoToma = (frame: number, tomas: Toma[], i: number): { x: number; y: number; w: number } => {
  const t = tomas[i];
  const fin = tomas[i + 1]?.f ?? t.f + 900;
  const empuje = 1 - 0.045 * tween(frame, t.f + MOVER_F, Math.max(30, fin - t.f - MOVER_F), "glide");
  if (i === 0) return { x: t.x, y: t.y, w: t.w * empuje };
  // El viaje sale de donde quedó el empuje de la toma anterior: sin el salto del 4,5 % en el primer cuadro.
  const de = estadoToma(t.f, tomas, i - 1);
  const p = tween(frame, t.f, MOVER_F, "move");
  return { x: mezcla(de.x, t.x, p), y: mezcla(de.y, t.y, p), w: mezcla(de.w, t.w, p) * empuje };
};
const recorte = (frame: number, tomas: Toma[]) => {
  let i = 0;
  while (i + 1 < tomas.length && tomas[i + 1].f <= frame) i++;
  return { ...estadoToma(frame, tomas, i), tapa: tomas[i].tapa };
};
/** Borde izquierdo que ya muestran las tomas del control: el recorte nunca va más a la izquierda (lista de chats). */
const xMinTomas = (tomas: Toma[]) => Math.max(0, Math.min(...tomas.map((t) => t.x - t.w / 2)));

/** En modo presentador la toma es la cara, con punch-in alterno 100 % / 90 % en cada toma original. */
const tomasCara = (tomas: Toma[]): Toma[] =>
  tomas.map((t, i) => ({ f: t.f, x: CARA.x + CARA.w / 2, y: CARA.y + CARA.h / 2, w: CARA.w * (i % 2 ? 0.84 : 0.92) }));

/** Caja para la cara en modo presentador: misma proporción que el PiP, así nunca asoma el borde, el rótulo ni la diapositiva. */
const cajaCara = (c: Caja, y?: number): Caja => {
  const h = (c.w * CARA.h) / CARA.w;
  return { x: c.x, w: c.w, h, y: y ?? c.y + (c.h - h) / 2 };
};

/**
 * La fuente reencuadrada dentro de una caja. El ancho de la ventana nunca pasa del que pide la toma (así el
 * recorte no se abre hacia la lista de chats) y se achica si hace falta para que la caja no muestre bandas.
 */
const Plano: React.FC<{
  p: PropsClipClase;
  caja: Caja;
  tomas: Toma[];
  radio?: number;
  zoom?: number;
  conTapa: boolean;
  congelable: boolean;
  filtro?: string;
  opacidad?: number;
  dy?: number;
  bordesSuaves?: boolean;
}> = ({ p, caja, tomas, radio = 0, zoom = 1, conTapa, congelable, filtro, opacidad = 1, dy = 0, bordesSuaves = false }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  const r = recorte(frame, tomas);
  const aspecto = caja.w / caja.h;
  // conTapa = modo pantalla: sin cabecera de la app y sin pasar del borde izquierdo de las tomas originales.
  const yMin = conTapa ? Y_MIN_PANTALLA : Y_MIN;
  const xMin = conTapa ? xMinTomas(tomas) : 0;
  const w = Math.min(r.w * zoom, (Y_MAX - yMin) * aspecto, FUENTE_W - xMin);
  const h = w / aspecto;
  // En pantalla el zoom se ancla al borde izquierdo de la toma: el texto de un chat empieza a la izquierda y así
  // no se corta el inicio de las líneas (vuelta 2). En la cara se centra.
  const cxBase = conTapa ? Math.max(xMin, r.x - r.w / 2) + w / 2 : r.x;
  const cx = Math.min(Math.max(cxBase, xMin + w / 2), FUENTE_W - w / 2);
  const cy = Math.min(Math.max(r.y, yMin + h / 2), Y_MAX - h / 2);
  const s = (caja.w * u) / w;
  const [tx, ty, tw, th] = p.tapa_rect ?? [PIP_EXT.x, PIP_EXT.y, PIP_EXT.w, PIP_EXT.h];
  const congelado = congelable ? p.congelar.find(([a, b]) => frame >= a && frame < b) : undefined;
  const fuente = <OffthreadVideo src={resolverMedia(p.video)} muted style={{ width: FUENTE_W, height: FUENTE_H, filter: filtro }} />;
  return (
    <div
      style={{
        position: "absolute",
        left: caja.x * u,
        top: caja.y * u,
        width: caja.w * u,
        height: caja.h * u,
        overflow: "hidden",
        borderRadius: radio * u,
        background: r.tapa ?? p.fondo_panel,
        opacity: opacidad,
        transform: `translateY(${dy * u}px)`,
        ...(bordesSuaves ? { maskImage: "linear-gradient(90deg, #000 0%, #000 93%, transparent 100%)" } : {}),
      }}
    >
      <div style={{ position: "absolute", width: FUENTE_W, height: FUENTE_H, transformOrigin: "0 0", transform: `translate(${(caja.w * u) / 2 - cx * s}px, ${(caja.h * u) / 2 - cy * s}px) scale(${s})` }}>
        {p.video ? congelado ? <Freeze frame={congelado[2]}>{fuente}</Freeze> : fuente : null}
        {conTapa && dentro(frame, p.pip) ? <div style={{ position: "absolute", left: tx, top: ty, width: tw, height: th, background: r.tapa ?? p.fondo_panel }} /> : null}
      </div>
    </div>
  );
};

const FILTRO_CARA = "saturate(0.78) contrast(1.06) brightness(1.05)";

/** La cara recortada del PiP, en placa con radio 16 y sombra neutra. Solo mientras hay PiP. */
const PlacaCara: React.FC<{ p: PropsClipClase; x: number; y: number; w: number; desde?: number }> = ({ p, x, y, w, desde = 0 }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  const tramo = p.pip.find(([a, b]) => frame >= Math.max(a, desde) && frame < b);
  if (!p.video || !tramo) return null;
  const h = (w * CARA.h) / CARA.w;
  const entra = arrive(frame, Math.max(tramo[0], desde), 14, "arriveSoft");
  const sale = leave(frame, tramo[1] - 9, 9);
  const op = Math.min(1, entra * 1.6) * (1 - sale);
  return (
    <>
      <div style={{ position: "absolute", left: x * u, top: y * u, width: w * u, height: h * u, borderRadius: 16 * u, boxShadow: `0 ${10 * u}px ${28 * u}px rgba(0, 0, 0, 0.5)`, opacity: op, transform: `translateY(${(1 - entra) * 24 * u}px)` }} />
      <Plano p={p} caja={{ x, y, w, h }} tomas={[{ f: 0, x: CARA.x + CARA.w / 2, y: CARA.y + CARA.h / 2, w: CARA.w }]} radio={16} conTapa={false} congelable filtro={FILTRO_CARA} opacidad={op} dy={(1 - entra) * 24} />
    </>
  );
};

/** Páginas de subtítulo: hasta `max` palabras, cortadas en pausas y signos; las que no alcanzan a leerse se juntan. */
/** Quita las repeticiones de la transcripción («ya ya», «es es») que llegan pegadas, a menos de 10 cuadros. */
const limpiar = (palabras: TimedWord[]) =>
  palabras.filter((w, i) => i === 0 || normal(w.text) !== normal(palabras[i - 1].text) || w.start - palabras[i - 1].end >= 10);

const paginar = (todas: TimedWord[], max: number, tope: number) => {
  const palabras = limpiar(todas);
  const paginas: TimedWord[][] = [];
  let actual: TimedWord[] = [];
  for (const w of palabras) {
    const previa = actual[actual.length - 1];
    const corte = actual.length >= Math.min(3, max) && (w.start - previa.end > 6 || /[,.?!;:]$/.test(previa.text));
    if (actual.length && (actual.length >= max || corte)) {
      paginas.push(actual);
      actual = [];
    }
    actual.push(w);
  }
  if (actual.length) paginas.push(actual);
  for (let i = 0; i < paginas.length - 1; ) {
    const pg = paginas[i];
    if (paginas[i + 1][0].start - pg[0].start < readingHold(pg.length) && pg.length + paginas[i + 1].length <= tope) paginas.splice(i, 2, [...pg, ...paginas[i + 1]]);
    else i++;
  }
  return paginas;
};
const paginaEn = (paginas: TimedWord[][], frame: number) => paginas.find((pg) => frame < pg[pg.length - 1].end + 2) ?? paginas[paginas.length - 1];

const partir = (texto: string, max: number) =>
  texto.split(" ").reduce<string[]>((ls, w) => {
    const ultima = ls[ls.length - 1];
    if (ultima !== undefined && `${ultima} ${w}`.length <= max) ls[ls.length - 1] = `${ultima} ${w}`;
    else ls.push(w);
    return ls;
  }, []);

type InsertoP = PropsClipClase["insertos"][number];

/** La tarjeta dura lo que pide su lectura (+10 %), no todo el tramo: así no tapa la pantalla que prueba lo que dice. */
const holdInserto = (x: InsertoP) => {
  const n = [x.abajo, ...(x.cuerpo ?? [])].join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.min(x.hasta - x.f, Math.max(48, Math.ceil(readingHold(n) * 1.1) + 12)));
};

/** Cifra o idea clave en tarjeta de superficie cuando la voz la dice (AI-47). */
const Tarjeta: React.FC<{ x: InsertoP; estilo: React.CSSProperties; ancho: number; titulo: number; cuerpoPx: number }> = ({ x, estilo, ancho, titulo, cuerpoPx }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  const dur = holdInserto(x);
  const placa = arrive(frame, 0, 14, "arriveSoft");
  const rotulo = arrive(frame, 3, 12);
  const sale = leave(frame, dur - 8, 8);
  return (
    <div
      style={{
        position: "absolute",
        maxWidth: ancho * u,
        background: marca.colores.superficie,
        boxShadow: `0 ${12 * u}px ${32 * u}px rgba(0, 0, 0, 0.45)`,
        opacity: Math.min(1, placa * 1.5) * (1 - sale),
        transform: `translateY(${(1 - placa) * 28 * u - sale * 12 * u}px)`,
        ...estilo,
      }}
    >
      <div style={{ fontFamily: marca.fuenteMono, fontSize: 30 * u, letterSpacing: "0.04em", color: marca.colores.suave, opacity: Math.min(1, rotulo * 2) }}>{x.arriba}</div>
      {x.abajo ? (
        <div style={{ marginTop: 6 * u }}>
          <MaskTitle lines={partir(x.abajo, Math.max(10, Math.floor((ancho - 120) / (titulo * 0.55))))} size={titulo} delay={4} highlight={x.resaltar ?? []} />
        </div>
      ) : null}
      {(x.cuerpo ?? []).map((linea, i) => {
        const pl = arrive(frame, 6 + i * 4, 12, "arriveGentle");
        return (
          <div key={i} style={{ marginTop: (i === 0 ? 14 : 10) * u, fontFamily: marca.fuenteTexto, fontWeight: 500, fontSize: cuerpoPx * u, lineHeight: 1.28, color: marca.colores.texto, opacity: Math.min(1, pl * 1.6), transform: `translateY(${(1 - pl) * 14 * u}px)` }}>
            {linea}
          </div>
        );
      })}
    </div>
  );
};

const Insertos: React.FC<{ p: PropsClipClase; render: (x: InsertoP) => React.ReactNode }> = ({ p, render }) => (
  <>
    {p.insertos.map((x, i) => (
      <Sequence key={i} from={x.f} durationInFrames={holdInserto(x)} layout="none">
        {render(x)}
      </Sequence>
    ))}
  </>
);

const Cierre: React.FC<{ handle: string }> = ({ handle }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  const nombre = arrive(frame, 2, 16, "arriveSoft");
  const ia = arrive(frame, 6, 14, "arriveSoft");
  const usuario = arrive(frame, 10, 12);
  return (
    <AbsoluteFill style={{ justifyContent: "center", padding: `0 ${72 * u}px` }}>
      <LogoMarca alto={120 * u} margen={40 * u} />
      <div style={{ fontFamily: marca.fuenteTitulo, fontWeight: 700, fontSize: tamNombre(132) * u, letterSpacing: "-0.025em", lineHeight: 1, whiteSpace: "nowrap" }}>
        <span style={{ display: "inline-block", color: marca.colores.texto, opacity: Math.min(1, nombre * 1.6), transform: `translateY(${(1 - nombre) * 40 * u}px)` }}>{NOMBRE.inicio}</span>{NOMBRE.inicio ? " " : ""}
        <span style={{ display: "inline-block", color: marca.colores.acento, opacity: Math.min(1, ia * 1.6), transform: `translateY(${(1 - ia) * 40 * u}px)` }}>{NOMBRE.final}</span>
      </div>
      <div style={{ marginTop: 36 * u, fontFamily: marca.fuenteTexto, fontWeight: 500, fontSize: 54 * u, color: marca.colores.suave, opacity: Math.min(1, usuario * 1.8), transform: `translateY(${(1 - usuario) * 18 * u}px)` }}>{handle}</div>
    </AbsoluteFill>
  );
};

const Salida: React.FC<{ en: number; dur?: number; children: React.ReactNode }> = ({ en, dur = 18, children }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  const s = leave(frame, en, dur, "leaveSoft");
  return <AbsoluteFill style={{ opacity: 1 - s, transform: `translateY(${-s * 30 * u}px)` }}>{children}</AbsoluteFill>;
};

const Fondo: React.FC<{ p: PropsClipClase; children: React.ReactNode; salida?: number }> = ({ p, children }) => (
  <AbsoluteFill style={{ background: marca.colores.fondo }}>
    {children}
    <Sequence from={p.voz_f + 5}>
      <Cierre handle={p.handle} />
    </Sequence>
    <Look grain={0.05} vignette={0.12} />
  </AbsoluteFill>
);

const tamGancho = (lineas: string[], max: number, min: number) => Math.max(min, Math.min(max, Math.floor(936 / (Math.max(...lineas.map((l) => l.length)) * 0.56))));

// ─────────────────────────────── B · Inmersivo ───────────────────────────────
// Vuelta 2: la pantalla baja a 330 para que el titular reducido y la cara vivan arriba, fuera del chat.
const B_PANEL: Caja = { x: 0, y: 330, w: 1080, h: 1200 };
const B_SUBS_Y = 1300;
const B_CARA_W = 330;
const B_ZOOM = 0.82;

const GanchoB: React.FC<{ p: PropsClipClase }> = ({ p }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  // Grande los primeros 3 s; luego se reduce a titular en la banda de arriba (no desaparece: el tema sigue a la vista).
  const reduce = tween(frame, 90, 24, "move");
  const size = tamGancho(p.gancho, 84, 64);
  return (
    <div style={{ position: "absolute", left: 48 * u, top: mezcla(170, 150, reduce) * u, transformOrigin: "0 0", transform: `scale(${mezcla(1, 0.56, reduce)})` }}>
      <div style={{ background: marca.colores.fondo, borderRadius: 16 * u, padding: `${20 * u}px ${28 * u}px ${24 * u}px` }}>
        <MaskTitle lines={p.gancho} highlight={p.resaltar} size={size} delay={2} />
      </div>
    </div>
  );
};

const SubsB: React.FC<{ p: PropsClipClase }> = ({ p }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  const paginas = paginar(p.palabras, 4, 6);
  if (!p.palabras.length) return null;
  const entra = arrive(frame, p.palabras[0].start - 4, 12, "arriveSoft");
  const pagina = paginaEn(paginas, frame);
  // Una sola línea siempre: el tamaño se ajusta a la página para que la placa no crezca ni salte.
  const letras = pagina.map((w) => w.text).join(" ").length;
  const size = Math.max(52, Math.min(76, Math.floor(984 / (letras * 0.55))));
  return (
    <div style={{ position: "absolute", left: 48 * u, right: 48 * u, top: B_SUBS_Y * u, minHeight: 150 * u, display: "flex", alignItems: "center", background: marca.colores.fondo, borderRadius: 24 * u, padding: `${20 * u}px ${36 * u}px`, opacity: Math.min(1, entra * 1.5), transform: `translateY(${(1 - entra) * 20 * u}px)` }}>
      <KaraokeCaption words={pagina} size={size} />
    </div>
  );
};

export const ClipClaseB: React.FC<PropsClipClase> = (p) => {
  const tomas = p.presentador ? tomasCara(p.tomas) : p.tomas;
  return (
    <Fondo p={p}>
      <Salida en={p.voz_f - 8}>
        <Plano p={p} caja={p.presentador ? cajaCara(B_PANEL) : B_PANEL} tomas={tomas} zoom={p.presentador ? 1 : B_ZOOM} conTapa={!p.presentador} congelable={!p.presentador} filtro={p.presentador ? FILTRO_CARA : undefined} bordesSuaves={!p.presentador} />
        {/* La cara entra arriba a la derecha cuando el gancho ya se redujo a titular. */}
        {p.presentador ? null : <PlacaCara p={p} x={1080 - B_CARA_W - 48} y={136} w={B_CARA_W} desde={104} />}
        <Insertos p={p} render={(x) => <Tarjeta x={x} ancho={(x.cuerpo ?? []).length ? 1000 : 820} titulo={(x.cuerpo ?? []).length ? 60 : 96} cuerpoPx={38} estilo={{ left: 0, top: (B_PANEL.y + 140) * (1080 / 1080), borderRadius: "0 16px 16px 0", padding: "24px 36px 28px 72px" }} />} />
      </Salida>
      <Salida en={p.voz_f - 12}>
        <SubsB p={p} />
      </Salida>
      <Salida en={p.voz_f - 5}>
        <GanchoB p={p} />
      </Salida>
    </Fondo>
  );
};

// ─────────────────────────────── C · Kinético ───────────────────────────────
const C_PANEL: Caja = { x: 0, y: 400, w: 1080, h: 900 };
// Duraciones de reencuadre sin patrón fijo (AI-11): 2,8 a 3,9 s.
const RITMO_C = [96, 117, 84, 108, 90, 114, 99, 87];

/** Ancho relativo de la ventana en C: reencuadre alterno 100 % / 92 % y punch-in del 10 % en cada golpe. */
const zoomC = (frame: number, golpes: number[]) => {
  let t = 0;
  let k = 0;
  while (t + RITMO_C[k % RITMO_C.length] <= frame) {
    t += RITMO_C[k % RITMO_C.length];
    k++;
  }
  // Vuelta 2: alterno 100 % / 96 % y punch del 5 % (con 92 % y 10 % la ventana ya cerrada cortaba el chat).
  const estado = (n: number) => (n % 2 ? 0.96 : 1);
  const reencuadre = k === 0 ? 1 : mezcla(estado(k - 1), estado(k), tween(frame, t, 24, "move"));
  const golpe = Math.max(0, ...golpes.map((g) => tween(frame, g, 14, "move") * (1 - tween(frame, g + 30, 40, "glide"))));
  return C_ZOOM * reencuadre * (1 - 0.05 * golpe);
};
const C_ZOOM = 0.86;

const golpesC = (p: PropsClipClase) => {
  const claves = new Set(p.resaltar.map(normal).filter(Boolean));
  const tiempos = [...p.insertos.map((x) => x.f), ...p.palabras.filter((w) => claves.has(normal(w.text))).map((w) => w.start - 2)].filter((f) => f > 20 && f < p.voz_f - 40).sort((a, b) => a - b);
  return tiempos.reduce<number[]>((acc, f) => (acc.length && f - acc[acc.length - 1] < 60 ? acc : [...acc, f]), []);
};

const PalabraC: React.FC<{ p: PropsClipClase }> = ({ p }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  if (!p.palabras.length) return null;
  const palabras = limpiar(p.palabras);
  const paginas = paginar(p.palabras, 4, 5);
  const pagina = paginaEn(paginas, frame);
  // La palabra grande es la última dicha con 4 letras o más, en todo el clip (no solo en la página): así nunca
  // queda el hueco vacío entre páginas que hacía parpadear la palabra de acento (vuelta 1 del crítico).
  let activa: TimedWord | undefined;
  for (const w of palabras) {
    if (w.start > frame) break;
    if (normal(w.text).length >= 4) activa = w;
  }
  const frase = pagina.map((w) => w.text).join(" ");
  const fraseSize = Math.max(34, Math.min(48, Math.floor(936 / (frase.length * 0.52))));
  const texto = activa?.text.replace(/[,.;:?!]$/, "") ?? "";
  const size = Math.min(150, Math.floor(936 / (Math.max(4, texto.length) * 0.6)));
  const pa = activa ? arrive(frame, activa.start, 6, "arriveGentle") : 0;
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1318 * u, height: 160 * u, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span key={activa?.start} style={{ fontFamily: marca.fuenteTitulo, fontWeight: 700, fontSize: size * u, letterSpacing: "-0.03em", color: marca.colores.acento, opacity: activa ? Math.min(1, 0.45 + pa * 0.8) : 0, transform: `translateY(${(1 - pa) * 10 * u}px)` }}>{texto}</span>
      </div>
      <div style={{ position: "absolute", left: 72 * u, right: 72 * u, top: 1478 * u, textAlign: "center", fontFamily: marca.fuenteTitulo, fontWeight: 600, fontSize: fraseSize * u, color: marca.colores.suave, whiteSpace: "nowrap" }}>
        {frase}
      </div>
    </>
  );
};

const ProgresoC: React.FC<{ total: number }> = ({ total }) => {
  const frame = useCurrentFrame();
  const { u, ancho } = useEscala();
  // Progreso en tiempo real: avance lineal, como el reloj del video (kb/01 lo permite solo aquí).
  // motion-lint-disable AI-01
  const pr = interpolate(frame, [0, total], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <div style={{ position: "absolute", top: 226 * u, left: 72 * u, width: (ancho - 144 * u) * pr, height: 6 * u, borderRadius: 3 * u, background: marca.colores.texto, opacity: 0.5 }} />;
};

export const ClipClaseC: React.FC<PropsClipClase> = (p) => {
  const frame = useCurrentFrame();
  const tomas = p.presentador ? tomasCara(p.tomas) : p.tomas;
  const golpes = golpesC(p);
  // Arranque: el panel entra con punch 112 % → 100 % mientras se arma el gancho.
  const arranque = 1 - 0.12 * (1 - tween(frame, 0, 24, "arriveSoft" as const));
  return (
    <Fondo p={p}>
      <Salida en={p.voz_f - 6} dur={10}>
        <Plano p={p} caja={p.presentador ? cajaCara(C_PANEL) : C_PANEL} tomas={tomas} zoom={(zoomC(frame, golpes) * arranque) / (p.presentador ? C_ZOOM : 1)} conTapa={!p.presentador} congelable={!p.presentador} filtro={p.presentador ? FILTRO_CARA : undefined} />
        {p.presentador ? null : <PlacaCara p={p} x={1080 - 300 - 28} y={C_PANEL.y + C_PANEL.h - 165 - 28} w={300} />}
        <Insertos
          p={p}
          render={(x) => (
            // Vuelta 2: tarjeta baja sobre el pie del panel, no a panel completo (el chat sigue a la vista).
            <Tarjeta x={x} ancho={1080} titulo={(x.cuerpo ?? []).length ? 56 : 104} cuerpoPx={38} estilo={{ left: 0, right: 0, bottom: 1920 - C_PANEL.y - C_PANEL.h, padding: "36px 72px 40px" }} />
          )}
        />
      </Salida>
      <Salida en={p.voz_f - 10} dur={10}>
        <PalabraC p={p} />
      </Salida>
      <Salida en={p.voz_f - 4} dur={10}>
        <div style={{ position: "absolute", left: 72, right: 72, top: 252 }}>
          <MaskTitle lines={p.gancho} highlight={p.resaltar} size={tamGancho(p.gancho, 58, 46)} delay={2} />
        </div>
        <ProgresoC total={p.voz_f} />
      </Salida>
    </Fondo>
  );
};

// ─────────────────────────────── D · Editorial ───────────────────────────────
const D_CARD: Caja = { x: 72, y: 450, w: 936, h: 790 };
const D_FILA = 1272;

const SubsD: React.FC<{ p: PropsClipClase; x: number; size: number }> = ({ p, x, size }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  if (!p.palabras.length) return null;
  const paginas = paginar(p.palabras, 6, 8);
  return (
    <div style={{ position: "absolute", left: x * u, right: 72 * u, top: D_FILA * u }}>
      <KaraokeCaption words={paginaEn(paginas, frame)} size={size} />
    </div>
  );
};

const CabeceraD: React.FC<{ p: PropsClipClase; serie: string }> = ({ p, serie }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  const r = arrive(frame, 0, 18, "arriveGentle");
  const linea = arrive(frame, 4, 20, "arriveSoft");
  return (
    <>
      <div style={{ position: "absolute", left: 72 * u, top: 222 * u, fontFamily: marca.fuenteMono, fontSize: 28 * u, letterSpacing: "0.08em", color: marca.colores.suave, opacity: Math.min(1, r * 1.6) }}>{serie}</div>
      <div style={{ position: "absolute", left: 72 * u, top: 266 * u, width: 936 * u, height: 2 * u, background: marca.colores.linea, transformOrigin: "0 50%", transform: `scaleX(${linea})` }} />
      <div style={{ position: "absolute", left: 72 * u, right: 72 * u, top: 290 * u }}>
        <MaskTitle lines={p.gancho} highlight={p.resaltar} size={tamGancho(p.gancho, 60, 48)} delay={8} />
      </div>
    </>
  );
};

export const ClipClaseD: React.FC<PropsClipClase> = (p) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  const tomas = p.presentador ? tomasCara(p.tomas) : p.tomas;
  const tarjeta = arrive(frame, 6, 20, "arriveSoft");
  const card = p.presentador ? cajaCara(D_CARD, D_CARD.y + 120) : D_CARD;
  const nn = p.video.match(/(\d+)\.\w+$/)?.[1] ?? "";
  return (
    <Fondo p={p}>
      <Salida en={p.voz_f - 8}>
        <div style={{ position: "absolute", left: card.x * u, top: card.y * u, width: card.w * u, height: card.h * u, borderRadius: 24 * u, boxShadow: `0 ${14 * u}px ${36 * u}px rgba(0, 0, 0, 0.5)`, opacity: Math.min(1, tarjeta * 1.5), transform: `translateY(${(1 - tarjeta) * 24 * u}px)` }} />
        <Plano p={p} caja={card} tomas={tomas} radio={24} zoom={p.presentador ? 0.94 : 0.88} conTapa={!p.presentador} congelable={!p.presentador} filtro={p.presentador ? FILTRO_CARA : undefined} opacidad={Math.min(1, tarjeta * 1.5)} dy={(1 - tarjeta) * 24} />
        {p.presentador ? null : <PlacaCara p={p} x={72} y={D_FILA} w={300} />}
        <Insertos
          p={p}
          render={(x) => <Tarjeta x={x} ancho={(x.cuerpo ?? []).length ? 888 : 760} titulo={(x.cuerpo ?? []).length ? 56 : 84} cuerpoPx={36} estilo={{ left: 96 * u, bottom: 120 * u, borderRadius: 16 * u, padding: `${22 * u}px ${32 * u}px ${26 * u}px` }} />}
        />
      </Salida>
      <Salida en={p.voz_f - 12}>
        <SubsD p={p} x={p.presentador ? 72 : 400} size={p.presentador ? 60 : 50} />
      </Salida>
      <Salida en={p.voz_f - 5}>
        <CabeceraD p={p} serie={p.serie || `CLIP ${nn}`} />
      </Salida>
    </Fondo>
  );
};

const base = {
  schema: zPropsClipClase,
  defaultProps: zPropsClipClase.parse({}),
  duracion: (p: PropsClipClase) => p.voz_f + 5 + CIERRE_F,
  formatos: ["vertical"] as const,
  fuente: "prueba A/B de motion sobre Plantilla-ClipClase",
  cuando: "Prueba A/B de motion de los clips de clase: mismos props que Plantilla-ClipClase.",
};

export const clipClaseB = definir({ ...base, id: "Plantilla-ClipClaseB", resumen: "Clip de clase inmersivo: la pantalla llena el cuadro, cara en placa y subtítulos grandes en placa.", componente: ClipClaseB });
export const clipClaseC = definir({ ...base, id: "Plantilla-ClipClaseC", resumen: "Clip de clase kinético: punch-in en las cifras, reencuadre cada 3 s y palabra activa gigante.", componente: ClipClaseC });
export const clipClaseD = definir({ ...base, id: "Plantilla-ClipClaseD", resumen: "Clip de clase editorial: pantalla en tarjeta, cara con subtítulos al lado y rótulo de serie.", componente: ClipClaseD });
