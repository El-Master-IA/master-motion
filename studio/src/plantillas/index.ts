import type { PlantillaRegistrada } from "./base";
import { molde } from "./molde/Molde";

/**
 * Plantillas replicadas desde referencias (kb/14-plantillas.md). Para una nueva: /replicar <url>,
 * o copia `molde/` a `plantillas/<id>/`, ajústala a la receta del analista y agrégala aquí.
 * Root las publica como `<id>-<formato>` con su schema: props editables en Studio y por --props.
 */
export const plantillas: PlantillaRegistrada[] = [molde];
