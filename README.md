# Master Motion

**Motion graphics con criterio de motion designer, dirigidos con Claude Code.**
Un estudio completo para hacer anuncios, reels, explainers, intros y piezas de producto que no se noten hechos con IA:
base de conocimiento, kit de movimiento, 20 presets, linter y auditoría anti-look-IA, 3D real con Blender, base de
datos de sonidos, música generada en local y puente con After Effects.

Hecho por **Alexander Cast · El Master IA**. Licencia MIT (`LICENSE`). Créditos e inspiración en `CREDITOS.md`.

## Qué trae

| Pieza | Qué hace |
|---|---|
| `kb/` | 14 archivos de criterio de motion: curvas de After Effects pasadas a código, tiempos, tipografía cinética, transiciones, cámara y profundidad, color y textura, sonido, Blender, anti-look-IA y métodos de 16 referentes |
| `referentes/` | 16 videos analizados: proceso, técnica, resultados y qué adopta el estudio |
| `studio/` | Estudio Remotion 4 con la marca, el kit de movimiento (`lib/motion.ts`), sincronía con voz y sonido (`lib/cues.ts`) y los presets |
| `skills/master-motion` | El director: la historia antes que el código. Brief, guion narrativo, voz primero, storyboard dibujado, animática, animación, crítico del render y entrega, con puertas de aprobación y notas de revisión en números |
| `agents/analista-referencias` | Mide un video de referencia: ritmo, paleta, tipografía, cámara, transiciones, sonido, qué tomar y qué no |
| `agents/critico-motion` | Critica el render propio ya medido: rúbrica de 5 criterios, los 5 peores momentos con tiempo y causa, y veredicto pasa/no pasa |
| `skills/blender-*`, `kinetic-type`, `video-*`, `tutorial-*`, `app-*` | 3D con Blender, tipografía cinética con HyperFrames, voz y subtítulos, montaje, capturas de apps |
| `scripts/` | `verify` (checklist de cierre), `lint-motion`, `motion-audit`, `storyboard` (hoja de bocetos), `stills`, `master.sh`, `sfx-db`, `voz/` (voz temporal y transcripción por palabras), `assets/` (imágenes con IA), `referentes/`, `critica/` (mide el render con flujo óptico) |
| `studio/public/sfx-db` | Base de datos de SFX con índice consultable: banco de earshot (en código, MIT) y efectos CC0 |

## Presets (`studio/src/components/presets`)

| Grupo | Presets |
|---|---|
| Tipografía | MaskTitle · CharCascade · WordRotator · MarkerHighlight · ScrambleResolve · StretchRepeater · VariableAxisType |
| Retención y captions | KaraokeCaption · WordWindowCaption · PunchIn · LowerThird · SpeedLines · ImpactFrame |
| Datos | CountUp · BarRace · UnitGrid · MapTrace · LineDraw |
| Texturas y estilos | Look · RisoLayer · BayerDither · BoilLine · PaperTear · GlitchHit · LottieLayer |
| Forma, cámara y 3D | ShapeMorph · GooeyMerge · IsoScene · DepthCards · Parallax · CameraRig · PlanoInclinado · BlenderLayer · Terminal |
| Transiciones | whip · zoomThrough · maskWipe · SplitReveal · noiseBlocks · clockWipeSpring · LightLeak |
| Renders de servidor | DeviceOrbit y clay (`blender/estilo/`), datamosh real (`scripts/datamosh.py`) |

Cada preset tiene su escena de muestra (`Preset-<Id>-horizontal`) y saca sus valores de `kb/` (los estilos de
P1–P3 salen del catálogo `kb/13-estilos.md`). `MasterMotion-Catalogo` es el video que los muestra todos y explica
la herramienta.

## Motor y kit de anotación (explainers)

| Dónde | Qué da |
|---|---|
| `studio/src/lib/` | `timeline` (keyframes con curva por tramo) · `rig` (`<Capa>` con padre, pivote y sombra) · `mundo` (`<Mundo>`, `<Plano>`, cámara 2.5D) · `anclas` · `trayecto` · `blur` (`<BlurCamara>` con muestras según la velocidad) · `luz` (una sola dirección de sombras) · `svg-rig` (SVG por capas que se dibuja y se mueve por partes) |
| `studio/src/components/anotacion` | Trazo · Circulo · Recuadro · Flecha · Subrayado · Tachado · Rotulo · Callout · Nodo · Conector · AnilloPunteado · Llave · DatoCallout · PasoTracker · Lupa, en tres pieles (`marcador`, `vector`, `tiza`) |

Cada pieza del kit tiene su demo en las tres pieles (`Preset-<Pieza>-horizontal`, por ejemplo `Preset-Lupa-horizontal`).
Las hojas completas son `Kit-Anotacion` y `Kit-Explicar`; las escenas de prueba del motor, `Motor-Mundo` y `Motor-SvgRig`.

## Requisitos

- [Claude Code](https://claude.com/claude-code), Node 22 o más nuevo, ffmpeg y Python 3.11 o más nuevo.
- Recomendado: una máquina con GPU NVIDIA para renders largos, Blender, Whisper y música (puede ser la misma computadora).
- Opcional: Blender 5.x, After Effects 2024–2026 con el MCP `@kumoproductions/mcp-aftereffects`, y ACE-Step 1.5 para música.
- **Remotion** tiene su propia licencia: es gratis para personas y empresas de hasta 3 personas; las empresas más grandes necesitan una licencia de empresa.

## Empezar

```bash
git clone https://github.com/AlexanderKast/master-motion.git
cd master-motion/studio && npm install && cd ..
node scripts/verify.mjs --fast
cd studio && npx remotion studio
```

En Claude Code, dentro de la carpeta: `/master-motion un anuncio vertical de 20 s para ...`

## Cómo se hace una pieza

La skill `master-motion` pone la historia antes que el código. Un explainer pasa por diez pasos y cada uno deja
un archivo; nada se programa hasta aprobar el storyboard y nada se anima con curvas hasta aprobar la animática.

| Paso | Qué deja |
|---|---|
| 1. Brief · puerta 1 | `studio/storyboards/<Pieza>.md` |
| 2. Guion narrativo · puerta 1b | `<Pieza>.guion.md`: problema → tensión → revelación → cierre, una metáfora visual y el objeto que persiste |
| 3. Voz primero | `studio/src/data/<pieza>.voz.json`: palabras con tiempos para `cue()` |
| 4. Estilo y assets · puerta de estilo | Style card, styleframes y `studio/public/assets/<pieza>/` |
| 5. Storyboard dibujado · puerta 2 | Un boceto por beat y `studio/out/storyboard/<Pieza>/hoja.jpg` |
| 6. Animática · puerta 2b | `<Pieza>.tsx` con poses fijas, cámara en cortes y la voz; se elige la música |
| 7. Animación | El mismo archivo, con curvas, anotaciones y cámara que viaja |
| 8. Acabado y sonido | Blur, look, SFX, cama y render |
| 9. Crítico | `medir-pieza.sh` + agente `critico-motion`, en bucle hasta pasar el umbral |
| 10. Entrega · puerta 3 | Master a −14 LUFS |

Tipografía cinética, anuncios cortos, intros y logos se saltan el guion narrativo y la animática. El detalle está
en `skills/master-motion/SKILL.md` y sus `references/` (`guion.md`, `storyboard.md`, `animatica.md`).

## Comandos

```bash
node scripts/verify.mjs                    # tipos, linter, pruebas, KB y auditoría dinámica
node scripts/verify.mjs --fast             # lo mismo sin la auditoría que renderiza
node scripts/lint-motion.mjs               # linter estático anti-look-IA (incluye F-01, fuentes cargadas)
node scripts/motion-audit.mjs --comp <Pieza>-<formato> --genre anuncio
                                           # auditoría dinámica: stagger, duraciones, ritmo, densidad y sonido
node scripts/stills.mjs                    # un still por preset
node scripts/storyboard.mjs <Pieza>        # hoja de storyboard dibujado (bocetos + texto de cada beat) para aprobar
node scripts/stills.mjs --storyboard <Pieza>   # un still por beat de la composición ya armada
node scripts/stills.mjs --comp <Pieza>-<formato> --at 0.5,2,3.5
node scripts/stills.mjs --loop <Pieza>     # el bucle cierra
node scripts/sfx-db/buscar.mjs whoosh      # buscar sonidos por rol, categoría o palabra
scripts/voz/temporal.sh guion.txt --pieza <pieza> --host servidor-casa      # voz temporal para la animática
scripts/voz/transcribir.sh voz.wav --pieza <pieza> --host servidor-casa     # palabras con tiempos para cue()
node scripts/voz/probar-cue.mjs studio/src/data/<pieza>.voz.json palabra    # cue() encuentra la palabra
scripts/critica/medir-pieza.sh studio/out/pieza.mp4 --genre explainer --host servidor-casa   # mide el render
scripts/master.sh out/pieza.mp4 [--audio original.wav]   # −14 LUFS, −1 dBTP y reporte
```

En las composiciones: `cue(words, "palabra")` sincroniza con la voz y `sfx(frame, rol, cuadro)` marca un sonido.

## Estructura

```
kb/            criterio de motion (cada archivo con sus fuentes)
referentes/    16 referentes analizados
studio/        Remotion: marca, kit, presets, composiciones, sfx-db
skills/        master-motion (director) y skills de 3D, tipografía, voz y montaje
agents/        analista-referencias, critico-motion
commands/      /master-motion y /mm-render
scripts/       verificación, auditoría, storyboard, stills, master, sfx-db, voz, assets, referentes, critica
blender/       guía del pipeline 3D
examples/      proyectos de referencia
masterplan/    plan, relevos y evidencia del proyecto
```
