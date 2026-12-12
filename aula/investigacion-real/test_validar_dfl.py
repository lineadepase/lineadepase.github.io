"""Comprobaciones aisladas para el lector de eventos oficiales DFL."""

from __future__ import annotations

import tempfile
import unittest
import xml.etree.ElementTree as ET
from datetime import datetime
from pathlib import Path

import numpy as np

import validar_dfl


class PruebasLectorDFL(unittest.TestCase):
    """Comprueba la selección de pases y la orientación sin archivos reales."""

    def escribir_xml(self, carpeta: Path) -> Path:
        """Crea un partido mínimo con cambio de lado al descanso."""
        raiz = ET.Element("PutDataRequest")
        ET.SubElement(raiz, "Event", {
            "EventTime": "2023-01-01T12:00:00+00:00",
            "X-Position": "52.5", "Y-Position": "34",
        })
        ET.SubElement(raiz[-1], "KickOff", {
            "GameSection": "firstHalf", "TeamLeft": "A", "TeamRight": "B",
        })
        eventos = [
            ("12:01:00", "A", "25", "17", "successfullyCompleted"),
            ("12:02:00", "B", "80", "51", "unsuccessful"),
            ("12:45:00", "B", "25", "17", "successful"),
            ("12:46:00", "A", "80", "51", "successfullyCompleted"),
            ("12:47:00", "A", "25", "17", "unknown"),
            ("12:48:00", "C", "25", "17", "successful"),
        ]
        for hora, equipo, x, y, evaluacion in eventos:
            evento = ET.SubElement(raiz, "Event", {
                "EventTime": f"2023-01-01T{hora}+00:00",
                "X-Position": x,
                "Y-Position": y,
            })
            juego = ET.SubElement(evento, "Play", {"Team": equipo, "Evaluation": evaluacion})
            ET.SubElement(juego, "Pass")
        segundo = ET.SubElement(raiz, "Event", {
            "EventTime": "2023-01-01T12:30:00+00:00",
            "X-Position": "52.5", "Y-Position": "34",
        })
        ET.SubElement(segundo, "KickOff", {
            "GameSection": "secondHalf", "TeamLeft": "B", "TeamRight": "A",
        })
        ruta = carpeta / "eventos.xml"
        ET.ElementTree(raiz).write(ruta, encoding="utf-8", xml_declaration=True)
        return ruta

    def test_refleja_coordenadas_al_cambiar_el_equipo_de_lado(self) -> None:
        with tempfile.TemporaryDirectory() as temporal:
            carpeta = Path(temporal)
            eventos = self.escribir_xml(carpeta)
            info = {"id": "JTEST", "competicionId": "DFL-COM-000001", "largo": 105.0, "ancho": 68.0}

            pases, resumen = validar_dfl.leer_pases(eventos, info)

        self.assertEqual(len(pases), 4)
        for pase in pases:
            self.assertAlmostEqual(pase["x"], 100 * 25 / 105, places=6)
            self.assertAlmostEqual(pase["y"], 100 * 17 / 68, places=6)
        self.assertEqual([pase["objetivo"] for pase in pases], [1, 0, 1, 1])
        self.assertEqual(resumen["sin_etiqueta_reconocida"], 1)
        self.assertEqual(resumen["equipo_sin_orientacion"], 1)
        self.assertEqual(resumen["pases_incluidos"], 4)

    def test_el_protocolo_coincide_con_la_huella_fijada(self) -> None:
        self.assertEqual(validar_dfl.comprobar_protocolo(), validar_dfl.PROTOCOLO_SHA256)

    def test_sensibilidad_recalcula_media_igualitaria_y_omite_un_partido_cada_vez(self) -> None:
        resultado = validar_dfl.diagnostico_peso_por_partido({
            "A": {"pases": 100, "modelo": 0.10, "referenciaPorZona": 0.12},
            "B": {"pases": 300, "modelo": 0.20, "referenciaPorZona": 0.21},
            "C": {"pases": 200, "modelo": 0.15, "referenciaPorZona": 0.16},
        })

        self.assertAlmostEqual(resultado["mediaConElMismoPesoPorPartido"]["brierModelo"], 0.15)
        self.assertAlmostEqual(resultado["mediaConElMismoPesoPorPartido"]["brierReferencia"], 0.16333333333333333)
        self.assertEqual(len(resultado["diferenciaBrierPonderadaAlOmitirCadaPartido"]), 3)
        self.assertEqual(resultado["rangoDiferenciaAlOmitirUnPartido"]["omisionesConMenorBrierDeModelo"], 3)

    def test_sensibilidad_exige_dos_partidos(self) -> None:
        with self.assertRaises(ValueError):
            validar_dfl.diagnostico_peso_por_partido({
                "A": {"pases": 1, "modelo": 0.1, "referenciaPorZona": 0.2},
            })

    def test_calibracion_resume_tramos_fijos_y_conserva_el_extremo_uno(self) -> None:
        resultado = validar_dfl.diagnostico_calibracion(
            np.asarray([0, 1, 1, 1]), np.asarray([0.1, 0.9, 0.8, 1.0]), tramos=5
        )

        self.assertEqual(resultado["pases"], 4)
        self.assertAlmostEqual(resultado["probabilidadMediaPredicha"], 0.7)
        self.assertAlmostEqual(resultado["tasaObservada"], 0.75)
        self.assertEqual(sum(fila["pases"] for fila in resultado["porTramo"]), 4)
        self.assertEqual(resultado["porTramo"][-1]["hasta"], 1.0)
        self.assertIn("siete partidos", resultado["nota"])

    def test_calibracion_rechaza_probabilidades_invalidas_o_muestras_vacias(self) -> None:
        with self.assertRaises(ValueError):
            validar_dfl.diagnostico_calibracion(np.asarray([]), np.asarray([]))
        with self.assertRaises(ValueError):
            validar_dfl.diagnostico_calibracion(np.asarray([1]), np.asarray([1.2]))


if __name__ == "__main__":
    unittest.main()
