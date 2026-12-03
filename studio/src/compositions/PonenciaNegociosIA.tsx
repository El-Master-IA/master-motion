import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import voz from "../data/ponencia-negocios-ia.voz.json";
import { Look } from "../components/presets/Look";
import { cue, loadWords, sfx } from "../lib/cues";
import { FPS } from "../lib/formatos";
import { arrive, mix, tween } from "../lib/motion";
import { marca } from "../marca/marca";

/**
 * «PonenciaNegociosIA» · apertura de «IA aplicada a los Negocios» (storyboards/PonenciaNegociosIA.md). 16:9, ~1:15.
 * Mismo kit que PonenciaWebsIA: voz repartida en tramos con respiros de música y todo tiempo colgado de `en()`.
 * Bambú es el «empleado nuevo, muy rápido»; el celular es el objeto que persiste. Sin cifras de resultados:
 * los chats y tablas en pantalla son ejemplos ilustrativos.
 */

const C = marca.colores;
const F = { titulo: marca.fuenteTitulo, texto: marca.fuenteTexto, mono: marca.fuenteMono };
const A = (f: string) => staticFile(`assets/ponencia-negocios-ia/${f}`);
const s = (seg: number) => Math.round(seg * FPS);

// Sonido de cine: impactos largos, sub y whooshes de tráiler en vez de la paleta seca de la marca.
const EPICO = {
  impacto: { id: "earshot/impact/deep" },
  golpe: { id: "earshot/impact/blast", gain: 2 },
  sub: { id: "earshot/pro_impact/deep" },
  subida: { id: "earshot/pro_whoosh_big/reverse" },
  paso: { id: "earshot/pro_whoosh_big/swell" },
  barrido: { id: "earshot/pro_whoosh_big/long" },
};

const words = loadWords(voz);
const VOZ_FIN = Math.round(voz.duracion * FPS);

// 1 · Tramos de voz: palabra con la que empieza cada beat, respiro de música antes y de quién es ese respiro.
type Tramo = { id: string; w: string; n: number; respiro: number; dueno: "propio" | "anterior" };
const TRAMOS: Tramo[] = [
  { id: "noche", w: "Son", n: 1, respiro: 6, dueno: "propio" },
  { id: "abrumada", w: "Preguntas", n: 1, respiro: 0.4, dueno: "propio" },
  { id: "empleado", w: "Y", n: 2, respiro: 1.5, dueno: "propio" },
  { id: "ia", w: "Eso", n: 1, respiro: 1.2, dueno: "anterior" },
  { id: "whatsapp", w: "Responde", n: 1, respiro: 0.8, dueno: "propio" },
  { id: "web", w: "Te", n: 1, respiro: 0.3, dueno: "propio" },
  { id: "contenido", w: "Escribe", n: 1, respiro: 0.3, dueno: "propio" },
  { id: "procesos", w: "Organiza", n: 1, respiro: 0.3, dueno: "propio" },
  { id: "pedir", w: "No", n: 2, respiro: 1.5, dueno: "propio" },
  { id: "todos", w: "La", n: 4, respiro: 0.3, dueno: "propio" },
  { id: "cierre", w: "Trabaja", n: 1, respiro: 2.5, dueno: "propio" },
]
const HOLD_FINAL = s(6);

const plan = (() => {
  let corrimiento = 0;
  const filas = TRAMOS.map((t, i) => {
    const vozIni = cue(words, t.w, t.n, FPS);
    const vozFin = i + 1 < TRAMOS.length ? cue(words, TRAMOS[i + 1].w, TRAMOS[i + 1].n, FPS) : VOZ_FIN;
    corrimiento += s(t.respiro);
    const enVideo = vozIni + corrimiento; // donde suena el tramo en el video
    return { ...t, vozIni, vozFin, enVideo, corrimiento };
  });
  return filas.map((f, i) => {
    const ini = f.dueno === "propio" ? f.enVideo - s(f.respiro) : f.enVideo;
    const sig = filas[i + 1];
    const fin = sig ? (sig.dueno === "propio" ? sig.enVideo - s(sig.respiro) : sig.enVideo) : f.enVideo + (f.vozFin - f.vozIni) + HOLD_FINAL;
    return { ...f, ini, fin };
  });
})();

export const PONENCIA_NEGOCIOS_IA_DURACION = plan[plan.length - 1].fin;

/** Cuadro del video (global) en que suena la palabra n-ésima de la voz. */
const en = (palabra: string, n = 1) => {
  const v = cue(words, palabra, n, FPS);
  const f = [...plan].reverse().find((p) => v >= p.vozIni) ?? plan[0];
  return v + f.corrimiento;
};

// 2 · Piezas comunes -------------------------------------------------------------------------------------

/** Toma de cine: video sin audio con empuje lento de cámara y fundido corto de entrada. */
const Toma: React.FC<{ src: string; rate?: number; empuje?: [number, number]; desde?: number; fundido?: number }> = ({
  src,
  rate = 1,
  empuje = [1.0, 1.06],
  desde = 0,
  fundido = 8,
}) => {
  const f = useCurrentFrame();
  const p = tween(f, 0, s(6), "glide");
  const entra = fundido ? arrive(f, 0, fundido, "arriveGentle") : 1;
  return (
    <AbsoluteFill style={{ background: "#0B0A08" }}>
      <AbsoluteFill style={{ opacity: entra, transform: `scale(${mix(p, empuje[0], empuje[1])})` }}>
        <OffthreadVideo src={A(`clips/${src}`)} muted playbackRate={rate} startFrom={desde} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Grado de las tomas reales: cálido, grano de película y viñeta. */
const Cine: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill>
    {children}
    <Look grain={0.06} vignette={0.55} warmth="#3A1E08" />
    <BandasCine />
  </AbsoluteFill>
);

/** Franjas 2.39:1 sutiles: lectura de cine sin tapar el cuadro. */
const BandasCine: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 58, background: "#0B0A08" }} />
    <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 58, background: "#0B0A08" }} />
  </AbsoluteFill>
);

/** Fondo del mundo de Claude: negro de marca con retícula casi invisible. */
const FondoClaude: React.FC = () => (
  <AbsoluteFill
    style={{
      background: C.fondo,
      backgroundImage: `linear-gradient(${C.linea}55 1px,transparent 1px),linear-gradient(90deg,${C.linea}55 1px,transparent 1px)`,
      backgroundSize: "80px 80px",
    }}
  />
);

/** Texto que entra por máscara desde abajo (palabra o línea). */
const Entra: React.FC<{ at: number; children: React.ReactNode; dur?: number; style?: React.CSSProperties }> = ({ at, children, dur = 16, style }) => {
  const f = useCurrentFrame();
  const p = arrive(f, at, dur, "arrive");
  const nitidez = arrive(f, at, dur + 8, "arriveSoft");
  return (
    <div style={{ overflow: "hidden", paddingBottom: "0.08em", ...style }}>
      <div style={{ transform: `translateY(${mix(p, 105, 0)}%)`, opacity: p > 0 ? mix(nitidez, 0.4, 1) : 0, filter: `blur(${mix(nitidez, 14, 0)}px)` }}>{children}</div>
    </div>
  );
};

/** Cursor de bloque lima: el objeto que persiste. */
const Cursor: React.FC<{ alto?: number }> = ({ alto = 56 }) => {
  const f = useCurrentFrame();
  return <span style={{ display: "inline-block", width: alto * 0.5, height: alto, background: C.acento, verticalAlign: "middle", opacity: Math.floor(f / 15) % 2 ? 0.15 : 1 }} />;
};

// 3 · Escenas ---------------------------------------------------------------------------------------------

/** Corte interno con zoom y desenfoque que se asienta (en vez de corte seco). */
const useCorte = () => {
  const f = useCurrentFrame();
  return (at: number): React.CSSProperties => {
    const p = arrive(f, at, 12, "arriveSoft");
    return { transform: `scale(${mix(p, 1.08, 1)})`, filter: p < 1 ? `blur(${mix(p, 16, 0)}px)` : undefined, opacity: f >= at ? 1 : 0 };
  };
};

/** Celular plano con pantalla oscura. */
const Celular: React.FC<{ children: React.ReactNode; ancho?: number }> = ({ children, ancho = 460 }) => (
  <div style={{ width: ancho, height: ancho * 2.05, borderRadius: ancho * 0.14, background: "#0B0A08", border: "12px solid #1C1F1A", position: "relative", overflow: "hidden", boxShadow: "0 60px 120px rgba(0,0,0,.7)" }}>
    {children}
  </div>
);

/** Burbuja de chat (genérica, sin marca de ninguna app). */
const Burbuja: React.FC<{ texto: string; propia?: boolean; hora?: string; style?: React.CSSProperties }> = ({ texto, propia, hora, style }) => (
  <div style={{ alignSelf: propia ? "flex-end" : "flex-start", maxWidth: "82%", background: propia ? C.acento : "#F4F1EA", color: propia ? C.fondo : "#1E1D1B", borderRadius: propia ? "26px 26px 6px 26px" : "26px 26px 26px 6px", padding: "16px 22px", fontFamily: F.texto, fontSize: 30, fontWeight: 500, boxShadow: "0 10px 30px rgba(0,0,0,.35)", ...style }}>
    {texto}
    {hora ? <div style={{ fontSize: 16, opacity: 0.6, marginTop: 6, textAlign: "right" }}>{hora}</div> : null}
  </div>
);

/** 01 · Noche: la tienda cerró y el celular no para. */
const EscenaNoche: React.FC<{ base: number }> = () => (
  <Cine>
    <Toma src="01-tienda-noche.mp4" rate={0.42} fundido={s(1.5)} empuje={[1.02, 1.12]} />
  </Cine>
);

/** 02 · Abrumada: las preguntas se apilan. */
const EscenaAbrumada: React.FC<{ base: number; largo: number }> = ({ base, largo }) => {
  const f = useCurrentFrame();
  const mensajes = [
    "¿Tienen domicilio?", "¿A cómo el pan de bono?", "¿Abren mañana temprano?", "Necesito una cotización", "¿Me separan dos tortas?",
    "¿Hacen envíos al centro?", "¿Tienen almojábanas?", "¿Puedo pagar por transferencia?", "¿A qué hora cierran?", "Buenas, ¿siguen abiertos?",
    "¿Hacen pedidos para eventos?", "¿Me mandan la lista de precios?",
  ];
  const cada = (i: number) => Math.round(largo * 0.85 * Math.pow(i / mensajes.length, 1.4));
  const lados = [-1, 1];
  const etiquetas = [
    { at: 6, t: "Preguntas." },
    { at: en("pedidos") - base, t: "Pedidos." },
    { at: en("cotizaciones") - base, t: "Cotizaciones." },
  ];
  etiquetas.forEach((e) => sfx(f, "pop", e.at));
  const sinLeer = mensajes.filter((_, i) => f >= cada(i)).length * 3 + Math.floor(f / 10);
  return (
    <AbsoluteFill>
      <FondoClaude />
      <AbsoluteFill style={{ display: "grid", placeItems: "center" }}>
        <div style={{ transform: `rotate(${mix(tween(f, 0, largo, "glide"), -2, 3)}deg) scale(${mix(tween(f, 0, largo, "glide"), 1, 1.08)})` }}>
          <Celular ancho={380}>
            <div style={{ position: "absolute", top: 70, left: 0, right: 0, textAlign: "center", fontFamily: F.titulo, fontWeight: 700, fontSize: 120, color: C.texto }}>22:{String(5 + Math.floor(f / 20)).padStart(2, "0")}</div>
            <div style={{ position: "absolute", top: 230, right: 40, background: "#D93B2B", color: "#fff", borderRadius: 40, padding: "6px 20px", fontFamily: F.texto, fontWeight: 600, fontSize: 30 }}>{sinLeer} sin leer</div>
          </Celular>
        </div>
      </AbsoluteFill>
      {mensajes.map((m, i) => {
        const at = cada(i);
        const p = arrive(f, at, 14, "arrive");
        const lado = lados[i % 2];
        const fila = Math.floor(i / 2);
        const y = 110 + fila * 128;
        const x = lado < 0 ? 150 + (fila % 2) * 70 : 1290 + ((fila + 1) % 2) * 70;
        return f >= at ? (
          <div key={m} style={{ position: "absolute", left: x, top: y, transform: `translateX(${mix(p, lado * 80, 0)}px) scale(${mix(p, 0.85, 1)})`, opacity: p }}>
            <Burbuja texto={m} />
          </div>
        ) : null;
      })}
      {etiquetas.map((e, i) => {
        const vis = f >= e.at && (i === etiquetas.length - 1 || f < etiquetas[i + 1].at);
        return vis ? (
          <Entra key={e.t} at={e.at} style={{ position: "absolute", left: 0, right: 0, bottom: 36, textAlign: "center" }}>
            <div style={{ fontFamily: F.titulo, fontWeight: 700, fontSize: 84, color: C.acento, textShadow: "0 6px 40px rgba(0,0,0,.9)" }}>{e.t}</div>
          </Entra>
        ) : null;
      })}
      <Look grain={0.05} vignette={0.5} />
    </AbsoluteFill>
  );
};

/** 03 · El empleado nuevo: Bambú entra a la tienda. */
const EscenaEmpleado: React.FC<{ base: number }> = ({ base }) => {
  const f = useCurrentFrame();
  sfx(f, "riser", en("cansa") - base - 10, EPICO.subida);
  return (
    <Cine>
      <Toma src="02-bambu-entra.mp4" rate={0.62} empuje={[1.0, 1.1]} />
    </Cine>
  );
};

/** 04 · «Eso es la inteligencia artificial»: golpe tipográfico. */
const EscenaIA: React.FC<{ base: number }> = ({ base }) => {
  const f = useCurrentFrame();
  const ia = en("inteligencia", 1) - base;
  sfx(f, "hit", ia, EPICO.golpe);
  return (
    <AbsoluteFill>
      <FondoClaude />
      <div style={{ position: "absolute", left: 160, top: 330 }}>
        <Entra at={2} dur={12}>
          <div style={{ fontFamily: F.titulo, fontWeight: 500, fontSize: 64, color: C.suave }}>Eso es la</div>
        </Entra>
        <Entra at={ia} dur={10}>
          <div style={{ fontFamily: F.titulo, fontWeight: 700, fontSize: 170, color: C.texto, lineHeight: 0.95, letterSpacing: -3 }}>INTELIGENCIA</div>
        </Entra>
        <Entra at={ia + 6} dur={10}>
          <div style={{ fontFamily: F.titulo, fontWeight: 700, fontSize: 170, color: C.acento, lineHeight: 0.95, letterSpacing: -3 }}>ARTIFICIAL</div>
        </Entra>
      </div>
      <Look grain={0.04} vignette={0.45} />
    </AbsoluteFill>
  );
};

/** Etiqueta del uso, arriba a la izquierda, constante en los cuatro usos. */
const Uso: React.FC<{ n: string; texto: string }> = ({ n, texto }) => (
  <div style={{ position: "absolute", left: 110, top: 96, display: "flex", alignItems: "baseline", gap: 22 }}>
    <Entra at={0} dur={12}>
      <div style={{ fontFamily: F.mono, fontSize: 30, color: C.acento }}>{n}</div>
    </Entra>
    <Entra at={3} dur={14}>
      <div style={{ fontFamily: F.titulo, fontWeight: 700, fontSize: 58, color: C.texto }}>{texto}</div>
    </Entra>
  </div>
);

/** 05 · Atiende por WhatsApp: Bambú responde al instante. */
const EscenaWhatsapp: React.FC<{ base: number; largo: number }> = ({ largo }) => {
  const f = useCurrentFrame();
  const llega = 14;
  const responde = 40;
  sfx(f, "pop", llega);
  sfx(f, "pop", responde);
  return (
    <AbsoluteFill>
      <FondoClaude />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1020, height: 1080, overflow: "hidden" }}>
        <Cine>
          <Toma src="03-bambu-celular.mp4" rate={largo > s(4) ? 1 : 1.2} fundido={0} />
        </Cine>
      </div>
      <div style={{ position: "absolute", left: 1170, top: 90 }}>
        <Celular ancho={460}>
          <div style={{ position: "absolute", inset: "70px 22px 22px", display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ textAlign: "center", fontFamily: F.texto, fontSize: 18, color: C.suave }}>hoy · 11:48 p. m.</div>
            <div style={{ opacity: arrive(f, llega, 10, "arriveGentle"), transform: `translateY(${mix(arrive(f, llega, 14, "arrive"), 30, 0)}px)`, display: "flex", flexDirection: "column" }}>
              <Burbuja texto="¿Tienen pan de bono?" />
            </div>
            <div style={{ opacity: arrive(f, responde, 10, "arriveGentle"), transform: `translateY(${mix(arrive(f, responde, 14, "arrive"), 30, 0)}px)`, display: "flex", flexDirection: "column" }}>
              <Burbuja propia texto="¡Claro! Sale calientico a las 6 a. m. ¿Te separo unos?" />
            </div>
          </div>
        </Celular>
      </div>
      <Uso n="01" texto="Atiende a cualquier hora" />
      <Look grain={0.04} vignette={0.4} />
    </AbsoluteFill>
  );
};

/** 06 · La página web: el boceto se vuelve la web real. */
const EscenaWeb: React.FC<{ base: number; largo: number }> = ({ largo }) => {
  const f = useCurrentFrame();
  const real = arrive(f, 18, 22, "move");
  sfx(f, "whoosh.long", 16, EPICO.paso);
  return (
    <AbsoluteFill>
      <FondoClaude />
      <div style={{ position: "absolute", left: 300, top: 220, width: 1320, height: 780, borderRadius: 18, overflow: "hidden", border: `2px solid ${C.linea}`, background: "#F1E8D2", boxShadow: "0 50px 90px rgba(0,0,0,.6)", transform: `scale(${mix(tween(f, 0, largo, "glide"), 0.96, 1.02)})` }}>
        <div style={{ height: 40, background: "#1A1F15" }} />
        <AbsoluteFill style={{ top: 40, opacity: 1 - real }}>
          {[[60, 50, 640, 70], [60, 150, 500, 36], [60, 220, 380, 36], [60, 310, 230, 64], [740, 50, 500, 380], [60, 480, 1180, 220]].map(([x, y, w, h], i) => (
            <div key={i} style={{ position: "absolute", left: x, top: y, width: w, height: h, border: "3px solid #3A3530", borderRadius: 6 }} />
          ))}
        </AbsoluteFill>
        <div style={{ position: "absolute", top: 40, left: 0, width: 1320, opacity: real, transform: `translateY(${-mix(tween(f, 30, largo, "glide"), 0, 380)}px)` }}>
          <Img src={A("web-taller-1280.png")} style={{ width: 1320 }} />
        </div>
      </div>
      <Uso n="02" texto="Tu página web, en una tarde" />
      <Look grain={0.04} vignette={0.4} />
    </AbsoluteFill>
  );
};

/** 07 · Contenido: publicaciones, fotos y videos que salen solos. */
const EscenaContenido: React.FC<{ base: number; largo: number }> = ({ base }) => {
  const f = useCurrentFrame();
  const fotos = en("fotos") - base;
  const videos = en("videos") - base;
  const piezas = [
    { at: 2, img: "fotos/panadera.jpg", x: 330, y: 250, w: 360, h: 640, r: -4, video: false },
    { at: 8, img: "fotos/peluquera.jpg", x: 730, y: 210, w: 360, h: 640, r: 2, video: false },
    { at: fotos, img: "fotos/ferretero.jpg", x: 1130, y: 260, w: 360, h: 640, r: 5, video: false },
    { at: videos, img: "fotos/bambu.jpg", x: 1490, y: 300, w: 330, h: 590, r: -3, video: true },
  ];
  piezas.forEach((p) => sfx(f, "whoosh.short", p.at));
  return (
    <AbsoluteFill>
      <FondoClaude />
      {piezas.map((p) => {
        const k = arrive(f, p.at, 16, "arriveSoft");
        return (
          <div key={p.img} style={{ position: "absolute", left: p.x, top: p.y, width: p.w, height: p.h, borderRadius: 30, overflow: "hidden", border: "8px solid #1C1F1A", transform: `translateY(${mix(k, 120, 0)}px) rotate(${p.r}deg)`, opacity: k, boxShadow: "0 40px 80px rgba(0,0,0,.6)", filter: k < 1 ? `blur(${mix(k, 10, 0)}px)` : undefined }}>
            <Img src={A(p.img)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            {p.video ? <div style={{ position: "absolute", left: "50%", top: "50%", width: 90, height: 90, marginLeft: -45, marginTop: -45, borderRadius: 45, background: "rgba(0,0,0,.45)", display: "grid", placeItems: "center", color: "#fff", fontSize: 40 }}>▶</div> : null}
          </div>
        );
      })}
      <Uso n="03" texto="Publicaciones, fotos y videos" />
      <Look grain={0.04} vignette={0.4} />
    </AbsoluteFill>
  );
};

/** 08 · Procesos: inventario ordenado y tareas encadenadas que se hacen solas. */
const EscenaProcesos: React.FC<{ base: number; largo: number }> = ({ base }) => {
  const f = useCurrentFrame();
  const tareas = en("tareas") - base;
  const solas = en("solas") - base;
  const filas = [
    { p: "Pan de bono", e: "Hay", c: C.acento },
    { p: "Almojábanas", e: "Pocos", c: "#E8B04B" },
    { p: "Buñuelos", e: "Hay", c: C.acento },
    { p: "Tortas", e: "Pedir", c: "#E0644B" },
    { p: "Pan aliñado", e: "Hay", c: C.acento },
  ];
  const pasos = ["Pedido", "Cobro", "Mensaje"];
  pasos.forEach((_, i) => sfx(f, "tick", tareas + 12 + i * 12));
  sfx(f, "bell", solas);
  return (
    <AbsoluteFill>
      <FondoClaude />
      <div style={{ position: "absolute", left: 110, top: 260, width: 720, fontFamily: F.texto }}>
        <div style={{ display: "flex", justifyContent: "space-between", color: C.suave, fontSize: 24, fontFamily: F.mono, paddingBottom: 14, borderBottom: `2px solid ${C.linea}` }}>
          <span>PRODUCTO</span>
          <span>ESTADO</span>
        </div>
        {filas.map((r, i) => {
          const k = arrive(f, 8 + i * 5, 12, "arriveSoft");
          return (
            <div key={r.p} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "22px 0", borderBottom: `1px solid ${C.linea}`, opacity: k, transform: `translateX(${mix(k, -30, 0)}px)` }}>
              <span style={{ fontSize: 36, color: C.texto }}>{r.p}</span>
              <span style={{ fontSize: 26, fontWeight: 600, color: C.fondo, background: r.c, borderRadius: 30, padding: "6px 22px" }}>{r.e}</span>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 960, top: 420, display: "flex", alignItems: "center", gap: 26 }}>
        {pasos.map((p, i) => {
          const at = tareas + i * 12;
          const k = arrive(f, at, 14, "arriveSoft");
          const ok = arrive(f, at + 12, 10, "arrive");
          return (
            <React.Fragment key={p}>
              {i ? <div style={{ width: 70, height: 6, background: C.acento, transform: `scaleX(${arrive(f, at - 6, 10, "arrive")})`, transformOrigin: "left" }} /> : null}
              <div style={{ opacity: k, transform: `scale(${mix(k, 0.8, 1)})`, border: `3px solid ${ok > 0.5 ? C.acento : C.linea}`, background: C.superficie, borderRadius: 24, padding: "30px 30px", textAlign: "center", minWidth: 200 }}>
                <div style={{ fontFamily: F.titulo, fontWeight: 700, fontSize: 40, color: C.texto }}>{p}</div>
                <div style={{ fontSize: 40, color: C.acento, opacity: ok }}>✓</div>
              </div>
            </React.Fragment>
          );
        })}
      </div>
      <Entra at={solas} style={{ position: "absolute", left: 960, top: 700 }}>
        <div style={{ fontFamily: F.titulo, fontWeight: 700, fontSize: 72, color: C.acento }}>se hacen solas.</div>
      </Entra>
      <Uso n="04" texto="Inventario y tareas" />
      <Look grain={0.04} vignette={0.4} />
    </AbsoluteFill>
  );
};

/** 09 · Saber pedir: un pedido en palabras normales y las 4 preguntas. */
const EscenaPedir: React.FC<{ base: number; largo: number }> = ({ base }) => {
  const f = useCurrentFrame();
  const pedir = en("pedir") - base;
  const pedido = "Soy dueña de una panadería en Laureles. Escríbeme tres mensajes cortos para ofrecer pan de bono caliente a mis clientes de WhatsApp, en tono cercano.";
  const letras = Math.max(0, Math.min(pedido.length, Math.floor((f - 10) * 3.2)));
  const preguntas = ["¿Quién eres?", "¿Qué necesitas?", "¿Para quién es?", "¿Cómo lo quieres?"];
  const chips = Math.min(pedir, 10 + Math.ceil(pedido.length / 3.2) + 6);
  preguntas.forEach((_, i) => sfx(f, "pop", chips + i * 6));
  return (
    <AbsoluteFill>
      <FondoClaude />
      <div style={{ position: "absolute", left: 160, top: 170 }}>
        <Entra at={0}>
          <div style={{ fontFamily: F.titulo, fontWeight: 700, fontSize: 80, color: C.texto }}>Solo necesitas saber pedir.</div>
        </Entra>
      </div>
      <div style={{ position: "absolute", left: 160, top: 360, width: 1600, background: C.superficie, border: `2px solid ${C.linea}`, borderRadius: 28, padding: "36px 44px", fontFamily: F.texto, fontSize: 40, lineHeight: 1.45, color: C.texto, minHeight: 230 }}>
        {pedido.slice(0, letras)}
        <Cursor alto={40} />
      </div>
      <div style={{ position: "absolute", left: 160, top: 690, display: "flex", gap: 24 }}>
        {preguntas.map((q, i) => {
          const k = arrive(f, chips + i * 6, 14, "arriveSoft");
          return (
            <div key={q} style={{ opacity: k, transform: `translateY(${mix(k, 30, 0)}px)`, background: C.acento, color: C.fondo, borderRadius: 40, padding: "18px 34px", fontFamily: F.titulo, fontWeight: 700, fontSize: 38 }}>
              {q}
            </div>
          );
        })}
      </div>
      <Look grain={0.04} vignette={0.4} />
    </AbsoluteFill>
  );
};

/** 10 · Todos pueden: panadera, peluquera y ferretero. */
const EscenaTodos: React.FC<{ base: number; largo: number }> = ({ base }) => {
  const f = useCurrentFrame();
  const corte = useCorte();
  const t = [
    { at: 0, src: "06-panadera-sonrie.mp4", nombre: "La panadería" },
    { at: en("peluquería") - base, src: "04-peluquera.mp4", nombre: "La peluquería" },
    { at: en("ferretería") - base, src: "05-ferretero.mp4", nombre: "La ferretería" },
  ];
  const todos = en("Todos", 2) - base;
  t.forEach((x) => sfx(f, "whoosh.long", x.at, EPICO.barrido));
  return (
    <AbsoluteFill style={{ background: "#0B0A08" }}>
      {t.map((x, i) => (
        <div key={x.src} style={{ position: "absolute", top: 0, bottom: 0, left: i * 640, width: 640, overflow: "hidden", ...corte(x.at) }}>
          <Sequence from={x.at}>
            <AbsoluteFill style={{ width: 1920, left: -640 }}>
              <Toma src={x.src} rate={0.9} fundido={0} />
            </AbsoluteFill>
          </Sequence>
          <Entra at={x.at + 6} style={{ position: "absolute", left: 40, bottom: 110 }}>
            <div style={{ fontFamily: F.titulo, fontWeight: 700, fontSize: 52, color: "#F7F1E6", textShadow: "0 4px 30px rgba(0,0,0,.7)" }}>{x.nombre}</div>
          </Entra>
        </div>
      ))}
      <Look grain={0.06} vignette={0.5} warmth="#3A1E08" />
      <BandasCine />
      <Entra at={todos} style={{ position: "absolute", left: 0, right: 0, top: 120, textAlign: "center" }}>
        <div style={{ fontFamily: F.titulo, fontWeight: 700, fontSize: 120, color: "#F7F1E6", textShadow: "0 6px 50px rgba(0,0,0,.8)" }}>Todos pueden.</div>
      </Entra>
    </AbsoluteFill>
  );
};

/** 11 · Cierre: trabaja menos, vende más; título de la charla y firma. */
const EscenaCierre: React.FC<{ base: number; largo: number }> = ({ base }) => {
  const f = useCurrentFrame();
  const trabaja = en("Trabaja") - base;
  const vende = en("vende") - base;
  const con = en("con") - base;
  const ia = en("IA") - base;
  const empezamos = en("Empezamos") - base;
  const firma = empezamos + s(1.6);
  sfx(f, "hit", trabaja, EPICO.sub);
  sfx(f, "hit", vende, EPICO.sub);
  sfx(f, "riser", ia - 30, EPICO.subida);
  sfx(f, "hit", empezamos, EPICO.golpe);
  sfx(f, "hit", firma, EPICO.sub);
  const t = { fontFamily: F.titulo, fontWeight: 700, color: C.texto, lineHeight: 0.95, letterSpacing: -2 } as const;
  return (
    <AbsoluteFill style={{ background: "#0B0A08" }}>
      <Sequence durationInFrames={ia}>
        <Cine>
          <Toma src="06-alexander-bambu-tienda.mp4" rate={0.6} empuje={[1.0, 1.08]} />
          <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(0,0,0,.85) 0%, rgba(0,0,0,.4) 50%, transparent 75%)", opacity: arrive(f, trabaja - 10, 20, "arriveGentle") }} />
          <div style={{ position: "absolute", left: 130, top: 300 }}>
            <Entra at={trabaja}>
              <div style={{ ...t, fontSize: 140 }}>TRABAJA MENOS.</div>
            </Entra>
            <Entra at={vende}>
              <div style={{ ...t, fontSize: 140, color: C.acento }}>VENDE MÁS.</div>
            </Entra>
            <Entra at={con} style={{ marginTop: 30 }}>
              <div style={{ ...t, fontSize: 52, fontWeight: 500 }}>Con lo que ya tienes en el celular.</div>
            </Entra>
          </div>
        </Cine>
      </Sequence>
      <Sequence from={ia}>
        <FondoClaude />
        <AbsoluteFill style={{ display: "grid", placeItems: "center", textAlign: "center" }}>
          <div style={{ opacity: 1 - arrive(f, firma - 8, 10, "arriveGentle") }}>
            <Entra at={0} dur={14}>
              <div style={{ ...t, fontSize: 64, fontWeight: 500, color: C.suave }}>IA aplicada a los</div>
            </Entra>
            <Entra at={8} dur={14}>
              <div style={{ ...t, fontSize: 190 }}>NEGOCIOS</div>
            </Entra>
            <Entra at={empezamos - ia} dur={10} style={{ marginTop: 20 }}>
              <div style={{ ...t, fontSize: 90, color: C.acento }}>Empezamos.</div>
            </Entra>
          </div>
        </AbsoluteFill>
        <AbsoluteFill style={{ display: "grid", placeItems: "center", opacity: arrive(f, firma, 18, "arriveGentle") }}>
          <div style={{ textAlign: "center" }}>
            <Entra at={firma - ia} dur={18}>
              <div style={{ fontFamily: F.texto, fontWeight: 500, fontSize: 44, letterSpacing: 10, color: C.suave, textTransform: "uppercase" }}>Alexander Cast</div>
            </Entra>
            <Entra at={firma - ia + 8} dur={18} style={{ marginTop: 14 }}>
              <div style={{ fontFamily: F.titulo, fontWeight: 700, fontSize: 120, color: C.texto, letterSpacing: -2 }}>El Master IA</div>
            </Entra>
            <div style={{ margin: "26px auto 0", height: 6, width: 220, background: C.acento, transform: `scaleX(${arrive(f, firma + 16, 20, "arrive")})` }} />
          </div>
        </AbsoluteFill>
        <Look grain={0.04} vignette={0.5} />
      </Sequence>
    </AbsoluteFill>
  );
};

// 4 · Montaje ---------------------------------------------------------------------------------------------

const Transicion: React.FC<{ children: React.ReactNode; activa: boolean }> = ({ children, activa }) => {
  const f = useCurrentFrame();
  if (!activa) return <AbsoluteFill>{children}</AbsoluteFill>;
  const p = arrive(f, 0, 14, "arriveSoft");
  return <AbsoluteFill style={{ transform: `scale(${mix(p, 1.12, 1)})`, filter: p < 1 ? `blur(${mix(p, 18, 0)}px) brightness(${mix(p, 1.6, 1)})` : undefined }}>{children}</AbsoluteFill>;
};

const Destello: React.FC<{ at: number[] }> = ({ at }) => {
  const f = useCurrentFrame();
  const v = Math.max(0, ...at.map((a) => (f >= a && f < a + 8 ? 1 - arrive(f, a, 8, "arriveGentle") : 0)));
  return v > 0 ? <AbsoluteFill style={{ background: "#FFF8E6", opacity: v * 0.55, mixBlendMode: "screen", pointerEvents: "none" }} /> : null;
};

const ESCENAS: Record<string, React.FC<{ base: number; largo: number }>> = {
  noche: EscenaNoche,
  abrumada: EscenaAbrumada,
  empleado: EscenaEmpleado,
  ia: EscenaIA,
  whatsapp: EscenaWhatsapp,
  web: EscenaWeb,
  contenido: EscenaContenido,
  procesos: EscenaProcesos,
  pedir: EscenaPedir,
  todos: EscenaTodos,
  cierre: EscenaCierre,
};

export const MUSICA_NEGOCIOS = "musica/ponencia-negocios/musica.mp3";

const hayVoz = (frame: number) => plan.some((p) => frame >= p.enVideo && frame < p.enVideo + (p.vozFin - p.vozIni));

export const PonenciaNegociosIA: React.FC = () => (
  <AbsoluteFill style={{ background: "#0B0A08" }}>
    {plan.map((p) => {
      const Escena = ESCENAS[p.id];
      return (
        <Sequence key={p.id} from={p.ini} durationInFrames={p.fin - p.ini} name={p.id}>
          <Transicion activa={p.id !== "noche" && p.id !== "ia"}>
            <Escena base={p.ini} largo={p.fin - p.ini} />
          </Transicion>
        </Sequence>
      );
    })}
    {plan.map((p) => (
      <Sequence key={`voz-${p.id}`} from={p.enVideo} durationInFrames={p.vozFin - p.vozIni} name={`voz ${p.id}`}>
        <Audio src={staticFile("voz/ponencia-negocios-ia.mp3")} startFrom={p.vozIni} endAt={p.vozFin} />
      </Sequence>
    ))}
    <Destello at={[en("inteligencia", 1), en("Empezamos")]} />
    <Audio src={staticFile(MUSICA_NEGOCIOS)} volume={(f) => (hayVoz(f) ? 0.22 : 0.6) * Math.min(1, Math.max(0, (PONENCIA_NEGOCIOS_IA_DURACION - f) / s(3)))} />
  </AbsoluteFill>
);
