import { AbsoluteFill, Img, OffthreadVideo, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { cuadros, FPS } from "../../lib/formatos";
import { arrive, leave, tween } from "../../lib/motion";
import { definir, esVideo, resolverMedia } from "../base";
import { fragmentar, type Fragmento, type PalabraDicha } from "../glosario-hibrido/fragmentos";
import { ANCHO } from "../glosario-hibrido/geometria";
import { zMarca, type Marca } from "../glosario-hibrido/GlosarioHibrido";

/**
 * Plantilla `recap-evento` (El Máster IA), estilo keynote tech: el material del evento va dentro de un marco
 * de panel de control (esquinas, barra de estado con sección y código de tiempo, progreso), y encima entran
 * módulos de interfaz al ritmo de la voz: panel de agentes, dato animado con su fuente, lista numerada,
 * tarjeta de ponente y cierre con caja de comentario y Bambú.
 *
 * Se renderiza muda: voz, música y efectos se mezclan aparte y `scripts/master.sh --audio` los une.
 * La marca llega por props, igual que en `glosario-hibrido`. Solo 9:16. Sin degradados, brillos ni desenfoques.
 */

const FRANJA_BAJA = { x0: 64, y0: 1264, x1: 940 };
const SEGURA = { x0: 64, y0: 270, x1: 940 };
const EMPUJE_F = 10;
const BARRIDO_F = 12;

const zTramo = { desde: z.number().min(0).describe("segundos"), hasta: z.number().min(0).describe("segundos") };
const zFila = z.object({ texto: z.string(), desde: z.number().min(0) });

export const zClip = z.object({
  src: z.string().min(1).describe("video o foto en public/ o URL"),
  ...zTramo,
  entrada: z.number().min(0).default(0).describe("segundo del clip donde arranca"),
  ritmo: z.number().min(0.25).max(2).default(1),
  foto: z.boolean().default(false),
  transicion: z.enum(["corte", "empuje", "barrido"]).default("corte"),
  zoom: z.number().min(0).max(0.2).default(0.05),
  foco: z.string().default("50% 50%"),
});
type Clip = z.infer<typeof zClip>;

export const schema = z.object({
  marca: zMarca,
  clips: z.array(zClip),
  palabras: z.array(z.object({ word: z.string(), start: z.number().min(0), end: z.number().min(0) })),
  evento: z.string().describe("texto fijo de la barra de estado"),
  secciones: z.array(zFila).describe("rótulo de sección de la barra de estado"),
  titulo: z.object({ palabras: z.array(zFila), pie: z.string(), hasta: z.number().min(0) }),
  agentes: z.object({ titulo: z.string(), filas: z.array(zFila), pie: zFila, ...zTramo }),
  rotulo: z.object({ etiqueta: z.string(), nombre: z.string(), detalle: z.string(), ...zTramo }),
  dato: z.object({ de: z.number(), a: z.number(), etiqueta: z.string(), periodo: z.string(), fuente: z.string(), filas: z.array(zFila), ...zTramo }),
  etiqueta: z.object({ texto: z.string(), ...zTramo }),
  cierre: z.object({
    desde: z.number().min(0),
    antetitulo: z.string(),
    titular: z.string(),
    escribe: z.string().describe("texto que se teclea en la caja de comentario"),
    cuerpo: z.string(),
    cuenta: z.string(),
    bambu: z.string().default("").describe("toma de Bambú (video o imagen); vacío = sin Bambú"),
  }),
  duracionS: z.number().min(1),
});
type Props = z.infer<typeof schema>;

const u = (px: number, ancho: number) => (px * ancho) / ANCHO;
const titulos = (m: Marca) => `"${m.fuentes.titulo}", sans-serif`;
const cuerpo = (m: Marca) => `"${m.fuentes.cuerpo}", sans-serif`;
const mono = (m: Marca) => `"${m.fuentes.mono}", monospace`;
const dos = (n: number) => String(Math.max(0, Math.floor(n))).padStart(2, "0");

const Plano: React.FC<{ clip: Clip; durF: number }> = ({ clip, durF }) => {
  const f = useCurrentFrame();
  const entra = clip.transicion === "empuje" ? arrive(f, 0, EMPUJE_F, "arrive") : 1;
  const k = tween(f, 0, durF, "glide");
  const estilo: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover", objectPosition: clip.foco, transform: `scale(${1 + clip.zoom * k})` };
  return (
    <AbsoluteFill style={{ transform: `translateX(${(1 - entra) * 100}%)`, overflow: "hidden" }}>
      {clip.foto ? (
        <Img src={resolverMedia(clip.src)} style={estilo} />
      ) : (
        <OffthreadVideo src={resolverMedia(clip.src)} trimBefore={cuadros(clip.entrada)} playbackRate={clip.ritmo} muted style={estilo} />
      )}
    </AbsoluteFill>
  );
};

const Barrido: React.FC<{ marca: Marca; corte: number }> = ({ marca, corte }) => {
  const f = useCurrentFrame();
  const ini = corte - BARRIDO_F / 2;
  if (f < ini || f >= ini + BARRIDO_F) return null;
  const k = tween(f, ini, BARRIDO_F, "move");
  return <AbsoluteFill style={{ background: marca.acento, transform: `translateX(${(k * 2 - 1) * 104}%)` }} />;
};

/** Panel base: placa lisa al 92 % con filete lima arriba y cabecera en mono. */
const Panel: React.FC<{ marca: Marca; ancho: number; cabecera?: string; children: React.ReactNode; estilo?: React.CSSProperties }> = ({ marca, ancho, cabecera, children, estilo }) => (
  <div style={{ position: "relative", ...estilo }}>
    <div style={{ position: "absolute", inset: 0, background: marca.fondo, opacity: 0.92, borderRadius: u(14, ancho) }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: u(5, ancho), background: marca.acento, borderRadius: `${u(14, ancho)}px ${u(14, ancho)}px 0 0` }} />
    <div style={{ position: "relative", padding: `${u(24, ancho)}px ${u(28, ancho)}px ${u(22, ancho)}px` }}>
      {cabecera ? (
        <div style={{ fontFamily: mono(marca), fontWeight: 700, fontSize: u(24, ancho), letterSpacing: u(2.5, ancho), color: marca.acento, marginBottom: u(14, ancho) }}>{cabecera}</div>
      ) : null}
      {children}
    </div>
  </div>
);

/** Marco de panel de control: esquinas, barra de estado (sección y código de tiempo) y progreso. */
const Marco: React.FC<{ marca: Marca; ancho: number; evento: string; secciones: Props["secciones"]; total: number }> = ({ marca, ancho, evento, secciones, total }) => {
  const f = useCurrentFrame();
  const seg = f / FPS;
  const seccion = [...secciones].reverse().find((s) => seg >= s.desde)?.texto ?? "";
  const L = u(46, ancho);
  const g = u(5, ancho);
  const esquina = (pos: React.CSSProperties, bordes: React.CSSProperties): React.CSSProperties => ({ position: "absolute", width: L, height: L, borderColor: marca.acento, borderStyle: "solid", borderWidth: 0, ...bordes, ...pos });
  const x0 = u(40, ancho);
  const y0 = u(250, ancho);
  const y1 = u(1500, ancho);
  const parpadeo = Math.floor(f / 15) % 2 === 0;
  return (
    <>
      <div style={esquina({ left: x0, top: y0 }, { borderLeftWidth: g, borderTopWidth: g })} />
      <div style={esquina({ right: x0, top: y0 }, { borderRightWidth: g, borderTopWidth: g })} />
      <div style={esquina({ left: x0, top: y1 - L }, { borderLeftWidth: g, borderBottomWidth: g })} />
      <div style={esquina({ right: x0, top: y1 - L }, { borderRightWidth: g, borderBottomWidth: g })} />
      <div style={{ position: "absolute", left: u(SEGURA.x0, ancho), top: u(272, ancho), width: u(SEGURA.x1 - SEGURA.x0, ancho) }}>
        <div style={{ position: "absolute", inset: 0, background: marca.fondo, opacity: 0.92, borderRadius: u(10, ancho) }} />
        <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "space-between", padding: `${u(11, ancho)}px ${u(18, ancho)}px`, fontFamily: mono(marca), fontWeight: 700, fontSize: u(22, ancho), letterSpacing: u(1.5, ancho), color: marca.texto }}>
          <div style={{ display: "flex", alignItems: "center", gap: u(12, ancho) }}>
            <div style={{ width: u(13, ancho), height: u(13, ancho), borderRadius: 999, background: marca.acento, opacity: parpadeo ? 1 : 0.25 }} />
            <span>{evento}</span>
            {seccion ? <span style={{ color: marca.acento }}>/ {seccion}</span> : null}
          </div>
          <span>
            00:{dos(seg)} <span style={{ opacity: 0.55 }}>/ 00:{dos(total / FPS)}</span>
          </span>
        </div>
        <div style={{ position: "relative", height: u(5, ancho), background: marca.fondo, borderRadius: 999, overflow: "hidden" }}>
          <div style={{ width: `${(f / total) * 100}%`, height: "100%", background: marca.acento }} />
        </div>
      </div>
    </>
  );
};

/** Subtítulo de consola: placa al 82 %, indicador lima y subrayado en la palabra que suena. */
const Subtitulo: React.FC<{ frag: Fragmento; marca: Marca; ancho: number }> = ({ frag, marca, ancho }) => {
  const f = useCurrentFrame();
  const entra = arrive(f, cuadros(frag.inicio), 4, "arriveGentle");
  const dichas = frag.palabras.filter((p) => f >= cuadros(p.start)).length;
  return (
    <div style={{ position: "absolute", left: u(FRANJA_BAJA.x0, ancho), top: u(FRANJA_BAJA.y0, ancho), maxWidth: u(FRANJA_BAJA.x1 - FRANJA_BAJA.x0, ancho), opacity: entra, transform: `translateY(${(1 - entra) * u(12, ancho)}px)` }}>
      <div style={{ position: "absolute", inset: 0, background: marca.fondo, opacity: 0.82, borderRadius: u(12, ancho) }} />
      <div style={{ position: "absolute", left: 0, top: u(14, ancho), bottom: u(14, ancho), width: u(6, ancho), background: marca.acento, borderRadius: 999 }} />
      <div style={{ position: "relative", padding: `${u(16, ancho)}px ${u(24, ancho)}px ${u(16, ancho)}px ${u(30, ancho)}px`, fontFamily: cuerpo(marca), fontWeight: 600, fontSize: u(52, ancho), lineHeight: `${u(60, ancho)}px`, color: marca.texto }}>
        {frag.palabras.map((p, i) => (
          <span key={i} style={{ visibility: i < dichas ? "visible" : "hidden", boxShadow: i === dichas - 1 ? `inset 0 ${u(-6, ancho)}px 0 ${marca.acento}` : "none" }}>
            {p.word}
            {i < frag.palabras.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};

/** Apertura: título que cae palabra por palabra y una cuenta que se vacía. */
const Titulo: React.FC<{ titulo: Props["titulo"]; marca: Marca; ancho: number }> = ({ titulo, marca, ancho }) => {
  const f = useCurrentFrame();
  const fin = cuadros(titulo.hasta);
  if (f >= fin) return null;
  const ini = cuadros(titulo.palabras[0]?.desde ?? 0);
  const resta = 1 - tween(f, ini, Math.max(1, fin - ini), "glide");
  return (
    <AbsoluteFill style={{ background: marca.fondo, justifyContent: "center", paddingLeft: u(SEGURA.x0, ancho), paddingRight: u(140, ancho) }}>
      <div style={{ fontFamily: titulos(marca), fontWeight: 700, fontSize: u(300, ancho), lineHeight: 0.92, color: marca.acento, letterSpacing: u(-8, ancho) }}>
        {titulo.palabras.map((p, i) => {
          const k = arrive(f, cuadros(p.desde), 7, "arrive");
          return (
            <div key={i} style={{ overflow: "hidden", paddingTop: u(70, ancho), marginTop: u(-70, ancho), paddingBottom: u(16, ancho) }}>
              <div style={{ transform: `translateY(${(1 - k) * 105}%)`, opacity: f >= cuadros(p.desde) ? 1 : 0 }}>{p.texto}</div>
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: u(34, ancho), opacity: f >= ini ? 1 : 0 }}>
        <div style={{ height: u(10, ancho), background: marca.sombraCalida, borderRadius: 999, overflow: "hidden" }}>
          <div style={{ width: `${resta * 100}%`, height: "100%", background: marca.acento }} />
        </div>
        <div style={{ marginTop: u(16, ancho), fontFamily: mono(marca), fontWeight: 700, fontSize: u(28, ancho), letterSpacing: u(3, ancho), color: marca.texto }}>
          {titulo.pie} · {dos(Math.ceil(resta * 12))} MESES
        </div>
      </div>
    </AbsoluteFill>
  );
};

const visible = (f: number, desde: number, hasta: number, ent = 10, sal = 7) => {
  const a = cuadros(desde);
  const b = cuadros(hasta);
  if (f < a || f >= b) return null;
  return arrive(f, a, ent, "arriveSoft") * (1 - leave(f, b - sal, sal, "leave"));
};

/** Panel de agentes: cada fila se enciende cuando la voz la nombra; al final, el reloj 24/7. */
const Agentes: React.FC<{ agentes: Props["agentes"]; marca: Marca; ancho: number }> = ({ agentes, marca, ancho }) => {
  const f = useCurrentFrame();
  const k = visible(f, agentes.desde, agentes.hasta);
  if (k === null) return null;
  const pieOn = f >= cuadros(agentes.pie.desde);
  const hora = Math.floor(tween(f, cuadros(agentes.pie.desde), 26, "glide") * 24);
  return (
    <div style={{ position: "absolute", left: u(SEGURA.x0, ancho), top: u(372, ancho), width: u(560, ancho), opacity: k, transform: `translateX(${(1 - k) * u(-36, ancho)}px)` }}>
      <Panel marca={marca} ancho={ancho} cabecera={agentes.titulo}>
        {agentes.filas.map((fila, i) => {
          const on = f >= cuadros(fila.desde);
          const p = arrive(f, cuadros(fila.desde), 8, "arrive");
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: `${u(10, ancho)}px 0`, borderTop: i ? `${u(2, ancho)}px solid ${marca.sombraCalida}` : "none", opacity: on ? 1 : 0.38 }}>
              <span style={{ fontFamily: titulos(marca), fontWeight: 700, fontSize: u(44, ancho), color: marca.texto }}>{fila.texto}</span>
              <span style={{ display: "flex", alignItems: "center", gap: u(10, ancho), fontFamily: mono(marca), fontWeight: 700, fontSize: u(22, ancho), letterSpacing: u(1.5, ancho), color: on ? marca.acento : marca.texto }}>
                <span style={{ width: u(16, ancho), height: u(16, ancho), borderRadius: 999, background: on ? marca.acento : "transparent", border: `${u(3, ancho)}px solid ${on ? marca.acento : marca.texto}`, transform: `scale(${on ? 1 + (1 - p) * 0.9 : 1})` }} />
                {on ? "ACTIVO" : "EN ESPERA"}
              </span>
            </div>
          );
        })}
        <div style={{ marginTop: u(12, ancho), paddingTop: u(12, ancho), borderTop: `${u(2, ancho)}px solid ${marca.sombraCalida}`, display: "flex", justifyContent: "space-between", fontFamily: mono(marca), fontWeight: 700, fontSize: u(26, ancho), letterSpacing: u(2, ancho), color: pieOn ? marca.acento : marca.texto, opacity: pieOn ? 1 : 0.38 }}>
          <span>{agentes.pie.texto}</span>
          <span>{dos(pieOn ? hora : 0)}/24 H</span>
        </div>
      </Panel>
    </div>
  );
};

const Rotulo: React.FC<{ rotulo: Props["rotulo"]; marca: Marca; ancho: number }> = ({ rotulo, marca, ancho }) => {
  const f = useCurrentFrame();
  const k = visible(f, rotulo.desde, rotulo.hasta, 12, 8);
  if (k === null) return null;
  return (
    <div style={{ position: "absolute", left: u(SEGURA.x0, ancho), top: u(1030, ancho), opacity: k, transform: `translateX(${(1 - k) * u(-40, ancho)}px)` }}>
      <Panel marca={marca} ancho={ancho} cabecera={rotulo.etiqueta}>
        <div style={{ fontFamily: titulos(marca), fontWeight: 700, fontSize: u(58, ancho), lineHeight: 1.05, color: marca.texto }}>{rotulo.nombre}</div>
        <div style={{ marginTop: u(6, ancho), fontFamily: mono(marca), fontWeight: 500, fontSize: u(25, ancho), letterSpacing: u(1.5, ancho), color: marca.texto, opacity: 0.86 }}>{rotulo.detalle}</div>
      </Panel>
    </div>
  );
};

/** Dato animado con su fuente y, debajo, la lista numerada que marca la voz. */
const Dato: React.FC<{ dato: Props["dato"]; marca: Marca; ancho: number }> = ({ dato, marca, ancho }) => {
  const f = useCurrentFrame();
  const k = visible(f, dato.desde, dato.hasta);
  if (k === null) return null;
  const sube = tween(f, cuadros(dato.desde) + 6, 30, "arriveSoft");
  const valor = (dato.de + (dato.a - dato.de) * sube).toFixed(1).replace(".", ",");
  return (
    <div style={{ position: "absolute", left: u(SEGURA.x0, ancho), top: u(372, ancho), width: u(640, ancho), opacity: k, transform: `translateY(${(1 - k) * u(30, ancho)}px)` }}>
      <Panel marca={marca} ancho={ancho} cabecera={dato.etiqueta}>
        <div style={{ display: "flex", alignItems: "baseline", gap: u(18, ancho) }}>
          <span style={{ fontFamily: titulos(marca), fontWeight: 700, fontSize: u(150, ancho), lineHeight: 1, letterSpacing: u(-4, ancho), color: marca.acento, fontVariantNumeric: "tabular-nums" }}>{valor} %</span>
        </div>
        <div style={{ marginTop: u(10, ancho), height: u(10, ancho), background: marca.sombraCalida, borderRadius: 999, overflow: "hidden" }}>
          <div style={{ width: `${(dato.de + (dato.a - dato.de) * sube)}%`, height: "100%", background: marca.acento }} />
        </div>
        <div style={{ marginTop: u(10, ancho), fontFamily: mono(marca), fontWeight: 500, fontSize: u(21, ancho), letterSpacing: u(1, ancho), color: marca.texto, opacity: 0.86 }}>{dato.periodo}</div>
        <div style={{ fontFamily: mono(marca), fontWeight: 500, fontSize: u(19, ancho), letterSpacing: u(1, ancho), color: marca.texto, opacity: 0.6 }}>{dato.fuente}</div>
        <div style={{ marginTop: u(16, ancho) }}>
          {dato.filas.map((fila, i) => {
            const on = f >= cuadros(fila.desde);
            const p = arrive(f, cuadros(fila.desde), 8, "arrive");
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: u(18, ancho), padding: `${u(8, ancho)}px 0`, borderTop: `${u(2, ancho)}px solid ${marca.sombraCalida}`, opacity: on ? 1 : 0, transform: `translateX(${(1 - p) * u(-24, ancho)}px)` }}>
                <span style={{ fontFamily: mono(marca), fontWeight: 700, fontSize: u(26, ancho), color: marca.acento }}>0{i + 1}</span>
                <span style={{ fontFamily: titulos(marca), fontWeight: 700, fontSize: u(48, ancho), color: marca.texto }}>{fila.texto}</span>
              </div>
            );
          })}
        </div>
      </Panel>
    </div>
  );
};

const Etiqueta: React.FC<{ etiqueta: Props["etiqueta"]; marca: Marca; ancho: number }> = ({ etiqueta, marca, ancho }) => {
  const f = useCurrentFrame();
  const k = visible(f, etiqueta.desde, etiqueta.hasta, 8, 6);
  if (k === null) return null;
  return (
    <div style={{ position: "absolute", left: u(SEGURA.x0, ancho), top: u(372, ancho), opacity: k }}>
      <div style={{ position: "absolute", inset: 0, background: marca.acento, borderRadius: u(10, ancho) }} />
      <div style={{ position: "relative", padding: `${u(10, ancho)}px ${u(22, ancho)}px`, fontFamily: mono(marca), fontWeight: 700, fontSize: u(26, ancho), color: marca.fondo, letterSpacing: u(2, ancho) }}>{etiqueta.texto}</div>
    </div>
  );
};

/** Cierre: panel con la pregunta, caja de comentario que se teclea, cuenta y Bambú en su tarjeta. Cuadro local. */
const Cierre: React.FC<{ cierre: Props["cierre"]; marca: Marca; ancho: number }> = ({ cierre, marca, ancho }) => {
  const f = useCurrentFrame();
  const paso = (i: number): React.CSSProperties => {
    const k = arrive(f, 6 + i * 5, 12, "arriveSoft");
    return { opacity: k, transform: `translateY(${(1 - k) * u(28, ancho)}px)` };
  };
  const letras = Math.round(tween(f, 30, 44, "glide") * cierre.escribe.length);
  const cursor = Math.floor(f / 12) % 2 === 0;
  const tarjeta = arrive(f, 14, 14, "arriveSoft");
  return (
    <AbsoluteFill style={{ background: marca.fondo }}>
      <div style={{ position: "absolute", left: u(SEGURA.x0, ancho), top: u(372, ancho), width: u(SEGURA.x1 - SEGURA.x0, ancho) }}>
        <div style={{ ...paso(0), display: "inline-block", background: marca.acento, color: marca.fondo, borderRadius: u(10, ancho), padding: `${u(8, ancho)}px ${u(22, ancho)}px`, fontFamily: mono(marca), fontWeight: 700, fontSize: u(30, ancho), letterSpacing: u(2.5, ancho) }}>{cierre.antetitulo}</div>
        <div style={{ ...paso(1), marginTop: u(26, ancho), fontFamily: titulos(marca), fontWeight: 700, fontSize: u(112, ancho), lineHeight: 1.02, letterSpacing: u(-3, ancho), color: marca.texto }}>{cierre.titular}</div>
        <div style={{ ...paso(2), marginTop: u(34, ancho), border: `${u(4, ancho)}px solid ${marca.acento}`, borderRadius: u(16, ancho), padding: `${u(22, ancho)}px ${u(26, ancho)}px`, fontFamily: cuerpo(marca), fontWeight: 600, fontSize: u(44, ancho), color: marca.texto, minHeight: u(60, ancho) }}>
          {cierre.escribe.slice(0, letras)}
          <span style={{ display: "inline-block", width: u(4, ancho), height: u(46, ancho), marginLeft: u(4, ancho), background: marca.acento, verticalAlign: "text-bottom", opacity: cursor ? 1 : 0 }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: u(SEGURA.x0, ancho), top: u(1010, ancho), width: u(400, ancho) }}>
        <div style={{ ...paso(3), fontFamily: cuerpo(marca), fontWeight: 500, fontSize: u(40, ancho), lineHeight: 1.28, color: marca.texto }}>{cierre.cuerpo}</div>
        <div style={{ ...paso(4), marginTop: u(26, ancho), fontFamily: mono(marca), fontWeight: 700, fontSize: u(44, ancho), color: marca.acento }}>{cierre.cuenta}</div>
      </div>
      {cierre.bambu ? (
        <div style={{ position: "absolute", left: u(500, ancho), top: u(980, ancho), width: u(440, ancho), height: u(520, ancho), borderRadius: u(24, ancho), overflow: "hidden", background: marca.acentoClaro, opacity: tarjeta, transform: `translateY(${(1 - tarjeta) * u(40, ancho)}px)` }}>
          {esVideo(cierre.bambu) ? (
            <OffthreadVideo src={resolverMedia(cierre.bambu)} muted style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 30%" }} />
          ) : (
            <Img src={resolverMedia(cierre.bambu)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 30%" }} />
          )}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const RecapEvento: React.FC<Props> = ({ marca, clips, palabras, evento, secciones, titulo, agentes, rotulo, dato, etiqueta, cierre, duracionS }) => {
  const { width } = useVideoConfig();
  const f = useCurrentFrame();
  const total = cuadros(duracionS);
  const cierreF = cuadros(cierre.desde);
  // Un subtítulo no mezcla dos frases. En el cierre habla el bloque de marca.
  const frases: PalabraDicha[][] = [[]];
  for (const p of [...palabras].sort((a, b) => a.start - b.start)) {
    if (p.start >= cierre.desde) break;
    frases[frases.length - 1].push({ ...p, quien: "alexander" });
    if (/[.?!:]$/.test(p.word)) frases.push([]);
  }
  const frags = frases.flatMap((fr) => fragmentar(fr));
  for (let i = 0; i < frags.length - 1; i++) frags[i].fin = Math.min(frags[i].fin, frags[i + 1].inicio);
  if (frags.length > 0) frags[frags.length - 1].fin = Math.min(frags[frags.length - 1].fin, cierre.desde);
  const barridos = [...clips.filter((c) => c.transicion === "barrido").map((c) => cuadros(c.desde)), cierreF];
  return (
    <AbsoluteFill style={{ background: marca.fondo }}>
      {clips.map((c, i) => {
        const ini = cuadros(c.desde);
        const dur = Math.min(cuadros(c.hasta) + EMPUJE_F, total) - ini;
        return (
          <Sequence key={i} from={ini} durationInFrames={dur} layout="none">
            <Plano clip={c} durF={dur} />
          </Sequence>
        );
      })}
      <Sequence from={cierreF} layout="none">
        <Cierre cierre={cierre} marca={marca} ancho={width} />
      </Sequence>
      <Etiqueta etiqueta={etiqueta} marca={marca} ancho={width} />
      <Agentes agentes={agentes} marca={marca} ancho={width} />
      <Dato dato={dato} marca={marca} ancho={width} />
      <Rotulo rotulo={rotulo} marca={marca} ancho={width} />
      {frags.map((fr, i) => (f >= cuadros(fr.inicio) && f < cuadros(fr.fin) ? <Subtitulo key={i} frag={fr} marca={marca} ancho={width} /> : null))}
      <Titulo titulo={titulo} marca={marca} ancho={width} />
      {f >= cuadros(titulo.hasta) ? <Marco marca={marca} ancho={width} evento={evento} secciones={secciones} total={total} /> : null}
      {barridos.map((b, i) => (
        <Barrido key={i} marca={marca} corte={b} />
      ))}
    </AbsoluteFill>
  );
};

export const recapEvento = definir({
  id: "Plantilla-RecapEvento",
  fuente: "masterplan/DESIGN.md de elmaster-contenido · recap de evento con voz en off, estilo keynote tech",
  schema,
  componente: RecapEvento,
  // Valores de muestra para maquetar en Studio; en producción todo llega por --props.
  defaultProps: {
    marca: {
      fondo: "#050705",
      texto: "#FFFFFF",
      acento: "#A3E635",
      acentoClaro: "#ECFCCB",
      acentoProfundo: "#3F6212",
      sombraCalida: "#0B1406",
      fuentes: { titulo: "Space Grotesk", cuerpo: "Inter", mono: "JetBrains Mono" },
    },
    clips: [],
    palabras: [
      { word: "Esto", start: 1.2, end: 1.5 },
      { word: "pasó", start: 1.5, end: 1.9 },
      { word: "en", start: 1.9, end: 2.0 },
      { word: "el", start: 2.0, end: 2.1 },
      { word: "evento.", start: 2.1, end: 2.6 },
    ],
    evento: "EVENTO",
    secciones: [{ texto: "RECAP", desde: 0 }],
    titulo: { palabras: [{ texto: "UN", desde: 0.2 }, { texto: "AÑO.", desde: 0.5 }], pie: "CUENTA REGRESIVA", hasta: 1 },
    agentes: { titulo: "AGENTES DE IA", filas: [{ texto: "Ventas", desde: 1.4 }, { texto: "Soporte", desde: 1.9 }], pie: { texto: "DÍA Y NOCHE", desde: 2.4 }, desde: 1.2, hasta: 3 },
    rotulo: { etiqueta: "PONENTE", nombre: "Alexander Cast", detalle: "EVENTO · CIUDAD", desde: 3.2, hasta: 4.6 },
    dato: { de: 23.7, a: 36.3, etiqueta: "DATO", periodo: "2019 → 2025", fuente: "Fuente", filas: [{ texto: "Una persona", desde: 5 }], desde: 4.8, hasta: 6 },
    etiqueta: { texto: "ANTES DE LA CHARLA", desde: 3.2, hasta: 4 },
    cierre: { desde: 6, antetitulo: "COMENTA", titular: "¿De qué es tu negocio?", escribe: "Mi negocio es…", cuerpo: "Te dejo el paso a paso.", cuenta: "@elmaster.ia", bambu: "" },
    duracionS: 9,
  },
  duracion: (p) => cuadros(p.duracionS),
  formatos: ["vertical"],
});
