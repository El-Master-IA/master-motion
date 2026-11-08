# Storyboard

## Tabla de beats (en `studio/storyboards/<Pieza>.md`)

| # | Tiempo | Voz | Texto en pantalla | Acción principal | Cámara | Sonido (rol) | Transición |
|---|---|---|---|---|---|---|---|

- Una idea visible por escena (2,5–4 s), 2 a 6 palabras en pantalla.
- Ritmo: contraste rápido / lento; nunca golpes cada N cuadros exactos (AI-11).
- La cámara avanza hacia lo que va a pasar (`kb/05`).
- 2 o 3 tipos de transición por pieza (`kb/04`).
- Final con hold de 1,5–2,5 s (AI-44).

## Hoja para aprobar (`studio/storyboards/<Pieza>.json`)

```json
{ "comp": "<Pieza>-vertical", "scenes": [{ "name": "Gancho", "at": 0.8 }, { "name": "Cierre", "at": 18.5 }] }
```

`node scripts/stills.mjs --storyboard <Pieza>` deja un still por escena y `hoja.jpg` en `studio/out/stills/<comp>/`.
