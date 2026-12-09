import json
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from linea2_actualidad import upcoming_copa


ROOT = Path(__file__).resolve().parents[2]


class UpcomingCopaTests(unittest.TestCase):
    def test_next_fixture_is_separate_and_links_to_official_schedule_notice(self):
        markup = upcoming_copa(ROOT)
        self.assertIn("FC Barcelona visita el Ibercaja Estadio", markup)
        self.assertIn('datetime="2026-12-15T21:00:00+01:00"', markup)
        self.assertIn("martes 15 de diciembre", markup.lower())
        self.assertIn("https://www.realzaragoza.com/noticias/el-fc-barcelona-sera-el-rival", markup)
        self.assertIn("DIECISEISAVOS", markup)

    def test_incomplete_or_unexpected_fixture_is_stopped_for_review(self):
        data = json.loads((ROOT / "datos/copa/real-zaragoza-barcelona-20261215.json").read_text(encoding="utf-8"))
        data["hora"] = "20:00"
        with TemporaryDirectory() as temp:
            root = Path(temp)
            (root / "datos/copa").mkdir(parents=True)
            (root / "datos/copa/real-zaragoza-barcelona-20261215.json").write_text(json.dumps(data), encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "requieren revisión"):
                upcoming_copa(root)


if __name__ == "__main__":
    unittest.main()
