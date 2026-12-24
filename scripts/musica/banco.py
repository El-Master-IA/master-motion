"""Banco de música de noticiero de Master Motion (MM-04). Tres usos:

  python3 scripts/musica/banco.py --verificar [--completo]
      Revisa cada entrada de scripts/musica/musica.json contra su archivo en studio/public/sfx-db/musica/:
      duración (cama 90-120 s), empalme del loop (menos de 1 dB y sin clic), licencia de código y de pesos
      comerciales, semilla y fecha. Sale 1 si alguna falla. `--completo` exige además 4-6 camas y 3-4 cortinas.

  python3 scripts/musica/banco.py --agregar <carpeta de generar.py> --tipo cama|cortina --prefijo cama-nota
      Toma cada opción de la carpeta, cierra el loop (camas), normaliza a -16 LUFS, la deja en mp3 en el banco
      y la anota en musica.json SOLO si pasa las mismas reglas. Las que no pasan se descartan con el motivo.

  ~/estudio-motion-datos/sfx/.venv/bin/python scripts/musica/banco.py <carpeta> <id> --energia ... --mood ...
      Uso anterior (render-brief): elige la opción de pulso más regular y la deja en ~/estudio-motion-datos/notas/_musica.
"""
import argparse
import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
import verificador as v  # noqa: E402

RAIZ = AQUI.parent.parent
BANCO = AQUI / "musica.json"
CARPETA = RAIZ / "studio/public/sfx-db/musica"
CAMAS = (4, 6)
CORTINAS = (3, 4)
LUFS_OBJETIVO = -16


def leer_banco(ruta):
    return json.loads(Path(ruta).read_text()) if Path(ruta).exists() else {"version": 1, "entradas": []}


def escribir_banco(ruta, datos):
    """Escritura atómica: archivo temporal en la misma carpeta y rename, para no dejar un musica.json a medias."""
    ruta = Path(ruta)
    tmp = ruta.with_name(f".{ruta.name}.{os.getpid()}.tmp")
    tmp.write_text(json.dumps(datos, ensure_ascii=False, indent=1) + "\n")
    os.replace(tmp, ruta)


def licencias_ok(meta):
    """Código y pesos con uso comercial. Un musica.json sin licencia de pesos (anterior a MM-04) no pasa."""
    codigo = meta.get("licencia_codigo") or meta.get("licencia")
    return v.licencia_comercial(codigo) and v.licencia_comercial(meta.get("licencia_pesos"))


def verificar(banco, carpeta, completo):
    datos = leer_banco(banco)
    entradas = datos.get("entradas", [])
    fallas = 0
    ids = [e.get("id") for e in entradas]
    for dup in {i for i in ids if ids.count(i) > 1}:
        print(f"FALLA {dup}: id repetido")
        fallas += 1
    for e in entradas:
        errs, med = v.verificar_entrada(e, Path(carpeta))
        resumen = " · ".join(f"{k} {med[k]}" for k in ("duracion_s", "lufs", "empalme_db", "salto") if k in med)
        if errs:
            fallas += 1
            print(f"FALLA {e.get('id', '?')}: {'; '.join(errs)}")
        else:
            print(f"ok    {e['id']} ({e['tipo']}) · {resumen}")
    camas = sum(1 for e in entradas if e.get("tipo") == "cama")
    cortinas = sum(1 for e in entradas if e.get("tipo") == "cortina")
    if completo:
        for nombre, n, (lo, hi) in [("camas", camas, CAMAS), ("cortinas", cortinas, CORTINAS)]:
            if not lo <= n <= hi:
                print(f"FALTA el banco completo: {n} {nombre}, se piden {lo}-{hi}")
                fallas += 1
    print(f"banco: {camas} camas · {cortinas} cortinas · {'FALLA' if fallas else 'OK'}")
    return 1 if fallas else 0


def a_mp3(y, destino, sr=v.SR):
    """Escribe `y` (n, canales) float32 como mp3 de 192 kbps. El mp3 añade relleno al principio y al final, así
    que el archivo se vuelve a medir después (no se asume que el empalme sobrevive)."""
    y = np.asarray(y, dtype="<f4")
    if y.ndim == 1:
        y = np.stack([y, y], axis=1)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(sr), "-ac", "2", "-i", "-",
                    "-c:a", "libmp3lame", "-b:a", "192k", str(destino)], input=y.tobytes(), check=True)


def normalizar(y, lufs_actual, objetivo=LUFS_OBJETIVO):
    ganancia = 10 ** ((objetivo - lufs_actual) / 20)
    z = y * ganancia
    pico = float(np.max(np.abs(z)))
    return z / pico * 0.89 if pico > 0.89 else z  # -1 dBFS de techo


def agregar(origen, tipo, prefijo, banco, carpeta):
    """Suma al banco cada opción de `generar.py` que pase las reglas. Idempotente: misma semilla y mismo modelo = ya está."""
    origen = Path(origen)
    meta = json.loads((origen / "musica.json").read_text())
    datos = leer_banco(banco)
    maximo = CAMAS[1] if tipo == "cama" else CORTINAS[1]
    Path(carpeta).mkdir(parents=True, exist_ok=True)
    problemas = 0
    for op in meta["opciones"]:
        try:
            if op.get("semilla") is not None and any(
                x.get("semilla") == op["semilla"] and x.get("modelo") == meta["modelo"] for x in datos["entradas"]
            ):
                print(f"ya está {op['archivo']} (semilla {op['semilla']}, {meta['modelo']})")
                continue
            if sum(1 for x in datos["entradas"] if x.get("tipo") == tipo) >= maximo:
                print(f"AVISO: ya hay {maximo} {tipo}s (máx), no se agrega {op['archivo']}")
                continue
            pesos = op.get("licencia_pesos") or meta.get("licencia_pesos")
            codigo = op.get("licencia_codigo") or meta.get("licencia_codigo")
            if not v.licencia_comercial(pesos) or not v.licencia_comercial(codigo):
                print(f"DESCARTADA {op['archivo']}: licencia no comercial (código {codigo}, pesos {pesos})")
                problemas += 1
                continue
            existentes = {x["id"] for x in datos["entradas"]}
            n = 1
            while f"{prefijo}-{n:02d}" in existentes:
                n += 1
            id_ = f"{prefijo}-{n:02d}"
            e = {
                "id": id_, "tipo": tipo, "archivo": f"{id_}.mp3", "descripcion": meta["descripcion"],
                "bpm": op.get("bpm") or meta.get("bpm"), "tonalidad": op.get("tonalidad"), "semilla": op.get("semilla"),
                "fecha": op.get("fecha") or meta.get("fecha"), "modelo": meta["modelo"],
                "licencia_codigo": codigo, "licencia_pesos": pesos,
            }
            y = v.decodificar(origen / op["archivo"])
            if tipo == "cama":
                y = v.hacer_loop(y, cruce_s=2.0)
            with tempfile.TemporaryDirectory() as tmp:
                previo = Path(tmp) / "previo.wav"
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(v.SR), "-ac", "2", "-i", "-", str(previo)],
                               input=np.asarray(y, dtype="<f4").tobytes(), check=True)
                lufs = v.lufs_integrado(previo)
            y = normalizar(y, lufs if lufs is not None else LUFS_OBJETIVO)
            destino = Path(carpeta) / e["archivo"]
            a_mp3(y, destino)
            errs, med = v.verificar_entrada(e, Path(carpeta))  # se mide el mp3 ya escrito, no el wav previo
            if errs:
                destino.unlink(missing_ok=True)
                print(f"DESCARTADA {op['archivo']}: {'; '.join(errs)}")
                problemas += 1
                continue
            e["medicion"] = med
            datos["entradas"].append(e)
            escribir_banco(banco, datos)
            print(f"agregada {id_} · {med}")
        except Exception as ex:  # una opción rota no tumba las demás
            print(f"ERROR {op.get('archivo', '?')}: {type(ex).__name__}: {ex}")
            problemas += 1
    return 1 if problemas else 0


def promover_para_render(a):
    """Uso anterior: pasa una pista de generar.py al banco de render-brief."""
    origen = Path(a.carpeta)
    meta = json.loads((origen / "musica.json").read_text())
    if not licencias_ok(meta):
        sys.exit("licencia de código o de pesos sin uso comercial (o falta licencia_pesos: regenera con generar.py --licencia-pesos): no entra al banco")
    import librosa
    import soundfile as sf

    medidas = []
    for op in meta["opciones"]:
        y, sr = librosa.load(origen / op["archivo"], sr=None, mono=True)
        tempo, beats = librosa.beat.beat_track(y=y, sr=sr, units="time")
        intervalos = np.diff(beats)
        rms = librosa.feature.rms(y=y)[0]
        medidas.append({
            "archivo": op["archivo"],
            "semilla": op["semilla"],
            "bpm_medido": round(float(np.atleast_1d(tempo)[0]), 1),
            "desvio_beat_ms": round(float(np.std(intervalos) * 1000), 1),
            "energia_variacion": round(float(np.std(rms) / (np.mean(rms) or 1)), 3),
            "primer_beat_s": round(float(beats[0]), 3),
        })
        print(medidas[-1])

    objetivo = meta["bpm"]
    validas = [m for m in medidas if abs(m["bpm_medido"] - objetivo) <= 2] or medidas
    elegida = min(validas, key=lambda m: m["desvio_beat_ms"])
    destino = Path(a.raiz) / "_musica" / a.id
    destino.mkdir(parents=True, exist_ok=True)
    y, sr = sf.read(origen / elegida["archivo"], always_2d=True)
    sf.write(destino / "pista.flac", y[int(elegida["primer_beat_s"] * sr):], sr)
    (destino / "musica.json").write_text(json.dumps({
        "archivo": "pista.flac",
        "energia": a.energia,
        "mood": a.mood,
        "descripcion": meta["descripcion"],
        "bpm": objetivo,
        "modelo": meta["modelo"],
        "licencia": meta["licencia"],
        "medicion": elegida,
    }, ensure_ascii=False, indent=1))
    print(f"banco: {destino} · {elegida['archivo']} · {elegida['bpm_medido']} BPM · desvío {elegida['desvio_beat_ms']} ms")


def main():
    p = argparse.ArgumentParser()
    p.add_argument("carpeta", nargs="?")
    p.add_argument("id", nargs="?")
    p.add_argument("--verificar", action="store_true")
    p.add_argument("--completo", action="store_true")
    p.add_argument("--agregar", metavar="CARPETA_GENERAR")
    p.add_argument("--tipo", choices=["cama", "cortina"])
    p.add_argument("--prefijo")
    p.add_argument("--banco", default=str(BANCO))
    p.add_argument("--carpeta-banco", "--carpeta", dest="carpeta_banco", default=str(CARPETA))
    p.add_argument("--raiz", default=str(Path.home() / "estudio-motion-datos/notas"))
    p.add_argument("--energia", choices=["baja", "media", "alta"])
    p.add_argument("--mood")
    a = p.parse_args()
    if a.verificar:
        return verificar(a.banco, a.carpeta_banco, a.completo)
    if a.agregar:
        if not a.tipo or not a.prefijo:
            p.error("--agregar pide --tipo y --prefijo")
        return agregar(a.agregar, a.tipo, a.prefijo, a.banco, a.carpeta_banco)
    if not (a.carpeta and a.id and a.energia and a.mood):
        p.error("uso: --verificar | --agregar ... | <carpeta> <id> --energia ... --mood ...")
    promover_para_render(a)
    return 0


if __name__ == "__main__":
    sys.exit(main())
