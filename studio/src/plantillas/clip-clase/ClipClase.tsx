import { AbsoluteFill, Freeze, interpolate, OffthreadVideo, Sequence, useCurrentFrame } from "remotion";
import { z } from "zod";
import { KaraokeCaption, type TimedWord } from "../../components/presets/KaraokeCaption";
import { Look } from "../../components/presets/Look";
import { MaskTitle } from "../../components/presets/MaskTitle";
import { useEscala } from "../../lib/escala";
import { arrive, leave, readingHold, tween } from "../../lib/motion";
import { LogoMarca, NOMBRE, tamNombre } from "../../marca/Firma";
import { marca } from "../../marca/marca";
import { definir, resolverMedia } from "../base";

/**
 * Clip vertical de una clase en vivo (pantalla compartida + cámara en PiP). Cuatro capas sobre el fondo de marca:
 * gancho arriba, la pantalla reencuadrada sobre la acción (tomas con zoom y paneo, nunca letterbox), subtítulos
 * palabra por palabra debajo y un cierre con el wordmark y el handle. Las tomas, las palabras y los tramos con PiP
 * los prepara remaster-clases/remaster/p10_redes.py; esta composición no inventa textos.
 */

// Geometría en u (lienzo de 1080 de ancho). Todo el texto queda en la zona segura de Reels y TikTok.
const PROGRESO_Y = 226;
const GANCHO_Y = 262;
const PANEL_Y = 482;
const PANEL_H = 818;
const SUBS_Y = 1318;
const FUENTE_W = 1920;
const FUENTE_H = 1080;
// PiP de cámara en la fuente: el exterior (con su borde de acento) se tapa y el interior se muestra recortado sobre la cara.
const PIP_EXT = { x: 1350, y: 700, w: 550, h: 360 };
const CARA = { x: 1477, y: 798, w: 270, h: 203 };
const CARA_ESCALA = 1.2;
const CARA_GRANDE = 3.0;
const CIERRE_F = 72;
const MOVER_F = 22;

const zToma = z.object({ f: z.number(), x: z.number(), y: z.number(), w: z.number(), tapa: z.string().optional() });
const zPalabra = z.object({ text: z.string(), start: z.number(), end: z.number() });

export const zPropsClipClase = z.object({
  video: z.string().default(""),
  voz_f: z.number().default(300),
  gancho: z.array(z.string()).default(["Gancho del clip", "en dos líneas"]),
  resaltar: z.array(z.string()).default([]),
  palabras: z.array(zPalabra).default([]),
  tomas: z.array(zToma).default([{ f: 0, x: 760, y: 520, w: 1000 }]),
  pip: z.array(z.tuple([z.number(), z.number()])).default([]),
  congelar: z.array(z.tuple([z.number(), z.number(), z.number()])).default([]),
  /** Tramos donde la cámara desaparece de la fuente (una placa de "volvemos"): la cara se congela en otro cuadro. */
  congelar_cara: z.array(z.tuple([z.number(), z.number(), z.number()])).default([]),
  insertos: z
    .array(
      z.object({
        f: z.number(),
        hasta: z.number(),
        arriba: z.string(),
        abajo: z.string(),
        resaltar: z.array(z.string()).default([]),
        /** Texto largo que se ve en pantalla (la respuesta del agente), reacomodado para que se lea en el teléfono. */
        cuerpo: z.array(z.string()).default([]),
      }),
    )
    .default([]),
  fondo_panel: z.string().default("#0B0D0C"),
  cara: z.enum(["abajo", "arriba"]).default("abajo"),
  /** Zona de la fuente que se tapa mientras hay PiP: por defecto el PiP con su rótulo. [x, y, ancho, alto] */
  tapa_rect: z.tuple([z.number(), z.number(), z.number(), z.number()]).optional(),
  insertos_lugar: z.enum(["abajo", "arriba"]).default("arriba"),
  /** La pantalla no aporta (una diapositiva ajena): la cara pasa a ser el panel, con punch-in alterno en cada toma. */
  presentador: z.boolean().default(false),
  handle: z.string().default(marca.handle),
  /** Rótulo de serie de la variante D (editorial); vacío = CLIP y su número. */
  serie: z.string().default(""),
});
export type PropsClipClase = z.infer<typeof zPropsClipClase>;

type Toma = z.infer<typeof zToma>;
const mezcla = (a: number, b: number, p: number) => a + (b - a) * p;

/** Recorte vigente en el cuadro: viaja a cada toma con curva move y, quieto, empuja hacia adentro (AI-08). */
const recorte = (frame: number, tomas: Toma[]) => {
  let i = 0;
  while (i + 1 < tomas.length && tomas[i + 1].f <= frame) i++;
  const t = tomas[i];
  const previa = tomas[i - 1] ?? t;
  const p = i === 0 ? 1 : tween(frame, t.f, MOVER_F, "move");
  const fin = tomas[i + 1]?.f ?? t.f + 900;
  const empuje = 1 - 0.045 * tween(frame, t.f + MOVER_F, Math.max(30, fin - t.f - MOVER_F), "glide");
  return { x: mezcla(previa.x, t.x, p), y: mezcla(previa.y, t.y, p), w: mezcla(previa.w, t.w, p) * empuje, tapa: t.tapa };
};

/** MaskTitle compara las palabras sin [.,!?]: lo resaltado se compara igual ("1.000" → "1000"). */
const sinSignos = (rs: string[]) => rs.map((r) => r.replace(/[.,!?]/g, ""));

/** Parte un rótulo en líneas de hasta `max` caracteres sin cortar palabras. */
const partir = (texto: string, max: number) =>
  texto.split(" ").reduce<string[]>((ls, p) => {
    const ultima = ls[ls.length - 1];
    if (ultima !== undefined && `${ultima} ${p}`.length <= max) ls[ls.length - 1] = `${ultima} ${p}`;
    else ls.push(p);
    return ls;
  }, []);

const dentro = (frame: number, tramos: [number, number][]) => tramos.some(([a, b]) => frame >= a && frame < b);

const Pantalla: React.FC<PropsClipClase> = ({ video, tomas, pip, congelar, fondo_panel, tapa_rect }) => {
  const [tx, ty, tw, th] = tapa_rect ?? [PIP_EXT.x, PIP_EXT.y, PIP_EXT.w, PIP_EXT.h];
  const frame = useCurrentFrame();
  const { u, ancho } = useEscala();
  const r = recorte(frame, tomas);
  const s = (ancho / r.w) * 1;
  const conPip = dentro(frame, pip);
  const congelado = congelar.find(([a, b]) => frame >= a && frame < b);
  const src = resolverMedia(video);
  const fuente = <OffthreadVideo src={src} muted style={{ width: FUENTE_W, height: FUENTE_H }} />;
  return (
    <div style={{ position: "absolute", left: 0, top: PANEL_Y * u, width: ancho, height: PANEL_H * u, overflow: "hidden", background: r.tapa ?? fondo_panel }}>
      <div
        style={{
          position: "absolute",
          width: FUENTE_W,
          height: FUENTE_H,
          transformOrigin: "0 0",
          transform: `translate(${ancho / 2 - r.x * s}px, ${(PANEL_H * u) / 2 - r.y * s}px) scale(${s})`,
        }}
      >
        {video ? congelado ? <Freeze frame={congelado[2]}>{fuente}</Freeze> : fuente : null}
        {conPip ? <div style={{ position: "absolute", left: tx, top: ty, width: tw, height: th, background: r.tapa ?? fondo_panel }} /> : null}
      </div>
    </div>
  );
};

/** La cara real, recortada del PiP de la clase: sin halo ni borde de color, sombra neutra. */
const Cara: React.FC<{
  video: string;
  pip: [number, number][];
  lugar: "abajo" | "arriba";
  congelar: [number, number, number][];
  grande: boolean;
  tomas: Toma[];
  cifras: [number, number][];
}> = ({ video, pip, lugar, congelar, grande, tomas, cifras }) => {
  const frame = useCurrentFrame();
  const { u, ancho } = useEscala();
  const tramo = pip.find(([a, b]) => frame >= a && frame < b);
  if (!video || !tramo) return null;
  // En modo presentador la cara es el plano principal: nunca se congela (el congelado es para la pantalla).
  const congelado = grande ? undefined : congelar.find(([a, b]) => frame >= a && frame < b);
  // Corrección leve del verde de la sala cuando la cara es grande.
  const fuente = <OffthreadVideo src={resolverMedia(video)} muted style={{ width: FUENTE_W, height: FUENTE_H, filter: grande ? "saturate(0.78) contrast(1.06) brightness(1.05)" : undefined }} />;
  const entra = arrive(frame, tramo[0], 14, "arriveSoft");
  const sale = leave(frame, tramo[1] - 9, 9);
  // En modo presentador, cuando entra una cifra la cara se va a la esquina y la cifra toma el panel (AI-52).
  const enCifra = grande
    ? Math.max(0, ...cifras.map(([a, b]) => tween(frame, a - MOVER_F, MOVER_F, "move") * (1 - tween(frame, b, MOVER_F, "move"))))
    : 0;
  const escala = grande ? mezcla(CARA_GRANDE, CARA_ESCALA * 1.4, enCifra) : CARA_ESCALA;
  const w = CARA.w * escala;
  const h = CARA.h * escala;
  // Punch-in alterno en cada toma (108 % / 100 %) y un empuje lento: la cara nunca queda quieta (AI-08).
  let i = 0;
  while (i + 1 < tomas.length && tomas[i + 1].f <= frame) i++;
  const golpe = i === 0 ? 0 : tween(frame, tomas[i].f, MOVER_F, "move");
  const zoomPrevio = (i - 1) % 2 === 1 ? 1.08 : 1;
  const zoomActual = i % 2 === 1 ? 1.08 : 1;
  const zoom = grande ? mezcla(zoomPrevio, zoomActual, golpe) * (1 + 0.03 * tween(frame, 0, 1800, "glide")) : 1;
  return (
    <div
      style={{
        position: "absolute",
        left: grande ? mezcla((ancho - w * u) / 2, ancho - (w + 28) * u, enCifra) : ancho - (w + 28) * u,
        top: (grande ? PANEL_Y + PANEL_H - h - mezcla(8, 28, enCifra) : lugar === "abajo" ? PANEL_Y + PANEL_H - h - 28 : PANEL_Y + 28) * u,
        width: w * u,
        height: h * u,
        overflow: "hidden",
        borderRadius: 16 * u,
        boxShadow: `0 ${10 * u}px ${28 * u}px rgba(0, 0, 0, 0.5)`,
        opacity: Math.min(1, entra * 1.6) * (1 - sale),
        transform: `translateY(${(1 - entra) * 24 * u}px)`,
      }}
    >
      <div style={{ position: "absolute", transformOrigin: "0 0", transform: `scale(${escala * zoom * u}) translate(${-(CARA.x + (CARA.w * (1 - 1 / zoom)) / 2)}px, ${-(CARA.y + (CARA.h * (1 - 1 / zoom)) / 2)}px)` }}>
        {congelado ? <Freeze frame={congelado[2]}>{fuente}</Freeze> : fuente}
      </div>
    </div>
  );
};

/** Cifra o idea clave dibujada en código cuando la voz la dice (AI-47, mostrar y no solo decir). */
const Inserto: React.FC<{ arriba: string; abajo: string; resaltar: string[]; dur: number; lugar: "abajo" | "arriba"; cuerpo: string[]; heroe: boolean }> = ({
  heroe,
  arriba,
  abajo,
  resaltar,
  dur,
  lugar,
  cuerpo,
}) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  const placa = arrive(frame, 0, 14, "arriveSoft");
  const rotulo = arrive(frame, 3, 12);
  const sale = leave(frame, dur - 8, 8);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        ...(heroe ? { top: (PANEL_Y + 150) * u } : lugar === "arriba" ? { top: (PANEL_Y + 40) * u } : { bottom: (1920 - PANEL_Y - PANEL_H + 40) * u }),
        // Pegada al borde izquierdo del panel; con texto largo, de borde a borde: ninguna letra de la captura asoma.
        boxSizing: "border-box",
        ...(cuerpo.length ? { width: 1080 * u, borderRadius: 0 } : { maxWidth: (heroe ? 860 : 760) * u, borderRadius: `0 ${16 * u}px ${16 * u}px 0` }),
        background: marca.colores.superficie,
        padding: `${24 * u}px ${36 * u}px ${28 * u}px ${72 * u}px`,
        boxShadow: `0 ${12 * u}px ${32 * u}px rgba(0, 0, 0, 0.45)`,
        opacity: Math.min(1, placa * 2.5) * (1 - sale),
        transform: `translateY(${(1 - placa) * 28 * u - sale * 12 * u}px)`,
      }}
    >
      <div style={{ fontFamily: marca.fuenteMono, fontWeight: 400, fontSize: 30 * u, letterSpacing: "0.04em", color: marca.colores.suave, opacity: Math.min(1, rotulo * 2) }}>{arriba}</div>
      {abajo ? (
        <div style={{ marginTop: 6 * u }}>
          <MaskTitle
            lines={heroe ? partir(abajo, 11) : [abajo]}
            size={heroe ? 112 : Math.max(48, Math.min(84, Math.floor(610 / (abajo.length * 0.55))))}
            delay={4}
            highlight={sinSignos(resaltar)}
          />
        </div>
      ) : null}
      {cuerpo.map((linea, i) => {
        const p = arrive(frame, 6 + i * 4, 12, "arriveGentle");
        return (
          <div
            key={i}
            style={{
              marginTop: (i === 0 ? 14 : 10) * u,
              fontFamily: marca.fuenteTexto,
              fontWeight: 500,
              fontSize: 40 * u,
              lineHeight: 1.28,
              color: marca.colores.texto,
              opacity: Math.min(1, p * 1.6),
              transform: `translateY(${(1 - p) * 14 * u}px)`,
            }}
          >
            {linea}
          </div>
        );
      })}
    </div>
  );
};

/** Subtítulos por páginas de hasta 5 palabras, cortadas en pausas y signos, con la palabra activa en el acento. */
const Subtitulos: React.FC<{ palabras: TimedWord[] }> = ({ palabras }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  if (!palabras.length) return null;
  const paginas: TimedWord[][] = [];
  let actual: TimedWord[] = [];
  for (const w of palabras) {
    const previa = actual[actual.length - 1];
    // Hasta 5 palabras; antes, en una coma, un punto o una pausa, si ya hay 3. Así la página es una frase
    // que se lee, no un pedazo cortado a mitad de idea.
    const corte = actual.length >= 3 && (w.start - previa.end > 6 || /[,.?!;:]$/.test(previa.text));
    if (actual.length && (actual.length >= 5 || corte)) {
      paginas.push(actual);
      actual = [];
    }
    actual.push(w);
  }
  paginas.push(actual);
  // Una página que se va antes de poder leerse (readingHold, kb/02) se junta con la siguiente, hasta 9 palabras.
  for (let i = 0; i < paginas.length - 1; ) {
    const p = paginas[i];
    const dura = paginas[i + 1][0].start - p[0].start;
    if (dura < readingHold(p.length) && p.length + paginas[i + 1].length <= 9) paginas.splice(i, 2, [...p, ...paginas[i + 1]]);
    else i++;
  }
  const pagina = paginas.find((p) => frame < p[p.length - 1].end + 2) ?? paginas[paginas.length - 1];
  return (
    <div style={{ position: "absolute", left: 72 * u, right: 72 * u, top: SUBS_Y * u }}>
      <KaraokeCaption words={pagina} size={60} />
    </div>
  );
};

const Progreso: React.FC<{ total: number }> = ({ total }) => {
  const frame = useCurrentFrame();
  const { u, ancho } = useEscala();
  // Progreso en tiempo real: avance lineal, como el reloj del video (kb/01 lo permite solo aquí).
  // motion-lint-disable AI-01
  const p = interpolate(frame, [0, total], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <div style={{ position: "absolute", top: PROGRESO_Y * u, left: 72 * u, width: (ancho - 144 * u) * p, height: 6 * u, borderRadius: 3 * u, background: marca.colores.texto, opacity: 0.5 }} />;
};

const Gancho: React.FC<{ lineas: string[]; resaltar: string[] }> = ({ lineas, resaltar }) => {
  const { u } = useEscala();
  const largo = Math.max(...lineas.map((l) => l.length));
  const size = Math.max(60, Math.min(78, Math.floor(936 / (largo * 0.56))));
  return (
    <div style={{ position: "absolute", left: 72 * u, right: 72 * u, top: GANCHO_Y * u }}>
      <MaskTitle lines={lineas} highlight={sinSignos(resaltar)} size={size} delay={2} />
    </div>
  );
};

const Cierre: React.FC<{ handle: string }> = ({ handle }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  const nombre = arrive(frame, 2, 16, "arriveSoft");
  const ia = arrive(frame, 6, 14, "arriveSoft");
  const usuario = arrive(frame, 10, 12);
  return (
    <AbsoluteFill style={{ justifyContent: "center", padding: `0 ${72 * u}px` }}>
      <LogoMarca alto={120 * u} margen={40 * u} />
      {/* Nombre de la marca: la última palabra va en el acento (marca.json). */}
      <div style={{ fontFamily: marca.fuenteTitulo, fontWeight: 700, fontSize: tamNombre(132) * u, letterSpacing: "-0.025em", lineHeight: 1, whiteSpace: "nowrap" }}>
        <span style={{ display: "inline-block", color: marca.colores.texto, opacity: Math.min(1, nombre * 1.6), transform: `translateY(${(1 - nombre) * 40 * u}px)` }}>{NOMBRE.inicio}</span>{NOMBRE.inicio ? " " : ""}
        <span style={{ display: "inline-block", color: marca.colores.acento, opacity: Math.min(1, ia * 1.6), transform: `translateY(${(1 - ia) * 40 * u}px)` }}>{NOMBRE.final}</span>
      </div>
      <div
        style={{
          marginTop: 36 * u,
          fontFamily: marca.fuenteTexto,
          fontWeight: 500,
          fontSize: 54 * u,
          color: marca.colores.suave,
          opacity: Math.min(1, usuario * 1.8),
          transform: `translateY(${(1 - usuario) * 18 * u}px)`,
        }}
      >
        {handle}
      </div>
    </AbsoluteFill>
  );
};

/** Todo lo de la clase sale junto antes del cierre: salida corta con curva -in (AI-05). */
const Salida: React.FC<{ en: number; children: React.ReactNode }> = ({ en, children }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  const s = leave(frame, en, 14, "leaveSoft");
  return <AbsoluteFill style={{ opacity: 1 - s, transform: `translateY(${-s * 30 * u}px)` }}>{children}</AbsoluteFill>;
};

export const ClipClase: React.FC<PropsClipClase> = (props) => {
  const { voz_f, gancho, resaltar, palabras, insertos, video, pip, handle, cara } = props;
  return (
    <AbsoluteFill style={{ background: marca.colores.fondo }}>
      {/* Salida escalonada (AI-02, V-02): primero los subtítulos, luego la pantalla, al final el gancho. */}
      <Salida en={voz_f - 10}>
        {props.presentador ? null : <Pantalla {...props} />}
        <Cara video={video} pip={pip} lugar={cara} congelar={props.congelar_cara} grande={props.presentador} tomas={props.tomas} cifras={insertos.map((x) => [x.f, x.hasta] as [number, number])} />
        {insertos.map((x, i) => (
          <Sequence key={i} from={x.f} durationInFrames={x.hasta - x.f} layout="none">
            <Inserto arriba={x.arriba} abajo={x.abajo} resaltar={x.resaltar} dur={x.hasta - x.f} lugar={props.insertos_lugar} cuerpo={x.cuerpo} heroe={props.presentador} />
          </Sequence>
        ))}
      </Salida>
      <Salida en={voz_f - 16}>
        <Subtitulos palabras={palabras} />
      </Salida>
      <Salida en={voz_f - 4}>
        <Gancho lineas={gancho} resaltar={resaltar} />
        <Progreso total={voz_f} />
      </Salida>
      <Sequence from={voz_f + 6}>
        <Cierre handle={handle} />
      </Sequence>
      <Look grain={0.05} vignette={0.12} />
    </AbsoluteFill>
  );
};

export const clipClase = definir({
  id: "Plantilla-ClipClase",
  fuente: "remaster-clases/clips_redes.json (clips para redes de clases en vivo)",
  resumen: "Clip vertical de una clase en vivo: gancho arriba, pantalla reencuadrada con la cara en PiP, subtítulos por palabra y cierre de marca.",
  cuando: "Recortes de 30 a 90 s de una clase o transmisión con pantalla compartida, para Reels, TikTok, Shorts y LinkedIn.",
  schema: zPropsClipClase,
  componente: ClipClase,
  defaultProps: zPropsClipClase.parse({}),
  duracion: (p: PropsClipClase) => p.voz_f + 6 + CIERRE_F,
  formatos: ["vertical"],
});
