import { Boca, Chispas, Extremidad, Mano, Martillo, Ojo, Sudor, TINTA, TRAZO, type Esqueleto, type Pose } from "./rig";

/**
 * El Máster: caricatura amable de Alexander en ilustración plana con contorno. Hombre latino de complexión
 * gruesa, cara redonda, pelo corto oscuro peinado hacia atrás con entradas y laterales rebajados, cejas gruesas,
 * bigote oscuro y barba de candado canosa, camiseta negra, jean y audífonos grandes de diadema puestos.
 * Proporciones de mascota (cabeza grande) para que conviva con Bambú; los rasgos que lo identifican (entradas,
 * candado gris con bigote oscuro, cejas, audífonos, camiseta negra) van exagerados apenas, sin burla.
 */
export const ESQ_MASTER: Esqueleto = {
  cadera: -206,
  caderaX: 34,
  muslo: 100,
  pierna: 96,
  hombroX: 88,
  hombroY: -384,
  brazo: 92,
  antebrazo: 86,
  cuello: -414,
  cabezaY: -510,
  cabezaR: 80,
  menton: -414,
  frente: -560,
  alto: 670,
};

const PIEL = "#C98D69";
const PIEL_SOMBRA = "#B07655";
const PELO = "#1F201C";
const PELO_LADO = "#3D3E39";
const CANAS = "#B4B4AC";
const BIGOTE = "#3A3934";
const CAMISETA = "#23251F";
const JEAN = "#3B4757";
const AUDIF = "#2E312B";
const LIMA = "#A3E635";

export const Master: React.FC<{ pose: Pose; voz: number; parpadea: number; frame: number; objeto?: "ninguno" | "martillo" }> = ({
  pose: p,
  voz,
  parpadea,
  frame,
  objeto = "ninguno",
}) => {
  const E = ESQ_MASTER;
  const sy = 1 - p.aplasta;
  const sx = 1 + p.aplasta * 0.6;
  const m = p.mira * 12;
  const feliz = p.ojos < 0.35 && p.sonrisa > 0.6;
  const ojo = feliz ? 1 : p.ojos * parpadea;
  const abre = Math.max(p.bocaO, voz);
  const mano = <Mano r={24} color={PIEL} />;
  const zapato = <path d="M -30 -8 Q -28 -22 0 -22 Q 34 -20 40 2 Q 40 12 30 12 L -30 12 Q -38 6 -30 -8 Z" fill={TINTA} stroke={TINTA} strokeWidth={3} />;
  const manga = { color: CAMISETA, largo: 0.46, grosor: 62 };
  return (
    <g>
      <ellipse cx={0} cy={4} rx={100 * (1 - Math.min(0.4, p.salto / 200))} ry={15} fill={TINTA} opacity={0.12} />
      <g transform={`translate(0 ${-p.salto}) scale(${sx} ${sy})`}>
        <Extremidad x={-E.caderaX} y={E.cadera} rot1={p.caderaA} rot2={p.rodillaA} l1={E.muslo} l2={E.pierna} grosor={60} color={JEAN} pie={zapato} />
        <Extremidad
          x={E.caderaX}
          y={E.cadera}
          rot1={-p.caderaB}
          rot2={-p.rodillaB}
          l1={E.muslo}
          l2={E.pierna}
          grosor={60}
          color={JEAN}
          pie={<g transform="scale(-1 1)">{zapato}</g>}
        />
        <g transform={`rotate(${p.inclina} 0 ${E.cadera})`}>
          {/* Cadera del jean y camiseta negra holgada */}
          <path d="M -72 -232 L 72 -232 L 76 -196 Q 0 -188 -76 -196 Z" fill={JEAN} stroke={TINTA} strokeWidth={TRAZO} strokeLinejoin="round" />
          <path
            d="M -92 -370 Q -94 -404 -52 -410 L 52 -410 Q 94 -404 92 -370 L 98 -236 Q 100 -206 70 -200 L -70 -200 Q -100 -206 -98 -236 Z"
            fill={CAMISETA}
            stroke={TINTA}
            strokeWidth={TRAZO}
            strokeLinejoin="round"
          />
          {/* Pliegue de la camiseta y cuello */}
          <path d="M -40 -262 Q -10 -252 18 -262" fill="none" stroke="#3A3D35" strokeWidth={4} strokeLinecap="round" />
          <rect x={-24} y={-432} width={48} height={30} rx={10} fill={PIEL_SOMBRA} stroke={TINTA} strokeWidth={TRAZO} />
          <path d="M -34 -409 Q 0 -386 34 -409" fill="none" stroke="#3A3D35" strokeWidth={5} strokeLinecap="round" />
          {/* Cabeza */}
          <g transform={`translate(${p.cabezaX} ${p.cabezaY}) rotate(${p.cabeza} 0 ${E.cuello})`}>
            {/* Orejas (debajo de las copas de los audífonos) */}
            <ellipse cx={-76 - m * 0.3} cy={-506} rx={13} ry={22} fill={PIEL} stroke={TINTA} strokeWidth={TRAZO} />
            <ellipse cx={76 - m * 0.3} cy={-506} rx={13} ry={22} fill={PIEL} stroke={TINTA} strokeWidth={TRAZO} />
            {/* Cara: redonda con mandíbula ancha */}
            <path
              d="M -74 -540 Q -80 -462 -56 -432 Q -30 -406 0 -406 Q 30 -406 56 -432 Q 80 -462 74 -540 Q 68 -604 0 -606 Q -68 -604 -74 -540 Z"
              fill={PIEL}
              stroke={TINTA}
              strokeWidth={TRAZO}
              strokeLinejoin="round"
            />
            {/* Laterales rebajados (fade) */}
            <path d="M -75 -536 Q -78 -566 -62 -584 L -56 -560 Q -64 -548 -66 -520 Z" fill={PELO_LADO} />
            <path d="M 75 -536 Q 78 -566 62 -584 L 56 -560 Q 64 -548 66 -520 Z" fill={PELO_LADO} />
            {/* Pelo de arriba peinado hacia atrás, con entradas */}
            <path
              d="M -66 -566 Q -78 -620 -30 -640 Q 6 -652 40 -640 Q 82 -624 66 -566 Q 54 -584 40 -586 Q 24 -572 4 -578 Q -18 -574 -38 -588 Q -56 -584 -66 -566 Z"
              fill={PELO}
              stroke={TINTA}
              strokeWidth={TRAZO}
              strokeLinejoin="round"
            />
            <path d="M -22 -628 Q 6 -640 34 -626" fill="none" stroke="#45473F" strokeWidth={3.5} strokeLinecap="round" />
            <g transform={`translate(${m} 0)`}>
              {/* Cejas gruesas */}
              <path
                d={`M -50 ${-534 + p.cejas * -6} Q -32 ${-546 - p.cejas * 10} -12 ${-536 - p.cejas * 4} L -13 ${-528 - p.cejas * 4} Q -32 ${-536 - p.cejas * 10} -49 ${-526 + p.cejas * -6} Z`}
                fill={PELO}
                stroke={PELO}
                strokeWidth={3}
                strokeLinejoin="round"
              />
              <path
                d={`M 50 ${-534 + p.cejas * -6} Q 32 ${-546 - p.cejas * 10} 12 ${-536 - p.cejas * 4} L 13 ${-528 - p.cejas * 4} Q 32 ${-536 - p.cejas * 10} 49 ${-526 + p.cejas * -6} Z`}
                fill={PELO}
                stroke={PELO}
                strokeWidth={3}
                strokeLinejoin="round"
              />
              <Ojo x={-30} y={-510} r={11} apertura={ojo} mx={p.ojoX} my={p.ojoY} feliz={feliz} pupila="#24180F" />
              <Ojo x={30} y={-510} r={11} apertura={ojo} mx={p.ojoX} my={p.ojoY} feliz={feliz} pupila="#24180F" />
              {/* Nariz ancha */}
              <path d="M -4 -506 Q -2 -488 -15 -478 Q -6 -470 0 -473 Q 6 -470 15 -478 Q 2 -488 4 -506" fill={PIEL_SOMBRA} stroke={TINTA} strokeWidth={3.5} strokeLinejoin="round" strokeLinecap="round" />
              {/* Candado canoso: perilla en el mentón, unida al bigote oscuro por las comisuras */}
              <path
                d="M -36 -458 Q -42 -428 -26 -414 Q 0 -400 26 -414 Q 42 -428 36 -458 Q 30 -440 20 -436 Q 0 -432 -20 -436 Q -30 -440 -36 -458 Z"
                fill={CANAS}
                stroke={TINTA}
                strokeWidth={3.5}
                strokeLinejoin="round"
              />
              <path d="M -10 -424 Q 0 -420 10 -424" fill="none" stroke="#8E8E86" strokeWidth={3} strokeLinecap="round" />
              <Boca x={0} y={-448} ancho={30} sonrisa={p.sonrisa * 0.8} abre={abre} alto={24} />
              <path
                d="M -38 -456 Q -36 -472 -14 -470 Q 0 -474 14 -470 Q 36 -472 38 -456 Q 26 -462 14 -460 Q 0 -464 -14 -460 Q -26 -462 -38 -456 Z"
                fill={BIGOTE}
                stroke={TINTA}
                strokeWidth={3}
                strokeLinejoin="round"
              />
            </g>
            {/* Audífonos de diadema */}
            <path d="M -86 -512 Q -96 -654 0 -662 Q 96 -654 86 -512" fill="none" stroke={TINTA} strokeWidth={22} strokeLinecap="round" />
            <path d="M -86 -512 Q -96 -654 0 -662 Q 96 -654 86 -512" fill="none" stroke={AUDIF} strokeWidth={12} strokeLinecap="round" />
            {[-1, 1].map((s) => (
              <g key={s} transform={`translate(${s * 84 - m * 0.3} -500)`}>
                <rect x={-22} y={-38} width={44} height={76} rx={20} fill={AUDIF} stroke={TINTA} strokeWidth={TRAZO} />
                <rect x={s > 0 ? 8 : -18} y={-28} width={10} height={56} rx={5} fill={LIMA} stroke={TINTA} strokeWidth={2.5} />
              </g>
            ))}
            <Sudor x={E.cabezaR + 18} y={-560} sudor={p.sudor} frame={frame} />
          </g>
          {/* Brazos: manga de la camiseta y antebrazo de piel */}
          <Extremidad x={-E.hombroX} y={E.hombroY} rot1={p.hombroA} rot2={p.codoA} l1={E.brazo} l2={E.antebrazo} grosor={46} color={PIEL} manga={manga} punta={<>{objeto === "martillo" && p.manoObjeto < 0 ? <Martillo golpe={p.golpe} escala={0.85} espejo /> : null}{mano}</>} />
          <Extremidad
            x={E.hombroX}
            y={E.hombroY}
            rot1={-p.hombroB}
            rot2={-p.codoB}
            l1={E.brazo}
            l2={E.antebrazo}
            grosor={46}
            color={PIEL}
            manga={manga}
            punta={
              <>
                {objeto === "martillo" && p.manoObjeto >= 0 ? <Martillo golpe={p.golpe} escala={0.85} /> : null}
                {mano}
              </>
            }
          />
          <Chispas x={0} y={E.cabezaY} brillo={p.brillo} frame={frame} radio={170} />
        </g>
      </g>
    </g>
  );
};
