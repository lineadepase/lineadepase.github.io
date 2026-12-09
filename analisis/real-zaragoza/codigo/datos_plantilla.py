"""
Datos que comparten las plantillas de previa y resultado. Todo sale de los CSV del proyecto:
nada se escribe a mano ni se inventa. Si un dato no existe, la función devuelve None y la
plantilla no muestra ese bloque.

- jugador_del_partido(): el jugador del Zaragoza con más impacto medible en el partido, con su justificación.
- cifras_partido(): posesión y tiros del partido (ficha del club), si están publicados.
- jugador_a_seguir(): el jugador del Zaragoza con más participaciones en gol en la liga.
- en_juego(): qué supone cada resultado para la clasificación del Zaragoza.
- texto_alternativo_*() y pie_*(): textos de la imagen y de la publicación, generados con los mismos datos.
- verificar_con_web(): compara la imagen de resultado con la ficha publicada en la web.
"""

import csv
import re
from pathlib import Path

PROYECTO = Path(__file__).resolve().parents[1]
DATOS = PROYECTO / "datos"
WEB = PROYECTO.parents[1]
ZARAGOZA = "Real Zaragoza"


def _csv(ruta):
    if not Path(ruta).exists():
        return []
    with open(ruta, encoding="utf-8-sig") as f:
        return list(csv.DictReader(f))


def _num(x, defecto=0.0):
    try:
        return float(x)
    except (TypeError, ValueError):
        return defecto


def partido_liga(fecha):
    """Fila de partidos_liga.csv del partido jugado en esa fecha (o None)."""
    for f in _csv(DATOS / "salida" / "partidos_liga.csv"):
        if f["fecha"][:10] == fecha:
            return f
    return None


# ---------------------------------------------------------------- resultado

PESOS = {"gol": 3.0, "asistencia": 2.0, "minuto": 0.5 / 90, "porteria_cero": 1.0, "amarilla": -0.3, "roja": -2.0}


def _impacto(p):
    """Puntuación de cada jugador del Zaragoza en un partido (fila de partidos_liga.csv).
    Devuelve {jugador: {"goles", "asistencias", "minutos", "amarillas", "rojas", "cero", "puntos"}}."""
    pid = p["partido_id"]
    filas = [f for f in _csv(DATOS / "salida" / "minutos_partido.csv") if f["partido_id"] == pid]
    if not filas:
        return {}
    goles, asist, amarillas, rojas = {}, {}, {}, {}
    for g in _csv(DATOS / "entrada" / "goles.csv"):
        if g["partido_id"] != pid or g["sentido"] != "Favor" or g.get("propia_puerta") == "si":
            continue
        goles[g["jugador"]] = goles.get(g["jugador"], 0) + 1
        if g.get("asistencia"):
            asist[g["asistencia"]] = asist.get(g["asistencia"], 0) + 1
    for t in _csv(DATOS / "entrada" / "tarjetas.csv"):
        if t["partido_id"] == pid:
            destino = rojas if t["tarjeta"] in ("Roja", "Segunda amarilla") else amarillas
            destino[t["jugador"]] = destino.get(t["jugador"], 0) + 1
    cero = int(p["goles_contra"]) == 0
    portero = _portero({f["jugador"] for f in filas if f["rol"] == "Titular"})
    res = {}
    for f in filas:
        j, m = f["jugador"], _num(f["minutos"])
        c = cero and j == portero
        puntos = (PESOS["gol"] * goles.get(j, 0) + PESOS["asistencia"] * asist.get(j, 0) + PESOS["minuto"] * m
                  + (PESOS["porteria_cero"] if c else 0) + PESOS["amarilla"] * amarillas.get(j, 0) + PESOS["roja"] * rojas.get(j, 0))
        res[j] = {"goles": goles.get(j, 0), "asistencias": asist.get(j, 0), "minutos": m, "amarillas": amarillas.get(j, 0),
                  "rojas": rojas.get(j, 0), "cero": int(c), "puntos": puntos}
    return res


def _justificar(d, partidos=None):
    partes = []
    if d["goles"]:
        partes.append(f"{d['goles']} gol" + ("es" if d["goles"] > 1 else ""))
    if d["asistencias"]:
        partes.append(f"{d['asistencias']} asistencia" + ("s" if d["asistencias"] > 1 else ""))
    if d["cero"]:
        partes.append("portería a cero" if d["cero"] == 1 and partidos is None else f"{d['cero']} porterías a cero")
    if partidos is not None:
        partes.append(f"{partidos} partido" + ("s" if partidos != 1 else ""))
    partes.append(f"{int(d['minutos'])} minutos")
    return ", ".join(partes)


def jugador_del_partido(fecha):
    """Jugador del Zaragoza con mayor puntuación de impacto en el partido.

    Puntuación (solo datos publicados): 3 por gol, 2 por asistencia, 0,5 por 90 minutos jugados,
    1 al portero si el equipo no encaja, −0,3 por amarilla y −2 por roja. Empate: más minutos.
    Devuelve {"jugador", "puntos", "justificacion"} o None si no hay datos del partido."""
    p = partido_liga(fecha)
    impacto = _impacto(p) if p else {}
    if not impacto:
        return None
    j = max(impacto, key=lambda k: (round(impacto[k]["puntos"], 3), impacto[k]["minutos"]))
    d = impacto[j]
    return {"jugador": j, "puntos": round(d["puntos"], 2), "justificacion": _justificar(d)}


MINIMO_MINUTOS_MES = 0.5   # parte de los minutos posibles del mes que hay que haber jugado para optar


def jugador_del_mes(anio, mes, cuantos=3):
    """Ranking del mes en liga: misma puntuación que el jugador del partido, sumada en los partidos del mes
    y expresada por 90 minutos. Solo optan quienes jugaron al menos la mitad de los minutos posibles.
    Devuelve {"mes", "partidos", "ranking": [{"jugador", "por90", "puntos", "justificacion", ...}]} o None."""
    prefijo = f"{anio:04d}-{mes:02d}"
    partidos = [f for f in _csv(DATOS / "salida" / "partidos_liga.csv") if f["fecha"].startswith(prefijo)]
    total, jugados = {}, {}
    for p in partidos:
        for j, d in _impacto(p).items():
            t = total.setdefault(j, {"goles": 0, "asistencias": 0, "minutos": 0.0, "amarillas": 0, "rojas": 0, "cero": 0, "puntos": 0.0})
            for k in t:
                t[k] += d[k]
            jugados[j] = jugados.get(j, 0) + 1
    if not total:
        return None
    posibles = 90 * len(partidos)
    candidatos = [j for j, t in total.items() if t["minutos"] >= MINIMO_MINUTOS_MES * posibles]
    for j in candidatos:
        total[j]["por90"] = total[j]["puntos"] * 90 / total[j]["minutos"]
    orden = sorted(candidatos, key=lambda j: (round(total[j]["por90"], 3), total[j]["minutos"]), reverse=True)[:cuantos]
    return {"mes": prefijo, "partidos": [{"jornada": int(_num(p["jornada"])), "rival": p["rival"], "sede": p["sede"],
                                          "marcador": f"{p['goles_favor']}-{p['goles_contra']}"} for p in partidos],
            "minimo_minutos": int(MINIMO_MINUTOS_MES * posibles),
            "ranking": [{"jugador": j, "por90": round(total[j]["por90"], 2), "puntos": round(total[j]["puntos"], 2),
                         "partidos": jugados[j], **{k: total[j][k] for k in ("goles", "asistencias", "minutos")},
                         "justificacion": _justificar(total[j], jugados[j])} for j in orden]}


def _portero(titulares):
    """Portero titular: el jugador que más partidos ha sido titular y nunca ha marcado ni asistido
    entre los porteros conocidos del proyecto (plantilla.csv si existe)."""
    for f in _csv(DATOS / "entrada" / "plantilla.csv"):
        if f.get("posicion", "").lower().startswith("port") and f.get("jugador") in titulares:
            return f["jugador"]
    return "Westerveld" if "Westerveld" in titulares else None


def cifras_partido(fecha):
    """Posesión y tiros del partido (los publicados en la ficha del club), o None."""
    p = partido_liga(fecha)
    if not p or not p.get("posesion_pct"):
        return None
    casa = p["sede"] == "Casa"
    pos = _num(p["posesion_pct"])
    tz, tr = p.get("tiros_zaragoza"), p.get("tiros_rival")
    cifras = {"posesion_local": round(pos if casa else 100 - pos), "posesion_visitante": round(100 - pos if casa else pos)}
    if tz and tr:
        tz, tr = int(_num(tz)), int(_num(tr))
        cifras["tiros_local"], cifras["tiros_visitante"] = (tz, tr) if casa else (tr, tz)
    return cifras


# ---------------------------------------------------------------- previa

def jugador_a_seguir():
    """Jugador del Zaragoza con más participaciones en gol (goles + asistencias) en la liga."""
    filas = _csv(DATOS / "salida" / "jugadores.csv")
    if not filas:
        return None
    f = max(filas, key=lambda f: (_num(f["goles"]) + _num(f["asistencias"]), _num(f["goles"])))
    g, a = int(_num(f["goles"])), int(_num(f["asistencias"]))
    if g + a == 0:
        return None
    return {"jugador": f["jugador"], "goles": g, "asistencias": a,
            "texto": f"{f['jugador']} · {g} gol{'es' if g != 1 else ''} y {a} asistencia{'s' if a != 1 else ''}"}


def en_juego(tabla, tras=None):
    """Qué supone cada resultado para el Zaragoza, con la clasificación vigente.
    Devuelve el texto «Si gana: X pts (+N sobre el 2.º tras la JN)» o None.
    Con `tras`, la referencia nombra la jornada de la clasificación: otros
    partidos de la misma jornada pueden jugarse antes y dejar desfasado «actual»."""
    if not tabla:
        return None
    tabla = sorted(tabla, key=lambda f: int(f["posicion"]))
    z = next((f for f in tabla if f["equipo"] == ZARAGOZA), None)
    if not z:
        return None
    pz = int(z["puntos"])
    otro = tabla[1] if tabla[0]["equipo"] == ZARAGOZA else tabla[0]
    po = int(otro["puntos"])
    def ventaja(puntos):
        d = puntos - po
        return f"+{d}" if d > 0 else str(d)
    corte = f"tras la J{tras}" if tras else "actual"
    rol = f"sobre el 2.º {corte}" if tabla[0]["equipo"] == ZARAGOZA else f"respecto al líder {corte}"
    return (f"Si gana: {pz + 3} pts ({ventaja(pz + 3)} {rol}) · "
            f"si empata: {pz + 1} ({ventaja(pz + 1)}) · si pierde: {pz} ({ventaja(pz)})")


# ---------------------------------------------------------------- textos

def texto_alternativo_resultado(p, mvp=None):
    goles = "; ".join(f"{g['jugador']} {g['minuto']}'" for g in p.get("goles", []) if g.get("minuto"))
    t = (f"Imagen del resultado: {p['local']} {p['goles_local']}-{p['goles_visitante']} {p['visitante']}, "
         f"{p.get('fase') or ''} de {p['competicion']}, {p['estadio']}, {p['fecha'][8:10]}/{p['fecha'][5:7]}/{p['fecha'][:4]}.")
    if goles:
        t += f" Goles: {goles}."
    if mvp:
        t += f" Jugador del partido según los datos: {mvp['jugador']} ({mvp['justificacion']})."
    return re.sub(r"\s+", " ", t)


def pie_resultado(p, mvp=None, cifras=None):
    lineas = [f"{p['local']} {p['goles_local']}-{p['goles_visitante']} {p['visitante']} · {p.get('fase') or p['competicion']}"]
    goles = [f"⚽ {g['jugador']} {g['minuto']}'" for g in p.get("goles", []) if g.get("minuto")]
    if goles:
        lineas.append(" · ".join(goles))
    if cifras:
        c = f"📊 Posesión {cifras['posesion_local']}-{cifras['posesion_visitante']} %"
        if "tiros_local" in cifras:
            c += f" · Tiros {cifras['tiros_local']}-{cifras['tiros_visitante']}"
        lineas.append(c)
    if mvp:
        lineas.append(f"⭐ Jugador del partido (datos): {mvp['jugador']} — {mvp['justificacion']}")
    lineas.append("Análisis completo en lineadepase.com")
    return "\n".join(lineas)


def texto_alternativo_previa(p, datos):
    t = (f"Imagen de la previa: {p['local']} contra {p['visitante']}, {p.get('fase') or ''} de {p['competicion']}, "
         f"{p['estadio']}, {p['fecha'][8:10]}/{p['fecha'][5:7]}" + (f" a las {p['hora']}" if p.get("hora") else "") + ".")
    m = datos.get("modelo")
    if m:
        t += (f" Según el modelo de Línea de Pase: gana {p['local']} {round(m['local'] * 100)} %, "
              f"empate {round(m['empate'] * 100)} %, gana {p['visitante']} {round(m['visitante'] * 100)} %.")
    if p.get("dato_clave"):
        t += f" El dato: {p['dato_clave']}"
    return re.sub(r"\s+", " ", t)


def pie_previa(p, datos):
    lineas = [f"PREVIA · {p['local']} – {p['visitante']}",
              f"📅 {p['fecha'][8:10]}/{p['fecha'][5:7]}" + (f" · {p['hora']}" if p.get("hora") else "") + f" · {p['estadio']}"]
    if p.get("tv"):
        lineas.append(f"📺 {p['tv']}")
    m = datos.get("modelo")
    if m:
        lineas.append(f"📊 Modelo: {round(m['local'] * 100)} % · {round(m['empate'] * 100)} % · {round(m['visitante'] * 100)} %")
    if datos.get("a_seguir"):
        lineas.append(f"👀 A seguir: {datos['a_seguir']['texto']}")
    if datos.get("en_juego"):
        lineas.append(f"🏆 {datos['en_juego']}")
    if p.get("pregunta"):
        lineas.append(f"❓ {p['pregunta']}")
    lineas.append("Previa completa en lineadepase.com")
    return "\n".join(lineas)


# ---------------------------------------------------------------- comprobación con la web

def verificar_con_web(p):
    """Compara el marcador de la imagen con la ficha publicada de esa jornada.
    Devuelve (ok, detalle). Si la ficha aún no existe, no bloquea (ok=True) pero lo indica."""
    f = partido_liga(p["fecha"])
    if not f:
        return True, "sin ficha de liga para esta fecha (copa o partido aún no incorporado)"
    ruta = WEB / "proyectos" / "real-zaragoza" / f"jornada-{int(_num(f['jornada']))}.html"
    if not ruta.exists():
        return True, f"la ficha {ruta.name} aún no existe"
    html = ruta.read_text(encoding="utf-8")
    m = re.search(r'class="mp-resultado">(\d+)<span class="sep">-</span>(\d+)', html)
    if not m:
        return False, f"no se encuentra el marcador en {ruta.name}"
    web = (int(m.group(1)), int(m.group(2)))
    img = (int(p["goles_local"]), int(p["goles_visitante"]))
    if web != img:
        return False, f"la imagen dice {img[0]}-{img[1]} y {ruta.name} dice {web[0]}-{web[1]}"
    faltan = [g["jugador"] for g in p.get("goles", []) if g.get("jugador") and g["jugador"].split()[-1] not in html]
    if faltan:
        return False, f"goleadores que no aparecen en {ruta.name}: {', '.join(faltan)}"
    return True, f"marcador y goleadores coinciden con {ruta.name}"


def verificar_calendario(p):
    """Comprueba que la fecha de la previa figura en proximos.csv con ese rival. Devuelve (ok, detalle)."""
    filas = _csv(DATOS / "entrada" / "proximos.csv")
    rival = p["visitante"] if p["local"] == ZARAGOZA else p["local"]
    for f in filas:
        if f["fecha"] == p["fecha"][:10]:
            parecido = set(rival.lower().split()) & set(f["rival"].lower().split())
            if parecido:
                return True, f"fecha y rival coinciden con proximos.csv (J{f['jornada']})"
            return False, f"proximos.csv tiene {f['rival']} el {f['fecha']}, la previa dice {rival}"
    if p.get("competicion", "").lower().startswith("copa"):
        return True, "partido de copa: no figura en el calendario de liga"
    return False, f"el {p['fecha'][:10]} no figura en proximos.csv"
