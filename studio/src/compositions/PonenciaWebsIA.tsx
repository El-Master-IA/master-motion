import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import voz from "../data/ponencia-webs-ia.voz.json";
import { Look } from "../components/presets/Look";
import { cue, loadWords, sfx } from "../lib/cues";
import { FPS } from "../lib/formatos";
import { arrive, leave, mix, tween } from "../lib/motion";
import { marca } from "../marca/marca";

/**
 * «PonenciaWebsIA» · apertura de la ponencia «Webs con IA» (storyboards/PonenciaWebsIA.guion.md,
 * estilo en PonenciaWebsIA-estilo.md). 16:9, ~2 min.
 *
 * La voz (71 s) se reparte en 10 tramos, uno por beat, separados por respiros de música: así la pieza dura
 * ~2 min sin estirar la locución. Todo tiempo cuelga de una palabra de la voz (`en()`), ya trasladada a la
 * línea de tiempo del video. Dos mundos: el real (tomas de cine generadas) y el de Claude (negro + lima).
 */

const C = marca.colores;
const F = { titulo: marca.fuenteTitulo, texto: marca.fuenteTexto, mono: marca.fuenteMono };
const A = (f: string) => staticFile(`assets/ponencia-webs-ia/${f}`);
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
  { id: "idea", w: "Todos", n: 1, respiro: 9, dueno: "propio" },
  { id: "muro", w: "Y", n: 1, respiro: 1.2, dueno: "propio" },
  { id: "linea", w: "Eso", n: 1, respiro: 3.5, dueno: "propio" },
  { id: "historia", w: "Le", n: 1, respiro: 1.2, dueno: "propio" },
  { id: "forma", w: "Y", n: 3, respiro: 0.6, dueno: "propio" },
  { id: "pelicula", w: "Una", n: 6, respiro: 2.5, dueno: "propio" },
  { id: "poder", w: "No", n: 2, respiro: 8, dueno: "anterior" },
  { id: "conversacion", w: "Lo", n: 2, respiro: 1, dueno: "propio" },
  { id: "depende", w: "Y", n: 8, respiro: 1.5, dueno: "propio" },
  { id: "futuro", w: "Webs", n: 1, respiro: 4.5, dueno: "propio" },
];
const HOLD_FINAL = s(10);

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

export const PONENCIA_WEBS_IA_DURACION = plan[plan.length - 1].fin;

/** Cuadro del video (global) en que suena la palabra n-ésima de la voz. */
const en = (palabra: string, n = 1) => {
  const v = cue(words, palabra, n, FPS);
  const f = [...plan].reverse().find((p) => v >= p.vozIni) ?? plan[0];
  return v + f.corrimiento;
};
const tramo = (id: string) => plan.find((p) => p.id === id)!;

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

/** 01 · La idea: la noche de El Master IA, la panadera, el mecánico. */
const EscenaIdea: React.FC<{ base: number }> = ({ base }) => {
  const panadera = en("una", 2) - base - 10;
  const mecanico = en("taller") - base - 6;
  return (
    <Cine>
      <Sequence durationInFrames={panadera}>
        <Toma src="03-noche-bambu-duerme.mp4" rate={0.6} fundido={s(2)} empuje={[1.04, 1.12]} />
      </Sequence>
      <Sequence from={panadera} durationInFrames={mecanico - panadera}>
        <Toma src="01-panadera.mp4" rate={0.8} fundido={0} />
      </Sequence>
      <Sequence from={mecanico}>
        <Toma src="02-mecanico.mp4" rate={0.8} fundido={0} empuje={[1.02, 1.1]} />
      </Sequence>
    </Cine>
  );
};

/** 02 · El muro: cotización, semanas y el «no es para ti». */
const EscenaMuro: React.FC<{ base: number }> = ({ base }) => {
  const f = useCurrentFrame();
  const cot = 6;
  const tacha = en("cuesta") - base;
  const sem = en("semanas", 1) - base;
  const no = en("ti", 1) - base;
  sfx(f, "hit", cot, EPICO.sub);
  sfx(f, "hit", sem, EPICO.sub);
  sfx(f, "hit", no, EPICO.impacto);
  const papel = "#EDE6D8";
  const tarjeta = (at: number, rot: number, x: number, y: number, hijo: React.ReactNode) => {
    const p = arrive(f, at, 14, "arrive");
    return (
      <div style={{ position: "absolute", left: x, top: y, transform: `translateY(${mix(p, -60, 0)}px) rotate(${rot}deg) scale(${mix(p, 1.08, 1)})`, opacity: p, boxShadow: "0 24px 40px rgba(0,0,0,.45)" }}>
        {hijo}
      </div>
    );
  };
  const dias = Math.round(mix(arrive(f, sem, 30, "arriveSoft"), 0, 42));
  const sello = arrive(f, no, 8, "arrive");
  const oscurece = leave(f, tramo("muro").fin - tramo("muro").ini - 12, 12, "leave");
  return (
    <AbsoluteFill style={{ background: "#1B1610", opacity: 1 - oscurece * 0 }}>
      <AbsoluteFill style={{ transform: `scale(${mix(tween(f, 0, 300, "glide"), 1, 1.06)})` }}>
        {tarjeta(
          cot,
          -4,
          260,
          190,
          <div style={{ width: 560, height: 700, background: papel, padding: 48, fontFamily: F.texto, color: "#2A2520" }}>
            <div style={{ fontFamily: F.mono, fontSize: 22, letterSpacing: 2, opacity: 0.6 }}>COTIZACIÓN N.º 0042</div>
            <div style={{ fontFamily: F.titulo, fontWeight: 700, fontSize: 46, marginTop: 30 }}>Sitio web corporativo</div>
            {["Diseño", "Desarrollo", "Contenidos", "Ajustes"].map((r) => (
              <div key={r} style={{ display: "flex", justifyContent: "space-between", borderBottom: "2px solid #2A252022", padding: "18px 0", fontSize: 26 }}>
                <span>{r}</span>
                <span style={{ fontFamily: F.mono }}>$ ——</span>
              </div>
            ))}
            <div style={{ position: "relative", fontFamily: F.titulo, fontWeight: 700, fontSize: 64, marginTop: 40 }}>
              $ 8.500.000
              <div style={{ position: "absolute", left: -10, right: 60, top: "52%", height: 8, background: "#B3261E", transform: `scaleX(${arrive(f, tacha, 12, "arrive")})`, transformOrigin: "left" }} />
            </div>
          </div>,
        )}
        {tarjeta(
          sem,
          3,
          930,
          260,
          <div style={{ width: 640, background: papel, padding: 40, fontFamily: F.texto, color: "#2A2520" }}>
            <div style={{ fontFamily: F.mono, fontSize: 22, letterSpacing: 2, opacity: 0.6 }}>CALENDARIO DEL PROYECTO</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 8, marginTop: 24 }}>
              {Array.from({ length: 42 }, (_, i) => (
                <div key={i} style={{ height: 44, border: "2px solid #2A252033", position: "relative" }}>
                  {i < dias ? <div style={{ position: "absolute", inset: 6, borderTop: "4px solid #2A2520", transform: "rotate(-35deg) translateY(12px)" }} /> : null}
                </div>
              ))}
            </div>
            <div style={{ fontFamily: F.titulo, fontWeight: 700, fontSize: 72, marginTop: 24 }}>{Math.ceil(dias / 7)} semanas</div>
          </div>,
        )}
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 760,
          top: 380,
          transform: `rotate(-12deg) scale(${mix(sello, 2.4, 1)})`,
          opacity: sello,
          border: "14px solid #B3261E",
          color: "#B3261E",
          fontFamily: F.titulo,
          fontWeight: 700,
          fontSize: 200,
          padding: "0 50px",
          lineHeight: 1.1,
          mixBlendMode: "multiply",
        }}
      >
        NO
      </div>
      <Look grain={0.08} vignette={0.6} />
    </AbsoluteFill>
  );
};

/** 03 · El giro: silencio, la toma de El Master IA tecleando y la línea en la terminal. */
const EscenaLinea: React.FC<{ base: number }> = ({ base }) => {
  const f = useCurrentFrame();
  const hoy = en("Hoy") - base;
  const linea = en("línea", 1) - base;
  const claude = en("Claude", 1) - base;
  sfx(f, "riser", hoy - 30, EPICO.subida);
  sfx(f, "hit", linea, EPICO.golpe);
  const prompt = "quiero la web de mi taller de bicicletas";
  const tecleo = Math.max(0, Math.min(prompt.length, Math.floor((f - linea) / 1.2)));
  const sub = arrive(f, linea + 6, 18, "arrive");
  return (
    <AbsoluteFill style={{ background: "#0B0A08" }}>
      {f < hoy ? (
        <AbsoluteFill style={{ display: "grid", placeItems: "center" }}>
          <div style={{ transform: `scale(${mix(tween(f, 0, hoy, "glide"), 1, 1.8)})` }}><Cursor alto={70} /></div>
        </AbsoluteFill>
      ) : null}
      <Sequence from={hoy} durationInFrames={linea - hoy}>
        <Cine>
          <Toma src="04-teclea-bambu-despierta.mp4" fundido={6} />
        </Cine>
      </Sequence>
      <Sequence from={linea}>
        <FondoClaude />
        <AbsoluteFill style={{ padding: "0 180px", justifyContent: "center", transform: `scale(${mix(tween(f, linea, 120, "glide"), 1.04, 1)})` }}>
          <div style={{ fontFamily: F.mono, fontSize: 34, color: C.texto, letterSpacing: 8, opacity: arrive(f, claude, 12, "arriveGentle") }}>CLAUDE</div>
          <div style={{ marginTop: 26, fontFamily: F.mono, fontSize: 64, color: C.texto }}>
            <span style={{ color: C.acento }}>&gt; </span>
            {prompt.slice(0, tecleo)}
            <Cursor alto={64} />
          </div>
          <div style={{ marginTop: 28, height: 6, width: 1400, background: C.acento, transform: `scaleX(${sub})`, transformOrigin: "left" }} />
        </AbsoluteFill>
        <Look grain={0.04} vignette={0.45} />
      </Sequence>
    </AbsoluteFill>
  );
};

/** 04 · La escucha: la conversación y el mood board que brota alrededor. */
const EscenaHistoria: React.FC<{ base: number }> = ({ base }) => {
  const f = useCurrentFrame();
  const trabaja = en("trabajar") - base;
  const negocio = en("Entiende") - base;
  const estilo = en("encuentra") - base;
  const palabras = en("escribe") - base;
  const lineas = [
    { at: 0, t: "> quiero la web de mi taller de bicicletas", c: C.texto },
    { at: trabaja, t: "● Leyendo tu historia…", c: C.suave },
    { at: negocio, t: "● Investigando talleres de tu ciudad", c: C.suave },
    { at: estilo, t: "● Paleta: crema, grafito, rojo óxido", c: C.suave },
    { at: palabras, t: "● Escribiendo los textos con tu voz", c: C.suave },
    { at: palabras + 40, t: "✓ Concepto listo", c: C.acento },
  ];
  lineas.forEach((l, i) => i && sfx(f, "tick", l.at));
  const tarjetas = [
    { at: 12, x: 1020, y: 130, w: 440, h: 290, img: "capturas/artesanal-1280.png", r: -3 },
    { at: trabaja + 10, x: 1490, y: 200, w: 380, h: 250, img: "capturas/editorial-1280.png", r: 4 },
    { at: negocio, x: 1060, y: 480, w: 400, h: 260, img: "capturas/collage-zine-1280.png", r: 2 },
    { at: palabras, x: 1500, y: 520, w: 360, h: 240, img: "capturas/reticula-suiza-1280.png", r: -4 },
  ];
  const paleta = ["#EFE6D2", "#1E1D1B", "#A8432A", "#C9B98F"];
  return (
    <AbsoluteFill>
      <FondoClaude />
      <div style={{ position: "absolute", left: 100, top: 260, width: 900, fontFamily: F.mono, fontSize: 40, lineHeight: 1.9 }}>
        {lineas.map((l) => (
          <div key={l.t} style={{ color: l.c, opacity: arrive(f, l.at, 8, "arriveGentle") }}>
            {l.t}
          </div>
        ))}
      </div>
      {tarjetas.map((t) => {
        const p = arrive(f, t.at, 20, "arriveSoft");
        return (
          <div key={t.img} style={{ position: "absolute", left: t.x, top: t.y, width: t.w, height: t.h, transform: `translateY(${mix(p, 40, 0)}px) rotate(${t.r}deg)`, opacity: p, boxShadow: "0 30px 50px rgba(0,0,0,.6)", border: `1px solid ${C.linea}` }}>
            <Img src={A(t.img)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 1080, top: 850, display: "flex", gap: 18 }}>
        {paleta.map((c, i) => {
          const p = arrive(f, estilo + i * 4, 14, "arriveSoft");
          return <div key={c} style={{ width: 92, height: 92, borderRadius: 46, background: c, transform: `scale(${mix(p, 0.6, 1)})`, opacity: p, border: `2px solid ${C.linea}` }} />;
        })}
        <div style={{ marginLeft: 24, fontFamily: F.titulo, fontWeight: 700, fontSize: 64, color: C.texto, opacity: arrive(f, palabras, 14, "arriveGentle") }}>Aa</div>
      </div>
      <Look grain={0.04} vignette={0.4} />
    </AbsoluteFill>
  );
};

/** 05 · Nace: el boceto se vuelve la web real, se revisa y Bambú pega la cara a la pantalla. */
const EscenaForma: React.FC<{ base: number; largo: number }> = ({ base, largo }) => {
  const f = useCurrentFrame();
  const forma = en("forma") - base;
  const revisa = en("revisa") - base;
  const bien = en("bien") - base;
  const bambu = largo - s(2.6);
  sfx(f, "whoosh.long", forma, EPICO.paso);
  sfx(f, "tick", revisa + 10);
  sfx(f, "tick", revisa + 26);
  sfx(f, "bell", bien);
  const real = arrive(f, forma, 26, "move");
  const scroll = tween(f, forma + 20, s(5), "glide");
  return (
    <AbsoluteFill>
      <FondoClaude />
      <div style={{ position: "absolute", left: 110, top: 110, width: 1240, height: 860, borderRadius: 18, overflow: "hidden", border: `2px solid ${C.linea}`, background: "#F1E8D2", boxShadow: "0 50px 90px rgba(0,0,0,.6)" }}>
        <div style={{ height: 44, background: "#1A1F15", display: "flex", alignItems: "center", gap: 10, paddingLeft: 18 }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ width: 14, height: 14, borderRadius: 7, background: C.linea }} />
          ))}
        </div>
        {/* Boceto: cajas a lápiz */}
        <AbsoluteFill style={{ top: 44, opacity: 1 - real, padding: 60 }}>
          {[
            [60, 40, 700, 70],
            [60, 140, 560, 40],
            [60, 220, 420, 40],
            [60, 320, 260, 70],
            [700, 40, 420, 400],
            [60, 520, 1060, 240],
          ].map(([x, y, w, h], i) => (
            <div key={i} style={{ position: "absolute", left: x, top: y, width: w, height: h, border: "3px solid #3A3530", borderRadius: 6, opacity: arrive(f, i * 5, 10, "arriveGentle") }} />
          ))}
        </AbsoluteFill>
        <div style={{ position: "absolute", top: 44, left: 0, width: 1240, opacity: real, transform: `translateY(${-mix(scroll, 0, 1000)}px)` }}>
          <Img src={A("web-taller-1280.png")} style={{ width: 1240 }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 1400, bottom: 160, width: 440, fontFamily: F.mono, fontSize: 30, color: C.suave, lineHeight: 1.8 }}>
        {["revisando diseño", "revisando textos", "revisando celular"].map((t, i) => (
          <div key={t} style={{ opacity: arrive(f, revisa + i * 14, 8, "arriveGentle") }}>
            {t} <span style={{ color: C.acento }}>✓</span>
          </div>
        ))}
        <div style={{ fontFamily: F.titulo, fontWeight: 700, fontSize: 64, color: C.acento, opacity: arrive(f, bien, 10, "arrive") }}>bien ✓</div>
      </div>
      <Look grain={0.04} vignette={0.4} />
      <Sequence from={bambu}>
        <Cine>
          <Toma src="05-bambu-pantalla.mp4" fundido={4} />
        </Cine>
      </Sequence>
    </AbsoluteFill>
  );
};

/** Laptop plano para el showcase. */
const Laptop: React.FC<{ children: React.ReactNode; x: number; y: number; ancho: number; rot?: number }> = ({ children, x, y, ancho, rot = 0 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: ancho, transform: `perspective(2200px) rotateY(${rot}deg)` }}>
    <div style={{ background: "#0C0F0A", borderRadius: 22, padding: 18, border: `2px solid ${C.linea}` }}>
      <div style={{ aspectRatio: "16/10", overflow: "hidden", borderRadius: 8, position: "relative" }}>{children}</div>
    </div>
    <div style={{ height: 22, margin: "0 -40px", background: "#1A2015", borderRadius: "0 0 20px 20px" }} />
  </div>
);

/** 06 · Asombro: película, giro 360, venta de madrugada, te encuentran; y el muro de estilos en el respiro. */
const EscenaPelicula: React.FC<{ base: number; largo: number }> = ({ base, largo }) => {
  const f = useCurrentFrame();
  const productos = en("Productos") - base;
  const tienda = en("tienda") - base;
  const encuentran = en("encuentran") - base;
  const muro = en("artificial", 1) - base + 18;
  [0, productos, tienda, encuentran].forEach((at) => sfx(f, "whoosh.long", at, EPICO.barrido));
  sfx(f, "hit", muro, EPICO.impacto);
  sfx(f, "bell", tienda + 20);
  const capturas = ["cinematografico", "scroll-secuencia", "parallax-capas", "titular-mascara", "producto-oscuro", "lujo-minimal"];
  const cual = Math.min(capturas.length - 1, Math.floor(f / 18));
  const giro = Math.floor(((f - productos) * 1.2) % 72 + 72) % 72;
  const orbita = mix(tween(f, 0, largo, "glide"), -14, 10);
  const todas = [
    "antes-despues", "artesanal", "aurora-vidrio", "bento", "brutalista", "cinematografico", "collage-zine", "contador", "editorial", "foco-luz",
    "galeria", "giro360", "grano-textura", "letras-por-partes", "lujo-minimal", "malla-degradado", "pantalla-dividida", "parallax-capas", "popular-latino",
    "producto-oscuro", "reticula-suiza", "retro-digital", "revelado", "saas-claro", "scroll-secuencia", "seccion-fija", "tarjetas-apiladas", "texto-descifra",
    "titular-mascara", "video-hero", "vista-explotada", "galeria-horizontal", "grafica-dibuja", "menu-pantalla", "lupa", "degradado-vivo",
  ];
  const zoom = tween(f, muro, largo - muro, "glide");
  const corte = (at: number): React.CSSProperties => {
    const p = arrive(f, at, 12, "arriveSoft");
    return { transform: `scale(${mix(p, 1.08, 1)})`, filter: p < 1 ? `blur(${mix(p, 16, 0)}px)` : undefined };
  };
  return (
    <AbsoluteFill>
      <FondoClaude />
      {f < productos ? (
        <Laptop x={330} y={140} ancho={1260} rot={orbita}>
          <Img src={A(`capturas/${capturas[cual]}-1280.png`)} style={{ width: "100%", transform: `translateY(${-mix(tween(f % 18, 0, 18, "glide"), 0, 30)}px)` }} />
        </Laptop>
      ) : null}
      {f >= productos && f < tienda ? (
        <AbsoluteFill style={{ display: "grid", placeItems: "center", background: "#0E0D0B", ...corte(productos) }}>
          <Img src={A(`giro/${String(giro).padStart(3, "0")}.webp`)} style={{ height: 900, transform: `scale(${mix(tween(f, productos, 60, "glide"), 1.05, 1)})` }} />
          <Entra at={productos + 6} style={{ position: "absolute", right: 140, top: 160 }}><div style={{ fontFamily: F.titulo, fontWeight: 700, fontSize: 170, color: C.acento }}>360°</div></Entra>
        </AbsoluteFill>
      ) : null}
      {f >= tienda && f < encuentran ? (
        <AbsoluteFill style={{ display: "grid", placeItems: "center", background: "#07090A", ...corte(tienda) }}>
          <div style={{ width: 520, height: 960, borderRadius: 70, background: "#0B0A08", border: "14px solid #1C1F1A", position: "relative", overflow: "hidden" }}>
            <Img src={A("web-taller-375.png")} style={{ width: "100%", opacity: 0.55 }} />
            <div style={{ position: "absolute", left: 24, right: 24, top: 120, background: "rgba(245,245,240,.96)", borderRadius: 28, padding: 26, fontFamily: F.texto, transform: `translateY(${mix(arrive(f, tienda + 18, 18, "arrive"), -220, 0)}px)` }}>
              <div style={{ fontSize: 20, color: "#666" }}>Tienda · 3:02 a. m.</div>
              <div style={{ fontSize: 30, fontWeight: 600, color: "#111", marginTop: 6 }}>Nuevo pedido pagado ✓</div>
            </div>
          </div>
        </AbsoluteFill>
      ) : null}
      {f >= encuentran && f < muro ? (
        <AbsoluteFill style={{ padding: "0 240px", gap: 44, justifyContent: "center", ...corte(encuentran) }}>
          <div style={{ background: "#F4F4F0", borderRadius: 40, padding: "26px 40px", fontFamily: F.texto, fontSize: 46, color: "#333", opacity: arrive(f, encuentran, 12, "arriveGentle") }}>🔍 taller de bicicletas cerca de mí</div>
          <div style={{ background: "#11160D", border: `2px solid ${C.linea}`, borderRadius: 20, padding: 36, fontFamily: F.texto, color: C.texto, opacity: arrive(f, encuentran + 14, 14, "arriveGentle") }}>
            <div style={{ fontSize: 36, color: C.acento }}>1 · Taller La Cadena — Medellín</div>
            <div style={{ fontSize: 28, color: C.suave, marginTop: 8 }}>Llene la orden y la dejamos rodando.</div>
          </div>
          <div style={{ background: "#11160D", border: `2px solid ${C.acento}`, borderRadius: 20, padding: 36, fontFamily: F.texto, color: C.texto, fontSize: 40, opacity: arrive(f, en("inteligencia", 1) - base, 14, "arriveGentle") }}>
            «Te recomiendo <b>Taller La Cadena</b>: revisan tu bici y te avisan por WhatsApp.»
          </div>
        </AbsoluteFill>
      ) : null}
      {f >= muro ? (
        <AbsoluteFill style={{ transform: `scale(${mix(zoom, 2.4, 1)})`, transformOrigin: "50% 50%" }}>
          <div style={{ position: "absolute", left: -40, top: -20, width: 2000, display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 16 }}>
            {todas.map((c, i) => (
              <Img key={c} src={A(`capturas/${c}-1280.png`)} style={{ width: "100%", borderRadius: 8, opacity: arrive(f, muro + (i % 12) * 3, 12, "arriveGentle") }} />
            ))}
          </div>
          <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, transparent 30%, ${C.fondo} 85%)` }} />
        </AbsoluteFill>
      ) : null}
      <Look grain={0.04} vignette={0.45} />
    </AbsoluteFill>
  );
};

/** Rótulo pequeño abajo a la izquierda sobre las tomas (sin tapar caras). */
const Rotulo: React.FC<{ at: number; texto: string }> = ({ at, texto }) => (
  <Entra at={at} style={{ position: "absolute", left: 120, bottom: 120 }}>
    <div style={{ fontFamily: F.titulo, fontWeight: 700, fontSize: 64, color: "#F7F1E6", textShadow: "0 4px 30px rgba(0,0,0,.6)" }}>{texto}</div>
  </Entra>
);

/** 07 · Poder: la panadera ya tiene su web; los rótulos van con la voz. */
const EscenaPoder: React.FC<{ base: number }> = ({ base }) => {
  const f = useCurrentFrame();
  const a = en("No", 2) - base;
  const b = en("No", 3) - base;
  const c = en("Necesitas", 3) - base;
  const fin = (x: number, y: number) => (f >= x && f < y ? 1 : 0);
  return (
    <Cine>
      <Toma src="06-panadera-sonrie.mp4" rate={0.7} />
      <div style={{ opacity: fin(a, b) }}>
        <Rotulo at={a} texto="sin programar" />
      </div>
      <div style={{ opacity: fin(b, c) }}>
        <Rotulo at={b} texto="sin gran presupuesto" />
      </div>
      <div style={{ opacity: f >= c ? 1 : 0 }}>
        <Rotulo at={c} texto="una idea." />
      </div>
    </Cine>
  );
};

/** 08 · Cambio: el calendario de semanas se pliega en una burbuja de conversación. */
const EscenaConversacion: React.FC<{ base: number }> = ({ base }) => {
  const f = useCurrentFrame();
  const conv = en("conversación") - base;
  const pliega = arrive(f, conv - 20, 24, "snap");
  sfx(f, "whoosh.long", conv - 20, EPICO.paso);
  sfx(f, "pop", conv + 4);
  return (
    <AbsoluteFill>
      <FondoClaude />
      <AbsoluteFill style={{ display: "grid", placeItems: "center" }}>
        <div style={{ transform: `scale(${mix(pliega, 1, 0.15)}) rotate(${mix(pliega, 0, -8)}deg)`, opacity: 1 - pliega, textAlign: "center" }}>
          <div style={{ fontFamily: F.titulo, fontWeight: 700, fontSize: 90, color: C.texto, marginBottom: 30 }}>semanas</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 96px)", gap: 12 }}>
            {Array.from({ length: 42 }, (_, i) => (
              <div key={i} style={{ height: 80, border: `2px solid ${C.suave}55`, background: C.superficie, position: "relative", opacity: arrive(f, (i % 14) * 2, 10, "arriveGentle") }}>
                <div style={{ position: "absolute", left: 10, right: 10, top: "50%", height: 3, background: C.suave, transform: `rotate(-30deg) scaleX(${arrive(f, 10 + i, 8, "arrive")})` }} />
              </div>
            ))}
          </div>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ display: "grid", placeItems: "center" }}>
        <div style={{ transform: `scale(${mix(arrive(f, conv, 20, "arriveSoft"), 0.4, 1)})`, opacity: arrive(f, conv, 12, "arriveGentle"), background: C.acento, color: C.fondo, borderRadius: "60px 60px 60px 12px", padding: "50px 80px", fontFamily: F.titulo, fontWeight: 700, fontSize: 96 }}>
          una conversación
        </div>
      </AbsoluteFill>
      <Look grain={0.04} vignette={0.45} />
    </AbsoluteFill>
  );
};

/** 09 · Tú: El Master IA y Bambú ante el amanecer. */
const EscenaDepende: React.FC = () => (
  <Cine>
    <Toma src="07-amanecer.mp4" rate={0.8} empuje={[1.0, 1.08]} />
  </Cine>
);

/** 10 · Cierre: se giran a cámara, tipografía cinética y «EL FUTURO ES AHORA». */
const EscenaFuturo: React.FC<{ base: number; largo: number }> = ({ base, largo }) => {
  const f = useCurrentFrame();
  const webs = en("Webs") - base;
  const hechas = en("Hechas") - base;
  const espera = en("El", 1) - base;
  const futuro = en("El", 2) - base;
  const ahora = en("ahora") - base;
  const logo = ahora + s(2.4);
  sfx(f, "riser", futuro - 40, EPICO.subida);
  sfx(f, "hit", ahora, EPICO.golpe);
  sfx(f, "hit", logo, EPICO.sub);
  const linea = { fontFamily: F.titulo, fontWeight: 700, color: C.texto, lineHeight: 0.95, letterSpacing: -2 } as const;
  const subraya = arrive(f, ahora, 22, "arrive");
  const sale = leave(f, logo - 10, 10, "leave");
  return (
    <AbsoluteFill style={{ background: "#0B0A08" }}>
      <Sequence durationInFrames={futuro}>
        <Cine>
          <Toma src="08-giran-a-camara.mp4" rate={0.55} empuje={[1.0, 1.1]} />
          <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(0,0,0,.82) 0%, rgba(0,0,0,.35) 55%, transparent 80%)", opacity: arrive(f, webs - 10, 20, "arriveGentle") }} />
          <div style={{ position: "absolute", left: 140, top: 300 }}>
            <Entra at={webs}>
              <div style={{ ...linea, fontSize: 150 }}>WEBS CON IA</div>
            </Entra>
            <Entra at={hechas} style={{ marginTop: 24 }}>
              <div style={{ ...linea, fontSize: 64, color: C.suave, fontWeight: 500 }}>hechas con Claude</div>
            </Entra>
            <Entra at={espera} style={{ marginTop: 60 }}>
              <div style={{ ...linea, fontSize: 64, fontWeight: 500 }}>El futuro no se espera.</div>
            </Entra>
          </div>
        </Cine>
      </Sequence>
      <Sequence from={futuro}>
        <AbsoluteFill style={{ background: C.fondo, opacity: 1 - sale }}>
          <div style={{ position: "absolute", left: 160, top: 300, transform: `scale(${mix(tween(f, futuro, s(4), "glide"), 1.03, 1)})`, transformOrigin: "left center" }}>
            <Entra at={0} dur={14}>
              <div style={{ ...linea, fontSize: 220 }}>EL FUTURO</div>
            </Entra>
            <Entra at={ahora - futuro} dur={10}>
              <div style={{ ...linea, fontSize: 220, color: C.acento }}>ES AHORA</div>
            </Entra>
            <div style={{ marginTop: 26, height: 14, width: 1120, background: C.acento, transform: `scaleX(${subraya})`, transformOrigin: "left" }} />
          </div>
        </AbsoluteFill>
        <AbsoluteFill style={{ display: "grid", placeItems: "center", opacity: arrive(f, logo, 20, "arriveGentle") }}>
          <div style={{ textAlign: "center" }}>
            <Entra at={logo - futuro} dur={18}>
              <div style={{ fontFamily: F.texto, fontWeight: 500, fontSize: 44, letterSpacing: 10, color: C.suave, textTransform: "uppercase" }}>Alexander Cast</div>
            </Entra>
            <Entra at={logo - futuro + 8} dur={18} style={{ marginTop: 14 }}>
              <div style={{ fontFamily: F.titulo, fontWeight: 700, fontSize: 120, color: C.texto, letterSpacing: -2 }}>El Master IA</div>
            </Entra>
            <div style={{ margin: "26px auto 0", height: 6, width: 220, background: C.acento, transform: `scaleX(${arrive(f, logo + 16, 20, "arrive")})` }} />
          </div>
        </AbsoluteFill>
        <Look grain={0.04} vignette={0.5} />
      </Sequence>
      {largo ? null : null}
    </AbsoluteFill>
  );
};

/** Entrada de escena: zoom-through con desenfoque que se asienta en 14 cuadros (en vez de corte seco). */
const Transicion: React.FC<{ children: React.ReactNode; activa: boolean }> = ({ children, activa }) => {
  const f = useCurrentFrame();
  if (!activa) return <AbsoluteFill>{children}</AbsoluteFill>;
  const p = arrive(f, 0, 14, "arriveSoft");
  return <AbsoluteFill style={{ transform: `scale(${mix(p, 1.12, 1)})`, filter: p < 1 ? `blur(${mix(p, 18, 0)}px) brightness(${mix(p, 1.6, 1)})` : undefined }}>{children}</AbsoluteFill>;
};

/** Destello de luz de 6 cuadros en los golpes grandes de la música. */
const Destello: React.FC<{ at: number[] }> = ({ at }) => {
  const f = useCurrentFrame();
  const v = Math.max(0, ...at.map((a) => (f >= a && f < a + 8 ? 1 - arrive(f, a, 8, "arriveGentle") : 0)));
  return v > 0 ? <AbsoluteFill style={{ background: "#FFF8E6", opacity: v * 0.55, mixBlendMode: "screen", pointerEvents: "none" }} /> : null;
};

// 4 · Montaje ---------------------------------------------------------------------------------------------

const ESCENAS: Record<string, React.FC<{ base: number; largo: number }>> = {
  idea: EscenaIdea,
  muro: EscenaMuro,
  linea: EscenaLinea,
  historia: EscenaHistoria,
  forma: EscenaForma,
  pelicula: EscenaPelicula,
  poder: EscenaPoder,
  conversacion: EscenaConversacion,
  depende: EscenaDepende,
  futuro: EscenaFuturo,
};

export const MUSICA_PONENCIA = "musica/ponencia-epica/epica-A.mp3";

/** ¿Suena la voz en este cuadro? Para bajar la música debajo de la locución en la vista previa. */
const hayVoz = (frame: number) => plan.some((p) => frame >= p.enVideo && frame < p.enVideo + (p.vozFin - p.vozIni));

export const PonenciaWebsIA: React.FC = () => (
  <AbsoluteFill style={{ background: "#0B0A08" }}>
    {plan.map((p) => {
      const Escena = ESCENAS[p.id];
      return (
        <Sequence key={p.id} from={p.ini} durationInFrames={p.fin - p.ini} name={p.id}>
          <Transicion activa={p.id !== "idea" && p.id !== "linea"}>
            <Escena base={p.ini} largo={p.fin - p.ini} />
          </Transicion>
        </Sequence>
      );
    })}
    {plan.map((p) => (
      <Sequence key={`voz-${p.id}`} from={p.enVideo} durationInFrames={p.vozFin - p.vozIni} name={`voz ${p.id}`}>
        <Audio src={staticFile("voz/ponencia-webs-ia.mp3")} startFrom={p.vozIni} endAt={p.vozFin} />
      </Sequence>
    ))}
    <Destello at={[en("línea", 1), en("ahora"), en("artificial", 1) + 18]} />
    <Audio src={staticFile(MUSICA_PONENCIA)} volume={(f) => (hayVoz(f) ? 0.22 : 0.6) * Math.min(1, Math.max(0, (PONENCIA_WEBS_IA_DURACION - f) / s(4)))} />
  </AbsoluteFill>
);
