# EntradaDigitalex · style card (v2, 2026-11-20)

**Idea visual:** el iPhone de la app entra al mundo de DigitaleX 2.0: campo turquesa con retícula, letras tipo
sticker y las píldoras blancas del dossier. Los pasos dentro de la app van sobre negro (las láminas interiores del
dossier) para que la pantalla mande. Se abre y se cierra en turquesa.

**Fuentes de marca** (la v1 plata/violeta quedó vieja: archivada en `marca/_v1-plata-violeta/`)
- Dossier oficial `dossier DIGITALEX 2.0.pptx` → `public/assets/entrada-digitalex/marca/dossier-digitalex-2.0.pptx`.
- Banner del evento publicado hoy en la app (Inicio y portada): `app-alianzas/admin/eventos-banner/1794936964907.jpg`
  → `marca/banner-evento-prod.jpg`.
- Logotipo sticker con transparencia (recortado de la lámina 1 del dossier) → `marca/digitalex-wordmark.png`.
- Textura de pantalla del iPhone con el banner actual → `marca/textura-pantalla-evento.png`.

| Token | Hex | De dónde sale |
|---|---|---|
| Turquesa | `#00A7B7` | paleta cromática oficial del dossier |
| Negro | `#000000` | paleta oficial (contornos sticker, texto en píldoras) |
| Blanco | `#FFFFFF` | paleta oficial (píldoras, borde exterior sticker) |
| Noche | `#1A1A1A` | fondo de las láminas interiores del dossier |
| Retícula | blanco 7 % | cuadrícula del fondo turquesa del dossier |

**Tipografía:** Montserrat (la del dossier y la app). Titulares en 900, mayúsculas, **estilo sticker**: relleno
blanco, contorno negro y borde exterior blanco. Pasos en la **píldora blanca con círculo turquesa** (la de
FECHA / HORA / LUGAR del dossier). URL en píldora blanca con contorno negro.

**Objeto que persiste:** el iPhone 15 Pro 3D (escena del reel de la app, render con alfa en servidor-casa),
pantalla con la grabación real y cuenta demo.

**Piel de anotación:** `vector`, trazo turquesa de 10 px a mano alzada (óvalo sobre el botón que se toca).

**Lo que no lleva:** plata/violeta de la v1, halo lavanda de Feria Effix, glow neón, la ciudad futurista del
banner como fondo (compite con la pantalla; solo vive dentro de la app), texto centrado salvo el cierre de marca.

**Datos del cierre (dossier):** 30 de noviembre · 9:00 a. m. a 8:00 p. m. · Gran Salón, Plaza Mayor, Medellín ·
entrada gratuita con aprobación. Lema: "El poder de las herramientas".

Styleframes: `studio/out/stills/EntradaDigitalex-estilo/` (paso 1 tiendas, paso 3 solicitar, cierre).
El cierre usa la pantalla del evento como sustituta: el QR real entra con la grabación de la cuenta demo aprobada.
La textura del iPhone es la captura vieja del evento con el banner actual pegado; se reemplaza al grabar.
