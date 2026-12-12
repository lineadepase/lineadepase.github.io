import hashlib
import json
from pathlib import Path
import sys
import tempfile
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from auditar_publicacion import (audit_chart_captions, audit_names, audit_quarantine,
                                 audit_visual_records, audit_zaragoza_area,
                                 latest_result_publication)


class AuditoriaPublicacion(unittest.TestCase):
    def test_la_previa_futura_no_desplaza_el_ultimo_resultado_destacado(self):
        preview = ({"jornada": 16, "fecha_publicacion": "2026-12-10"}, Path("previa.html"), Path("previa.webp"))
        result = ({"jornada": 15, "fecha_actualizacion": "2026-12-08", "resultado_confirmado": {}},
                  Path("resultado.html"), Path("resultado.webp"))
        self.assertEqual(latest_result_publication([preview, result]), result)

    def test_pies_de_graficas_son_explicativos_y_no_genericos(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            page = root / "datalab/index.html"
            page.parent.mkdir()
            page.write_text(
                '<figure><img src="/assets/graficos/x.png" alt="Gráfico">'
                '<figcaption>El eje horizontal muestra los tiros por partido.</figcaption></figure>',
                encoding="utf-8")
            checked, issues = audit_chart_captions(root)
            self.assertEqual((checked, issues), (1, []))
            page.write_text(
                '<figure><img src="/assets/graficos/x.png" alt="Gráfico">'
                '<figcaption>Gráfico del análisis del grupo.</figcaption></figure>',
                encoding="utf-8")
            checked, issues = audit_chart_captions(root)
            self.assertEqual(checked, 1)
            self.assertTrue(any("fórmula genérica" in issue for issue in issues))
            page.write_text('<figure><img src="/graficos/x.png" alt="Gráfico"></figure>', encoding="utf-8")
            _, issues = audit_chart_captions(root)
            self.assertTrue(any("carece de pie explicativo" in issue for issue in issues))

    def test_accesos_en_orden_y_plantilla_de_resultado_compartida_con_inicio(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            page = root / "zaragoza/index.html"
            page.parent.mkdir()
            image = root / "resultado.webp"
            image.write_bytes(b"plantilla")
            page.write_text(
                '<nav class="page-index"><a href="/zaragoza/#zaragoza-forma">Rendimiento por jornada</a>'
                '<a href="/zaragoza/#jugador-mes">Jugador del mes</a></nav>'
                '<figure><img src="/resultado.webp" alt="Resultado"></figure>', encoding="utf-8")
            self.assertEqual(audit_zaragoza_area(root, {"imagen": "resultado.webp"}, image), [])
            page.write_text(
                '<nav><a href="/zaragoza/#jugador-mes">Jugador del mes</a>'
                '<a href="/zaragoza/#zaragoza-forma">Rendimiento por jornada</a></nav>', encoding="utf-8")
            issues = audit_zaragoza_area(root, {"imagen": "resultado.webp"}, image)
            self.assertTrue(any("deben empezar" in issue for issue in issues))
            self.assertTrue(any("falta la imagen" in issue for issue in issues))

    def test_nombre_area_tarjeta_y_menciones_visibles_del_club(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            area = root / "zaragoza/index.html"
            area.parent.mkdir()
            area.write_text(
                '<title>Real Zaragoza · Línea de pase</title><h1>Real Zaragoza</h1>'
                '<a href="/zaragoza/">Real Zaragoza</a><script>El Zaragoza</script>'
                '<p>El Zaragoza Club Deportivo antecedió al Real Zaragoza.</p>', encoding="utf-8")
            home = root / "index.html"
            home.write_text('<h3><a href="/zaragoza/">Real Zaragoza →</a></h3>', encoding="utf-8")
            pages, issues = audit_names(root)
            self.assertEqual(pages, 2)
            self.assertEqual(issues, [])
            home.write_text('<h3><a href="/zaragoza/">Zaragoza</a></h3><p>El Zaragoza ganó.</p>', encoding="utf-8")
            _, issues = audit_names(root)
            self.assertTrue(any("rótulo incompleto" in issue for issue in issues))
            self.assertTrue(any("el/del/al Zaragoza" in issue for issue in issues))

    def test_registros_de_imagenes_y_hashes_verificados(self):
        with tempfile.TemporaryDirectory() as release_tmp, tempfile.TemporaryDirectory() as source_tmp:
            release, source = Path(release_tmp), Path(source_tmp)
            (release / "documentacion").mkdir()
            (release / "museum-original.jpg").write_bytes(b"origen")
            (release / "museum.webp").write_bytes(b"web")
            (release / "documentacion/museo-imagenes.json").write_text(json.dumps({
                "imagenes": [{"titulo": "Pieza", "autor": "Autora", "licencia": "CC BY 4.0",
                              "alcance": "Atribución", "archivo_original": "museum-original.jpg",
                              "archivo_web": "museum.webp", "adaptacion": "WebP", "fuente": "https://example.test"}]
            }), encoding="utf-8")
            registry = source / "analisis/real-zaragoza/plantilla-resultado"
            asset = registry / "recursos/escudos/equipo.png"
            asset.parent.mkdir(parents=True)
            asset.write_bytes(b"escudo verificado")
            (registry / "equipos.json").write_text(json.dumps({"equipos": {"x": {"escudo": {
                "archivo": "recursos/escudos/equipo.png", "sha256": hashlib.sha256(asset.read_bytes()).hexdigest(),
                "fuente": "https://example.test", "licencia": "Uso identificativo", "consultado": "2026-12-09",
                "verificado": True
            }}}}), encoding="utf-8")
            counts, issues = audit_visual_records(release, source)
            self.assertEqual(counts, {"museum": 1, "match_resources": 1})
            self.assertEqual(issues, [])
            asset.write_bytes(b"cambio")
            _, issues = audit_visual_records(release, source)
            self.assertTrue(any("SHA-256 distinto" in issue for issue in issues))

    def test_cuarentena_sin_sitemap_enlaces_ni_recursos_residuales(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            routes = ("proyectos/espana-eurocopa-redes/", "proyectos/liga-f-perfiles/", "proyectos/liga-f-xt/")
            for route in routes:
                page = root / route / "index.html"
                page.parent.mkdir(parents=True)
                page.write_text('<meta name="robots" content="noindex,nofollow">', encoding="utf-8")
            (root / "sitemap.xml").write_text('<urlset></urlset>', encoding="utf-8")
            count, issues = audit_quarantine(root)
            self.assertEqual(count, 3)
            self.assertEqual(issues, [])
            (root / "sitemap.xml").write_text(
                '<urlset>proyectos/liga-f-xt/</urlset>', encoding="utf-8")
            _, issues = audit_quarantine(root)
            self.assertTrue(any("aparece en sitemap" in issue for issue in issues))


if __name__ == "__main__":
    unittest.main()
