/**
 * Tecleo de la caja de chat (ChatMock / ChatInputTyping). Función pura: la usan el componente, que dibuja las letras,
 * y la lista de eventos de la plantilla, que pone un tick de teclado al empezar cada palabra, con la misma cuenta.
 */

/** Cuadros entre que termina de teclearse un mensaje y se envía (pasa a ser burbuja). */
export const ENVIO_TRAS = 5;

/** Cuadros que tarda en escribirse un mensaje de `n` letras (24–90). */
export const cuadrosTecleo = (n: number) => Math.max(24, Math.min(90, Math.round(n * 1.8)));

/** Curva del tecleo: arranca y termina despacio (p ∈ 0–1 → 0–1). */
export const progresoTecleo = (p: number) => {
  const q = Math.min(1, Math.max(0, p));
  return q * q * (3 - 2 * q);
};

/** Letras visibles de un mensaje de `n` letras, `f` cuadros después de empezar a teclear. */
export const letrasVisibles = (f: number, n: number) => Math.min(n, Math.floor(progresoTecleo(f / cuadrosTecleo(n)) * n + 1e-6));

/** Índice de la letra en que empieza cada palabra del texto. */
export const inicioPalabras = (texto: string) => [...texto.matchAll(/\S+/g)].map((m) => m.index ?? 0);

/** Primer cuadro (desde que empieza a teclear) en que ya se ve la letra `i` de un mensaje de `n` letras. */
export const cuadroDeLetra = (i: number, n: number) => {
  for (let f = 0; f <= cuadrosTecleo(n); f++) if (letrasVisibles(f, n) >= i + 1) return f;
  return cuadrosTecleo(n);
};
