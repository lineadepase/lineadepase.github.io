import json
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import preparar_partido as preparar


class PreparacionPartido(unittest.TestCase):
    def test_previa_usa_su_plantilla_oficial_y_salida_indicada(self):
        command = preparar.build_command("previa", Path("datos/partido.json"), Path("salida"), proof=True)
        self.assertIn(str(preparar.PREVIEW_GENERATOR), command)
        self.assertIn("--prueba", command)
        self.assertIn("--salida", command)

    def test_resultado_liga_delega_en_la_generacion_con_plantilla_integrada(self):
        command = preparar.build_command("resultado-liga", None, Path("salida"))
        self.assertIn(str(preparar.LEAGUE_RESULT_GENERATOR), command)
        self.assertNotIn("--prueba", command)
        with self.assertRaises(ValueError):
            preparar.build_command("resultado-liga", Path("partido.json"), Path("salida"))

    def test_cli_deja_manifiesto_y_siguientes_pasos_sin_publicar(self):
        with tempfile.TemporaryDirectory() as tmp:
            data = Path(tmp) / "partido.json"
            data.write_text("{}", encoding="utf-8")
            out = Path(tmp) / "paquete"
            with patch.object(preparar.subprocess, "run", return_value=type("R", (), {"returncode": 0})()) as run:
                result = preparar.main(["previa", "--datos", str(data), "--salida", str(out), "--prueba"])
            self.assertEqual(result, 0)
            run.assert_called_once()
            manifest = json.loads((out / "paquete-partido.json").read_text(encoding="utf-8"))
            self.assertFalse(manifest["publicado"])
            self.assertTrue(manifest["prueba"])
            self.assertTrue(any("datos/previas.json" in step for step in manifest["siguientes_pasos_web"]))

    def test_no_sobrescribe_una_entrega_previa(self):
        with tempfile.TemporaryDirectory() as tmp:
            data = Path(tmp) / "partido.json"
            data.write_text("{}", encoding="utf-8")
            out = Path(tmp) / "paquete"
            out.mkdir()
            (out / "resultado.png").write_bytes(b"reserva")
            with self.assertRaises(SystemExit):
                preparar.main(["resultado", "--datos", str(data), "--salida", str(out)])
            self.assertEqual((out / "resultado.png").read_bytes(), b"reserva")


if __name__ == "__main__":
    unittest.main()
