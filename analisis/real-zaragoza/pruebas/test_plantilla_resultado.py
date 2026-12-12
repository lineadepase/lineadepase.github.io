"""
Pruebas de la plantilla de resultados. No publican nada y escriben en carpetas temporales.

    python -m unittest discover -s analisis/real-zaragoza/pruebas -p 'test_*.py'

Para recorrer el camino «publicable» usan recursos inventados (formas geométricas)
marcados como verificados en un registro temporal; el registro real no se toca.
"""

import copy
import json
import os
import sys
import tempfile
import unittest
from datetime import date
from pathlib import Path

from PIL import Image, ImageDraw

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parent / "codigo"))
import plantilla_resultado as pr  # noqa: E402

ESCENARIOS = json.loads((AQUI / "escenarios.json").read_text(encoding="utf-8"))
HOY = date(2026, 11, 28)


def _forma(ruta, tipo, ancho=420, alto=300):
    im = Image.new("RGBA", (ancho, alto), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    negro = (0, 0, 0, 255)
    if tipo == "torre":
        d.rectangle([150, 90, 270, alto], fill=negro)
        d.polygon([(130, 100), (210, 5), (290, 100)], fill=negro)
        d.rectangle([20, 200, 400, alto], fill=negro)
    elif tipo == "cupula":
        d.pieslice([90, 40, 330, 280], 180, 360, fill=negro)
        d.rectangle([40, 160, 380, alto], fill=negro)
    elif tipo == "puente":
        d.rectangle([0, 110, ancho, 180], fill=negro)
        for x in range(0, ancho, 84):
            d.rectangle([x, 150, x + 22, alto - 60], fill=negro)
    elif tipo == "castillo":
        d.rectangle([40, 120, 380, alto], fill=negro)
        for x in range(40, 380, 60):
            d.rectangle([x, 80, x + 30, 125], fill=negro)
    elif tipo == "estadio":
        d.polygon([(0, alto), (60, 90), (360, 90), (ancho, alto)], fill=negro)
        for x in (50, 370):
            d.rectangle([x, 0, x + 14, 95], fill=negro)
    else:
        d.ellipse([20, 20, ancho - 20, alto - 20], fill=(30, 90, 160, 255))
    im.save(ruta)
    return {"archivo": str(ruta), "sha256": pr.sha256(ruta), "fuente": "prueba", "licencia": "prueba",
            "consultado": "2026-11-28", "verificado": True}


class Base(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        from playwright.sync_api import sync_playwright
        cls.pw = sync_playwright().start()
        cls.navegador = cls.pw.chromium.launch(executable_path=os.environ.get("CHROME_PATH") or None)

    @classmethod
    def tearDownClass(cls):
        cls.navegador.close()
        cls.pw.stop()

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.dir = Path(self.tmp.name)
        reg = pr.cargar_equipos()
        zgz, alc = reg["equipos"]["real-zaragoza"], reg["equipos"]["ad-alcorcon"]
        for ficha in (zgz, alc):                 # las pruebas de monumentos usan equipos sin skyline completo
            ficha.pop("skyline", None)
        alc["escudo"] = _forma(self.dir / "escudo.png", "escudo", 300, 360)
        for ficha, formas in ((zgz, ("cupula", "puente")), (alc, ("castillo", "torre"))):
            for m, forma in zip(ficha["monumentos"], formas):
                m.update(_forma(self.dir / f"{m['id']}.png", forma))
        for clave in ("santo-domingo", "ibercaja-estadio"):
            reg["estadios"][clave]["ilustracion"] = _forma(self.dir / f"{clave}.png", "estadio", 420, 170)
        self.registro = reg
        self.partido = copy.deepcopy(ESCENARIOS["referencia-visitante-empate"])
        self.partido.setdefault("goles", [{"equipo": "local", "jugador": "Esteban Aparicio", "minuto": "41"},
                                          {"equipo": "visitante", "jugador": "Pau Sans", "minuto": "45+5"}])
        self.publicaciones = self.dir / "publicaciones.json"

    def tearDown(self):
        self.tmp.cleanup()

    def generar(self, partido=None, **extra):
        extra.setdefault("registro", self.registro)
        return pr.generar(partido or self.partido, self.dir / "salida", hoy=HOY, publicaciones=self.publicaciones,
                          navegador=self.navegador, **extra)

    def assertBloqueado(self, resultado, control):
        self.assertFalse(resultado["publicable"])
        self.assertEqual(resultado["archivos"], {})
        self.assertTrue(any(m.startswith(control) for m in resultado["motivos"]), resultado["motivos"])
        self.assertEqual(list((self.dir / "salida").glob("*.png")), [])


class Publicable(Base):
    def test_caso_de_referencia_completo(self):
        r = self.generar()
        self.assertTrue(r["publicable"], r["motivos"])
        for formato, tamano in (("web", (1920, 1080)), ("vertical", (1080, 1350)),
                                ("historia", (1080, 1920))):
            with Image.open(r["archivos"][formato]) as imagen:
                self.assertEqual(imagen.size, tamano)
        self.assertTrue(Path(r["archivos"]["web_webp"]).is_file())

    def test_zaragoza_de_local(self):
        p = {**self.partido, "local": "Real Zaragoza", "visitante": "AD Alcorcón", "goles_local": 2,
             "goles_visitante": 0, "estadio": "Ibercaja Estadio",
             "goles": [{"equipo": "local", "jugador": "Marco Sangalli", "minuto": "37"},
                       {"equipo": "local", "jugador": "Edu Espiau", "minuto": "68"}]}
        p["fuentes"] = [{**f, "marcador": "2-0"} for f in p["fuentes"]]
        import datos_plantilla as dp
        original = dp.verificar_con_web
        dp.verificar_con_web = lambda p: (True, "ficticio")  # partido inventado: no se compara con la web real
        try:
            r = self.generar(p)
        finally:
            dp.verificar_con_web = original
        self.assertTrue(r["publicable"], r["motivos"])

    def test_bloquea_marcador_sin_goleadores(self):
        p = {**self.partido, "goles": []}
        self.assertBloqueado(self.generar(p), "goleadores-cuadran")

    def test_bloquea_si_no_coincide_con_la_web(self):
        import datos_plantilla as dp
        ok, detalle = dp.verificar_con_web({"fecha": "2026-11-21", "goles_local": 1, "goles_visitante": 0, "goles": []})
        self.assertFalse(ok, detalle)
        ok, _ = dp.verificar_con_web({"fecha": "2026-11-21", "goles_local": 2, "goles_visitante": 0, "goles": []})
        self.assertTrue(ok)

    def test_el_zaragoza_cambia_de_lado(self):
        config, control = pr.cargar_config(), pr.Control()
        for local, visitante, color in (("AD Alcorcón", "Real Zaragoza", "#ffd200"), ("Real Zaragoza", "AD Alcorcón", "#ffffff")):
            p = {**self.partido, "local": local, "visitante": visitante}
            l, v, e = pr.resolver(p, config, self.registro, control, False)
            svg = pr.componer_svg(p, l, v, e, [], config, "web", False)
            self.assertEqual(l["nombre"], local)
            self.assertIn(f'id="mitad-local" x="-{pr.R}" y="-{pr.R}" width="{pr.R}" height="{2 * pr.R}" fill="{color}"', svg)


class Bloqueos(Base):
    def test_registro_real_incompleto_no_genera_imagen(self):
        # Un rival que aún no está en el registro real no puede generar imagen
        p = {**self.partido, "local": "Club Deportivo Inventado", "visitante": "Real Zaragoza", "estadio": "Ibercaja Estadio",
             "estadio_confirmado": True}
        r = self.generar(p, registro=pr.cargar_equipos())
        self.assertBloqueado(r, "equipo-local")

    def test_partido_sin_terminar(self):
        self.assertBloqueado(self.generar({**self.partido, "estado": "en juego"}), "partido-finalizado")

    def test_una_sola_fuente(self):
        self.assertBloqueado(self.generar({**self.partido, "fuentes": self.partido["fuentes"][:1]}), "resultado-contrastado")

    def test_dos_paginas_del_mismo_sitio_cuentan_como_una(self):
        f = self.partido["fuentes"][0]
        self.assertBloqueado(self.generar({**self.partido, "fuentes": [f, {**f, "url": f["url"] + "?b"}]}), "resultado-contrastado")

    def test_fuente_que_discrepa(self):
        f = self.partido["fuentes"]
        otra = {"url": "https://example.org/x", "marcador": "2-1", "consultado": "2026-11-28"}
        self.assertBloqueado(self.generar({**self.partido, "fuentes": f + [otra]}), "resultado-contrastado")

    def test_fecha_futura(self):
        self.assertBloqueado(self.generar({**self.partido, "fecha": "2026-12-06"}), "fecha")

    def test_goleadores_que_no_cuadran(self):
        self.assertBloqueado(self.generar({**self.partido, "goles": [{"equipo": "local"}]}), "goleadores-cuadran")

    def test_falta_la_jornada(self):
        self.assertBloqueado(self.generar({**self.partido, "fase": ""}), "fase")

    def test_recurso_modificado(self):
        Image.new("RGBA", (10, 10), (1, 2, 3, 255)).save(self.dir / "escudo.png")
        self.assertBloqueado(self.generar(), "escudo-local")

    def test_equipo_desconocido(self):
        self.assertBloqueado(self.generar({**self.partido, "local": "CD Inventado"}), "equipo-local")

    def test_monumento_repetido_no_cuenta_dos_veces(self):
        zgz = self.registro["equipos"]["real-zaragoza"]["monumentos"]
        zgz[1].update({k: zgz[0][k] for k in ("archivo", "sha256")})
        r = self.generar()
        usados = [c for c in r["comprobaciones"] if c["id"] == "monumentos-visitante"][0]
        self.assertIn(f"{len(zgz) - 1} verificados", usados["detalle"])

    def test_texto_que_contradice_la_imagen(self):
        self.assertBloqueado(self.generar(texto="AD Alcorcón 2-1 Real Zaragoza. Jornada 14."), "texto-sin-marcador-contrario")

    def test_texto_correcto(self):
        r = self.generar(texto="Alcorcón 1-1 Real Zaragoza · Jornada 14\nUn empate con dos penaltis; 4-10 en tiros.")
        self.assertTrue(r["publicable"], r["motivos"])

    def test_no_duplica_ni_toca_lo_ya_publicado(self):
        primera = self.generar()
        self.assertTrue(primera["publicable"])
        huella = pr.sha256(primera["archivos"]["web"])
        pr.registrar_publicacion(pr.id_partido(self.partido, self.registro), "programada", ruta=self.publicaciones)
        repetida = self.generar()
        self.assertFalse(repetida["publicable"])
        self.assertEqual(repetida["archivos"], {})
        self.assertTrue(repetida["motivos"][0].startswith("sin-duplicado"))
        self.assertEqual(pr.sha256(primera["archivos"]["web"]), huella)
        self.assertTrue(self.generar(sustituir=True)["publicable"])

    def test_un_bloqueo_no_deja_la_imagen_del_partido_anterior(self):
        self.assertTrue(self.generar()["publicable"])
        self.assertBloqueado(self.generar({**self.partido, "estado": "en juego"}), "partido-finalizado")


class Escenarios(Base):
    def test_todos_los_escenarios_componen_sin_fallos_de_diseno(self):
        for nombre, p in ESCENARIOS.items():
            if nombre.startswith("_"):
                continue
            with self.subTest(nombre):
                r = self.generar(p, prueba=True, registro=pr.cargar_equipos())
                self.assertFalse(r["publicable"])
                diseno = [c for c in r["comprobaciones"] if c["id"].startswith(("web-", "vertical-", "historia-", "encaje-"))]
                self.assertEqual([c for c in diseno if not c["ok"]], [])
                self.assertEqual(len(r["archivos"]), 5)  # web png, webp, portada, historia y textos
                with Image.open(r["archivos"]["historia"]) as imagen:
                    imagen.load()
                    self.assertEqual(imagen.size, (1080, 1920))
                self.assertTrue(all("PRUEBA_" in a for a in r["archivos"].values()))


if __name__ == "__main__":
    unittest.main()
