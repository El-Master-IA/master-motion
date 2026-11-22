import { evolvePath, getLength, getPointAtLength } from "@remotion/paths";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { MaskTitle } from "../../components/presets/MaskTitle";
import { useEscala } from "../../lib/escala";
import { arrive, curves, enterStyle, leave, mix, staggerDelay, tween } from "../../lib/motion";
import { marca } from "../../marca/marca";

/**
 * Presets de NoticieroYouTube (MM-05): lo que piden los 8 referentes medidos en `investigacion/analista-*.md`.
 * Cada uno evita los tells de kb/10: AI-01 (todo entra con curvas del kit, nada lineal), AI-03 (ninguna entrada es solo
 * opacidad: lleva desplazamiento, máscara o blur y cada elemento dura distinto), AI-08 (los planos largos llevan un empuje
 * lento, no quedan muertos), AI-11 (los arranques escalonan con duraciones y pausas distintas, sin metrónomo) y AI-13
 * (ningún texto se escribe letra a letra: salen con máscara).
 * Toda cifra, cita o gráfico muestra su fuente en pantalla (estilo-ecn.yaml › rotulos.fuente_visible_en_graficos).
 * Se diseñan a 1920x1080; `useEscala` los adapta a cualquier lienzo.
 */

const FONDO = (u: number) => ({
  backgroundColor: marca.colores.fondo,
  backgroundImage: `radial-gradient(70% 60% at 18% 28%, ${marca.colores.acento}1c 0%, transparent 70%)`,
  padding: `0 ${160 * u}px`,
});

/** Línea «Fuente: …» que acompaña a toda cifra, cita y gráfico. Va arriba a la izquierda: abajo viven el zócalo y los subtítulos. */
const LineaFuente: React.FC<{ fuente: string; delay: number; left?: number; top?: number }> = ({ fuente, delay, left = 160, top = 60 }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  const p = arrive(frame, delay, 12, "arriveGentle");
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
        fontWeight: 500,
        fontSize: 28 * u,
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        color: marca.colores.suave,
        opacity: Math.min(1, p / 0.6),
        transform: `translateX(${(1 - p) * -18 * u}px)`,
      }}
    >
      <span style={{ width: 14 * u, height: 14 * u, background: marca.colores.acento, display: "inline-block" }} />
      Fuente: {fuente}
    </div>
  );
};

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
 * máscara, la cifra corre y frena en su valor exacto y una regla termina 5 f después. La fuente entra al final.
 */
export const EtiquetaBarra: React.FC<EtiquetaBarraProps> = ({ valor, decimales = 0, prefijo = "", sufijo = "", etiqueta, fuente, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  const barra = arrive(frame, delay, 11);
  const etiq = arrive(frame, delay + 4, 15, "arriveSoft");
  const cuenta = tween(frame, delay + 9, 34, "arriveSoft");
  const regla = arrive(frame, delay + 14, 26, "arriveSoft");
  const mostrado = mix(cuenta, 0, valor).toLocaleString("es-CO", { minimumFractionDigits: decimales, maximumFractionDigits: decimales });
  return (
    <AbsoluteFill style={{ ...FONDO(u), justifyContent: "center" }}>
      <div style={{ display: "flex", alignItems: "stretch", gap: 36 * u }}>
        <div style={{ width: 14 * u, background: marca.colores.acento, transform: `scaleY(${barra})`, transformOrigin: "50% 100%" }} />
        <div>
          <div
            style={{
              fontFamily: marca.fuenteTexto,
              fontWeight: 600,
              fontSize: 54 * u,
              letterSpacing: "0.02em",
              color: marca.colores.suave,
              clipPath: `inset(0 ${(1 - etiq) * 100}% 0 0)`,
              transform: `translateX(${(1 - etiq) * -24 * u}px)`,
              marginBottom: 14 * u,
            }}
          >
            {etiqueta}
          </div>
          <div
            style={{
              fontFamily: marca.fuenteTitulo,
              fontWeight: 700,
              fontSize: 300 * u,
              lineHeight: 0.92,
              letterSpacing: "-0.05em",
              color: marca.colores.texto,
              fontVariantNumeric: "tabular-nums",
              whiteSpace: "nowrap",
            }}
          >
            {prefijo}
            {mostrado}
            <span style={{ color: marca.colores.acento }}>{sufijo}</span>
          </div>
          <div style={{ height: 8 * u, width: 980 * u, marginTop: 34 * u, background: `${marca.colores.texto}1f`, borderRadius: 2 }}>
            <div style={{ height: "100%", width: `${regla * 100}%`, background: marca.colores.acento, borderRadius: 2 }} />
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
 * Cita de prensa con su palabra clave resaltada (CNBC). El texto sube con máscara y enfoque; el marcador barre la clave
 * 9 f después. La fuente se queda a la vista todo el plano.
 */
export const TarjetaCita: React.FC<TarjetaCitaProps> = ({ texto, clave = "", fuente, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  const barra = arrive(frame, delay, 12);
  const entra = arrive(frame, delay + 3, 22, "arriveSoft");
  const marcador = arrive(frame, delay + 20, 15, "arriveSoft");
  const i = clave ? texto.toLowerCase().indexOf(clave.toLowerCase()) : -1;
  const antes = i >= 0 ? texto.slice(0, i) : texto;
  const medio = i >= 0 ? texto.slice(i, i + clave.length) : "";
  const despues = i >= 0 ? texto.slice(i + clave.length) : "";
  return (
    <AbsoluteFill style={{ ...FONDO(u), justifyContent: "center" }}>
      <div style={{ display: "flex", gap: 44 * u, alignItems: "stretch", maxWidth: 1480 * u }}>
        <div style={{ width: 12 * u, background: marca.colores.acento, transform: `scaleY(${barra})`, transformOrigin: "50% 0%", flex: "none" }} />
        <div>
          <div
            style={{
              fontFamily: marca.fuenteTitulo,
              fontWeight: 500,
              fontSize: 76 * u,
              lineHeight: 1.16,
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
 * y cada punto muestra su valor justo cuando el trazo llega. Si el eje no parte de cero lo avisa en pantalla.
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
  const largo = getLength(d);
  const dur = 56;
  const traza = tween(frame, delay + 14, dur, "move");
  const punta = traza > 0 ? getPointAtLength(d, largo * traza) : null;
  const evol = evolvePath(traza, d);
  const titulo_ = arrive(frame, delay, 15, "arriveSoft");
  const rejilla = arrive(frame, delay + 5, 20, "arriveGentle");
  const marcas = [0, 1, 2, 3].map((k) => lo + ((hi - lo) * k) / 3);
  return (
    <AbsoluteFill style={{ backgroundColor: marca.colores.fondo, backgroundImage: `radial-gradient(70% 60% at 18% 28%, ${marca.colores.acento}1c 0%, transparent 70%)` }}>
      <div style={{ position: "absolute", left: L * u, top: 120 * u, fontFamily: marca.fuenteTitulo, fontWeight: 700, fontSize: 64 * u, letterSpacing: "-0.03em", color: marca.colores.texto, clipPath: `inset(0 ${(1 - titulo_) * 100}% 0 0)`, transform: `translateX(${(1 - titulo_) * -30 * u}px)` }}>
        {titulo}
      </div>
      {unidad ? (
        <div style={{ position: "absolute", left: L * u, top: 214 * u, fontFamily: marca.fuenteTexto, fontWeight: 500, fontSize: 32 * u, color: marca.colores.suave, opacity: Math.min(1, rejilla / 0.6) }}>{unidad}</div>
      ) : null}
      <svg width="100%" height="100%" viewBox={`0 0 ${1920 * u} ${1080 * u}`} style={{ position: "absolute", inset: 0 }}>
        {marcas.map((v, k) => (
          <g key={k} opacity={Math.min(1, rejilla / 0.6)} transform={`translate(0 ${(1 - rejilla) * 14 * u})`}>
            <line x1={L * u} x2={R * u} y1={py(v)} y2={py(v)} stroke={marca.colores.linea} strokeWidth={2 * u} />
            <text x={(L - 22) * u} y={py(v) + 11 * u} textAnchor="end" fontFamily={marca.fuenteTexto} fontSize={30 * u} fill={marca.colores.suave}>
              {formatear(v, decimales)}
            </text>
          </g>
        ))}
        <path d={d} fill="none" stroke={marca.colores.acento} strokeWidth={8 * u} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={evol.strokeDasharray} strokeDashoffset={evol.strokeDashoffset} />
        {punta ? <circle cx={punta.x} cy={punta.y} r={13 * u} fill={marca.colores.acento} /> : null}
        {puntos.map((p, i) => {
          // El valor aparece cuando el trazo pasa por el punto: la línea va con la curva move, así que los intervalos no son parejos.
          let f = 0;
          while (f < dur && curves.move(f / dur) < i / (n - 1)) f++;
          const llega = delay + 14 + f;
          const a = arrive(frame, llega, i === n - 1 ? 14 : 10);
          const ultimo = i === n - 1;
          return (
            <g key={p.x + i} opacity={Math.min(1, a / 0.6)} transform={`translate(0 ${(1 - a) * -16 * u})`}>
              <circle cx={px(i)} cy={py(p.y)} r={(ultimo ? 15 : 10) * u} fill={marca.colores.fondo} stroke={marca.colores.acento} strokeWidth={5 * u} />
              <text x={px(i)} y={py(p.y) - 34 * u} textAnchor="middle" fontFamily={marca.fuenteTitulo} fontWeight={700} fontSize={(ultimo ? 56 : 44) * u} fill={ultimo ? marca.colores.acento : marca.colores.texto}>
                {formatear(p.y, Number.isInteger(p.y) ? 0 : 1)}
              </text>
              <text x={px(i)} y={(B + 62) * u} textAnchor="middle" fontFamily={marca.fuenteTexto} fontSize={30 * u} fill={marca.colores.suave}>
                {p.x}
              </text>
            </g>
          );
        })}
      </svg>
      {lo > 0 ? (
        <div style={{ position: "absolute", right: 160 * u, top: 140 * u, fontFamily: marca.fuenteTexto, fontSize: 26 * u, color: marca.colores.suave, opacity: Math.min(1, rejilla / 0.6) }}>El eje no parte de cero</div>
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
  return (
    <AbsoluteFill style={{ backgroundColor: marca.colores.fondo, backgroundImage: `radial-gradient(60% 70% at 70% 45%, ${marca.colores.acento}18 0%, transparent 70%)` }}>
      <div style={{ position: "absolute", left: 160 * u, top: 150 * u, width: 520 * u }}>
        <div style={{ fontFamily: marca.fuenteTitulo, fontWeight: 700, fontSize: 68 * u, lineHeight: 1, letterSpacing: "-0.03em", color: marca.colores.texto, clipPath: `inset(0 ${(1 - titulo_) * 100}% 0 0)`, transform: `translateX(${(1 - titulo_) * -30 * u}px)` }}>{titulo}</div>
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

// ── TituloEpisodio ───────────────────────────────────────────────────────────────────────────────────────────────────

type TituloEpisodioProps = {
  /** Línea chica sobre el título: el nombre del medio o «Capítulo 2». */
  kicker: string;
  titulo: string;
  delay?: number;
  /** Cuadro en que sale. Si falta, la cartela se queda hasta que termina el plano. */
  exitAt?: number;
};

/** Parte un título en hasta 3 líneas de unos 16 caracteres, sin cortar palabras. */
const lineas = (t: string) => {
  const salida: string[] = [];
  for (const w of t.split(/\s+/)) {
    const ultima = salida[salida.length - 1];
    if (ultima !== undefined && ultima.length + w.length + 1 <= 16) salida[salida.length - 1] = `${ultima} ${w}`;
    else salida.push(w);
  }
  return salida.slice(0, 3);
};

/**
 * Cartela de 2 a 3 s que abre un episodio o un capítulo. Una banda de acento barre, el kicker se destapa con máscara y el
 * título sube por líneas (MaskTitle). Sale más rápido de lo que entró y con curva de salida.
 */
export const TituloEpisodio: React.FC<TituloEpisodioProps> = ({ kicker, titulo, delay = 0, exitAt }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  const banda = arrive(frame, delay, 16, "arriveSoft");
  const kick = arrive(frame, delay + 6, 12);
  const fuera = exitAt === undefined ? 0 : leave(frame, exitAt, 9);
  return (
    <AbsoluteFill style={{ ...FONDO(u), justifyContent: "center" }}>
      <div style={{ transform: `translateX(${-fuera * 90 * u}px)`, opacity: 1 - fuera }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22 * u, marginBottom: 34 * u }}>
          <div style={{ height: 8 * u, width: 150 * u, background: marca.colores.acento, transform: `scaleX(${banda})`, transformOrigin: "0% 50%" }} />
          <div style={{ fontFamily: marca.fuenteTexto, fontWeight: 600, fontSize: 34 * u, letterSpacing: "0.18em", textTransform: "uppercase", color: marca.colores.suave, clipPath: `inset(0 ${(1 - kick) * 100}% 0 0)`, transform: `translateX(${(1 - kick) * -20 * u}px)` }}>{kicker}</div>
        </div>
        <MaskTitle lines={lineas(titulo)} delay={delay + 10} size={150} />
      </div>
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
 * (AI-44 pide 1,5 s o más).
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
      <div style={{ flex: 1.15 }}>
        <div style={{ fontFamily: marca.fuenteTitulo, fontWeight: 700, fontSize: 120 * u, lineHeight: 0.95, letterSpacing: "-0.04em", color: marca.colores.texto, clipPath: `inset(0 0 ${(1 - entraNombre) * 100}% 0)`, transform: `translateY(${(1 - entraNombre) * 40 * u}px)` }}>{nombre}</div>
        <div style={{ marginTop: 34 * u, fontFamily: marca.fuenteTexto, fontWeight: 500, fontSize: 52 * u, lineHeight: 1.15, color: marca.colores.suave, ...enterStyle(llama, 20 * u) }}>{llamado}</div>
        <div style={{ marginTop: 56 * u, display: "inline-flex", alignItems: "center", gap: 18 * u, padding: `${22 * u}px ${46 * u}px`, borderRadius: 999, background: marca.colores.acento, color: marca.colores.fondo, fontFamily: marca.fuenteTitulo, fontWeight: 700, fontSize: 46 * u, opacity: Math.min(1, boton / 0.6), transform: `translateY(${(1 - boton) * 30 * u}px) scale(${escala})` }}>
          Suscribirse
        </div>
        {sitio ? <div style={{ marginTop: 40 * u, fontFamily: marca.fuenteTexto, fontSize: 32 * u, color: marca.colores.suave, opacity: Math.min(1, boton / 0.6) }}>{sitio}</div> : null}
      </div>
      <div style={{ flex: columnas === 1 ? 0.85 : columnas === 2 ? 1.1 : 1.5, borderLeft: `${2 * u}px solid ${marca.colores.linea}`, paddingLeft: 56 * u }}>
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
