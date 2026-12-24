# Master Motion

**Motion graphics con criterio de motion designer, dirigidos con Claude Code.**
Un estudio completo para hacer anuncios, reels, explainers, intros y piezas de producto que no se noten hechos con IA:
base de conocimiento, kit de movimiento, 21 plantillas y 80 presets que toman tu marca, linter y auditoría anti-look-IA, 3D real con Blender, base de
datos de sonidos, música generada en local y puente con After Effects.

Hecho por **Alexander Cast · El Master IA**. Licencia MIT (`LICENSE`). Créditos e inspiración en `CREDITOS.md`.

## Qué trae

| Pieza | Qué hace |
|---|---|
| `kb/` | 18 archivos de criterio de motion: curvas de After Effects pasadas a código, tiempos, tipografía cinética, transiciones, cámara y profundidad, color y textura, sonido, Blender, anti-look-IA y métodos de 16 referentes |
| `referentes/` | 16 videos analizados: proceso, técnica, resultados y qué adopta el estudio |
| `studio/` | Estudio Remotion 4 con tu marca (`src/marca/marca.json`), el kit de movimiento (`lib/motion.ts`), sincronía con voz y sonido (`lib/cues.ts`) y los presets |
| `skills/master-motion` | El director: la historia antes que el código. Brief, guion narrativo, voz primero, storyboard dibujado, animática, animación, crítico del render y entrega, con puertas de aprobación y notas de revisión en números |
| `agents/analista-referencias` | Mide un video de referencia: ritmo, paleta, tipografía, cámara, transiciones, sonido, qué tomar y qué no |
| `agents/critico-motion` | Critica el render propio ya medido: rúbrica de 5 criterios, los 5 peores momentos con tiempo y causa, y veredicto pasa/no pasa |
| `skills/blender-*`, `kinetic-type`, `video-*`, `tutorial-*`, `app-*` | 3D con Blender, tipografía cinética con HyperFrames, voz y subtítulos, montaje, capturas de apps |
| `scripts/` | `marca` (pone tu marca), `verify` (checklist de cierre), `lint-motion`, `motion-audit`, `storyboard` (hoja de bocetos), `stills`, `master.sh`, `sfx-db`, `voz/` (voz temporal y transcripción por palabras), `assets/` (imágenes con IA), `referentes/`, `critica/` (mide el render con flujo óptico) |
| `studio/public/sfx-db` | Base de datos de SFX con índice consultable: banco de earshot (en código, MIT) y efectos CC0 |

## Presets (`studio/src/components/presets`)

<!-- catalogo:presets -->
| Grupo | Presets |
|---|---|
| Tipografía | MaskTitle · CharCascade · WordRotator · MarkerHighlight · ScrambleResolve · StretchRepeater · VariableAxisType · TextOnPath · TextWarp · TextTunnel · MarqueeRows · BlurStack · TypeSandwich · TextoDetras |
| Datos | LineDraw · CountUp · MapTrace · BarRace · UnitGrid |
| Retención y captions | LowerThird · KaraokeCaption · WordWindowCaption · PunchIn · SpeedLines · ImpactFrame · ChipCaption · Pill · SerifAccentCaption |
| Forma, cámara y 3D | CameraRig · Parallax · DepthCards · LogoSting · BlenderLayer · ShapeMorph · GooeyMerge · IsoScene · CutoutObject · StickerTroquel · MemeTroquel |
| Transiciones | SplitReveal · Whip · ZoomThrough · MaskWipe · NoiseBlocks · ClockWipe · LightLeak |
| Texturas y estilos | GlitchHit · LottieLayer · Look · BoilLine · RisoLayer · BayerDither · PaperTear · SliceDisplace · GradientFlow |
| Renders de servidor | DeviceOrbit · ClayRebote · Datamosh |
| Interfaz y producto | Cursor · ScreenFrame · BentoGrid · CardMorph · CardCarousel · BeforeAfter · SplitStack · VideoToPhone · ChatMock |
| Anotación | Trazo · Circulo · Recuadro · Flecha · Subrayado · Tachado · Callout · Nodo · AnilloPunteado · Llave · DatoCallout · PasoTracker · Lupa |
<!-- /catalogo:presets -->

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
- Opcional: GPU NVIDIA para renders largos, Blender, Whisper y música. Las plantillas se renderizan sin ella. Si la GPU está
  en otra máquina, define `MASTER_MOTION_HOST=usuario@servidor` y los scripts le mandan lo pesado por ssh.
- Opcional: Blender 5.x, After Effects 2024–2026 con el MCP `@kumoproductions/mcp-aftereffects`, y ACE-Step 1.5 para música.
- **Remotion** tiene su propia licencia: es gratis para personas y empresas de hasta 3 personas; las empresas más grandes necesitan una licencia de empresa.

## Empezar

```bash
git clone --depth 1 https://github.com/El-Master-IA/master-motion.git ~/estudio-motion
cd ~/estudio-motion
bash scripts/instalar.sh
```

El instalador revisa Node, ffmpeg y Python, instala las dependencias y te da los dos comandos del plugin. En Windows,
córrelo en Git Bash. Para ver las plantillas moviéndose: `cd studio && npx remotion studio`.

## Pon tu marca

Todo sale de un archivo, `studio/src/marca/marca.json`. En Claude Code escribe `/mm-marca`: te pregunta de a una cosa, prueba
que los colores se lean y te muestra cómo queda. Sin Claude:

```bash
node scripts/marca.mjs --nombre "Café Sur" --handle @cafesur --web cafesur.com \
  --acento "#E4572E" --fondo "#14110F" --texto "#FBF7F2" --titulo "Sora" --cuerpo "Work Sans" --logo mi-logo.png
```

¿Ya llenaste tu marca en Master Video Editor? Reúsala: `node scripts/marca.mjs --desde <editor>/perfil/brief.json`.
Las fuentes disponibles salen con `node scripts/marca.mjs --fuentes`.

## Tu primer video

En Claude Code: `/mm-plantilla un tutorial vertical de 3 pasos de mi app`, o `/master-motion un anuncio vertical de 20 s
para ...` si quieres una pieza a medida.

## Usarlo desde cualquier sesión

El repo es también un plugin de Claude Code. Instalado, sus comandos funcionan en cualquier carpeta y el trabajo
sigue corriendo aquí, en el estudio.

```bash
bash scripts/instalar.sh
```

El script revisa Node, ffmpeg y Python, instala las dependencias de `studio/` y muestra los dos pasos que quedan:
la variable `MASTER_MOTION_HOME` (dónde está el estudio) y el alta del plugin, que se hace desde el repo de GitHub.
En una terminal:

```bash
claude plugin marketplace add El-Master-IA/master-motion
claude plugin install master-motion@master-motion
```

Dentro de una sesión de Claude Code en terminal son los mismos dos comandos escritos como `/plugin ...`. No sirven
en PowerShell ni en bash a secas: ahí van con `claude` delante.

- **No uses la carpeta del repo como origen.** Claude Code copia la carpeta entera, con `node_modules` y las copias
  de trabajo de `.claude/worktrees/`, y en Windows falla con `EPERM ... symlink`. Desde GitHub solo llega lo que
  está en git.
- **El plugin se actualiza desde `main` en GitHub**, no desde tu carpeta. Si mantienes tu propia copia (fork), después de cambiar un comando, una skill o
  un agente:
  1. Sube el número de `version` en `.claude-plugin/plugin.json` y en `.claude-plugin/marketplace.json` (los dos
     iguales). Sin eso la actualización responde "ya está al día" y no trae nada: Claude Code no vuelve a copiar
     una versión que ya tiene.
  2. `git push` a `main`.
  3. En cada máquina: `claude plugin marketplace update master-motion` y
     `claude plugin update master-motion@master-motion`.
  4. Reinicia las sesiones abiertas.

  Los cambios a plantillas, presets, scripts o al catálogo no necesitan nada de esto: viven en el estudio, no en el
  plugin.

| Comando | Para qué |
|---|---|
| `/mm-marca` | Poner tu nombre, logo, colores y fuentes en todas las plantillas |
| `/mm-catalogo [filtro]` | Ver las plantillas y presets que hay y cómo invocar cada una |
| `/mm-plantilla [id] [qué quieres]` | Hacer un video con una plantilla y tu contenido: valida las props, saca fotogramas de control y renderiza |
| `/master-motion [idea]` | Dirigir una pieza a medida, con guion, storyboard y crítico |
| `/mm-render <Pieza>-<formato> [--props archivo.json]` | Render y master de una pieza aprobada |
| `/replicar <url>` | Convertir una referencia en una plantilla nueva |

## Catálogo

`catalogo/` se genera del código con `node scripts/catalogo.mjs` y no se edita a mano:

- `catalogo/index.html`: página con buscador y el ejemplo en video de cada plantilla y preset (se reproduce al pasar el cursor; clic para verlo grande).
- `catalogo/CATALOGO.md` y `catalogo/plantillas.json`: cada plantilla con para qué sirve, formatos, campos y su comando.
- `catalogo/ejemplos/<id>.json`: props de ejemplo listas para copiar y cambiar.
- `catalogo/presets.json`: los presets por grupo.

Las descripciones viven junto al código: `resumen` y `cuando` en el `definir({...})` de cada plantilla, `.describe()`
en los campos de su esquema, y `grupo` y `resumen` en `studio/src/compositions/presets.manifest.json`.
`node scripts/verify.mjs` falla si el catálogo quedó viejo. Las miniaturas se renderizan con
`node scripts/catalogo.mjs --miniaturas --videos` (acepta una lista de ids para rehacer solo algunos).

Usar una plantilla sin Claude:

```bash
node scripts/plantilla.mjs TutorialPasos --props mis-props.json --stills   # valida y saca fotogramas
node scripts/plantilla.mjs TutorialPasos --props mis-props.json --render   # renderiza studio/out/mis-props.mp4
```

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
scripts/voz/temporal.sh guion.txt --pieza <pieza>      # voz temporal para la animática
scripts/voz/transcribir.sh voz.wav --pieza <pieza>     # palabras con tiempos para cue()
node scripts/voz/probar-cue.mjs studio/src/data/<pieza>.voz.json palabra    # cue() encuentra la palabra
scripts/critica/medir-pieza.sh studio/out/pieza.mp4 --genre explainer   # mide el render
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
commands/      /mm-marca, /mm-plantilla, /mm-catalogo, /master-motion, /mm-render y /replicar
scripts/       verificación, auditoría, storyboard, stills, master, sfx-db, voz, assets, referentes, critica
blender/       guía del pipeline 3D
examples/      storyboards de ejemplo para notas
```
