import type { Formato } from "../lib/formatos";
import { AGENTE_IA_DURACION, AgenteIA } from "./AgenteIA";
import { EstiloCierre, EstiloEstudio, EstiloTrabajo, ESTILO_DURACION } from "./Estilo";
import { Catalogo, CATALOGO_DURACION } from "./Catalogo";
import { MasterMotion, MASTER_MOTION_DURACION } from "./MasterMotion";
import { demosNoticiero, NOTICIERO_DURACION, NoticieroYouTube } from "./noticiero";
import { presetCompositions } from "./Presets";
import { AuditMalo, AUDIT_MALO_DURATION } from "./tests/AuditMalo";
import { KitAnotacion, KIT_ANOTACION_DURACION } from "./tests/KitAnotacion";
import { KitExplicar, KIT_EXPLICAR_DURACION } from "./tests/KitExplicar";
import { MotorMundo, MOTOR_MUNDO_DURACION } from "./tests/MotorMundo";
import { RigSvg, RIG_SVG_DURACION } from "./tests/RigSvg";

type Pieza = { id: string; componente: React.FC; duracion: number; formatos: readonly Formato[] };

/**
 * Piezas del estudio. Para una pieza nueva: crea `compositions/<Pieza>.tsx`, agrégala aquí con sus
 * formatos y sigue la skill master-motion (brief → storyboard → build → control → render).
 */
export const composiciones: Pieza[] = [
  // Styleframes de la v2 (storyboards/MasterMotion-estilo.md).
  { id: "Estilo-Trabajo", componente: EstiloTrabajo, duracion: ESTILO_DURACION, formatos: ["vertical", "horizontal"] },
  { id: "Estilo-Estudio", componente: EstiloEstudio, duracion: ESTILO_DURACION, formatos: ["vertical", "horizontal"] },
  { id: "Estilo-Cierre", componente: EstiloCierre, duracion: ESTILO_DURACION, formatos: ["vertical", "horizontal"] },
  // Demo v0.1.0 (storyboards/MasterMotion.md).
  { id: "MasterMotion", componente: MasterMotion, duracion: MASTER_MOTION_DURACION, formatos: ["vertical", "horizontal"] },
  // Explainer de la herramienta con todos los presets (storyboards/MasterMotion-Catalogo.md).
  { id: "MasterMotion-Catalogo", componente: Catalogo, duracion: CATALOGO_DURACION, formatos: ["horizontal"] },
  // Catálogo de presets en 16:9 (se adaptan a cualquier formato con useEscala).
  ...presetCompositions.map((p) => ({ id: p.id, componente: p.component, duracion: p.durationInFrames, formatos: ["horizontal"] as const })),
  // Escena de prueba del motor de explainers (lib/timeline, rig, mundo, anclas, trayecto, blur).
  // Piloto del motor explainer (storyboards/AgenteIA.guion.md).
  { id: "AgenteIA", componente: AgenteIA, duracion: AGENTE_IA_DURACION, formatos: ["vertical"] },
  { id: "Motor-Mundo", componente: MotorMundo, duracion: MOTOR_MUNDO_DURACION, formatos: ["horizontal"] },
  // Hoja de prueba del kit de anotación en sus tres pieles (components/anotacion).
  { id: "Kit-Anotacion", componente: KitAnotacion, duracion: KIT_ANOTACION_DURACION, formatos: ["horizontal"] },
  // Segunda hoja del kit: pasos, llave, cifra anclada, lupa y anillo punteado.
  { id: "Kit-Explicar", componente: KitExplicar, duracion: KIT_EXPLICAR_DURACION, formatos: ["horizontal"] },
  // Escena de prueba del rig de SVG por capas (lib/svg-rig, lib/luz y blur adaptativo).
  { id: "Motor-SvgRig", componente: RigSvg, duracion: RIG_SVG_DURACION, formatos: ["horizontal"] },
  // Video noticioso largo de YouTube por bloques (D-035, MM-02): contrato en noticiero/esquema.ts, ejemplo de 60 s en noticiero/ejemplo-60s.json.
  { id: "NoticieroYouTube", componente: NoticieroYouTube, duracion: NOTICIERO_DURACION, formatos: ["horizontal"] },
  // Presets de NoticieroYouTube (MM-05), una demo por preset.
  ...demosNoticiero.map((d) => ({ id: `Noticiero-${d.id}`, componente: d.componente, duracion: d.duracion, formatos: ["horizontal"] as const })),
  // Pruebas de las herramientas (no son piezas): scripts/test-audit.mjs.
  { id: "Test-AuditMalo", componente: AuditMalo, duracion: AUDIT_MALO_DURATION, formatos: ["horizontal"] },
];
