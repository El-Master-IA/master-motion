import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { ChatInputTyping, ChatMock, enviadoEn } from "../../components/presets/ChatMock";
import { SerifAccentCaption } from "../../components/presets/SerifAccentCaption";
import { MemeTroquel } from "../../components/presets/MemeTroquel";
import { StickerTroquel } from "../../components/presets/StickerTroquel";
import { TextoDetras } from "../../components/presets/TextoDetras";
import { VideoToPhone } from "../../components/presets/VideoToPhone";
import { useEscala } from "../../lib/escala";
import { golpesDe } from "../../lib/frases";
import { arrive } from "../../lib/motion";
import { marca } from "../../marca/marca";
import { palabrasDeGuion } from "../../plantillas/talking-head-acento/ejemplo";
import { MediaPanel } from "../../plantillas/talking-head-insertos/comun";

/**
 * Escenas de muestra de los presets de la plantilla talking-head-acento (SerifAccentCaption, TextoDetras,
 * StickerTroquel, VideoToPhone, ChatMock). 1920×1080 a 30 fps como las demás del catálogo: los presets están
 * pensados para 9:16 (zonas de lib/zonas.ts) pero se adaptan; el reel completo se ve en Plantilla-TalkingHeadAcento.
 * Se registran desde `lote/index.ts`; duración y cuadro de still, en `presets.manifest.json`.
 */

const C = marca.colores;

/** Persona de maqueta con un leve vaivén, para que el zoom y el recorte tengan algo que tapar. */
const Persona: React.FC = () => {
  const f = useCurrentFrame();
  const { u } = useEscala();
  return (
    <AbsoluteFill style={{ transform: `translateX(${Math.sin(f / 22) * 6 * u}px)` }}>
      <MediaPanel src="" tipo="persona" fondo={C.superficie} tinta={C.texto} />
    </AbsoluteFill>
  );
};

/** Recorte opaco de la persona: lo que en la plantilla es el video RGBA del matte, encima del texto. */
const PersonaRecortada: React.FC = () => (
  <AbsoluteFill>
    <svg width="100%" height="100%" viewBox="0 0 100 150" preserveAspectRatio="xMidYMax meet" style={{ position: "absolute", inset: 0 }}>
      <circle cx={50} cy={50} r={17} fill="#1B2614" />
      <path d="M10 150 C 12 108, 26 92, 50 90 C 74 92, 88 108, 90 150 Z" fill="#1B2614" />
      <rect x={44} y={66} width={12} height={16} rx={5} fill="#1B2614" />
    </svg>
  </AbsoluteFill>
);

const Escenario: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: C.fondo }}>
    <AbsoluteFill style={{ background: `radial-gradient(70% 60% at 50% 30%, ${C.acento}14 0%, transparent 70%)` }} />
    {children}
  </AbsoluteFill>
);

const frases = golpesDe(palabrasDeGuion("Parece magia, pero son dos pasos y un truco.", 0.4), 30, 4, 9);

const EscenaSerifAccentCaption: React.FC = () => (
  <Escenario>
    <Persona />
    <SerifAccentCaption frases={frases} claves={["magia", "truco"]} size={72} />
  </Escenario>
);

/** Primera mitad con recorte (la persona tapa el texto); segunda sin recorte (fantasma con hueco sobre el rostro). */
const EscenaTextoDetras: React.FC = () => (
  <Escenario>
    <Sequence from={0} durationInFrames={75}>
      <Persona />
      <TextoDetras texto="Limpio" dur={75} conMatte y={0.3} />
      {/* El recorte de la persona va ENCIMA del texto. */}
      <PersonaRecortada />
    </Sequence>
    <Sequence from={75} durationInFrames={75}>
      <Persona />
      <TextoDetras texto="Limpio" dur={75} conMatte={false} y={0.3} />
    </Sequence>
  </Escenario>
);

const EscenaStickerTroquel: React.FC = () => (
  <Escenario>
    <Persona />
    <Sequence from={6} durationInFrames={70}>
      <StickerTroquel src="assets/stickers/ejemplo/panda-saludo.png" dur={70} lado="izq" y={0.5} />
    </Sequence>
    <Sequence from={66} durationInFrames={70}>
      <StickerTroquel src="assets/stickers/ejemplo/panda-llave.png" dur={70} lado="der" y={0.5} />
    </Sequence>
  </Escenario>
);

const EscenaMemeTroquel: React.FC = () => (
  <Escenario>
    <Persona />
    <Sequence from={6} durationInFrames={70}>
      <MemeTroquel src="medios/acento-ejemplo/presentador.mp4" dur={70} lado="izq" y={0.55} clip={60} />
    </Sequence>
    <Sequence from={66} durationInFrames={70}>
      <StickerTroquel src="assets/emojis/risa.png" dur={70} lado="der" y={0.55} ancho={240} />
    </Sequence>
  </Escenario>
);

const EscenaVideoToPhone: React.FC = () => (
  <Escenario>
    <VideoToPhone ventanas={[[30, 100]]}>
      <Persona />
    </VideoToPhone>
  </Escenario>
);

const mensajes = [
  { quien: "tu" as const, texto: "Hazme 20 clips con mi marca", at: 14 },
  { quien: "ia" as const, texto: "Listo: 20 clips en tu estilo.", at: 100 },
];

const EscenaChatMock: React.FC = () => {
  const f = useCurrentFrame();
  const { u, alto } = useEscala();
  const e = arrive(f, 0, 14, "arriveSoft");
  return (
    <Escenario>
      <div style={{ position: "absolute", left: 0, right: 0, top: alto / 2 - 160 * u, opacity: Math.min(1, e / 0.6) }}>
        <ChatMock mensajes={mensajes} dur={150} />
      </div>
      <div style={{ position: "absolute", left: 120 * u, bottom: 90 * u, width: 700 * u }}>
        <ChatInputTyping texto="Solo la caja que teclea" desde={20} hasta={enviadoEn({ quien: "tu", texto: "Solo la caja que teclea", at: 20 })} />
      </div>
    </Escenario>
  );
};

export const escenasAcento: Record<string, React.FC> = {
  SerifAccentCaption: EscenaSerifAccentCaption,
  TextoDetras: EscenaTextoDetras,
  StickerTroquel: EscenaStickerTroquel,
  MemeTroquel: EscenaMemeTroquel,
  VideoToPhone: EscenaVideoToPhone,
  ChatMock: EscenaChatMock,
};
