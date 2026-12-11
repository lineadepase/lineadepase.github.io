import sys
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import auditar_recursos_visuales as audit_visuals


class VisualResourceAuditTests(unittest.TestCase):
    def test_detecta_referencias_html_css_y_errores_reales(self):
        with TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "assets").mkdir()
            (root / "assets" / "ok.svg").write_text("<svg/>", encoding="utf-8")
            (root / "assets" / "site.css").write_text(".ok{background:url(/assets/ok.svg)} .missing{background:url(nope.svg)}", encoding="utf-8")
            (root / "index.html").write_text('''<!doctype html><figure><img src="/assets/ok.svg" alt="Gráfico correcto"><figcaption>Pie explicativo.</figcaption></figure>
              <img src="/assets/missing.jpg"><div aria-hidden="true"><img src="/assets/decorative.svg" alt=""></div>''', encoding="utf-8")
            report = audit_visuals.audit(root)

        self.assertEqual(report["resumen"]["paginas_html"], 1)
        self.assertEqual(report["resumen"]["archivos_visuales_unicos"], 4)
        self.assertEqual(report["resumen"]["referencias_visuales"], 5)
        self.assertEqual(report["resumen"]["figuras_sin_pie"], 0)
        self.assertEqual(report["resumen"]["imagenes_alt_pendientes"], 1)
        self.assertEqual(report["resumen"]["archivos_locales_ausentes"], 3)

    def test_ignora_dominio_remoto_y_acepta_decoracion_aria_hidden(self):
        with TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "index.html").write_text('''<img src="https://example.org/foto.jpg" alt="Foto">
              <figure aria-hidden="true"><img src="missing.svg" alt=""><figcaption>Decorativa</figcaption></figure>''', encoding="utf-8")
            report = audit_visuals.audit(root)

        self.assertEqual(report["resumen"]["archivos_visuales_unicos"], 1)
        self.assertEqual(report["resumen"]["archivos_locales_ausentes"], 1)
        self.assertEqual(report["resumen"]["imagenes_alt_pendientes"], 0)

    def test_clasifica_recursos_del_sitio_sin_asumir_licencias(self):
        cases = {
            "assets/real-zaragoza-escudo-96.png": "marca de tercero",
            "assets/fotos/historia-zaragoza/fundacion-1932.svg": "ilustración o diagrama",
            "proyectos/ml-tabla/probabilidad-top5.svg": "gráfico estadístico",
            "assets/angel-marqueta.webp": "retrato personal",
            "aula/share-card.png": "gráfico editorial propio",
        }
        for path, expected in cases.items():
            with self.subTest(path=path):
                self.assertEqual(audit_visuals._rights_bucket(path)[0], expected)


if __name__ == "__main__":
    unittest.main()
