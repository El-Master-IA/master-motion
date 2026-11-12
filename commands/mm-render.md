---
description: Render y master de una pieza aprobada en servidor-casa
argument-hint: "<Pieza>-<formato>"
---

Para `$ARGUMENTS`, con la puerta 2 ya aprobada (y la animática, si es un explainer):

1. `node scripts/verify.mjs --comp $ARGUMENTS` en verde.
2. En servidor-casa: `git pull`, `cd studio && npx remotion render src/index.ts $ARGUMENTS out/$ARGUMENTS.mp4`.
3. `scripts/master.sh studio/out/$ARGUMENTS.mp4` (agrega `--audio` si hay metraje con su audio).
4. Antes de entregar, el bucle del crítico (skill `master-motion`, paso 9): `scripts/critica/medir-pieza.sh` y el
   agente `critico-motion` hasta que el veredicto sea "pasa" con el umbral del brief.
5. Poster con ffmpeg y reporte: ruta, duración, peso, LUFS y pico. Entrega solo con el sí de la persona.
