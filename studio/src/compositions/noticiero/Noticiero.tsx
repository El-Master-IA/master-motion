import { useMemo } from "react";
import { AbsoluteFill, getInputProps, Img, OffthreadVideo, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Look } from "../../components/presets/Look";
import { useEscala } from "../../lib/escala";
import { type CurveName, mix, tween } from "../../lib/motion";
import { marca } from "../../marca/marca";
import medioEjemplo from "../../marca/medios/medio-ejemplo.json";
import ejemplo from "./ejemplo-60s.json";
import { type BloqueResuelto, type Fuente, type Palabra, type Plano, type Recurso, type Storyboard, type TramoVisible, type Transicion, cargarStoryboard, creditosDe, recorteBroll, resolver, tramosVisibles, trozosSubtitulo, zStoryboard } from "./esquema";
import { ALFA_PILDORA, CAJAS, colorLegible, fondoPildora } from "./medida.ts";
import { CORTINA_F, CierreCreditos, CortinaMarca, EtiquetaBarra, GraficaLinea, MapaRegiones, PanelFuente, ResaltadoCaptura, RotuloGrande, TarjetaCita, TituloEpisodio, ZocaloNoticia, caja, sonar } from "./presets";

/**
 * NoticieroYouTube-horizontal (D-035, MM-02): video noticioso 1920x1080 a 30 fps por bloques. Lee el storyboard de la input
 * prop `storyboard` (lo pasa el ejecutor ya controlado con `validar`); sin ella muestra el ejemplo de 60 s.
 *
 * Capas, de abajo arriba: planos de cada bloque → grano y viñeta → zócalo → subtítulos → cortinas entre bloques → mosca.
 * Los planos cubren todo el bloque (`tramosVisibles`): nunca queda un cuadro vacío entre dos planos. Entran con corte,
 * empuje o máscara (`transicionDe`).
 * La música, la locución y los efectos no suenan aquí: los efectos se marcan con `sfx` en el cuadro del gesto (ver
 * `sonido-noticiero.ts`) y el ejecutor los mezcla con la voz, la cama y el ducking antes de `master.sh`. De audio solo
 * suena el original de un broll, en silencio o bajo (`recorteBroll`).
 */

/** Nombre de cada medio, de `marca/medios/<id>.json`. Un medio nuevo se agrega aquí con su archivo. */
const NOMBRES_MEDIO: Record<string, string> = { [medioEjemplo.id]: medioEjemplo.nombre };

const cargar = (): Storyboard => {
  let props: { storyboard?: unknown } = {};
  try {
    props = getInputProps() as { storyboard?: unknown };
  } catch {
    // Sin input props (Studio): se usa el ejemplo.
  }
  return cargarStoryboard(props.storyboard, ejemplo);
};

let cache: Storyboard | null = null;
const storyboardActivo = () => (cache ??= cargar());

/** Cuadros del ejemplo; el ejecutor reemplaza la duración al renderizar otro storyboard (`resolver(sb).total_f`). */
export const NOTICIERO_DURACION = resolver(zStoryboard.parse(ejemplo)).total_f;

const cubrir = { width: "100%", height: "100%", objectFit: "cover" } as const;
const urlDe = (r: Recurso) => staticFile(`medios/${r.archivo}`);

/** Empuje lento sobre un plano largo: la cámara nunca queda muerta (AI-08). */
const Empuje: React.FC<{ dura: number; hasta?: number; children: React.ReactNode }> = ({ dura, hasta = 1.04, children }) => {
  const frame = useCurrentFrame();
  const p = tween(frame, 0, Math.max(dura, 12), "glide");
  return <AbsoluteFill style={{ transform: `scale(${mix(p, 1, hasta)})` }}>{children}</AbsoluteFill>;
};

type Contexto = { fuentes: Map<string, Fuente>; recursos: Map<string, Recurso>; creditos: string[]; nombre: string };

/** Puntos hacia los que se acerca o se aleja una foto: no siempre el centro. */
const FOCOS: [number, number][] = [
  [50, 50],
  [38, 42],
  [62, 42],
  [50, 36],
  [42, 58],
  [58, 56],
];

/**
 * Foto con movimiento de cámara. El movimiento lo pide el storyboard; la intensidad (de 0,75 a 1,35 veces la escala
 * pedida), el foco, un giro leve y la curva (glide o easy ease) varían por plano con una semilla fija: dos fotos seguidas
 * nunca se mueven igual y el mismo storyboard da siempre el mismo video. Si el recurso va en `contener` (logo, fondo plano,
 * vertical) se ve entero, como una tarjeta sobre una copia desenfocada y oscurecida de sí mismo.
 */
const KenBurns: React.FC<{ plano: Extract<Plano, { tipo: "foto_kenburns" }>; recurso: Recurso; dura: number; semilla: string }> = ({ plano, recurso, dura, semilla }) => {
  const frame = useCurrentFrame();
  const { ancho, alto, u } = useEscala();
  const r = (k: string) => random(`${semilla}-${k}`);
  const curva: CurveName = r("c") < 0.5 ? "glide" : "aeEasy";
  const p = tween(frame, 0, Math.max(dura, 12), curva);
  const e = 1 + (plano.escala_final - 1) * (0.75 + 0.6 * r("e"));
  const [fx, fy] = FOCOS[Math.floor(r("f") * FOCOS.length)]!;
  const giro = mix(p, 0, (r("g") - 0.5) * 1.4);
  const dx = ((e - 1) * ancho) / 2;
  const dy = ((e - 1) * alto) / 2;
  const m = plano.movimiento;
  const escala = m === "acercar" ? mix(p, 1, e) : m === "alejar" ? mix(p, e, 1) : e;
  const x = m === "izquierda" ? mix(p, dx, -dx) : m === "derecha" ? mix(p, -dx, dx) : 0;
  const y = m === "subir" ? mix(p, dy, -dy) : m === "bajar" ? mix(p, -dy, dy) : 0;
  const origen = m === "acercar" || m === "alejar" ? `${fx}% ${fy}%` : "50% 50%";
  const src = urlDe(recurso);
  if (recurso.encuadre === "contener") {
    return (
      <AbsoluteFill style={{ background: marca.colores.fondo }}>
        <Img src={src} style={{ ...cubrir, filter: `blur(${44 * u}px) brightness(0.42) saturate(1.15)`, transform: `scale(${1.3 + 0.05 * p})` }} />
        <AbsoluteFill style={{ padding: `${120 * u}px ${220 * u}px ${210 * u}px`, justifyContent: "center", alignItems: "center" }}>
          <Img
            src={src}
            style={{
              maxWidth: "100%",
              maxHeight: "100%",
              objectFit: "contain",
              borderRadius: 18 * u,
              boxShadow: `0 ${30 * u}px ${80 * u}px ${marca.colores.fondo}cc`,
              transform: `translate(${x * 0.25}px, ${y * 0.25}px) scale(${mix(p, 1, 1 + (e - 1) * 0.5)}) rotate(${giro * 0.5}deg)`,
            }}
          />
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ background: marca.colores.fondo }}>
      <Img src={src} style={{ ...cubrir, transformOrigin: origen, transform: `translate(${x}px, ${y}px) scale(${escala}) rotate(${giro}deg)` }} />
    </AbsoluteFill>
  );
};

const PlanoVista: React.FC<{ plano: Plano; dura: number; ctx: Contexto; semilla: string }> = ({ plano, dura, ctx, semilla }) => {
  switch (plano.tipo) {
    case "broll_video": {
      const rec = ctx.recursos.get(plano.recurso)!;
      const r = recorteBroll(plano);
      return (
        <Empuje dura={dura}>
          <OffthreadVideo src={urlDe(rec)} trimBefore={r.desde_f} trimAfter={r.hasta_f} volume={r.volumen} muted={r.volumen === 0} style={cubrir} />
        </Empuje>
      );
    }
    case "foto_kenburns":
      return <KenBurns plano={plano} recurso={ctx.recursos.get(plano.recurso)!} dura={dura} semilla={semilla} />;
    case "captura": {
      const rec = ctx.recursos.get(plano.recurso)!;
      const fuente = ctx.fuentes.get(plano.fuente)!;
      const r = plano.resaltado;
      return (
        <PanelFuente medio={fuente.medio} titular={fuente.titulo} foco={r ? { x: r.x + r.ancho / 2, y: r.y + r.alto / 2 } : undefined}>
          <Img src={urlDe(rec)} style={cubrir} />
          {r ? <ResaltadoCaptura x={r.x} y={r.y} ancho={r.ancho} alto={r.alto} delay={26} /> : null}
        </PanelFuente>
      );
    }
    case "cifra":
      return <EtiquetaBarra valor={plano.valor} decimales={plano.decimales} prefijo={plano.prefijo} sufijo={plano.sufijo} etiqueta={plano.etiqueta} fuente={ctx.fuentes.get(plano.fuente)!.medio} />;
    case "grafico":
      return <GraficaLinea titulo={plano.titulo} unidad={plano.unidad} puntos={plano.serie} fuente={ctx.fuentes.get(plano.fuente)!.medio} />;
    case "mapa":
      return <MapaRegiones titulo={plano.titulo} caja={plano.caja} regiones={plano.regiones} fuente={ctx.fuentes.get(plano.fuente)!.medio} />;
    case "frase":
      return <TarjetaCita texto={plano.texto} clave={plano.clave} fuente={ctx.fuentes.get(plano.fuente)!.medio} />;
    case "rotulo":
      if (plano.estilo === "titulo_episodio") return <TituloEpisodio kicker={ctx.nombre} titulo={plano.texto} exitAt={Math.max(12, dura - 10)} />;
      if (plano.estilo === "cierre") return <CierreCreditos nombre={ctx.nombre} llamado={plano.texto} creditos={ctx.creditos} />;
      return <RotuloGrande texto={plano.texto} grande={plano.estilo === "frase"} />;
  }
};

/**
 * Entrada y salida de un plano. Empuje: el plano nuevo entra desde la derecha y el anterior se corre un tercio y se
 * oscurece. Máscara: el nuevo se destapa de izquierda a derecha con un filo del acento y el anterior se queda quieto debajo.
 * Curva snap, `TRANSICION_F` cuadros, con un whoosh corto.
 */
const ConTransicion: React.FC<{ t: TramoVisible; siguiente: Transicion | null; children: React.ReactNode }> = ({ t, siguiente, children }) => {
  const frame = useCurrentFrame();
  const { u } = useEscala();
  if (t.entrada !== "corte") sonar(frame, "transicion", 0);
  const entra = t.entrada_f ? tween(frame, 0, t.entrada_f, "snap") : 1;
  const sale = t.sale_f ? tween(frame, t.vis_dur_f, t.sale_f, "snap") : 0;
  const estilo: React.CSSProperties = {};
  if (t.entrada === "empuje") estilo.transform = `translateX(${(1 - entra) * 100}%)`;
  if (t.entrada === "mascara") estilo.clipPath = `inset(0 0 0 ${(1 - entra) * 100}%)`;
  if (siguiente === "empuje" && sale > 0) {
    estilo.transform = `translateX(${-sale * 33}%)`;
    estilo.filter = `brightness(${1 - 0.45 * sale})`;
  }
  if (siguiente === "mascara" && sale > 0) estilo.filter = `brightness(${1 - 0.3 * sale})`;
  return (
    <AbsoluteFill style={estilo}>
      {children}
      {t.entrada === "mascara" && entra > 0 && entra < 1 ? <div style={{ position: "absolute", top: 0, bottom: 0, left: `${(1 - entra) * 100}%`, width: 10 * u, background: marca.colores.acento }} /> : null}
    </AbsoluteFill>
  );
};

/** Subtítulos por frases de hasta 7 palabras (`trozosSubtitulo`); la palabra que suena va en acento. Cambian de golpe: son lectura, no adorno. */
const Subtitulos: React.FC<{ palabras: Palabra[] }> = ({ palabras }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u } = useEscala();
  const grupos = useMemo(() => trozosSubtitulo(palabras), [palabras]);
  const t = frame / fps;
  const actual = palabras.findIndex((p, i) => t >= p.ini && (i === palabras.length - 1 || t < palabras[i + 1]!.ini));
  if (actual < 0) return null;
  const g = grupos.find((x) => actual >= x.desde && actual <= x.hasta)!;
  const del = palabras.slice(g.desde, g.hasta + 1);
  const a = caja("subtitulo", del.map((p) => p.texto).join(" "));
  // Reparte las palabras del grupo en las líneas que eligió la medida.
  let k = 0;
  const lineas = a.lineas.map((l) => {
    const n = l.split(/\s+/).filter(Boolean).length;
    const fila = del.slice(k, k + n).map((p, j) => ({ p, i: g.desde + k + j }));
    k += n;
    return fila;
  });
  // La palabra que suena va en el acento si se lee (contraste ≥ 4,5 contra la píldora en el peor caso); si no, en una
  // variante más clara del acento, subrayada con el acento de la marca.
  const resalte = colorLegible(marca.colores.acento, fondoPildora(marca.colores.fondo));
  const alfa = Math.round(ALFA_PILDORA * 255).toString(16).padStart(2, "0");
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 64 * u }}>
      <div style={{ padding: `${12 * u}px ${28 * u}px`, borderRadius: 14 * u, background: `${marca.colores.fondo}${alfa}`, fontFamily: marca.fuenteTexto, fontWeight: CAJAS.subtitulo.peso, fontSize: a.tamano * u, lineHeight: CAJAS.subtitulo.altoLinea, color: marca.colores.texto, textAlign: "center" }}>
        {lineas.map((fila, f) => (
          <div key={f} style={{ whiteSpace: "nowrap" }}>
            {fila.map(({ p, i }, j) => (
              <span
                key={i}
                style={
                  i === actual
                    ? { color: resalte.color, ...(resalte.subrayado ? { textDecoration: `underline ${marca.colores.acento}`, textDecorationThickness: 5 * u, textUnderlineOffset: 8 * u } : {}) }
                    : { color: marca.colores.texto }
                }
              >
                {j > 0 ? " " : ""}
                {p.texto}
              </span>
            ))}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** Mosca del medio: marca fija en una esquina, sin animación. */
const Mosca: React.FC<{ posicion: "arriba-derecha" | "arriba-izquierda"; nombre: string }> = ({ posicion, nombre }) => {
  const { u } = useEscala();
  return (
    <div
      style={{
        position: "absolute",
        top: 44 * u,
        [posicion === "arriba-derecha" ? "right" : "left"]: 56 * u,
        display: "flex",
        alignItems: "center",
        gap: 12 * u,
        padding: `${10 * u}px ${22 * u}px`,
        borderRadius: 999,
        background: `${marca.colores.fondo}b3`,
        fontFamily: marca.fuenteTitulo,
        fontWeight: 700,
        fontSize: 28 * u,
        letterSpacing: "0.04em",
        color: marca.colores.texto,
      }}
    >
      <span style={{ width: 14 * u, height: 14 * u, borderRadius: "50%", background: marca.colores.acento }} />
      {nombre}
    </div>
  );
};

const BloquePlanos: React.FC<{ r: BloqueResuelto; ctx: Contexto }> = ({ r, ctx }) => {
  const tramos = useMemo(() => tramosVisibles(r), [r]);
  return (
    <AbsoluteFill>
      {tramos.map((t, k) => (
        <Sequence key={k} from={t.vis_ini_f} durationInFrames={t.vis_dur_f + t.sale_f} layout="none">
          <ConTransicion t={t} siguiente={tramos[k + 1]?.entrada ?? null}>
            <PlanoVista plano={t.plano} dura={t.vis_dur_f + t.sale_f} ctx={ctx} semilla={`${r.bloque.id}-${k}`} />
          </ConTransicion>
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

const BloqueCapas: React.FC<{ r: BloqueResuelto; sb: Storyboard }> = ({ r, sb }) => {
  const { u } = useEscala();
  const z = r.bloque.zocalo;
  const ini = z ? Math.round((r.bloque.palabras[z.ancla.indice]?.ini ?? 0) * 30) : 0;
  const dura = z ? Math.round(z.dura_s * 30) : 0;
  return (
    <AbsoluteFill>
      {sb.capas.zocalo.activo && z ? (
        <Sequence from={ini} durationInFrames={dura} layout="none">
          <div style={{ position: "absolute", left: 120 * u, bottom: 190 * u }}>
            <ZocaloNoticia texto={z.texto} detalle={z.detalle} delay={2} exitAt={Math.max(18, dura - 12)} />
          </div>
        </Sequence>
      ) : null}
      {sb.capas.subtitulos.activos ? <Subtitulos palabras={r.bloque.palabras} /> : null}
    </AbsoluteFill>
  );
};

export const NoticieroYouTube: React.FC = () => {
  const sb = storyboardActivo();
  const { bloques } = useMemo(() => resolver(sb), [sb]);
  const ctx = useMemo<Contexto>(() => {
    const recursos = new Map(sb.recursos.map((r) => [r.id, r]));
    const usados = new Set(bloques.flatMap((b) => b.planos.flatMap((p) => ("recurso" in p.plano ? [p.plano.recurso] : []))));
    const creditos = creditosDe([...usados].map((id) => recursos.get(id)).filter((r): r is Recurso => !!r));
    return { fuentes: new Map(sb.fuentes.map((f) => [f.id, f])), recursos, creditos, nombre: NOMBRES_MEDIO[sb.medio]! };
  }, [sb, bloques]);
  return (
    <AbsoluteFill style={{ backgroundColor: marca.colores.fondo }}>
      {bloques.map((r) => (
        <Sequence key={r.bloque.id} from={r.ini_f} durationInFrames={r.dur_f} layout="none">
          <BloquePlanos r={r} ctx={ctx} />
        </Sequence>
      ))}
      <Look />
      {bloques.map((r) => (
        <Sequence key={`capas-${r.bloque.id}`} from={r.ini_f} durationInFrames={r.dur_f} layout="none">
          <BloqueCapas r={r} sb={sb} />
        </Sequence>
      ))}
      {sb.capas.cortinas.activas
        ? bloques.slice(1).map((r, i, todas) => (
            <Sequence key={`cortina-${r.bloque.id}`} from={r.ini_f - CORTINA_F / 2} durationInFrames={CORTINA_F} layout="none">
              <CortinaMarca nombre={ctx.nombre} corta={i > 0 && i < todas.length - 1} />
            </Sequence>
          ))
        : null}
      {sb.capas.mosca.activa ? <Mosca posicion={sb.capas.mosca.posicion} nombre={ctx.nombre} /> : null}
    </AbsoluteFill>
  );
};
