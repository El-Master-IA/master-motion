import { golpesDe, norm, type PalabraCuadros } from "../../lib/frases.ts";
import type { Evento } from "../../lib/sfxAuto.ts";
import { cuadroDeLetra, cuadrosTecleo, ENVIO_TRAS, inicioPalabras } from "../../lib/tecleo.ts";
import type { Inserto, PropsAcento } from "./esquema.ts";

/**
 * Línea de tiempo de `Plantilla-TalkingHeadAcento`: de los props (segundos) a TODOS los eventos visuales en cuadros.
 * Función pura. La composición dibuja con estos mismos cuadros y `planSfx` (lib/sfxAuto.ts) les pone sonido, así que
 * un evento que aparece en pantalla y no tiene sonido no puede existir: la lista es una sola.
 * Los tiempos de cada animación (cuadros) viven aquí en `T` y los usa la composición, no los repite.
 */

export const FPS = 30;
const cu = (s: number) => Math.round(s * FPS);

/** Duraciones de las animaciones, en cuadros (kb/02: entradas 8–14, salidas 60–75 % de la entrada). */
export const T = {
  stickerEntra: 13,
  stickerSale: 8,
  textoEntra: 10,
  textoSale: 8,
  insertoEntra: 12,
  insertoSale: 8,
  pillEntra: 14,
  pillSale: 8,
  /** Morph del video a teléfono y de vuelta. */
  telefono: 18,
  /** El chat entra tras el teléfono y sale antes de que el video vuelva. */
  chatEntraTras: 10,
  chatSaleAntes: 12,
  contadorRetardo: 6,
  contadorDuracion: 40,
  /** Primera pill: tarda unos cuadros en entrar para no chocar con el primer subtítulo. */
  pillInicio: 6,
} as const;

export type Zoom = { at: number; escala: number; hold: number };

/** Ventanas [desde, hasta) en cuadros en que el video está encogido a teléfono. */
export const ventanasTelefono = (p: PropsAcento): [number, number][] =>
  p.insertos
    .filter((i) => i.tipo === "telefono-chat")
    .map((i): [number, number] => [cu(i.at), cu(i.at + i.duracion) + T.telefono])
    .sort((a, b) => a[0] - b[0]);

const enVentana = (f: number, v: [number, number][], margen = 0) => v.some(([a, b]) => f >= a - margen && f <= b + margen);

/**
 * Zooms in secos (~1,12) y su vuelta al plano abierto. Con `golpes` explícitos se respetan; sin ellos salen de las
 * palabras clave, una cada 4–7 s (si pasan 7 s sin clave, se toma la primera palabra larga). Nunca dentro de una ventana
 * de teléfono, y el zoom out va 10 cuadros antes del siguiente zoom in como mínimo. La escala varía (−2,5 %, 0, +2 %)
 * para no caer en metrónomo (AI-11).
 */
export const planearZooms = (p: PropsAcento): Zoom[] => {
  const tel = ventanasTelefono(p);
  const palabras = golpesDe(p.palabras, FPS, 99, 9).flat();
  let ats: number[];
  if (p.golpes.length) {
    ats = p.golpes.map(cu);
  } else {
    const claves = p.claves.map(norm);
    ats = [];
    let ultimo = -1e9;
    for (const w of palabras) {
      if (enVentana(w.start, tel, cu(0.6))) continue;
      const dt = w.start - ultimo;
      const esClave = claves.includes(norm(w.text));
      if (w.start >= cu(1.2) && ((esClave && dt >= cu(4.2)) || (dt >= cu(7) && norm(w.text).length >= 5))) {
        ats.push(w.start);
        ultimo = w.start;
      }
    }
  }
  ats = ats.filter((f) => !enVentana(f, tel, cu(0.6))).sort((a, b) => a - b);
  const factores = [1, 0.975, 1.02];
  return ats.map((at, k) => {
    const siguiente = ats[k + 1];
    const maxHold = siguiente === undefined ? 1e9 : siguiente - at - 10;
    return { at, escala: Math.round(p.zoomEscala * factores[k % 3] * 1000) / 1000, hold: Math.max(8, Math.min(cu(p.zoomSostener), maxHold)) };
  });
};

/** Margen, en cuadros, entre la pill y un texto detrás: la pill ya se fue cuando el texto empieza a caer y vuelve cuando se va. */
export const MARGEN_PILL = { antes: 2, despues: 2 } as const;
/** Una pill que se vería menos de 2 s no se muestra (parpadearía). */
const MIN_TRAMO_PILL = 60;

/**
 * Tramos [desde, hasta) en cuadros en que la pill fija está a la vista: toda la pieza menos los insertos que usan la parte
 * de arriba Y los textos detrás (la palabra gigante ocupa la misma franja, y 250–330 px: la pill nunca se monta encima).
 * La pill sale en los últimos `pillSale` cuadros de cada tramo, así que ya no está cuando el texto empieza a caer.
 */
export const tramosPill = (p: PropsAcento, total: number): [number, number][] => {
  if (!p.pill) return [];
  const ocupados = [
    ...p.insertos.map((i): [number, number] => [cu(i.at), cu(i.at + i.duracion) + (i.tipo === "telefono-chat" ? T.telefono : 0)]),
    ...p.textosDetras.map((t): [number, number] => [cu(t.at) - MARGEN_PILL.antes, cu(t.at + t.duracion) + MARGEN_PILL.despues]),
  ].sort((a, b) => a[0] - b[0]);
  const out: [number, number][] = [];
  let t = 0;
  for (const [a, b] of ocupados) {
    if (a - t > MIN_TRAMO_PILL) out.push([t, a - 4]);
    t = Math.max(t, b);
  }
  if (total - t > MIN_TRAMO_PILL) out.push([t, total]);
  return out;
};

/** Cuadros que dura un inserto en pantalla (el teléfono suma lo que tarda el video en volver). */
export const finInserto = (i: Inserto) => cu(i.at + i.duracion) + (i.tipo === "telefono-chat" ? T.telefono : 0);

export const duracionAcento = (p: PropsAcento) => {
  const finVoz = p.palabras.reduce((m, w) => Math.max(m, w.end), 0);
  const fin = Math.max(
    1,
    finVoz,
    ...p.insertos.map((i) => finInserto(i) / FPS),
    ...p.stickers.map((s) => s.at + s.duracion),
    ...p.emojis.map((s) => s.at + s.duracion),
    ...p.memes.map((s) => s.at + s.duracion),
    ...p.textosDetras.map((t) => t.at + t.duracion),
  );
  return cu(fin + p.segundosCola);
};

export type LineaDeTiempo = {
  total: number;
  frases: PalabraCuadros[][];
  zooms: Zoom[];
  telefonos: [number, number][];
  pills: [number, number][];
  /** TODOS los eventos visuales con su tipo de sonido. */
  eventos: Evento[];
};

export const construirEventos = (p: PropsAcento): LineaDeTiempo => {
  const total = duracionAcento(p);
  const eventos: Evento[] = [];
  const ev = (f: number, tipo: Evento["tipo"], etiqueta?: string) => eventos.push({ f: Math.max(0, f), tipo, etiqueta });

  // 1) Subtítulo: un tick suave por frase, en el cuadro de su primera palabra.
  const frases = golpesDe(p.palabras, FPS, p.maxPalabrasFrase, 9);
  frases.forEach((fr) => ev(fr[0].start, "subtitulo", fr.map((w) => w.text).join(" ")));

  // 2) Texto detrás: impacto al caer, soplo suave al irse.
  p.textosDetras.forEach((t) => {
    ev(cu(t.at), "texto-detras", t.texto);
    ev(cu(t.at + t.duracion) - T.textoSale, "salida-menor", `salida ${t.texto}`);
  });

  // 3) Stickers: pop al entrar, soplo suave al irse.
  p.stickers.forEach((s) => {
    ev(cu(s.at), "sticker-entra", s.src.split("/").pop());
    ev(cu(s.at + s.duracion) - T.stickerSale, "salida-menor", `salida ${s.src.split("/").pop()}`);
  });

  // 3b) Emojis y memes: mismo gesto que el sticker (pop al entrar, soplo suave al irse), con su propio sonido de entrada.
  p.emojis.forEach((s) => {
    ev(cu(s.at), "emoji-entra", s.src.split("/").pop());
    ev(cu(s.at + s.duracion) - T.stickerSale, "salida-menor", `salida ${s.src.split("/").pop()}`);
  });
  p.memes.forEach((s) => {
    ev(cu(s.at), "meme-entra", s.src.split("/").pop());
    ev(cu(s.at + s.duracion) - T.stickerSale, "salida-menor", `salida ${s.src.split("/").pop()}`);
  });

  // 4) Zooms: cada uno con su sonido de entrada y de vuelta.
  const zooms = planearZooms(p);
  zooms.forEach((z) => {
    ev(z.at, "zoom-in", `zoom ${z.escala}`);
    ev(z.at + z.hold, "zoom-out", "zoom out");
  });

  // 5) Insertos.
  p.insertos.forEach((i) => {
    const f0 = cu(i.at);
    const f1 = cu(i.at + i.duracion);
    if (i.tipo === "captura") {
      ev(f0, "inserto-entra", `captura ${i.titulo}`);
      ev(f1 - T.insertoSale, "inserto-sale", "captura sale");
    } else if (i.tipo === "contador") {
      ev(f0, "inserto-entra", `contador ${i.valor}`);
      ev(f0 + T.contadorRetardo + T.contadorDuracion, "contador-fin", `llega a ${i.valor}`);
      ev(f1 - T.insertoSale, "inserto-sale", "contador sale");
    } else {
      ev(f0, "telefono-entra", "video → teléfono");
      ev(f0 + T.chatEntraTras, "inserto-entra", "chat entra");
      i.chat.mensajes.forEach((m) => {
        const fm = f0 + cu(m.en);
        if (m.quien === "ia") {
          ev(fm, "chat-recibe", m.texto.slice(0, 24));
        } else {
          const n = m.texto.length;
          inicioPalabras(m.texto).forEach((c) => ev(fm + cuadroDeLetra(c, n) - 1, "chat-tecla", `tecla ${m.texto.slice(c, c + 8)}`));
          ev(fm + cuadrosTecleo(n) + ENVIO_TRAS, "chat-envia", "envía");
        }
      });
      ev(f1 - T.chatSaleAntes, "inserto-sale", "chat sale");
      ev(f1, "telefono-sale", "teléfono → video");
    }
  });

  // 6) Pill fija: pop al entrar; se retira en silencio (es una etiqueta fija, no un gesto).
  const pills = tramosPill(p, total);
  pills.forEach(([a, b], k) => {
    ev(a + (k === 0 ? T.pillInicio : 3), "pill-entra", p.pill);
  });

  return { total, frases, zooms, telefonos: ventanasTelefono(p), pills, eventos: eventos.sort((a, b) => a.f - b.f) };
};
