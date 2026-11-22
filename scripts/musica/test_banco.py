"""Pruebas de las reglas del banco de música (MM-04). Corren sin GPU ni ACE-Step:

  python3 -m unittest discover -s scripts/musica -p "test_*.py"
"""
import contextlib
import io
import json
import shutil
import subprocess
import sys
import tempfile
import unittest
import wave
from pathlib import Path

import numpy as np

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
import banco  # noqa: E402
import verificador as v  # noqa: E402

SR = 48000


def escribir_wav(ruta, y):
    pcm = (np.clip(y, -1, 1) * 32767).astype("<i2")
    with wave.open(str(ruta), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def cama_limpia(dur=100.0):
    """Mezcla de senos con ciclos enteros en `dur`: el final empalma con el principio sin salto."""
    t = np.arange(int(dur * SR)) / SR
    y = np.zeros_like(t)
    for f, a in [(55.0, 0.25), (110.0, 0.15), (220.0, 0.1), (330.0, 0.05)]:
        y += a * np.sin(2 * np.pi * f * t + 0.3)
    return y


def cama_con_clic(dur=100.0):
    """Dos parciales con ciclos no enteros en 100 s: el final no cae en la fase del inicio y hay un salto en el empalme."""
    t = np.arange(int(dur * SR)) / SR
    return 0.3 * np.cos(2 * np.pi * 220.005 * t) + 0.1 * np.sin(2 * np.pi * 331.0037 * t + 1.0)


def cama_con_escalon_de_nivel(dur=100.0):
    """Sin salto en el empalme, pero el final es 6 dB más bajo que el principio."""
    y = cama_limpia(dur)
    n = len(y)
    y[n - 2 * SR:] *= 0.5
    # los bordes entran y salen de cero para que no haya clic: solo diferencia de nivel
    y[-64:] *= np.linspace(1, 0, 64)
    y[:64] *= np.linspace(0, 1, 64)
    return y


def cama_ruido(dur=100.0):
    """Ruido filtrado (música sin ciclos exactos): el empalme crudo da un salto, pero el nivel es estable."""
    rng = np.random.default_rng(7)
    y = np.convolve(rng.normal(size=int(dur * SR) + 47), np.ones(48) / 48, mode="valid")
    return 0.5 * y / np.max(np.abs(y))


def cama_con_hihats(dur=100.0, salto=0.0):
    """Tono suave con hi-hats (ráfagas de ruido de 5 ms) y uno justo antes del empalme, a menos de 10 ms.
    Con `salto` el final queda `salto` por encima del principio: clic."""
    rng = np.random.default_rng(3)
    t = np.arange(int(dur * SR)) / SR
    y = 0.15 * np.sin(2 * np.pi * 220.0 * t)
    n = len(y)
    for inicio in list(range(int(0.25 * SR), n - SR, int(0.25 * SR))) + [n - int(0.008 * SR)]:
        fin = inicio + int(0.005 * SR)
        y[inicio:fin] += rng.uniform(-0.3, 0.3, fin - inicio)
    if salto:
        y[-int(0.002 * SR):] += salto
    return y


def entrada(**kw):
    e = {
        "id": "cama-01",
        "tipo": "cama",
        "archivo": "cama-01.wav",
        "descripcion": "noticiero sobrio",
        "bpm": 110,
        "semilla": 1234,
        "fecha": "2026-11-21",
        "modelo": "ACE-Step 1.5 turbo",
        "licencia_codigo": "MIT",
        "licencia_pesos": "MIT",
    }
    e.update(kw)
    return e


class Base(unittest.TestCase):
    def setUp(self):
        self.dir = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, self.dir, True)


class TestMedicion(Base):
    def test_MM04_empalme_limpio_sin_clic_y_menos_de_1_db(self):
        r = v.medir_loop(cama_limpia(), SR)
        self.assertLess(r["empalme_db"], 1.0)
        self.assertFalse(r["clic"])

    def test_MM04_detecta_clic_en_el_empalme(self):
        r = v.medir_loop(cama_con_clic(), SR)
        self.assertTrue(r["clic"])

    def test_MM04_detecta_empalme_de_mas_de_1_db(self):
        r = v.medir_loop(cama_con_escalon_de_nivel(), SR)
        self.assertGreater(r["empalme_db"], 1.0)

    def test_MM04_hacer_loop_quita_el_clic(self):
        y = cama_ruido()
        self.assertTrue(v.medir_loop(y, SR)["clic"])
        z = v.hacer_loop(y, SR, cruce_s=2.0)
        r = v.medir_loop(z, SR)
        self.assertFalse(r["clic"])
        self.assertLess(r["empalme_db"], 1.0)
        self.assertLess(len(z), len(y))


class TestLicencias(unittest.TestCase):
    def test_MM04_pesos_no_comerciales_no_entran(self):
        for lic in ["CC-BY-NC-4.0", "CC-BY-NC-SA-4.0", "Research-only", "non-commercial", "", None, "propietaria"]:
            self.assertFalse(v.licencia_comercial(lic), lic)

    def test_MM04_pesos_comerciales_entran(self):
        for lic in ["MIT", "Apache-2.0", "CC0-1.0", "CC-BY-4.0"]:
            self.assertTrue(v.licencia_comercial(lic), lic)


class TestEntrada(Base):
    def _wav(self, nombre, y):
        escribir_wav(self.dir / nombre, y)

    def test_MM04_cama_buena_pasa(self):
        self._wav("cama-01.wav", cama_limpia())
        errs, med = v.verificar_entrada(entrada(), self.dir)
        self.assertEqual(errs, [])
        self.assertAlmostEqual(med["duracion_s"], 100.0, places=1)

    def test_MM04_rechaza_cama_con_clic(self):
        self._wav("cama-01.wav", cama_con_clic())
        errs, _ = v.verificar_entrada(entrada(), self.dir)
        self.assertTrue(any("clic" in e for e in errs), errs)

    def test_MM04_rechaza_empalme_de_mas_de_1_db(self):
        self._wav("cama-01.wav", cama_con_escalon_de_nivel())
        errs, _ = v.verificar_entrada(entrada(), self.dir)
        self.assertTrue(any("empalme" in e for e in errs), errs)

    def test_MM04_rechaza_licencia_de_pesos_no_comercial(self):
        self._wav("cama-01.wav", cama_limpia())
        errs, _ = v.verificar_entrada(entrada(licencia_pesos="CC-BY-NC-4.0"), self.dir)
        self.assertTrue(any("licencia_pesos" in e for e in errs), errs)

    def test_MM04_rechaza_sin_semilla_fecha_o_licencias(self):
        self._wav("cama-01.wav", cama_limpia())
        for campo in ["semilla", "fecha", "licencia_codigo", "licencia_pesos"]:
            e = entrada()
            del e[campo]
            errs, _ = v.verificar_entrada(e, self.dir)
            self.assertTrue(any(campo in x for x in errs), (campo, errs))

    def test_MM04_rechaza_cama_fuera_de_90_a_120_s(self):
        self._wav("cama-01.wav", cama_limpia(60.0))
        errs, _ = v.verificar_entrada(entrada(), self.dir)
        self.assertTrue(any("duración" in e for e in errs), errs)

    def test_MM04_rechaza_archivo_inexistente(self):
        errs, _ = v.verificar_entrada(entrada(), self.dir)
        self.assertTrue(any("archivo" in e for e in errs), errs)

    def test_MM04_cortina_corta_pasa_y_larga_no(self):
        t = np.arange(int(4 * SR)) / SR
        y = 0.3 * np.sin(2 * np.pi * 440 * t) * np.exp(-t)
        self._wav("c.wav", y)
        e = entrada(id="cortina-01", tipo="cortina", archivo="c.wav")
        errs, _ = v.verificar_entrada(e, self.dir)
        self.assertEqual(errs, [])
        self._wav("c.wav", cama_limpia(30.0))
        errs, _ = v.verificar_entrada(e, self.dir)
        self.assertTrue(any("duración" in x for x in errs), errs)


class TestClicConTransitorios(unittest.TestCase):
    def test_MM04_hihats_sin_salto_no_dan_clic(self):
        self.assertFalse(v.medir_loop(cama_con_hihats(), SR)["clic"])

    def test_MM04_hihats_cerca_del_empalme_no_tapan_un_salto_de_0_1(self):
        r = v.medir_loop(cama_con_hihats(salto=0.1), SR)
        self.assertTrue(r["clic"], r)


class TestSilencioYTipos(Base):
    def test_MM04_rechaza_cama_en_silencio(self):
        escribir_wav(self.dir / "cama-01.wav", np.zeros(int(100 * SR)))
        errs, _ = v.verificar_entrada(entrada(), self.dir)
        self.assertTrue(any("silencio" in e for e in errs), errs)

    def test_MM04_semilla_booleana_no_es_entero(self):
        escribir_wav(self.dir / "cama-01.wav", cama_limpia())
        errs, _ = v.verificar_entrada(entrada(semilla=True), self.dir)
        self.assertTrue(any("semilla" in e for e in errs), errs)


class TestLicenciasDeGenerar(unittest.TestCase):
    def test_MM04_promover_exige_licencias_comerciales_de_codigo_y_pesos(self):
        self.assertTrue(banco.licencias_ok({"licencia_codigo": "MIT", "licencia_pesos": "MIT"}))
        self.assertFalse(banco.licencias_ok({"licencia_codigo": "MIT", "licencia_pesos": "CC-BY-NC-4.0"}))
        self.assertFalse(banco.licencias_ok({"licencia": "MIT"}))  # musica.json viejo, sin licencia de pesos


class TestAgregar(Base):
    def setUp(self):
        super().setUp()
        self.origen = self.dir / "gen"
        self.origen.mkdir()
        self.banco = self.dir / "musica.json"
        self.audio = self.dir / "audio"
        escribir_wav(self.dir / "base.wav", cama_ruido(100.0))
        self.meta = {"descripcion": "falsa", "bpm": 110, "modelo": "FALSO 1", "licencia_codigo": "MIT", "fecha": "2026-11-21",
                     "opciones": []}

    def opcion(self, n, semilla, pesos="MIT"):
        nombre = f"opcion-{n}.wav"
        shutil.copy(self.dir / "base.wav", self.origen / nombre)
        self.meta["opciones"].append({"archivo": nombre, "semilla": semilla, "licencia_pesos": pesos})

    def correr(self, tipo="cama", prefijo="cama-falsa"):
        (self.origen / "musica.json").write_text(json.dumps(self.meta))
        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            rc = banco.agregar(self.origen, tipo, prefijo, self.banco, self.audio)
        return rc, buf.getvalue()

    def entradas(self):
        return json.loads(self.banco.read_text())["entradas"]

    def test_MM04_agregar_descarta_pesos_no_comerciales(self):
        self.opcion(1, 11)
        self.opcion(2, 22, pesos="CC-BY-NC-4.0")
        _, salida = self.correr()
        self.assertEqual([e["semilla"] for e in self.entradas()], [11])
        self.assertIn("DESCARTADA", salida)
        self.assertEqual(len(list(self.audio.glob("*.mp3"))), 1)

    def test_MM04_agregar_dos_veces_no_duplica(self):
        self.opcion(1, 11)
        self.correr()
        rc, salida = self.correr()
        self.assertEqual(len(self.entradas()), 1)
        self.assertEqual(len(list(self.audio.glob("*.mp3"))), 1)
        self.assertIn("ya está", salida)
        self.assertEqual(rc, 0)

    def test_MM04_agregar_vuelve_a_medir_el_mp3_y_el_empalme_sigue_bajo_1_db(self):
        self.opcion(1, 11)
        self.correr()
        e = self.entradas()[0]
        self.assertTrue(e["archivo"].endswith(".mp3"))
        self.assertLess(e["medicion"]["empalme_db"], 1.0)
        lp = v.medir_loop(v.decodificar(self.audio / e["archivo"]), SR)
        self.assertLess(lp["empalme_db"], 1.0)
        self.assertFalse(lp["clic"])
        self.assertEqual(v.verificar_entrada(e, self.audio)[0], [])

    def test_MM04_agregar_no_pasa_del_maximo_de_camas(self):
        previas = [entrada(id=f"cama-x-{i}", semilla=100 + i, modelo="OTRO") for i in range(banco.CAMAS[1])]
        self.banco.write_text(json.dumps({"version": 1, "entradas": previas}))
        self.opcion(1, 11)
        _, salida = self.correr()
        self.assertEqual(len(self.entradas()), banco.CAMAS[1])
        self.assertIn("máx", salida)

    def test_MM04_agregar_sigue_con_las_demas_si_una_opcion_falla(self):
        self.opcion(1, 11)
        self.opcion(2, 22)
        self.meta["opciones"][0]["archivo"] = "no-existe.wav"
        rc, salida = self.correr()
        self.assertEqual([e["semilla"] for e in self.entradas()], [22])
        self.assertIn("ERROR", salida)
        self.assertEqual(rc, 1)

    def test_MM04_musica_json_se_escribe_atomico_sin_temporales(self):
        self.opcion(1, 11)
        self.correr()
        self.assertEqual([p.name for p in self.dir.glob("*.tmp")] + [p.name for p in self.dir.glob(".musica*")], [])
        json.loads(self.banco.read_text())


class TestCli(Base):
    def correr(self, banco, *extra):
        return subprocess.run(
            [sys.executable, str(AQUI / "banco.py"), "--verificar", "--banco", str(banco), "--carpeta", str(self.dir), *extra],
            capture_output=True, text=True,
        )

    def test_MM04_verificar_sale_1_con_cama_con_clic(self):
        escribir_wav(self.dir / "cama-01.wav", cama_con_clic())
        banco = self.dir / "musica.json"
        banco.write_text(json.dumps({"version": 1, "entradas": [entrada()]}))
        r = self.correr(banco)
        self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
        self.assertIn("clic", r.stdout)

    def test_MM04_verificar_sale_1_con_pesos_no_comerciales(self):
        escribir_wav(self.dir / "cama-01.wav", cama_limpia())
        banco = self.dir / "musica.json"
        banco.write_text(json.dumps({"version": 1, "entradas": [entrada(licencia_pesos="CC-BY-NC-4.0")]}))
        r = self.correr(banco)
        self.assertEqual(r.returncode, 1, r.stdout + r.stderr)

    def test_MM04_verificar_sale_0_con_cama_buena(self):
        escribir_wav(self.dir / "cama-01.wav", cama_limpia())
        banco = self.dir / "musica.json"
        banco.write_text(json.dumps({"version": 1, "entradas": [entrada()]}))
        r = self.correr(banco)
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)

    def test_MM04_completo_exige_4_a_6_camas_y_3_a_4_cortinas(self):
        banco = self.dir / "musica.json"
        banco.write_text(json.dumps({"version": 1, "entradas": []}))
        self.assertEqual(self.correr(banco).returncode, 0)
        self.assertEqual(self.correr(banco, "--completo").returncode, 1)


if __name__ == "__main__":
    unittest.main()
