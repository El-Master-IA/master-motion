"""Reglas del banco de música de Master Motion (MM-04): medición del empalme del loop, licencias y esquema de `musica.json`.

Solo usa numpy y ffmpeg (sin librosa), para correr también con el Python del sistema.
"""
import datetime
import re
import subprocess

import numpy as np

SR = 48000
CAMA_MIN_S, CAMA_MAX_S = 90.0, 120.0
CORTINA_MIN_S, CORTINA_MAX_S = 0.5, 10.0
EMPALME_MAX_DB = 1.0
VENTANA_EMPALME_S = 0.5
PISO_CLIC = 0.003  # salto mínimo (muestras de -1 a 1) que se considera audible
FACTOR_CLIC = 5.0  # el salto del empalme no puede pasar de 5 veces el paso típico (mediana) de su entorno
PISO_NIVEL_DB = -50.0  # una ventana del empalme por debajo de esto es silencio, no un loop

# Licencias que permiten uso comercial. Cualquier otra (NC, research, propietaria, vacía) deja la pista fuera del banco.
LICENCIAS_COMERCIALES = {"MIT", "APACHE-2.0", "CC0", "CC0-1.0", "CC-BY-4.0", "BSD-3-CLAUSE", "UNLICENSE"}
CAMPOS = ["id", "tipo", "archivo", "semilla", "fecha", "modelo", "licencia_codigo", "licencia_pesos"]


def licencia_comercial(lic):
    return isinstance(lic, str) and lic.strip().upper() in LICENCIAS_COMERCIALES


def decodificar(ruta, sr=SR):
    """Audio de cualquier formato a float32 estéreo (n, 2) a `sr`, vía ffmpeg."""
    r = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(ruta), "-f", "f32le", "-ac", "2", "-ar", str(sr), "-"],
        capture_output=True,
    )
    if r.returncode != 0 or not r.stdout:
        raise ValueError(f"no se pudo decodificar {ruta}: {r.stderr.decode(errors='replace')[:200]}")
    return np.frombuffer(r.stdout, dtype="<f4").reshape(-1, 2)


def lufs_integrado(ruta):
    r = subprocess.run(["ffmpeg", "-nostats", "-i", str(ruta), "-af", "ebur128=peak=none", "-f", "null", "-"],
                       capture_output=True, text=True)
    m = re.findall(r"^\s+I:\s+(-?[\d.]+)\s+LUFS", r.stderr, re.M)
    return round(float(m[-1]), 1) if m else None


def _rms_db(x):
    return 20 * np.log10(max(float(np.sqrt(np.mean(np.square(x)))), 1e-9))


def medir_loop(y, sr=SR):
    """Mide el empalme (último muestreo con el primero) de una pista pensada para sonar en bucle.

    empalme_db: diferencia de nivel RMS entre los últimos y los primeros 0,5 s.
    salto: |último - primero| (máximo entre canales) y clic: el salto pasa de 3 veces el paso máximo
    de las muestras vecinas al empalme (±10 ms), o de un piso audible. Se usa la mediana y no el máximo: un hi-hat
    pegado al empalme subiría el máximo y taparía un salto real. silencio: alguna de las dos ventanas está bajo -50 dBFS.
    """
    y = np.asarray(y, dtype=np.float64)
    if y.ndim == 1:
        y = y[:, None]
    v = max(1, int(VENTANA_EMPALME_S * sr))
    nivel_fin, nivel_ini = _rms_db(y[-v:]), _rms_db(y[:v])
    empalme = abs(nivel_fin - nivel_ini)
    salto, clic = 0.0, False
    cerca = int(0.01 * sr)
    for c in range(y.shape[1]):
        s = abs(y[0, c] - y[-1, c])
        # paso típico (mediana) entre muestras vecinas a cada lado del empalme, sin contar el propio salto
        local = float(np.median(np.abs(np.concatenate([np.diff(y[-cerca:, c]), np.diff(y[:cerca, c])]))))
        salto = max(salto, s)
        clic = clic or s > max(PISO_CLIC, FACTOR_CLIC * local)
    return {
        "empalme_db": round(float(empalme), 2),
        "salto": round(float(salto), 5),
        "clic": bool(clic),
        "silencio": bool(min(nivel_fin, nivel_ini) < PISO_NIVEL_DB),
    }


def hacer_loop(y, sr=SR, cruce_s=2.0):
    """Cierra un loop mezclando el final con el principio (potencia constante) y quitando ese tramo del inicio.

    La pista resultante dura `cruce_s` menos; su última muestra es continua con la primera.
    """
    y = np.asarray(y, dtype=np.float64)
    n = int(cruce_s * sr)
    if len(y) < 4 * n:
        raise ValueError("pista demasiado corta para cerrar el loop")
    t = np.linspace(0.0, np.pi / 2, n)
    sale, entra = np.cos(t), np.sin(t)
    if y.ndim == 2:
        sale, entra = sale[:, None], entra[:, None]
    mezcla = y[-n:] * sale + y[:n] * entra
    return np.concatenate([y[n:-n], mezcla]).astype(np.float32)


def _fecha_valida(f):
    try:
        datetime.date.fromisoformat(f)
        return True
    except (TypeError, ValueError):
        return False


def verificar_entrada(e, carpeta):
    """Devuelve (errores, mediciones) de una entrada de `musica.json`. Sin errores = entra al banco."""
    errs = []
    for c in CAMPOS:
        if e.get(c) in (None, ""):
            errs.append(f"falta {c}")
    if "semilla" in e and type(e["semilla"]) is not int:
        errs.append("semilla debe ser un entero")
    if e.get("fecha") and not _fecha_valida(e["fecha"]):
        errs.append("fecha debe ser AAAA-MM-DD")
    if e.get("tipo") not in (None, "", "cama", "cortina"):
        errs.append(f"tipo desconocido: {e['tipo']}")
    if e.get("licencia_codigo") and not licencia_comercial(e["licencia_codigo"]):
        errs.append(f"licencia_codigo no permite uso comercial: {e['licencia_codigo']}")
    if e.get("licencia_pesos") and not licencia_comercial(e["licencia_pesos"]):
        errs.append(f"licencia_pesos no permite uso comercial: {e['licencia_pesos']} (no entra al banco)")

    med = {}
    ruta = None if not e.get("archivo") else (carpeta / e["archivo"])
    if ruta is None:
        return errs, med
    if not ruta.exists():
        errs.append(f"archivo no existe: {e['archivo']}")
        return errs, med
    try:
        y = decodificar(ruta)
    except ValueError as ex:
        errs.append(str(ex))
        return errs, med
    dur = len(y) / SR
    med["duracion_s"] = round(dur, 2)
    med["lufs"] = lufs_integrado(ruta)
    med["pico"] = round(float(np.max(np.abs(y))), 3)
    lo, hi = (CAMA_MIN_S, CAMA_MAX_S) if e.get("tipo") == "cama" else (CORTINA_MIN_S, CORTINA_MAX_S)
    if e.get("tipo") in ("cama", "cortina") and not lo <= dur <= hi:
        errs.append(f"duración {dur:.1f} s fuera de {lo:g}-{hi:g} s")
    if med["pico"] >= 1.0:
        errs.append("la pista recorta (pico de 0 dBFS)")
    if e.get("tipo") == "cama":
        lp = medir_loop(y)
        med.update(lp)
        if lp["empalme_db"] >= EMPALME_MAX_DB:
            errs.append(f"empalme del loop con {lp['empalme_db']} dB de diferencia (máx. {EMPALME_MAX_DB})")
        if lp["silencio"]:
            errs.append(f"silencio en el empalme (ventana bajo {PISO_NIVEL_DB:g} dBFS)")
        if lp["clic"]:
            errs.append(f"clic en el empalme del loop (salto de {lp['salto']})")
    return errs, med
