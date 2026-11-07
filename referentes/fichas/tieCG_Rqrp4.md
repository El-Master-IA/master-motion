# Claude Ahora Crea (Animaciones) Motion Graphics… y el Resultado es BRUTAL

| Campo | Valor |
|---|---|
| Canal | David Zamora |
| URL | https://youtu.be/tieCG_Rqrp4 |
| Duración · idioma · fecha | 14.6 min · español (España) · subido 2026-10-08 (ficha: 2026-11-07) |
| Tipo | tutorial con IA |
| Stack | Claude Design (plantilla *Animation*, modelo Opus 5.5 esfuerzo Medium, visible en `t_011` y `sc_005`) · exportación HTML / video · Premiere Pro para montar sobre el talking head (`t_026`) |

## En una frase
Cómo usar la plantilla *Animation* de Claude Design como "motion designer" para tres piezas explicativas (gráfico de datos, interfaz ficticia de un SaaS, diagrama de workflow), empezando con un prompt simple e iterando 2–3 veces con cambios concretos, y luego montarlas sobre el video de cámara.

## Proceso paso a paso

**Planteamiento** — [0:00]–[3:47]
1. [1:20] Tres casos de uso para contenido propio: datos → gráfico animado; interfaz ficticia de una app con estados; workflow animado de un proceso.
2. [2:24] Herramienta: Claude Design → selector de plantillas (Blank, Pitch deck, Mobile app design, Slides, **Animation**, UI mockups, 3D object, Wireframe, HTML email, Color + type pairing… cuadros `t_006`, `t_007`, `t_017`). Hay selector de *Design System* junto al prompt.
3. [3:26] Método declarado: tratar a Claude como el diseñador de motion y darle, en este orden, **qué se quiere, qué elementos aparecen, qué movimiento, qué información es importante y el estilo visual**. Empezar simple e iterar.

**Ejemplo 1 · Gráfico de barras** — [4:08]–[6:55]
4. [4:29] Prompt v1 (parafraseado): barras que comparan 4 herramientas de IA, crecen animadas, en bucle, fondo oscuro, 16:9.
5. [4:50] Resultado v1 ya usable. El panel de Claude describe lo que hizo (cuadro `t_011`): bucle de 8 s, barras que crecen **escalonadas con el número contando en sincronía**, la escala 0–100 se dibuja al inicio y un **zoom lento continuo para que nunca haya un fotograma estático**; la duración de cada sección (apertura / crecimiento / pausa) queda editable en una línea de tiempo con secciones nombradas.
6. [5:10] Prompt v2: color oficial de cada marca en su barra con degradado sutil y el logo SVG junto a la etiqueta.
7. [5:50] Prompt v3: cabecera arriba a la izquierda con título y fuente grande, **resaltar la barra de Claude al terminar**, nota pequeña "datos ficticios" en una esquina inferior y botón de reiniciar. El mismo pedido aparece recreado como motion graphic de chat en `t_013`.
8. [6:34] Exporta en HTML (se reproduce en navegador o se incrusta en una web) o en video.

**Ejemplo 2 · Interfaz ficticia de un SaaS que genera una web** — [7:16]–[9:21]
9. [7:57] Prompt v1 (texto visible en `t_017`): mini interfaz SaaS ficticia que genera una web con IA, bucle infinito, 16:9, fondo oscuro premium; secuencia **Prompt → Procesando → Resultado**, con el ejemplo "landing page para una cafetería".
10. [8:18] v1 (`t_018`): app ficticia "Kiln" con panel izquierdo "¿Qué creamos hoy?" y vista previa vacía; Claude agregó por su cuenta un selector de color.
11. [8:38] v2: le adjunta logo e imágenes reales de la cafetería y pide usarlas. En el panel (`sc_005`) se lee el plan que Claude ejecutó, en 4 actos:
    - **Process**: un puntero hace clic en "Generar", el botón pasa a "Generando" con barrido de luz, puntos y barra de progreso; los pasos se marcan con chips y muestras de color.
    - **Build**: chips del color de acento salen volando de la barra lateral y aterrizan en cada sección; cada sección muestra un contorno con *shimmer* y luego el contenido entra con desenfoque, en orden nav → hero → carta → footer.
    - **Reveal**: la cámara se aleja y chips de vidrio flotan a distintas profundidades (parallax).
    - **Outro**: fundido a negro para que el bucle reinicie limpio.
    - El autor pide reemplazar los productos por sus fotos (Hero, Espresso, Flat white, Cold brew) **manteniendo** la escritura, el estado "Generando", el montaje de componentes y el remate de cámara.
12. [8:59] Resultado final (`sc_005`): web "Tostado" con display serif, paleta cálida, tazas, chips flotantes "Generado con IA", "4 secciones · 11 s", "Responsive", "Paleta".

**Ejemplo 3 · Workflow animado de nodos** — [9:41]–[10:42]
13. [10:01] Prompt v1: diagrama de nodos Idea → Claude → App/Código → API → Resultado, **describiendo la secuencia completa** (el autor subraya que esto es lo importante). Fragmentos visibles en `t_021`: un icono por nodo (bombilla, chispa, `</>`, enchufe/nube, check en círculo); **un solo color de acento** (violeta o lima) para el estado "encendido"; todo lo pendiente en grises sutiles; conexiones con brillo/degradado al activarse; anillo del nodo que se ilumina; los 5 nodos bien espaciados, con aire.
14. [10:21] v2: pide añadir efectos para que se vea "mucho más profesional" [10:21] (texto completo bloqueado). El panel de Claude (`sc_006`) describe el resultado: **bucle de 15.4 s**, 16:9, acento violeta sobre casi negro; IDEA se enciende sola; un **cometa con cabeza brillante y cola fina que se afina y desvanece** dibuja cada enlace; al llegar, el anillo y el icono del nodo se encienden con un pulso pequeño; en RESULTADO un barrido de luz recorre todo el camino; luego se **apaga de atrás hacia adelante hasta dejar solo IDEA, que coincide con el primer cuadro**, así el bucle no salta. Agrega *Tweaks* (acento violeta/lima, rejilla de puntos de fondo, editor de motion) y nodos pendientes con línea guía discontinua.
15. [10:42] Resultado (`t_022`, `sc_001`): título espaciado "DE LA IDEA AL RESULTADO", nodos numerados 01–05 con anillo violeta, breadcrumb inferior que avanza, nota "Workflow ilustrativo — demostración".

**Llevarlo más lejos y montaje** — [11:02]–[13:49]
16. [11:02] Idea clave: pasarle a Claude **un fragmento de la transcripción del propio video con sus timestamps** y pedir que cada animación aparezca en el momento indicado, para que el motion acompañe la narración.
17. [12:03] Exportar como video, llevar a Premiere (`t_026`) y usarlo a pantalla completa o como fondo con la cámara reducida (talking head + motion graphic). En el propio video lo hace: cámara en círculo sobre la UI (`t_006`, `t_007`) y chips amarillos superpuestos sobre la cámara (`t_016`).

## Cómo lo hace (técnica)

- **Prompts reconstruidos** (los originales están bloqueados): estructura de 5 bloques *qué / elementos / movimiento / datos clave / estilo*; v1 corto con formato (16:9, bucle, fondo oscuro); cada iteración agrega 3–4 cambios concretos y verificables (color por marca, logo, cabecera, resaltado final, disclaimer). Cuando el resultado es bueno, la iteración dice explícitamente **qué conservar**.
- **Contexto**: assets reales adjuntos (logo, fotos) en lugar de pedir que invente imágenes; ejemplo concreto dentro del prompt ("landing para una cafetería") para que la UI tenga contenido creíble.
- **Motion (lo que se ve y lo que Claude declara)**: crecimiento escalonado + contador sincronizado; escala que se dibuja antes que los datos; zoom lento continuo como cámara anti-estática; secciones de tiempo nombradas (apertura / crecimiento / pausa); revelado por contorno con shimmer y luego blur-in; cometa con cola afinada para trazar conexiones; pulso pequeño al llegar; barrido de luz como clímax; **bucle cerrado haciendo que el último cuadro coincida con el primero** (apagado en orden inverso).
- **Control de calidad**: Claude Design revisa con *stills* ("Screenshotted", "Filmstrip check" en `t_011`); corrigió solo un fundido final que no se aplicaba y rompía el bucle; y admite que la rejilla de puntos **no aparecía en sus capturas** (`sc_006`), es decir, el chequeo por stills no ve texturas de bajo contraste.
- **Montaje**: fuera de Claude (Premiere). Sin audio en las piezas: el sonido lo pone el video del autor.

## Resultados
- Tres piezas limpias y legibles en minutos, sin abrir AE. El gráfico (`t_010` contando 77/56/20/5 → `t_011` final 82/76/61/58) tiene título serif, ejes discretos y buen ritmo. El SaaS de la cafetería es el más rico: tipografía serif cálida y fotos reales lo alejan del look genérico. El workflow tiene buen diseño de estados (apagado / activo / pendiente).
- Nivel de acabado: **explainer de UI correcto**, no motion de autor. No hay costo ni tiempos reportados.
- Lo que se nota "hecho con IA": casi negro + acento violeta con glow (AI-20/AI-23) en el workflow; barras con glow neón sobre negro puro en la tarjeta de intro (`t_004`, AI-23/AI-24); composición centrada (AI-21); chips de vidrio flotando (AI-22); sin grano ni textura (AI-32); sin sonido. En la edición del propio video, las transiciones de espejo con desenfoque se repiten en cada cambio (`sc_015`, `sc_019`, `sc_021`, `sc_024`), un tell de plantilla (AI-14).

## Limitaciones y errores que muestra
- Las iteraciones dependen de pedidos vagos en el paso fino (efectos genéricos de "acabado"): funciona porque Claude decide, no porque el autor dirija curvas o tiempos.
- Datos inventados: necesita la nota "datos ficticios"; un gráfico así no sirve para datos reales sin verificar valores.
- Claude Design es una herramienta alojada: el control es por prompt y por "Tweaks"; no hay curvas con nombre, ni determinismo garantizado por cuadro, ni audio.
- La autoverificación por stills no detecta texturas sutiles ni juzga el easing (lo admite el propio panel en `sc_006`).
- Exportar y montar sigue requiriendo un editor de video ([12:03]).

## Recursos citados
- Recopilación de prompts (davidzamora.blog/recopilacion-de-prompts) — **bloqueado (login)**. El cuadro `sc_008` solo muestra el índice de una página de Notion (ChatGPT, SEO, Leads, Contenido); los prompts de este video no son visibles. El método se reconstruyó por lo que se ve en pantalla.
- Lista de espera de la comunidad "Inercia" (davidzamora.blog/lista-espera-inercia) — no aplica.
- Claude Design (plantilla *Animation*) — revisado por cuadros; ver también la ficha `EWsYzp9d1Q8.md` (Open Design como alternativa).

## Qué adopta Estudio Motion
1. **Preset nuevo `BarChart`** (escala que se dibuja primero → barras con stagger 3–4 f y `CountUp` sincronizado → hold → resaltado del ganador al final con `MarkerHighlight` o subida de luminancia, nota de fuente/ficticio obligatoria) → `studio/src/components/presets/BarChart.tsx`, reutiliza `CountUp` y `LineDraw`; tiempos de `kb/02-tiempos.md`. Color por barra desde `brand.json`, no glow neón.
2. **Preset nuevo `NodeFlow`** (diagrama de workflow): estados apagado / pendiente (línea discontinua gris) / activo (acento), cometa con cola afinada recorriendo cada enlace con `LineDraw` + `stroke-dashoffset`, pulso del anillo con `springPop` pequeño al llegar, barrido final y **apagado inverso para bucle sin salto** → `studio/src/components/presets/NodeFlow.tsx`. Acento desde la marca: si queda violeta sobre negro, debe pasar AI-20/AI-23.
3. **Plantilla de escena "UI que se genera"** en 4 actos (Process → Build → Reveal → Outro) como storyboard reutilizable → `studio/storyboards/ui-generate.md` + escena con `DepthCards` (chips a distintas Z) y `CameraRig` (pull-out final). Assets reales del cliente siempre; nada de imágenes inventadas.
4. **Chequeo de bucle**: en `scripts/stills.mjs`, si la composición se marca `loop: true`, comparar el cuadro 0 con el último (diferencia de píxeles bajo umbral) y fallar si no cierran. Viene del error que Claude Design tuvo que corregir.
5. **Regla de textura visible tras compresión** → `kb/06-color-y-textura.md` §7: rejillas de puntos, grano y patrones se validan sobre el MP4 final (H.264), no sobre el still PNG; contraste mínimo de la textura definido ahí. Viene de la rejilla que "no salía en los stills".
6. **Motion sincronizado a la transcripción**: transcripción con timestamps por palabra (ya la genera `skills/tutorial-voice-captions/scripts/captions.py`) → lista de cues `{t, idea, preset}` que alimenta el storyboard → paso explícito en `skills/motion-architect` y `kb/07-sonido-y-sync.md` §2 (los acentos caen en la palabra, ±1 f).
7. **Layouts de montaje "cámara + motion"** (cámara en círculo sobre la pieza, overlays sobre el talking head, pantalla completa y vuelta) → `skills/video-assembly` como tres layouts con nombre, con la cámara entrando y saliendo por transición de la familia de la pieza.
8. **Plantilla de brief en 5 bloques** (qué / elementos / movimiento / datos clave / estilo) + iteraciones de "cambiar 3–4 cosas y decir qué se conserva" → intake de `skills/motion-architect` (reforzar si ya existe por otras fichas).

**Descartamos:**
- **Claude Design como motor de producción**: es útil para bocetar el storyboard, pero el render final va por Remotion/HyperFrames con curvas con nombre, determinismo y audio.
- El look **violeta/neón sobre negro con chips de vidrio** tal como sale por defecto (AI-20, AI-22, AI-23).
- Las **transiciones de espejo con desenfoque repetidas** en cada corte de la edición del autor (AI-14): máximo 2–3 tipos de transición por pieza (`kb/04-transiciones.md` §2).
- Pedir efectos "más profesionales" sin especificar cuáles: en nuestro flujo la iteración nombra curva, duración o preset.
