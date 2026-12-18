import { AbsoluteFill, Img, OffthreadVideo, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { cuadros } from "../../lib/formatos";
import { arrive, leave, staggerDelay, tween } from "../../lib/motion";
import { definir, resolverMedia } from "../base";
import { fragmentar, type Fragmento, type PalabraDicha } from "../glosario-hibrido/fragmentos";
import { zMarca, type Marca } from "../glosario-hibrido/GlosarioHibrido";
import {
  ANCHO,
  CAJA_HEROE,
  CHIP_ALTO,
  FRANJA_SUBTITULOS,
  PLACA_HEROE,
  SUBTITULO_ALTO,
  TOMAS_MAX,
  TOMAS_MIN,
  validarTiempos,
  ZONA_SEGURA,
  ZONA_TITULO,
} from "./geometria";

/**
 * Plantilla `presentacion-bambu`: Reel vertical donde el panda Bambú se presenta solo.
 * Tomas con alfa dentro de la caja héroe (800x1100) siempre sobre su placa `acentoClaro`; entre toma y toma,
 * un plano de solo texto; subtítulos por palabra en lima sobre placa (solo mientras hay toma) y chip "BAMBÚ"
 * la primera vez; nombre letra a letra, cuenta y cierre de marca.
 *
 * Transiciones (3 tipos en toda la pieza): corte seco (arranque y plano a toma), placa que sube con la toma
 * que entra y sale hacia la derecha, y máscara de texto que sube palabra a palabra. Sin degradados, brillo ni
 * desenfoques. Todo alineado a la izquierda. Sale muda: `scripts/master.sh --audio` une la voz después.
 * La marca llega por props (`zMarca`), sin valores por defecto en el esquema.
 */

const zTramo = {
  inicio: z.number().min(0).describe("segundos"),
  fin: z.number().min(0).describe("segundos"),
};

export const zToma = z.object({
  gesto: z.string().min(1).describe("gesto del catálogo (formato.md): entra-saluda, explica, remata…"),
  video: z.string().default("").describe("clip con alfa (webm/mov) en public/ o URL"),
  imagen: z.string().default("").describe("imagen fija del panda con alfa: plan B si no hay video"),
  ...zTramo,
});
export type Toma = z.infer<typeof zToma>;

export const schema = z
  .object({
    marca: zMarca,
    duracionS: z.number().min(1).describe("segundos totales de la pieza"),
    palabras: z
      .array(z.object({ word: z.string(), start: z.number().min(0), end: z.number().min(0) }))
      .describe("palabras de Bambú con tiempos en segundos"),
    tomas: z.array(zToma).min(TOMAS_MIN).max(TOMAS_MAX),
    textos: z.object({
      nombre: z.string().min(1).describe("nombre que entra letra a letra con la primera toma"),
      planos: z.array(z.object({ texto: z.string().min(1), ...zTramo })).describe("planos de solo texto entre tomas"),
      cuenta: z.string().min(1).describe("cuenta de Instagram; llega por props"),
      cierre: z.string().min(1).describe("cierre de marca"),
    }),
  })
  .superRefine((p, ctx) => {
    for (const m of validarTiempos(p)) {
      ctx.addIssue({ code: "custom", message: m.mensaje, path: m.campo.split(".").map((s) => (/^\d+$/.test(s) ? Number(s) : s)) });
    }
    p.tomas.forEach((t, i) => {
      if (t.video === "" && t.imagen === "") ctx.addIssue({ code: "custom", message: "una toma necesita video o imagen", path: ["tomas", i, "video"] });
    });
    if (p.duracionS < Math.max(...p.tomas.map((t) => t.fin), 0)) {
      ctx.addIssue({ code: "custom", message: "la duración no alcanza la última toma", path: ["duracionS"] });
    }
  });
type Props = z.infer<typeof schema>;

const u = (px: number, ancho: number) => (px * ancho) / ANCHO;
const titulos = (m: Marca) => `"${m.fuentes.titulo}", sans-serif`;
const cuerpo = (m: Marca) => `"${m.fuentes.cuerpo}", sans-serif`;
const mono = (m: Marca) => `"${m.fuentes.mono}", monospace`;

/** Una toma: la placa sube 12 f, la toma entra 4 f después y sale en 6 f hacia la derecha. Cuadro local. */
const TomaHeroe: React.FC<{ toma: Toma; marca: Marca; ancho: number; durF: number }> = ({ toma, marca, ancho, durF }) => {
  const f = useCurrentFrame();
  const placa = arrive(f, 0, 12, "arriveSoft");
  const entra = arrive(f, 4, 12, "arriveSoft");
  const sale = leave(f, durF - 6, 6, "leave");
  const deriva = tween(f, 0, durF, "glide");
  const w = u(CAJA_HEROE.x1 - CAJA_HEROE.x0, ancho);
  const estilo: React.CSSProperties = { width: "100%", height: "100%", objectFit: "contain", objectPosition: "center bottom" };
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: u(PLACA_HEROE.x0, ancho),
          top: u(PLACA_HEROE.y0, ancho),
          width: w,
          height: u(PLACA_HEROE.y1 - PLACA_HEROE.y0, ancho),
          background: marca.acentoClaro,
          borderRadius: u(24, ancho),
          opacity: placa * (1 - sale),
          transform: `translateY(${(1 - placa) * u(40, ancho)}px) translateX(${sale * u(60, ancho)}px)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: u(CAJA_HEROE.x0, ancho),
          top: u(CAJA_HEROE.y0, ancho),
          width: w,
          height: u(CAJA_HEROE.y1 - CAJA_HEROE.y0, ancho),
          opacity: entra * (1 - sale),
          transform: `translateX(${sale * u(60, ancho)}px)`,
        }}
      >
        {toma.video === "" ? (
          <Img src={resolverMedia(toma.imagen)} style={{ ...estilo, transform: `scale(${1 + 0.03 * deriva})`, transformOrigin: "50% 100%" }} />
        ) : (
          <OffthreadVideo src={resolverMedia(toma.video)} transparent muted style={estilo} />
        )}
      </div>
    </>
  );
};

/** Subtítulo por palabra en lima sobre placa del fondo; el chip BAMBÚ solo la primera vez. Cuadro global. */
const Subtitulo: React.FC<{ frag: Fragmento; marca: Marca; ancho: number; conChip: boolean }> = ({ frag, marca, ancho, conChip }) => {
  const f = useCurrentFrame();
  const entra = arrive(f, cuadros(frag.inicio), 4, "arriveGentle");
  const dichas = frag.palabras.filter((p) => f >= cuadros(p.start)).length;
  return (
    <div
      style={{
        position: "absolute",
        left: u(FRANJA_SUBTITULOS.x0, ancho),
        top: u(FRANJA_SUBTITULOS.y1 - SUBTITULO_ALTO, ancho),
        maxWidth: u(FRANJA_SUBTITULOS.x1 - FRANJA_SUBTITULOS.x0, ancho),
        opacity: entra,
        transform: `translateY(${(1 - entra) * u(12, ancho)}px)`,
      }}
    >
      <div style={{ position: "absolute", inset: 0, background: marca.fondo, opacity: 0.82, borderRadius: u(12, ancho) }} />
      <div
        style={{
          position: "relative",
          padding: `${u(16, ancho)}px ${u(24, ancho)}px`,
          fontFamily: cuerpo(marca),
          fontWeight: 600,
          fontSize: u(52, ancho),
          lineHeight: `${u(60, ancho)}px`,
          color: marca.acento,
        }}
      >
        {frag.palabras.map((p, i) => (
          <span key={i} style={{ visibility: i < dichas ? "visible" : "hidden" }}>
            {p.word}
            {i < frag.palabras.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
      {conChip ? (
        <div
          style={{
            position: "absolute",
            left: u(24, ancho),
            top: -u(CHIP_ALTO + 6, ancho),
            height: u(CHIP_ALTO, ancho),
            padding: `0 ${u(20, ancho)}px`,
            display: "flex",
            alignItems: "center",
            background: marca.acento,
            color: marca.fondo,
            borderRadius: 999,
            fontFamily: mono(marca),
            fontWeight: 700,
            fontSize: u(28, ancho),
          }}
        >
          BAMBÚ
        </div>
      ) : null}
    </div>
  );
};

/** Nombre letra a letra: cada letra sube desde una máscara, con escalonado no lineal. Cuadro local de la toma. */
const Nombre: React.FC<{ texto: string; marca: Marca; ancho: number; durF: number }> = ({ texto, marca, ancho, durF }) => {
  const f = useCurrentFrame();
  const letras = [...texto];
  const sale = leave(f, durF - 6, 6, "leave");
  return (
    <div
      style={{
        position: "absolute",
        left: u(ZONA_TITULO.x0, ancho),
        top: u(ZONA_TITULO.y0, ancho),
        height: u(ZONA_TITULO.y1 - ZONA_TITULO.y0, ancho),
        display: "flex",
        overflow: "hidden",
        opacity: 1 - sale,
        fontFamily: titulos(marca),
        fontWeight: 700,
        fontSize: u(124, ancho),
        lineHeight: `${u(134, ancho)}px`,
        letterSpacing: u(-3, ancho),
        color: marca.texto,
      }}
    >
      {letras.map((l, i) => {
        const k = arrive(f, 6 + staggerDelay(i, letras.length, 14), 10, "arrive");
        return (
          <span key={i} style={{ display: "inline-block", transform: `translateY(${(1 - k) * 105}%)` }}>
            {l}
          </span>
        );
      })}
    </div>
  );
};

/** Plano de solo texto: cada palabra sube desde su máscara, alineado a la izquierda. Cuadro local. */
const PlanoTexto: React.FC<{ texto: string; marca: Marca; ancho: number; durF: number }> = ({ texto, marca, ancho, durF }) => {
  const f = useCurrentFrame();
  const palabras = texto.split(" ");
  const sale = leave(f, durF - 5, 5, "leave");
  const retardos = [0, 5, 9, 14];
  return (
    <AbsoluteFill style={{ background: marca.fondo }}>
      <div
        style={{
          position: "absolute",
          left: u(ZONA_SEGURA.x0, ancho),
          top: u(760, ancho),
          width: u(ZONA_SEGURA.x1 - ZONA_SEGURA.x0, ancho),
          opacity: 1 - sale,
          transform: `translateX(${-sale * u(24, ancho)}px)`,
          fontFamily: titulos(marca),
          fontWeight: 700,
          fontSize: u(176, ancho),
          lineHeight: 0.96,
          letterSpacing: u(-5, ancho),
          color: marca.texto,
        }}
      >
        {palabras.map((p, i) => {
          const k = arrive(f, 2 + (retardos[i % 4] ?? 0) + Math.floor(i / 4) * 14, 9 + (i % 3) * 2, "arriveSoft");
          return (
            <div key={i} style={{ overflow: "hidden", paddingBottom: u(18, ancho) }}>
              <div style={{ transform: `translateY(${(1 - k) * 105}%)` }}>{p}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** Cuenta y cierre de marca en la zona de título durante la toma final. Cuadro local de la toma. */
const Cierre: React.FC<{ cuenta: string; cierre: string; marca: Marca; ancho: number; durF: number }> = ({ cuenta, cierre, marca, ancho, durF }) => {
  const f = useCurrentFrame();
  const k1 = arrive(f, 22, 14, "arriveSoft");
  const k2 = arrive(f, Math.max(40, durF - 56), 12, "arriveSoft");
  const fila = (k: number): React.CSSProperties => ({ opacity: k, transform: `translateY(${(1 - k) * u(24, ancho)}px)` });
  return (
    <div style={{ position: "absolute", left: u(ZONA_TITULO.x0, ancho), top: u(ZONA_TITULO.y0, ancho), width: u(ZONA_TITULO.x1 - ZONA_TITULO.x0, ancho) }}>
      <div style={{ ...fila(k1), fontFamily: mono(marca), fontWeight: 700, fontSize: u(60, ancho), lineHeight: `${u(68, ancho)}px`, color: marca.texto }}>{cuenta}</div>
      <div style={{ ...fila(k2), marginTop: u(8, ancho), fontFamily: titulos(marca), fontWeight: 700, fontSize: u(56, ancho), lineHeight: `${u(64, ancho)}px`, color: marca.texto }}>{cierre}</div>
    </div>
  );
};

export const PresentacionBambu: React.FC<Props> = ({ marca, palabras, tomas, textos }) => {
  const { width } = useVideoConfig();
  const f = useCurrentFrame();
  const enTomas = [...tomas].sort((a, b) => a.inicio - b.inicio);
  const primera = enTomas[0];
  const ultima = enTomas[enTomas.length - 1];
  // Subtítulos solo mientras hay toma: se recortan al tramo de la toma que los contiene.
  const frags = fragmentar(palabras.map((p): PalabraDicha => ({ ...p, quien: "bambu" })))
    .map((fr) => {
      const t = enTomas.find((x) => fr.inicio >= x.inicio && fr.inicio < x.fin);
      return t ? { ...fr, fin: Math.min(fr.fin, t.fin - 0.2) } : null;
    })
    .filter((fr): fr is Fragmento => fr !== null && fr.fin > fr.inicio);
  return (
    <AbsoluteFill style={{ background: marca.fondo }}>
      {textos.planos.map((q, i) => {
        const dur = cuadros(q.fin) - cuadros(q.inicio);
        return (
          <Sequence key={`p${i}`} from={cuadros(q.inicio)} durationInFrames={dur} layout="none">
            <PlanoTexto texto={q.texto} marca={marca} ancho={width} durF={dur} />
          </Sequence>
        );
      })}
      {enTomas.map((t, i) => {
        const dur = cuadros(t.fin) - cuadros(t.inicio);
        return (
          <Sequence key={`t${i}`} from={cuadros(t.inicio)} durationInFrames={dur} layout="none">
            <TomaHeroe toma={t} marca={marca} ancho={width} durF={dur} />
            {t === primera ? <Nombre texto={textos.nombre} marca={marca} ancho={width} durF={dur} /> : null}
            {t === ultima ? <Cierre cuenta={textos.cuenta} cierre={textos.cierre} marca={marca} ancho={width} durF={dur} /> : null}
          </Sequence>
        );
      })}
      {frags.map((fr, i) =>
        f >= cuadros(fr.inicio) && f < cuadros(fr.fin) ? <Subtitulo key={i} frag={fr} marca={marca} ancho={width} conChip={i === 0} /> : null,
      )}
    </AbsoluteFill>
  );
};

const FRASE = (texto: string, desde: number, paso = 0.34) =>
  texto.split(" ").map((word, i) => ({ word, start: desde + i * paso, end: desde + i * paso + paso - 0.04 }));

export const presentacionBambu = definir({
  id: "Plantilla-PresentacionBambu",
  fuente: "pedido de El Máster IA (2026-11-12): presentación de Bambú para Instagram, con caja héroe",
  resumen: "Reel vertical donde el panda Bambú se presenta: caja héroe con sus tomas, planos de texto entre tomas, cuenta y cierre.",
  cuando: "Presentar una mascota o personaje de marca en Instagram con tomas con alfa (o imágenes fijas de plan B).",
  schema,
  componente: PresentacionBambu,
  // Guion real de muestra; en producción marca, cuenta, tiempos y rutas llegan por --props.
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
    duracionS: 18,
    palabras: [
      ...FRASE("¡Hola! Soy Bambú.", 0.8),
      ...FRASE("Soy un panda hecho con IA. Te explico la inteligencia artificial fácil, como en la tienda del barrio.", 4.2, 0.4),
      ...FRASE("Una idea por video.", 12.1),
      ...FRASE("Sígueme en El Máster IA.", 13.6),
    ],
    tomas: [
      { gesto: "entra-saluda", video: "medios/acento-ejemplo/persona.webm", imagen: "marca/panda.png", inicio: 0, fin: 3 },
      { gesto: "explica", video: "", imagen: "marca/panda.png", inicio: 4, fin: 12 },
      { gesto: "remata", video: "", imagen: "marca/panda.png", inicio: 13, fin: 18 },
    ],
    textos: {
      nombre: "BAMBÚ",
      planos: [
        { texto: "IA sin enredos", inicio: 3, fin: 4 },
        { texto: "Una idea por video", inicio: 12, fin: 13 },
      ],
      cuenta: "@elmasteria",
      cierre: "El Máster IA",
    },
  },
  duracion: (p) => cuadros(p.duracionS),
  formatos: ["vertical"],
});
