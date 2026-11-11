"""Escribe los storyboards de muestra de cada formato en examples/notas/. Cada hecho y cada cita salen literal de la nota publicada."""
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
ML_URL = "https://ecomnoticias.com/mercado-libre-cae-124-en-wall-street-tras-su-balance-del-tercer-trimestre-ingresos-record-pero-una-ganancia-menor-a-la-esperada/"
ML = {
    "url": ML_URL,
    "titulo": "Mercado Libre cae 12,4% en Wall Street tras su balance del tercer trimestre: ingresos récord, pero una ganancia menor a la esperada",
    "extracto": "La acción de la mayor empresa de comercio electrónico de la región cerró cerca de US$ 1.530, su nivel más bajo desde abril de 2024.",
    "cuerpo": "Infobae atribuye la diferencia a una decisión deliberada: Mercado Libre cedió margen operativo para ganar escala frente a Amazon y a las plataformas asiáticas. Eso implica más gasto en logística (fulfillment, es decir, almacenar y despachar los pedidos), más envío gratis, con fuertes incentivos en Brasil y México, y más inversión en inteligencia artificial. En el segundo trimestre, según Ámbito, el margen operativo bajó de 12,2% a 6,7% y la acción ya había retrocedido cerca de 7% tras el reporte.",
}
MP = {
    "url": "https://ecomnoticias.com/martin-pescador-la-marca-de-moda-de-cartagena-apuesta-por-el-ecommerce-propio-en-ee-uu-y-por-panama-como-centro-de-distribucion/",
    "titulo": "Martín Pescador, la marca de moda de Cartagena, apuesta por el ecommerce propio en EE. UU. y por Panamá como centro de distribución",
    "extracto": "La firma cartagenera, que nació del sombrero artesanal, prepara una nueva etapa de expansión: consolidar Panamá y fortalecer la venta directa en línea.",
    "cuerpo": "Su punto de partida fue el sombrero artesanal; hoy ofrece ropa, calzado y accesorios. La apertura más reciente, en Andino, hace parte de los movimientos para cerrar 2026 con 30 % más ventas. Recibe los pedidos en una plataforma propia y gestiona los envíos dentro del país; según Vásquez, pueden llegar en dos días. La firma ha exportado a cerca de 20 países y una parte importante de sus compradores recurrentes viene de EE. UU. Vásquez explica que los grandes almacenes dan vitrina, pero con plazos de pago que a veces llegan a 180 días y afectan el flujo de caja. El ecommerce propio, dice, ofrece una relación más directa con el consumidor y mayor control sobre la comercialización y los márgenes. Vásquez ve al país como posible centro de distribución para Centroamérica, el Caribe, Miami, México y República Dominicana.",
}
AL = {
    "url": "https://ecomnoticias.com/applovin-factura-mas-que-cinco-rivales-de-adtech-juntas-en-el-tercer-trimestre-mientras-criteo-taboola-y-teads-ven-caer-sus-ingresos/",
    "titulo": "AppLovin factura más que cinco rivales de adtech juntas en el tercer trimestre, mientras Criteo, Taboola y Teads ven caer sus ingresos",
    "extracto": "AppLovin creció 55% interanual y reportó ingresos de $2,185 millones, más que las otras cinco adtech cotizadas que analizó Digiday.",
    "cuerpo": "AppLovin anunció el 4 de noviembre de 2026 su mejor tercer trimestre: ingresos de $2,185 millones, un 55% más que los $1,405 millones del mismo periodo de 2025, según su comunicado de resultados. Según Digiday, la compañía dijo a analistas que sus ingresos del trimestre superaron los de las otras cinco empresas juntas, que suman cerca de $1.940 millones. Unity, rival móvil con quien AppLovin tiene una disputa legal recién presentada, creció 32% y alcanzó $622 millones. Magnite ingresó $204,2 millones (+14%). Criteo, antes conocida por el retargeting, facturó $416 millones, un 11% menos. Taboola ingresó $462,3 millones (-6,9%) por menos impresiones. Teads sufrió la mayor caída, de 26%, hasta $235,1 millones.",
}
CRED = {"credito": "EcomNoticias", "fuente": "Banco de imágenes de ECN"}
IA = {"origen": "ia", **CRED, "recortado": False, "encuadre_x": 0.5, "sin_personas_reales": True, "sin_logos_ajenos": True, "no_presenta_el_hecho": True}
med = lambda i, a, d, r="objeto", rec=True, ex=0.5: {**IA, "id": i, "archivo": a, "descripcion": d, "representa": r, "recortado": rec, "encuadre_x": ex}
esc = lambda t, d, tr, sfx, cita, **k: {"tipo": t, "duracion_f": d, "transicion": tr, "sfx": sfx, "cita": cita, **k}
cierre = lambda c, d=90: esc("cierre", d, "barrido", "hit", c, llamado="La nota completa en")


def sb(id_, formato, fuente, escenas, medios, voz, musica, paleta, preset, alternativas=()):
    v = voz["voz"] if voz else "sin-voz"
    return {"version": 1, "id": id_, "medio": "ecn", "genero": "anuncio", "formato": formato, "alternativas": list(alternativas), "fuente": fuente, "medios": medios, "voz": voz, "musica": musica, "paleta_sfx": paleta, "variante": f"{formato}|{v}|{musica or 'sin-musica'}|{paleta}|{preset}", "escenas": escenas}


muestras = {
    "datos-tipografico": {**json.loads((RAIZ / "studio/src/data/nota-vertical.ejemplo.json").read_text(encoding="utf8")), "id": "datos-tipografico"},
    "foto-protagonista": sb("foto-protagonista", "foto-protagonista", MP, [
        esc("foto", 90, "corte", "hit", "Martín Pescador, la marca de moda de Cartagena, apuesta por el ecommerce propio en EE. UU.", medio="tienda", antetitulo="Moda · Cartagena", lineas=["Vender directo", "en EE. UU."], resaltar=["directo"], movimiento="parallax"),
        esc("cifra", 114, "barrido", "land", "plazos de pago que a veces llegan a 180 días", lado="arriba", etiqueta="Pagos que a veces llegan a", valor=180, unidad="días"),
        esc("frase", 120, "corte", "ninguno", "mayor control sobre la comercialización y los márgenes", texto="Mayor control sobre la comercialización y los márgenes", atribucion="Según su fundador"),
        esc("cifra", 126, "barrido", "land", "cerrar 2026 con 30 % más ventas", lado="abajo", etiqueta="Meta para cerrar 2026", valor=30, sufijo="%", unidad="más ventas"),
        cierre("Martín Pescador, la marca de moda de Cartagena"),
    ], [med("tienda", "muestras/tienda.jpg", "Perchero con ropa y cajas de cartón en una bodega iluminada de rojo", "escena-ilustrativa", False, 0.26)],
        {"voz": "kokoro-dora", "estilo": "sobrio", "guion": [
            {"escena": 0, "texto": "Martín Pescador, la marca de moda de Cartagena, apuesta por el ecommerce propio en Estados Unidos.", "cita": "Martín Pescador, la marca de moda de Cartagena, apuesta por el ecommerce propio", "enfasis": "propio"},
            {"escena": 1, "texto": "Los grandes almacenes dan vitrina, pero con plazos de pago que a veces llegan a 180 días.", "cita": "los grandes almacenes dan vitrina, pero con plazos de pago que a veces llegan a 180 días", "enfasis": ""},
            {"escena": 2, "texto": "El ecommerce propio, dice, ofrece mayor control sobre la comercialización y los márgenes.", "cita": "mayor control sobre la comercialización y los márgenes", "enfasis": ""},
            {"escena": 3, "texto": "La meta es cerrar 2026 con 30 % más ventas.", "cita": "cerrar 2026 con 30 % más ventas", "enfasis": ""},
        ]}, "noticia-sobria-100", "suave", "parallax-split", [{"formato": "collage", "motivo": "La nota nombra varios productos y mercados."}]),
    "recorte": sb("recorte", "recorte", MP, [
        esc("recorte", 96, "corte", "hit", "Su punto de partida fue el sombrero artesanal; hoy ofrece ropa, calzado y accesorios", medio="perchero", lineas=["Del sombrero", "a la ropa"], resaltar=["ropa"]),
        esc("cifra", 102, "barrido", "land", "ha exportado a cerca de 20 países", lado="abajo", etiqueta="Ha exportado a cerca de", valor=20, unidad="países"),
        esc("recorte", 120, "corte", "snap", "Vásquez ve al país como posible centro de distribución", medio="perchero", lineas=["Panamá, posible", "centro de", "distribución"], resaltar=["distribución"]),
        esc("frase", 96, "barrido", "ninguno", "Recibe los pedidos en una plataforma propia", texto="Recibe los pedidos en una plataforma propia"),
        cierre("Martín Pescador, la marca de moda de Cartagena"),
    ], [med("perchero", "muestras/perchero.png", "Perchero con prendas de ropa genéricas")], None, "noticia-sobria-100", "seca", "cutout-sticker"),
    "collage": sb("collage", "collage", ML, [
        esc("collage", 96, "corte", "hit", "más envío gratis", piezas=["caja", "ropa", "cajas"], lineas=["Más envío gratis"], resaltar=["gratis"]),
        esc("cifra", 114, "barrido", "land", "el margen operativo bajó de 12,2% a 6,7%", lado="arriba", etiqueta="Margen operativo en el segundo trimestre", previo="Bajó a", valor=6.7, decimales=1, sufijo="%"),
        esc("collage", 126, "corte", "snap", "más gasto en logística", piezas=["cajas", "caja"], lineas=["Más gasto", "en logística"], resaltar=["logística"]),
        esc("frase", 120, "barrido", "ninguno", "Mercado Libre cedió margen operativo para ganar escala frente a Amazon", texto="Cedió margen operativo para ganar escala frente a Amazon", atribucion="Según Infobae"),
        cierre("Mercado Libre cae 12,4% en Wall Street"),
    ], [med("caja", "muestras/caja.png", "Caja de cartón genérica para envíos"), med("ropa", "muestras/ropa.png", "Pila de ropa doblada sobre una mesa"), med("cajas", "muestras/cajas.png", "Cajas de cartón apiladas para envíos")], None, "noticia-sobria-100", "cinetica", "cutout-ritmo"),
    "grafico-animado": sb("grafico-animado", "grafico-animado", AL, [
        esc("titular", 90, "corte", "hit", "AppLovin factura más que cinco rivales de adtech juntas", antetitulo="Tercer trimestre", lineas=["AppLovin supera", "a cinco rivales", "juntas"], resaltar=["cinco"]),
        esc("grafico", 180, "barrido", "land", "ingresos de $2,185 millones", titulo=["Ingresos,", "en millones"], series=[{"nombre": "AppLovin", "valor": 2185}, {"nombre": "Unity", "valor": 622}, {"nombre": "Taboola", "valor": 462.3}, {"nombre": "Criteo", "valor": 416}, {"nombre": "Teads", "valor": 235.1}, {"nombre": "Magnite", "valor": 204.2}], destacar="AppLovin"),
        esc("cifra", 114, "corte", "land", "un 55% más que los $1,405 millones del mismo periodo de 2025", lado="arriba", etiqueta="Crecimiento frente al mismo periodo de 2025", valor=55, sufijo="%"),
        cierre("AppLovin factura más que cinco rivales de adtech juntas", 96),
    ], [], {"voz": "kokoro-alex", "estilo": "urgente", "guion": [
        {"escena": 0, "texto": "AppLovin dijo a analistas que sus ingresos superaron los de las otras cinco empresas juntas.", "cita": "sus ingresos del trimestre superaron los de las otras cinco empresas juntas", "enfasis": ""},
        {"escena": 2, "texto": "Sus ingresos crecieron un 55% frente al mismo periodo de 2025.", "cita": "un 55% más que los $1,405 millones del mismo periodo de 2025", "enfasis": ""},
    ]}, "noticia-sobria-100", "seca", "barrace"),
}

destino = RAIZ / "examples/notas"
destino.mkdir(parents=True, exist_ok=True)
for nombre, s in muestras.items():
    (destino / f"{nombre}.json").write_text(json.dumps(s, ensure_ascii=False, indent=2) + "\n", encoding="utf8")
print("muestras:", ", ".join(muestras))
