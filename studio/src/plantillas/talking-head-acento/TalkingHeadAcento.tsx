import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { ChatMock } from "../../components/presets/ChatMock";
import { MemeTroquel } from "../../components/presets/MemeTroquel";
import { CountUp } from "../../components/presets/CountUp";
import { Pill } from "../../components/presets/Pill";
import { PunchIn, type Punch } from "../../components/presets/PunchIn";
import { ScreenFrame, type ZonaZoom } from "../../components/presets/ScreenFrame";
import { SerifAccentCaption } from "../../components/presets/SerifAccentCaption";
import { SfxLayer } from "../../components/presets/SfxLayer";
import { StickerTroquel } from "../../components/presets/StickerTroquel";
import { TextoDetras } from "../../components/presets/TextoDetras";
import { VideoToPhone } from "../../components/presets/VideoToPhone";
import { useEscala, useZonasSeguras } from "../../lib/escala";
import { arrive, leave, mix } from "../../lib/motion";
import { planSfx } from "../../lib/sfxAuto";
import { marca } from "../../marca/marca";
import { maskWipeClip } from "../../transitions";
import { definir } from "../base";
import { MediaPanel } from "../talking-head-insertos/comun";
import { propsEjemplo } from "./ejemplo";
import { esquema, type Inserto, type PropsAcento, validarAcento } from "./esquema";
import { construirEventos, duracionAcento, FPS, T, type LineaDeTiempo } from "./eventos";

/**
 * Plantilla-TalkingHeadAcento (rama feat/plantilla-talking-head-acento). Talking head de Alexander con el formato
 * de edición de tres reels de referencia (R1, R2, R3),
 * traducido a la marca de El Máster IA. Se replica la técnica; nada del material, la voz, los textos, la paleta
 * crema/granate, las fuentes ni los memes de la creadora.
 *
 * Capas, de abajo arriba:
 *  1. Presentador con su voz + zooms secos (~1,12, uno cada 4–7 s, con zoom out) — `PunchIn`.
 *  2. Texto detrás de la persona (`TextoDetras`): video → palabra gigante lima recortada con la máscara de la persona
 *     (PNG por cuadro). La persona que se ve es el MISMO video base: no hay segunda copia que cambie el color.
 *  3. Video a teléfono (`VideoToPhone` + `ChatMock`), captura de pantalla (`ScreenFrame`) y contador (`CountUp`).
 *  4. Stickers y emojis troquelados (`StickerTroquel`), memes (`MemeTroquel`), pill fija (`Pill`) y subtítulo con acento serif (`SerifAccentCaption`).
 *  5. Efectos de sonido (`SfxLayer`): uno por CADA evento de las capas anteriores, colocado solo.
 *
 * Una sola lista de eventos (`eventos.ts`) manda las animaciones y el sonido, así que ninguna aparición queda muda.
 * Zonas seguras 9:16 (lib/zonas.ts): nada en los 250 px de arriba, nada desde y = 1500 salvo el subtítulo (1380–1440),
 * columna derecha de 120 px libre.
 */

type Props = PropsAcento;
const cu = (s: number) => Math.round(s * FPS);

const Presentador: React.FC<{ p: Props; texto: string; fondo: string; linea: LineaDeTiempo }> = ({ p, texto, linea }) => {
  const cx = p.rostro.x + p.rostro.w / 2;
  const cy = p.rostro.y + p.rostro.h * 0.55;
  // Zoom in seco en el golpe; el zoom out vuelve al plano abierto con un snap de 4 f.
  const punches: Punch[] = linea.zooms.flatMap((z) => [
    { at: z.at, scale: z.escala, ox: cx, oy: cy, dur: 0 },
    { at: z.at + z.hold, scale: 1, dur: 4 },
  ]);
  const conMatte = p.matte !== "";
  return (
    <PunchIn punches={punches}>
      <MediaPanel src={p.media} tipo="persona" fondo={marca.colores.superficie} tinta={texto} etiqueta="presentador · sin media" />
      {p.textosDetras.map((t, k) => (
        <Sequence key={`td-${k}`} from={cu(t.at)} durationInFrames={cu(t.duracion)} name={`texto detrás ${t.texto}`}>
          <TextoDetras
            texto={t.texto}
            dur={cu(t.duracion)}
            y={t.y}
            conMatte={conMatte}
            mascara={conMatte ? { dir: p.matte, desde: cu(t.at) } : undefined}
            rostro={p.rostro}
            colorTexto={p.colores.acento}
          />
        </Sequence>
      ))}
    </PunchIn>
  );
};

/** Capa de un inserto a cuadro completo: entra con el wipe diagonal de `maskWipe` y sale con `leave`. */
const CapaInserto: React.FC<{ dur: number; children: React.ReactNode }> = ({ dur, children }) => {
  const f = useCurrentFrame();
  const { u } = useEscala();
  const e = arrive(f, 0, T.insertoEntra, "snap");
  const s = leave(f, dur - T.insertoSale, T.insertoSale, "leaveSoft");
  return (
    <AbsoluteFill style={{ clipPath: e < 1 ? maskWipeClip(e) : undefined, opacity: 1 - s, transform: `translateX(${-s * 36 * u}px)` }}>{children}</AbsoluteFill>
  );
};

const Captura: React.FC<{ i: Inserto; dur: number; fondo: string; texto: string; acento: string }> = ({ i, dur, fondo, texto, acento }) => {
  const { u } = useEscala();
  const z = useZonasSeguras();
  const w = (z.contenido.w) / u;
  const top = 350;
  const h = z.subtituloDesde / u - 20 - top;
  const zonas: ZonaZoom[] = i.zonas.map((zz) => ({
    x: zz.x * w,
    y: zz.y * h,
    w: zz.w * w,
    h: zz.h * h,
    at: cu(zz.en),
    curva: "arriveSoft",
    anotacion: zz.nota ? "rect" : undefined,
    nota: zz.nota || undefined,
  }));
  return (
    <CapaInserto dur={dur}>
      <AbsoluteFill style={{ background: fondo }} />
      <div style={{ position: "absolute", left: z.contenido.x, top: top * u }}>
        <ScreenFrame ancho={w} alto={h} zonas={zonas} entrada={false} radio={28} colorAnotacion={acento} colorNota={acento}>
          <MediaPanel src={i.media} tipo="pantalla" fondo={marca.colores.superficie} tinta={texto} etiqueta="captura · sin media" />
        </ScreenFrame>
      </div>
      {i.titulo ? <Pill variante="top" texto={i.titulo} tono="acento" size={40} delay={4} exitAt={dur - 12} colorAcento={acento} /> : null}
    </CapaInserto>
  );
};

const Contador: React.FC<{ i: Inserto; dur: number; fondo: string }> = ({ i, dur, fondo }) => {
  const f = useCurrentFrame();
  const { u, ancho } = useEscala();
  const e = arrive(f, 0, T.insertoEntra, "arriveSoft");
  const s = leave(f, dur - T.insertoSale, T.insertoSale, "leaveSoft");
  const cifra = `${i.prefijo}${i.valor.toLocaleString("es-CO")}${i.sufijo}`;
  // CountUp pinta la cifra a 260 u; una cifra larga se reduce para no salirse de la tarjeta de 840 u.
  const escala = Math.min(1, (840 - 120) / (cifra.length * 0.6 * 260));
  return (
    <AbsoluteFill style={{ opacity: 1 - s }}>
      <AbsoluteFill style={{ background: `${fondo}8c`, opacity: Math.min(1, e / 0.5) }} />
      <div
        style={{
          position: "absolute",
          left: ancho / 2 - 420 * u,
          top: 820 * u,
          width: 840 * u,
          height: 520 * u,
          borderRadius: 28 * u,
          background: marca.colores.superficie,
          boxShadow: `inset 0 0 0 ${1.5 * u}px ${marca.colores.linea}, 0 ${24 * u}px ${56 * u}px ${marca.colores.sombraCalida}cc`,
          padding: `${70 * u}px ${60 * u}px`,
          opacity: Math.min(1, e / 0.6),
          transform: `translateY(${((1 - e) * 60 + s * 16) * u}px) scale(${mix(e, 0.94, 1)})`,
          filter: `blur(${((1 - e) * 8 + s * 6) * u}px)`,
        }}
      >
        <div style={{ transform: `scale(${escala})`, transformOrigin: "0% 0%" }}>
          <CountUp to={i.valor} prefix={i.prefijo} suffix={i.sufijo} label={i.titulo} delay={T.contadorRetardo} duration={T.contadorDuracion} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

const ChatTelefono: React.FC<{ i: Inserto; dur: number; acento: string }> = ({ i, dur, acento }) => {
  const { u } = useEscala();
  const z = useZonasSeguras();
  // Debajo del teléfono (borde superior en 270 u, alto 747 u): hay 22 u de aire y la tarjeta termina antes del subtítulo.
  const top = z.arriba / u + 20 + 747 + 22;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: top * u }}>
      <ChatMock
        titulo={i.chat.titulo}
        mensajes={i.chat.mensajes.map((m) => ({ quien: m.quien, texto: m.texto, at: cu(m.en) }))}
        entraEn={T.chatEntraTras}
        dur={dur - (T.chatSaleAntes - T.insertoSale)}
        colorAcento={acento}
      />
    </div>
  );
};

export const TalkingHeadAcento: React.FC<Props> = (p) => {
  const { fps } = useVideoConfig();
  const problemas = validarAcento(p);
  if (problemas.length) throw new Error(`Plantilla-TalkingHeadAcento: ${problemas.join(" · ")}`);

  const fondo = p.colores.fondo ?? marca.colores.fondo;
  const texto = p.colores.texto ?? marca.colores.texto;
  const acento = p.colores.acento ?? marca.colores.acento;
  const linea = construirEventos(p);
  const plan = planSfx(linea.eventos, {
    fps,
    palabras: p.palabras.map((w) => ({ start: cu(w.start), end: cu(w.end) })),
    nivelDb: p.sfx.nivelDb,
  });

  const base = <Presentador p={p} texto={texto} fondo={fondo} linea={linea} />;

  return (
    <AbsoluteFill style={{ backgroundColor: fondo, overflow: "hidden" }}>
      {linea.telefonos.length ? <VideoToPhone ventanas={linea.telefonos.map(([a, b]) => [a, b - T.telefono])}>{base}</VideoToPhone> : base}

      {p.insertos.map((i, k) => {
        const f0 = cu(i.at);
        const dur = cu(i.at + i.duracion) - f0;
        return (
          <Sequence key={`in-${k}`} from={f0} durationInFrames={dur} name={`${i.tipo} ${k + 1}`}>
            {i.tipo === "captura" ? (
              <Captura i={i} dur={dur} fondo={fondo} texto={texto} acento={acento} />
            ) : i.tipo === "contador" ? (
              <Contador i={i} dur={dur} fondo={fondo} />
            ) : (
              <ChatTelefono i={i} dur={dur} acento={acento} />
            )}
          </Sequence>
        );
      })}

      {p.stickers.map((s, k) => (
        <Sequence key={`st-${k}`} from={cu(s.at)} durationInFrames={cu(s.duracion)} name={`sticker ${k + 1}`}>
          <StickerTroquel src={s.src} dur={cu(s.duracion)} lado={s.lado} y={s.y} ancho={s.ancho} giro={s.giro} colorTroquel={acento} />
        </Sequence>
      ))}

      {p.emojis.map((s, k) => (
        <Sequence key={`em-${k}`} from={cu(s.at)} durationInFrames={cu(s.duracion)} name={`emoji ${k + 1}`}>
          <StickerTroquel src={s.src} dur={cu(s.duracion)} lado={s.lado} y={s.y} ancho={s.ancho} giro={s.giro} colorTroquel={acento} />
        </Sequence>
      ))}

      {p.memes.map((s, k) => (
        <Sequence key={`me-${k}`} from={cu(s.at)} durationInFrames={cu(s.duracion)} name={`meme ${k + 1}`}>
          <MemeTroquel src={s.src} dur={cu(s.duracion)} lado={s.lado} y={s.y} ancho={s.ancho} giro={s.giro} clip={s.clip ? cu(s.clip) : undefined} colorTroquel={acento} />
        </Sequence>
      ))}

      {linea.pills.map(([a, b], k) => (
        <Sequence key={`pl-${k}`} from={a} durationInFrames={b - a} name="pill fija">
          <Pill variante="top" texto={p.pill} tono="claro" size={40} delay={k === 0 ? T.pillInicio : 3} exitAt={b - a - T.pillSale} colorAcento={acento} />
        </Sequence>
      ))}

      <SerifAccentCaption frases={linea.frases} claves={p.claves} colorTexto={texto} colorAcento={acento} />

      <SfxLayer plan={plan} activo={p.sfx.activo} />
    </AbsoluteFill>
  );
};

export const talkingHeadAcento = definir({
  id: "Plantilla-TalkingHeadAcento",
  fuente:
    "referentes/fichas/Plantilla-TalkingHeadAcento.md · 3 reels de referencia medidos (R1, R2, R3)",
  resumen:
    "Alexander a cámara con subtítulo de acento serif lima, palabra gigante detrás de la persona, stickers troquelados, video que se encoge a teléfono con chat y zooms secos, con un efecto de sonido en cada evento.",
  cuando:
    "Editar un crudo tuyo hablando a cámara (con su transcripción por palabras) al estilo de los reels con acento serif: subtítulo de 1–4 palabras, texto detrás, stickers de herramientas y de Bambú, insertos y zooms, con el sonido puesto solo.",
  schema: esquema,
  componente: TalkingHeadAcento,
  defaultProps: propsEjemplo(),
  duracion: duracionAcento,
  formatos: ["vertical"],
});
