import { Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { sfx } from "../../lib/cues";
import type { EntradaPlan, RolSfx } from "../../lib/sfxAuto";

/** Nivel de cada rol en `marca/sonido.json` (dB): `sfx(..., { gain })` es relativo a él y el kit de la plantilla usa niveles absolutos. */
const NIVEL_PALETA: Record<RolSfx, number> = { tick: -16, hit: -4, pop: -12, "whoosh.short": -10, snap: -12, click: -14, bell: -12 };

type Props = {
  /** Plan de sonidos de `planSfx` (lib/sfxAuto.ts): un sonido por evento visual. */
  plan: EntradaPlan[];
  /** `false` apaga el audio (por ejemplo cuando la pista se arma aparte con `scripts/sfx-db/cama.py`); la auditoría sigue anotando los cues. */
  activo?: boolean;
};

/**
 * Capa de efectos de sonido automática. Pone cada sonido del plan en su cuadro: el PICO del archivo cae en el cuadro
 * del evento (el archivo arranca `pico` segundos antes; si eso queda antes del cuadro 0, se recorta el arranque).
 * Los volúmenes ya vienen calculados bajo la voz (`planSfx`: niveles del kit, ajuste global y −3 dB si cae sobre una
 * palabra).
 *
 * Además registra cada sonido con `sfx()` de lib/cues.ts, así `motion-audit` lo lista en `sfx-cues.json` y aplica sus
 * reglas de contención igual que a un sonido puesto a mano.
 */
export const SfxLayer: React.FC<Props> = ({ plan, activo = true }) => {
  const frame = useCurrentFrame();
  plan.forEach((e) => sfx(frame, e.role, e.f, { id: e.id, gain: e.nivelDb - NIVEL_PALETA[e.role] }));
  if (!activo) return null;
  return (
    <>
      {plan.map((e, i) => {
        const recorte = Math.max(0, -e.inicioF);
        const desde = Math.max(0, e.inicioF);
        return (
          <Sequence key={`${i}-${e.f}-${e.id}`} from={desde} durationInFrames={Math.ceil(30 * 1.1)} name={`sfx ${e.tipo}`} layout="none">
            <Audio src={staticFile(e.archivo)} volume={e.volumen} trimBefore={recorte} />
          </Sequence>
        );
      })}
    </>
  );
};
