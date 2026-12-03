import type { Formato } from "../lib/formatos";
import { AGENTE_IA_DURACION, AgenteIA } from "./AgenteIA";
import { ENTRADA_DIGITALEX_DURACION, EntradaDigitalex } from "./EntradaDigitalex";
import { ENTRADA_DIGITALEX_3D_DURACION, EntradaDigitalex3D } from "./EntradaDigitalex3D";
import { EstiloCierre, EstiloEstudio, EstiloTrabajo, ESTILO_DURACION } from "./Estilo";
import { Catalogo, CATALOGO_DURACION } from "./Catalogo";
import { MasterMotion, MASTER_MOTION_DURACION } from "./MasterMotion";
import { Mynd360Cancion, MYND360_CANCION_DURACION } from "./Mynd360Cancion";
import { Mynd360Mandibula, MYND360_MANDIBULA_DURACION } from "./Mynd360Mandibula";
import { Mynd360UltimaLuz, MYND360_ULTIMA_LUZ_DURACION } from "./Mynd360UltimaLuz";
import {
  Mynd360Brillo,
  Mynd360Cuerpo,
  Mynd360Domingo,
  Mynd360Esqueleto,
  Mynd360Letrero,
  Mynd360Musculos,
  Mynd360Nana,
  MYND360_BRILLO_DURACION,
  MYND360_CUERPO_DURACION,
  MYND360_DOMINGO_DURACION,
  MYND360_ESQUELETO_DURACION,
  MYND360_LETRERO_DURACION,
  MYND360_MUSCULOS_DURACION,
  MYND360_NANA_DURACION,
  Mynd360Agenda,
  Mynd360Turndown,
  Mynd360Dorado,
  Mynd360Viernes,
  MYND360_AGENDA_DURACION,
  MYND360_TURNDOWN_DURACION,
  MYND360_DORADO_DURACION,
  MYND360_VIERNES_DURACION,
} from "./Mynd360Pieza";
import { Mynd360Ugc, Mynd360Ugc15, MYND360_UGC_DURACION, MYND360_UGC_15_DURACION } from "./Mynd360Ugc";
import { PonenciaWebsIA, PONENCIA_WEBS_IA_DURACION } from "./PonenciaWebsIA";
import { PonenciaNegociosIA, PONENCIA_NEGOCIOS_IA_DURACION } from "./PonenciaNegociosIA";
import { presetCompositions } from "./Presets";
import { VslClaudeDesdeCero, VSL_CLAUDE_DURACION } from "./VslClaudeDesdeCero";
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
  // Apertura de «IA aplicada a los Negocios» (storyboards/PonenciaNegociosIA.md).
  { id: "PonenciaNegociosIA", componente: PonenciaNegociosIA, duracion: PONENCIA_NEGOCIOS_IA_DURACION, formatos: ["horizontal"] },
  // Apertura de la ponencia «Webs con IA» (storyboards/PonenciaWebsIA.guion.md).
  { id: "PonenciaWebsIA", componente: PonenciaWebsIA, duracion: PONENCIA_WEBS_IA_DURACION, formatos: ["horizontal"] },
  // Piloto del motor explainer (storyboards/AgenteIA.guion.md).
  { id: "AgenteIA", componente: AgenteIA, duracion: AGENTE_IA_DURACION, formatos: ["vertical"] },
  // B-roll de Feria Effix: cómo sacar la entrada a DigitaleX 2.0 (storyboards/EntradaDigitalex.guion.md).
  { id: "EntradaDigitalex", componente: EntradaDigitalex, duracion: ENTRADA_DIGITALEX_DURACION, formatos: ["vertical"] },
  // Versión 3D sin voz: iPhone de Blender con la grabación real del flujo (studio/out/entrada-digitalex-3d).
  { id: "EntradaDigitalex3D", componente: EntradaDigitalex3D, duracion: ENTRADA_DIGITALEX_3D_DURACION, formatos: ["vertical"] },
  // Proyecto Nuskin · UGC de MYND360 NT con microsituaciones (storyboards/Mynd360Ugc.guion.md).
  // VSL de la landing «Claude desde cero» de El Máster IA (storyboards/VslClaudeDesdeCero.md).
  { id: "VslClaudeDesdeCero", componente: VslClaudeDesdeCero, duracion: VSL_CLAUDE_DURACION, formatos: ["horizontal"] },
  { id: "Mynd360Ugc", componente: Mynd360Ugc, duracion: MYND360_UGC_DURACION, formatos: ["vertical"] },
  // Corte de 15 s para A/B de hook: tramos de la pieza completa cortados en bordes de palabra.
  { id: "Mynd360Ugc15", componente: Mynd360Ugc15, duracion: MYND360_UGC_15_DURACION, formatos: ["vertical"] },
  // Proyecto Nuskin · storyboard A "La especia dorada": cuento 3D cantado (Nuskin/02-guion-storyboard/A-planos-v1.md).
  { id: "Mynd360Cancion", componente: Mynd360Cancion, duracion: MYND360_CANCION_DURACION, formatos: ["vertical"] },
  // Proyecto Nuskin · video 3 "Suelta la mandíbula" (Nuskin/02-guion-storyboard/video3-mandibula-storyboard-v1.md).
  { id: "Mynd360Mandibula", componente: Mynd360Mandibula, duracion: MYND360_MANDIBULA_DURACION, formatos: ["vertical"] },
  // Proyecto Nuskin · video 4 "La última luz", primero con el stack barato (Nuskin/00-brief/stack-produccion.md).
  { id: "Mynd360UltimaLuz", componente: Mynd360UltimaLuz, duracion: MYND360_ULTIMA_LUZ_DURACION, formatos: ["vertical"] },
  // Proyecto Nuskin · videos 5, 6 y 7 con la plantilla por datos (Nuskin/02-guion-storyboard/videos-5-6-7-storyboard-v1.md).
  { id: "Mynd360Domingo", componente: Mynd360Domingo, duracion: MYND360_DOMINGO_DURACION, formatos: ["vertical"] },
  { id: "Mynd360Brillo", componente: Mynd360Brillo, duracion: MYND360_BRILLO_DURACION, formatos: ["vertical"] },
  { id: "Mynd360Cuerpo", componente: Mynd360Cuerpo, duracion: MYND360_CUERPO_DURACION, formatos: ["vertical"] },
  // Proyecto Nuskin · videos 8–11 (Nuskin/02-guion-storyboard/videos-8-11-guiones-humanizados.md).
  { id: "Mynd360Musculos", componente: Mynd360Musculos, duracion: MYND360_MUSCULOS_DURACION, formatos: ["vertical"] },
  { id: "Mynd360Esqueleto", componente: Mynd360Esqueleto, duracion: MYND360_ESQUELETO_DURACION, formatos: ["vertical"] },
  { id: "Mynd360Letrero", componente: Mynd360Letrero, duracion: MYND360_LETRERO_DURACION, formatos: ["vertical"] },
  { id: "Mynd360Nana", componente: Mynd360Nana, duracion: MYND360_NANA_DURACION, formatos: ["vertical"] },
  // Proyecto Nuskin · videos 12–15, línea aspiracional con la piel premium (Nuskin/02-guion-storyboard/videos-12-15-aspiracional-v1.md).
  { id: "Mynd360Agenda", componente: Mynd360Agenda, duracion: MYND360_AGENDA_DURACION, formatos: ["vertical"] },
  { id: "Mynd360Turndown", componente: Mynd360Turndown, duracion: MYND360_TURNDOWN_DURACION, formatos: ["vertical"] },
  { id: "Mynd360Dorado", componente: Mynd360Dorado, duracion: MYND360_DORADO_DURACION, formatos: ["vertical"] },
  { id: "Mynd360Viernes", componente: Mynd360Viernes, duracion: MYND360_VIERNES_DURACION, formatos: ["vertical"] },
  { id: "Motor-Mundo", componente: MotorMundo, duracion: MOTOR_MUNDO_DURACION, formatos: ["horizontal"] },
  // Hoja de prueba del kit de anotación en sus tres pieles (components/anotacion).
  { id: "Kit-Anotacion", componente: KitAnotacion, duracion: KIT_ANOTACION_DURACION, formatos: ["horizontal"] },
  // Segunda hoja del kit: pasos, llave, cifra anclada, lupa y anillo punteado.
  { id: "Kit-Explicar", componente: KitExplicar, duracion: KIT_EXPLICAR_DURACION, formatos: ["horizontal"] },
  // Escena de prueba del rig de SVG por capas (lib/svg-rig, lib/luz y blur adaptativo).
  { id: "Motor-SvgRig", componente: RigSvg, duracion: RIG_SVG_DURACION, formatos: ["horizontal"] },
  // Pruebas de las herramientas (no son piezas): scripts/test-audit.mjs.
  { id: "Test-AuditMalo", componente: AuditMalo, duracion: AUDIT_MALO_DURATION, formatos: ["horizontal"] },
];
