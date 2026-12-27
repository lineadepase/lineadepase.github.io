"""
Pruebas de la página: regenerarla no puede perder lo que añaden otras herramientas.

Ejecutar desde la carpeta del estudio:  python -m pytest pruebas
"""
import sys
from pathlib import Path

import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "codigo"))
from web import EQUIPO, actualizar_contenido, explicacion, figura_validacion, proximo_partido  # noqa: E402

PAGINA = ('<title>Viejo</title><meta name="description" content="vieja"><a class="skip">Saltar</a>\n'
          '  <section class="cab-proyecto">viejo</section>\n<!-- exploracion --><aside>Sigue explorando</aside>')


def tablas(rival_segundo):
    tabla = pd.DataFrame({"equipo": [EQUIPO, "Alcorcón", "SD Huesca"], "ascenso_directo": [0.8, 0.15, 0.05]})
    orden = ["Alcorcón", "SD Huesca"] if rival_segundo else ["SD Huesca", "Alcorcón"]
    clasificacion = pd.DataFrame({"equipo": [EQUIPO] + orden, "posicion": [1, 2, 3], "puntos": [40, 34, 32]})
    fuerzas = pd.DataFrame({"equipo": tabla.equipo, "goles_en_contra_esperados": [0.9, 0.8, 1.3]})
    return tabla, clasificacion, fuerzas


def test_actualizar_conserva_lo_que_rodea_al_contenido():
    html = actualizar_contenido(PAGINA, "Nuevo", "nueva", '  <section class="cab-proyecto">nuevo</section>')
    assert "viej" not in html.lower()
    assert "Nuevo · Línea de pase" in html and 'content="nueva"' in html
    assert 'class="skip"' in html and "Sigue explorando" in html
    assert actualizar_contenido("<main></main>", "a", "b", "c") is None


def test_los_botones_de_compartir_cambian_de_jornada():
    pagina = PAGINA + '<div data-share-title="Grupo 2 (J17)"><a href="https://wa.me/?text=Grupo%202%20%28J17%29"></a></div>'
    html = actualizar_contenido(pagina, "Grupo 2 (J18)", "nueva", '  <section class="cab-proyecto">nuevo</section>')
    assert "J17" not in html
    assert 'data-share-title="Grupo 2 (J18)"' in html and "%28J18%29" in html


def test_explicacion_segun_quien_sea_el_rival():
    texto = explicacion(*tablas(rival_segundo=False), None)
    assert "un 80 %" in texto and "unas 8.000, y en las otras 2.000" in texto
    assert "no es el segundo de la tabla. El Alcorcón, tercero con 32 puntos" in texto
    assert "La SD Huesca, segundo con 34" in texto
    assert "es el Alcorcón, segundo con 34 puntos" in explicacion(*tablas(rival_segundo=True), None)


def test_explicacion_se_omite_si_ya_esta_decidido():
    tabla, clasificacion, fuerzas = tablas(rival_segundo=True)
    tabla["ascenso_directo"] = [1.0, 0.0, 0.0]
    assert explicacion(tabla, clasificacion, fuerzas, None) == ""


def test_proximo_partido_en_casa_fuera_y_sin_apuntar():
    partidos = pd.DataFrame([
        ("Algeciras", EQUIPO, 1.0, 1.7, 0.2, 0.25, 0.55), (EQUIPO, "Algeciras", 2.1, 0.8, 0.7, 0.2, 0.1)],
        columns=["local", "visitante", "goles_local_esperados", "goles_visitante_esperados",
                 "victoria_local", "empate", "victoria_visitante"])

    def proximos(sede):
        return pd.DataFrame({"jornada": [18], "competicion": ["Primera Federación"], "fecha": ["2027-01-03"],
                             "sede": [sede], "rival": ["Algeciras CF"]})

    fuera = proximo_partido(proximos("Fuera"), partidos, 17)
    assert (fuera["gana"], fuera["goles"], fuera["fecha"]) == (0.55, 1.7, "3 de enero")
    assert proximo_partido(proximos("Casa"), partidos, 17)["gana"] == 0.7
    assert proximo_partido(proximos("Fuera"), partidos, 18) is None


def test_la_grafica_fija_dice_su_jornada_cuando_la_pagina_avanza():
    assert "Datos hasta" not in figura_validacion(17)
    assert "Datos hasta la jornada 17." in figura_validacion(18)
