import type { Formato } from "../lib/formatos";
import { MasterMotion, MASTER_MOTION_DURACION } from "./MasterMotion";
import { presetCompositions } from "./Presets";
import { AuditMalo, AUDIT_MALO_DURATION } from "./tests/AuditMalo";

type Pieza = { id: string; componente: React.FC; duracion: number; formatos: readonly Formato[] };

/**
 * Piezas del estudio. Para una pieza nueva: crea `compositions/<Pieza>.tsx`, agrégala aquí con sus
 * formatos y sigue la skill master-motion (brief → storyboard → build → control → render).
 */
export const composiciones: Pieza[] = [
  // Demo v0.1.0 (storyboards/MasterMotion.md).
  { id: "MasterMotion", componente: MasterMotion, duracion: MASTER_MOTION_DURACION, formatos: ["vertical", "horizontal"] },
  // Catálogo de presets en 16:9 (se adaptan a cualquier formato con useEscala).
  ...presetCompositions.map((p) => ({ id: p.id, componente: p.component, duracion: p.durationInFrames, formatos: ["horizontal"] as const })),
  // Pruebas de las herramientas (no son piezas): scripts/test-audit.mjs.
  { id: "Test-AuditMalo", componente: AuditMalo, duracion: AUDIT_MALO_DURATION, formatos: ["horizontal"] },
];
