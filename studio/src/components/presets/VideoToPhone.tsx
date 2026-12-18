import { useEscala, useZonasSeguras } from "../../lib/escala";
import type { TipoEvento } from "../../lib/sfxAuto";
import { marca } from "../../marca/marca";
import { CardMorph, type EstadoCard } from "./CardMorph";

/** Sonido por defecto: whoosh al encogerse (`telefono-entra`) y otro al volver a cuadro completo (`telefono-sale`). */
export const sfxVideoToPhone: TipoEvento[] = ["telefono-entra", "telefono-sale"];

type Props = {
  /**
   * Ventanas [desde, hasta) en cuadros en que el video está encogido a teléfono. El morph de ida empieza en `desde`
   * y el de vuelta en `hasta`; entre una y otra el video sigue siendo el MISMO elemento (la voz no se corta).
   */
  ventanas: [number, number][];
  /** Ancho del teléfono, px sobre 1080. El alto sale en 9:16. */
  ancho?: number;
  /** Cuadros de cada morph. */
  dur?: number;
  /** El video (o lo que se encoja): se acomoda al tamaño de la tarjeta. */
  children: React.ReactNode;
};

/** Marco de teléfono dibujado dentro de la tarjeta: aro oscuro con filo y la isla dinámica arriba. */
const Marco: React.FC<{ u: number; radio: number }> = ({ u, radio }) => (
  <div style={{ position: "absolute", inset: 0 }}>
    <div
      style={{
        position: "absolute",
        inset: 0,
        borderRadius: radio * u,
        boxShadow: `inset 0 0 0 ${11 * u}px ${marca.colores.sombraCalida}, inset 0 0 0 ${14 * u}px ${marca.colores.suave}73`,
      }}
    />
    <div
      style={{
        position: "absolute",
        top: 20 * u,
        left: "50%",
        width: 112 * u,
        height: 32 * u,
        marginLeft: -56 * u,
        borderRadius: 32 * u,
        background: marca.colores.sombraCalida,
      }}
    />
  </div>
);

/**
 * Video a teléfono: el plano del presentador se encoge a un teléfono en la parte de arriba del cuadro y, cuando
 * termina el beat, vuelve a cuadro completo. Debajo queda libre la zona para una tarjeta (ChatMock, ScreenFrame…).
 *
 * Técnica: reusa `CardMorph` (tarjeta que muta de proporción y posición con la curva `move` y desenfoque direccional
 * en la dirección del cambio). Estados: cuadro completo → teléfono (ancho 420 u, 9:16, esquinas 56 u, centrado y con
 * su borde superior en 270 u, por debajo de los 250 px que la app se queda) → cuadro completo. El marco con isla
 * dinámica entra pasada la mitad del morph, como el contenido de un estado de CardMorph.
 *
 * Medido de: la referencia R2 (la cara se encoge a un teléfono sobre fondo claro, 37–52 s) y la referencia R1
 * (el video se encoge a tarjeta redondeada arriba, ~42–58 s, con una tarjeta de chat debajo). Aquí el fondo es la
 * superficie oscura de la marca, no el beige de la referencia.
 */
export const VideoToPhone: React.FC<Props> = ({ ventanas, ancho = 420, dur = 18, children }) => {
  const { u, ancho: W, alto: H } = useEscala();
  const z = useZonasSeguras();
  const A = W / u;
  const Hu = H / u;
  const alto = Math.round((ancho * 16) / 9);
  const top = z.arriba / u + 20;
  const completo = (at: number): EstadoCard => ({ w: A, h: Hu, x: A / 2, y: Hu / 2, at, radio: 0, color: marca.colores.superficie });
  const telefono = (at: number): EstadoCard => ({ w: ancho, h: alto, x: A / 2, y: top + alto / 2, at, radio: 56, color: marca.colores.superficie });
  const estados: EstadoCard[] = [completo(0)];
  const contenidos: React.ReactNode[] = [null];
  [...ventanas]
    .sort((a, b) => a[0] - b[0])
    .forEach(([desde, hasta]) => {
      estados.push(telefono(desde), completo(hasta));
      contenidos.push(<Marco u={u} radio={56} />, null);
    });
  return (
    <CardMorph estados={estados} contenidos={contenidos} dur={dur} entrada={false} color={marca.colores.superficie} blur={14}>
      {children}
    </CardMorph>
  );
};
