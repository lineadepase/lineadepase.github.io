"""Lectura de FlashScore para el seguimiento del Real Zaragoza.

Sustituye a la API de Sofascore, que responde 403 desde el 19-11-2026.
Usa las páginas públicas de resultados y calendario de FlashScore y su
servicio de datos de estadísticas (el mismo que carga la ficha del partido).

Uso, desde la raíz del repositorio:

  python analisis/real-zaragoza/codigo/flashscore.py jornada 15
      Muestra los partidos terminados de la jornada 15 del grupo 2 que faltan
      en grupo2_partidos.csv y las filas que se añadirían (dos por partido).
  python analisis/real-zaragoza/codigo/flashscore.py jornada 15 --escribir
      Además las añade a grupo2_partidos.csv.
  python analisis/real-zaragoza/codigo/flashscore.py validar 14
      Recalcula una jornada ya registrada y la compara con el CSV.
  python analisis/real-zaragoza/codigo/flashscore.py zaragoza <id> <partido_id>
      Filas de flashscore.csv (formato largo) de un partido del Zaragoza.
      Con --escribir las añade si no existen.
  python analisis/real-zaragoza/codigo/flashscore.py calendario
      Próximos partidos del Zaragoza (liga y Copa) con id y hora UTC.

Los valores ausentes se quedan vacíos; nunca se convierten en cero.
"""

from __future__ import annotations

import csv
import datetime as dt
import re
import sys
import time
import urllib.request
from pathlib import Path
from zoneinfo import ZoneInfo

RAIZ = Path(__file__).resolve().parents[1]
ENTRADA = RAIZ / "datos" / "entrada"
GRUPO2 = ENTRADA / "grupo2_partidos.csv"
FS_CSV = ENTRADA / "flashscore.csv"

WEB = "https://www.flashscore.com"
LIGA = WEB + "/football/spain/primera-rfef-group-2/"
COPA = WEB + "/football/spain/copa-del-rey/"
FEED = "https://global.flashscore.ninja/2/x/feed/df_st_1_{id}"
CABECERAS = {"User-Agent": "Mozilla/5.0", "x-fsign": "SW9D1eZo"}
MADRID = ZoneInfo("Europe/Madrid")


def _get(url: str) -> str:
    peticion = urllib.request.Request(url, headers=CABECERAS)
    for intento in range(3):
        try:
            with urllib.request.urlopen(peticion, timeout=30) as r:
                return r.read().decode("utf-8")
        except Exception:
            if intento == 2:
                raise
            time.sleep(2 * (intento + 1))
    return ""


def _registros(texto: str) -> list[dict]:
    salida = []
    for bloque in texto.split("~AA÷")[1:]:
        campos = dict(x.split("÷", 1) for x in bloque.split("¬") if "÷" in x)
        campos["id"] = bloque.split("¬")[0]
        salida.append(campos)
    return salida


def _feed_pagina(url: str, nombre: str) -> list[dict]:
    html = _get(url)
    m = re.search(r"cjs\.initialFeeds\['%s'\]\s*=\s*\{\s*data:\s*`(.*?)`" % nombre, html, re.S)
    if not m:
        raise SystemExit(f"FlashScore no devuelve el bloque «{nombre}» en {url}")
    return _registros(m.group(1))


def resultados() -> list[dict]:
    """Partidos del grupo 2 de la página de resultados (status AB=3: terminado)."""
    return _feed_pagina(LIGA + "results/", "results")


def estadisticas(evento: str) -> dict[str, tuple[str, str]]:
    """Estadísticas del partido completo: {nombre: (local, visitante)}."""
    texto = _get(FEED.format(id=evento))
    periodo, salida = None, {}
    for bloque in texto.split("~"):
        campos = dict(x.split("÷", 1) for x in bloque.split("¬") if "÷" in x)
        if "SE" in campos:
            periodo = campos["SE"]
        if periodo == "Match" and "SG" in campos and campos["SG"] not in salida:
            salida[campos["SG"]] = (campos.get("SH", ""), campos.get("SI", ""))
    return salida


def _num(v: str) -> float | None:
    v = (v or "").strip().rstrip("%")
    try:
        return float(v)
    except ValueError:
        return None


def _ratio(v: str) -> tuple[float | None, float | None, float | None]:
    """'79% (303/382)' -> (79, 303, 382)."""
    m = re.match(r"\s*(\d+)%\s*\((\d+)/(\d+)\)", v or "")
    if not m:
        return None, None, None
    return tuple(float(x) for x in m.groups())  # type: ignore[return-value]


def _f(x: float | None, decimales: int | None = None) -> str:
    if x is None:
        return ""
    return f"{x:.{decimales}f}" if decimales is not None else f"{x:.1f}"


def _duelos_pct(st: dict) -> tuple[str, str]:
    a, b = (_num(x) for x in st.get("Duels won", ("", "")))
    if a is None or b is None or a + b == 0:
        return "", ""
    pa = round(100 * a / (a + b))
    return _f(pa), _f(100 - pa)


def _mapa_nombres(partidos: list[dict]) -> dict[str, str]:
    """Nombre FlashScore -> nombre del CSV, a partir de los ids ya registrados."""
    with open(GRUPO2, encoding="utf-8-sig", newline="") as fh:
        filas = list(csv.DictReader(fh))
    por_id = {}
    for f in filas:
        m = re.search(r"/match/([A-Za-z0-9]{8})/", f.get("fuente_url", ""))
        if m and f["sede"] == "Casa":
            por_id[m.group(1)] = (f["equipo"], f["rival"])
    mapa = {}
    for p in partidos:
        if p["id"] in por_id:
            mapa[p["AE"]], mapa[p["AF"]] = por_id[p["id"]]
    return mapa


def _filas_partido(p: dict, jornada: str, mapa: dict[str, str], cols: list[str]) -> list[dict]:
    st = estadisticas(p["id"])
    url = f"{WEB}/match/{p['id']}/"
    fecha = dt.datetime.fromtimestamp(int(p["AD"]), MADRID).date().isoformat()
    local, visit = mapa.get(p["AE"]), mapa.get(p["AF"])
    if not local or not visit:
        raise SystemExit(f"Sin nombre en el CSV para {p['AE']} o {p['AF']}: añádelo a mano")
    pases = [_ratio(v) for v in st.get("Passes", ("", ""))]
    duelos = _duelos_pct(st)
    xg = [_num(v) for v in st.get("Expected goals (xG)", ("", ""))]
    lados = []
    for i in (0, 1):
        def v(nombre: str) -> str:
            par = st.get(nombre)
            return _f(_num(par[i])) if par else ""
        lados.append({
            "xg": _f(xg[i], 2) if xg[i] is not None else "",
            "ocasiones_claras": v("Big chances"),
            "tiros": v("Total shots"),
            "tiros_a_puerta": v("Shots on target"),
            "tiros_dentro_area": v("Shots inside the box"),
            "posesion_pct": v("Ball possession"),
            "pases": _f(pases[i][2]),
            "pases_buenos": _f(pases[i][1]),
            "corners": v("Corner kicks"),
            "faltas": v("Fouls"),
            "amarillas": v("Yellow cards"),
            "rojas": v("Red cards"),
            "duelos_ganados_pct": duelos[i],
            "entradas_ultimo_tercio": "",
            "recuperaciones": "",
            "paradas": v("Goalkeeper saves"),
        })
    goles = (p.get("AG", ""), p.get("AH", ""))
    filas = []
    for i, (eq, rv, sede) in enumerate(((local, visit, "Casa"), (visit, local, "Fuera"))):
        j = 1 - i
        fila = {c: "" for c in cols}
        fila.update(jornada=jornada, evento_sofascore="", fecha=fecha, equipo=eq, rival=rv,
                    sede=sede, goles_favor=goles[i], goles_contra=goles[j],
                    fuente_url=url, fuente_xg=url if lados[i]["xg"] else "", nota_xg="")
        for k, val in lados[i].items():
            fila[k] = val
            fila[k + "_rival"] = lados[j][k]
        filas.append(fila)
    return filas


def _leer_grupo2() -> tuple[list[str], list[dict]]:
    with open(GRUPO2, encoding="utf-8-sig", newline="") as fh:
        r = csv.DictReader(fh)
        return list(r.fieldnames or []), list(r)


def cmd_jornada(n: str, escribir: bool, validar: bool = False) -> None:
    partidos = resultados()
    ronda = [p for p in partidos if p.get("ER") == f"Round {n}"]
    cols, filas = _leer_grupo2()
    mapa = _mapa_nombres(partidos)
    ya = {(f["jornada"], f["equipo"], f["rival"]) for f in filas}
    nuevas, terminados = [], [p for p in ronda if p.get("AB") == "3"]
    print(f"Jornada {n}: {len(ronda)} partidos en FlashScore, {len(terminados)} terminados")
    for p in terminados:
        clave = (n, mapa.get(p["AE"], p["AE"]), mapa.get(p["AF"], p["AF"]))
        if clave in ya and not validar:
            continue
        nuevas += _filas_partido(p, n, mapa, cols)
    if validar:
        actuales = {(f["equipo"], f["rival"]): f for f in filas if f["jornada"] == n}
        difs = 0
        for f in nuevas:
            a = actuales.get((f["equipo"], f["rival"]))
            if not a:
                print("Falta en el CSV:", f["equipo"], "-", f["rival"]); difs += 1; continue
            for c in cols:
                if c in ("evento_sofascore", "fuente_url", "fuente_xg", "nota_xg"):
                    continue
                x, y = _num(a[c]), _num(f[c])
                if (a[c] or f[c]) and (x != y if x is not None and y is not None else a[c] != f[c]):
                    print(f"  {f['equipo']}-{f['rival']} {c}: CSV {a[c]!r} / FlashScore {f[c]!r}"); difs += 1
        print(f"Validación jornada {n}: {len(nuevas)} filas, {difs} diferencias")
        return
    for f in nuevas:
        print(",".join(f[c] for c in cols))
    if escribir and nuevas:
        with open(GRUPO2, "a", encoding="utf-8", newline="") as fh:
            csv.DictWriter(fh, fieldnames=cols, lineterminator="\n").writerows(nuevas)
        print(f"Añadidas {len(nuevas)} filas a {GRUPO2.relative_to(RAIZ.parents[1])}")
    elif not nuevas:
        print("Nada nuevo que añadir")


METRICAS = [
    ("Expected goals (xG)", "xg"), ("xG on target (xGOT)", "xgot"), ("Big chances", "ocasiones_claras"),
    ("Total shots", "tiros"), ("Shots on target", "tiros_a_puerta"), ("Shots off target", "tiros_fuera"),
    ("Blocked shots", "tiros_bloqueados"), ("Shots inside the box", "tiros_dentro_area"),
    ("Shots outside the box", "tiros_fuera_area"), ("Hit the woodwork", "palos"),
    ("Ball possession", "posesion_pct"), ("Passes", "pases"), ("Accurate through passes", "pases_al_hueco"),
    ("Long passes", "balones_largos"), ("Crosses", "centros"), ("Corner kicks", "corners"),
    ("Fouls", "faltas"), ("Yellow cards", "amarillas"), ("Red cards", "rojas"), ("Offsides", "fueras_juego"),
    ("Goalkeeper saves", "paradas"), ("Goals prevented", "goles_evitados"), ("Clearances", "despejes"),
    ("Interceptions", "intercepciones"), ("Tackles", "entradas"), ("Throw ins", "saques_banda"),
    ("Goal kicks", "saques_puerta"), ("Free kicks", "tiros_libres"),
    ("Touches in opposition box", "toques_area_rival"), ("Expected assists (xA)", "xa"),
]


def _limpio(x: float | None) -> str:
    if x is None:
        return ""
    return str(int(x)) if x == int(x) else f"{x:g}"


def cmd_zaragoza(evento: str, partido_id: str, escribir: bool) -> None:
    st = estadisticas(evento)
    partidos = resultados()
    try:  # partidos de Copa (partido_id desde 101)
        partidos += _feed_pagina(COPA + "results/", "results")
    except SystemExit:
        pass
    p = next((x for x in partidos if x["id"] == evento), None)
    if p is None:
        raise SystemExit("El partido no está en los resultados de liga ni de Copa: no se sabe qué lado es el Zaragoza")
    zar_local = "Zaragoza" in p.get("AE", "")
    z, r = (0, 1) if zar_local else (1, 0)
    url = f"{WEB}/match/{evento}/"
    filas = []
    for nombre, clave in METRICAS:
        if nombre not in st:
            continue
        par = st[nombre]
        if nombre == "Passes":
            a, b = _ratio(par[z]), _ratio(par[r])
            filas += [("pases", _limpio(a[2]), _limpio(b[2])), ("pases_buenos", _limpio(a[1]), _limpio(b[1]))]
        elif nombre in ("Long passes", "Crosses"):
            a, b = _ratio(par[z]), _ratio(par[r])
            filas += [(clave + "_ok", _limpio(a[1]), _limpio(b[1])), (clave + "_total", _limpio(a[2]), _limpio(b[2]))]
        elif nombre == "Tackles":
            a, b = _ratio(par[z]), _ratio(par[r])
            filas += [("entradas", _limpio(a[2]), _limpio(b[2])), ("entradas_ganadas_pct", _limpio(a[0]), _limpio(b[0]))]
        else:
            filas.append((clave, _limpio(_num(par[z])), _limpio(_num(par[r]))))
    d = _duelos_pct(st)
    if d[0]:
        filas.append(("duelos_ganados_pct", d[z].removesuffix(".0"), d[r].removesuffix(".0")))
    lineas = [[partido_id, evento, m, a, b, url] for m, a, b in filas]
    for l in lineas:
        print(",".join(l))
    if escribir:
        with open(FS_CSV, encoding="utf-8-sig", newline="") as fh:
            existentes = {(f["partido_id"], f["metrica"]) for f in csv.DictReader(fh)}
        nuevas = [l for l in lineas if (l[0], l[2]) not in existentes]
        with open(FS_CSV, "a", encoding="utf-8", newline="") as fh:
            csv.writer(fh, lineterminator="\n").writerows(nuevas)
        print(f"Añadidas {len(nuevas)} métricas a flashscore.csv")


def cmd_calendario() -> None:
    ahora = time.time()
    for url, comp in ((LIGA, "Primera Federación"), (COPA, "Copa del Rey")):
        try:
            partidos = _feed_pagina(url + "fixtures/", "fixtures")
        except Exception as e:  # la Copa puede no tener partidos pendientes
            print(f"{comp}: sin calendario ({e})")
            continue
        for p in partidos:
            if "Zaragoza" in p.get("AE", "") + p.get("AF", "") and int(p["AD"]) > ahora - 3 * 3600:
                inicio = dt.datetime.fromtimestamp(int(p["AD"]), dt.timezone.utc)
                print(f"{p['id']}  {inicio:%Y-%m-%dT%H:%M:%SZ}  "
                      f"{inicio.astimezone(MADRID):%a %d/%m %H:%M} Madrid  {comp}  "
                      f"{p.get('ER', '')}  {p['AE']} - {p['AF']}")


if __name__ == "__main__":
    a = sys.argv[1:]
    escribir = "--escribir" in a
    a = [x for x in a if x != "--escribir"]
    if a[:1] == ["jornada"] and len(a) == 2:
        cmd_jornada(a[1], escribir)
    elif a[:1] == ["validar"] and len(a) == 2:
        cmd_jornada(a[1], False, validar=True)
    elif a[:1] == ["zaragoza"] and len(a) == 3:
        cmd_zaragoza(a[1], a[2], escribir)
    elif a[:1] == ["calendario"]:
        cmd_calendario()
    else:
        print(__doc__)
        sys.exit(1)
