import { Demo, DEMO_DURATION } from "./Demo";
import { presetCompositions } from "./Presets";
import { AuditMalo, AUDIT_MALO_DURATION } from "./tests/AuditMalo";

// Registro de composiciones. Cada entrada se publica en los formatos que indiques
// con el id "<id>-<formato>" (p. ej. "Demo-vertical").
// Para agregar un video nuevo: crea src/compositions/MiVideo.tsx y añádelo aquí.
export const compositions = [
  {
    id: "Demo",
    component: Demo,
    durationInFrames: DEMO_DURATION,
    formats: ["landscape", "vertical", "square", "portrait"],
  },
  // Catálogo de presets (solo 16:9; los presets se adaptan solos con useScale).
  ...presetCompositions.map((p) => ({ ...p, formats: ["landscape"] as const })),
  // Pruebas de las herramientas (no son piezas): scripts/test-audit.mjs.
  { id: "Test-AuditMalo", component: AuditMalo, durationInFrames: AUDIT_MALO_DURATION, formats: ["landscape"] as const },
] as const satisfies ReadonlyArray<{
  id: string;
  component: React.FC;
  durationInFrames: number;
  formats: ReadonlyArray<"landscape" | "vertical" | "square" | "portrait">;
}>;
