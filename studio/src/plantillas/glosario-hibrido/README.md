# Plantilla-GlosarioHibrido

Glosario de un término con Alexander a cámara y tomas de Bambú, sobre la marca del Máster IA. Es el formato A de
`elmaster-contenido` (`masterplan/formato.md`, D-014): un término, su definición y un ejemplo.

- **Formato:** 9:16.
- **Cuándo usarla:** solo para las piezas de glosario de El Master IA. Para un glosario de otra marca, parte de
  `Plantilla-Molde` o de `Plantilla-TalkingHeadInsertos`.
- **Campos y ejemplo de props:** `catalogo/CATALOGO.md` y `catalogo/ejemplos/Plantilla-GlosarioHibrido.json`. Los
  valores por defecto son de muestra para maquetar en Studio: en producción la marca llega por props desde
  `config/marca.json` del proyecto de contenido.

```bash
node scripts/plantilla.mjs GlosarioHibrido --props studio/out/props/<pieza>.json --stills
```

La geometría del cuadro vive en `geometria.ts` y los fragmentos reutilizables en `fragmentos.ts`.
