import { evolvePath, getLength, getPointAtLength } from "@remotion/paths";
import { useId } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { MaskTitle } from "../../components/presets/MaskTitle";
import { sfx } from "../../lib/cues";
import { useEscala } from "../../lib/escala";
import { arrive, curves, enterStyle, leave, mix, staggerDelay, tween, wiggle } from "../../lib/motion";
import { marca } from "../../marca/marca";
import { type NombreCaja, CAJAS, ajustarA, anchoEjeGrafico, formatoCifra, unidadAparte } from "./medida.ts";
import { SFX_NOTICIERO } from "./sonido-noticiero.ts";

/**
 * Presets de NoticieroYouTube (MM-05): lo que piden los 8 referentes medidos en `investigacion/analista-*.md`.
 * Cada uno evita los tells de kb/10: AI-01 (todo entra con curvas del kit, nada lineal), AI-03 (ninguna entrada es solo
 * opacidad: lleva desplazamiento, máscara o blur y cada elemento dura distinto), AI-08 (los planos largos llevan un empuje
 * lento, no quedan muertos), AI-11 (los arranques escalonan con duraciones y pausas distintas, sin metrónomo) y AI-13
 * (ningún texto se escribe letra a letra: salen con máscara).
 * Toda cifra, cita o gráfico muestra su fuente en pantalla (guía del medio › rotulos.fuente_visible_en_graficos).
 * Se diseñan a 1920x1080; `useEscala` los adapta a cualquier lienzo.
 *
 * Ningún texto con caja se sale de ella: el tamaño de letra y el corte de líneas salen de `medida.ts` (`ajustarA`), con
 * las mismas cajas con que el control (P-02) rechaza el texto que no cabe ni en el tamaño mínimo.
 */

/** Familias de la marca activa, para medir. */
export const letrasMarca = () => ({ titulo: marca.fuenteTitulo, texto: marca.fuenteTexto });
/** Ajuste de un texto a su caja con la marca activa. */
export const caja = (nombre: NombreCaja, texto: string, ancho?: number) => ajustarA(nombre, texto, letrasMarca(), ancho);

/** Marca un efecto del noticiero (ver `sonido-noticiero.ts`) en el cuadro local `at`. */
export const sonar = (frame: number, cual: keyof typeof SFX_NOTICIERO, at: number) => {
  const s = SFX_NOTICIERO[cual];
  sfx(frame, s.role, at, { id: s.id, gain: s.gain });
};

const FONDO = (u: number) => ({ backgroundColor: marca.colores.fondo, padding: `0 ${160 * u}px` });

/**
 * Fondo de las placas: nunca un negro plano. Una luz del acento que deriva despacio (wiggle, no lineal), una segunda luz
 * fría al otro lado y una retícula fina que se desvanece hacia los bordes y sube muy lento.
 */
export const FondoVivo: React.FC<{ semilla?: string }> = ({ semilla = "fondo" }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  const x = 22 + wiggle(`${semilla}-x`, frame, 30, 0.12, 9);
  const y = 30 + wiggle(`${semilla}-y`, frame, 30, 0.1, 7);
  const paso = 96 * u;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(62% 58% at ${x}% ${y}%, ${marca.colores.acento}2b 0%, transparent 70%), radial-gradient(48% 52% at ${100 - x * 0.7}% ${86 - y * 0.5}%, ${marca.colores.texto}0f 0%, transparent 72%)`,
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${marca.colores.linea}55 ${Math.max(1, u)}px, transparent ${Math.max(1, u)}px), linear-gradient(90deg, ${marca.colores.linea}55 ${Math.max(1, u)}px, transparent ${Math.max(1, u)}px)`,
          backgroundSize: `${paso}px ${paso}px`,
          backgroundPosition: `0 ${-((frame * 0.12 * u) % paso)}px`,
          WebkitMaskImage: "radial-gradient(75% 70% at 50% 50%, black 0%, transparent 88%)",
          maskImage: "radial-gradient(75% 70% at 50% 50%, black 0%, transparent 88%)",
          opacity: 0.45,
        }}
      />
      <AbsoluteFill style={{ background: `radial-gradient(120% 95% at 50% 50%, transparent 55%, ${marca.colores.fondo}d9 100%)` }} />
    </AbsoluteFill>
  );
};

/** Línea «Fuente: …» que acompaña a toda cifra, cita y gráfico. Va arriba a la izquierda: abajo viven el zócalo y los subtítulos. */
const LineaFuente: React.FC<{ fuente: string; delay: number; left?: number; top?: number }> = ({ fuente, delay, left = 160, top = 60 }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  const p = arrive(frame, delay, 12, "arriveGentle");
  const a = caja("fuente", `Fuente: ${fuente}`);
  return (
    <div
      style={{
        position: "absolute",
        left: left * u,
        top: top * u,
        display: "flex",
        alignItems: "center",
        gap: 14 * u,
        fontFamily: marca.fuenteTexto,
        fontWeight: CAJAS.fuente.peso,
        fontSize: a.tamano * u,
        letterSpacing: `${CAJAS.fuente.tracking}em`,
        textTransform: "uppercase",
        whiteSpace: "nowrap",
        color: marca.colores.suave,
        opacity: Math.min(1, p / 0.6),
        transform: `translateX(${(1 - p) * -18 * u}px)`,
      }}
    >
      <span style={{ width: 14 * u, height: 14 * u, background: marca.colores.acento, display: "inline-block", flex: "none" }} />
      Fuente: {fuente}
    </div>
  );
};

/** Líneas ya partidas por `ajustarA`, una por div (sin que el navegador vuelva a partirlas). */
const Lineas: React.FC<{ lineas: string[] }> = ({ lineas }) => (
  <>
    {lineas.map((l, i) => (
      <div key={i} style={{ whiteSpace: "nowrap" }}>
        {l}
      </div>
    ))}
  </>
);

// ── EtiquetaBarra ────────────────────────────────────────────────────────────────────────────────────────────────────

type EtiquetaBarraProps = {
  valor: number;
  decimales?: number;
  prefijo?: string;
  sufijo?: string;
  etiqueta: string;
  fuente: string;
  delay?: number;
};

/**
 * Cifra grande con su etiqueta y su fuente (4 de los 8 referentes). La barra de acento sube, la etiqueta se destapa con
 * máscara, la cifra corre y frena en su valor exacto con un golpe chico (escala que se asienta y un brillo del acento), y
 * un destello recorre la regla. Una unidad de palabras («millones de US$») va en su línea, más chica: así el número no se
 * achica para que quepa. La fuente entra al final.
 */
export const EtiquetaBarra: React.FC<EtiquetaBarraProps> = ({ valor, decimales = 0, prefijo = "", sufijo = "", etiqueta, fuente, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  const aparte = unidadAparte(sufijo);
  const numero = caja("cifraNumero", `${prefijo}${formatoCifra(valor, decimales)}${aparte ? "" : sufijo}`);
  const unidad = aparte ? caja("cifraUnidad", sufijo.trim()) : null;
  const etq = caja("cifraEtiqueta", etiqueta);
  const llega = delay + 43;
  sonar(frame, "cifraEntra", delay);
  sonar(frame, "cifraLlega", llega);
  const barra = arrive(frame, delay, 11);
  const etiq = arrive(frame, delay + 4, 15, "arriveSoft");
  const cuenta = tween(frame, delay + 9, 34, "arriveSoft");
  const regla = arrive(frame, delay + 14, 26, "arriveSoft");
  const asienta = frame >= llega ? 1 - arrive(frame, llega, 14, "arrive") : 0;
  const brillo = arrive(frame, llega, 18, "arriveGentle");
  const destello = tween(frame, llega + 2, 26, "move");
  // La unidad entra mientras la cifra corre: ningún cuadro muestra el número sin su unidad («1.888» a medio contar).
  const uni = arrive(frame, delay + 12, 16, "arriveSoft");
  const mostrado = formatoCifra(mix(cuenta, 0, valor), decimales);
  return (
    <AbsoluteFill style={{ ...FONDO(u), justifyContent: "center" }}>
      <FondoVivo semilla={`cifra-${valor}`} />
      <div style={{ display: "flex", alignItems: "stretch", gap: 36 * u, position: "relative" }}>
        <div style={{ width: 14 * u, background: marca.colores.acento, transform: `scaleY(${barra})`, transformOrigin: "50% 100%", flex: "none" }} />
        <div style={{ width: CAJAS.cifraNumero.ancho * u }}>
          <div
            style={{
              fontFamily: marca.fuenteTexto,
              fontWeight: CAJAS.cifraEtiqueta.peso,
              fontSize: etq.tamano * u,
              lineHeight: CAJAS.cifraEtiqueta.altoLinea,
              letterSpacing: `${CAJAS.cifraEtiqueta.tracking}em`,
              color: marca.colores.suave,
              clipPath: `inset(0 ${(1 - etiq) * 100}% 0 0)`,
              transform: `translateX(${(1 - etiq) * -24 * u}px)`,
              marginBottom: 14 * u,
            }}
          >
            <Lineas lineas={etq.lineas} />
          </div>
          <div
            style={{
              fontFamily: marca.fuenteTitulo,
              fontWeight: CAJAS.cifraNumero.peso,
              fontSize: numero.tamano * u,
              lineHeight: CAJAS.cifraNumero.altoLinea,
              letterSpacing: `${CAJAS.cifraNumero.tracking}em`,
              color: marca.colores.texto,
              fontVariantNumeric: "tabular-nums",
              whiteSpace: "nowrap",
              transform: `scale(${1 + 0.035 * asienta})`,
              transformOrigin: "0% 70%",
            }}
          >
            {prefijo}
            {mostrado}
            {aparte ? null : <span style={{ color: marca.colores.acento, textShadow: `0 0 ${40 * u * brillo}px ${marca.colores.acento}66` }}>{sufijo}</span>}
          </div>
          {unidad ? (
            <div style={{ overflow: "hidden", paddingBottom: "0.1em", marginTop: 6 * u }}>
              <div
                style={{
                  fontFamily: marca.fuenteTitulo,
                  fontWeight: CAJAS.cifraUnidad.peso,
                  fontSize: unidad.tamano * u,
                  lineHeight: CAJAS.cifraUnidad.altoLinea,
                  letterSpacing: `${CAJAS.cifraUnidad.tracking}em`,
                  whiteSpace: "nowrap",
                  color: marca.colores.acento,
                  textShadow: `0 0 ${36 * u * brillo}px ${marca.colores.acento}55`,
                  transform: `translateY(${(1 - uni) * 110}%)`,
                }}
              >
                {unidad.lineas[0]}
              </div>
            </div>
          ) : null}
          <div style={{ position: "relative", height: 8 * u, width: 980 * u, marginTop: 34 * u, background: `${marca.colores.texto}1f`, borderRadius: 2, overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${regla * 100}%`, background: marca.colores.acento, borderRadius: 2 }} />
            <div
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                width: 160 * u,
                left: `${mix(destello, -20, 100)}%`,
                background: `linear-gradient(90deg, transparent, ${marca.colores.acentoClaro}cc, transparent)`,
                opacity: destello > 0 && destello < 1 ? 1 : 0,
              }}
            />
          </div>
        </div>
      </div>
      <LineaFuente fuente={fuente} delay={delay + 30} />
    </AbsoluteFill>
  );
};

// ── PanelFuente + ResaltadoCaptura ───────────────────────────────────────────────────────────────────────────────────

type PanelFuenteProps = {
  /** Nombre del medio o entidad de la fuente. */
  medio: string;
  titular: string;
  /** Punto (0 a 1) hacia el que se acerca la captura: el centro del párrafo resaltado. */
  foco?: { x: number; y: number };
  zoom?: number;
  delay?: number;
  /** La captura (un `Img` a todo el ancho) y, encima, un `ResaltadoCaptura`. */
  children: React.ReactNode;
};

/**
 * Captura de la fuente en un panel con su cabecera (TechLinked, Platzi, CNBC). El panel sube y se endereza al entrar y la
 * captura se acerca despacio hacia el foco, con la curva glide: es un acercamiento, no un zoom de golpe.
 */
export const PanelFuente: React.FC<PanelFuenteProps> = ({ medio, titular, foco = { x: 0.5, y: 0.5 }, zoom = 1.16, delay = 0, children }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  const entra = arrive(frame, delay, 20, "arriveSoft");
  const cabecera = arrive(frame, delay + 8, 14);
  const acerca = tween(frame, delay + 16, 84, "glide");
  return (
    <AbsoluteFill style={{ ...FONDO(u), justifyContent: "center", alignItems: "center", padding: 0 }}>
      <FondoVivo semilla={`panel-${medio}`} />
      <div
        style={{
          width: 1560 * u,
          height: 800 * u,
          marginTop: -34 * u,
          borderRadius: 20 * u,
          overflow: "hidden",
          background: marca.colores.superficie,
          border: `${2 * u}px solid ${marca.colores.linea}`,
          boxShadow: `0 ${40 * u}px ${90 * u}px ${marca.colores.sombraCalida}`,
          opacity: Math.min(1, entra / 0.5),
          transform: `translateY(${(1 - entra) * 56 * u}px) scale(${0.97 + 0.03 * entra})`,
          display: "flex",
          flexDirection: "column",
          position: "relative",
        }}
      >
        <div
          style={{
            height: 84 * u,
            flex: "none",
            display: "flex",
            alignItems: "center",
            gap: 22 * u,
            padding: `0 ${34 * u}px`,
            borderBottom: `${2 * u}px solid ${marca.colores.linea}`,
            fontFamily: marca.fuenteTexto,
            clipPath: `inset(0 ${(1 - cabecera) * 100}% 0 0)`,
          }}
        >
          <span style={{ width: 18 * u, height: 18 * u, borderRadius: "50%", background: marca.colores.acento, flex: "none" }} />
          <span style={{ fontWeight: 600, fontSize: 30 * u, letterSpacing: "0.08em", textTransform: "uppercase", color: marca.colores.texto, flex: "none" }}>{medio}</span>
          <span style={{ fontWeight: 400, fontSize: 30 * u, color: marca.colores.suave, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{titular}</span>
        </div>
        <div style={{ position: "relative", flex: 1, overflow: "hidden" }}>
          <div
            style={{
              position: "absolute",
              inset: 0,
              transformOrigin: `${foco.x * 100}% ${foco.y * 100}%`,
              transform: `scale(${mix(acerca, 1, zoom)})`,
            }}
          >
            {children}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

type ResaltadoCapturaProps = {
  /** Fracciones (0 a 1) del recuadro que se resalta, sobre el área de la captura. */
  x: number;
  y: number;
  ancho: number;
  alto: number;
  delay?: number;
};

/**
 * Párrafo resaltado de una captura: un marcador de acento barre de izquierda a derecha y el resto se atenúa. Va dentro de
 * `PanelFuente`, así se acerca junto con la captura.
 */
export const ResaltadoCaptura: React.FC<ResaltadoCapturaProps> = ({ x, y, ancho, alto, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  const barrido = arrive(frame, delay, 18, "arriveSoft");
  const borde = arrive(frame, delay + 3, 9);
  return (
    <div
      style={{
        position: "absolute",
        left: `${x * 100}%`,
        top: `${y * 100}%`,
        width: `${ancho * 100}%`,
        height: `${alto * 100}%`,
        borderRadius: 8 * u,
        background: `${marca.colores.acento}47`,
        boxShadow: `0 0 0 ${3000 * u}px ${marca.colores.fondo}${Math.round(barrido * 0x66)
          .toString(16)
          .padStart(2, "0")}`,
        transform: `scaleX(${barrido})`,
        transformOrigin: "0% 50%",
      }}
    >
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 8 * u, background: marca.colores.acento, transform: `scaleY(${borde})`, transformOrigin: "50% 0%" }} />
    </div>
  );
};

// ── TarjetaCita ──────────────────────────────────────────────────────────────────────────────────────────────────────

type TarjetaCitaProps = {
  texto: string;
  /** Palabra o frase corta del texto que se resalta. */
  clave?: string;
  /** Medio o entidad que lo dijo o publicó. */
  fuente: string;
  delay?: number;
};

/**
 * Cita de prensa con su palabra clave resaltada (CNBC). Unas comillas grandes del acento entran primero, el texto sube con
 * máscara y enfoque y el marcador barre la clave 9 f después. La fuente se queda a la vista todo el plano. La letra baja
 * hasta que la cita cabe en su caja (5 líneas como mucho).
 */
export const TarjetaCita: React.FC<TarjetaCitaProps> = ({ texto, clave = "", fuente, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  const a = caja("cita", texto);
  sonar(frame, "cita", delay);
  const barra = arrive(frame, delay, 12);
  const comillas = arrive(frame, delay + 1, 16, "arriveSoft");
  const entra = arrive(frame, delay + 3, 22, "arriveSoft");
  const marcador = arrive(frame, delay + 20, 15, "arriveSoft");
  const i = clave ? texto.toLowerCase().indexOf(clave.toLowerCase()) : -1;
  const antes = i >= 0 ? texto.slice(0, i) : texto;
  const medio = i >= 0 ? texto.slice(i, i + clave.length) : "";
  const despues = i >= 0 ? texto.slice(i + clave.length) : "";
  return (
    <AbsoluteFill style={{ ...FONDO(u), justifyContent: "center" }}>
      <FondoVivo semilla="cita" />
      <div style={{ display: "flex", gap: 44 * u, alignItems: "stretch", position: "relative" }}>
        <div style={{ width: 12 * u, background: marca.colores.acento, transform: `scaleY(${barra})`, transformOrigin: "50% 0%", flex: "none" }} />
        <div style={{ position: "relative", width: CAJAS.cita.ancho * u }}>
          <div
            style={{
              position: "absolute",
              left: -6 * u,
              top: -150 * u,
              fontFamily: marca.fuenteTitulo,
              fontWeight: 700,
              fontSize: 220 * u,
              lineHeight: 1,
              color: marca.colores.acento,
              opacity: 0.9 * Math.min(1, comillas / 0.6),
              transform: `translateY(${(1 - comillas) * 30 * u}px)`,
            }}
          >
            “
          </div>
          <div
            style={{
              fontFamily: marca.fuenteTitulo,
              fontWeight: CAJAS.cita.peso,
              fontSize: a.tamano * u,
              lineHeight: CAJAS.cita.altoLinea,
              letterSpacing: "-0.02em",
              color: marca.colores.texto,
              ...enterStyle(entra, 34 * u),
              clipPath: `inset(0 0 ${(1 - entra) * 100}% 0)`,
            }}
          >
            {antes}
            {medio ? (
              <span style={{ position: "relative", display: "inline-block" }}>
                <span style={{ position: "absolute", inset: `${6 * u}px ${-8 * u}px`, background: `${marca.colores.acento}59`, transform: `scaleX(${marcador})`, transformOrigin: "0% 50%" }} />
                <span style={{ position: "relative" }}>{medio}</span>
              </span>
            ) : null}
            {despues}
          </div>
        </div>
      </div>
      <LineaFuente fuente={fuente} delay={delay + 14} />
    </AbsoluteFill>
  );
};

// ── GraficaLinea ─────────────────────────────────────────────────────────────────────────────────────────────────────

type GraficaLineaProps = {
  titulo: string;
  unidad?: string;
  puntos: { x: string; y: number }[];
  fuente: string;
  delay?: number;
};

const formatear = (v: number, decimales: number) => v.toLocaleString("es-CO", { minimumFractionDigits: decimales, maximumFractionDigits: decimales });

/**
 * Línea con ejes que se dibuja, para el gancho de cifra. La cuadrícula entra primero, la línea se traza con la curva move
 * con un área degradada debajo, y cada punto muestra su valor justo cuando el trazo llega (un tic en el primero y en uno del medio). El
 * último punto late una vez. Si el eje no parte de cero lo avisa en pantalla. Título y etiquetas del eje miden su caja.
 */
export const GraficaLinea: React.FC<GraficaLineaProps> = ({ titulo, unidad = "", puntos, fuente, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  const L = 240;
  const R = 1740;
  const T = 330;
  const B = 840;
  const n = puntos.length;
  const ys = puntos.map((p) => p.y);
  const min = Math.min(...ys);
  const max = Math.max(...ys);
  const holgura = (max - min) * 0.3 || Math.abs(max) * 0.1 || 1;
  const lo = min >= 0 && min - holgura < 0 ? 0 : min - holgura;
  const hi = max + holgura;
  const decimales = hi - lo < 10 ? 1 : 0;
  const px = (i: number) => (L + 90 + (i / (n - 1)) * (R - L - 180)) * u;
  const py = (v: number) => (B - ((v - lo) / (hi - lo)) * (B - T)) * u;
  const d = puntos.map((p, i) => `${i === 0 ? "M" : "L"} ${px(i)} ${py(p.y)}`).join(" ");
  const area = `${d} L ${px(n - 1)} ${B * u} L ${px(0)} ${B * u} Z`;
  const largo = getLength(d);
  const dur = 56;
  const traza = tween(frame, delay + 14, dur, "move");
  const punta = traza > 0 ? getPointAtLength(d, largo * traza) : null;
  const evol = evolvePath(traza, d);
  const titulo_ = arrive(frame, delay, 15, "arriveSoft");
  const rejilla = arrive(frame, delay + 5, 20, "arriveGentle");
  const relleno = arrive(frame, delay + 30, 30, "arriveGentle");
  const marcas = [0, 1, 2, 3].map((k) => lo + ((hi - lo) * k) / 3);
  const tit = caja("graficoTitulo", titulo);
  const anchoEje = anchoEjeGrafico(n);
  const letraEje = Math.min(...puntos.map((p) => caja("graficoEje", p.x, anchoEje).tamano));
  // Cuadro en que el trazo pasa por cada punto (la curva move no reparte parejo).
  const llegadas = puntos.map((_, i) => {
    let f = 0;
    while (f < dur && curves.move(f / dur) < i / (n - 1)) f++;
    return delay + 14 + f;
  });
  // Como mucho 3 sonidos por gráfico (el primero, uno del medio y el último): S-03 no admite más de 10 efectos en 10 s.
  const conTic = new Set(n > 2 ? [0, Math.round((n - 1) / 2)] : [0]);
  llegadas.forEach((f, i) => {
    if (i === n - 1) sonar(frame, "graficoUltimo", f);
    else if (conTic.has(i)) sonar(frame, "graficoPunto", f);
  });
  const late = tween(frame, llegadas[n - 1]! + 4, 22, "arriveGentle");
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <AbsoluteFill style={{ backgroundColor: marca.colores.fondo }}>
      <FondoVivo semilla={`grafico-${titulo}`} />
      <div
        style={{
          position: "absolute",
          left: L * u,
          top: 120 * u,
          whiteSpace: "nowrap",
          fontFamily: marca.fuenteTitulo,
          fontWeight: CAJAS.graficoTitulo.peso,
          fontSize: tit.tamano * u,
          letterSpacing: `${CAJAS.graficoTitulo.tracking}em`,
          color: marca.colores.texto,
          clipPath: `inset(0 ${(1 - titulo_) * 100}% 0 0)`,
          transform: `translateX(${(1 - titulo_) * -30 * u}px)`,
        }}
      >
        {tit.lineas[0]}
      </div>
      {unidad ? (
        <div style={{ position: "absolute", left: L * u, top: 214 * u, fontFamily: marca.fuenteTexto, fontWeight: 500, fontSize: 32 * u, color: marca.colores.suave, opacity: Math.min(1, rejilla / 0.6) }}>{unidad}</div>
      ) : null}
      <svg width="100%" height="100%" viewBox={`0 0 ${1920 * u} ${1080 * u}`} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id={`area-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={marca.colores.acento} stopOpacity={0.32} />
            <stop offset="100%" stopColor={marca.colores.acento} stopOpacity={0} />
          </linearGradient>
          <clipPath id={`avance-${uid}`}>
            <rect x={0} y={0} width={punta ? punta.x : 0} height={1080 * u} />
          </clipPath>
        </defs>
        {marcas.map((v, k) => (
          <g key={k} opacity={Math.min(1, rejilla / 0.6)} transform={`translate(0 ${(1 - rejilla) * 14 * u})`}>
            <line x1={L * u} x2={mix(rejilla, L, R) * u} y1={py(v)} y2={py(v)} stroke={marca.colores.linea} strokeWidth={2 * u} />
            <text x={(L - 22) * u} y={py(v) + 11 * u} textAnchor="end" fontFamily={marca.fuenteTexto} fontSize={30 * u} fill={marca.colores.suave}>
              {formatear(v, decimales)}
            </text>
          </g>
        ))}
        <path d={area} fill={`url(#area-${uid})`} clipPath={`url(#avance-${uid})`} opacity={0.4 + 0.6 * relleno} />
        <path d={d} fill="none" stroke={marca.colores.acento} strokeWidth={8 * u} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={evol.strokeDasharray} strokeDashoffset={evol.strokeDashoffset} />
        {punta ? <circle cx={punta.x} cy={punta.y} r={13 * u} fill={marca.colores.acento} /> : null}
        {late > 0 && late < 1 ? <circle cx={px(n - 1)} cy={py(puntos[n - 1]!.y)} r={mix(late, 16, 60) * u} fill="none" stroke={marca.colores.acento} strokeWidth={4 * u} opacity={1 - late} /> : null}
        {puntos.map((p, i) => {
          const a = arrive(frame, llegadas[i]!, i === n - 1 ? 14 : 10);
          const ultimo = i === n - 1;
          return (
            <g key={p.x + i} opacity={Math.min(1, a / 0.6)} transform={`translate(0 ${(1 - a) * -16 * u})`}>
              <circle cx={px(i)} cy={py(p.y)} r={(ultimo ? 15 : 10) * u} fill={marca.colores.fondo} stroke={marca.colores.acento} strokeWidth={5 * u} />
              <text x={px(i)} y={py(p.y) - 34 * u} textAnchor="middle" fontFamily={marca.fuenteTitulo} fontWeight={700} fontSize={(ultimo ? 56 : 44) * u} fill={ultimo ? marca.colores.acento : marca.colores.texto}>
                {formatear(p.y, Number.isInteger(p.y) ? 0 : 1)}
              </text>
              <text x={px(i)} y={(B + 62) * u} textAnchor="middle" fontFamily={marca.fuenteTexto} fontSize={letraEje * u} fill={marca.colores.suave}>
                {p.x}
              </text>
            </g>
          );
        })}
      </svg>
      {lo > 0 ? (
        <div style={{ position: "absolute", right: 160 * u, top: 150 * u, fontFamily: marca.fuenteTexto, fontSize: 26 * u, color: marca.colores.suave, opacity: Math.min(1, rejilla / 0.6) }}>El eje no parte de cero</div>
      ) : null}
      <LineaFuente fuente={fuente} delay={delay + 14 + dur} />
    </AbsoluteFill>
  );
};

// ── MapaRegiones ─────────────────────────────────────────────────────────────────────────────────────────────────────

export type RegionMapa = { nombre: string; poligono: [number, number][]; destacar?: boolean; valor?: number };

type MapaRegionesProps = {
  titulo: string;
  caja: { oeste: number; este: number; sur: number; norte: number };
  regiones: RegionMapa[];
  fuente: string;
  delay?: number;
};

/**
 * MapTrace con regiones rellenas. Los contornos entran con stagger no lineal, las regiones destacadas se rellenan de
 * acento después y su nombre aparece cuando el relleno llega. La proyección corrige el ancho con el coseno de la latitud
 * media, así que el contorno no sale estirado. Los contornos vienen en el storyboard: no hay geodatos en el código.
 */
export const MapaRegiones: React.FC<MapaRegionesProps> = ({ titulo, caja, regiones, fuente, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  const X0 = 700;
  const Y0 = 90;
  const W = 1100;
  const H = 840;
  const k = Math.cos((((caja.sur + caja.norte) / 2) * Math.PI) / 180);
  const dx = (caja.este - caja.oeste) * k;
  const dy = caja.norte - caja.sur;
  const s = Math.min(W / dx, H / dy);
  const proyectar = (lon: number, lat: number) => [(X0 + (W - dx * s) / 2 + (lon - caja.oeste) * k * s) * u, (Y0 + (H - dy * s) / 2 + (caja.norte - lat) * s) * u] as const;
  const centro = (r: RegionMapa) => {
    const p = r.poligono.map(([lon, lat]) => proyectar(lon, lat));
    return [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length] as const;
  };
  const destacadas = regiones.filter((r) => r.destacar);
  const empuje = tween(frame, delay, 120, "glide");
  const titulo_ = arrive(frame, delay, 16, "arriveSoft");
  const leyenda = arrive(frame, delay + 14, 12);
  const tit = ajustarA("mapaTitulo", titulo, letrasMarca());
  return (
    <AbsoluteFill style={{ backgroundColor: marca.colores.fondo }}>
      <FondoVivo semilla={`mapa-${titulo}`} />
      <div style={{ position: "absolute", left: 160 * u, top: 150 * u, width: 520 * u }}>
        <div style={{ fontFamily: marca.fuenteTitulo, fontWeight: CAJAS.mapaTitulo.peso, fontSize: tit.tamano * u, lineHeight: CAJAS.mapaTitulo.altoLinea, letterSpacing: `${CAJAS.mapaTitulo.tracking}em`, color: marca.colores.texto, clipPath: `inset(0 ${(1 - titulo_) * 100}% 0 0)`, transform: `translateX(${(1 - titulo_) * -30 * u}px)` }}>
          <Lineas lineas={tit.lineas} />
        </div>
        <div style={{ marginTop: 40 * u, display: "flex", alignItems: "center", gap: 18 * u, fontFamily: marca.fuenteTexto, fontSize: 32 * u, color: marca.colores.suave, opacity: Math.min(1, leyenda / 0.6), transform: `translateY(${(1 - leyenda) * 14 * u}px)` }}>
          <span style={{ width: 28 * u, height: 28 * u, background: marca.colores.acento, borderRadius: 6 * u }} />
          {destacadas.length === 1 ? destacadas[0]!.nombre : `${destacadas.length} regiones destacadas`}
        </div>
      </div>
      <svg width="100%" height="100%" viewBox={`0 0 ${1920 * u} ${1080 * u}`} style={{ position: "absolute", inset: 0, transformOrigin: "62% 50%", transform: `scale(${mix(empuje, 1, 1.04)})` }}>
        {regiones.map((r, i) => {
          const entra = arrive(frame, delay + 6 + staggerDelay(i, regiones.length, 26), 14 + (i % 3) * 4, "arriveSoft");
          const j = destacadas.indexOf(r);
          const rellena = j >= 0 ? arrive(frame, delay + 40 + staggerDelay(j, destacadas.length, 18), 18, "arriveSoft") : 0;
          const puntos = r.poligono.map(([lon, lat]) => proyectar(lon, lat).join(",")).join(" ");
          return (
            <g key={r.nombre + i} opacity={Math.min(1, entra / 0.6)} transform={`translate(0 ${(1 - entra) * 22 * u})`}>
              <polygon points={puntos} fill={marca.colores.superficie} stroke={marca.colores.linea} strokeWidth={3 * u} strokeLinejoin="round" />
              {j >= 0 ? <polygon points={puntos} fill={marca.colores.acento} fillOpacity={rellena * 0.92} stroke={marca.colores.acentoClaro} strokeOpacity={rellena} strokeWidth={4 * u} strokeLinejoin="round" /> : null}
            </g>
          );
        })}
        {regiones.map((r, i) => {
          const j = destacadas.indexOf(r);
          const aparece = arrive(frame, delay + (j >= 0 ? 52 + staggerDelay(j, destacadas.length, 18) : 30 + staggerDelay(i, regiones.length, 26)), 12);
          const [cx, cy] = centro(r);
          const oscuro = j >= 0;
          return (
            <g key={`n-${r.nombre}${i}`} opacity={Math.min(1, aparece / 0.6)} transform={`translate(0 ${(1 - aparece) * 10 * u})`}>
              <text x={cx} y={cy} textAnchor="middle" fontFamily={marca.fuenteTitulo} fontWeight={oscuro ? 700 : 500} fontSize={(oscuro ? 38 : 28) * u} fill={oscuro ? marca.colores.fondo : marca.colores.suave}>
                {r.nombre}
              </text>
              {r.valor !== undefined ? (
                <text x={cx} y={cy + 46 * u} textAnchor="middle" fontFamily={marca.fuenteTitulo} fontWeight={700} fontSize={44 * u} fill={oscuro ? marca.colores.fondo : marca.colores.texto}>
                  {formatear(r.valor, Number.isInteger(r.valor) ? 0 : 1)}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
      <LineaFuente fuente={fuente} delay={delay + 60} />
    </AbsoluteFill>
  );
};

// ── TituloEpisodio y RotuloGrande ────────────────────────────────────────────────────────────────────────────────────

type TituloEpisodioProps = {
  /** Línea chica sobre el título: el nombre del medio o «Capítulo 2». */
  kicker: string;
  titulo: string;
  delay?: number;
  /** Cuadro en que sale. Si falta, la cartela se queda hasta que termina el plano. */
  exitAt?: number;
};

/**
 * Cartela de 2 a 3 s que abre un episodio o un capítulo. Una banda de acento barre, el kicker se destapa con máscara y el
 * título sube por líneas (MaskTitle), partidas y medidas para que quepan en 3 líneas. Sale más rápido de lo que entró.
 */
export const TituloEpisodio: React.FC<TituloEpisodioProps> = ({ kicker, titulo, delay = 0, exitAt }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  const a = caja("tituloEpisodio", titulo);
  sonar(frame, "titulo", delay + 8);
  const banda = arrive(frame, delay, 16, "arriveSoft");
  const kick = arrive(frame, delay + 6, 12);
  const fuera = exitAt === undefined ? 0 : leave(frame, exitAt, 9);
  return (
    <AbsoluteFill style={{ ...FONDO(u), justifyContent: "center" }}>
      <FondoVivo semilla="episodio" />
      <div style={{ position: "relative", transform: `translateX(${-fuera * 90 * u}px)`, opacity: 1 - fuera }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22 * u, marginBottom: 34 * u }}>
          <div style={{ height: 8 * u, width: 150 * u, background: marca.colores.acento, transform: `scaleX(${banda})`, transformOrigin: "0% 50%" }} />
          <div style={{ fontFamily: marca.fuenteTexto, fontWeight: 600, fontSize: 34 * u, letterSpacing: "0.18em", textTransform: "uppercase", color: marca.colores.suave, clipPath: `inset(0 ${(1 - kick) * 100}% 0 0)`, transform: `translateX(${(1 - kick) * -20 * u}px)` }}>{kicker}</div>
        </div>
        <MaskTitle lines={a.lineas} delay={delay + 10} size={a.tamano} />
      </div>
    </AbsoluteFill>
  );
};

/** Rótulo de nombre o de frase: titular con máscara sobre el fondo vivo, con una barra del acento que lo presenta. */
export const RotuloGrande: React.FC<{ texto: string; grande: boolean; delay?: number }> = ({ texto, grande, delay = 4 }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  const a = caja(grande ? "rotuloFrase" : "rotuloNombre", texto);
  sonar(frame, "titulo", delay);
  const barra = arrive(frame, delay - 2, 14, "arriveSoft");
  return (
    <AbsoluteFill style={{ ...FONDO(u), justifyContent: "center" }}>
      <FondoVivo semilla={`rotulo-${texto}`} />
      <div style={{ position: "relative" }}>
        <div style={{ height: 10 * u, width: 120 * u, marginBottom: 30 * u, background: marca.colores.acento, transform: `scaleX(${barra})`, transformOrigin: "0% 50%" }} />
        <MaskTitle lines={a.lineas} size={a.tamano} delay={delay} />
      </div>
    </AbsoluteFill>
  );
};

// ── ZocaloNoticia ────────────────────────────────────────────────────────────────────────────────────────────────────

/**
 * Zócalo legible sobre cualquier foto: placa del fondo casi opaca con una barra del acento a la izquierda y sombra. La placa
 * se destapa de izquierda a derecha, el texto entra con máscara 5 f después y el detalle 6 f más tarde. Sale más rápido
 * de lo que entró. Texto y detalle miden su caja: nunca se salen de la placa.
 */
export const ZocaloNoticia: React.FC<{ texto: string; detalle: string; delay?: number; exitAt?: number }> = ({ texto, detalle, delay = 0, exitAt }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  const t = caja("zocaloTexto", texto);
  const d = detalle ? caja("zocaloDetalle", detalle) : null;
  sonar(frame, "zocalo", delay);
  const placa = arrive(frame, delay, 14, "arriveSoft");
  const barra = arrive(frame, delay + 2, 10);
  const nombre = arrive(frame, delay + 5, 16, "arriveSoft");
  const det = arrive(frame, delay + 11, 14);
  const fuera = exitAt === undefined ? 0 : leave(frame, exitAt, 10);
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "stretch",
        gap: 24 * u,
        padding: `${20 * u}px ${34 * u}px ${20 * u}px ${24 * u}px`,
        borderRadius: 14 * u,
        background: `${marca.colores.fondo}e8`,
        boxShadow: `0 ${18 * u}px ${48 * u}px ${marca.colores.fondo}99`,
        clipPath: `inset(0 ${(1 - placa) * 100}% 0 0 round ${14 * u}px)`,
        transform: `translateX(${-fuera * 60 * u}px)`,
        opacity: 1 - fuera,
      }}
    >
      <div style={{ width: 8 * u, borderRadius: 4 * u, background: marca.colores.acento, transform: `scaleY(${barra})`, transformOrigin: "50% 100%", flex: "none" }} />
      <div>
        <div style={{ overflow: "hidden", paddingBottom: "0.08em" }}>
          <div
            style={{
              fontFamily: marca.fuenteTitulo,
              fontWeight: CAJAS.zocaloTexto.peso,
              fontSize: t.tamano * u,
              lineHeight: CAJAS.zocaloTexto.altoLinea,
              letterSpacing: `${CAJAS.zocaloTexto.tracking}em`,
              whiteSpace: "nowrap",
              color: marca.colores.texto,
              transform: `translateY(${(1 - nombre) * 105}%)`,
            }}
          >
            {t.lineas[0]}
          </div>
        </div>
        {d ? (
          <div
            style={{
              fontFamily: marca.fuenteTexto,
              fontWeight: CAJAS.zocaloDetalle.peso,
              fontSize: d.tamano * u,
              letterSpacing: `${CAJAS.zocaloDetalle.tracking}em`,
              textTransform: "uppercase",
              whiteSpace: "nowrap",
              color: marca.colores.suave,
              marginTop: 6 * u,
              opacity: Math.min(1, det / 0.6),
              transform: `translateY(${(1 - det) * 14 * u}px)`,
            }}
          >
            {d.lineas[0]}
          </div>
        ) : null}
      </div>
    </div>
  );
};

// ── CortinaMarca ─────────────────────────────────────────────────────────────────────────────────────────────────────

/** Duración de la cortina entre bloques; tapa el cuadro por completo en su mitad, que cae sobre el corte. */
export const CORTINA_F = 18;

/**
 * Cortina de marca entre dos bloques: un paño del acento inclinado cruza la pantalla con el nombre del medio y un paño del
 * fondo lo sigue de cerca. En el cuadro `CORTINA_F / 2` la pantalla queda tapada: ahí cae el corte de bloque y el pico del
 * whoosh. Curva snap: arranca y frena como un barrido de cámara.
 */
export const CortinaMarca: React.FC<{ nombre: string; corta?: boolean }> = ({ nombre, corta = false }) => {
  const frame = useCurrentFrame();
  const { u, ancho } = useEscala();
  sonar(frame, corta ? "cortinaCorta" : "cortina", CORTINA_F / 2);
  const p = tween(frame, 0, CORTINA_F, "snap");
  const q = tween(frame, 2, CORTINA_F - 2, "snap");
  const W = ancho * 1.9;
  const panel = (x: number, color: string, hijos?: React.ReactNode) => (
    <div
      style={{
        position: "absolute",
        top: -200 * u,
        bottom: -200 * u,
        left: x,
        width: W,
        background: color,
        transform: "skewX(-14deg)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {hijos}
    </div>
  );
  const pos = (t: number) => mix(t, ancho * 1.25, -W - ancho * 0.25);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {panel(pos(q), marca.colores.fondo)}
      {panel(
        pos(p),
        marca.colores.acento,
        <div style={{ transform: "skewX(14deg)", fontFamily: marca.fuenteTitulo, fontWeight: 800, fontSize: 120 * u, letterSpacing: "-0.04em", color: marca.colores.acentoClaro, whiteSpace: "nowrap" }}>{nombre}</div>,
      )}
    </AbsoluteFill>
  );
};

// ── CierreCreditos ───────────────────────────────────────────────────────────────────────────────────────────────────

type CierreCreditosProps = {
  /** Nombre del medio; si falta, el de la marca activa. */
  nombre?: string;
  /** Llamado a suscribirse, de 6 palabras o menos. */
  llamado: string;
  /** Una línea por recurso: «Foto: Pexels · pexels». */
  creditos: string[];
  sitio?: string;
  delay?: number;
};

/**
 * Cierre con suscripción y créditos. El nombre del medio y el llamado entran por máscara, el botón de suscripción se
 * «presiona» una vez y los créditos suben escalonados. Todo queda quieto después: el hold final dura lo que dure el plano
 * (AI-44 pide 1,5 s o más). El nombre sube desde detrás de una máscara con aire para los rasgos (antes se recortaba a media
 * altura al entrar) y nombre y llamado miden su caja.
 */
export const CierreCreditos: React.FC<CierreCreditosProps> = ({ nombre = marca.nombre, llamado, creditos, sitio = "", delay = 0 }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  const entraNombre = arrive(frame, delay, 20, "arriveSoft");
  const llama = arrive(frame, delay + 7, 16);
  const boton = arrive(frame, delay + 15, 14, "arriveSoft");
  const pulsa = tween(frame, delay + 40, 5, "leave");
  const suelta = arrive(frame, delay + 45, 9);
  const escala = 1 - 0.05 * pulsa * (1 - suelta);
  const nom = caja("cierreNombre", nombre);
  const lla = caja("cierreLlamado", llamado);
  sonar(frame, "cierre", delay + 2);
  sonar(frame, "boton", delay + 40);
  // Todos los créditos se muestran dentro de un alto tope: la letra baja y las columnas suben hasta que caben (una línea de
  // crédito puede partirse en dos cuando la columna es angosta, por eso el costo crece con las columnas).
  const visibles = creditos;
  const TOPE = 640;
  const { letra, columnas } = (() => {
    for (const l of [30, 26, 24, 22, 20, 18, 16]) {
      for (const c of [1, 2, 3]) {
        const alto = Math.ceil(visibles.length / c) * (l * 1.35 * (c === 1 ? 1.25 : c === 2 ? 1.7 : 2.2) + 10);
        if (alto <= TOPE) return { letra: l, columnas: c };
      }
    }
    return { letra: 16, columnas: 3 };
  })();
  return (
    <AbsoluteFill style={{ ...FONDO(u), flexDirection: "row", alignItems: "center", gap: 120 * u }}>
      <FondoVivo semilla="cierre" />
      <div style={{ flex: 1.15, position: "relative", minWidth: 0 }}>
        <div style={{ overflow: "hidden", padding: "0.06em 0 0.16em", margin: "-0.06em 0 -0.16em" }}>
          <div style={{ fontFamily: marca.fuenteTitulo, fontWeight: CAJAS.cierreNombre.peso, fontSize: nom.tamano * u, lineHeight: CAJAS.cierreNombre.altoLinea, letterSpacing: `${CAJAS.cierreNombre.tracking}em`, whiteSpace: "nowrap", color: marca.colores.texto, transform: `translateY(${(1 - entraNombre) * 110}%)` }}>{nom.lineas[0]}</div>
        </div>
        <div style={{ marginTop: 34 * u, fontFamily: marca.fuenteTexto, fontWeight: CAJAS.cierreLlamado.peso, fontSize: lla.tamano * u, lineHeight: CAJAS.cierreLlamado.altoLinea, color: marca.colores.suave, ...enterStyle(llama, 20 * u) }}>
          <Lineas lineas={lla.lineas} />
        </div>
        <div style={{ marginTop: 56 * u, display: "inline-flex", alignItems: "center", gap: 18 * u, padding: `${22 * u}px ${46 * u}px`, borderRadius: 999, background: marca.colores.acento, color: marca.colores.fondo, fontFamily: marca.fuenteTitulo, fontWeight: 700, fontSize: 46 * u, opacity: Math.min(1, boton / 0.6), transform: `translateY(${(1 - boton) * 30 * u}px) scale(${escala})` }}>
          Suscribirse
        </div>
        {sitio ? <div style={{ marginTop: 40 * u, fontFamily: marca.fuenteTexto, fontSize: 32 * u, color: marca.colores.suave, opacity: Math.min(1, boton / 0.6) }}>{sitio}</div> : null}
      </div>
      <div style={{ position: "relative", minWidth: 0, flex: columnas === 1 ? 0.85 : columnas === 2 ? 1.1 : 1.5, borderLeft: `${2 * u}px solid ${marca.colores.linea}`, paddingLeft: 56 * u }}>
        <div style={{ fontFamily: marca.fuenteTexto, fontWeight: 600, fontSize: 28 * u, letterSpacing: "0.18em", textTransform: "uppercase", color: marca.colores.acento, marginBottom: 26 * u }}>Créditos</div>
        <div style={{ columnCount: columnas, columnGap: 40 * u, maxHeight: TOPE * u, overflow: "hidden" }}>
        {visibles.map((c, i) => {
          const a = arrive(frame, delay + 20 + staggerDelay(i, visibles.length, 22), 12 + (i % 3) * 3);
          return (
            <div key={c + i} style={{ fontFamily: marca.fuenteTexto, fontSize: letra * u, lineHeight: 1.35, color: marca.colores.suave, marginBottom: 10 * u, breakInside: "avoid", opacity: Math.min(1, a / 0.6), transform: `translateY(${(1 - a) * 18 * u}px)` }}>
              {c}
            </div>
          );
        })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
