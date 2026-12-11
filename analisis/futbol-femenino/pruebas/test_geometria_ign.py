import json
from pathlib import Path
import sys
import unittest

from shapely.geometry import shape

CODE = Path(__file__).resolve().parents[1] / "codigo"
sys.path.insert(0, str(CODE))
import actualizar_geometria_ign as ign

ROOT = Path(__file__).resolve().parents[3]
GEOJSON = ROOT / "analisis/futbol-femenino/datos/entrada/comunidades.geojson"


class IgnGeometryTests(unittest.TestCase):
    def test_simplifies_without_invalidating_a_multipart_geometry(self):
        source = {
            "type": "MultiPolygon",
            "coordinates": [
                [[[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]]],
                [[[2, 0], [3, 0], [3, 1], [2, 1], [2, 0]]],
            ],
        }
        simplified = ign.simplify_geometry(source)
        self.assertEqual(simplified["type"], "MultiPolygon")
        self.assertTrue(shape(simplified).is_valid)
        self.assertAlmostEqual(shape(simplified).area, shape(source).area, places=5)

    def test_published_input_has_all_19_valid_regions_and_clear_attribution(self):
        data = json.loads(GEOJSON.read_text(encoding="utf-8"))
        codes = [feature["properties"]["cod_ccaa"] for feature in data["features"]]
        self.assertEqual(len(data["features"]), 19)
        self.assertEqual(len(set(codes)), 19)
        self.assertEqual(set(codes), {f"{n:02d}" for n in range(1, 20)})
        self.assertTrue(all(shape(feature["geometry"]).is_valid for feature in data["features"]))
        self.assertEqual(data["fuente_geometria"]["licencia"], "CC BY 4.0")
        self.assertIn("api-features.ign.es", data["fuente_geometria"]["url"])


if __name__ == "__main__":
    unittest.main()
