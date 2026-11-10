import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BarRace } from "../components/presets/BarRace";
import { CameraRig } from "../components/presets/CameraRig";
import { CountUp } from "../components/presets/CountUp";
import { CutoutObject } from "../components/presets/CutoutObject";
import { KaraokeCaption, type TimedWord } from "../components/presets/KaraokeCaption";
import { Look } from "../components/presets/Look";
import { MaskTitle } from "../components/presets/MaskTitle";
import { Parallax } from "../components/presets/Parallax";
import { SplitReveal } from "../components/presets/SplitReveal";
import { cue, sfx, type Word } from "../lib/cues";
import { useEscala } from "../lib/escala";
import { arrive, tween } from "../lib/motion";
import { marca } from "../marca/marca";
import { definir, microReencuadre, rellenarHuecos } from "../plantillas/base";
import ejemplo from "../data/nota-vertical.ejemplo.json";
import { type Escena, type PropsNota, type Storyboard, type zMedio, zPropsNota } from "./nota-vertical/esquema";
import type { z } from "zod";

/**
 * Video noticioso vertical (agents/audiovisual-noticias.md). Todo lo que se ve sale del storyboard y de la marca del
 * medio: esta composición no tiene textos ni colores propios. Cinco composiciones para que dos escenas seguidas
 * nunca se vean iguales (AI-52), con corte seco o barrido como únicas transiciones (AI-14).
 */

const ANCHO_LETRA = 0.58; // ancho medio de una letra en em, para que ninguna línea se salga del lienzo.

/**
 * Equilibrio vertical: el bloque principal se centra en la zona segura (entre la interfaz de Reels de arriba y la de
 * abajo) y el filete o el rótulo se anclan al borde inferior de esa zona. Así ninguna escena deja media pantalla negra.
 */
const PIE_FILETE = 46; // distancia del filete al borde inferior de la zona segura, en u

type Medio = z.infer<typeof zMedio>;

/** Última barrera: una imagen real sin crédito o sin fuente no se pinta, aunque llegue hasta aquí. */
const medioValido = (m: Medio | undefined): m is Medio => Boolean(m && (m.origen !== "real" || (m.credito.trim() && m.fuente.trim())));
const srcDe = (m: Medio) => staticFile(`medios/${m.archivo}`);
const quitarSignos = (r: string[]) => r.map((x) => x.replace(/[.,!?]/g, ""));

const textoCredito = (m: Medio) => (m.origen === "real" ? `Foto: ${m.credito} · ${m.fuente}` : `Ilustración generada con IA · ${m.credito}`);

/** El crédito va siempre en pantalla, sobre una placa para que se lea encima de cualquier imagen. */
const Credito: React.FC<{ medios: Medio[]; reserva: number }> = ({ medios, reserva }) => {
  const { u, zona } = useEscala();
  const lineas = [...new Set(medios.filter(medioValido).map(textoCredito))];
  if (!lineas.length) return null;
  return (
    <div style={{ position: "absolute", left: zona.lados, bottom: zona.abajo + (reserva ? 8 * u : -30 * u), maxWidth: 936 * u }}>
      <span style={{ background: marca.colores.fondo, color: marca.colores.suave, fontFamily: marca.fuenteTexto, fontWeight: 500, fontSize: 30 * u, padding: `${4 * u}px ${10 * u}px` }}>{lineas.join(" · ")}</span>
    </div>
  );
};

const sfxDe = (frame: number, e: Escena, at: number) => {
  if (e.sfx !== "ninguno") sfx(frame, e.sfx, at, { keep: true });
};

const partirLineas = (texto: string, max: number) => {
  const lineas: string[] = [];
  for (const p of texto.split(/\s+/)) {
    const ultima = lineas[lineas.length - 1];
    if (ultima !== undefined && `${ultima} ${p}`.length <= max) lineas[lineas.length - 1] = `${ultima} ${p}`;
    else lineas.push(p);
  }
  return lineas;
};

/** Cámara de cada escena: empuje lento hacia adelante y micro re-encuadres en los huecos (AI-08, D-01). */
const Camara: React.FC<{ dur: number; eventos: number[]; children: React.ReactNode }> = ({ dur, eventos, children }) => {
  const frame = useCurrentFrame();
  const rellenos = rellenarHuecos(eventos, dur, 26);
  const empuje = 1 + 0.035 * tween(frame, 0, dur, "glide");
  return <AbsoluteFill style={{ transform: `scale(${empuje.toFixed(5)}) ${microReencuadre(frame, rellenos)}` }}>{children}</AbsoluteFill>;
};

const Filete: React.FC<{ delay: number; ancho: number }> = ({ delay, ancho }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  const p = arrive(frame, delay, 14);
  return <div style={{ height: 8 * u, width: ancho * u, background: marca.colores.acento, transform: `scaleX(${p})`, transformOrigin: "0% 50%" }} />;
};

const EscenaTitular: React.FC<{ e: Extract<Escena, { tipo: "titular" }> }> = ({ e }) => {
  const frame = useCurrentFrame();
  const { u, zona } = useEscala();
  const antes = arrive(frame, 0, 9);
  const largo = Math.max(...e.lineas.map((l) => l.length));
  const size = Math.max(104, Math.min(172, Math.floor(936 / (largo * ANCHO_LETRA))));
  sfxDe(frame, e, 4);
  return (
    <Camara dur={e.duracion_f} eventos={[0, 3, 24]}>
      <AbsoluteFill style={{ justifyContent: "center", padding: `${zona.arriba + 90 * u}px ${zona.lados}px ${zona.abajo + 90 * u}px` }}>
        <div
          style={{
            alignSelf: "flex-start",
            background: marca.colores.acento,
            color: marca.colores.texto,
            fontFamily: marca.fuenteTexto,
            fontWeight: 700,
            fontSize: 38 * u,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            padding: `${10 * u}px ${20 * u}px`,
            marginBottom: 36 * u,
            transform: `translateX(${(antes - 1) * 40 * u}px)`,
            opacity: Math.min(1, antes * 2),
          }}
        >
          {e.antetitulo}
        </div>
        <MaskTitle lines={e.lineas} highlight={quitarSignos(e.resaltar)} size={size} delay={3} />
      </AbsoluteFill>
      <div style={{ position: "absolute", left: zona.lados, bottom: zona.abajo + PIE_FILETE * u }}>
        <Filete delay={24} ancho={936} />
      </div>
    </Camara>
  );
};

const EscenaCifra: React.FC<{ e: Extract<Escena, { tipo: "cifra" }> }> = ({ e }) => {
  const frame = useCurrentFrame();
  const { u, zona, alto } = useEscala();
  const arriba = e.lado === "arriba";
  const altoLosa = alto * (arriba ? 0.37 : 0.4);
  const losa = arrive(frame, 8, 18, "arriveSoft");
  const previo = arrive(frame, 2, 12);
  const unidad = arrive(frame, 24, 12);
  const caracteres = e.prefijo.length + e.sufijo.length + e.valor.toLocaleString("es-CO", { minimumFractionDigits: e.decimales }).length;
  const escalaCifra = Math.min(1, 936 / (caracteres * 260 * 0.62));
  const lineas = partirLineas(e.etiqueta, 18);
  sfxDe(frame, e, 3 + 26);
  return (
    <Camara dur={e.duracion_f} eventos={[0, 3, 8, 14, 24]}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          height: altoLosa,
          [arriba ? "top" : "bottom"]: 0,
          background: marca.colores.acento,
          transform: `scaleY(${losa})`,
          transformOrigin: arriba ? "50% 0%" : "50% 100%",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: zona.lados,
          right: zona.lados,
          ...(arriba ? { top: altoLosa - 72 * lineas.length * u - 64 * u } : { top: alto - altoLosa + 56 * u }),
        }}
      >
        <MaskTitle lines={lineas} size={72} delay={14} />
      </div>
      <div
        style={{
          position: "absolute",
          left: zona.lados,
          right: zona.lados,
          ...(arriba ? { top: altoLosa + 40 * u, bottom: zona.abajo + 40 * u } : { top: zona.arriba + 110 * u, bottom: altoLosa + 40 * u }),
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-evenly",
        }}
      >
        {e.previo ? (
          <div
            style={{
              fontFamily: marca.fuenteTexto,
              fontWeight: 500,
              fontSize: 64 * u,
              color: marca.colores.suave,
              marginBottom: 24 * u,
              opacity: Math.min(1, previo * 2),
              transform: `translateY(${(1 - previo) * 18 * u}px)`,
            }}
          >
            {e.previo}
          </div>
        ) : null}
        <div style={{ transform: `scale(${escalaCifra})`, transformOrigin: "0% 0%", width: 936 / escalaCifra, height: escalaCifra === 1 ? undefined : 480 * escalaCifra * u }}>
          <CountUp to={e.valor} decimals={e.decimales} prefix={e.prefijo} suffix={e.sufijo} delay={3} duration={32} />
        </div>
        {/* Fuera del CountUp: dentro se encogería junto con la cifra y quedaría ilegible. */}
        {e.unidad ? (
          <div style={{ fontFamily: marca.fuenteTexto, fontWeight: 500, fontSize: 72 * u, color: marca.colores.suave, marginTop: 28 * u, opacity: Math.min(1, unidad * 2), transform: `translateY(${(1 - unidad) * 16 * u}px)` }}>
            {e.unidad}
          </div>
        ) : null}
      </div>
    </Camara>
  );
};

const FilaBarra: React.FC<{ etiqueta: string; rotulo: string; ancho: number; color: string; delay: number; dur: number }> = ({ etiqueta, rotulo, ancho, color, delay, dur }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  const texto = arrive(frame, delay, 12);
  const barra = arrive(frame, delay + 2, dur, "arriveSoft");
  return (
    <div>
      <div style={{ opacity: Math.min(1, texto * 2), transform: `translateY(${(1 - texto) * 18 * u}px)` }}>
        <div style={{ fontFamily: marca.fuenteTexto, fontWeight: 500, fontSize: 52 * u, color: marca.colores.suave }}>{etiqueta}</div>
        <div style={{ fontFamily: marca.fuenteTitulo, fontWeight: 800, fontSize: 104 * u, letterSpacing: "-0.03em", color: marca.colores.texto, lineHeight: 1.08 }}>{rotulo}</div>
      </div>
      <div style={{ marginTop: 18 * u, height: 64 * u, width: ancho * barra * u, background: color }} />
    </div>
  );
};

const EscenaComparacion: React.FC<{ e: Extract<Escena, { tipo: "comparacion" }> }> = ({ e }) => {
  const frame = useCurrentFrame();
  const { u, zona } = useEscala();
  const max = Math.max(e.referencia.valor, e.dato.valor);
  // Barras a escala desde cero: la diferencia se ve del tamaño que tiene.
  const ancho = (v: number) => (936 * v) / max;
  sfxDe(frame, e, 44);
  return (
    <Camara dur={e.duracion_f} eventos={[0, 2, 22, 24, 40, 42]}>
      <AbsoluteFill style={{ padding: `${zona.arriba + 150 * u}px ${zona.lados}px ${zona.abajo + 40 * u}px` }}>
        <MaskTitle lines={e.titulo} size={tamanoLineas(e.titulo, 112)} delay={2} />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-evenly" }}>
          <FilaBarra etiqueta={e.referencia.etiqueta} rotulo={e.referencia.rotulo} ancho={ancho(e.referencia.valor)} color={marca.colores.suave} delay={22} dur={24} />
          <FilaBarra etiqueta={e.dato.etiqueta} rotulo={e.dato.rotulo} ancho={ancho(e.dato.valor)} color={marca.colores.acento} delay={40} dur={28} />
        </div>
      </AbsoluteFill>
    </Camara>
  );
};

/** Sin voz, el ritmo del karaoke sale del largo de cada palabra y de las pausas, no de un intervalo fijo (AI-11). */
const tiemposPalabras = (texto: string, inicio: number, cuadros: number): TimedWord[] => {
  const ps = texto.split(/\s+/);
  const pesos = ps.map((p) => Math.max(3, p.replace(/[^\p{L}\p{N}]/gu, "").length) + (/[,;:]$/.test(p) ? 5 : /[.!?]$/.test(p) ? 8 : 0));
  const total = pesos.reduce((a, b) => a + b, 0);
  let t = inicio;
  return ps.map((p, i) => {
    const d = (pesos[i] / total) * cuadros;
    const w = { text: p, start: Math.round(t), end: Math.round(t + d) };
    t += d;
    return w;
  });
};

const EscenaFrase: React.FC<{ e: Extract<Escena, { tipo: "frase" }> }> = ({ e }) => {
  const frame = useCurrentFrame();
  const { u, zona } = useEscala();
  const cuadros = Math.min(e.duracion_f - 34, Math.round(e.texto.split(/\s+/).length * 8.5));
  const palabras = tiemposPalabras(e.texto, 8, cuadros);
  const finDicho = 8 + cuadros;
  const fuente = arrive(frame, finDicho + 2, 12);
  sfxDe(frame, e, 8);
  return (
    <Camara dur={e.duracion_f} eventos={[0, ...palabras.map((p) => p.start), finDicho, finDicho + 2]}>
      <AbsoluteFill style={{ justifyContent: "center", padding: `${zona.arriba + 90 * u}px ${zona.lados}px ${zona.abajo + 160 * u}px` }}>
        <div style={{ marginBottom: 48 * u }}>
          <Filete delay={1} ancho={200} />
        </div>
        <KaraokeCaption words={palabras} size={Math.max(72, Math.min(116, Math.floor(936 / (Math.max(...e.texto.split(/\s+/).map((p) => p.length)) * ANCHO_LETRA))))} />
      </AbsoluteFill>
      <AbsoluteFill style={{ justifyContent: "flex-end", padding: `0 ${zona.lados}px ${zona.abajo + PIE_FILETE * u}px` }}>
        {e.atribucion ? (
          <div
            style={{
              marginBottom: 24 * u,
              fontFamily: marca.fuenteTexto,
              fontWeight: 500,
              fontSize: 46 * u,
              color: marca.colores.suave,
              opacity: Math.min(1, fuente * 2),
              transform: `translateY(${(1 - fuente) * 16 * u}px)`,
            }}
          >
            {e.atribucion}
          </div>
        ) : null}
        <Filete delay={finDicho} ancho={936} />
      </AbsoluteFill>
    </Camara>
  );
};

const EscenaCierre: React.FC<{ e: Extract<Escena, { tipo: "cierre" }>; logo: string; sitio: string }> = ({ e, logo, sitio }) => {
  const frame = useCurrentFrame();
  const { u, zona } = useEscala();
  const logoIn = arrive(frame, 4, 22, "arriveSoft");
  const llamado = arrive(frame, 0, 12);
  const web = arrive(frame, 16, 14);
  sfxDe(frame, e, 8);
  return (
    <Camara dur={e.duracion_f} eventos={[0, 4, 16]}>
      <AbsoluteFill style={{ justifyContent: "center", padding: `${zona.arriba}px ${zona.lados}px ${zona.abajo}px` }}>
        <div
          style={{
            fontFamily: marca.fuenteTexto,
            fontWeight: 500,
            fontSize: 56 * u,
            color: marca.colores.suave,
            marginBottom: 48 * u,
            opacity: Math.min(1, llamado * 2),
            transform: `translateY(${(1 - llamado) * 16 * u}px)`,
          }}
        >
          {e.llamado}
        </div>
        {/* El logo se sirve tal cual: ancho fijo, alto automático, sin filtros ni recoloreado. */}
        {logo ? <Img src={logo} style={{ width: 760 * u, height: "auto", opacity: Math.min(1, logoIn * 1.6), transform: `translateY(${(1 - logoIn) * 26 * u}px)` }} /> : null}
        <div
          style={{
            marginTop: 52 * u,
            fontFamily: marca.fuenteTitulo,
            fontWeight: 700,
            fontSize: 62 * u,
            letterSpacing: "-0.02em",
            color: marca.colores.texto,
            opacity: Math.min(1, web * 2),
            transform: `translateY(${(1 - web) * 16 * u}px)`,
          }}
        >
          {sitio}
        </div>
      </AbsoluteFill>
    </Camara>
  );
};

const tamanoLineas = (lineas: string[], max = 124) => Math.max(84, Math.min(max, Math.floor(936 / (Math.max(...lineas.map((l) => l.length)) * ANCHO_LETRA))));

type ConMedios = { medios: Map<string, Medio>; reserva: number };

const EscenaFoto: React.FC<{ e: Extract<Escena, { tipo: "foto" }> } & ConMedios> = ({ e, medios, reserva }) => {
  const frame = useCurrentFrame();
  const { u, zona } = useEscala();
  const m = medios.get(e.medio);
  sfxDe(frame, e, 10);
  if (!medioValido(m)) return null;
  const pos = `${Math.round(m.encuadre_x * 100)}% 50%`;
  return (
    <Camara dur={e.duracion_f} eventos={[0, 6, 10, 22]}>
      <SplitReveal at={6} label={e.antetitulo}>
        <Parallax
          travel={e.movimiento === "parallax" ? 170 : 30}
          push={e.movimiento === "parallax" ? 0.07 : 0.14}
          layers={[
            { depth: 0.7, node: <Img src={srcDe(m)} style={{ position: "absolute", left: "-12%", width: "124%", height: "100%", objectFit: "cover", objectPosition: pos }} /> },
            { depth: 0, node: <AbsoluteFill style={{ background: `linear-gradient(180deg, ${marca.colores.fondo}00 30%, ${marca.colores.fondo}e6 66%, ${marca.colores.fondo} 100%)` }} /> },
          ]}
        />
        <AbsoluteFill style={{ justifyContent: "flex-end", padding: `0 ${zona.lados}px ${zona.abajo + (reserva ? reserva : 70) * u}px` }}>
          <MaskTitle lines={e.lineas} highlight={quitarSignos(e.resaltar)} size={tamanoLineas(e.lineas)} delay={22} />
        </AbsoluteFill>
      </SplitReveal>
      <Credito medios={[m]} reserva={reserva} />
    </Camara>
  );
};

const EscenaRecorte: React.FC<{ e: Extract<Escena, { tipo: "recorte" }> } & ConMedios> = ({ e, medios, reserva }) => {
  const frame = useCurrentFrame();
  const { u, zona, alto } = useEscala();
  const m = medios.get(e.medio);
  const losa = arrive(frame, 0, 16, "arriveSoft");
  sfxDe(frame, e, 10);
  if (!medioValido(m)) return null;
  return (
    <Camara dur={e.duracion_f} eventos={[0, 6, 14]}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: alto * 0.58, background: marca.colores.acento, transform: `scaleY(${losa})`, transformOrigin: "50% 0%" }} />
      <CameraRig push={0.04} drift={4} seed={e.medio}>
        <CutoutObject src={srcDe(m)} ancho={e.lineas.length > 2 ? 640 : 780} x={0.5} y={e.lineas.length > 2 ? 0.37 : 0.41} at={6} out={null} sticker borde={7} colorBorde={marca.colores.texto} rotacion={-3} seed={e.medio} />
      </CameraRig>
      <AbsoluteFill style={{ justifyContent: "flex-end", padding: `0 ${zona.lados}px ${zona.abajo + (reserva ? reserva : 70) * u}px` }}>
        <MaskTitle lines={e.lineas} highlight={quitarSignos(e.resaltar)} size={tamanoLineas(e.lineas, 112)} delay={14} />
      </AbsoluteFill>
      <Credito medios={[m]} reserva={reserva} />
    </Camara>
  );
};

// Las piezas viven entre el logo (arriba) y el titular (abajo): del 30 % al 58 % del alto.
const POSICIONES_COLLAGE = [
  { x: 0.3, y: 0.38, ancho: 430, rotacion: -7 },
  { x: 0.7, y: 0.34, ancho: 380, rotacion: 6 },
  { x: 0.62, y: 0.52, ancho: 420, rotacion: -3 },
  { x: 0.3, y: 0.55, ancho: 340, rotacion: 8 },
];
// Golpes desiguales a propósito: el collage cae con ritmo, no con metrónomo (AI-11).
const ENTRADAS_COLLAGE = [3, 13, 21, 37];

const EscenaCollage: React.FC<{ e: Extract<Escena, { tipo: "collage" }> } & ConMedios> = ({ e, medios, reserva }) => {
  const frame = useCurrentFrame();
  const { u, zona } = useEscala();
  const piezas = e.piezas.map((id) => medios.get(id)).filter(medioValido);
  const fin = ENTRADAS_COLLAGE[piezas.length - 1] + 8;
  piezas.forEach((_, i) => i < 3 && sfx(frame, "snap", ENTRADAS_COLLAGE[i]));
  sfxDe(frame, e, fin);
  return (
    <Camara dur={e.duracion_f} eventos={[0, ...ENTRADAS_COLLAGE.slice(0, piezas.length), fin]}>
      {piezas.map((m, i) => (
        <CutoutObject key={m.id} src={srcDe(m)} at={ENTRADAS_COLLAGE[i]} out={null} sticker borde={6} colorBorde={marca.colores.texto} resorte="snappy" seed={m.id} {...POSICIONES_COLLAGE[i]} />
      ))}
      <AbsoluteFill style={{ justifyContent: "flex-end", padding: `0 ${zona.lados}px ${zona.abajo + (reserva ? reserva : 70) * u}px` }}>
        <MaskTitle lines={e.lineas} highlight={quitarSignos(e.resaltar)} size={tamanoLineas(e.lineas, 112)} delay={fin} />
      </AbsoluteFill>
      <Credito medios={piezas} reserva={reserva} />
    </Camara>
  );
};

const EscenaGrafico: React.FC<{ e: Extract<Escena, { tipo: "grafico" }> }> = ({ e }) => {
  const frame = useCurrentFrame();
  const { u, zona } = useEscala();
  sfxDe(frame, e, 40);
  return (
    <Camara dur={e.duracion_f} eventos={[0, 2, 14]}>
      <AbsoluteFill style={{ justifyContent: "center", padding: `${zona.arriba + 90 * u}px ${zona.lados}px ${zona.abajo + 40 * u}px` }}>
        <MaskTitle lines={e.titulo} size={104} delay={2} />
        <div style={{ marginTop: 20 * u }}>
          <BarRace ancho={936} alto={640} sinEje escalaTexto={1.45} destacar={e.destacar} cortes={[{ at: 14, label: "", valores: Object.fromEntries(e.series.map((x) => [x.nombre, x.valor])) }]} />
        </div>
      </AbsoluteFill>
    </Camara>
  );
};

/** Subtítulos por páginas cortas, sobre una placa para que se lean encima de cualquier escena. */
const Subtitulos: React.FC<{ palabras: Word[] }> = ({ palabras }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, zona } = useEscala();
  const paginas: Word[][] = [];
  // Páginas parejas de hasta 5 palabras: nunca una palabra sola al final.
  const porPagina = Math.ceil(palabras.length / Math.ceil(palabras.length / 5));
  for (let i = 0; i < palabras.length; i += porPagina) paginas.push(palabras.slice(i, i + porPagina));
  const t = frame / fps;
  const actual = paginas.find((p) => t < p[p.length - 1].end + 0.05) ?? paginas[paginas.length - 1];
  const words: TimedWord[] = actual.map((w) => ({ text: w.word, start: Math.round(w.start * fps), end: Math.round(w.end * fps) }));
  return (
    <div style={{ position: "absolute", left: zona.lados - 20 * u, right: zona.lados - 20 * u, bottom: zona.abajo + 58 * u, background: marca.colores.fondo, padding: `${14 * u}px ${20 * u}px` }}>
      <KaraokeCaption words={words} size={58} />
    </div>
  );
};

/** Logo real del medio, intacto, sobre una placa del fondo: su rojo no se pierde sobre la losa roja. */
const LogoFijo: React.FC<{ logo: string }> = ({ logo }) => {
  const { u, zona } = useEscala();
  if (!logo) return null;
  return (
    <div style={{ position: "absolute", left: zona.lados - 14 * u, top: zona.arriba, background: marca.colores.fondo, padding: `${10 * u}px ${14 * u}px`, lineHeight: 0 }}>
      <Img src={logo} style={{ width: 270 * u, height: "auto" }} />
    </div>
  );
};

/** Barrido en el color de la marca: cubre el lienzo justo en el cuadro del corte. */
const Barrido: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const p = tween(frame, 0, dur, "snap");
  sfx(frame, "whoosh.short", 3);
  return <AbsoluteFill style={{ background: marca.colores.acento, transform: `translateX(${(p * 2 - 1) * 100}%)` }} />;
};

const Progreso: React.FC<{ total: number }> = ({ total }) => {
  const frame = useCurrentFrame();
  const { u, zona, ancho } = useEscala();
  const p = tween(frame, 0, total, "aeEasy");
  return <div style={{ position: "absolute", top: zona.arriba - 48 * u, left: zona.lados, width: (ancho - 2 * zona.lados) * p, height: 6 * u, background: marca.colores.texto, opacity: 0.55 }} />;
};

/** Golpe de sonido en la palabra que el guion marca, con el cuadro exacto de la voz (lib/cues). */
const Enfasis: React.FC<{ palabras: Word[]; palabra: string; fps: number }> = ({ palabras, palabra, fps }) => {
  const frame = useCurrentFrame();
  sfx(frame, "tick", cue(palabras, palabra.split(/\s+/)[0], 1, fps));
  return null;
};

const DUR_BARRIDO = 12;

const inicios = (s: Storyboard) => {
  let t = 0;
  return s.escenas.map((e) => {
    const inicio = t;
    t += e.duracion_f;
    return inicio;
  });
};

export const NotaVertical: React.FC<PropsNota> = ({ storyboard, logo, sitio, locucion }) => {
  const { fps } = useVideoConfig();
  const medios = new Map(storyboard.medios.map((m) => [m.id, m]));
  const vozDe = (i: number) => locucion.find((l) => l.escena === i);
  const desde = inicios(storyboard);
  const ultima = storyboard.escenas.length - 1;
  return (
    <AbsoluteFill style={{ background: marca.colores.fondo }}>
      {storyboard.escenas.map((e, i) => (
        <Sequence key={i} from={desde[i]} durationInFrames={e.duracion_f}>
          {e.tipo === "titular" ? <EscenaTitular e={e} /> : null}
          {e.tipo === "cifra" ? <EscenaCifra e={e} /> : null}
          {e.tipo === "comparacion" ? <EscenaComparacion e={e} /> : null}
          {e.tipo === "frase" ? <EscenaFrase e={e} /> : null}
          {e.tipo === "foto" ? <EscenaFoto e={e} medios={medios} reserva={vozDe(i) ? 270 : 0} /> : null}
          {e.tipo === "recorte" ? <EscenaRecorte e={e} medios={medios} reserva={vozDe(i) ? 270 : 0} /> : null}
          {e.tipo === "collage" ? <EscenaCollage e={e} medios={medios} reserva={vozDe(i) ? 270 : 0} /> : null}
          {e.tipo === "grafico" ? <EscenaGrafico e={e} /> : null}
          {e.tipo === "cierre" ? <EscenaCierre e={e} logo={logo} sitio={sitio} /> : null}
          {vozDe(i) ? <Subtitulos palabras={vozDe(i)!.palabras} /> : null}
          {vozDe(i)?.enfasis ? <Enfasis palabras={vozDe(i)!.palabras} palabra={vozDe(i)!.enfasis} fps={fps} /> : null}
        </Sequence>
      ))}
      <Sequence durationInFrames={desde[ultima]}>
        <Progreso total={desde[ultima]} />
        <LogoFijo logo={logo} />
      </Sequence>
      {storyboard.escenas.map((e, i) =>
        i > 0 && e.transicion === "barrido" ? (
          <Sequence key={`b${i}`} from={desde[i] - DUR_BARRIDO / 2} durationInFrames={DUR_BARRIDO}>
            <Barrido dur={DUR_BARRIDO} />
          </Sequence>
        ) : null,
      )}
      <Look grain={0.06} vignette={0.32} />
    </AbsoluteFill>
  );
};

export const notaVertical = definir({
  id: "NotaVertical",
  fuente: "agents/audiovisual-noticias.md",
  schema: zPropsNota,
  componente: NotaVertical,
  defaultProps: { storyboard: ejemplo as unknown as Storyboard, logo: "", sitio: "ecomnoticias.com", locucion: [] },
  duracion: (p: PropsNota) => p.storyboard.escenas.reduce((n, e) => n + e.duracion_f, 0),
  formatos: ["vertical"],
});
