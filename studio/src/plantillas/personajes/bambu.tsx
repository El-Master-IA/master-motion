import { Boca, Chispas, Extremidad, Mano, Martillo, Ojo, Sudor, TINTA, TRAZO, type Esqueleto, type Pose } from "./rig";

/**
 * Bambú, el panda de El Máster, en ilustración plana con contorno: cabeza grande y redonda, orejas y antifaces
 * negros, lentes redondos dorados, nariz chica, sudadera gris oscuro con capucha, cordones, bolsillo canguro y la
 * cerradura dorada al pecho, panza blanca que asoma bajo la sudadera y patas negras cortas. Mismo panda que el de
 * referencia en 3D (la-boveda-del-master/mascota/panda3d), redibujado de frente en código.
 * Con `casco`, lleva el casco de obra en lima de la marca.
 */
export const ESQ_BAMBU: Esqueleto = {
  cadera: -112,
  caderaX: 44,
  muslo: 46,
  pierna: 44,
  hombroX: 96,
  hombroY: -300,
  brazo: 64,
  antebrazo: 58,
  cuello: -332,
  cabezaY: -446,
  cabezaR: 118,
  menton: -350,
  frente: -500,
  alto: 600,
};

const BLANCO = "#FAF8F1";
const PELO = "#24261F"; // pelaje negro (gris muy oscuro, como el 3D)
const SUDADERA = "#3C4038";
const SUDADERA_OSC = "#30332D";
const ORO = "#E8B931";
const LIMA = "#A3E635";

export type ObjetoMano = "ninguno" | "martillo";

export const Bambu: React.FC<{ pose: Pose; voz: number; parpadea: number; frame: number; casco?: boolean; objeto?: ObjetoMano }> = ({
  pose: p,
  voz,
  parpadea,
  frame,
  casco = false,
  objeto = "ninguno",
}) => {
  const E = ESQ_BAMBU;
  const sy = 1 - p.aplasta;
  const sx = 1 + p.aplasta * 0.6;
  const m = p.mira * 16; // giro de la cara
  const feliz = p.ojos < 0.35 && p.sonrisa > 0.6;
  const ojo = feliz ? 1 : p.ojos * parpadea;
  const abre = Math.max(p.bocaO, voz);
  const garra = <Mano r={29} color={PELO} />;
  const pie = <ellipse cx={0} cy={4} rx={40} ry={24} fill={PELO} stroke={TINTA} strokeWidth={TRAZO} />;
  return (
    <g>
      {/* Sombra de contacto: se achica cuando salta. */}
      <ellipse cx={0} cy={4} rx={118 * (1 - Math.min(0.4, p.salto / 200))} ry={16} fill={TINTA} opacity={0.12} />
      <g transform={`translate(0 ${-p.salto}) scale(${sx} ${sy})`}>
        {/* Piernas */}
        <Extremidad x={-E.caderaX} y={E.cadera} rot1={p.caderaA} rot2={p.rodillaA} l1={E.muslo} l2={E.pierna} grosor={66} color={PELO} pie={pie} />
        <Extremidad x={E.caderaX} y={E.cadera} rot1={-p.caderaB} rot2={-p.rodillaB} l1={E.muslo} l2={E.pierna} grosor={66} color={PELO} pie={pie} />
        <g transform={`rotate(${p.inclina} 0 ${E.cadera})`}>
          {/* Panza blanca y sudadera */}
          <ellipse cx={0} cy={-200} rx={116} ry={114} fill={BLANCO} stroke={TINTA} strokeWidth={TRAZO} />
          <path
            d="M -112 -246 Q -116 -322 -62 -332 L 62 -332 Q 116 -322 112 -246 L 106 -182 Q 0 -164 -106 -182 Z"
            fill={SUDADERA}
            stroke={TINTA}
            strokeWidth={TRAZO}
            strokeLinejoin="round"
          />
          <path d="M -104 -196 Q 0 -178 104 -196" fill="none" stroke={TINTA} strokeWidth={3.5} opacity={0.55} />
          {/* Bolsillo canguro */}
          <path d="M -58 -238 L 58 -238 L 72 -198 Q 0 -188 -72 -198 Z" fill={SUDADERA_OSC} stroke={TINTA} strokeWidth={3.5} strokeLinejoin="round" />
          {/* Capucha detrás del cuello y cordones */}
          <path d="M -70 -330 Q -64 -356 0 -358 Q 64 -356 70 -330 Q 0 -318 -70 -330 Z" fill={SUDADERA_OSC} stroke={TINTA} strokeWidth={TRAZO} />
          <path d="M -20 -326 Q -24 -300 -26 -278" fill="none" stroke={TINTA} strokeWidth={4} strokeLinecap="round" />
          <path d="M 20 -326 Q 24 -300 26 -278" fill="none" stroke={TINTA} strokeWidth={4} strokeLinecap="round" />
          <circle cx={-26} cy={-276} r={4.5} fill={BLANCO} stroke={TINTA} strokeWidth={2.5} />
          <circle cx={26} cy={-276} r={4.5} fill={BLANCO} stroke={TINTA} strokeWidth={2.5} />
          {/* Cerradura dorada */}
          <g transform="translate(0 -286)">
            <path d="M -15 -14 A 15 15 0 0 1 15 -14 L 15 18 L -15 18 Z" fill={ORO} stroke={TINTA} strokeWidth={3.5} strokeLinejoin="round" />
            <circle cx={0} cy={-10} r={5} fill={TINTA} />
            <path d="M -3 -8 L 3 -8 L 5 10 L -5 10 Z" fill={TINTA} />
          </g>
          {/* Cabeza */}
          <g transform={`translate(${p.cabezaX} ${p.cabezaY}) rotate(${p.cabeza} 0 ${E.cuello})`}>
            <circle cx={-86 - m * 0.3} cy={-530} r={36} fill={PELO} stroke={TINTA} strokeWidth={TRAZO} />
            <circle cx={86 - m * 0.3} cy={-530} r={36} fill={PELO} stroke={TINTA} strokeWidth={TRAZO} />
            <ellipse cx={0} cy={E.cabezaY} rx={E.cabezaR} ry={104} fill={BLANCO} stroke={TINTA} strokeWidth={TRAZO} />
            {/* Mechón */}
            {!casco ? (
              <path d="M -14 -548 Q -6 -572 4 -552 Q 10 -570 18 -549" fill={BLANCO} stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />
            ) : null}
            <g transform={`translate(${m} 0)`}>
              {/* Antifaces: gotas inclinadas hacia afuera y abajo */}
              <ellipse cx={-48} cy={-444} rx={28} ry={36} transform="rotate(30 -48 -444)" fill={PELO} />
              <ellipse cx={48} cy={-444} rx={28} ry={36} transform="rotate(-30 48 -444)" fill={PELO} />
              <Ojo x={-45} y={-450} r={17} apertura={ojo} mx={p.ojoX} my={p.ojoY} feliz={feliz} />
              <Ojo x={45} y={-450} r={17} apertura={ojo} mx={p.ojoX} my={p.ojoY} feliz={feliz} />
              {/* Lentes redondos dorados */}
              <g fill="none" stroke={TINTA} strokeWidth={11}>
                <circle cx={-47} cy={-448} r={36} />
                <circle cx={47} cy={-448} r={36} />
                <path d="M -12 -452 Q 0 -462 12 -452" />
              </g>
              <g fill="none" stroke={ORO} strokeWidth={6}>
                <circle cx={-47} cy={-448} r={36} fill="#FFFFFF" fillOpacity={0.08} />
                <circle cx={47} cy={-448} r={36} fill="#FFFFFF" fillOpacity={0.08} />
                <path d="M -12 -452 Q 0 -462 12 -452" />
                <path d={`M -83 -452 L ${-112 + m * 0.2} -458`} />
                <path d={`M 83 -452 L ${112 + m * 0.2} -458`} />
              </g>
              {/* Cejas: trazo corto sobre el lente */}
              <path d={`M -64 ${-496 - p.cejas * 10} Q -46 ${-504 - p.cejas * 12} -28 ${-494 - p.cejas * 6}`} fill="none" stroke={TINTA} strokeWidth={5} strokeLinecap="round" opacity={0.85} />
              <path d={`M 28 ${-494 - p.cejas * 6} Q 46 ${-504 - p.cejas * 12} 64 ${-496 - p.cejas * 10}`} fill="none" stroke={TINTA} strokeWidth={5} strokeLinecap="round" opacity={0.85} />
              {/* Hocico, nariz y boca */}
              <ellipse cx={0} cy={-392} rx={40} ry={26} fill="#F1EDE2" />
              <path d="M -17 -412 Q 0 -418 17 -412 Q 14 -398 0 -394 Q -14 -398 -17 -412 Z" fill={TINTA} />
              <line x1={0} y1={-394} x2={0} y2={-384} stroke={TINTA} strokeWidth={4} />
              <Boca x={0} y={-380} ancho={44} sonrisa={p.sonrisa} abre={abre} alto={34} />
            </g>
            {casco ? <Casco /> : null}
            <Sudor x={E.cabezaR - 8} y={-500} sudor={p.sudor} frame={frame} />
          </g>
          {/* Brazos encima del cuerpo */}
          <Extremidad x={-E.hombroX} y={E.hombroY} rot1={p.hombroA} rot2={p.codoA} l1={E.brazo} l2={E.antebrazo} grosor={58} color={PELO} punta={<>{objeto === "martillo" && p.manoObjeto < 0 ? <Martillo golpe={p.golpe} espejo /> : null}{garra}</>} />
          <Extremidad
            x={E.hombroX}
            y={E.hombroY}
            rot1={-p.hombroB}
            rot2={-p.codoB}
            l1={E.brazo}
            l2={E.antebrazo}
            grosor={58}
            color={PELO}
            punta={
              <>
                {objeto === "martillo" && p.manoObjeto >= 0 ? <Martillo golpe={p.golpe} /> : null}
                {garra}
              </>
            }
          />
          <Chispas x={0} y={E.cabezaY} brillo={p.brillo} frame={frame} radio={190} />
        </g>
      </g>
    </g>
  );
};

/** Casco de obra en lima, con su ala y la cresta del medio. */
const Casco: React.FC = () => (
  <g>
    <path d="M -96 -508 Q -98 -592 0 -598 Q 98 -592 96 -508 Z" fill={LIMA} stroke={TINTA} strokeWidth={TRAZO} strokeLinejoin="round" />
    <path d="M -14 -596 L -14 -520 M 14 -596 L 14 -520" stroke={TINTA} strokeWidth={3.5} opacity={0.6} />
    <path d="M -128 -506 Q 0 -526 128 -506 Q 130 -494 120 -492 Q 0 -508 -120 -492 Q -130 -494 -128 -506 Z" fill={LIMA} stroke={TINTA} strokeWidth={TRAZO} strokeLinejoin="round" />
  </g>
);
