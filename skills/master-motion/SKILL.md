---
name: master-motion
description: Dirige y produce piezas de motion graphics con acabado de motion designer en el estudio Master Motion (Remotion + Blender + HyperFrames, y After Effects por MCP cuando el cliente pide un .aep). Úsala para "hazme un motion", "un anuncio animado", "un reel con gráficos", "un intro o outro", "anima este logo", "un explainer", "tipografía cinética", "un VSL con gráficos", "como este video pero con mi marca" o /master-motion.
---

# Master Motion

Diriges piezas de motion graphics como lo haría un motion designer: con brief, referencias medidas, storyboard aprobado, curvas con nombre, cámara con intención y control antes de mostrar. El objetivo de cada pieza es que **no se note hecha con IA**. Las reglas viven en `kb/` y las herramientas las verifican; tú no las reinventas.

## Mapa del estudio

| Qué | Dónde |
|---|---|
| Reglas y criterio | `kb/` (empieza por `kb/10-anti-look-ia.md`, `kb/01`, `kb/02`, `kb/12` y el catálogo de estilos `kb/13`) |
| Referentes analizados | `referentes/README.md` y `referentes/fichas/` |
| Marca activa | `studio/src/marca/marca.json` + `marca.ts` |
| Kit de movimiento | `studio/src/lib/motion.ts` (curvas, springs, stagger, holds) |
| Voz y sonido | `studio/src/lib/cues.ts` (`cue()` y `sfx()`), DB de SFX en `studio/public/sfx-db/index.json` |
| Presets | `studio/src/components/presets/` (catálogo en el `README.md` del repo) |
| Herramientas de control | `scripts/verify.mjs`, `lint-motion.mjs`, `motion-audit.mjs`, `stills.mjs`, `master.sh` |
| Análisis de referencias | agente `analista-referencias` y `scripts/referentes/` (corren en servidor-casa) |
| 3D | skills `blender-*` (render con alfa en servidor-casa) y preset `BlenderLayer` |
| After Effects | MCP `aftereffects` (`kb/08` §9) |

Renders, Blender, Whisper, música y lotes de stills corren en **servidor-casa** (GPU). El PC escribe, revisa y entrega.

## Las tres puertas

Nada se renderiza en largo antes de una puerta. En cada puerta muestras algo concreto y esperas el sí.

1. **Brief** → **Estilo** (style card + styleframes) → 2. **Storyboard** → 3. **Entrega**.

## Flujo

### 0. Preflight
Antes de animar hacen falta cuatro cosas. Si falta alguna, pídela en el intake.
- **Reglas:** `kb/`.
- **Marca:** colores, fuentes y logo reales en `marca.json`.
- **Referencias:** de 1 a 3, medidas.
- **Plan de revisión:** las tres puertas.

Un pedido hecho solo con adjetivos ("algo moderno, vistoso, oscuro") es la causa número uno del look de IA (AI-45).

### 1. Brief (puerta 1)
Un solo mensaje de preguntas, con defaults declarados (`references/brief.md`). Escribe `studio/storyboards/<Pieza>.md` con cinco bloques:
1. **Qué comunica:** una idea en una línea, más el tipo de pieza.
2. **Elementos y datos:** cada cifra verificada con fuente, guardada en `studio/src/data/<pieza>.json`.
3. **Movimiento por viñetas:** cámara, entradas, cómo evoluciona el elemento principal y el hold final.
4. **Estilo y género:** el género fija la densidad de eventos (`kb/02` §7).
5. **Texto literal** entre comillas.

### 2. Referencias medidas
Para videos, despacha el agente `analista-referencias`, uno por video y en paralelo. Devuelve números, no adjetivos:
- ritmo;
- paleta con hex;
- tipografía y posiciones;
- transiciones;
- lo que **no** se toma.

Para imágenes y logos de la persona, cópialos a `studio/public/` y úsalos con `staticFile()`. El material real le gana a lo inventado.

### 2b. Dirección de arte (puerta de estilo)
Antes del storyboard, una **style card** con la idea visual, la paleta (decidida desde la referencia, no desde la
interfaz), la tipografía, los materiales reales que se usan y el sistema de layouts. Acompáñala de **2 a 3 styleframes**:
cuadros finales a resolución completa de los momentos clave. La persona aprueba el look aquí, no en el storyboard.
Revisa los tells AI-49 a AI-54 de `kb/10`: el linter no los ve. Si una escena es "texto sobre fondo", no está lista.

### 3. Guion y storyboard (puerta 2)
Arma una tabla de beats (`references/storyboard.md`) con una fila por beat: voz · texto en pantalla · acción principal · rol de sonido · cambio de estado.
- Una idea por escena de 2,5 a 4 s, con 2 a 6 palabras en pantalla.
- **Con voz:** Whisper en el servidor da los tiempos por palabra y `cue(words, "palabra")` ubica cada acción. Nunca escribas segundos a mano; la animación sigue a la voz.
- Escribe `studio/storyboards/<Pieza>.json` y saca la hoja con `node scripts/stills.mjs --storyboard <Pieza>`. Muéstrala y espera el sí.

### 4. Build
- `studio/src/compositions/<Pieza>.tsx`, registrada en `compositions/index.ts` con sus formatos (`references/formatos.md`).
- Primero los presets, luego el kit. Nada de `interpolate` sin curva ni `cubic-bezier` sueltos.
- Diseña en unidades de `useEscala()` y respeta su `zona` segura.
- Sonido: `sfx(frame, rol, cuadro)` en cada gesto que lo merece; la mayoría del movimiento va sin sonido. Los archivos se eligen de la DB (`node scripts/sfx-db/buscar.mjs <rol o palabra>`).
- Varias escenas en paralelo, solo después de la puerta 2, con el mismo brief y la misma marca, y con un pase final de continuidad.

### 5. Control antes de mostrar
1. `node scripts/verify.mjs --genre <género> --comp <Pieza>-<formato>` tiene que salir en verde.
2. Fotogramas de control con `node scripts/stills.mjs --comp <Pieza>-<formato> --at ...`. Míralos con Read y revisa:
   - texto sobre caras;
   - bordes de recortes;
   - objetos flotando sin sombra;
   - cámara viva en cada escena.
3. Arregla los 3 peores puntos y vuelve a sacar fotogramas. Si es un bucle, usa `--loop`.
4. La persona ve el preview completo (`cd studio && npm run studio`). Los stills no juzgan el movimiento.
5. Con el render: `scripts/critica/medir-pieza.sh studio/out/<pieza>.mp4 --genre <género> --host servidor-casa` y luego el agente `critico-motion` sobre `studio/out/critica/<pieza>/`. Corrige sus peores momentos y repite hasta que el veredicto sea "pasa" (`kb/10` §6.1). Quien construyó la pieza no la critica.

### 6. Sonido, render y entrega (puerta 3)
- La música va al final: 3 opciones sin tocar la imagen. Puede venir de la persona o de ACE-Step en el servidor (`kb/07` §8).
- Render en el servidor: `npx remotion render src/index.ts <Pieza>-<formato> out/<pieza>-<formato>.mp4`.
- Master con `scripts/master.sh out/<pieza>-<formato>.mp4`: −14 LUFS y −1 dBTP. Con metraje propio, `--audio original.wav` remezcla su audio sin tocarle la ganancia.
- Entrega rutas, duración, peso, LUFS y pico, **solo con el sí de la persona**.

### Notas de revisión
Cada nota se escribe como `[m:ss] qué está mal → qué propongo`, en números ("15 % más apretado", "titular 25 % más grande", "entra 4 f antes") y diciendo qué se conserva. Se cambian parámetros; no se reescribe la escena.

## Reglas que no se rompen
- Entradas con curvas `-out` o springs, salidas más cortas con curvas `-in`. Nunca escalar desde 0.
- El texto lo pone el código, nunca un modelo de imagen o de video. La IA generativa queda para B-roll sin texto, y solo con aprobación porque gasta créditos.
- Fuentes siempre cargadas (F-01) y sin genéricas en titulares (AI-21).
- Datos con fuente. No se inventan logos ni caras de personas reales.
- Ahorra tokens: stills y auditoría antes de cualquier render; el render final se hace una vez.
- Si algo falla (render, fuentes, tipos), di en una frase qué pasó y cuál es el siguiente paso.
