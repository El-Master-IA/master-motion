import { AbsoluteFill, Freeze, Img, OffthreadVideo, staticFile } from "remotion";
import { useMemo } from "react";
import { z } from "zod";
import { Anotaciones, Trazo } from "../../components/anotacion";
import { useEscala } from "../../lib/escala";
import { marca } from "../../marca/marca";
import { definir, resolverMedia } from "../base";
import { Pagina, zEscena } from "../pizarra/Pizarra";
import { Escena3D } from "../pizarra-3d/Escena3D";
import { zCamKey, zPieza, zDibujo, zRotulo } from "../pizarra-3d/esquema";
import { Escrito } from "../pizarra-3d/mano";

/**
 * Portada (still 1080×1920) de un reel hecho con Pizarra o Pizarra3D. Instagram muestra la portada
 * recortada a 3:4 en la cuadrícula del perfil (1080×1440 centrado, de y = 240 a y = 1680): el titular, el visual y
 * la firma viven dentro de esa zona, con aire a los lados. El visual reutiliza los componentes reales de cada
 * plantilla, congelados en un cuadro (`Freeze`), así la portada es el mismo dibujo que se ve en el reel.
 *
 * Papel #F6F4EC, tinta #1C1F18, verde oscuro de la marca; el acento solo va de resaltador detrás de la palabra clave.
 */

const PAPEL = "#F6F4EC";
const TINTA = "#1C1F18";
const ACENTO = marca.colores.acentoProfundo;
const RESALTADOR = marca.colores.acento;

// Zona segura de la cuadrícula 3:4 y márgenes.
const ZONA_Y0 = 240;
const ZONA_Y1 = 1680;
const MARGEN_X = 72;
const TITULAR_Y = ZONA_Y0 + 76;
const VISUAL_Y = 760;
const VISUAL_H = 820;
const FIRMA_Y = ZONA_Y1 - 96;

const limpia = (s: string) => s.toLowerCase().replace(/[.,;:!?¡¿«»"()]/g, "");

export const zPropsPortada = z.object({
  formato: z.enum(["pizarra", "pizarra3d"]).default("pizarra"),
  gancho: z.array(z.string()).default(["Gancho del reel", "en dos o tres", "líneas"]).describe("titular, una línea por renglón"),
  resaltar: z.array(z.string()).default(["líneas"]).describe("palabras del gancho con resaltador de acento detrás"),
  tam: z.number().optional().describe("cuerpo del titular en px; sin valor se ajusta al renglón más largo"),
  firma: z.string().default(marca.nombre),
  handle: z.string().default(marca.handle),
  // ── pizarra ──
  escena: zEscena.default({ desde: 0, elementos: [] }).describe("pizarra: elementos de la Pizarra (coordenadas de su tablero 1080×880)"),
  cara: z
    .object({
      video: z.string(),
      cuadro: z.number().default(0).describe("cuadro del video del que sale la cara"),
      x: z.number().describe("centro de la cara en el video fuente"),
      y: z.number(),
      lado: z.number().describe("lado del cuadrado del video que entra en el círculo"),
      fuente: z.object({ w: z.number(), h: z.number() }).default({ w: 1920, h: 1080 }),
      d: z.number().default(380).describe("diámetro del círculo en px"),
      en: z.object({ x: z.number(), y: z.number() }).describe("centro del círculo en la portada"),
    })
    .optional()
    .describe("cara real recortada del video, en un círculo"),
  // ── pizarra3d ──
  cuadro3d: z.number().default(400).describe("cuadro en que se congela la escena 3D"),
  piezas: z.array(zPieza).default([]),
  suelo3d: z.array(zDibujo).default([]),
  rotulos3d: z.array(zRotulo).default([]),
  camara3d: zCamKey.default({ f: 0, x: 0, y: 0, z: 40, yaw: -45, pitch: 38, zoom: 1.2, curva: "move" }),
  dividida: z
    .object({
      izq: z.object({ grupo: z.string(), titulo: z.string(), camara: zCamKey, acento: z.boolean().default(true) }),
      der: z.object({ grupo: z.string(), titulo: z.string(), camara: zCamKey, acento: z.boolean().default(false) }),
    })
    .optional()
    .describe("dos mundos lado a lado con ≠ en la divisoria"),
});
export type PropsPortada = z.infer<typeof zPropsPortada>;

// ── Titular ────────────────────────────────────────────────────────────────────────────────────────
/** Titular en Space Grotesk 700, alineado a la izquierda, con el resaltador de acento detrás de las palabras clave. */
const Titular: React.FC<{ lineas: string[]; resaltar: string[]; tam?: number }> = ({ lineas, resaltar, tam }) => {
  const largo = Math.max(...lineas.map((l) => l.length));
  const px = tam ?? Math.min(140, Math.floor((1080 - 2 * MARGEN_X) / (largo * 0.5)));
  const marcar = new Set(resaltar.map(limpia));
  return (
    <div
      style={{
        position: "absolute",
        left: MARGEN_X,
        right: MARGEN_X,
        top: TITULAR_Y,
        fontFamily: marca.fuenteTitulo,
        fontWeight: 700,
        fontSize: px,
        lineHeight: 1.04,
        letterSpacing: "-0.03em",
        color: TINTA,
      }}
    >
      {lineas.map((linea, i) => (
        <div key={i} style={{ whiteSpace: "pre" }}>
          {linea.split(" ").map((palabra, j, todas) => {
            const con = marcar.has(limpia(palabra));
            // El resaltador une dos palabras clave seguidas en una sola pasada.
            const siguienteCon = j < todas.length - 1 && marcar.has(limpia(todas[j + 1]));
            return (
              <span key={j} style={{ position: "relative", display: "inline-block" }}>
                {con ? (
                  <span
                    style={{
                      position: "absolute",
                      left: -px * 0.07,
                      right: siguienteCon ? -px * 0.3 : -px * 0.07,
                      top: "30%",
                      height: "62%",
                      background: RESALTADOR,
                      borderRadius: px * 0.06,
                      transform: "rotate(-1.2deg)",
                    }}
                  />
                ) : null}
                <span style={{ position: "relative" }}>{palabra}</span>
                {j < todas.length - 1 ? " " : ""}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** Firma chica abajo, dentro de la zona 3:4: el nombre de la marca con la última palabra resaltada, y el handle. */
const Firma: React.FC<{ firma: string; handle: string }> = ({ firma, handle }) => {
  const partes = firma.split(" ");
  const ultima = partes.pop() ?? "";
  return (
    <div style={{ position: "absolute", left: MARGEN_X, right: MARGEN_X, top: FIRMA_Y, display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
      <div style={{ fontFamily: marca.fuenteTitulo, fontWeight: 700, fontSize: 44, letterSpacing: "-0.02em", color: TINTA, whiteSpace: "nowrap" }}>
        {partes.join(" ")}{" "}
        <span style={{ position: "relative", display: "inline-block" }}>
          <span style={{ position: "absolute", left: -5, right: -6, top: "34%", bottom: "0%", background: RESALTADOR, borderRadius: 4, transform: "rotate(-1.5deg)" }} />
          <span style={{ position: "relative" }}>{ultima}</span>
        </span>
      </div>
      <div style={{ fontFamily: marca.fuenteTexto, fontWeight: 500, fontSize: 32, color: TINTA, opacity: 0.72 }}>{handle}</div>
    </div>
  );
};

// ── Visuales ───────────────────────────────────────────────────────────────────────────────────────
/**
 * Cuadro congelado lejos del final de cualquier trazo: todo queda dibujado. Remotion recorta useCurrentFrame a la
 * duración de la composición, por eso la duración cubre LISTO, `cuadro3d` y el cuadro de la cara (la portada es el
 * cuadro 0: `remotion still Plantilla-Portada-vertical --frame=0`).
 */
const LISTO = 400;

const CaraCirculo: React.FC<{ c: NonNullable<PropsPortada["cara"]> }> = ({ c }) => {
  const s = c.d / c.lado;
  return (
    <div
      style={{
        position: "absolute",
        left: c.en.x - c.d / 2,
        top: c.en.y - c.d / 2,
        width: c.d,
        height: c.d,
        borderRadius: "50%",
        overflow: "hidden",
        border: `6px solid ${TINTA}`,
        background: PAPEL,
        boxShadow: `12px 14px 0 rgba(28,31,24,0.10)`,
      }}
    >
      <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `translate(${c.d / 2 - c.x * s}px, ${c.d / 2 - c.y * s}px) scale(${s})` }}>
        <Freeze frame={c.cuadro}>
          <OffthreadVideo src={resolverMedia(c.video)} muted style={{ width: c.fuente.w, height: c.fuente.h }} />
        </Freeze>
      </div>
    </div>
  );
};

/** Pizarra: una página de la Pizarra con todos sus trazos terminados, en la franja del visual. */
const VisualPizarra: React.FC<{ p: PropsPortada }> = ({ p }) => (
  <div style={{ position: "absolute", left: 0, top: VISUAL_Y, width: 1080, height: 880 }}>
    <Freeze frame={LISTO}>
      <Pagina escena={{ ...p.escena, desde: 0 }} fin={LISTO * 10} indice={0} />
    </Freeze>
  </div>
);

/** Pizarra3D: la maqueta congelada en `cuadro3d`, en una vista o dividida con ≠ sobre la línea. */
const MASCARA_3D = "linear-gradient(to bottom, transparent 0px, black 90px, black 620px, transparent 780px)";

const VisualPizarra3D: React.FC<{ p: PropsPortada }> = ({ p }) => {
  const H = VISUAL_H;
  const grupos = [...new Set(p.piezas.map((x) => x.grupo))];
  if (!p.dividida) {
    return (
      <div style={{ position: "absolute", left: 0, top: VISUAL_Y, width: 1080, height: H, WebkitMaskImage: MASCARA_3D, maskImage: MASCARA_3D }}>
        <Freeze frame={p.cuadro3d}>
          <Escena3D grupos={grupos} piezas={p.piezas} suelo={p.suelo3d} rotulos={p.rotulos3d} cam={p.camara3d} ancho={1080} alto={H} cx={540} cy={H / 2} semilla="p" />
        </Freeze>
      </div>
    );
  }
  const W = 540;
  const ladoX = (lado: "izq" | "der") => (lado === "izq" ? 0 : W);
  // La hoja cuadriculada se funde con el papel arriba y abajo: sin bordes duros contra el titular ni la firma.
  const mascara = MASCARA_3D;
  const yo = VISUAL_Y + H * 0.52;
  return (
    <>
      {(["izq", "der"] as const).map((lado) => {
        const l = p.dividida![lado];
        return (
          <div key={lado}>
            <div style={{ position: "absolute", left: ladoX(lado), top: VISUAL_Y, width: W, height: H, overflow: "hidden", WebkitMaskImage: mascara, maskImage: mascara }}>
              <Freeze frame={p.cuadro3d}>
                <Escena3D grupos={[l.grupo]} piezas={p.piezas} suelo={p.suelo3d} rotulos={[]} cam={l.camara} ancho={W} alto={H} cx={W / 2} cy={H / 2 + 50} semilla={lado} />
              </Freeze>
            </div>
            <Freeze frame={LISTO}>
              <Escrito lineas={[l.titulo]} x={ladoX(lado) + W / 2} y={VISUAL_Y + 18} px={62} inicio={0} color={l.acento ? ACENTO : TINTA} alinear="centro" resaltar={l.acento ? ["*"] : []} />
            </Freeze>
          </div>
        );
      })}
      <Freeze frame={LISTO}>
        <Trazo d={`M ${W} ${VISUAL_Y + 110} L ${W + 3} ${VISUAL_Y + H - 30}`} inicio={0} dur={16} semilla="divisoria" grosor={6} color={TINTA} />
        <div style={{ position: "absolute", left: W - 58, top: yo - 58, width: 116, height: 116, borderRadius: "50%", background: PAPEL, border: `5px solid ${TINTA}` }} />
        <Trazo d={`M ${W - 28} ${yo - 11} L ${W + 28} ${yo - 12}`} inicio={0} semilla="dist-1" grosor={8} color={ACENTO} />
        <Trazo d={`M ${W - 28} ${yo + 13} L ${W + 28} ${yo + 12}`} inicio={0} semilla="dist-2" grosor={8} color={ACENTO} />
        <Trazo d={`M ${W + 15} ${yo - 33} L ${W - 15} ${yo + 35}`} inicio={0} semilla="dist-3" grosor={8} color={ACENTO} curva="snap" />
      </Freeze>
    </>
  );
};

export const Portada: React.FC<PropsPortada> = (crudas) => {
  const props = useMemo(() => {
    const r = zPropsPortada.safeParse(crudas);
    if (!r.success) throw new Error(`Props de Portada: ${JSON.stringify(r.error.issues.slice(0, 3))}`);
    return r.data;
  }, [crudas]);
  const { u } = useEscala();
  return (
    <AbsoluteFill style={{ background: PAPEL }}>
      <Img src={staticFile("texturas/papel-blanco.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.55 }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `scale(${u})` }}>
        <Anotaciones piel="marcador" color={TINTA} fondo={PAPEL} mudo>
          {props.formato === "pizarra" ? <VisualPizarra p={props} /> : null}
          {props.formato === "pizarra3d" ? <VisualPizarra3D p={props} /> : null}
          {props.cara ? <CaraCirculo c={props.cara} /> : null}
        </Anotaciones>
        <Titular lineas={props.gancho} resaltar={props.resaltar} tam={props.tam} />
        <Firma firma={props.firma} handle={props.handle} />
      </div>
    </AbsoluteFill>
  );
};

export const portada = definir({
  id: "Plantilla-Portada",
  fuente: "regla del estudio: todo reel se sube con portada; recorte 3:4 de la cuadrícula de Instagram",
  resumen:
    "Portada fija 1080×1920 de un reel: titular grande con la palabra clave resaltada en el color de acento, visual del formato (viñeta de Pizarra o la maqueta de Pizarra3D) y firma chica, todo dentro del recorte 3:4 del perfil.",
  cuando: "Siempre que se publique un reel de Pizarra o Pizarra3D: se renderiza con `remotion still` y se sube como portada.",
  schema: zPropsPortada,
  componente: Portada,
  defaultProps: zPropsPortada.parse({}),
  duracion: (p: PropsPortada) => Math.max(LISTO, p.cuadro3d, p.cara?.cuadro ?? 0) + 1,
  formatos: ["vertical"],
});
