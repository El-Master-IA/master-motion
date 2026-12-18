import { useCurrentFrame } from "remotion";
import { arrive, leave, mix } from "../../lib/motion";
import { useEscala } from "../../lib/escala";
import type { TipoEvento } from "../../lib/sfxAuto";
import { cuadrosTecleo, ENVIO_TRAS, letrasVisibles } from "../../lib/tecleo";
import { marca } from "../../marca/marca";

/** Sonido por defecto: la tarjeta entra con `inserto-entra`; cada palabra tecleada, `chat-tecla`; al enviar, `chat-envia`; al llegar la respuesta, `chat-recibe`. */
export const sfxChatMock: TipoEvento[] = ["inserto-entra", "chat-tecla", "chat-envia", "chat-recibe", "inserto-sale"];

export type MensajeChat = {
  quien: "tu" | "ia";
  texto: string;
  /** Cuadro local en que empieza a teclearse (tu) o en que llega (ia). */
  at: number;
};

type InputProps = {
  texto: string;
  /** Cuadro local en que empieza a teclearse. */
  desde: number;
  /** Cuadro local en que se envía y la caja se vacía. */
  hasta: number;
  placeholder?: string;
  /** Tamaño del texto, px sobre 1080. */
  size?: number;
  colorTexto?: string;
  colorAcento?: string;
};

/**
 * ChatInputTyping — la caja de un chat que se escribe sola: letra a letra con curva de arranque y frenada
 * (`lib/tecleo.ts`, la misma cuenta con la que la plantilla pone un tick de teclado al empezar cada palabra) y
 * cursor que parpadea en pasos de 8 f. Al llegar `hasta` se envía: la caja vuelve a su placeholder.
 */
export const ChatInputTyping: React.FC<InputProps> = ({
  texto,
  desde,
  hasta,
  placeholder = "Escribe un mensaje…",
  size = 30,
  colorTexto = marca.colores.texto,
  colorAcento = marca.colores.acento,
}) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  const tecleando = frame >= desde && frame < hasta;
  const visibles = tecleando ? letrasVisibles(frame - desde, texto.length) : 0;
  const cursor = tecleando && Math.floor((frame - desde) / 8) % 2 === 0;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 14 * u,
        height: 64 * u,
        padding: `0 ${12 * u}px 0 ${24 * u}px`,
        borderRadius: 64 * u,
        background: marca.colores.fondo,
        boxShadow: `inset 0 0 0 ${1.5 * u}px ${marca.colores.linea}`,
        fontFamily: marca.fuenteTexto,
        fontSize: size * u,
        fontWeight: 500,
      }}
    >
      <span style={{ flex: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "clip", color: tecleando ? colorTexto : marca.colores.suave }}>
        {tecleando ? texto.slice(0, visibles) : placeholder}
        <span style={{ display: "inline-block", width: 3 * u, height: size * 0.9 * u, marginLeft: 3 * u, verticalAlign: "-0.12em", background: colorAcento, opacity: cursor ? 1 : 0 }} />
      </span>
      <span
        style={{
          width: 44 * u,
          height: 44 * u,
          borderRadius: "50%",
          background: colorAcento,
          display: "grid",
          placeItems: "center",
          opacity: tecleando ? 1 : 0.45,
        }}
      >
        <svg width={22 * u} height={22 * u} viewBox="0 0 24 24" fill="none" stroke={marca.colores.fondo} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 19V5M5 12l7-7 7 7" />
        </svg>
      </span>
    </div>
  );
};

type Props = {
  mensajes: MensajeChat[];
  titulo?: string;
  /** Ancho de la tarjeta, px sobre 1080. */
  ancho?: number;
  /** Alto de la tarjeta, px sobre 1080. */
  alto?: number;
  /** Cuadros que está a la vista (entrada y salida incluidas). Cuadro local: se monta dentro de un `Sequence`. */
  dur: number;
  /** Cuadro local en que entra la tarjeta (antes no se ve). */
  entraEn?: number;
  size?: number;
  colorAcento?: string;
};

/** Cuadro en que un mensaje `tu` se envía y pasa a ser burbuja (el mismo cuadro del evento `chat-envia`). */
export const enviadoEn = (m: MensajeChat) => m.at + cuadrosTecleo(m.texto.length) + ENVIO_TRAS;

/**
 * ChatMock — tarjeta de chat oscura que se escribe sola. Mensajes `tu`: se teclean en la caja de abajo y, al
 * enviarse, suben como burbuja; mensajes `ia`: llegan como burbuja con entrada suave. Solo se ven los últimos que
 * caben; los viejos se desvanecen por arriba.
 *
 * Técnica: la tarjeta entra con `arriveSoft` (14 f, sube 60 px y se enfoca) y sale con `leave` (8 f); cada burbuja
 * entra con `arrive` 10 f (sube 16 px, blur 6 → 0), la del usuario a la derecha en verde profundo y la del asistente a
 * la izquierda en la superficie oscura con filo. Superficie #10160C, línea #24301C, texto #F7FEE7, acento lima.
 *
 * Medido de: la referencia R1 (tarjeta tipo chat que teclea la lista 1–4 con cursor, sincronizada con la voz) e
 * la referencia R3 (ventana de chat con texto escrito letra a letra y respuesta). Sin nombres ni UI de terceros.
 */
export const ChatMock: React.FC<Props> = ({ mensajes, titulo = "Asistente", ancho = 840, alto = 320, dur, entraEn = 0, size = 28, colorAcento = marca.colores.acento }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  const entra = arrive(frame, entraEn, 14, "arriveSoft");
  const sale = leave(frame, dur - 8, 8, "leaveSoft");
  if (sale >= 1 || frame < entraEn) return null;

  // Burbujas que ya existen: las del asistente al llegar, las del usuario al enviarse.
  const burbujas = mensajes
    .map((m) => ({ m, desde: m.quien === "ia" ? m.at : enviadoEn(m) }))
    .filter((b) => frame >= b.desde)
    .slice(-3);
  const activo = mensajes.find((m) => m.quien === "tu" && frame >= m.at && frame < enviadoEn(m));
  const proximo = mensajes.find((m) => m.quien === "tu" && frame < enviadoEn(m));
  const escribir = activo ?? proximo;

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        width: ancho * u,
        height: alto * u,
        marginLeft: -(ancho * u) / 2,
        opacity: Math.min(1, entra / 0.6) * (1 - sale),
        transform: `translateY(${((1 - entra) * 60 + sale * 18) * u}px) scale(${mix(entra, 0.96, 1)})`,
        filter: `blur(${((1 - entra) * 10 + sale * 8) * u}px)`,
        borderRadius: 28 * u,
        background: marca.colores.superficie,
        boxShadow: `inset 0 0 0 ${1.5 * u}px ${marca.colores.linea}, 0 ${24 * u}px ${56 * u}px ${marca.colores.sombraCalida}cc`,
        padding: `${16 * u}px ${22 * u}px ${18 * u}px`,
        display: "flex",
        flexDirection: "column",
        gap: 10 * u,
        fontFamily: marca.fuenteTexto,
        color: marca.colores.texto,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12 * u, height: 30 * u }}>
        <span style={{ width: 16 * u, height: 16 * u, borderRadius: "50%", background: colorAcento }} />
        <span style={{ fontFamily: marca.fuenteTitulo, fontWeight: 700, fontSize: 24 * u, letterSpacing: "-0.01em" }}>{titulo}</span>
      </div>
      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          gap: 8 * u,
          overflow: "hidden",
          maskImage: "linear-gradient(to bottom, transparent 0%, #0B1406 22%)",
          WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, #0B1406 22%)",
        }}
      >
        {burbujas.map(({ m, desde }) => {
          const p = arrive(frame, desde, 10, "arrive");
          const mia = m.quien === "tu";
          return (
            <div
              key={`${m.quien}-${m.at}`}
              style={{
                alignSelf: mia ? "flex-end" : "flex-start",
                maxWidth: "82%",
                padding: `${10 * u}px ${18 * u}px`,
                borderRadius: 22 * u,
                background: mia ? marca.colores.acentoProfundo : marca.colores.linea,
                fontSize: size * u,
                fontWeight: 500,
                lineHeight: 1.22,
                opacity: Math.min(1, p / 0.6),
                transform: `translateY(${(1 - p) * 16 * u}px)`,
                filter: `blur(${(1 - p) * 6 * u}px)`,
              }}
            >
              {m.texto}
            </div>
          );
        })}
      </div>
      {escribir ? (
        <ChatInputTyping texto={escribir.texto} desde={escribir.at} hasta={enviadoEn(escribir)} size={size} colorAcento={colorAcento} />
      ) : (
        <ChatInputTyping texto="" desde={1e9} hasta={1e9} size={size} colorAcento={colorAcento} />
      )}
    </div>
  );
};
