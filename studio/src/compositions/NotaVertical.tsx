import { AbsoluteFill, Img, Sequence, useCurrentFrame } from "remotion";
import { CountUp } from "../components/presets/CountUp";
import { KaraokeCaption, type TimedWord } from "../components/presets/KaraokeCaption";
import { Look } from "../components/presets/Look";
import { MaskTitle } from "../components/presets/MaskTitle";
import { sfx } from "../lib/cues";
import { useEscala } from "../lib/escala";
import { arrive, tween } from "../lib/motion";
import { marca } from "../marca/marca";
import { definir, microReencuadre, rellenarHuecos } from "../plantillas/base";
import ejemplo from "../data/nota-vertical.ejemplo.json";
import { type Escena, type PropsNota, type Storyboard, zPropsNota } from "./nota-vertical/esquema";

/**
 * Video noticioso vertical (agents/audiovisual-noticias.md). Todo lo que se ve sale del storyboard y de la marca del
 * medio: esta composición no tiene textos ni colores propios. Cinco composiciones para que dos escenas seguidas
 * nunca se vean iguales (AI-52), con corte seco o barrido como únicas transiciones (AI-14).
 */

const ANCHO_LETRA = 0.58; // ancho medio de una letra en em, para que ninguna línea se salga del lienzo.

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
  const size = Math.max(96, Math.min(156, Math.floor(936 / (largo * ANCHO_LETRA))));
  sfxDe(frame, e, 4);
  return (
    <Camara dur={e.duracion_f} eventos={[0, 3, 24]}>
      <AbsoluteFill style={{ justifyContent: "flex-end", padding: `${zona.arriba}px ${zona.lados}px ${zona.abajo + 40 * u}px` }}>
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
        <MaskTitle lines={e.lineas} highlight={e.resaltar.map((r) => r.replace(/[.,!?]/g, ""))} size={size} delay={3} />
        <div style={{ marginTop: 44 * u }}>
          <Filete delay={24} ancho={360} />
        </div>
      </AbsoluteFill>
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
          ...(arriba ? { top: altoLosa + 150 * u } : { bottom: altoLosa + 120 * u }),
        }}
      >
        {e.previo ? (
          <div
            style={{
              fontFamily: marca.fuenteTexto,
              fontWeight: 500,
              fontSize: 58 * u,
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
          <div style={{ fontFamily: marca.fuenteTexto, fontWeight: 500, fontSize: 64 * u, color: marca.colores.suave, marginTop: 28 * u, opacity: Math.min(1, unidad * 2), transform: `translateY(${(1 - unidad) * 16 * u}px)` }}>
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
    <div style={{ marginTop: 64 * u }}>
      <div style={{ opacity: Math.min(1, texto * 2), transform: `translateY(${(1 - texto) * 18 * u}px)` }}>
        <div style={{ fontFamily: marca.fuenteTexto, fontWeight: 500, fontSize: 44 * u, color: marca.colores.suave }}>{etiqueta}</div>
        <div style={{ fontFamily: marca.fuenteTitulo, fontWeight: 800, fontSize: 92 * u, letterSpacing: "-0.03em", color: marca.colores.texto, lineHeight: 1.08 }}>{rotulo}</div>
      </div>
      <div style={{ marginTop: 14 * u, height: 44 * u, width: ancho * barra * u, background: color }} />
    </div>
  );
};

const EscenaComparacion: React.FC<{ e: Extract<Escena, { tipo: "comparacion" }> }> = ({ e }) => {
  const frame = useCurrentFrame();
  const { zona } = useEscala();
  const max = Math.max(e.referencia.valor, e.dato.valor);
  // Barras a escala desde cero: la diferencia se ve del tamaño que tiene.
  const ancho = (v: number) => (936 * v) / max;
  sfxDe(frame, e, 44);
  return (
    <Camara dur={e.duracion_f} eventos={[0, 2, 22, 24, 40, 42]}>
      <AbsoluteFill style={{ justifyContent: "center", padding: `${zona.arriba}px ${zona.lados}px ${zona.abajo}px` }}>
        <MaskTitle lines={e.titulo} size={104} delay={2} />
        <FilaBarra etiqueta={e.referencia.etiqueta} rotulo={e.referencia.rotulo} ancho={ancho(e.referencia.valor)} color={marca.colores.suave} delay={22} dur={24} />
        <FilaBarra etiqueta={e.dato.etiqueta} rotulo={e.dato.rotulo} ancho={ancho(e.dato.valor)} color={marca.colores.acento} delay={40} dur={28} />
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
      <AbsoluteFill style={{ justifyContent: "flex-start", padding: `${zona.arriba + 300 * u}px ${zona.lados}px ${zona.abajo}px` }}>
        <div style={{ marginBottom: 48 * u }}>
          <Filete delay={1} ancho={200} />
        </div>
        <KaraokeCaption words={palabras} size={104} />
        {e.atribucion ? (
          <div
            style={{
              marginTop: 56 * u,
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

const DUR_BARRIDO = 12;

const inicios = (s: Storyboard) => {
  let t = 0;
  return s.escenas.map((e) => {
    const inicio = t;
    t += e.duracion_f;
    return inicio;
  });
};

export const NotaVertical: React.FC<PropsNota> = ({ storyboard, logo, sitio }) => {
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
          {e.tipo === "cierre" ? <EscenaCierre e={e} logo={logo} sitio={sitio} /> : null}
        </Sequence>
      ))}
      <Sequence durationInFrames={desde[ultima]}>
        <Progreso total={desde[ultima]} />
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
  defaultProps: { storyboard: ejemplo as unknown as Storyboard, logo: "", sitio: "ecomnoticias.com" },
  duracion: (p: PropsNota) => p.storyboard.escenas.reduce((n, e) => n + e.duracion_f, 0),
  formatos: ["vertical"],
});
