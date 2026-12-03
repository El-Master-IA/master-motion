# VslClaudeDesdeCero · brief (puerta 1)

Re-edición del VSL de la landing «Claude desde cero» (www.elmasteria.com/claude-desde-cero). Versión actual:
`D:\Usuario\Desktop\Claude desde cero - VSL\2026-11-24_VSL_claude-desde-cero_16x9.mp4` (61,6 s, subtítulos y tarjetas
quemados con ffmpeg). Pedido de Alexander: «le faltó poner en práctica el Master Motion y SFX y musicalizar para que sea
más dopamínico» y «un poco más rápido».

## 1. Qué comunica

Si a las 11:47 de la noche sigues contestando a tus clientes, en una clase gratis aprendes Claude desde cero y creas el
agente que contesta por ti. **Tipo: VSL con locución, así que va por el camino completo.** El guion y la voz ya están
aprobados (v2 humanizada, voz «Andre»), así que la puerta 1b no se repite: lo que cambia es el ritmo, el motion, el
sonido y la música.

## 2. Elementos y datos

- **Material real que se conserva:** los 13 clips generados (Camila, Sofía, Alexander, Bambú), la locución de Andre y
  las fichas de personajes. No se genera escena nueva ni hay costo de créditos.
- **Datos (sin inventar nada):** viernes 27 de noviembre, 7:00 p. m., hora Colombia; en vivo; no queda grabada; gratis;
  regalos: skills, glosario y guía del primer agente. Van a `studio/src/data/vsl-claude-desde-cero.json`.
- **Sin cifras inventadas:** ni «responde en 3 s» ni contadores de inscritos.
- **Ritmo:** voz a ×1,08 sin cambiar el tono (61,6 s → unos 57 s). Los cortes se recalculan con Whisper y `cue()`, y
  los planos se recortan un poco más apretados.

## 3. Movimiento por viñetas

| Beat | Voz (clave de `cue`) | Motion | Sonido |
|---|---|---|---|
| 1 · Gancho | «11:47» | Reloj en JetBrains Mono que salta 11:46 → 11:47; burbujas «¿precio?», «¿talla M?», «¿envíos?» que se apilan con rebote; el cuadro vibra 2 f en cada una | tic de reloj, pings de notificación, pulso grave |
| 2 · Hija | «ya voy» | Burbuja de Sofía que entra, burbuja «Ya voy» que tapa la anterior; leve empuje de cámara | swish suave, la música baja |
| 3 · Cliente perdido | «se fue» | Contador 7:02 a. m. → 10:30 a. m. que corre rápido con glitch; burbuja «Ya compré en otro lado» que cae | tecleo rápido, glitch, downlifter |
| 4 · Domingo | «domingo» | Sello «Domingo» que golpea; celdas de Excel que cambian solas detrás | knock, tecleo continuo |
| 5 · Ruido de IA | «inteligencia artificial» | Tarjetas de «IA» que pasan en swipe y se amontonan | swipes encadenados |
| 6 · Fondo del pozo | «te maneja» | Push-in lento, la música se corta a silencio | reverse swell hacia el giro |
| 7 · **Giro** | «Claude» | Barrido de luz lima por el cuadro y la palabra «Claude» en titular; **drop** de la música | riser → sub drop + impacto |
| 8 · Agente contesta | «contesta por ti» | Chip «Respondido» con check que entra sobre el celular | pop + shimmer |
| 9 · Cliente se queda | «ya no se te va» | Burbuja «¡Listo, lo compro!» con rebote | notify alegre |
| 10 · Con ella | «con ella» | Cámara quieta, nada encima (respira) | música cálida |
| 11 · Qué aprendes | «Claude desde cero», «agente», «skills» | Tres tarjetas en abanico, una por palabra, y luego «Regalos gratis» | whoosh + pop por tarjeta |
| 12 · CTA | «viernes», «no queda grabada», «aquí abajo» | Tarjeta de fecha que golpea, sello «No queda grabada», flecha que late hacia abajo y logo al final | impacto, stamp, logo sting |

- **Subtítulos:** dinámicos de marca, palabra por palabra, con la palabra clave en lima, en el tercio inferior y nunca
  sobre caras. Desaparecen en el CTA.
- **Hold final:** 1,2 s sobre la tarjeta de fecha + logo.

## 4. Estilo y género

- **Género:** VSL / anuncio de respuesta directa, con densidad alta de eventos (un estímulo cada 1,5–2,5 s) y
  silencios puntuales en los beats 6 y 10.
- **Marca:** `studio/src/marca/marca.json` (lima `#A3E635` sobre `#050705`, Space Grotesk / Inter / JetBrains Mono).
- **Piel de anotación:** `marcador`.
- **Música:** nueva con ACE-Step en el servidor, con 3 opciones. Pulso tenso de piano y sintetizador hasta el giro,
  drop cálido y con energía a unos 120 BPM, y subida final hacia el CTA. Se elige en la animática.
- **Referencia:** la versión actual (medida como punto de partida) y el estilo de los animados de IA Master Tech. Si
  tienes un VSL de otro creador que te guste, pásalo y lo mido.
- **Umbral del crítico:** promedio ≥ 4,0 y ningún criterio por debajo de 3.

## 5. Texto literal

«11:47 p. m.» · «¿precio?» · «¿tienen talla M?» · «¿hacen envíos?» · «Mamá, ¿me ayudas con la tarea?» · «Ya voy» ·
«7:02 a. m.» · «10:30 a. m.» · «Ya compré en otro lado, gracias» · «Domingo» · «Claude» · «Respondido» · «¡Listo, lo
compro!» · «Claude desde cero» · «Tu primer agente» · «Tus skills» · «Regalos gratis» · «Viernes 27 · 7:00 p. m.
(hora Colombia)» · «En vivo» · «No queda grabada» · «Reserva tu cupo gratis aquí abajo»

## Puertas que siguen

Estilo (style card + 2–3 styleframes) → storyboard (hoja con un cuadro por beat) → animática con la voz a ×1,08 y las 3
músicas → animación, SFX y render en servidor-casa → crítico → entrega, subida a Mux y cambio del ID en la landing.
