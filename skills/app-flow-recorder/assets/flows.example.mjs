// Flujos a grabar para el tutorial. Copiar a <out>/flows.mjs y adaptar a la app.
// Una sección = una página nueva + un recorder. Nunca enviar formularios reales
// (registro, pagos, mensajes): solo llenar y mostrar.
// Selectores: preferir getByText / getByRole / aria-label sobre clases CSS.
// Al terminar cada flujo, cerrar solo la pestaña (page.close()): con --manual-login todas las
// secciones comparten el mismo navegador y cerrar el contexto corta las siguientes.
export default {
  // Sin sesión: se llena el registro pero NO se envía.
  async registro({ newPage, go, recorder }) {
    const page = await newPage(false);
    await go(page, "/registro");
    const r = recorder(page, "registro");
    await r.start();
    await r.hold(800);
    await r.type('input[name="full_name"]', "Laura Gómez");
    await r.type('input[type="email"]', "laura@correo.com");
    await r.hold(900);
    await r.scroll(300);
    await r.hold(1500);
    await r.stop();
    await page.close();
  },

  async inicio({ newPage, go, recorder }) {
    const page = await newPage(true);
    await go(page, "/inicio");
    const r = recorder(page, "inicio");
    await r.start();
    await r.hold(1200);
    await r.tap(page.getByText("Cómo llegar"), "como-llegar");
    await r.hold(2600);
    await page.keyboard.press("Escape");
    await r.reveal(page.getByText(/Tus próximas charlas/i));
    await r.hold(2500);
    await r.stop();
    await page.close();
  },

  // Pantalla de detalle: precargar una vez fuera de la grabación para que no salga el spinner.
  async detalle({ newPage, go, recorder }) {
    const page = await newPage(true);
    await go(page, "/ponentes");
    await page.locator(".grid > *:visible").first().click();
    await page.waitForTimeout(3000);
    await go(page, "/ponentes");
    const r = recorder(page, "detalle");
    await r.start();
    await r.hold(1000);
    await r.tap(page.locator(".grid > *:visible").first(), "tarjeta");
    await r.hold(2000);
    await r.polish(); // reaplica nombres de ejemplo tras navegar
    await r.stop();
    await page.close();
  },
};
