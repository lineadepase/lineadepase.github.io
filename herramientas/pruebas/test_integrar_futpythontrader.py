import csv
import io
import json
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from integrar_metricas_futpythontrader import (
    IntegrationError, build_payload, standings_for_round, sync_results_and_standings,
)
from actualizar_futpythontrader import STEPS, run_update


FIELDS = [
    "Id_Game", "Country", "League", "Season", "Date", "Status", "Round", "Home", "Away",
    "Goals_H_FT", "Goals_A_FT", "xG_H", "xG_A", "Big_chances_H", "Big_chances_A",
    "Shots_H", "Shots_A", "Possession_H", "Possession_A", "Tackles_H_Completed",
    "Tackles_A_Completed", "Duels_won_H", "Duels_won_A", "Interceptions_H", "Interceptions_A",
    "Clearances_H", "Clearances_A", "Blocked_shots_H", "Blocked_shots_A",
    "Passes_in_final_third_H_Completed", "Passes_in_final_third_A_Completed",
    "Accurate_through_passes_H", "Accurate_through_passes_A", "Expected_assists_xA_H",
    "Expected_assists_xA_A", "Goalkeeper_saves_H", "Goalkeeper_saves_A",
]


def fixture(round_number, home="Zaragoza", away="Alcorcon"):
    return {
        "Id_Game": f"fixture-{round_number}", "Country": "Spain", "League": "Primera RFEF - Group 2",
        "Season": "2026/2027", "Date": f"2026-09-{round_number:02d}", "Status": "complete",
        "Round": str(round_number), "Home": home, "Away": away,
        "Goals_H_FT": "1", "Goals_A_FT": "0", "xG_H": "1.2", "xG_A": "0.4",
        "Big_chances_H": "2", "Big_chances_A": "1", "Shots_H": "7", "Shots_A": "4",
        "Possession_H": "60", "Possession_A": "40", "Tackles_H_Completed": "3",
        "Tackles_A_Completed": "2", "Duels_won_H": "10", "Duels_won_A": "8",
        "Interceptions_H": "5", "Interceptions_A": "7", "Clearances_H": "4", "Clearances_A": "9",
        "Blocked_shots_H": "1", "Blocked_shots_A": "2", "Passes_in_final_third_H_Completed": "45",
        "Passes_in_final_third_A_Completed": "22", "Accurate_through_passes_H": "3",
        "Accurate_through_passes_A": "1", "Expected_assists_xA_H": "0.6",
        "Expected_assists_xA_A": "0.2", "Goalkeeper_saves_H": "2", "Goalkeeper_saves_A": "1",
    }


def csv_bytes(rows):
    buffer = io.StringIO(newline="")
    writer = csv.DictWriter(buffer, fieldnames=FIELDS)
    writer.writeheader()
    writer.writerows(rows)
    return buffer.getvalue().encode("utf-8")


def comparator(rows):
    data = []
    for row in rows:
        for side, team, opponent, venue in (
            ("H", "Real Zaragoza", "Alcorcón", "Casa"),
            ("A", "Alcorcón", "Real Zaragoza", "Fuera"),
        ):
            data.append({
                "jornada": int(row["Round"]), "fecha": row["Date"], "equipo": team,
                "rival": opponent, "sede": venue,
                "goles_favor": float(row[f"Goals_{side}_FT"]),
                "xg": float(row[f"xG_{side}"]),
                "ocasiones_claras": float(row[f"Big_chances_{side}"]),
                "tiros": float(row[f"Shots_{side}"]),
                "posesion_pct": float(row[f"Possession_{side}"]),
            })
    return {"partidos": data}


class IntegrationTests(unittest.TestCase):
    def setUp(self):
        self.rows = [fixture(i) for i in range(1, 11)]

    def test_exports_aggregates_and_omits_match_rows(self):
        with TemporaryDirectory() as tmp:
            comparator_path = Path(tmp) / "comparator.json"
            comparator_path.write_text(json.dumps(comparator(self.rows)), encoding="utf-8")
            result = build_payload(csv_bytes(self.rows), comparator_path)
        self.assertEqual(result["registros_contrastados"], 20)
        self.assertEqual(result["partidos_completos"], 10)
        self.assertEqual(result["equipos"], 2)
        self.assertNotIn("partidos", result)
        zaragoza = next(row for row in result["resumenes"]
                        if row["equipo"] == "Real Zaragoza" and row["periodo"] == "ultimas5" and row["sede"] == "")
        self.assertEqual(zaragoza["partidos"], 5)
        self.assertEqual(zaragoza["entradas_completadas"], 3)
        self.assertEqual(zaragoza["xa"], 0.6)
        self.assertEqual(zaragoza["n_duelos_ganados"], 5)

    def test_sync_adds_only_a_complete_new_round_and_calculated_table(self):
        teams = [f"Team {n:02d}" for n in range(1, 21)]
        matches = []
        for round_number in (1, 2):
            for index in range(0, 20, 2):
                row = fixture(round_number, teams[index], teams[index + 1])
                row["Id_Game"] = f"{round_number}-{index}"
                row["Date"] = f"2026-09-{round_number:02d}"
                row["Home"] = teams[index]
                row["Away"] = teams[index + 1]
                row["Round"] = str(round_number)
                matches.append(row)
        with TemporaryDirectory() as tmp:
            tmp = Path(tmp)
            results_path, standings_path = tmp / "results.csv", tmp / "standings.csv"
            result_fields = ["jornada", "fecha", "local", "visitante", "goles_local", "goles_visitante", "fuente_url"]
            result_round_one = [
                {"jornada": 1, "fecha": row["Date"], "local": row["Home"], "visitante": row["Away"],
                 "goles_local": 1, "goles_visitante": 0, "fuente_url": "https://source.example"}
                for row in matches[:10]
            ]
            with results_path.open("w", encoding="utf-8-sig", newline="") as stream:
                writer = csv.DictWriter(stream, fieldnames=result_fields); writer.writeheader(); writer.writerows(result_round_one)
            standings_fields = ["tras_jornada", "posicion", "equipo", "pj", "g", "e", "p", "gf", "gc", "puntos", "fuente_url"]
            standings_round_one = standings_for_round(matches, 1)
            with standings_path.open("w", encoding="utf-8-sig", newline="") as stream:
                writer = csv.DictWriter(stream, fieldnames=standings_fields); writer.writeheader()
                writer.writerows({"tras_jornada": 1, **values, "equipo": team, "fuente_url": "https://source.example"}
                                 for team, values in standings_round_one.items())
            result = sync_results_and_standings(matches, results_path, standings_path)
            with results_path.open(encoding="utf-8-sig", newline="") as stream:
                results_after = list(csv.DictReader(stream))
            with standings_path.open(encoding="utf-8-sig", newline="") as stream:
                standings_after = list(csv.DictReader(stream))
        self.assertEqual(result["resultados_nuevos"], 10)
        self.assertEqual(result["clasificaciones_nuevas"], 20)
        self.assertEqual(result["jornada_actualizada"], 2)
        self.assertEqual(len(results_after), 20)
        self.assertEqual(len(standings_after), 40)

    def test_rejects_source_disagreement_before_export(self):
        mismatch = [dict(row) for row in self.rows]
        mismatch[0]["xG_H"] = "0.1"
        with TemporaryDirectory() as tmp:
            comparator_path = Path(tmp) / "comparator.json"
            comparator_path.write_text(json.dumps(comparator(self.rows)), encoding="utf-8")
            with self.assertRaisesRegex(IntegrationError, "Discrepancia"):
                build_payload(csv_bytes(mismatch), comparator_path)

    def test_update_runner_orders_download_validation_and_site_build(self):
        calls = []
        run_update(skip_download=True, runner=lambda command, **kwargs: calls.append((command, kwargs)))
        self.assertEqual([Path(call[0][1]).relative_to(Path(__file__).resolve().parents[2]).as_posix() for call in calls], list(STEPS[1:]))
        self.assertTrue(all(call[1]["check"] for call in calls))


if __name__ == "__main__":
    unittest.main()
