import { loadFont as cargarMontserrat } from "@remotion/google-fonts/Montserrat";
import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import voz from "../data/entrada-digitalex.voz.json";
import { cue, loadWords } from "../lib/cues";
import { FPS } from "../lib/formatos";
import { Mundo, Plano, encuadrar } from "../lib/mundo";
import { Capa } from "../lib/rig";
import { trackObj } from "../lib/timeline";

/**
 * ANIMÁTICA de «EntradaDigitalex» (storyboards/EntradaDigitalex.guion.md, estilo en EntradaDigitalex-estilo.md).
 * B-roll vertical: cómo sacar la entrada gratuita a DigitaleX 2.0 desde la app Feria Effix. Poses finales de cada
 * beat, cámara en cortes y la voz encima. Todavía no hay curvas ni anotaciones dibujándose (van como marcas fijas).
 *
 * El iPhone es el objeto que persiste: una sola capa con una pose por beat. En la animática es un teléfono plano
 * con las pantallas reales; en la animación lo reemplazan los renders 3D de Blender con la grabación de la cuenta demo.
 */
const { fontFamily: MONT } = cargarMontserrat("normal", { weights: ["600", "800", "900"], subsets: ["latin"] });

// Marca DigitaleX 2.0 (dossier oficial, lámina 8).
const C = { turquesa: "#00A7B7", negro: "#000000", blanco: "#FFFFFF", noche: "#1A1A1A" };
const A = (f: string) => staticFile(`assets/entrada-digitalex/${f}`);

const words = loadWords(voz);
const en = (palabra: string, n = 1) => cue(words, palabra, n, FPS);

// 1 · Tiempos: cada beat y cada aparición cuelga de una palabra de la voz.
const T = {
  tiendas: 0,
  play: en("Play"),
  appStore: en("App"),
  sitio: en("sitio"),
  instalada: en("Cuando"),
  registro: en("haces"),
  solicitar: en("Entras"),
  boton: en("Solicitar"),
  datos: en("Confirmas"),
  compromiso: en("comprometes"),
  revision: en("equipo"),
  qr: en("aprueba"),
};
export const ENTRADA_DIGITALEX_DURACION = Math.round(voz.duracion * FPS) + 60; // hold final de 2 s

// 2 · Mundo: el teléfono vive en el centro; la pantalla mide 520 × 1127 (proporción 1179 × 2556).
const PANT = { ancho: 520, alto: 1127 };
const BISEL = 20;
const TEL = { ancho: PANT.ancho + BISEL * 2, alto: PANT.alto + BISEL * 2 };
/** Punto de la pantalla (fracción 0–1) a px de mundo, con el teléfono en su pose base (x 0, y 120, escala 1). */
const enPantalla = (fx: number, fy: number) => ({ x: (fx - 0.5) * PANT.ancho, y: 120 + (fy - 0.5) * PANT.alto });

// 3 · Encuadres por beat (lo que se quiere ver).
const VER = {
  general: { x: 0, y: 0, ancho: 1080, alto: 1920 },
  boton: { x: 0, y: enPantalla(0.5, 0.66).y, ancho: 760, alto: 1351 },
  compromiso: { x: 0, y: enPantalla(0.5, 0.5).y, ancho: 820, alto: 1458 },
};

/** Teléfono plano para la animática: bisel negro y la pantalla real. */
const Telefono: React.FC<{ pantalla: string }> = ({ pantalla }) => (
  <div style={{ width: TEL.ancho, height: TEL.alto, borderRadius: 86, background: "#0B0B0D", padding: BISEL, boxShadow: "0 0 0 3px #3A3A40" }}>
    <Img src={pantalla} style={{ width: PANT.ancho, height: PANT.alto, borderRadius: 66, display: "block", objectFit: "cover" }} />
  </div>
);

/** Píldora de paso: la de FECHA / HORA / LUGAR del dossier, con el número en el círculo turquesa. */
const Paso: React.FC<{ n: number; texto: string; x: number; y: number }> = ({ n, texto, x, y }) => (
  <div style={{ position: "absolute", left: x, top: y, display: "inline-flex", alignItems: "center", gap: 22, background: C.blanco, borderRadius: 999, padding: "14px 40px 14px 14px", fontFamily: MONT }}>
    <div style={{ width: 84, height: 84, borderRadius: "50%", background: C.turquesa, color: C.blanco, fontWeight: 900, fontSize: 46, display: "grid", placeItems: "center" }}>{n}</div>
    <div style={{ color: C.negro, fontWeight: 900, fontSize: 40, textTransform: "uppercase" }}>{texto}</div>
  </div>
);

/** Titular sticker: relleno blanco, contorno negro y borde exterior blanco (dossier). */
const Sticker: React.FC<{ lineas: string[]; tam: number; x: number; y: number }> = ({ lineas, tam, x, y }) => {
  const ts = lineas.map((l, i) => (
    <tspan key={l} x={0} dy={i ? tam * 1.02 : tam}>
      {l}
    </tspan>
  ));
  return (
    <svg width={1000} height={tam * 1.02 * lineas.length + tam * 0.5} style={{ position: "absolute", left: x, top: y, overflow: "visible", fontFamily: MONT, fontWeight: 900, fontSize: tam }}>
      <text stroke={C.blanco} strokeWidth={tam * 0.34} strokeLinejoin="round" fill={C.blanco}>{ts}</text>
      <text stroke={C.negro} strokeWidth={tam * 0.17} strokeLinejoin="round" fill={C.negro}>{ts}</text>
      <text fill={C.blanco}>{ts}</text>
    </svg>
  );
};

const Info: React.FC<{ titulo: string; detalle: string }> = ({ titulo, detalle }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 18, background: C.blanco, borderRadius: 999, padding: "12px 34px 12px 12px", fontFamily: MONT }}>
    <div style={{ width: 70, height: 70, borderRadius: "50%", background: C.turquesa }} />
    <div>
      <div style={{ fontWeight: 900, fontSize: 32, color: C.negro, lineHeight: 1 }}>{titulo}</div>
      <div style={{ fontWeight: 600, fontSize: 22, color: C.negro, marginTop: 4 }}>{detalle}</div>
    </div>
  </div>
);

/** Marca fija donde irá una anotación del kit (en coordenadas de mundo). */
const Marca: React.FC<{ x: number; y: number; ancho: number; alto: number; nota: string; color?: string }> = ({ x, y, ancho, alto, nota, color = C.turquesa }) => (
  <Capa x={x} y={y} centrar>
    <div style={{ width: ancho, height: alto, border: `5px dashed ${color}`, borderRadius: 40 }} />
    <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 24, color, marginTop: 8, textAlign: "center" }}>{nota}</div>
  </Capa>
);

const FondoTurquesa: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: C.turquesa,
      backgroundImage: "linear-gradient(rgba(255,255,255,.07) 2px,transparent 2px),linear-gradient(90deg,rgba(255,255,255,.07) 2px,transparent 2px)",
      backgroundSize: "96px 96px",
    }}
  />
);

const FondoNoche: React.FC = () => (
  <AbsoluteFill style={{ background: C.noche }}>
    <Img src={A("marca/digitalex-wordmark.png")} style={{ position: "absolute", left: -160, bottom: -330, width: 1500, filter: "grayscale(1) brightness(.22)", opacity: 0.5 }} />
  </AbsoluteFill>
);

export const EntradaDigitalex: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const pantalla = { ancho: width, alto: height };
  const ya = (t: number) => frame >= t;
  const beat = ya(T.qr) ? 6 : ya(T.revision) ? 5 : ya(T.datos) ? 4 : ya(T.solicitar) ? 3 : ya(T.instalada) ? 2 : 1;

  // Cámara en cortes.
  const camara = trackObj(frame, [
    { t: T.tiendas, ...encuadrar(VER.general, pantalla, 0) },
    { t: T.solicitar, ...encuadrar(VER.boton, pantalla, 0), curva: "hold" },
    { t: T.datos, ...encuadrar(VER.compromiso, pantalla, 0), curva: "hold" },
    { t: T.revision, ...encuadrar(VER.general, pantalla, 0), curva: "hold" },
  ]);

  // El objeto que persiste: una pose por beat.
  const tel = trackObj(frame, [
    { t: T.tiendas, x: 170, y: -180, escala: 0.82, rot: 14 },
    { t: T.instalada, x: 0, y: 120, escala: 1, rot: 0, curva: "hold" },
    { t: T.revision, x: 0, y: 150, escala: 0.9, rot: 0, curva: "hold" },
    { t: T.qr, x: 0, y: 560, escala: 0.62, rot: -4, curva: "hold" },
  ]);
  const pantallaTel = ya(T.datos)
    ? ya(T.revision)
      ? A("pantallas/revision.png")
      : A("pantallas/datos.png")
    : ya(T.solicitar)
      ? A("pantallas/evento.png")
      : ya(T.registro)
        ? A("pantallas/registro.png")
        : A("pantallas/inicio.png");

  return (
    <AbsoluteFill style={{ background: C.noche }}>
      <Audio src={staticFile(voz.audio)} />
      {beat <= 2 || beat === 6 ? <FondoTurquesa /> : <FondoNoche />}

      {beat === 1 ? (
        // Beat 1: el iPhone de espaldas (render 3D con alfa; en la animación gira de canto a frente).
        <Img src={A("iphone/v15_0055.png")} style={{ position: "absolute", inset: 0, width, height, transform: "translate(-40px,-250px) scale(.92)" }} />
      ) : (
        <Mundo camara={camara}>
          <Plano z={0}>
            <Capa x={tel.x} y={tel.y} rot={tel.rot} escala={tel.escala} centrar>
              <Telefono pantalla={pantallaTel} />
            </Capa>
            {beat === 2 && !ya(T.registro) && <Marca {...enPantalla(0.73, 0.207)} ancho={200} alto={70} nota="toque · ¡Crea tu cuenta!" color={C.blanco} />}
            {beat === 3 && ya(T.boton) && <Marca {...enPantalla(0.5, 0.778)} ancho={600} alto={130} nota="óvalo · «Solicitar»" />}
            {beat === 4 && ya(T.compromiso) && <Marca {...enPantalla(0.5, 0.56)} ancho={540} alto={270} nota="resaltado · compromiso" />}
            {beat === 6 && <Marca x={0} y={560} ancho={300} alto={300} nota="QR real · cuenta demo aprobada" color={C.negro} />}
          </Plano>
        </Mundo>
      )}

      {/* Texto en pantalla (zona segura: 84 px a los lados, nada en los 380 px de abajo salvo el cierre). */}
      {beat === 1 && (
        <>
          <Paso n={1} texto="Descarga la app" x={84} y={1330} />
          {ya(T.play) && <Img src={A("marca/google-play-es-419.png")} style={{ position: "absolute", left: 84, top: 1474, height: 96 }} />}
          {ya(T.appStore) && <Img src={A("marca/app-store-es-mx.svg")} style={{ position: "absolute", left: 386, top: 1477, height: 90 }} />}
          {ya(T.sitio) && (
            <div style={{ position: "absolute", left: 84, top: 1610, background: C.blanco, color: C.negro, border: `6px solid ${C.negro}`, borderRadius: 999, padding: "14px 36px", fontFamily: MONT, fontWeight: 900, fontSize: 42 }}>
              app.feriaeffix.com
            </div>
          )}
          {ya(T.sitio) && <div style={{ position: "absolute", left: 84, top: 1712, width: 520, height: 0, borderTop: `5px dashed ${C.blanco}` }} />}
        </>
      )}
      {beat === 2 && <Paso n={2} texto="Crea tu cuenta" x={84} y={110} />}
      {beat === 3 && (
        <>
          <AbsoluteFill style={{ background: `linear-gradient(to bottom, ${C.noche} 30%, rgba(26,26,26,0) 40%)` }} />
          <Paso n={3} texto="Paso 3" x={84} y={150} />
          <Sticker lineas={["SOLICITA TU", "ENTRADA"]} tam={104} x={84} y={290} />
        </>
      )}
      {beat === 4 && (
        <>
          <AbsoluteFill style={{ background: `linear-gradient(to bottom, ${C.noche} 14%, rgba(26,26,26,0) 22%)` }} />
          <Paso n={4} texto="Confirma tus datos" x={84} y={110} />
        </>
      )}
      {beat === 5 && <Paso n={5} texto="Recibe tu QR" x={84} y={110} />}
      {beat === 6 && (
        <div style={{ position: "absolute", left: 60, right: 60, top: 150, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Img src={A("marca/digitalex-wordmark.png")} style={{ width: 960 }} />
          <div style={{ display: "flex", flexDirection: "column", gap: 20, alignItems: "center", marginTop: 42 }}>
            <Info titulo="30 DE NOVIEMBRE" detalle="De 9:00 a.m. a 8:00 p.m." />
            <Info titulo="PLAZA MAYOR" detalle="Gran Salón · Medellín" />
            <Info titulo="ENTRADA GRATUITA" detalle="Cupos limitados con aprobación" />
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
