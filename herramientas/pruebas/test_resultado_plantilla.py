import copy
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from PIL import Image

import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from generar_resultado_plantilla import render, validate


ROOT = Path(__file__).resolve().parents[2]


def record():
    return {
        "id": "real-zaragoza-burgos-2026-12-03",
        "estado": "finalizado",
        "fecha": "2026-12-03",
        "competicion": "Copa del Rey",
        "ronda": "Segunda eliminatoria",
        "estadio": "Ibercaja Estadio",
        "local": {"nombre": "Real Zaragoza", "escudo": "assets/real-zaragoza-escudo.png"},
        "visitante": {"nombre": "Burgos CF"},
        "marcador": {"local": 5, "visitante": 0},
        "goles": [
            {"equipo": "local", "autor": "Yussif Saidu", "minuto": 26},
            {"equipo": "local", "autor": "Pau Sans", "minuto": 33},
            {"equipo": "local", "autor": "Pau Sans", "minuto": 38},
            {"equipo": "local", "autor": "Yussif Saidu", "minuto": 54},
            {"equipo": "local", "autor": "Edu Espiau", "minuto": 75},
        ],
        "fuentes": [
            "https://www.realzaragoza.com/partidos/temporada-2026-2027-copa-del-rey-4-real-zaragoza-vs-burgos-cf-5246",
            "https://www.burgoscf.es/partidos/temporada-2026-2027-copa-del-rey-4-real-zaragoza-vs-burgos-cf-5246",
        ],
    }


class ResultadoPlantillaTests(unittest.TestCase):
    def test_no_genera_resultado_si_el_partido_sigue_programado_o_tiene_fecha_futura(self):
        invalid = copy.deepcopy(record())
        invalid["estado"] = "programado"
        with self.assertRaisesRegex(ValueError, "constar como finalizado"):
            validate(invalid)
        invalid = copy.deepcopy(record())
        from datetime import date, timedelta
        invalid["fecha"] = (date.today() + timedelta(days=1)).isoformat()
        with self.assertRaisesRegex(ValueError, "fecha es futura"):
            validate(invalid)

    def test_exige_dos_fuentes_y_goleadores_coherentes_con_el_marcador(self):
        invalid = copy.deepcopy(record())
        invalid["fuentes"][1] = "https://www.realzaragoza.com/noticias/cronica"
        with self.assertRaisesRegex(ValueError, "dos dominios"):
            validate(invalid)
        invalid = copy.deepcopy(record())
        invalid["goles"].pop()
        with self.assertRaisesRegex(ValueError, "goleador por cada gol"):
            validate(invalid)

    def test_acepta_el_dominio_oficial_del_aguilas_para_fuentes_independientes(self):
        match = copy.deepcopy(record())
        match["id"] = "real-zaragoza-aguilas-2026-12-07"
        match["fecha"] = "2026-12-07"
        match["competicion"] = "Primera Federación"
        match["ronda"] = "Jornada 15"
        match["visitante"] = {"nombre": "Águilas FC"}
        match["fuentes"] = [
            "https://www.realzaragoza.com/partidos/temporada-2026-2027-primera-federacion-15-real-zaragoza-vs-aguilas-4057",
            "https://www.aguilasfc.es/",
        ]
        self.assertIs(validate(match), match)

    def test_no_descarga_escudos_y_rechaza_rutas_fuera_del_repositorio(self):
        invalid = copy.deepcopy(record())
        invalid["local"]["escudo"] = "../../outside.png"
        with self.assertRaisesRegex(ValueError, "archivo local"):
            validate(invalid)

    def test_renderiza_pieza_y_tarjeta_sin_sobrescribir(self):
        with TemporaryDirectory() as temp:
            image_path = Path(temp) / "resultado.webp"
            card_path = Path(temp) / "resultado-card.webp"
            result, card = render(record(), image_path, card_path)
            with Image.open(result) as image:
                self.assertEqual(image.size, (1920, 1080))
                self.assertEqual(image.format, "WEBP")
            with Image.open(card) as image:
                self.assertEqual(image.size, (960, 540))
            with self.assertRaises(FileExistsError):
                render(record(), image_path, card_path)


if __name__ == "__main__":
    unittest.main()
