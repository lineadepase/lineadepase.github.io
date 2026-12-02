import csv
import io
import unittest

from herramientas.futpythontrader import DatasetError, validate_csv


FIELDS = [
    "Id_Game", "Country", "League", "Season", "Date", "Status", "Round",
    "Home", "Away", "Goals_H_FT", "Goals_A_FT", "xG_H", "xG_A",
    "Shots_H", "Shots_A", "Possession_H", "Possession_A",
]


def sample(rows=None):
    rows = rows or [{
        "Id_Game": "fixture-1", "Country": "Spain", "League": "Primera RFEF - Group 2",
        "Season": "2026/2027", "Date": "2026-08-29", "Status": "complete", "Round": "1",
        "Home": "Team A", "Away": "Team B", "Goals_H_FT": "1", "Goals_A_FT": "0",
        "xG_H": "1.1", "xG_A": "0.7", "Shots_H": "7", "Shots_A": "4",
        "Possession_H": "55", "Possession_A": "45",
    }]
    buffer = io.StringIO(newline="")
    writer = csv.DictWriter(buffer, fieldnames=FIELDS)
    writer.writeheader()
    writer.writerows(rows)
    return buffer.getvalue().encode("utf-8")


class FutPythonTraderValidationTests(unittest.TestCase):
    def test_accepts_expected_dataset_and_reports_checksum(self):
        result = validate_csv(sample())
        self.assertEqual(result["rows"], 1)
        self.assertEqual(result["max_round"], 1)
        self.assertEqual(len(result["sha256"]), 64)

    def test_rejects_html_login_page(self):
        with self.assertRaisesRegex(DatasetError, "Faltan columnas"):
            validate_csv(b"<!doctype html><title>Login</title>")

    def test_rejects_wrong_season(self):
        row = next(csv.DictReader(io.StringIO(sample().decode())))
        row["Season"] = "2025/2026"
        with self.assertRaisesRegex(DatasetError, "otra temporada"):
            validate_csv(sample([row]))

    def test_rejects_duplicate_fixture_id(self):
        row = next(csv.DictReader(io.StringIO(sample().decode())))
        other = dict(row, Date="2026-09-05", Round="2")
        with self.assertRaisesRegex(DatasetError, "repetido"):
            validate_csv(sample([row, other]))


if __name__ == "__main__":
    unittest.main()
