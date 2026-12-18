import { notaVertical } from "../compositions/NotaVertical";
import { antesDespues } from "./antes-despues/AntesDespues";
import type { PlantillaRegistrada } from "./base";
import { clipClase } from "./clip-clase/ClipClase";
import { clipClaseB, clipClaseC, clipClaseD } from "./clip-clase-ab/ClipClaseAB";
import { collageImpacto } from "./collage-impacto/CollageImpacto";
import { editorialRecorte } from "./editorial-recorte/EditorialRecorte";
import { explicadorObjetos } from "./explicador-objetos-3d/ExplicadorObjetos";
import { glosarioHibrido } from "./glosario-hibrido/GlosarioHibrido";
import { molde } from "./molde/Molde";
import { personajes } from "./personajes/Personajes";
import { pizarra } from "./pizarra/Pizarra";
import { pizarra3d } from "./pizarra-3d/Pizarra3D";
import { portada } from "./portada/Portada";
import { presentacionBambu } from "./presentacion-bambu/PresentacionBambu";
import { recapEvento } from "./recap-evento/RecapEvento";
import { saasUiCristal } from "./saas-ui-cristal/SaasUiCristal";
import { showcaseDispositivo } from "./showcase-dispositivo/ShowcaseDispositivo";
import { splitStack } from "./split-stack/SplitStackPlantilla";
import { talkingHeadAcento } from "./talking-head-acento/TalkingHeadAcento";
import { talkingHeadInsertos } from "./talking-head-insertos/TalkingHeadInsertos";
import { terminalEnVivo } from "./terminal/TerminalEnVivo";
import { tutorialPasos } from "./tutorial-pasos/TutorialPasos";

/**
 * Plantillas replicadas desde referencias (kb/14-plantillas.md). Para una nueva: /replicar <url>,
 * o copia `molde/` a `plantillas/<id>/`, ajústala a la receta del analista y agrégala aquí.
 * Root las publica como `<id>-<formato>` con su schema: props editables en Studio y por --props.
 */
export const plantillas: PlantillaRegistrada[] = [
  molde,
  // Lote 2026-11-08 (referentes/lote-2026-11-08.md): una plantilla por familia de técnica.
  editorialRecorte,
  collageImpacto,
  explicadorObjetos,
  saasUiCristal,
  antesDespues,
  showcaseDispositivo,
  talkingHeadInsertos,
  // Talking head con subtítulo de acento serif, texto detrás, stickers, teléfono con chat y sonido automático (2026-11-24).
  talkingHeadAcento,
  splitStack,
  tutorialPasos,
  // Master del Máster IA (elmaster-contenido T14): glosario con Alexander + Bambú.
  glosarioHibrido,
  // Video noticioso vertical (agents/audiovisual-noticias.md): su storyboard lo renderiza scripts/render-brief.mjs.
  notaVertical,
  // Clips verticales de clases en vivo (remaster-clases/remaster/p10_redes.py).
  clipClase,
  // Prueba A/B de motion de los clips de clase (storyboards/ClipsCDC-AB.md).
  clipClaseB,
  clipClaseC,
  clipClaseD,
  // Clase explicada en pizarra blanca con marcador, sincronizada a la voz (kit de anotación, kb/17).
  pizarra,
  // Pizarra en 3D: maqueta de papel que se construye y se destruye, con pantalla dividida (pizarra-3d/).
  pizarra3d,
  // Clase actuada por personajes hechos en código (Bambú y El Máster) que hacen la mímica de la voz (personajes/).
  personajes,
  // Portada fija de todo reel (still 1080×1920, visual dentro del recorte 3:4 del perfil) (portada/).
  portada,
  // Experimental: la clase como sesión de Claude Code de marca, prompts y respuestas sincronizados a la voz (terminal/).
  terminalEnVivo,
  // Recap de evento con voz en off: clips, subtítulos por palabra, rótulo y cierre de marca.
  recapEvento,
  // Presentación de Bambú para Instagram: caja héroe, planos de texto entre tomas, cuenta y cierre.
  presentacionBambu,
];
