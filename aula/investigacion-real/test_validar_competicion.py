"""Pruebas pequeñas para las reglas fijadas de la validación externa."""

import hashlib
import sys
import tempfile
import unittest
import zipfile
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import validar_competicion as externa


class PruebasValidacionExterna(unittest.TestCase):
    def test_hash_del_protocolo_no_cambia(self):
        self.assertEqual(externa.comprobar_protocolo(), externa.PROTOCOLO_SHA256)

    def test_limites_de_zona_coinciden_con_el_protocolo(self):
        self.assertEqual(externa.zona_desde_x(33.332), "defensiva")
        self.assertEqual(externa.zona_desde_x(33.333), "media")
        self.assertEqual(externa.zona_desde_x(66.666), "media")
        self.assertEqual(externa.zona_desde_x(66.667), "ataque")

    def test_tasas_de_referencia_se_calculan_sobre_la_muestra_de_ajuste(self):
        X = np.asarray([[10, 0], [20, 0], [40, 0], [60, 0], [80, 0], [90, 0]], dtype=float)
        y = np.asarray([1, 0, 1, 1, 0, 1], dtype=np.int8)
        self.assertEqual(
            externa.tasa_por_zona(X, y),
            {"defensiva": 0.5, "media": 1.0, "ataque": 0.5},
        )

    def test_referencia_por_zona_asigna_solo_tasas_espanolas(self):
        zonas = np.asarray(["ataque", "defensiva", "media", "ataque"], dtype=object)
        tasas = {"defensiva": 0.75, "media": 0.8, "ataque": 0.6}
        np.testing.assert_array_equal(
            externa.probabilidades_por_zona(zonas, tasas),
            np.asarray([0.6, 0.75, 0.8, 0.6]),
        )

    def test_falla_si_no_hay_tasa_espanola_para_una_zona(self):
        with self.assertRaises(ValueError):
            externa.probabilidades_por_zona(np.asarray(["ataque"], dtype=object), {"media": 0.8})

    def test_diagnostico_de_calibracion_compara_probabilidad_y_frecuencia_observada(self):
        y = np.asarray([1, 0, 1, 1], dtype=np.int8)
        modelo = np.asarray([0.8, 0.2, 0.6, 0.5])
        referencia = np.asarray([0.5, 0.5, 0.8, 0.7])
        diagnostico = externa.diagnostico_calibracion(y, modelo, referencia)
        self.assertEqual(diagnostico["pases"], 4)
        self.assertAlmostEqual(diagnostico["tasaAciertoObservada"], 0.75)
        self.assertAlmostEqual(diagnostico["probabilidadMediaModelo"], 0.525)
        self.assertAlmostEqual(diagnostico["diferenciaModeloPuntosPorcentuales"], -22.5)
        self.assertEqual(len(diagnostico["tramosFiabilidadModelo"]), 3)

    def test_resumen_por_partido_cuenta_comparaciones_y_empates(self):
        ids = np.asarray([1, 1, 2, 2], dtype=np.int64)
        y = np.asarray([1, 0, 1, 1], dtype=np.int8)
        modelo = np.asarray([0.8, 0.2, 0.6, 0.5])
        referencia = np.asarray([0.8, 0.2, 0.8, 0.7])
        resumen = externa.variacion_por_partido(ids, y, modelo, referencia)
        self.assertEqual(resumen["partidos"], 2)
        self.assertEqual(resumen["modeloMenorBrier"], 0)
        self.assertEqual(resumen["referenciaMenorBrier"], 1)
        self.assertEqual(resumen["empate"], 1)
        self.assertEqual(resumen["porcentajePartidosModeloMenorBrier"], 0)

    def test_extraccion_local_verifica_tamano_y_huella(self):
        contenido = b'{"ejemplo":true}'
        especificacion = {
            "nombre": "events_England.json",
            "bytes": len(contenido),
            "sha256": hashlib.sha256(contenido).hexdigest(),
        }
        with tempfile.TemporaryDirectory() as temporal:
            carpeta = Path(temporal)
            zip_path = carpeta / "eventos.zip"
            with zipfile.ZipFile(zip_path, "w") as archivo:
                archivo.writestr(especificacion["nombre"], contenido)
            extraido = externa.extraer_miembro_verificado(zip_path, especificacion, carpeta)
            self.assertEqual(extraido.read_bytes(), contenido)

    def test_extraccion_detiene_un_archivo_con_huella_incorrecta(self):
        contenido = b'{"ejemplo":true}'
        especificacion = {
            "nombre": "events_England.json",
            "bytes": len(contenido),
            "sha256": "0" * 64,
        }
        with tempfile.TemporaryDirectory() as temporal:
            carpeta = Path(temporal)
            zip_path = carpeta / "eventos.zip"
            with zipfile.ZipFile(zip_path, "w") as archivo:
                archivo.writestr(especificacion["nombre"], contenido)
            with self.assertRaises(RuntimeError):
                externa.extraer_miembro_verificado(zip_path, especificacion, carpeta)
            self.assertFalse((carpeta / especificacion["nombre"]).exists())


if __name__ == "__main__":
    unittest.main()
