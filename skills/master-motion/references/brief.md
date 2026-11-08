# Brief: preguntas y defaults

Un solo mensaje, con AskUserQuestion si está disponible. Lo que no respondan se asume con el default y se dice en una línea.

| Pregunta | Default |
|---|---|
| ¿Qué tiene que entender o sentir quien lo ve? (una idea) | La del pedido, en una línea |
| Tipo de pieza | Tipografía cinética · título/ident · UI · explainer · producto (elige por el pedido) |
| Estilo base (+ un acento opcional) | Uno de `kb/13-estilos.md` que sirva al mensaje y al formato, con el porqué en una línea; nunca el mismo de la pieza anterior por inercia |
| Género (fija la densidad de eventos) | Anuncio (≤ 0,5 s sin evento) |
| Formato | 9:16 vertical; 16:9 si es para YouTube o VSL |
| Duración | 15–20 s anuncio · 30–45 s explainer · la de la voz si hay voz |
| Voz | Sin voz; si hay, la graba la persona o ElevenLabs con su voz, y los tiempos salen de Whisper |
| Música | Al final, 3 opciones: pista de la persona o ACE-Step en el servidor |
| Marca | `studio/src/marca/marca.json` (El Master) |
| Referencias | Ninguna: se dice y se usa el criterio de `kb/` |
| Texto en pantalla | Se propone en el brief y se aprueba literal |

Datos: cada cifra con su fuente en `studio/src/data/<pieza>.json`.
