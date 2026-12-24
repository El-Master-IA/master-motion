---
description: Pone tu marca en Master Motion (nombre, cuenta, logo, colores y fuentes) y te enseña cómo queda
argument-hint: "[ruta de tu perfil/brief.json, tu web o tu logo]"
---

Configura la marca de la persona en el estudio. Lo que dio de entrada: $ARGUMENTS

**Localiza el estudio primero:** la primera carpeta que exista entre `$MASTER_MOTION_HOME`, `~/estudio-motion` y la carpeta
actual (la que tiene `scripts/marca.mjs`). Corre cada comando con `cd` a esa carpeta. Si no hay ninguna, dilo y da el
comando para clonarla.

1. Mira la marca activa con `node scripts/marca.mjs`.
2. Si la persona ya usa Master Video Editor y tiene su `perfil/brief.json`, no le preguntes lo mismo: revísalo con
   `node scripts/marca.mjs --desde <ruta>/perfil/brief.json --probar`, enséñale el resultado y pasa al paso 5.
3. Si no, pregunta **una cosa a la vez**, en este orden, y acepta «no tengo» como respuesta:
   1. nombre de la marca y cuenta (@);
   2. web;
   3. logo: la ruta de un PNG con fondo transparente o un SVG. Sin logo se usa el nombre. Si el logo es blanco o
      muy claro, pide también la versión oscura (`--logo-claro`), que usan las pizarras sobre papel. Nunca dibujes ni inventes uno;
   4. color de acento, uno solo, en hex. Si manda una imagen o su web, propón el hex que ves y confírmalo;
   5. fondo oscuro o claro (oscuro por defecto: así están diseñadas las plantillas);
   6. fuentes: muestra 3 parejas de `node scripts/marca.mjs --fuentes` que vayan con la marca y recomienda una.
4. Prueba antes de escribir: el mismo comando con `--probar`. Si el contraste no alcanza, propón el tono corregido más
   cercano y explica por qué.
5. Aplica sin `--probar`. El script copia el logo, calcula los tonos que faltan y pone el catálogo al día.
6. Enseña cómo queda, sin renderizar video:
   `node scripts/plantilla.mjs Portada --props catalogo/ejemplos/Plantilla-Portada.json --stills` y lo mismo con `ClipClase`.
   Mira cada `hoja.jpg` con Read antes de mostrarla: el nombre cabe, el logo cargó y el acento se lee.
7. Cierra con un pedido listo para copiar, por ejemplo: `/mm-plantilla un tutorial de 3 pasos de mi app`.

La marca se guarda en `studio/src/marca/marca.json`. No toques el código de las plantillas para cambiarla.
