import { useMemo } from "react";
import { AbsoluteFill, getInputProps, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Look } from "../../components/presets/Look";
import { LowerThird } from "../../components/presets/LowerThird";
import { MaskTitle } from "../../components/presets/MaskTitle";
import { useEscala } from "../../lib/escala";
import { mix, tween } from "../../lib/motion";
import { marca } from "../../marca/marca";
import ecn from "../../marca/medios/ecn.json";
import ejemplo from "./ejemplo-60s.json";
import { type BloqueResuelto, type Fuente, type Palabra, type Plano, type Recurso, type Storyboard, recorteBroll, resolver, validar, zStoryboard } from "./esquema";
import { CierreCreditos, EtiquetaBarra, GraficaLinea, MapaRegiones, PanelFuente, ResaltadoCaptura, TarjetaCita, TituloEpisodio } from "./presets";

/**
 * NoticieroYouTube-horizontal (D-035, MM-02): video noticioso 1920x1080 a 30 fps por bloques. Lee el storyboard de la input
 * prop `storyboard` (lo pasa el ejecutor ya controlado con `validar`); sin ella muestra el ejemplo de 60 s.
 *
 * Capas, de abajo arriba: planos de cada bloque → grano y viñeta → zócalo → subtítulos → mosca.
 * La música, la locución y las cortinas no suenan aquí: las mezcla el ejecutor con ducking y `master.sh`. De audio solo
 * suena el original de un broll, en silencio o bajo (`recorteBroll`).
 */

/** Nombre de cada medio, de `marca/medios/<id>.json`. Un medio nuevo se agrega aquí con su archivo. */
const NOMBRES_MEDIO: Record<string, string> = { [ecn.id]: ecn.nombre };

/**
 * Con `storyboard` en las input props se usa ese y, si no pasa el esquema o el control, se relanza el error: nunca se cae al
 * ejemplo en silencio. Solo sin storyboard (Studio, auditoría) se muestra el ejemplo.
 */
const cargar = (): Storyboard => {
  let props: { storyboard?: unknown } = {};
  try {
    props = getInputProps() as { storyboard?: unknown };
  } catch {
    // Sin input props (Studio): se usa el ejemplo.
  }
  if (!props.storyboard) return zStoryboard.parse(ejemplo);
  const sb = zStoryboard.parse(props.storyboard);
  const hallazgos = validar(sb);
  if (hallazgos.length) throw new Error(`El storyboard no pasa el control: ${hallazgos.map((h) => `${h.id} ${h.msg}`).join(" | ")}`);
  return sb;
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

const KenBurns: React.FC<{ plano: Extract<Plano, { tipo: "foto_kenburns" }>; src: string; dura: number }> = ({ plano, src, dura }) => {
  const frame = useCurrentFrame();
  const { ancho } = useEscala();
  const p = tween(frame, 0, Math.max(dura, 12), "glide");
  const e = plano.escala_final;
  const deriva = ((e - 1) * ancho) / 2;
  const [escala, x] =
    plano.movimiento === "acercar" ? [mix(p, 1, e), 0] : plano.movimiento === "alejar" ? [mix(p, e, 1), 0] : plano.movimiento === "izquierda" ? [e, mix(p, deriva, -deriva)] : [e, mix(p, -deriva, deriva)];
  return (
    <AbsoluteFill style={{ background: marca.colores.fondo }}>
      <Img src={src} style={{ ...cubrir, transform: `translateX(${x}px) scale(${escala})` }} />
    </AbsoluteFill>
  );
};

/** Rótulo de nombre o de frase: titular con máscara sobre el fondo de la marca. */
const RotuloTexto: React.FC<{ texto: string; grande: boolean }> = ({ texto, grande }) => {
  const { u } = useEscala();
  const palabras = texto.split(/\s+/);
  const partido = palabras.length > 3 ? [palabras.slice(0, Math.ceil(palabras.length / 2)).join(" "), palabras.slice(Math.ceil(palabras.length / 2)).join(" ")] : [texto];
  return (
    <AbsoluteFill style={{ backgroundColor: marca.colores.fondo, justifyContent: "center", padding: `0 ${160 * u}px` }}>
      <MaskTitle lines={partido} size={grande ? 150 : 112} delay={4} />
    </AbsoluteFill>
  );
};

const PlanoVista: React.FC<{ plano: Plano; dura: number; ctx: Contexto }> = ({ plano, dura, ctx }) => {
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
      return <KenBurns plano={plano} src={urlDe(ctx.recursos.get(plano.recurso)!)} dura={dura} />;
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
      return <RotuloTexto texto={plano.texto} grande={plano.estilo === "frase"} />;
  }
};

/** Subtítulos por frases de hasta 7 palabras; la palabra que suena va en acento. Cambian de golpe: son lectura, no adorno. */
const trozos = (palabras: Palabra[]) => {
  const salida: { desde: number; hasta: number }[] = [];
  let desde = 0;
  palabras.forEach((p, i) => {
    const largo = i - desde + 1;
    if (largo >= 7 || /[.:;?!]$/.test(p.texto) || i === palabras.length - 1) {
      salida.push({ desde, hasta: i });
      desde = i + 1;
    }
  });
  return salida;
};

const Subtitulos: React.FC<{ palabras: Palabra[] }> = ({ palabras }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u } = useEscala();
  const grupos = useMemo(() => trozos(palabras), [palabras]);
  const t = frame / fps;
  const actual = palabras.findIndex((p, i) => t >= p.ini && (i === palabras.length - 1 || t < palabras[i + 1]!.ini));
  if (actual < 0) return null;
  const g = grupos.find((x) => actual >= x.desde && actual <= x.hasta)!;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 64 * u }}>
      <div style={{ maxWidth: 1500 * u, padding: `${12 * u}px ${28 * u}px`, borderRadius: 14 * u, background: `${marca.colores.fondo}cc`, fontFamily: marca.fuenteTexto, fontWeight: 600, fontSize: 46 * u, lineHeight: 1.25, color: marca.colores.texto, textAlign: "center" }}>
        {palabras.slice(g.desde, g.hasta + 1).map((p, k) => (
          <span key={g.desde + k} style={{ color: g.desde + k === actual ? marca.colores.acento : marca.colores.texto }}>
            {k > 0 ? " " : ""}
            {p.texto}
          </span>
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

const BloquePlanos: React.FC<{ r: BloqueResuelto; ctx: Contexto }> = ({ r, ctx }) => (
  <AbsoluteFill>
    {r.planos.map((pr, i) => (
      <Sequence key={i} from={pr.ini_f} durationInFrames={pr.dur_f} layout="none">
        <PlanoVista plano={pr.plano} dura={pr.dur_f} ctx={ctx} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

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
            <LowerThird name={z.texto} role={z.detalle} delay={4} exitAt={Math.max(18, dura - 12)} />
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
    const creditos = [...new Set([...usados].map((id) => recursos.get(id)).filter((r): r is Recurso => !!r).map((r) => (r.origen === "real" ? `${r.credito} · ${r.licencia}` : `${r.credito} · IA`)))];
    return { fuentes: new Map(sb.fuentes.map((f) => [f.id, f])), recursos, creditos, nombre: NOMBRES_MEDIO[sb.medio] ?? marca.nombre };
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
      {sb.capas.mosca.activa ? <Mosca posicion={sb.capas.mosca.posicion} nombre={ctx.nombre} /> : null}
    </AbsoluteFill>
  );
};
