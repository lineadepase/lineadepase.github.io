"""
Plantilla oficial de las imágenes de resultado del Real Zaragoza.

Compone por código (SVG + Chromium) el césped, el medallón, los colores de los dos
equipos, el estadio, los monumentos, el balón, los nombres curvados, los escudos,
el marcador, la franja de datos y la firma. Ningún texto, escudo ni marcador se
genera con IA. Especificación: ../plantilla-resultado/ESPECIFICACION.md.

Antes de escribir una imagen publicable comprueba los datos del partido, los
recursos y la composición. Si algo falla no se escribe la imagen y el motivo
queda en control_<id>.json.

Uso, desde la raíz del repositorio:
    python analisis/real-zaragoza/codigo/plantilla_resultado.py partido.json --salida CARPETA
    ... --prueba                    muestra aunque falten recursos, con marca «PRUEBA · NO PUBLICAR»
    ... --texto pie.txt             comprueba además el texto de la publicación contra el partido
    ... --texto pie.txt --solo-texto    comprueba solo el texto, sin generar imágenes
    ... --registrar programada      anota la publicación para que no se repita
    plantilla_resultado.py --recursos "Real Zaragoza" "Rival" "Estadio"   qué falta para el próximo partido
"""

import argparse
import base64
import hashlib
import io
import json
import os
import re
import sys
import unicodedata
from datetime import date, datetime
from html import escape
from pathlib import Path
from urllib.parse import urlparse
from zoneinfo import ZoneInfo

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

import plantilla_arte as arte

CODIGO = Path(__file__).resolve().parent
PLANTILLA = CODIGO.parent / "plantilla-resultado"
SALIDA_POR_DEFECTO = CODIGO.parent / "datos" / "salida" / "resultado"
REGISTRO = SALIDA_POR_DEFECTO / "publicaciones.json"
ZARAGOZA = "real-zaragoza"
NOMBRES_SALIDA = {"web": "resultado_web", "vertical": "resultado_1_portada", "historia": "resultado_historia"}

R = 505            # radio del medallón en sus coordenadas (centro 0, 0)
CELDA = 4          # tamaño de la rejilla usada para colocar ilustraciones sin que se corten


def leer_json(ruta):
    return json.loads(Path(ruta).read_text(encoding="utf-8"))


def cargar_config():
    return leer_json(PLANTILLA / "plantilla.json")


def cargar_equipos():
    return leer_json(PLANTILLA / "equipos.json")


def normalizar(texto):
    sin = unicodedata.normalize("NFKD", str(texto)).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", " ", sin.lower()).strip()


def buscar(tabla, nombre):
    """Clave de un equipo o estadio por clave, nombre o alias (sin distinguir tildes)."""
    n = normalizar(nombre)
    for clave, ficha in tabla.items():
        if n in {normalizar(x) for x in [clave, ficha["nombre"], *ficha.get("alias", [])]}:
            return clave
    return None


class Control:
    def __init__(self):
        self.comprobaciones = []

    def anotar(self, ident, ok, detalle=""):
        self.comprobaciones.append({"id": ident, "ok": bool(ok), "detalle": detalle})
        return bool(ok)

    @property
    def ok(self):
        return all(c["ok"] for c in self.comprobaciones)

    @property
    def motivos(self):
        return [f"{c['id']}: {c['detalle']}" for c in self.comprobaciones if not c["ok"]]


def id_partido(p, registro):
    local = buscar(registro["equipos"], p.get("local", "")) or normalizar(p.get("local", "")).replace(" ", "-")
    visitante = buscar(registro["equipos"], p.get("visitante", "")) or normalizar(p.get("visitante", "")).replace(" ", "-")
    return f"{p.get('fecha', 'sin-fecha')}-{local}-{visitante}"


# ---------------------------------------------------------------- datos del partido

def comprobar_datos(p, config, registro, control, hoy=None):
    hoy = hoy or datetime.now(ZoneInfo("Europe/Madrid")).date()
    faltan = [k for k in ("fecha", "competicion", "local", "visitante", "goles_local", "goles_visitante", "estadio", "estado")
              if p.get(k) in (None, "")]
    control.anotar("datos-completos", not faltan, "faltan: " + ", ".join(faltan) if faltan else "")
    if faltan:
        return False
    control.anotar("partido-finalizado", p["estado"] == "finalizado", f"estado «{p['estado']}»")
    try:
        dia = date.fromisoformat(str(p["fecha"]))
        control.anotar("fecha", dia <= hoy, f"{dia} es posterior a hoy ({hoy})" if dia > hoy else str(dia))
    except ValueError:
        control.anotar("fecha", False, f"fecha no válida: {p['fecha']}")
        return False
    goles = (p["goles_local"], p["goles_visitante"])
    enteros = all(isinstance(g, int) and not isinstance(g, bool) and 0 <= g <= 30 for g in goles)
    control.anotar("marcador", enteros, f"{goles[0]}-{goles[1]}")
    local, visitante = buscar(registro["equipos"], p["local"]), buscar(registro["equipos"], p["visitante"])
    control.anotar("equipos-distintos", normalizar(p["local"]) != normalizar(p["visitante"]) and (local is None or local != visitante), "")
    control.anotar("juega-el-zaragoza", ZARAGOZA in (local, visitante), f"{p['local']} - {p['visitante']}")
    competicion = normalizar(p["competicion"])
    control.anotar("fase", bool(p.get("fase")) or "amistoso" in competicion or "trofeo" in competicion,
                   "falta la jornada o la fase" if not p.get("fase") else p["fase"])

    # Dos fuentes de sitios distintos, con el mismo marcador y consultadas el día del partido o después
    validas, errores = set(), []
    for f in p.get("fuentes", []):
        sitio = urlparse(str(f.get("url", ""))).netloc.lower().removeprefix("www.")
        if not sitio:
            errores.append("fuente sin dirección")
        elif f.get("marcador") != f"{goles[0]}-{goles[1]}":
            errores.append(f"{sitio} da {f.get('marcador')}")
        elif str(f.get("consultado", "")) < str(p["fecha"]):
            errores.append(f"{sitio} consultada antes del partido")
        else:
            validas.add(sitio)
    minimo = config["control"]["fuentes_minimas"]
    discrepa = any(" da " in e for e in errores)
    control.anotar("resultado-contrastado", len(validas) >= minimo and not discrepa,
                   f"{len(validas)} de {minimo} fuentes válidas" + (": " + "; ".join(errores) if errores else ""))

    if p.get("goles"):
        cuenta = [sum(1 for g in p["goles"] if g.get("equipo") == lado) for lado in ("local", "visitante")]
        control.anotar("goleadores-cuadran", cuenta == list(goles) and enteros, f"goles anotados {cuenta[0]}-{cuenta[1]}")
    elif enteros and sum(goles) > 0:
        control.anotar("goleadores-cuadran", False, f"marcador {goles[0]}-{goles[1]} sin goleadores anotados")
    if p.get("penaltis"):
        pen = p["penaltis"]
        control.anotar("tanda", len(pen) == 2 and pen[0] != pen[1] and (goles[0] == goles[1] or bool(p.get("eliminatoria_global"))),
                       f"tanda {pen} con marcador {goles[0]}-{goles[1]}")
    return control.ok


# ---------------------------------------------------------------- recursos

def sha256(ruta):
    return hashlib.sha256(Path(ruta).read_bytes()).hexdigest()


def _recurso(ficha, nombre, control, prueba):
    """Devuelve la ruta de un recurso verificado o None (y lo anota)."""
    if not ficha or not ficha.get("archivo") or not ficha.get("verificado"):
        control.anotar(nombre, False, "sin recurso verificado" + (f" ({ficha['nota']})" if ficha and ficha.get("nota") else ""))
        return None
    ruta = (PLANTILLA / ficha["archivo"]).resolve()
    if not ruta.is_file():
        control.anotar(nombre, False, f"no existe {ficha['archivo']}")
        return None
    faltan = [k for k in ("sha256", "fuente", "licencia", "consultado") if not ficha.get(k)]
    if faltan:
        control.anotar(nombre, False, "faltan datos del recurso: " + ", ".join(faltan))
        return None
    if sha256(ruta) != ficha["sha256"]:
        control.anotar(nombre, False, "el archivo ha cambiado desde que se verificó (sha256 distinto)")
        return None
    control.anotar(nombre, True, ficha["archivo"])
    return ruta


def _hex(color):
    return tuple(int(color[i:i + 2], 16) for i in (1, 3, 5))


def luminancia(color):
    def canal(c):
        c /= 255
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = (canal(float(x)) for x in _hex(color))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contraste(a, b):
    x, y = sorted((luminancia(a), luminancia(b)), reverse=True)
    return (x + 0.05) / (y + 0.05)


def distancia_color(a, b):
    return sum((x - y) ** 2 for x, y in zip(_hex(a), _hex(b))) ** 0.5


def resolver(p, config, registro, control, prueba):
    """Reúne equipos, colores, escudos, monumentos y estadio del partido."""
    equipos = []
    for lado in ("local", "visitante"):
        clave = buscar(registro["equipos"], p[lado])
        ficha = registro["equipos"].get(clave)
        if ficha is None:
            control.anotar(f"equipo-{lado}", False, f"«{p[lado]}» no está en equipos.json")
            ficha = {"nombre": p[lado], "ciudad": None, "colores": {}, "escudo": None, "monumentos": []}
        colores = ficha.get("colores", {})
        ok = bool(colores.get("verificado") and colores.get("principal"))
        control.anotar(f"colores-{lado}", ok, colores.get("fuente", "") if ok else "colores sin verificar")
        e = {"clave": clave, "nombre": ficha["nombre"], "ciudad": ficha.get("ciudad"),
             "principal": colores.get("principal") if ok else ("#8d99a6" if lado == "local" else "#c9d0d8"),
             "secundario": (colores.get("secundario") if ok else None) or config["colores"]["azul_aro"],
             "escudo": _recurso(ficha.get("escudo"), f"escudo-{lado}", control, prueba)}
        e["candidatos"] = ficha.get("monumentos", [])
        e["skyline_ficha"] = ficha.get("skyline")
        equipos.append(e)
    local, visitante = equipos
    if distancia_color(local["principal"], visitante["principal"]) < 90:   # mitades casi iguales
        visitante["principal"], visitante["secundario"] = visitante["secundario"], visitante["principal"]

    usados = set()
    for lado, e in zip(("local", "visitante"), equipos):
        e["monumentos"], pendientes = [], []
        sk = e.get("skyline_ficha")             # skyline completo de la ciudad: se usa tal cual, en lugar de los monumentos
        if sk and sk.get("verificado") and sk.get("archivo"):
            ruta = _recurso(sk, f"skyline-{lado}", control, prueba)
            if ruta is not None:
                e["monumentos"] = [{"id": f"skyline-{e['clave']}", "nombre": sk.get("nombre", "Skyline"), "ruta": ruta,
                                    "tintar": sk.get("tintar", True)}]
                e["pendientes"] = []
                control.anotar(f"monumentos-{lado}", True, "skyline de la ciudad")
                continue
        for m in e["candidatos"]:
            ruta = None
            if m.get("verificado") and m.get("archivo"):
                ruta = _recurso(m, f"monumento-{m['id']}", control, prueba)
            if ruta is None:
                pendientes.append(m["nombre"])
                continue
            huella = sha256(ruta)
            if huella in usados or m["id"] in usados:
                continue
            usados.update({huella, m["id"]})
            e["monumentos"].append({"id": m["id"], "nombre": m["nombre"], "ruta": ruta, "tintar": m.get("tintar", True)})
        e["pendientes"] = pendientes
        minimo = config["control"]["monumentos_minimos_por_equipo"]
        control.anotar(f"monumentos-{lado}", len(e["monumentos"]) >= minimo,
                       f"{len(e['monumentos'])} verificados" + ("; pendientes: " + ", ".join(pendientes) if pendientes else ""))

    # El mismo número a cada lado
    maximo = config["control"]["monumentos_maximos_por_equipo"]
    for e in equipos:                       # cada ciudad, con todos sus monumentos (hasta el máximo)
        n = min(maximo, len(e["monumentos"]))
        if prueba and n < 1:
            nombres = [m["nombre"] for m in e["monumentos"]] + e["pendientes"]
            e["monumentos"] = (e["monumentos"] + [{"id": f"pendiente-{x}", "nombre": x, "ruta": None, "tintar": True}
                                                  for x in nombres[len(e["monumentos"]):]])[:maximo]
        else:
            e["monumentos"] = e["monumentos"][:n]

    clave = buscar(registro["estadios"], p["estadio"])
    ficha = registro["estadios"].get(clave)
    if ficha is None:
        control.anotar("estadio", False, f"«{p['estadio']}» no está en equipos.json")
        estadio = {"nombre": p["estadio"], "ruta": None, "tintar": True}
    else:
        ilu = ficha.get("ilustracion")
        estadio = {"nombre": ficha["nombre"], "ruta": _recurso(ilu, "estadio", control, prueba),
                   "tintar": (ilu or {}).get("tintar", True)}
        propio = registro["equipos"].get(local["clave"], {}).get("estadio")
        if propio and clave != propio and not p.get("sede_neutral") and p.get("estadio_confirmado") is not True:
            control.anotar("estadio-del-local", False, f"{ficha['nombre']} no es el estadio habitual del local; "
                           "indica «estadio_confirmado»: true si se ha comprobado")
    return local, visitante, estadio


# ---------------------------------------------------------------- ilustraciones: tinte y colocación

def _png_data(datos):
    return "data:image/png;base64," + base64.b64encode(datos).decode()


def _recortar(imagen):
    imagen = imagen.convert("RGBA")
    caja = imagen.getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox()
    return imagen.crop(caja) if caja else imagen


def _hueco_pendiente(nombre, ancho=1.0):
    """Marcador de posición evidente, solo para pruebas."""
    w, h = int(300 * ancho), 300 if ancho == 1.0 else 180
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for x in range(8, w - 8, 36):
        for y in (4, h - 10):
            d.rectangle([x, y, x + 20, y + 6], fill=(0, 0, 0, 255))
    for y in range(8, h - 8, 36):
        for x in (4, w - 10):
            d.rectangle([x, y, x + 6, y + 20], fill=(0, 0, 0, 255))
    return im


def _ilustracion(item, tinta):
    if item["ruta"] is None:
        im = _hueco_pendiente(item["nombre"], 1.9 if item.get("estadio") else 1.0)
    else:
        im = _recortar(Image.open(item["ruta"]))
    if item["tintar"] or item["ruta"] is None:
        alfa = im.getchannel("A")
        if luminancia(tinta) > 0.5 and item["ruta"] is not None:
            # En blanco sobre color, los trazos finos se pierden: se engrosan ligeramente
            lado = max(3, round(max(im.size) / 450) | 1)
            alfa = alfa.filter(ImageFilter.MaxFilter(lado))
        liso = Image.new("RGBA", im.size, _hex(tinta) + (255,))
        liso.putalpha(alfa)
        im = liso
    return im


def _rejilla():
    eje = np.arange(-R, R, CELDA) + CELDA / 2
    x, y = np.meshgrid(eje, eje)
    return x, y


def zonas_libres(cartel_medio=184):
    """Zonas del medallón donde puede ir una ilustración sin pisar nada ni cortarse."""
    x, y = _rejilla()
    disco = x ** 2 + y ** 2 <= (R - 22) ** 2
    ventana = x ** 2 + (y - 112) ** 2 <= 326 ** 2
    r_aro = np.sqrt(x ** 2 + (y - 112) ** 2)
    angulo = np.degrees(np.arctan2(112 - y, x))
    aro = (r_aro >= 310) & (r_aro <= 409) & (angulo >= 12) & (angulo <= 168)
    cartel = (np.abs(x) <= cartel_medio + 6) & (y >= -334) & (y <= -272)
    libre = disco & ~ventana & ~aro & ~cartel & (y < 214)
    return libre, x, y


def _mascara(im, ancho, alto):
    a = im.getchannel("A").resize((max(1, ancho // CELDA), max(1, alto // CELDA)), Image.BILINEAR)
    return np.asarray(a) > 40


def _colocar(libre, im, ancho, zona, ancla):
    """Mejor posición (x, y de la esquina) para una ilustración de ese ancho dentro de la zona, o None."""
    alto = max(1, round(ancho * im.height / im.width))
    m = _mascara(im, ancho, alto)
    h, w = m.shape
    x0, y0, x1, y1 = zona
    mejor = None
    for fy in range((y0 + R) // CELDA, (y1 + R) // CELDA - h + 1):
        for fx in range((x0 + R) // CELDA, (x1 + R) // CELDA - w + 1):
            trozo = libre[fy:fy + h, fx:fx + w]
            if trozo.shape != m.shape or not trozo[m].all():
                continue
            px, py = fx * CELDA - R, fy * CELDA - R
            d = (px + ancho / 2 - ancla[0]) ** 2 + (py + alto / 2 - ancla[1]) ** 2
            if mejor is None or d < mejor[0]:
                mejor = (d, px, py)
    return None if mejor is None else (mejor[1], mejor[2], ancho, alto)


def _ocupar(libre, im, caja):
    px, py, ancho, alto = caja
    m = _mascara(im, ancho, alto)
    fy, fx = (py + R) // CELDA, (px + R) // CELDA
    sitio = np.zeros_like(libre)
    sitio[fy:fy + m.shape[0], fx:fx + m.shape[1]] = m
    crecida = np.asarray(Image.fromarray((sitio * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))) > 0
    libre[crecida] = False


AROS_CENTRO_Y, ARO_EXTERIOR = 112, 409   # centro y radio exterior del aro de los nombres


def _franja(imagenes, ancho_total, alto, solape=0.12):
    """Franja de skyline de una ciudad con el ancho pedido. Cada monumento tiene su tramo
    (proporcional a su anchura natural) y se escala para caber en él sin pasar de la altura máxima:
    las torres quedan altas y los edificios bajos y anchos, como en un skyline real. Todos
    alineados por la base, con un ligero solape. Devuelve la franja y la altura del más bajo."""
    ancho_total = max(1, int(round(ancho_total)))
    pesos = [max(0.6, im.width / im.height) ** 0.5 for im in imagenes]
    tramos = [ancho_total * p / sum(pesos) * (1 + solape) for p in pesos]
    piezas = []
    for im, tramo in zip(imagenes, tramos):
        k = min(alto / im.height, tramo / im.width)
        piezas.append(im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS))
    franja = Image.new("RGBA", (ancho_total, alto), (0, 0, 0, 0))
    x = 0.0
    for pz, p in zip(piezas, pesos):
        hueco = ancho_total * p / sum(pesos)
        franja.alpha_composite(pz, (int(round(min(max(0, x + (hueco - pz.width) / 2), ancho_total - pz.width))), alto - pz.height))
        x += hueco
    return franja, min(pz.height for pz in piezas)


def _curvar(franja, t_fin, t_ini, r0, alto):
    """Dobla la franja sobre el aro: la base sigue la circunferencia de radio r0 (centro del aro)
    entre los ángulos t_ini y t_fin (grados), y la altura crece hacia fuera."""
    src = np.asarray(franja)
    h_src, w_src = src.shape[:2]
    lado = 2 * R
    x, y = np.meshgrid(np.arange(lado) - R + 0.5, np.arange(lado) - R + 0.5)
    r = np.hypot(x, AROS_CENTRO_Y - y)
    t = np.degrees(np.arctan2(AROS_CENTRO_Y - y, x))
    u = (t - t_ini) / (t_fin - t_ini) * (w_src - 1)
    v = (r0 + alto - r) / alto * (h_src - 1)
    dentro = (u >= 0) & (u <= w_src - 1) & (v >= 0) & (v <= h_src - 1)
    ui = np.clip(np.rint(u).astype(int), 0, w_src - 1); vi = np.clip(np.rint(v).astype(int), 0, h_src - 1)
    out = np.zeros((lado, lado, 4), np.uint8)
    out[dentro] = src[vi[dentro], ui[dentro]]
    im = Image.fromarray(out)
    caja = im.getbbox()
    if not caja:
        return None, None
    return im.crop(caja), (caja[0] - R, caja[1] - R, caja[2] - caja[0], caja[3] - caja[1])


CENTRO_NOMBRE = {"local": 129.5, "visitante": 129.5}    # mitad del arco del nombre, medida en el lado local (grados)
T_FIN_CINTA = 166                                         # extremo exterior de la cinta del nombre (lado local)
T_CARTEL = 104                                            # ángulo donde termina el cartel del estadio (lado local)


def arcos_de_nombres(informe):
    """Arco (grados) que ocupa cada nombre en el aro, medido en el primer render."""
    arcos = {}
    for lado in ("local", "visitante"):
        t = informe["textos"]
        if f"nombre-{lado}" in t:
            arcos[lado] = np.degrees(t[f"nombre-{lado}"]["ancho"] / 339)
        else:
            arcos[lado] = max(np.degrees(t.get(f"nombre-{lado}", {}).get("ancho", 0) / 364),
                              np.degrees(t.get(f"nombre-{lado}-2", {}).get("ancho", 0) / 328))
    est = informe["textos"].get("estadio")
    arcos["cartel"] = (min(420, est["ancho"] + 32) / 2) if est else 184     # medio ancho del cartel del estadio
    return arcos


def _skyline_sobre_aro(libre, local, visitante, puestas, tinta_oscura, config, control, arcos):
    """Skyline de cada ciudad (sus monumentos repartidos en una franja) curvado sobre el borde exterior
    del aro, encima de su nombre y con el mismo arco que el nombre. Misma altura a los dos lados."""
    lados = []
    for lado, e in (("local", local), ("visitante", visitante)):
        if not e["monumentos"]:
            continue
        tinta = tinta_oscura if contraste(tinta_oscura, e["principal"]) >= contraste("#ffffff", e["principal"]) else "#ffffff"
        c = contraste(tinta, e["principal"])
        for m in e["monumentos"]:
            if m["tintar"]:
                control.anotar(f"contraste-{m['id']}", c >= config["control"]["contraste_siluetas"], f"{c:.1f}:1")
        lados.append((lado, e["monumentos"], [_ilustracion(m, tinta) for m in e["monumentos"]]))
    if not lados:
        return libre
    r0 = ARO_EXTERIOR + 2
    elegido = None
    minimo_alto = config["control"]["lado_minimo_monumento"] * 0.6
    t_cartel = max(T_CARTEL, np.degrees(np.arccos(-(arcos.get("cartel", 184) + 12) / (r0 + 40))))   # el skyline empieza tras el cartel
    def colocar_lado(lado, ms, ims, copia):
        """El skyline de un lado, lo más grande que quepa (independiente del otro lado)."""
        for quitar in range(0, 4):                      # primero bajar la altura; solo si no, quitar monumentos
            n = max(1, len(ims) - quitar)
            for alto_max in range(220, 40, -4):
                ini, fin = T_FIN_CINTA, t_cartel        # toda la cinta del nombre: del cartel al final del recuadro
                if lado == "visitante":
                    ini, fin = 180 - fin, 180 - ini
                largo = np.radians(abs(ini - fin)) * (r0 + alto_max / 3)
                franja, menor = _franja(ims[:n], largo, alto_max)
                if menor < 18:
                    break
                im, caja = _curvar(franja, fin, ini, r0, franja.height)
                if im is None:
                    continue
                fx, fy = (caja[0] + R) // CELDA, (caja[1] + R) // CELDA
                msk = _mascara(im, caja[2], caja[3])
                trozo = copia[fy:fy + msk.shape[0], fx:fx + msk.shape[1]] if fx >= 0 and fy >= 0 else None
                if trozo is not None and trozo.shape == msk.shape and trozo[msk].all():
                    return ms[:n], im, caja
            if n == 1:
                break
        return None

    copia, intento = libre.copy(), []
    for lado, ms, ims in lados:
        puesto = colocar_lado(lado, ms, ims, copia)
        if puesto is None:
            break
        _ocupar(copia, puesto[1], puesto[2])
        intento.append(puesto)
    if len(intento) == len(lados):
        elegido = (intento, copia)
    minimo = config["control"]["lado_minimo_monumento"]
    ok = elegido is not None and all(max(c[2], c[3]) >= minimo for _, _, c in elegido[0])
    control.anotar("encaje-monumentos-arriba", ok, "" if ok else "el skyline no cabe sobre el aro con tamaño suficiente")
    if not elegido:
        return libre
    for ms, im, caja in elegido[0]:
        puestas.append({"im": im, "caja": caja, "clase": "monumento", "pendiente": any(m["ruta"] is None for m in ms),
                        "nombre": " · ".join(m["nombre"] for m in ms)})
    return elegido[1]


def colocar_ilustraciones(local, visitante, estadio, config, control, arcos=None):
    """Coloca estadio y monumentos; los dos lados usan la misma escala en cada altura."""
    libre, _, _ = zonas_libres(arcos.get("cartel", 184) if arcos else 184)
    puestas = []
    tinta_oscura = config["colores"]["azul_aro"]

    estadio = {**estadio, "estadio": True}
    # El estadio queda sobre las dos mitades
    def peor(tinta):
        return min(contraste(tinta, e["principal"]) for e in (local, visitante))
    # Tres tintas alternativas para el estadio entero: se usa la que mejor contrasta con las DOS mitades.
    tinta_estadio = max(config["colores"].get("tintas_estadio", [tinta_oscura, "#ffffff", "#8a94a6"]), key=peor)
    placa = False
    im = _ilustracion(estadio, tinta_estadio if estadio["tintar"] else tinta_oscura)
    caja = None
    for ancho in range(300, 120, -8):                   # estadio más estrecho: deja sitio a los skylines
        caja = _colocar(libre, im, ancho, (-160, -486, 160, -332), (0, -405))
        if caja and caja[3] <= 150:
            break
        caja = None
    ok = caja is not None and caja[3] >= config["control"]["alto_minimo_estadio"]
    control.anotar("encaje-estadio", ok, "" if ok else "la ilustración del estadio no cabe con tamaño suficiente")
    if caja:
        puestas.append({"im": im, "caja": caja, "clase": "estadio", "placa": placa, "pendiente": estadio["ruta"] is None, "nombre": estadio["nombre"]})
        _ocupar(libre, im, caja)

    if arcos is not None:
        libre = _skyline_sobre_aro(libre, local, visitante, puestas, tinta_oscura, config, control, arcos)
    alturas = []
    for i, (altura, zona, ancla, ancho_max) in enumerate(alturas, start=1):
        pareja = []
        for signo, e in ((-1, local), (1, visitante)):
            if i >= len(e["monumentos"]):
                continue
            m = e["monumentos"][i]
            tinta = tinta_oscura if contraste(tinta_oscura, e["principal"]) >= contraste("#ffffff", e["principal"]) else "#ffffff"
            control_tinta = contraste(tinta, e["principal"])
            if m["tintar"]:
                control.anotar(f"contraste-{m['id']}", control_tinta >= config["control"]["contraste_siluetas"], f"{control_tinta:.1f}:1")
            z = zona if signo < 0 else (-zona[2], zona[1], -zona[0], zona[3])
            pareja.append((m, _ilustracion(m, tinta), z, (ancla[0] if signo < 0 else -ancla[0], ancla[1])))
        if not pareja:
            continue
        area = None
        for lado_obj in range(ancho_max, 60, -6):                    # mismo tamaño máximo a ambos lados
            intento = []
            copia = libre.copy()
            for m, im, z, anc in pareja:
                ancho = round(lado_obj * min(1.0, (im.width / im.height) ** 0.5) if im.height > im.width else lado_obj)
                caja = _colocar(copia, im, ancho, z, anc)
                if caja is None:
                    break
                _ocupar(copia, im, caja)
                intento.append((m, im, caja))
            if len(intento) == len(pareja):
                area = intento
                libre = copia
                break
        minimo = config["control"]["lado_minimo_monumento"]
        ok = area is not None and all(max(c[2], c[3]) >= minimo for _, _, c in area)
        control.anotar(f"encaje-monumentos-{altura}", ok, "" if ok else "no caben sin cortarse con tamaño suficiente")
        for m, im, caja in area or []:
            puestas.append({"im": im, "caja": caja, "clase": "monumento", "pendiente": m["ruta"] is None, "nombre": m["nombre"]})
    return puestas


def preparar_escudo(ruta):
    """Escudo recortado y su tamaño: igual superficie visible a ambos lados, sin deformar."""
    im = _recortar(Image.open(ruta))
    opacos = (np.asarray(im.getchannel("A")) > 40).mean()
    forma = im.width / im.height
    alto = ((25500 / max(opacos, 0.2)) / forma) ** 0.5
    ancho = alto * forma
    escala = min(1.0, 178 / ancho, 214 / alto)
    datos = io.BytesIO()
    im.save(datos, "PNG")
    return _png_data(datos.getvalue()), ancho * escala, alto * escala


# ---------------------------------------------------------------- composición

def _fuentes_css(config):
    carpeta = (PLANTILLA / config["fuentes"]["carpeta"]).resolve()
    t = config["fuentes"]["titulos"]
    reglas = []
    for peso, archivo in t["archivos"].items():
        dato = base64.b64encode((carpeta / archivo).read_bytes()).decode()
        reglas.append(f"@font-face{{font-family:'{t['familia']}';font-weight:{peso};src:url(data:font/woff2;base64,{dato}) format('woff2')}}")
    return "".join(reglas)


def _punto(r, grados, cy=112):
    a = np.radians(grados)
    return f"{r * np.cos(a):.2f},{cy - r * np.sin(a):.2f}"


def _sector(r1, r2, a1, a2):
    return (f"M{_punto(r2, a1)} A{r2},{r2} 0 0 1 {_punto(r2, a2)} "
            f"L{_punto(r1, a2)} A{r1},{r1} 0 0 0 {_punto(r1, a1)} Z")


def fecha_corta(fecha):
    d = date.fromisoformat(str(fecha))
    return f"{d.day:02d}/{d.month:02d}/{d.year}"


def _apellido(nombre):
    """Nombre corto: completo si es breve («Pau Sans»), si no el apellido («Sangalli»)."""
    nombre = str(nombre).strip()
    return nombre if len(nombre) <= 10 else nombre.split()[-1]


def _goleadores_svg(p, navy):
    """Goleadores con su minuto (y expulsados con una tarjeta roja) bajo el escudo de cada equipo.
    Varios goles del mismo jugador se agrupan: «Espiau 12', 68'». Máximo tres líneas por lado."""
    filas = []
    for lado, cx in (("local", -216), ("visitante", 216)):
        orden, por_jugador = [], {}
        for g in p.get("goles", []):
            if g.get("equipo") != lado or not g.get("minuto"):
                continue
            nombre = _apellido(g["jugador"]) + (" (p.p.)" if g.get("propia") else "") + (" (p)" if g.get("penalti") else "")
            if nombre not in por_jugador:
                orden.append(nombre); por_jugador[nombre] = []
            por_jugador[nombre].append(f"{g['minuto']}'")
        lineas = [(f"{n} {', '.join(por_jugador[n])}", False) for n in orden]
        lineas += [(f"{_apellido(r['jugador'])} {r['minuto']}'", True) for r in p.get("rojas", []) if r.get("equipo") == lado]
        if len(lineas) > 3:
            lineas = lineas[:2] + [(f"+{len(lineas) - 2} más", False)]
        # Con tres líneas hay menos altura hasta la franja inferior: letra y paso algo menores
        tam, paso, y0 = (29, 32, 182) if len(lineas) <= 2 else (25, 26, 170)
        for i, (texto, roja) in enumerate(lineas):
            marca = '<tspan fill="#e02424" stroke="none">▮ </tspan>' if roja else ""
            filas.append(f'<text x="{cx}" y="{y0 + i * paso}" text-anchor="middle" font-size="{tam}" font-weight="800" fill="#ffffff" '
                         f'stroke="{navy}" stroke-width="6" paint-order="stroke">{marca}{escape(texto)}</text>')
    return f'<g id="goleadores">{"".join(filas)}</g>' if filas else ""


def _cifras_svg(cifras, navy):
    """Posesión y tiros bajo el marcador, si están publicados."""
    if not cifras:
        return ""
    t = f"{cifras['posesion_local']}% · POSESIÓN · {cifras['posesion_visitante']}%"
    lineas = [t]
    if "tiros_local" in cifras:
        lineas.append(f"{cifras['tiros_local']} · TIROS · {cifras['tiros_visitante']}")
    return "".join(f'<text x="0" y="{176 + i * 28}" text-anchor="middle" font-size="22" font-weight="800" fill="#ffffff" '
                   f'stroke="{navy}" stroke-width="5" paint-order="stroke" letter-spacing="1">{escape(l)}</text>'
                   for i, l in enumerate(lineas))


def _mvp_svg(mvp, formato, ancho, alto, navy, oro):
    """Jugador del partido según los datos, fuera del medallón: bajo el círculo en 4:5 y a la derecha en 16:9."""
    if not mvp:
        return ""
    if formato == "vertical":
        x, y, w = ancho / 2, alto - 126, 900
    elif formato == "historia":
        x, y, w = ancho / 2, 1300, 960
    else:
        x, y, w = ancho - 250, alto / 2 - 90, 420
    ancla = "middle"
    return (f'<g id="mvp"><rect x="{x - w / 2}" y="{y}" width="{w}" height="{128 if formato != "vertical" else 96}" rx="16" fill="{navy}" opacity=".92" stroke="{oro}" stroke-width="3"/>'
            f'<text x="{x}" y="{y + 34}" text-anchor="{ancla}" font-size="24" font-weight="800" fill="{oro}" letter-spacing="2">★ JUGADOR DEL PARTIDO · DATOS</text>'
            + (f'<text x="{x}" y="{y + 74}" text-anchor="{ancla}" font-size="38" font-weight="900" fill="#ffffff">{escape(mvp["jugador"].upper())}</text>'
               f'<text x="{x}" y="{y + 108}" text-anchor="{ancla}" font-size="24" font-weight="700" fill="#d7dde8">{escape(mvp["justificacion"])}</text>'
               if formato != "vertical" else
               f'<text x="{x}" y="{y + 76}" text-anchor="{ancla}" font-size="34" font-weight="900" fill="#ffffff">{escape(mvp["jugador"].upper())} <tspan font-size="26" font-weight="700" fill="#d7dde8">· {escape(mvp["justificacion"])}</tspan></text>')
            + '</g>')


def _ribetes(local, visitante, grosor=40):
    """Ribete del color secundario en el borde exterior de cada mitad (como el remate de una camiseta),
    para que se vean los dos colores del equipo. Solo si el secundario se distingue del principal."""
    r = R - 12 - grosor / 2
    trazos = []
    for e, barrido in ((local, 0), (visitante, 1)):
        sec = e.get("secundario")
        if sec and distancia_color(sec, e["principal"]) >= 90:
            trazos.append(f'<path d="M0,{-r} A{r},{r} 0 0 {barrido} 0,{r}" fill="none" stroke="{sec}" stroke-width="{grosor}"/>')
    return "".join(trazos)


def componer_svg(p, local, visitante, estadio, puestas, config, formato, prueba):
    c, t = config["colores"], config["tamanos"]
    f = config["formatos"][formato]
    ancho, alto = f["ancho"], f["alto"]
    navy, oro = c["azul_aro"], c["dorado"]

    def tinta_nombre(e):
        for color in (e["principal"], e["secundario"]):
            if contraste(color, navy) >= 7 and color.lower() != "#ffffff":
                return color
        return "#ffffff"

    fondo = _png_data(arte.cesped(ancho, alto, config["semilla_fondo"]))
    balon = _png_data(arte.balon())

    imagenes = []
    for q in puestas:
        px, py, w, h = q["caja"]
        datos = io.BytesIO()
        q["im"].save(datos, "PNG")
        extra = ""
        if q["pendiente"]:
            tinta = _hex_de(q["im"])
            palabras, lineas = q["nombre"].split(), [""]
            for palabra in palabras:
                if len(lineas[-1]) + len(palabra) > (22 if q["clase"] == "estadio" else 11) and lineas[-1]:
                    lineas.append("")
                lineas[-1] = (lineas[-1] + " " + palabra).strip()
            lineas = ["Pendiente"] + lineas
            paso = min(19, h / (len(lineas) + 1))
            inicio = py + h / 2 - paso * (len(lineas) - 1) / 2 + paso * 0.35
            extra = "".join(f'<text class="aviso" x="{px + w / 2}" y="{inicio + i * paso:.1f}" font-size="{paso * 0.92:.1f}" fill="{tinta}">{escape(l)}</text>'
                            for i, l in enumerate(lineas))
        if q.get("placa"):
            imagenes.append(f'<rect x="{px - 8}" y="{py - 6}" width="{w + 16}" height="{h + 12}" rx="14" fill="#ffffff" opacity=".94"/>')
        imagenes.append(f'<image class="{q["clase"]}" x="{px}" y="{py}" width="{w}" height="{h}" href="{_png_data(datos.getvalue())}"/>{extra}')

    escudos = []
    for lado, e, cx in (("local", local, -216), ("visitante", visitante, 216)):
        if e["escudo"]:
            href, w, h = preparar_escudo(e["escudo"])
            escudos.append(f'<image id="escudo-{lado}" x="{cx - w / 2:.1f}" y="{46 - h / 2:.1f}" width="{w:.1f}" height="{h:.1f}" href="{href}" filter="url(#sombra-escudo)"/>')
        else:
            escudos.append(f'<g id="escudo-{lado}"><circle cx="{cx}" cy="46" r="82" fill="#ffffff" stroke="{navy}" stroke-width="6" stroke-dasharray="14 10"/>'
                           f'<text class="aviso" x="{cx}" y="38" font-size="30" fill="{navy}">Pendiente</text>'
                           f'<text class="aviso" x="{cx}" y="72" font-size="30" fill="{navy}">escudo</text></g>')

    goleadores = _goleadores_svg(p, navy)

    nota = ""
    if p.get("penaltis"):
        nota = f"Penaltis {p['penaltis'][0]}-{p['penaltis'][1]}"
    elif p.get("prorroga"):
        nota = "Tras la prórroga"
    pildora = (f'<rect x="-112" y="170" width="224" height="46" rx="23" fill="{navy}" stroke="{oro}" stroke-width="3"/>'
               f'<text id="nota" x="0" y="203" font-size="32" font-weight="800" fill="#ffffff" text-anchor="middle">{escape(nota.upper())}</text>') if nota else ""

    iconos = {
        "calendario": '<g fill="none" stroke="ORO" stroke-width="3.4" stroke-linejoin="round"><rect x="2" y="6" width="30" height="27" rx="3"/><path d="M2 14H32M10 2V10M24 2V10"/></g><path fill="ORO" d="M8 19h5v4H8zm7 0h5v4h-5zm7 0h5v4h-5zM8 26h5v4H8zm7 0h5v4h-5z"/>',
        "trofeo": '<path fill="ORO" d="M8 2h18v4h7v4c0 6-4 9-8 9-1.4 3-3.6 4.6-6 5v4h6v6H9v-6h6v-4c-2.4-.4-4.6-2-6-5-4 0-8-3-8-9V6h7zm-3 8c0 3 1.6 4.6 3.4 5C8.100 13.5 8 12 8 10zm21 0c0 2-.1 3.500-.4 5 1.8-.4 3.4-2 3.4-5z"/>',
        "balon": '<circle cx="17" cy="17" r="15" fill="none" stroke="ORO" stroke-width="3.4"/><path fill="ORO" d="M17 10l7 5-2.700 8h-8.6L10 15zM17 2.500l4 2.8-4 3-4-3zM31 15l-.2 5-4.6-1.6-.4-4.800zM3 15l5.200-1.4-.4 4.8L3.200 20zM12 30.500l-1.600-4.9 4.6.2 1 5zM22 30.500l-4 .3 1-5 4.600-.2z"/>',
    }
    items = [("calendario", fecha_corta(p["fecha"])), ("trofeo", p["competicion"].upper())]
    if p.get("fase"):
        items.append(("balon", p["fase"].upper()))
    franja = "".join(f'<g class="item"><g class="icono">{iconos[i].replace("ORO", oro)}</g>'
                     f'<text font-weight="700" fill="#ffffff">{escape(v)}</text></g>' for i, v in items)

    marca = ""
    if prueba:                       # fuera del medallón, para poder revisar el diseño
        marca = ('<g><rect x="22" y="22" width="404" height="62" rx="8" fill="#c2410c"/>'
                 '<text x="224" y="66" font-size="40" font-weight="900" fill="#fff" text-anchor="middle" letter-spacing="1">PRUEBA · NO PUBLICAR</text></g>')

    cx, cy = f["centro"]
    historia_extra = (f'<g id="historia-cabecera"><text x="{ancho / 2}" y="160" text-anchor="middle" '
                      f'font-family="Big Shoulders Display" font-size="56" font-weight="800" fill="{c["cal"]}" '
                      f'letter-spacing="4">RESULTADO FINAL</text></g>'
                      '<g id="historia-pie"><text x="540" y="1520" text-anchor="middle" '
                      f'font-family="Big Shoulders Display" font-size="38" font-weight="800" fill="{oro}" '
                      f'letter-spacing="2">ANÁLISIS COMPLETO</text>'
                      '<text x="540" y="1585" text-anchor="middle" '
                      f'font-family="Big Shoulders Display" font-size="34" font-weight="700" fill="{c["cal"]}">'
                      'lineadepase.com</text></g>') if formato == "historia" else ""

    return f"""<!doctype html><html><head><meta charset="utf-8"><style>{_fuentes_css(config)}
html,body{{margin:0;padding:0;width:{ancho}px;height:{alto}px;overflow:hidden}}
svg{{display:block}} text{{font-family:'{config['fuentes']['titulos']['familia']}'}}
.aviso{{text-anchor:middle;font-weight:800;text-transform:uppercase}}
</style></head><body>
<svg xmlns="http://www.w3.org/2000/svg" width="{ancho}" height="{alto}" viewBox="0 0 {ancho} {alto}">
<defs>
 <clipPath id="disco"><circle r="{R - 12}"/></clipPath>
 <radialGradient id="luz-mitad" cx="50%" cy="30%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></radialGradient>
 <radialGradient id="fondo-ventana" cx="50%" cy="40%" r="65%"><stop offset="0" stop-color="#1b2f63"/><stop offset="1" stop-color="{c['azul_fondo']}"/></radialGradient>
 <radialGradient id="halo"><stop offset="0" stop-color="#fff" stop-opacity=".97"/><stop offset=".55" stop-color="#fff" stop-opacity=".88"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
 <filter id="difuso" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="22"/></filter>
 <filter id="sombra-balon" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="14" stdDeviation="14" flood-color="#000" flood-opacity=".55"/></filter>
 <filter id="sombra-escudo" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="0" stdDeviation="5" flood-color="#fff" flood-opacity=".9"/><feDropShadow dx="0" dy="9" stdDeviation="8" flood-color="#000" flood-opacity=".45"/></filter>
 <path id="arco-local" d="M{_punto(339, 166)} A339,339 0 0 1 {_punto(339, 93)}"/>
 <path id="arco-visitante" d="M{_punto(339, 87)} A339,339 0 0 1 {_punto(339, 14)}"/>
 {''.join(f'<path id="arco-{a}-{l}" d="M{_punto(rr, a1)} A{rr},{rr} 0 0 1 {_punto(rr, a2)}"/>' for a, rr in (("alto", 364), ("bajo", 328)) for l, a1, a2 in (("local", 166, 93), ("visitante", 87, 14)))}
</defs>
<image href="{fondo}" x="0" y="0" width="{ancho}" height="{alto}"/>
<g id="medallon" transform="translate({cx},{cy}) scale({f['escala']})">
 <circle cy="22" r="{R}" fill="#000" opacity=".6" filter="url(#difuso)"/>
 <g clip-path="url(#disco)">
  <rect id="mitad-local" x="-{R}" y="-{R}" width="{R}" height="{2 * R}" fill="{local['principal']}"/>
  <rect id="mitad-visitante" x="0" y="-{R}" width="{R}" height="{2 * R}" fill="{visitante['principal']}"/>
  {_ribetes(local, visitante)}
  <circle r="{R}" fill="url(#luz-mitad)"/>
  {''.join(imagenes)}
  <circle cy="112" r="318" fill="url(#fondo-ventana)"/>
  <rect x="-{R}" y="225" width="{2 * R}" height="{R}" fill="{navy}"/>
 </g>
 <circle cy="112" r="315" fill="none" stroke="{oro}" stroke-width="5" clip-path="url(#disco)"/>
 <path d="{_sector(318, 402, 166, 14)}" fill="{navy}" stroke="#ffffff" stroke-width="4" stroke-linejoin="round"/>
 <path d="M0,{112 - 386} L0,{112 - 336}" stroke="{oro}" stroke-width="4" stroke-linecap="round"/>
 <text id="nombre-local" font-weight="800" fill="{tinta_nombre(local)}" letter-spacing="1"><textPath href="#arco-local" startOffset="50%" text-anchor="middle">{escape(local['nombre'].upper())}</textPath></text>
 <text id="nombre-visitante" font-weight="800" fill="{tinta_nombre(visitante)}" letter-spacing="1"><textPath href="#arco-visitante" startOffset="50%" text-anchor="middle">{escape(visitante['nombre'].upper())}</textPath></text>
 <g id="cartel-estadio"><rect y="-326" height="46" rx="9" fill="{navy}" stroke="#ffffff" stroke-width="3"/>
  <text id="estadio" x="0" y="-293" font-weight="800" fill="#ffffff" text-anchor="middle" letter-spacing="1.5">{escape(estadio['nombre'].upper())}</text></g>
 <g clip-path="url(#disco)">
  <image id="balon" x="-222" y="-194" width="444" height="444" href="{balon}" filter="url(#sombra-balon)"/>
 </g>
 <ellipse cx="0" cy="46" rx="158" ry="132" fill="url(#halo)"/>
 <g id="marcador" font-weight="900" fill="{navy}">
  <text id="goles-local" y="128" text-anchor="end">{p['goles_local']}</text>
  <rect id="guion" x="-17" y="36" width="34" height="19" rx="3"/>
  <text id="goles-visitante" y="128" text-anchor="start">{p['goles_visitante']}</text>
 </g>
 {''.join(escudos)}
 {goleadores}
 {pildora or _cifras_svg(p.get("cifras"), navy)}
 <g clip-path="url(#disco)">
  <rect x="-{R}" y="228" width="{2 * R}" height="{R}" fill="{navy}"/>
  <rect x="-{R}" y="225" width="{2 * R}" height="5" fill="{oro}"/>
  <rect x="-{R}" y="302" width="{2 * R}" height="5" fill="{oro}"/>
 </g>
 <g id="franja">{franja}</g>
 <text id="firma" x="0" y="408" font-size="{config['firma']['tamano']}" font-weight="{config['firma']['peso']}" fill="{c[config['firma']['color']]}" text-anchor="middle" letter-spacing="1">{escape(config['firma']['texto'])}</text>
 <path id="trazo-firma" d="M-150,436 Q 10,424 168,426 L 166,433 Q 10,432 -148,442 Z" fill="{c[config['firma']['trazo']]}"/>
 <path d="M{-(R - 22) * 0.866:.1f},{(R - 22) * 0.5:.1f} A{R - 22},{R - 22} 0 0 0 {(R - 22) * 0.866:.1f},{(R - 22) * 0.5:.1f}" fill="none" stroke="{oro}" stroke-width="5"/>
 <circle r="{R - 8}" fill="none" stroke="{c['borde']}" stroke-width="15"/>
</g>
{marca}
{_mvp_svg(p.get("mvp"), formato, ancho, alto, navy, oro)}
{historia_extra}
</svg>
<script>
const T = {json.dumps(t)};
window.componer = async () => {{
  await document.fonts.ready;
  for (const peso of [700, 800, 900]) await document.fonts.load(`${{peso}} 40px '{config['fuentes']['titulos']['familia']}'`);
  const informe = {{textos: {{}}, fuentes: [700, 800, 900].every(p => document.fonts.check(`${{p}} 40px '{config['fuentes']['titulos']['familia']}'`))}};
  const el = id => document.getElementById(id);
  const ajustar = (id, regla, disponible, medir) => {{
    const nodo = el(id); let px = regla.max;
    nodo.setAttribute('font-size', px);
    while (medir(nodo) > disponible && px > 12) nodo.setAttribute('font-size', --px);
    informe.textos[id] = {{tamano: px, minimo: regla.min, ancho: medir(nodo), disponible}};
  }};
  const corto = n => n.getComputedTextLength();
  const sueltos = [];
  for (const lado of ['local', 'visitante']) {{
    const id = 'nombre-' + lado, hueco = el('arco-' + lado).getTotalLength() * 0.95;
    ajustar(id, T.nombre, hueco, corto);
    if (informe.textos[id].tamano >= T.nombre.min) {{ sueltos.push(id); continue; }}
    // Nombre muy largo: completo en dos líneas curvas, repartidas lo más parejo posible
    const nodo = el(id), palabras = nodo.textContent.trim().split(/\\s+/);
    if (palabras.length < 2) continue;
    let corte = 1, mejor = 1e9;
    for (let i = 1; i < palabras.length; i++) {{
      const d = Math.max(palabras.slice(0, i).join(' ').length, palabras.slice(i).join(' ').length);
      if (d < mejor) {{ mejor = d; corte = i; }}
    }}
    const segundo = nodo.cloneNode(true);
    segundo.id = id + '-2'; nodo.after(segundo);
    nodo.querySelector('textPath').textContent = palabras.slice(0, corte).join(' ');
    segundo.querySelector('textPath').textContent = palabras.slice(corte).join(' ');
    nodo.querySelector('textPath').setAttribute('href', '#arco-alto-' + lado);
    segundo.querySelector('textPath').setAttribute('href', '#arco-bajo-' + lado);
    delete informe.textos[id];
    let px = T.nombre_dos_lineas.max;
    const cabe = () => [[nodo, 'alto'], [segundo, 'bajo']].every(([n, a]) => {{ n.setAttribute('font-size', px); return corto(n) <= el('arco-' + a + '-' + lado).getTotalLength() * 0.97; }});
    while (!cabe() && px > 12) px--;
    for (const [n, a] of [[nodo, 'alto'], [segundo, 'bajo']])
      informe.textos[n.id] = {{tamano: px, minimo: T.nombre_dos_lineas.min, ancho: corto(n), disponible: el('arco-' + a + '-' + lado).getTotalLength() * 0.97}};
  }}
  // Mismo cuerpo para los nombres que van en una línea
  if (sueltos.length > 1) {{
    const menor = Math.min(...sueltos.map(i => informe.textos[i].tamano));
    for (const id of sueltos) {{ el(id).setAttribute('font-size', menor); informe.textos[id].tamano = menor; informe.textos[id].ancho = corto(el(id)); }}
  }}
  ajustar('estadio', T.estadio, 392, corto);
  const we = Math.min(420, corto(el('estadio')) + 32);
  const placa = el('cartel-estadio').querySelector('rect'); placa.setAttribute('x', -we / 2); placa.setAttribute('width', we);
  // Marcador: guion en el centro exacto y la misma separación a cada lado
  const g1 = el('goles-local'), g2 = el('goles-visitante'), sep = 31;
  g1.setAttribute('x', -sep); g2.setAttribute('x', sep);
  let px = T.marcador.max; const hueco = 238;
  const total = () => 2 * (sep + Math.max(corto(g1), corto(g2)));
  g1.setAttribute('font-size', px); g2.setAttribute('font-size', px);
  while (total() > hueco && px > 60) {{ px--; g1.setAttribute('font-size', px); g2.setAttribute('font-size', px); }}
  const dosCifras = g1.textContent.length > 1 || g2.textContent.length > 1;
  informe.textos.marcador = {{tamano: px, minimo: dosCifras ? T.marcador.min_dos_cifras : T.marcador.min, ancho: total(), disponible: hueco}};
  const alturaCifra = px * 0.80, base = 46 + alturaCifra / 2;
  g1.setAttribute('y', base); g2.setAttribute('y', base);
  // Franja de datos: iconos y textos centrados, con separadores
  const items = [...document.querySelectorAll('#franja .item')];
  let tam = T.franja.max; const maximo = 780;  // margen para que la última cifra no roce el aro
  const medir = () => items.reduce((s, g) => s + 34 + 12 + corto(g.querySelector('text')), 0) + (items.length - 1) * 42;
  items.forEach(g => g.querySelector('text').setAttribute('font-size', tam));
  while (medir() > maximo && tam > 12) {{ tam--; items.forEach(g => g.querySelector('text').setAttribute('font-size', tam)); }}
  informe.textos.franja = {{tamano: tam, minimo: T.franja.min, ancho: medir(), disponible: maximo}};
  let x = -medir() / 2;
  items.forEach((g, i) => {{
    g.querySelector('.icono').setAttribute('transform', `translate(${{x}},249)`);
    const txt = g.querySelector('text'); txt.setAttribute('x', x + 46); txt.setAttribute('y', 266 + tam * 0.36);
    x += 46 + corto(txt);
    if (i < items.length - 1) {{
      const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      r.setAttribute('x', x + 19.5); r.setAttribute('y', 247); r.setAttribute('width', 3); r.setAttribute('height', 38); r.setAttribute('fill', '{oro}');
      el('franja').appendChild(r); x += 42;
    }}
  }});
  ajustar('firma', {{max: {config['firma']['tamano']}, min: 80}}, 440, corto);
  // Ningún carácter ni icono fuera del disco
  const fuera = [];
  for (const nodo of document.querySelectorAll('#medallon text')) {{
    if (nodo.classList.contains('aviso')) continue;
    for (let i = 0; i < nodo.getNumberOfChars(); i++) {{
      if (!nodo.textContent[i] || !nodo.textContent[i].trim()) continue;
      const b = nodo.getExtentOfChar(i), my = b.y + b.height * 0.2, h = b.height * 0.64;
      const curvo = nodo.querySelector('textPath');
      const puntos = curvo ? [[b.x + b.width / 2, b.y + b.height / 2]] : [[b.x, my], [b.x + b.width, my], [b.x, my + h], [b.x + b.width, my + h]];
      if (puntos.some(([a, c]) => Math.hypot(a, c) > {R - 16})) {{ fuera.push(nodo.id + ':' + nodo.textContent[i]); break; }}
    }}
  }}
  informe.fuera = fuera;
  const caja = id => {{ const b = el(id).getBBox(); return [b.x, b.y, b.width, b.height]; }};
  informe.cajas = {{escudo_local: caja('escudo-local'), escudo_visitante: caja('escudo-visitante'), firma: caja('firma'), franja: caja('franja')}};
  const ml = caja('goles-local'), mv = caja('goles-visitante');
  informe.marcador = [ml[0], mv[0] + mv[2]];
  return informe;
}};
</script></body></html>"""


def _hex_de(im):
    a = np.asarray(im)
    px = a[a[..., 3] > 200]
    return "#%02x%02x%02x" % tuple(int(v) for v in px[0][:3]) if len(px) else "#000000"


# ---------------------------------------------------------------- control de la composición

def comprobar_composicion(informe, local, visitante, config, control, formato):
    control.anotar(f"{formato}-tipografia", informe["fuentes"], "Big Shoulders Display cargada")
    for nombre, t in informe["textos"].items():
        ok = t["tamano"] >= t["minimo"] and t["ancho"] <= t["disponible"] + 0.5
        control.anotar(f"{formato}-texto-{nombre}", ok, f"cuerpo {t['tamano']} (mínimo {t['minimo']}), ocupa {t['ancho']:.0f} de {t['disponible']:.0f}")
    control.anotar(f"{formato}-nada-cortado", not informe["fuera"], ", ".join(informe["fuera"]))
    cl, cv = informe["cajas"]["escudo_local"], informe["cajas"]["escudo_visitante"]
    simetria = abs((cl[0] + cl[2] / 2) + (cv[0] + cv[2] / 2)) < 2 and abs((cl[1] + cl[3] / 2) - (cv[1] + cv[3] / 2)) < 2
    control.anotar(f"{formato}-simetria-escudos", simetria, "centros reflejados")
    libres = informe["marcador"][0] >= cl[0] + cl[2] - 4 and informe["marcador"][1] <= cv[0] + 4
    control.anotar(f"{formato}-marcador-despejado", libres,
                   f"marcador {informe['marcador'][0]:.0f}…{informe['marcador'][1]:.0f}, escudos hasta {cl[0] + cl[2]:.0f} y desde {cv[0]:.0f}")
    navy = config["colores"]["azul_aro"]
    for nombre, par in (("marcador", (navy, "#ffffff")), ("firma", (config["colores"]["cal"], navy))):
        v = contraste(*par)
        control.anotar(f"{formato}-contraste-{nombre}", v >= config["control"]["contraste_nombres"], f"{v:.1f}:1")


def renderizar(navegador, html, ancho, alto):
    pagina = navegador.new_page(viewport={"width": ancho, "height": alto}, device_scale_factor=1)
    try:
        pagina.set_content(html, wait_until="load")
        informe = pagina.evaluate("window.componer()")
        pagina.wait_for_timeout(250)
        return pagina.screenshot(type="png"), informe
    finally:
        pagina.close()


# ---------------------------------------------------------------- duplicados y texto

def leer_registro(ruta=REGISTRO):
    return leer_json(ruta) if Path(ruta).is_file() else {}


def registrar_publicacion(ident, estado, detalle="", ruta=REGISTRO):
    datos = leer_registro(ruta)
    datos[ident] = {"estado": estado, "detalle": detalle,
                    "anotado": datetime.now(ZoneInfo("Europe/Madrid")).isoformat(timespec="minutes")}
    Path(ruta).parent.mkdir(parents=True, exist_ok=True)
    Path(ruta).write_text(json.dumps(datos, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


def comprobar_texto(texto, p, registro, control):
    """El texto de la publicación debe nombrar a los dos equipos y no contradecir el marcador."""
    plano = normalizar(texto.replace("-", " guion ").replace("–", " guion "))
    gl, gv = p["goles_local"], p["goles_visitante"]
    nombres = {}
    for lado in ("local", "visitante"):
        ficha = registro["equipos"].get(buscar(registro["equipos"], p[lado]), {"nombre": p[lado]})
        nombres[lado] = sorted({normalizar(x) for x in [ficha["nombre"], p[lado], *ficha.get("alias", [])]}, key=len, reverse=True)
        control.anotar(f"texto-nombra-{lado}", any(n in plano for n in nombres[lado]), ficha["nombre"])
    malos = []
    for a in nombres["local"]:
        for b in nombres["visitante"]:
            for x, y in re.findall(rf"\b{a}\s+(\d{{1,2}})\s+guion\s+(\d{{1,2}})\s+{b}\b", plano):
                if (int(x), int(y)) != (gl, gv):
                    malos.append(f"{x}-{y}")
    control.anotar("texto-sin-marcador-contrario", not malos, "aparece " + ", ".join(malos) if malos else "")
    validos = [rf"(?<!\d){a}\s?[-–]\s?{b}(?!\d)" for a, b in ((gl, gv), (gv, gl))]
    palabras = {True: r"empat"}.get(gl == gv)
    presente = any(re.search(v, texto) for v in validos) or bool(palabras and re.search(palabras, plano))
    control.anotar("texto-da-el-resultado", presente, f"{gl}-{gv}")
    return control.ok


# ---------------------------------------------------------------- generación

def aplicar_tema(config, competicion):
    """Copa del Rey: misma composición con su propia identidad (granate y oro en lugar de azul marino y amarillo)."""
    import copy
    temas = config.get("temas", {})
    clave = next((k for k, t in temas.items() if any(n in competicion.lower() for n in t.get("competiciones", []))), None)
    if not clave:
        return config
    config = copy.deepcopy(config)
    config["colores"].update(temas[clave]["colores"])
    config["tema"] = clave
    return config


def generar(p, salida=SALIDA_POR_DEFECTO, prueba=False, formatos=("web", "vertical", "historia"), hoy=None, texto=None,
            sustituir=False, registro=None, publicaciones=REGISTRO, navegador=None, nombres=None):
    """Genera las imágenes de un partido. Devuelve el informe de control; solo hay imágenes si «ok» (o en prueba)."""
    config = aplicar_tema(cargar_config(), p.get("competicion", ""))
    import datos_plantilla as dp
    p = {**p}
    p.setdefault("mvp", dp.jugador_del_partido(p.get("fecha", "")) if p.get("fecha") else None)
    p.setdefault("cifras", dp.cifras_partido(p.get("fecha", "")) if p.get("fecha") else None)
    registro = registro or cargar_equipos()
    salida = Path(salida)
    salida.mkdir(parents=True, exist_ok=True)
    nombres = nombres or NOMBRES_SALIDA
    control = Control()
    ident = id_partido(p, registro)
    archivos = {}
    destinos = {f: salida / f"{'PRUEBA_' if prueba else ''}{nombres[f]}{'_' + ident if prueba else ''}.png" for f in formatos}
    previa = None if prueba or sustituir else leer_registro(publicaciones).get(ident)
    if not previa:                                   # nunca dejar a la vista la imagen de otro partido
        for d in destinos.values():
            d.unlink(missing_ok=True)
            d.with_suffix(".webp").unlink(missing_ok=True)

    datos_ok = comprobar_datos(p, config, registro, control, hoy)
    if not prueba:
        control.anotar("sin-duplicado", not previa, f"ya consta como {previa['estado']} ({previa['anotado']})" if previa else "")
    if datos_ok:
        ok_web, detalle_web = dp.verificar_con_web(p)
        control.anotar("coincide-con-la-web", ok_web, detalle_web)
    if texto is not None and datos_ok:
        comprobar_texto(texto, p, registro, control)

    if all(p.get(k) not in (None, "") for k in ("local", "visitante", "estadio", "fecha", "competicion", "goles_local", "goles_visitante")):
        local, visitante, estadio = resolver(p, config, registro, control, prueba)
        from playwright.sync_api import sync_playwright
        propio = None
        if navegador is None:
            propio = sync_playwright().start()
            navegador = propio.chromium.launch(executable_path=os.environ.get("CHROME_PATH") or None)
        try:
            # Primer render sin monumentos: mide el arco de cada nombre para ajustar el skyline a él
            f0 = config["formatos"]["web"]
            boceto = colocar_ilustraciones(local, visitante, estadio, config, Control())
            _, medida = renderizar(navegador, componer_svg(p, local, visitante, estadio, boceto, config, "web", prueba), f0["ancho"], f0["alto"])
            puestas = colocar_ilustraciones(local, visitante, estadio, config, control, arcos=arcos_de_nombres(medida))
        except Exception:
            if propio is not None:
                navegador.close(); propio.stop()
            raise
        if not (control.ok or prueba) and propio is not None:
            navegador.close(); propio.stop(); propio = None
        if control.ok or prueba:
            try:
                imagenes = {}
                for formato in formatos:
                    f = config["formatos"][formato]
                    html = componer_svg(p, local, visitante, estadio, puestas, config, formato, prueba)
                    png, informe = renderizar(navegador, html, f["ancho"], f["alto"])
                    comprobar_composicion(informe, local, visitante, config, control, formato)
                    im = Image.open(io.BytesIO(png))
                    control.anotar(f"{formato}-dimensiones", im.size == (f["ancho"], f["alto"]), f"{im.size[0]} × {im.size[1]}")
                    imagenes[formato] = png
            finally:
                if propio is not None:
                    navegador.close()
                    propio.stop()
            if control.ok or prueba:
                for formato, png in imagenes.items():
                    destinos[formato].write_bytes(png)
                    archivos[formato] = str(destinos[formato])
                    if formato == "web":
                        webp = destinos[formato].with_suffix(".webp")
                        Image.open(io.BytesIO(png)).convert("RGB").save(webp, quality=88, method=6)
                        archivos["web_webp"] = str(webp)
                textos = salida / f"{'PRUEBA_' if prueba else ''}textos_{ident}.json"
                textos.write_text(json.dumps({"alt": dp.texto_alternativo_resultado(p, p.get("mvp")),
                                              "pie": dp.pie_resultado(p, p.get("mvp"), p.get("cifras")),
                                              "jugador_del_partido": p.get("mvp"), "cifras": p.get("cifras")},
                                             ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
                archivos["textos"] = str(textos)

    resultado = {"partido": ident, "version_plantilla": config["version"], "prueba": prueba,
                 "publicable": control.ok and not prueba and bool(archivos),
                 "ok": control.ok, "motivos": control.motivos, "archivos": archivos,
                 "generado": datetime.now(ZoneInfo("Europe/Madrid")).isoformat(timespec="minutes"),
                 "comprobaciones": control.comprobaciones}
    informe = salida / f"{'PRUEBA_' if prueba else ''}control_{ident}.json"
    informe.write_text(json.dumps(resultado, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    return resultado


def recursos_pendientes(local, visitante, estadio, registro=None):
    """Lo que falta verificar para poder generar la imagen de un partido."""
    control = Control()
    resolver({"local": local, "visitante": visitante, "estadio": estadio}, cargar_config(),
             registro or cargar_equipos(), control, False)
    return control.motivos


def main(argumentos=None):
    a = argparse.ArgumentParser(description="Imagen oficial de resultado del Real Zaragoza")
    a.add_argument("partido", nargs="?", help="JSON del partido (ver ESPECIFICACION.md)")
    a.add_argument("--salida", default=str(SALIDA_POR_DEFECTO))
    a.add_argument("--prueba", action="store_true")
    a.add_argument("--texto", help="archivo con el texto de la publicación")
    a.add_argument("--solo-texto", action="store_true", help="comprueba el texto sin generar imágenes")
    a.add_argument("--recursos", nargs=3, metavar=("LOCAL", "VISITANTE", "ESTADIO"), help="recursos que faltan")
    a.add_argument("--proximos", nargs="*", metavar="RIVAL:SEDE",
                   help="recursos que faltan para los próximos partidos (datos/entrada/proximos.csv y, si se indican, "
                        "otros como «Burgos CF:Casa»)")
    a.add_argument("--sustituir", action="store_true", help="rehacer la imagen de un partido ya anotado como publicado")
    a.add_argument("--registrar", choices=["borrador", "programada", "publicada"], help="solo anota la publicación")
    o = a.parse_args(argumentos)
    if o.proximos is not None:
        return avisar_proximos(o.proximos)
    if o.recursos:
        faltan = recursos_pendientes(*o.recursos)
        print(*(["Faltan recursos:"] + faltan if faltan else ["Recursos completos"]), sep="\n  ")
        return 2 if faltan else 0
    if not o.partido or (o.solo_texto and not o.texto):
        a.error("indica el JSON del partido (y --texto con --solo-texto)")
    p = leer_json(o.partido)
    if o.registrar:
        registrar_publicacion(id_partido(p, cargar_equipos()), o.registrar)
        print("Anotado")
        return 0
    texto = Path(o.texto).read_text(encoding="utf-8") if o.texto else None
    if o.solo_texto:
        control = Control()
        comprobar_texto(texto, p, cargar_equipos(), control)
        print(*(["TEXTO NO VÁLIDO:"] + control.motivos if control.motivos else ["Texto coherente con la imagen"]), sep="\n  ")
        return 2 if control.motivos else 0
    r = generar(p, o.salida, o.prueba, texto=texto, sustituir=o.sustituir)
    if r["publicable"]:
        print("Imagen lista:", ", ".join(r["archivos"].values()))
        return 0
    if o.prueba:
        print("Prueba generada:", ", ".join(r["archivos"].values()))
        print("Pendiente para publicar:" if r["motivos"] else "Sin incidencias", *r["motivos"], sep="\n  ")
        return 0
    print("BLOQUEADO: no se genera la imagen.", *r["motivos"], sep="\n  ")
    return 2


def avisar_proximos(extra=()):
    """Para cada próximo partido, qué recursos faltan para poder generar su imagen de resultado."""
    import csv
    registro = cargar_equipos()
    partidos = []
    ruta = Path(__file__).resolve().parents[1] / "datos" / "entrada" / "proximos.csv"
    if ruta.exists():
        with open(ruta, encoding="utf-8") as f:
            partidos += [(r["fecha"], r["rival"], r["sede"], r["competicion"]) for r in csv.DictReader(f)]
    for x in extra:
        rival, _, sede = x.partition(":")
        partidos.append(("", rival.strip(), (sede or "Casa").strip(), ""))
    falta_algo = False
    for fecha, rival, sede, comp in partidos:
        clave = buscar(registro["equipos"], rival)
        ficha = registro["equipos"].get(clave, {})
        if sede == "Casa":
            local, visitante, estadio = "Real Zaragoza", rival, "Ibercaja Estadio"
        else:
            e = registro["estadios"].get(ficha.get("estadio") or "", {})
            local, visitante, estadio = rival, "Real Zaragoza", e.get("nombre") or f"estadio del {rival}"
        faltan = recursos_pendientes(local, visitante, estadio)
        if not (ficha.get("skyline") or {}).get("verificado"):
            faltan.append(f"skyline-{rival}: sin skyline de la ciudad (pásaselo a Claude)")
        falta_algo |= bool(faltan)
        print(f"{fecha} {comp} · {local} – {visitante}".strip(" ·"))
        print("  " + "\n  ".join(faltan or ["completo"]) + "\n")
    return 2 if falta_algo else 0


if __name__ == "__main__":
    sys.exit(main())
