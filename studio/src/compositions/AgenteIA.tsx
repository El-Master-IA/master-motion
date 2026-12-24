import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  Anotaciones,
  Callout,
  Circulo,
  Conector,
  Flecha,
  Llave,
  Nodo,
  PIELES,
  Rotulo,
  Subrayado,
  Trazo,
  type Caja,
} from "../components/anotacion";
import { Look } from "../components/presets";
import voz from "../data/agente-ia.voz.json";
import { enMundo, type Punto } from "../lib/anclas";
import { sinAuditar } from "../lib/audit";
import { BlurCamara } from "../lib/blur";
import { cue, loadWords, sfx } from "../lib/cues";
import { FPS } from "../lib/formatos";
import { arrive, inertialBounce, leave } from "../lib/motion";
import { Mundo, Plano, encuadrar, velocidadCamara } from "../lib/mundo";
import { Capa } from "../lib/rig";
import { track, trackObj } from "../lib/timeline";
import { marca } from "../marca/marca";

/**
 * «AgenteIA» (storyboards/AgenteIA.guion.md): qué es un agente de IA y por qué no es un chatbot.
 * Un solo mundo vertical: arriba, la hoja de papel donde el chatbot da una sola vuelta; abajo, la
 * pizarra del taller donde el agente gira hasta terminar. La nota de la tarea es el objeto que
 * persiste: empieza pendiente junto al monitor y termina marcada en la pizarra.
 */
const words = loadWords(voz);
const en = (palabra: string, n = 1) => cue(words, palabra, n, FPS);

// Tiempos: todo cuelga de una palabra de la voz.
const T = {
  chatbot: en("chatbot"),
  responde: en("responde"),
  muy: en("muy"),
  ahi: en("ahí"),
  porque: en("porque"),
  solo: en("solo"),
  recibe: en("recibe"),
  pregunta: en("pregunta"),
  respuesta: en("respuesta"),
  sola: en("sola"),
  agente: en("agente"),
  mismo: en("mismo"),
  mas: en("más"),
  herramientas: en("herramientas"),
  repetir: en("repetir"),
  piensa: en("piensa"),
  actua: en("actúa"),
  mira: en("mira"),
  vuelve: en("vuelve"),
  vueltas: en("vueltas"),
  hecha: en("hecha"),
  diferencia: en("diferencia"),
  dice: en("dice"),
  loHace: en("hace", 3),
};
export const AGENTE_IA_DURACION = Math.round(voz.duracion * FPS) + 60; // hold final de 2 s

// Materiales.
const PAPEL = "#EFE9DC";
const PIZARRA = "#23262A";
const TINTA = "#2A2722";
const ROJO = "#C4311C";
const TIZA = "#F1EEE4";
const ACENTO = marca.colores.acento;
const BORDE = 700; // y del mundo donde termina la hoja y empieza la pizarra

// Encuadres: qué se quiere ver en cada beat.
const VER = {
  pides: { x: 0, y: -900, ancho: 1000, alto: 1778 },
  vuelta: { x: 0, y: 140, ancho: 1080, alto: 1920 },
  taller: { x: 0, y: 1450, ancho: 1060, alto: 1884 },
  rueda: { x: 0, y: 1470, ancho: 980, alto: 1742 },
  todo: { x: 0, y: 1020, ancho: 1320, alto: 2347 },
};
type Pantalla = { ancho: number; alto: number };
const ver = (zona: (typeof VER)[keyof typeof VER], pantalla: Pantalla, k = 1) => {
  const e = encuadrar(zona, pantalla, 0.03);
  return { x: e.x, y: e.y, zoom: e.zoom * k };
};
/** La cámara llega a cada encuadre cuando la voz nombra lo que se ve; entre viajes deriva despacio. */
const camaraEn = (f: number, p: Pantalla) =>
  trackObj(f, [
    { t: 0, ...ver(VER.pides, p, 0.95) },
    { t: T.porque - 16, ...ver(VER.pides, p), curva: "glide" },
    { t: T.porque + 14, ...ver(VER.vuelta, p), curva: "move" },
    { t: T.agente - 14, ...ver(VER.vuelta, p, 1.03), curva: "glide" },
    { t: T.mismo + 16, ...ver(VER.taller, p), curva: "move" },
    { t: T.piensa - 10, ...ver(VER.taller, p, 1.02), curva: "glide" },
    { t: T.piensa + 16, ...ver(VER.rueda, p), curva: "aeEasy" },
    { t: T.diferencia - 14, ...ver(VER.rueda, p, 1.03), curva: "glide" },
    { t: T.diferencia + 18, ...ver(VER.todo, p), curva: "move" },
    { t: AGENTE_IA_DURACION, ...ver(VER.todo, p, 1.025), curva: "glide" },
  ]);

// La rueda del agente.
const RUEDA = { x: 0, y: 1500, r: 360 };
const enRueda = (grados: number): Punto => ({
  x: RUEDA.x + RUEDA.r * Math.cos((grados * Math.PI) / 180),
  y: RUEDA.y + RUEDA.r * Math.sin((grados * Math.PI) / 180),
});
const PARADAS = [-90, 30, 150]; // piensa, actúa, revisa
/** Por dónde va la nota: 85 px por fuera de la rueda, para no tapar paradas ni rótulos. */
const notaEn = (grados: number): Punto => {
  const c = enRueda(grados);
  const k = (RUEDA.r + 85) / RUEDA.r;
  return { x: RUEDA.x + (c.x - RUEDA.x) * k, y: RUEDA.y + (c.y - RUEDA.y) * k };
};
const SUBE = T.piensa + 8; // la nota llega a la primera parada
const BAJA = T.vueltas + 34; // la nota termina la última vuelta

// La nota de la tarea: una sola capa con una pose por momento.
const POSE = {
  papel: { x: -270, y: -640, rot: -5, escala: 1.25 },
  taller: { x: -350, y: 860, rot: 4, escala: 0.8 },
  hecha: { x: -260, y: 905, rot: -4, escala: 0.9 },
};
const CASILLA: Punto = { x: -46, y: 46 }; // centro de la casilla, medido desde el centro de la nota
const gradosEn = (f: number) =>
  track(f, [
    { t: T.actua - 6, v: -90 },
    { t: T.actua + 6, v: 30, curva: "move" },
    { t: T.mira + 2, v: 30, curva: "hold" }, // en «actúa» se queda lo que tarda la llave en girar
    { t: T.mira + 16, v: 150, curva: "move" },
    { t: T.vuelve + 2, v: 150, curva: "hold" },
    { t: T.vuelve + 18, v: 270, curva: "move" },
    { t: T.vueltas - 12, v: 270, curva: "hold" },
    { t: T.vueltas, v: 390, curva: "move" }, // segunda vuelta: vuelve a parar donde se actúa
    { t: T.vueltas + 9, v: 390, curva: "hold" },
    { t: BAJA, v: 630, curva: "move" },
  ]);
const LLEGADAS = [T.actua + 6, T.mira + 16, T.vuelve + 18, T.vueltas];
const nota = (f: number) => {
  if (f < SUBE) {
    const base = trackObj(f, [
      { t: 4, x: -900, y: -700, rot: -16, escala: 1.25 },
      { t: 22, ...POSE.papel, curva: "arriveSoft" },
      { t: T.agente + 16, ...POSE.papel, curva: "hold" },
      { t: T.mismo + 13, ...POSE.taller, curva: "move" },
      { t: T.piensa - 2, ...POSE.taller, curva: "hold" },
      { t: SUBE, ...notaEn(-90), rot: 0, escala: 0.6, curva: "move" },
    ]);
    // Sale después que la cámara y la alcanza en la pizarra: cuando cruza la altura de la fila, la fila ya no está en cuadro.
    const bajada = Math.min(1, Math.max(0, (base.y - POSE.papel.y) / (POSE.taller.y - POSE.papel.y)));
    const arco = Math.sin(Math.PI * bajada);
    return { ...base, x: base.x - 60 * arco, rot: base.rot - 12 * arco };
  }
  if (f < BAJA) {
    const grados = gradosEn(f);
    // Se inclina hacia donde va (arrastre) y al llegar a cada parada se asienta con un rebote que se apaga.
    const giro = sinAuditar(() => gradosEn(f + 0.5) - gradosEn(f - 0.5));
    const asiento = LLEGADAS.reduce((suma, t) => suma + inertialBounce(f - t, FPS, 1, 3, 6), 0);
    // En la primera revisión la tarea todavía no está: la nota niega con la cabeza.
    const duda = (f - (T.mira + 20)) / 14;
    const no = duda > 0 && duda < 1 ? Math.sin(duda * 4 * Math.PI) * (1 - duda * 0.5) : 0;
    const c = notaEn(grados);
    return { x: c.x + 14 * no, y: c.y, rot: Math.min(10, giro * 0.7) - 7 * asiento + 5 * no, escala: 0.6 };
  }
  return trackObj(f, [
    { t: BAJA, ...notaEn(-90), rot: 0, escala: 0.6 },
    { t: BAJA + 16, ...POSE.hecha, curva: "arriveSoft" },
  ]);
};

const Mosaico: React.FC<{ src: string; x0: number; y0: number; columnas: number; filas: number }> = ({
  src,
  x0,
  y0,
  columnas,
  filas,
}) => (
  <>
    {Array.from({ length: columnas * filas }, (_, i) => (
      <Img
        key={i}
        src={staticFile(src)}
        style={{
          position: "absolute",
          left: x0 + (i % columnas) * 1024,
          top: y0 + Math.floor(i / columnas) * 1024,
          width: 1025,
          height: 1025,
        }}
      />
    ))}
  </>
);

const Nota: React.FC<{ frame: number }> = ({ frame }) => (
  <div
    style={{
      position: "relative",
      width: 230,
      height: 230,
      background: "#E9C84A",
      clipPath: "polygon(0 0, 78% 0, 100% 22%, 100% 100%, 0 100%)",
    }}
  >
    <div
      style={{
        position: "absolute",
        right: 0,
        top: 0,
        width: "22%",
        height: "22%",
        background: "#C9A52E",
        clipPath: "polygon(0 0, 100% 100%, 0 100%)",
      }}
    />
    <div
      style={{
        position: "absolute",
        left: 30,
        top: 18,
        fontFamily: PIELES.marcador.fuente,
        fontWeight: 700,
        fontSize: 72,
        lineHeight: 1,
        color: TINTA,
      }}
    >
      tarea
    </div>
    <div
      style={{
        position: "absolute",
        left: 34,
        top: 126,
        width: 70,
        height: 70,
        boxSizing: "border-box",
        border: `7px solid ${TINTA}`,
        borderRadius: 8,
      }}
    />
    {[0, 1].map((i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          left: 124,
          top: 144 + i * 26,
          width: i === 0 ? 76 : 52,
          height: 8,
          borderRadius: 4,
          background: TINTA,
          opacity: 0.45,
        }}
      />
    ))}
    {frame >= T.hecha - 6 ? (
      <Trazo
        d="M 46 158 L 66 184 L 112 122"
        inicio={T.hecha - 4}
        dur={7}
        piel="marcador"
        color="#2F6B1E"
        grosor={13}
        semilla="hecha"
        sonido="pop"
      />
    ) : null}
  </div>
);

// Renglones de la respuesta del chatbot: mucho texto, ninguna acción.
const RENGLONES = [0.92, 0.78, 0.88, 0.6, 0.9, 0.72, 0.84, 0.4];
const Hoja: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ width: 300, height: 390, background: "#FBF8F0", padding: "38px 30px", boxSizing: "border-box" }}>
    {RENGLONES.map((ancho, i) => (
      <div
        key={i}
        style={{
          height: 9,
          borderRadius: 4,
          marginBottom: 30,
          background: "#8F897C",
          width: `${ancho * 100 * arrive(frame, (i < 4 ? T.responde + 16 : T.muy - 12) + i * 3 + (i % 3), 9, "arriveGentle")}%`,
        }}
      />
    ))}
  </div>
);

const HERRAMIENTAS = [
  // En el sentido del reloj desde el callout, para que la mirada dé una sola vuelta.
  { id: "calendario", x: 428, y: 1140, rot: 8, ancho: 180, retraso: 0 },
  { id: "llave", x: 385, y: 1960, rot: 47, ancho: 190, retraso: 10 },
  { id: "lupa", x: -418, y: 1915, rot: 58, ancho: 170, retraso: 20 },
  { id: "sobre", x: -398, y: 1262, rot: -11, ancho: 200, retraso: 30 },
];
// Momentos en que la nota llega a «actúa» y a «revisa» (primera pasada y última vuelta).
const ACTUA = [T.actua + 7, T.vueltas + 1];
const REVISA = [T.mira + 17, T.vueltas + 21];
const idaYVuelta = (f: number, t: number, dur: number) => {
  const p = (f - t) / dur;
  return p <= 0 || p >= 1 ? 0 : Math.sin(Math.PI * p);
};
/** Cada herramienta trabaja a su manera: la llave gira, la lupa se acerca a mirar y el sobre sale y vuelve. */
const gesto = (id: string, f: number) => {
  if (id === "llave") {
    return { dx: 0, dy: 0, rot: 25 * ACTUA.reduce((s, t) => s + inertialBounce(f - t, FPS, 1, 2.6, 4.5), 0) };
  }
  if (id === "lupa") {
    const k = REVISA.reduce((s, t) => s + idaYVuelta(f, t, 14), 0);
    return { dx: 22 * k, dy: -78 * k, rot: -14 * k };
  }
  if (id === "sobre") {
    const k = ACTUA.reduce((s, t) => s + idaYVuelta(f, t + 5, 13), 0);
    return { dx: 34 * k, dy: 0, rot: 4 * k };
  }
  return { dx: 0, dy: 0, rot: 0 };
};

const NODO = {
  pregunta: { x: -366, y: 20, ancho: 276, alto: 144 } satisfies Caja,
  modelo: { x: 0, y: 20, ancho: 276, alto: 144 } satisfies Caja,
  respuesta: { x: 366, y: 20, ancho: 276, alto: 144 } satisfies Caja,
  agente: { x: RUEDA.x, y: RUEDA.y, ancho: 290, alto: 128 } satisfies Caja,
};

const Escena: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const camara = camaraEn(frame, { ancho: width, alto: height });
  const n = nota(frame);
  const vNota = sinAuditar(() => {
    const a = nota(frame - 0.5);
    const b = nota(frame + 0.5);
    return Math.hypot(b.x - a.x, b.y - a.y);
  });
  const casillaPapel = enMundo([POSE.papel], CASILLA);
  const casillaHecha = enMundo([POSE.hecha], CASILLA);
  const sale = arrive(frame, T.responde, 22, "arriveSoft");
  const fueraCallout = leave(frame, T.piensa - 14, 8);
  sfx(frame, "land", 22);
  sfx(frame, "whoosh.long", T.agente - 12);
  sfx(frame, "snap", T.loHace + 4, { gain: 3 });
  sfx(frame, "snap", T.loHace + 11);

  return (
    <Mundo camara={{ ...camara, foco: 0 }} mano={2} semilla="agente-ia">
      <Plano z={0}>
        {/* La pizarra del taller y, encima, la hoja de papel. */}
        <Mosaico src="texturas/papel-grafito.jpg" x0={-1024} y0={BORDE - 400} columnas={2} filas={3} />
        <div
          style={{
            position: "absolute",
            left: -1536,
            top: BORDE - 400,
            width: 3072,
            height: 4096,
            background: "rgba(150, 165, 160, 0.12)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: -1536,
            top: BORDE - 4096,
            width: 3072,
            height: 4096,
            overflow: "hidden",
            background: PAPEL,
            boxShadow: "0 26px 50px -8px rgba(0,0,0,0.6)",
          }}
        >
          <Mosaico src="texturas/papel-crema.jpg" x0={512} y0={1024} columnas={2} filas={3} />
        </div>

        {/* Beat 1 · el chatbot responde con un texto y la tarea sigue pendiente. */}
        <Capa x={60 + 190 * sale} y={-1150 + 560 * sale} rot={7 * sale} escala={1.15} centrar sombra={0.15}>
          <Hoja frame={frame} />
        </Capa>
        <Capa x={40} y={-1180} rot={-1.5} centrar sombra={0.3}>
          <Img src={staticFile("assets/agente-ia/monitor-papel.png")} style={{ width: 560 }} />
        </Capa>
        <Anotaciones piel="marcador" color={TINTA} fondo={PAPEL}>
          <Rotulo en={{ x: -470, y: -1535 }} texto="chatbot" tam={64} inicio={T.chatbot - 4} />
          <Subrayado
            de={{ x: -470, y: -1474 }}
            ancho={270}
            inicio={T.chatbot + 6}
            color={ROJO}
            semilla="sub-chatbot"
          />
          <Capa opacidad={1 - leave(frame, T.agente - 24, 6)}>
            <Rotulo en={{ x: -480, y: -425 }} texto="pendiente" tam={54} inicio={T.ahi + 8} color={ROJO} />
          </Capa>

          {/* Beat 2 · una pregunta, una respuesta: una sola vuelta. */}
          <Nodo {...NODO.modelo} texto="modelo" tam={46} inicio={T.solo - 4} semilla="n-modelo" />
          <Nodo {...NODO.pregunta} texto="pregunta" tam={46} inicio={T.recibe - 2} semilla="n-pregunta" />
          <Conector de={NODO.pregunta} a={NODO.modelo} inicio={T.pregunta - 2} semilla="c-entra" sonido={false} />
          <Conector de={NODO.modelo} a={NODO.respuesta} inicio={T.respuesta - 16} semilla="c-sale" sonido={false} />
          <Nodo {...NODO.respuesta} texto="respuesta" tam={46} inicio={T.respuesta - 8} semilla="n-respuesta" />
          <Llave
            de={{ x: -505, y: 122 }}
            a={{ x: 505, y: 122 }}
            lado={-1}
            texto="una vuelta"
            tam={58}
            inicio={T.sola - 6}
            color={ROJO}
            semilla="llave-vuelta"
          />
          {/* Beat 5 · lo que hace el chatbot, dicho en la hoja. */}
          <Rotulo
            en={{ x: 0, y: 470 }}
            texto="el chatbot te dice cómo"
            tam={66}
            alinear="centro"
            inicio={T.dice - 6}
          />
        </Anotaciones>

        {/* Beat 3 · el mismo modelo, ahora con herramientas. */}
        <Anotaciones piel="tiza" color={TIZA} fondo={PIZARRA}>
          <Nodo {...NODO.agente} texto="modelo" tam={46} inicio={T.mismo + 17} semilla="n-agente" />
          {HERRAMIENTAS.filter((h) => h.id !== "lupa").map((h) => {
            const t0 = T.herramientas - 6 + h.retraso;
            const p = arrive(frame, t0, 11, "arrive");
            if (h.retraso === 0) sfx(frame, "pop", t0);
            const g = gesto(h.id, frame);
            const fuera = 46 * (1 - p); // entra deslizándose desde afuera, hacia el modelo
            return p > 0 ? (
              <Capa
                key={h.id}
                x={h.x + Math.sign(h.x) * fuera + g.dx}
                y={h.y + Math.sign(h.y - RUEDA.y) * fuera + g.dy}
                rot={h.rot + (1 - p) * 9 + g.rot}
                escala={1.08 - 0.08 * p}
                opacidad={Math.min(1, p * 2.5)}
                centrar
                sombra={0.2 + (1 - p) * 0.5}
              >
                <Img src={staticFile(`assets/agente-ia/${h.id}-papel.png`)} style={{ width: h.ancho }} />
              </Capa>
            ) : null;
          })}
          <Capa opacidad={1 - fueraCallout}>
            {/* «con algo más»: un signo más junto al modelo, antes de que lleguen las herramientas. */}
            <Trazo d="M 196 1500 L 262 1500" inicio={T.mas - 8} dur={5} color={ACENTO} grosor={11} semilla="mas-h" sonido="tick" />
            <Trazo d="M 229 1467 L 229 1533" inicio={T.mas - 3} dur={5} color={ACENTO} grosor={11} semilla="mas-v" />
            <Callout
              ancla={{ x: 352, y: 1050 }}
              en={{ x: 255, y: 905 }}
              texto="herramientas"
              tam={54}
              inicio={T.herramientas - 2}
              color={ACENTO}
              semilla="call-herr"
            />
          </Capa>

          {/* «permiso para repetir»: la rueda se insinúa punteada antes de dibujarse. */}
          {frame < T.actua + 4 ? (
            <Trazo
              d={`M ${RUEDA.x} ${RUEDA.y - RUEDA.r} A ${RUEDA.r} ${RUEDA.r} 0 1 1 ${RUEDA.x - 1} ${RUEDA.y - RUEDA.r}`}
              inicio={T.repetir - 12}
              dur={30}
              piel="vector"
              opacidad={0.3 * (1 - leave(frame, T.actua - 12, 8))}
              punteado={[14, 20]}
              grosor={5}
              semilla="rueda-guia"
            />
          ) : null}
          {/* El bloc anota el plan cuando el agente piensa. */}
          <Trazo d="M 388 1122 L 468 1132" inicio={T.piensa + 10} dur={6} piel="marcador" color={TINTA} grosor={6} semilla="plan-1" sonido="tick" />
          <Trazo d="M 384 1156 L 446 1164" inicio={T.piensa + 16} dur={5} piel="marcador" color={TINTA} grosor={6} semilla="plan-2" />

          {/* Beat 4 · piensa, actúa, revisa: la rueda que gira hasta terminar. */}
          {PARADAS.map((g, i) => {
            const t0 = [T.piensa - 4, T.actua - 4, T.mira - 4][i];
            const p = arrive(frame, t0, 9, "arrive");
            const c = enRueda(g);
            return p > 0 ? (
              <Capa key={g} x={c.x} y={c.y} escala={1.5 - 0.5 * p} opacidad={p} centrar>
                <div style={{ width: 30, height: 30, borderRadius: 15, background: TIZA }} />
              </Capa>
            ) : null;
          })}
          <Rotulo en={{ x: 0, y: 1262 }} texto="piensa" tam={46} alinear="centro" inicio={T.piensa - 2} />
          <Flecha
            de={enRueda(-90 + 9)}
            a={enRueda(30 - 11)}
            curvatura={0.44}
            inicio={T.actua - 10}
            semilla="arco-1"
            cabeza={30}
          />
          <Rotulo en={{ x: 190, y: 1640 }} texto="actúa" tam={46} alinear="centro" inicio={T.actua - 2} />
          <Flecha
            de={enRueda(30 + 9)}
            a={enRueda(150 - 11)}
            curvatura={0.44}
            inicio={T.mira - 10}
            semilla="arco-2"
            cabeza={30}
          />
          <Rotulo en={{ x: -190, y: 1640 }} texto="revisa" tam={46} alinear="centro" inicio={T.mira - 2} />
          <Flecha
            de={enRueda(150 + 9)}
            a={enRueda(270 - 11)}
            curvatura={0.44}
            inicio={T.vuelve - 6}
            color={ACENTO}
            semilla="arco-3"
            cabeza={30}
          />

          {/* Beat 5 · lo que hace el agente. */}
          <Rotulo
            en={{ x: 190, y: 888 }}
            texto={"el agente\nlo hace"}
            tam={78}
            alinear="centro"
            inicio={T.loHace - 8}
            color={ACENTO}
          />
          <Subrayado
            de={{ x: 62, y: 1010 }}
            ancho={256}
            doble
            inicio={T.loHace + 4}
            color={ACENTO}
            semilla="sub-hace"
            sonido={false}
          />
        </Anotaciones>

        {/* El objeto que persiste. */}
        <Capa {...n} centrar sombra={0.25} desenfoque={Math.min(5, Math.max(0, vNota - 14) * 0.09)}>
          <Nota frame={frame} />
        </Capa>
        {HERRAMIENTAS.filter((h) => h.id === "lupa").map((h) => {
          const t0 = T.herramientas - 6 + h.retraso;
          const p = arrive(frame, t0, 11, "arrive");
          sfx(frame, "pop", t0);
          const g = gesto(h.id, frame);
          const fuera = 46 * (1 - p);
          return p > 0 ? (
            <Capa
              key={h.id}
              x={h.x - fuera + g.dx}
              y={h.y + fuera + g.dy}
              rot={h.rot + (1 - p) * 9 + g.rot}
              escala={1.08 - 0.08 * p}
              opacidad={Math.min(1, p * 2.5)}
              centrar
              sombra={0.2 + (1 - p) * 0.5 + Math.abs(g.dy) / 200}
            >
              <Img src={staticFile(`assets/agente-ia/${h.id}-papel.png`)} style={{ width: h.ancho }} />
            </Capa>
          ) : null;
        })}
        <Anotaciones piel="marcador" color={ROJO} fondo={PAPEL}>
          <Capa opacidad={1 - leave(frame, T.agente - 26, 6)}>
            <Circulo en={casillaPapel} rx={86} ry={70} inicio={T.ahi - 6} semilla="pendiente" />
          </Capa>
        </Anotaciones>
        <Anotaciones piel="tiza" color={ACENTO} fondo={PIZARRA}>
          <Circulo en={casillaHecha} rx={78} ry={62} inicio={T.hecha + 6} semilla="hecha-circ" grosor={9} />
          <Capa opacidad={1 - leave(frame, T.loHace - 24, 8)}>
            <Rotulo en={{ x: -150, y: 930 }} texto="hecha" tam={54} inicio={T.hecha + 4} />
          </Capa>
        </Anotaciones>
      </Plano>
    </Mundo>
  );
};

export const AgenteIA: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const pantalla = { ancho: width, alto: height };
  const camara = (f: number) => camaraEn(f, pantalla);
  // El blur de obturador trabaja solo en los viajes de cámara: una muestra cuando está quieta. La
  // nota lleva su propio desenfoque por velocidad (más barato que barrer toda la pizarra de tiza).
  const vCamara = velocidadCamara(camara, frame, pantalla, 0);
  return (
    <AbsoluteFill style={{ background: PIZARRA }}>
      <Audio src={staticFile(voz.audio)} />
      <Look grain={0.06} vignette={0.32}>
        <BlurCamara velocidad={vCamara} fondo={PIZARRA} obturador={90} maxMuestras={12}>
          <Escena />
        </BlurCamara>
      </Look>
    </AbsoluteFill>
  );
};
