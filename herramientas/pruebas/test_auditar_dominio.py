import sys
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from auditar_dominio import FetchResult, audit_domain


HOST = "example.test"
BASE = f"https://{HOST}/"


def responses(*, extra_url="", canonical=None, robots="", status=200, h1="Una prueba"):
    canonical = canonical or BASE
    robots = robots or f"User-agent: *\nAllow: /\nSitemap: {BASE}sitemap.xml\n"
    urls = [BASE, f"{BASE}museo/"]
    if extra_url:
        urls.append(extra_url)
    sitemap = "<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">" + "".join(
        f"<url><loc>{url}</loc></url>" for url in urls
    ) + "</urlset>"
    home = f"""<!doctype html><html><head><title>Una página de prueba</title>
      <link rel="canonical" href="{canonical}">
      <meta name="description" content="Descripción de prueba">
      <meta name="robots" content="index,follow">
      <meta property="og:image" content="{BASE}assets/portada.png">
      </head><body><main><h1>{h1}</h1></main></body></html>"""
    return {
        BASE: FetchResult(status, BASE, "text/html; charset=utf-8", home.encode(), 10.0),
        f"{BASE}sitemap.xml": FetchResult(200, f"{BASE}sitemap.xml", "application/xml", sitemap.encode(), 4.0),
        f"{BASE}robots.txt": FetchResult(200, f"{BASE}robots.txt", "text/plain", robots.encode(), 2.0),
        **{url: FetchResult(200, url, "text/html", b"ok", 3.0) for url in urls[1:]},
    }


class AuditorDominioTests(unittest.TestCase):
    def test_dominio_correcto_incluye_metricas_basicas(self):
        fixture = responses()
        report = audit_domain(BASE, fetcher=lambda url, timeout: fixture[url])
        self.assertTrue(report["ok"], report["issues"])
        self.assertEqual(report["metrics"]["sitemap_urls"], 2)
        self.assertEqual(report["metrics"]["h1"], "Una prueba")
        self.assertEqual(report["metrics"]["home_html_bytes"], len(fixture[BASE].body))

    def test_rechaza_canonical_o_meta_de_inicio_incorrectos(self):
        fixture = responses(canonical="https://otro.example/")
        report = audit_domain(BASE, fetcher=lambda url, timeout: fixture[url])
        self.assertFalse(report["checks"]["canonical"])
        fixture = responses(h1="")
        fixture[BASE] = FetchResult(200, BASE, "text/html", b"<title>T</title><h1></h1><h1>Dos</h1>", 1.0)
        report = audit_domain(BASE, fetcher=lambda url, timeout: fixture[url])
        self.assertFalse(report["checks"]["one_h1"])

    def test_rechaza_rutas_statsbomb_en_sitemap(self):
        fixture = responses(extra_url=f"{BASE}proyectos/liga-f-xt/")
        report = audit_domain(BASE, fetcher=lambda url, timeout: fixture[url])
        self.assertFalse(report["checks"]["statsbomb_quarantine"])
        self.assertTrue(any("StatsBomb" in issue for issue in report["issues"]))

    def test_sitemap_debe_conservar_el_origen_y_puerto_https(self):
        fixture = responses(extra_url=f"https://{HOST}:8443/privada/")
        report = audit_domain(BASE, fetcher=lambda url, timeout: fixture[url])
        self.assertFalse(report["checks"]["sitemap_same_origin_https"])

    def test_detecta_html_inicial_excesivo(self):
        fixture = responses()
        fixture[BASE] = FetchResult(200, BASE, "text/html", fixture[BASE].body + b" " * (300 * 1024), 1.0)
        report = audit_domain(BASE, fetcher=lambda url, timeout: fixture[url])
        self.assertFalse(report["checks"]["home_html_budget"])
        self.assertTrue(any("presupuesto" in issue for issue in report["issues"]))

    def test_comprueba_respuestas_de_todas_las_rutas_solo_si_se_solicita(self):
        fixture = responses()
        report = audit_domain(BASE, check_routes=True, fetcher=lambda url, timeout: fixture[url])
        self.assertTrue(report["checks"]["sitemap_routes_200"], report["issues"])
        fixture[BASE + "museo/"] = FetchResult(404, BASE + "museo/", "text/html", b"no", 3.0)
        report = audit_domain(BASE, check_routes=True, fetcher=lambda url, timeout: fixture[url])
        self.assertFalse(report["checks"]["sitemap_routes_200"])

    def test_compara_sitemap_de_candidata_y_detecta_rutas_publicas_ausentes(self):
        fixture = responses()
        with TemporaryDirectory() as temp:
            path = Path(temp) / "sitemap.xml"
            path.write_text("""<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
              <url><loc>https://example.test/</loc></url>
              <url><loc>https://example.test/museo/</loc></url>
            </urlset>""", encoding="utf-8")
            report = audit_domain(BASE, candidate_sitemap=path, fetcher=lambda url, timeout: fixture[url])
            self.assertTrue(report["checks"]["candidate_preserves_live_routes"], report["issues"])
            path.write_text("""<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
              <url><loc>https://example.test/</loc></url>
            </urlset>""", encoding="utf-8")
            report = audit_domain(BASE, candidate_sitemap=path, fetcher=lambda url, timeout: fixture[url])
            self.assertFalse(report["checks"]["candidate_preserves_live_routes"])
            self.assertEqual(report["metrics"]["live_routes_missing_from_candidate"], ["/museo"])

    def test_exige_https(self):
        report = audit_domain("http://example.test/")
        self.assertFalse(report["ok"])
        self.assertFalse(report["checks"]["https"])


if __name__ == "__main__":
    unittest.main()
