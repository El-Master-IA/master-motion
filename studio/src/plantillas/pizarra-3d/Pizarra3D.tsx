import { AbsoluteFill, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { useMemo } from "react";
import { Anotaciones, Trazo } from "../../components/anotacion";
import { useEscala } from "../../lib/escala";
import { arrive, leave, mix, readingHold, tween } from "../../lib/motion";
import { trackObj } from "../../lib/timeline";
import { LogoMarca, NOMBRE, tamNombre } from "../../marca/Firma";
import { marca } from "../../marca/marca";
import { definir, resolverMedia } from "../base";
import { Escena3D } from "./Escena3D";
import { zPropsPizarra3D, type CamKey, type PropsPizarra3D } from "./esquema";
import { ACENTO, Escrito, PAPEL, RESALTADOR, TINTA } from "./mano";
import type { Cam } from "./motor";

/**
 * Pizarra 3D: la clase explicada en una maqueta de papel sobre una mesa cuadriculada. Las piezas se construyen
 * (cajas que suben del suelo, paredes que se levantan, techos que caen), se destruyen (paredes que se vencen, piezas
 * que se hunden o salen volando) y la cámara orbita, se acerca y sube hasta la vista cenital, todo en el cuadro de
 * la palabra que lo motiva. Hay tramos de pantalla dividida con un mundo por lado, rótulos a mano anclados a puntos
 * del mundo, dibujos hechos sobre el suelo (que se acortan con la perspectiva), subtítulos karaoke, la cara en un
 * círculo y el cierre de marca de la Pizarra.
 *
 * Geometría del cuadro (en u, 1080 de ancho): gancho y título arriba (hasta ~400), mundo en la franja 430–1300,
 * subtítulos desde 1336 y la cara abajo a la derecha.
 */

const PROGRESO_Y = 258;
const TITULO_Y = 282;
const BANDA_Y = 430;
const BANDA_H = 870;
const SUBS_Y = 1336;
const CARA_D = 250;
const CIERRE_F = 72;
const ACHICA_F = 14;
const ESCALA_TITULO = 0.58;
/** Centro de la acción en la vista principal: un poco a la izquierda y arriba, lejos de la cara. */
const CENTRO = { x: 520, y: 830 };

const camEn = (keys: CamKey[], frame: number): Cam => {
  const orden = [...keys].sort((a, b) => a.f - b.f);
  const r = trackObj(
    frame,
    orden.map((k) => ({ t: k.f, curva: k.curva, x: k.x, y: k.y, z: k.z, yaw: k.yaw, pitch: k.pitch, zoom: k.zoom })),
  );
  return r;
};

// ── Capas fijas (las mismas de la Pizarra) ───────────────────────────────────────────────────────────

const Papel: React.FC = () => (
  <AbsoluteFill style={{ background: PAPEL }}>
    <Img src={staticFile("texturas/papel-blanco.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.55 }} />
  </AbsoluteFill>
);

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

const Progreso: React.FC<{ total: number }> = ({ total }) => {
  const frame = useCurrentFrame();
  const { u, ancho } = useEscala();
  // Progreso en tiempo real: avance lineal, como el reloj del video (kb/01 lo permite solo aquí).
  // motion-lint-disable AI-01
  const p = interpolate(frame, [0, total], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <div style={{ position: "absolute", top: PROGRESO_Y * u, left: 72 * u, width: (ancho - 144 * u) * p, height: 4 * u, borderRadius: 2 * u, background: TINTA, opacity: 0.28 }} />;
};

/** La cara de la clase en un círculo con borde de tinta (recorte del video fuente, sin sonido). */
const Cara: React.FC<{ props: PropsPizarra3D }> = ({ props }) => {
  const frame = useCurrentFrame();
  const { u, ancho } = useEscala();
  const { video, cara, cara_fuente: fuente } = props;
  if (!video) return null;
  const s = (CARA_D / Math.min(cara.w, cara.h)) * props.cara_zoom;
  const cx = cara.x + cara.w / 2;
  const cy = cara.y + cara.h / 2;
  const entra = arrive(frame, 4, 14, "arriveSoft");
  const top = BANDA_Y + BANDA_H - CARA_D - 40;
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
        boxShadow: `${10 * u}px ${12 * u}px 0 rgba(28,31,24,0.10)`,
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

type Palabra = PropsPizarra3D["palabras"][number];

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

/** Subtítulos karaoke: tinta sobre papel; la palabra que suena lleva el resaltador de acento detrás. */
const Subtitulos: React.FC<{ palabras: Palabra[] }> = ({ palabras }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  const paginas = useMemo(() => paginar(palabras), [palabras]);
  if (!palabras.length) return null;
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

// ── El mundo y la pantalla dividida ──────────────────────────────────────────────────────────────────

const PANEL_W = 540;

/** Signo ≠ dibujado a mano sobre la línea divisoria, con un claro de papel detrás. */
const Distinto: React.FC<{ en: number; x: number; y: number }> = ({ en, x, y }) => {
  const frame = useCurrentFrame();
  if (frame < en) return null;
  const k = arrive(frame, en, 8, "arriveSoft");
  return (
    <>
      <div style={{ position: "absolute", left: x - 52, top: y - 52, width: 104, height: 104, borderRadius: "50%", background: PAPEL, border: `4px solid ${TINTA}`, transform: `scale(${0.95 + 0.05 * k})`, opacity: k }} />
      <Trazo d={`M ${x - 26} ${y - 10} L ${x + 26} ${y - 11}`} inicio={en + 2} semilla="dist-1" grosor={7} color={ACENTO} />
      <Trazo d={`M ${x - 26} ${y + 12} L ${x + 26} ${y + 11}`} inicio={en + 5} semilla="dist-2" grosor={7} color={ACENTO} />
      <Trazo d={`M ${x + 14} ${y - 30} L ${x - 14} ${y + 32}`} inicio={en + 8} semilla="dist-3" grosor={7} color={ACENTO} curva="snap" />
    </>
  );
};

const Mundo3D: React.FC<{ props: PropsPizarra3D }> = ({ props }) => {
  const frame = useCurrentFrame();
  const { piezas, suelo, rotulos } = props;
  const div = props.dividida.find((d) => frame >= d.desde && frame < d.hasta + 14);
  const k = div ? arrive(frame, div.desde, 14, "arriveSoft") * (1 - leave(frame, div.hasta, 12, "leaveSoft")) : 0;
  const principal = (
    <Escena3D grupos={props.grupos} piezas={piezas} suelo={suelo} rotulos={rotulos} cam={camEn(props.camara, frame)} ancho={1080} alto={1920} cx={CENTRO.x} cy={CENTRO.y} semilla="m" />
  );
  // Fundido arriba y abajo: el mundo no se mete debajo del título ni de los subtítulos.
  const mascara = `linear-gradient(to bottom, transparent ${BANDA_Y - 40}px, black ${BANDA_Y + 40}px, black ${BANDA_Y + BANDA_H - 60}px, transparent ${BANDA_Y + BANDA_H}px)`;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, WebkitMaskImage: mascara, maskImage: mascara }}>
      {k < 1 ? principal : null}
      {div && k > 0
        ? (["izq", "der"] as const).map((lado) => {
            const l = div[lado];
            const x0 = lado === "izq" ? 0 : PANEL_W;
            const recorte = lado === "izq" ? `inset(0 ${((1 - k) * 100).toFixed(2)}% 0 0)` : `inset(0 0 0 ${((1 - k) * 100).toFixed(2)}%)`;
            return (
              <div key={lado} style={{ position: "absolute", left: x0, top: BANDA_Y, width: PANEL_W, height: BANDA_H, clipPath: recorte, background: PAPEL }}>
                <Escena3D grupos={[l.grupo]} piezas={piezas} suelo={suelo} rotulos={rotulos} cam={camEn(l.camara, frame)} ancho={PANEL_W} alto={BANDA_H} cx={PANEL_W / 2} cy={BANDA_H / 2 - 10} semilla={lado} />
                {l.titulo ? (
                  <Escrito lineas={[l.titulo]} x={PANEL_W / 2} y={70} px={58} inicio={l.titulo_f} color={l.color === "acento" ? ACENTO : TINTA} alinear="centro" resaltar={l.color === "acento" ? ["*"] : []} />
                ) : null}
              </div>
            );
          })
        : null}
      {div && k > 0 ? (
        <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.4) }}>
          <Trazo d={`M ${PANEL_W} ${BANDA_Y + 40} L ${PANEL_W + 3} ${BANDA_Y + BANDA_H - 60}`} inicio={div.desde + 2} dur={16} semilla="divisoria" grosor={6} color={TINTA} />
          {div.distinto !== undefined ? <Distinto en={div.distinto} x={PANEL_W + 1} y={BANDA_Y + BANDA_H * 0.47} /> : null}
        </div>
      ) : null}
    </div>
  );
};

export const Pizarra3D: React.FC<PropsPizarra3D> = (crudas) => {
  // Remotion mezcla las props con las por defecto solo en el primer nivel: se vuelven a pasar por el esquema.
  const props = useMemo(() => {
    const r = zPropsPizarra3D.safeParse(crudas);
    if (!r.success) throw new Error(`Props de Pizarra3D: ${JSON.stringify(r.error.issues.slice(0, 3))}`);
    return r.data;
  }, [crudas]);
  const { voz_f, palabras, gancho, resaltar, gancho_f, handle } = props;
  const { u } = useEscala();
  return (
    <AbsoluteFill style={{ background: PAPEL }}>
      <Papel />
      <Anotaciones piel="marcador" color={TINTA} fondo={PAPEL} mudo={!props.sonidos}>
        <Salida en={voz_f - 2}>
          <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `scale(${u})` }}>
            <Mundo3D props={props} />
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
      </Anotaciones>
      <Sequence from={voz_f + 6}>
        <Cierre handle={handle} />
      </Sequence>
    </AbsoluteFill>
  );
};

export const pizarra3d = definir({
  id: "Plantilla-Pizarra3D",
  fuente: "clases en vivo del estudio: pizarra explicativa en 3D, con cambios, pantalla dividida y las herramientas del estudio",
  resumen:
    "Clip vertical de una clase explicado en una maqueta 3D de papel: piezas que se construyen y se destruyen, cámara que orbita y sube a cenital, pantalla dividida, rótulos a mano anclados al mundo, karaoke, cara en círculo y cierre de marca.",
  cuando:
    "Recortes de 20 a 90 s de una clase donde la idea es física o espacial (construir, cambiar, comparar dos versiones, ordenar una estructura) y conviene verla armarse y romperse en 3D, sincronizada a la palabra.",
  schema: zPropsPizarra3D,
  componente: Pizarra3D,
  defaultProps: zPropsPizarra3D.parse({}),
  duracion: (p: PropsPizarra3D) => p.voz_f + 6 + CIERRE_F,
  formatos: ["vertical"],
});
