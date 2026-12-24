# Marca

La marca activa está en `studio/src/marca/marca.json` (colores, fuentes, radios) y `marca.ts` y `fuentes.ts` (carga de fuentes).
De fábrica trae una marca neutra de ejemplo («Tu Marca»): fondo `#0E0F13`, texto `#F6F5F1`, acento `#FFB020`, títulos en
Space Grotesk, texto en Inter. Se cambia con `/mm-marca` o con `node scripts/marca.mjs`, que revisa contraste y fuentes,
calcula los tonos que faltan y acepta el `perfil/brief.json` de Master Video Editor (`--desde`). Si sigue diciendo
«Tu Marca», pregunta por la marca antes de construir.

Para otra marca:
1. Colores reales (de su web, manual o logo), en hex. Un solo acento.
2. Fuentes con licencia; si no están en `node scripts/marca.mjs --fuentes`, se agregan a `studio/src/marca/fuentes.ts`. Si la pieza
   también se arma en After Effects, instalarlas en Windows.
3. Logo real en `studio/public/` (SVG si existe). Nunca se dibuja ni se inventa el logo de una marca real.
4. `node scripts/lint-motion.mjs`: F-01 avisa si una fuente quedó sin cargar.
