# 🚀 Fracasó con su idea y creó una empresa millonaria

| Campo | Valor |
|---|---|
| Autor | Luis René |
| URL | https://youtube.com/shorts/7gMbZTdLlxs |
| Duración · formato | 115.68 s · 9:16 |
| Tipo | pieza de motion de referencia (lote 2026-11-08) |
| Familia · plantilla | `split-stack` · `Plantilla-SplitStack` |

## En una frase
Short de storytelling con presentador y cortes cada ~2.8 s en split-screen: arriba infografias/UI animadas y B-roll, abajo el host, con keywords amarillas en mayuscula y captions por palabra en la costura.

## Medición (medir.py)
- Cortes: 29 · cortes/10 s: 2.5 · plano medio: 3.86 s · cortes en golpe: 10 % · bpm: 146
- Paleta: `#0A1F5C` fondo azul marino de infografia, `#FFD60A` acento amarillo (keywords, anillos, barras), `#FFFFFF` texto/captions, `#0B5D3B` tarjeta UI de dictado, `#14110F` fondo del host, `#F2603A` luz naranja del set
- Tipografía: familia: grotesca bold/condensada mayusculas (tipo Montserrat ExtraBold) + sans normal para captions; peso: extrabold / regular; tamano_pct_alto: 5; posicion: keywords centro de la mitad inferior o de la tarjeta; captions sobre la costura a 50 % del alto; palabras_por_golpe: 2; entrada: caption palabra por palabra al ritmo del habla; keyword con pop corto; salida: la sustituye el siguiente bloque
- Cámara: Host con push-in lento de 3-5 % en cada plano, Infografias con parallax suave y elementos que se dibujan, B-roll con tilt/zoom leve
- Transiciones: t: 8.63; tipo: corte seco; dur_frames: 1, t: 57.47; tipo: cambio a infografia navy con barrido; dur_frames: 6, t: 69.87; tipo: corte seco; dur_frames: 1, t: 99.9; tipo: corte a host a pantalla completa; dur_frames: 1
- Easing percibido: elemento: keywords amarillas; forma: ease-out con pequeño overshoot; frames: 8; curva_kit: arrive, elemento: tarjetas UI; forma: ease-out; frames: 14; curva_kit: arriveSoft, elemento: curva de crecimiento; forma: ease-in-out de dibujo; frames: 40; curva_kit: move, elemento: puntos de la grilla; forma: escalonado ease-out; frames: 30; curva_kit: arrive
- Sonido: musica: cama electronica suave; edicion por frase, no al beat; sfx: pop por keyword, whoosh en cambio de bloque, tic de contador

## Desglose por beat
- t: 0-8.6; composicion: split: arriba entrevista/HUD y contador de cifra; abajo host; elementos: HUD circular con anillos, contador, caption; tipografia: caption sans blanca 2.2 %; cifra bold amarilla; paleta_hex: #0A1F5C, #FFD60A; movimiento: anillos giran, el contador sube; transicion: corte
- t: 8.6-23; composicion: B-roll arriba (casco, codigo, fotos, altavoz, telefono) + host; elementos: B-roll x6; tipografia: caption por palabra; paleta_hex: #14110F, #F2603A; movimiento: B-roll con zoom leve, corte cada ~1.9 s; transicion: cortes secos
- t: 23-35; composicion: navy con tarjetas de logo; host con keywords amarillas; elementos: tarjetas de logo, 3 keywords; tipografia: extrabold blanca/amarilla 5 %; paleta_hex: #0A1F5C, #FFD60A, #FFFFFF; movimiento: tarjetas entran con flecha; keywords con pop; transicion: corte
- t: 35-57.8; composicion: tarjeta verde de dictado, oficina, producto en mano; navy con barra de adopcion; cifras; bombilla; microfono con precio; elementos: tarjeta UI verde, barra de adopcion, cifras, icono bombilla, microfono; tipografia: extrabold; paleta_hex: #0B5D3B, #0A1F5C, #FFD60A; movimiento: barra llena, cifras con contador, items escalonados; transicion: corte
- t: 57.8-72; composicion: navy: voz vs teclado, aparato nuevo tachado, 'SOLO SOFTWARE'; elementos: campos voz/teclado, icono prohibido, tarjeta de escucha; tipografia: extrabold blanca, acento amarillo; paleta_hex: #0A1F5C, #FFD60A; movimiento: cada elemento se dibuja y se tacha; transicion: corte
- t: 72-88; composicion: lanzamiento del producto, laptop con onda de audio a texto limpio, correccion de muletillas con tachado; elementos: logo producto, forma de onda, tarjeta de texto, chips; tipografia: extrabold + UI; paleta_hex: #0A1F5C, #FFD60A; movimiento: la onda se transforma en texto, muletillas tachadas; transicion: corte
- t: 88-99; composicion: curva de crecimiento, cifra de inversion, foto de ciudad, grilla 270/500 de puntos; elementos: curva, cifra, foto, grilla de puntos; tipografia: extrabold + cifras grandes; paleta_hex: #0A1F5C, #FFD60A; movimiento: la curva se dibuja, los puntos se rellenan por filas, el contador sube; transicion: corte
- t: 99.9-115.7; composicion: host a pantalla completa, cierre con moraleja; elementos: host, captions; tipografia: caption sans 2.2 %; paleta_hex: #14110F; movimiento: push-in lento; transicion: -

## Recursos citados
- texto: Wispr Flow (app de dictado por voz), tema del video, no herramienta de produccion; tipo: tema
- texto: Canal Luis René (Shorts); tipo: autor

## Qué adopta Master Motion
- Split-screen host + infografia con caption en la costura
- Una keyword grande en amarillo por idea, no por frase
- Dato como grafico dibujado (curva, grilla de puntos, contador), no dentro de un clip (AI-47)
- Destino: plantilla `Plantilla-SplitStack` (variante de este video) y presets del lote (`kb/14` §3).

## Qué no se toma
- Guion y datos de la empresa
- Imagenes de terceros (B-roll, archivo)
- Branding de la app

## Tells de IA (kb/10)
- Paleta navy+amarillo tipo dashboard (AI-53)
- Tramos de tarjetas de texto sobre el mismo fondo (AI-49)

Receta completa (fuera de git): `referentes/_raw/videos/7gMbZTdLlxs/receta.json`.
