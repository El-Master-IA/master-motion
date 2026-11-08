# Marca

La marca activa está en `studio/src/marca/marca.json` (colores, fuentes, radios) y `marca.ts` (carga de fuentes).
Por defecto es la de El Master IA / La Bóveda del Master: fondo `#050705`, texto `#F7FEE7`, acento lima `#A3E635`,
títulos en Space Grotesk, texto en Inter.

Para un cliente:
1. Colores reales (de su web, manual o logo), en hex. Un solo acento.
2. Fuentes con licencia; si están en Google Fonts, cargarlas en `marca.ts` con `@remotion/google-fonts`. Si la pieza
   también se arma en After Effects, instalarlas en Windows.
3. Logo real en `studio/public/` (SVG si existe). Nunca se dibuja ni se inventa el logo de una marca real.
4. `node scripts/lint-motion.mjs`: F-01 avisa si una fuente quedó sin cargar.
