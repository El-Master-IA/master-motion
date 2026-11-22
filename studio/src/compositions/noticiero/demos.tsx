import { AbsoluteFill } from "remotion";
import { Look } from "../../components/presets/Look";
import { useEscala } from "../../lib/escala";
import { marca } from "../../marca/marca";
import { CierreCreditos, EtiquetaBarra, GraficaLinea, MapaRegiones, PanelFuente, ResaltadoCaptura, TarjetaCita, TituloEpisodio, type RegionMapa } from "./presets";

/**
 * Una demo por preset de NoticieroYouTube (MM-05). `compositions/index.ts` las publica como `Noticiero-<Id>-horizontal`;
 * `motion-lint` y `motion-audit` las revisan igual que a las demás piezas. Los datos son de ejemplo: no son cifras reales.
 */

/** Página de un artículo dibujada con barras: marcador de una captura, no una captura real. */
const PaginaMock: React.FC = () => {
  const { u } = useEscala();
  const barra = (ancho: string, alto: number, tono: string) => <div style={{ width: ancho, height: alto * u, borderRadius: 6 * u, background: tono, marginBottom: 14 * u }} />;
  const parrafo = () => (
    <div style={{ marginBottom: 34 * u }}>
      {barra("100%", 20, "#B9B3A6")}
      {barra("96%", 20, "#B9B3A6")}
      {barra("100%", 20, "#B9B3A6")}
      {barra("62%", 20, "#B9B3A6")}
    </div>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: "#EFEAE0", padding: `${46 * u}px ${90 * u}px` }}>
      {barra("18%", 18, "#8F887A")}
      {barra("78%", 54, "#2A2620")}
      {barra("52%", 54, "#2A2620")}
      <div style={{ height: 26 * u }} />
      {parrafo()}
      {parrafo()}
      {parrafo()}
    </AbsoluteFill>
  );
};

const REGIONES: RegionMapa[] = [
  { nombre: "Norte", poligono: [[0, 4], [3, 4.4], [4, 3.2], [0.4, 2.6]], destacar: true, valor: 18 },
  { nombre: "Este", poligono: [[4, 3.2], [3, 4.4], [6, 4], [6.2, 2.4], [5, 1.8]], valor: 9 },
  { nombre: "Centro", poligono: [[0.4, 2.6], [4, 3.2], [5, 1.8], [2.6, 1.2], [0.2, 1.4]], destacar: true, valor: 14 },
  { nombre: "Sur", poligono: [[0.2, 1.4], [2.6, 1.2], [5, 1.8], [4.2, 0], [1, 0]], valor: 6 },
];

const Puntos = [
  { x: "2022", y: 38 },
  { x: "2023", y: 52 },
  { x: "2024", y: 49 },
  { x: "2025", y: 71 },
  { x: "2026", y: 88 },
];

const Demo = (hijo: React.ReactNode): React.FC => () => (
  <AbsoluteFill>
    {hijo}
    <Look />
  </AbsoluteFill>
);

export const demosNoticiero: { id: string; componente: React.FC; duracion: number }[] = [
  { id: "EtiquetaBarra", componente: Demo(<EtiquetaBarra valor={10750} prefijo="US$ " sufijo=" M" etiqueta="Ingresos récord del trimestre" fuente="Datos de ejemplo" delay={4} />), duracion: 120 },
  {
    id: "PanelFuente",
    componente: Demo(
      <PanelFuente medio="Medio de ejemplo" titular="Titular de la nota que sirve de fuente" foco={{ x: 0.5, y: 0.62 }} delay={3}>
        <PaginaMock />
        <ResaltadoCaptura x={0.06} y={0.52} ancho={0.88} alto={0.2} delay={30} />
      </PanelFuente>,
    ),
    duracion: 150,
  },
  {
    id: "ResaltadoCaptura",
    componente: Demo(
      <AbsoluteFill>
        <PaginaMock />
        <ResaltadoCaptura x={0.06} y={0.5} ancho={0.88} alto={0.22} delay={8} />
      </AbsoluteFill>,
    ),
    duracion: 90,
  },
  { id: "TarjetaCita", componente: Demo(<TarjetaCita texto="Cedió margen operativo para ganar escala frente a sus rivales" clave="ganar escala" fuente="Medio de ejemplo" delay={4} />), duracion: 120 },
  { id: "GraficaLinea", componente: Demo(<GraficaLinea titulo="Suscriptores de ejemplo" unidad="Miles de personas" puntos={Puntos} fuente="Datos de ejemplo" delay={4} />), duracion: 150 },
  { id: "MapaRegiones", componente: Demo(<MapaRegiones titulo="Dónde se concentra el efecto" caja={{ oeste: -0.5, este: 6.7, sur: -0.4, norte: 4.8 }} regiones={REGIONES} fuente="Datos de ejemplo" delay={4} />), duracion: 150 },
  { id: "TituloEpisodio", componente: Demo(<TituloEpisodio kicker={marca.nombre} titulo="Ingresos récord y ganancia menor" delay={4} exitAt={76} />), duracion: 90 },
  {
    id: "CierreCreditos",
    componente: Demo(<CierreCreditos llamado="Suscríbete para seguir cada día la noticia" creditos={["Video: Autor de ejemplo · pexels", "Foto: Autora de ejemplo · unsplash", "Música: banco de Master Motion · MIT"]} sitio="ejemplo.com" delay={4} />),
    duracion: 150,
  },
  // 30 créditos: la letra baja y se reparten en columnas dentro del alto tope.
  {
    id: "CierreCreditosLargo",
    componente: Demo(<CierreCreditos llamado="Suscríbete para seguir cada día la noticia" creditos={Array.from({ length: 30 }, (_, i) => `Foto ${i + 1}: Autor de ejemplo ${i + 1} · pexels`)} sitio="ejemplo.com" delay={4} />),
    duracion: 150,
  },
];
