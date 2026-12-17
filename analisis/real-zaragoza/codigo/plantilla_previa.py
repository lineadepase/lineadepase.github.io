"""
Plantilla oficial de PREVIAS del Real Zaragoza en Línea de pase.

Cartel de partido con el estilo de la web (fondo cal, azul marino, acento naranja y Big Shoulders):
cabecera con «PREVIA», fecha y hora; el duelo con los dos escudos y los skylines de las dos
ciudades unidos en uno; el estadio del local de fondo; y un panel de datos (puesto, puntos,
últimos cinco resultados y goles) con el dato clave de la previa.

Reutiliza el registro de recursos (plantilla-resultado/equipos.json) y sus comprobaciones.

    python analisis/real-zaragoza/codigo/plantilla_previa.py textos/previa_<fecha>.json [--salida carpeta] [--prueba]

JSON del partido:
    {"fecha": "2026-12-06", "hora": "18:30", "competicion": "Primera Federación", "fase": "Jornada 15",
     "local": "Real Zaragoza", "visitante": "Águilas FC", "estadio": "Ibercaja Estadio",
     "tv": "opcional", "dato_clave": "frase corta con un dato comprobado"}

Solo para Copa, cuando el rival juega en otra categoría y no está en los datos del proyecto, se puede añadir
«rival_externo»: {"posicion": 6, "puntos": 27, "gf": 21, "gc": 20, "forma": ["E", "V", "D", "V", "D"],
"liga": "2.ª División · J16", "fuente": "enlaces de comprobación"}; el panel indica entonces la categoría
y la jornada de cada equipo. Los datos deben estar comprobados.
"""

import argparse
import base64
import csv
import io
import os
import sys
from datetime import date
from html import escape
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

import plantilla_resultado as pr

PROYECTO = Path(__file__).resolve().parents[1]
DATOS = PROYECTO / "datos"
FORMATOS = {"vertical": (1080, 1350), "web": (1920, 1080), "historia": (1080, 1920)}
NOMBRES = {"vertical": "previa_portada.png", "web": "previa_web.png", "historia": "previa_historia.png"}
DIAS = ["LUN", "MAR", "MIÉ", "JUE", "VIE", "SÁB", "DOM"]
MESES = ["ENE", "FEB", "MAR", "ABR", "MAY", "JUN", "JUL", "AGO", "SEP", "OCT", "NOV", "DIC"]
COL = {"cal": "#f4f7f1", "marino": "#0d1b3f", "senal": "#ff6a2b", "tinta": "#1c2433", "suave": "#5b6577",
       "V": "#1f9d55", "E": "#9aa3b2", "D": "#d64545"}


# ---------------------------------------------------------------- datos

def _csv(ruta):
    with open(ruta, encoding="utf-8-sig") as f:
        return list(csv.DictReader(f))


def clasificacion():
    filas = _csv(DATOS / "salida" / "clasificacion.csv")
    ultima = max(int(f["tras_jornada"]) for f in filas)
    return ultima, [f for f in filas if int(f["tras_jornada"]) == ultima]


def _mismo(registro, a, b):
    return pr.buscar(registro["equipos"], a) is not None and pr.buscar(registro["equipos"], a) == pr.buscar(registro["equipos"], b) \
        or pr.normalizar(a) == pr.normalizar(b)


def forma(registro, equipo, n=5):
    """Últimos n resultados (V/E/D, del más antiguo al más reciente) a partir de los datos del proyecto."""
    partidos = []
    if _mismo(registro, equipo, "Real Zaragoza"):
        for f in _csv(DATOS / "salida" / "partidos_liga.csv"):
            partidos.append((f["fecha"], int(f["goles_favor"]), int(f["goles_contra"])))
    else:
        for f in _csv(DATOS / "entrada" / "grupo2_resultados.csv"):
            if f["goles_local"] == "" or f["goles_visitante"] == "":
                continue
            gl, gv = int(f["goles_local"]), int(f["goles_visitante"])
            if _mismo(registro, equipo, f["local"]):
                partidos.append((f["fecha"], gl, gv))
            elif _mismo(registro, equipo, f["visitante"]):
                partidos.append((f["fecha"], gv, gl))
    partidos.sort()
    return ["V" if a > b else "E" if a == b else "D" for _, a, b in partidos[-n:]]


SIMULACION = PROYECTO.parent / "grupo2-simulacion"


def modelo(registro, local, visitante):
    """Probabilidades 1X2 del modelo de Línea de pase (simulación del grupo 2) para este partido."""
    ruta = SIMULACION / "datos" / "salida" / "partidos_zaragoza.csv"
    if not ruta.exists():
        return None
    for f in _csv(ruta):
        if _mismo(registro, f["local"], local) and _mismo(registro, f["visitante"], visitante):
            tras = None
            try:
                import json
                tras = json.load(open(SIMULACION / "documentacion" / "validacion.json", encoding="utf-8")).get("tras_jornada")
            except Exception:
                pass
            return {"local": float(f["victoria_local"]), "empate": float(f["empate"]),
                    "visitante": float(f["victoria_visitante"]), "tras": tras}
    return None


def fila_clasificacion(registro, tabla, equipo):
    for f in tabla:
        if _mismo(registro, equipo, f["equipo"]):
            return f
    return None


# ---------------------------------------------------------------- tiempo

CIELOS = {0: "sol", 1: "sol", 2: "nubes", 3: "nubes", 45: "niebla", 48: "niebla"}


def _cielo(codigo):
    if codigo in CIELOS:
        return CIELOS[codigo]
    if codigo >= 95:
        return "tormenta"
    if codigo >= 71 and codigo <= 86:
        return "nieve"
    if codigo >= 51:
        return "lluvia"
    return "nubes"


def prevision(p, registro):
    """Tiempo a la hora del partido: el que venga en el JSON («tiempo») o la previsión de Open-Meteo para
    las coordenadas del estadio. Devuelve None si no hay hora, coordenadas o respuesta."""
    if p.get("tiempo"):
        t = dict(p["tiempo"])
        t.setdefault("cielo", _cielo(int(t.get("codigo", 3))))
        return t
    clave = pr.buscar(registro["estadios"], p.get("estadio", ""))
    c = (registro["estadios"].get(clave) or {}).get("coordenadas")
    if not c or not p.get("hora"):
        return None
    import json
    import urllib.request
    url = ("https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&timezone=Europe%2FMadrid"
           "&hourly=temperature_2m,precipitation_probability,weather_code&start_date={f}&end_date={f}").format(
        lat=c["lat"], lon=c["lon"], f=p["fecha"])
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "LineaDePase/1.0"}), timeout=20) as r:
            h = json.load(r)["hourly"]
        i = h["time"].index(f'{p["fecha"]}T{p["hora"][:2]}:00')
        return {"temperatura": round(h["temperature_2m"][i]), "lluvia": h["precipitation_probability"][i],
                "cielo": _cielo(h["weather_code"][i]), "fuente": "Open-Meteo"}
    except Exception:
        return None


ICONOS = {
    "sol": '<circle cx="20" cy="20" r="8" fill="#ffb020"/><g stroke="#ffb020" stroke-width="3" stroke-linecap="round"><path d="M20 3v5M20 32v5M3 20h5M32 20h5M8 8l3.5 3.5M28.5 28.5L32 32M8 32l3.5-3.5M28.5 11.5L32 8"/></g>',
    "nubes": '<path d="M11 30h19a7 7 0 0 0 0-14 10 10 0 0 0-19-1 7.5 7.5 0 0 0 0 15z" fill="#9aa3b2"/>',
    "lluvia": '<path d="M11 24h19a7 7 0 0 0 0-14 10 10 0 0 0-19-1 7.5 7.5 0 0 0 0 15z" fill="#7d8aa0"/><g stroke="#3b82f6" stroke-width="3" stroke-linecap="round"><path d="M14 29l-2 6M21 29l-2 6M28 29l-2 6"/></g>',
    "tormenta": '<path d="M11 24h19a7 7 0 0 0 0-14 10 10 0 0 0-19-1 7.5 7.5 0 0 0 0 15z" fill="#5b6577"/><path d="M21 25l-5 8h5l-3 6 8-10h-5l3-4z" fill="#ffb020"/>',
    "nieve": '<path d="M11 24h19a7 7 0 0 0 0-14 10 10 0 0 0-19-1 7.5 7.5 0 0 0 0 15z" fill="#9aa3b2"/><g fill="#9ec5ff"><circle cx="14" cy="32" r="2.5"/><circle cx="21" cy="35" r="2.5"/><circle cx="28" cy="32" r="2.5"/></g>',
    "niebla": '<g stroke="#9aa3b2" stroke-width="3.5" stroke-linecap="round"><path d="M6 14h28M4 21h32M6 28h28"/></g>',
}


def _tiempo_html(t):
    if not t:
        return ""
    lluvia = f' · {t["lluvia"]} % lluvia' if t.get("lluvia") is not None else ""
    return (f'<span class="tiempo"><svg viewBox="0 0 40 40">{ICONOS.get(t["cielo"], ICONOS["nubes"])}</svg>'
            f'{t["temperatura"]} °C{lluvia}</span>')


# ---------------------------------------------------------------- recursos

def _data(im):
    b = io.BytesIO()
    im.save(b, "PNG")
    return "data:image/png;base64," + base64.b64encode(b.getvalue()).decode()


def _tintada(ruta, color, max_lado=1400):
    im = pr._recortar(Image.open(ruta))
    im.thumbnail((max_lado, max_lado))
    liso = Image.new("RGBA", im.size, pr._hex(color) + (255,))
    liso.putalpha(im.getchannel("A"))
    return liso


def _color_equipo(e):
    """Color con el que se dibuja el skyline de un equipo sobre el fondo cal: su principal, o el secundario
    si el principal es demasiado claro; azul marino si ninguno contrasta."""
    for c in (e.get("principal"), e.get("secundario")):
        if c and pr.contraste(c, COL["cal"]) >= 3:
            return c
    return COL["marino"]


def recursos(p, registro, control, prueba):
    config = pr.cargar_config()
    local, visitante, estadio = pr.resolver({**p, "goles_local": 0, "goles_visitante": 0}, config, registro, control, prueba)
    salida = {}
    for lado, e in (("local", local), ("visitante", visitante)):
        ficha = registro["equipos"].get(e.get("clave") or "", {})
        sk = ficha.get("skyline") or {}
        ruta_sk = pr._recurso(sk, f"skyline-{lado}", control, prueba) if sk.get("verificado") else None
        if ruta_sk is None:
            control.anotar(f"skyline-{lado}", prueba, "sin skyline de la ciudad")
        color = _color_equipo(e)
        esc = e.get("escudo")
        salida[lado] = {
            "nombre": e["nombre"],
            "escudo": pr.preparar_escudo(esc)[0] if esc else None,
            "skyline": _data(_tintada(ruta_sk, color)) if ruta_sk else None,
            "color": color,
        }
    salida["estadio"] = {"nombre": estadio["nombre"],
                         "imagen": _data(_tintada(estadio["ruta"], COL["marino"])) if estadio.get("ruta") else None}
    return salida


# ---------------------------------------------------------------- composición

def _fecha_larga(p):
    d = date.fromisoformat(p["fecha"])
    return f"{DIAS[d.weekday()]} {d.day} {MESES[d.month - 1]}", p.get("hora")


def _color_barra(c, otro):
    """Color de un tramo de la barra: el del equipo si se distingue del fondo oscuro y del otro equipo."""
    if pr.contraste(c, COL["marino"]) < 1.6 or pr.distancia_color(c, otro) < 60:
        return "#e8ecf2" if pr.distancia_color("#e8ecf2", otro) >= 60 else "#c9d0d8"
    return c


def _modelo_html(m, L, V):
    if not m:
        return ""
    cl = _color_barra(L["color"], V["color"]); cv = _color_barra(V["color"], cl)
    pl, pe, pv = (round(m[k] * 100) for k in ("local", "empate", "visitante"))
    tras = f" · TRAS LA J{m['tras']}" if m.get("tras") else ""
    return (f'<div class="modelo"><div class="mtit">SEGÚN EL MODELO DE LÍNEA DE PASE{tras}</div>'
            f'<div class="barra"><span style="flex:{pl};background:{cl};color:{'#0d1b3f' if pr.luminancia(cl) > .5 else '#fff'}">{pl} %</span>'
            f'<span style="flex:{pe};background:#9aa3b2">{pe} %</span>'
            f'<span style="flex:{pv};background:{cv};color:{'#0d1b3f' if pr.luminancia(cv) > .5 else '#fff'}">{pv} %</span></div>'
            f'<div class="mley"><span>GANA {escape(L["nombre"].upper())}</span><span>EMPATE</span><span>GANA {escape(V["nombre"].upper())}</span></div></div>')


def _cuadros(res):
    return "".join(f'<span class="r r{x}">{x}</span>' for x in res) or '<span class="sin">—</span>'


def componer(p, rec, datos, formato, prueba, estilo="noche"):
    ancho, alto = FORMATOS[formato]
    config = pr.cargar_config()
    dia, hora = _fecha_larga(p)
    fase = " · ".join(x for x in (p["competicion"], p.get("fase")) if x).upper()
    L, V = rec["local"], rec["visitante"]
    dl, dv = datos["local"], datos["visitante"]

    def escudo(e):
        return f'<img class="escudo" src="{e["escudo"]}" alt="">' if e["escudo"] else '<div class="escudo hueco">ESCUDO<br>PENDIENTE</div>'

    def pos(d):
        return f'{d["posicion"]}.º · {d["puntos"]} pts' if d else "—"

    def goles(d):
        return f'{d["gf"]} – {d["gc"]}' if d else "—"

    sky_l = f'<img class="sky izq" src="{L["skyline"]}" alt="">' if L["skyline"] else '<span class="sky izq"></span>'
    sky_v = f'<img class="sky der" src="{V["skyline"]}" alt="">' if V["skyline"] else '<span class="sky der"></span>'
    estadio_img = f'<img class="estadio" src="{rec["estadio"]["imagen"]}" alt="">' if rec["estadio"]["imagen"] else ""
    tv = (f'<span class="tv"><svg viewBox="0 0 40 40"><rect x="4" y="9" width="32" height="22" rx="4" fill="none" stroke="currentColor" stroke-width="3.5"/>'
          f'<path d="M14 36h12" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg>{escape(p["tv"].upper())}</span>') if p.get("tv") else ""
    dato = escape(p.get("dato_clave") or "")
    marca_prueba = '<div class="prueba">PRUEBA · NO PUBLICAR</div>' if prueba else ""
    tras = datos["tras_jornada"]
    titulo = datos.get("titulo_panel") or f"TRAS LA J{tras}"

    def cab(e, d):
        liga = f'<small>{escape(d["liga"].upper())}</small>' if d.get("liga") else ""
        return f'<span>{escape(e["nombre"].upper())}{liga}</span>'

    datos_html = f"""
    <div class="panel">
      <div class="cab">{cab(L, dl)}<span class="mid">{escape(titulo)}</span>{cab(V, dv)}</div>
      <div class="fila"><b>{pos(dl["tabla"])}</b><span class="mid">CLASIFICACIÓN</span><b>{pos(dv["tabla"])}</b></div>
      <div class="fila"><span class="forma">{_cuadros(dl["forma"])}</span><span class="mid">ÚLTIMOS 5</span><span class="forma">{_cuadros(dv["forma"])}</span></div>
      <div class="fila"><b>{goles(dl["tabla"])}</b><span class="mid">GOLES</span><b>{goles(dv["tabla"])}</b></div>
      {_modelo_html(datos.get("modelo"), L, V)}
    </div>
    {f'<div class="pregunta">{escape(p["pregunta"])}</div>' if p.get("pregunta") else ''}
    {f'<div class="dato"><span class="etq">EL DATO</span><p>{dato}</p></div>' if dato else ''}"""

    duelo = f"""
    <div class="duelo">
      {estadio_img}
      <div class="skylines">{sky_l}{sky_v}</div>
      <div class="eq izq">{escudo(L)}<div class="nom">{escape(L["nombre"].upper())}</div></div>
      <div class="vs">VS</div>
      <div class="eq der">{escudo(V)}<div class="nom">{escape(V["nombre"].upper())}</div></div>
    </div>"""

    cabecera = f"""
    <div class="cabecera">
      <div class="linea"><span class="pill">PREVIA</span><span class="fase">{escape(fase)}</span></div>
      <div class="cuando">{dia}{f' <span class="hora">· {escape(hora)}</span>' if hora else ''}</div>
      {'' if hora else '<div class="sinhora">HORA POR CONFIRMAR</div>'}
      <div class="donde">{escape(rec["estadio"]["nombre"].upper())}</div>
      <div class="extras">{tv}{_tiempo_html(datos.get("tiempo"))}</div>
    </div>"""

    pie = '<div class="pie"><span class="firma">Línea de pase</span><span class="web">lineadepase.com</span></div>'

    filas_extra = []
    if datos.get("a_seguir"):
        filas_extra.append(f'<div><span class="etq">A SEGUIR</span><p>{escape(datos["a_seguir"]["texto"])}</p></div>')
    if datos.get("en_juego"):
        filas_extra.append(f'<div><span class="etq">EN JUEGO</span><p>{escape(datos["en_juego"])}</p></div>')
    extra = f'<div class="extra">{"".join(filas_extra)}</div>' if filas_extra else ""

    if formato == "historia":
        n = cuenta_atras(p)
        cuenta = {0: "HOY ES EL DÍA", 1: "MAÑANA"}.get(n, f"FALTAN {n} DÍAS")
        cuerpo = (f'<div class="cuenta"><span class="etq">PREVIA</span><b>{cuenta}</b></div>'
                  f'<div class="lienzo">{cabecera}{duelo}{datos_html}{pie}</div>{extra}')
    elif formato == "vertical":
        cuerpo = f'{cabecera}{duelo}{datos_html}{pie}'
    else:
        cuerpo = f'<div class="colA">{cabecera}{duelo}</div><div class="colB">{datos_html}{extra}{pie}</div>'

    return f"""<!doctype html><html><head><meta charset="utf-8"><style>
{pr._fuentes_css(config)}
*{{box-sizing:border-box;margin:0;padding:0}}
body{{width:{ancho}px;height:{alto}px;overflow:hidden;background:{COL["cal"]};font-family:'Big Shoulders Display',sans-serif;color:{COL["marino"]};position:relative}}
body::before{{content:"";position:absolute;inset:0;background:
  repeating-linear-gradient(135deg,rgba(13,27,63,.035) 0 2px,transparent 2px 26px);}}
body::after{{content:"";position:absolute;left:0;right:0;top:0;height:14px;background:{COL["marino"]}}}
.prueba{{position:absolute;top:28px;right:28px;background:#c2410c;color:#fff;font-weight:800;font-size:30px;padding:6px 16px;border-radius:8px;z-index:9}}
.cabecera{{position:relative;z-index:2}}
.linea{{display:flex;align-items:center;gap:18px}}
.pill{{background:{COL["senal"]};color:#fff;font-weight:900;letter-spacing:2px;padding:6px 18px;border-radius:999px}}
.fase{{font-weight:800;letter-spacing:1.5px;color:{COL["suave"]}}}
.cuando{{font-weight:900;line-height:.95;letter-spacing:-1px}}
.hora{{color:{COL["senal"]}}}
.sinhora{{font-weight:800;letter-spacing:2px;color:{COL["senal"]}}}
.cuando{{white-space:nowrap}}
.extras{{display:flex;gap:28px;align-items:center;font-weight:800;letter-spacing:1px}}
.extras span{{display:inline-flex;align-items:center;gap:10px}} .extras svg{{width:1.3em;height:1.3em}}
.donde{{font-weight:700;letter-spacing:1.5px;color:{COL["suave"]}}}
.duelo{{position:relative}}
.estadio{{position:absolute;left:50%;transform:translateX(-50%);opacity:.13}}
.skylines{{position:absolute;left:0;right:0;display:flex;justify-content:center;align-items:flex-end;gap:0}}
.sky{{object-fit:contain;object-position:bottom}}
.sky.izq{{object-position:right bottom}} .sky.der{{object-position:left bottom}}
.skylines::after{{content:"";position:absolute;left:0;right:0;bottom:-6px;height:6px;background:{COL["marino"]}}}
.eq{{position:absolute;text-align:center;z-index:3}}
.escudo{{object-fit:contain;filter:drop-shadow(0 10px 14px rgba(13,27,63,.28))}}
.escudo.hueco{{display:flex;align-items:center;justify-content:center;border:4px dashed {COL["suave"]};border-radius:50%;font-weight:800;color:{COL["suave"]}}}
.nom{{font-weight:900;letter-spacing:1px;line-height:1;white-space:nowrap}}
.vs{{position:absolute;font-weight:900;color:{COL["senal"]};z-index:3}}
.panel{{background:#fff;border-radius:22px;box-shadow:0 10px 30px rgba(13,27,63,.10);position:relative;z-index:2}}
.cab,.fila{{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;text-align:center}}
.cab{{font-weight:900;letter-spacing:1px;color:{COL["marino"]};border-bottom:3px solid {COL["marino"]}}}
.cab small{{display:block;font-size:.62em;font-weight:800;letter-spacing:1.5px;color:{COL["senal"]}}}
.fila{{border-bottom:1px solid #e3e7ee}} .fila:last-child{{border-bottom:none}}
.fila b{{font-weight:800;color:{COL["tinta"]}}}
.mid{{font-weight:800;letter-spacing:2px;color:{COL["suave"]}}}
.forma{{display:flex;justify-content:center;gap:8px}}
.r{{display:inline-flex;align-items:center;justify-content:center;border-radius:7px;color:#fff;font-weight:900}}
.rV{{background:{COL["V"]}}} .rE{{background:{COL["E"]}}} .rD{{background:{COL["D"]}}}
.modelo{{padding:14px 0 10px;border-top:3px solid {COL["marino"]}}}
.mtit{{text-align:center;font-weight:800;letter-spacing:2px;color:{COL["suave"]}}}
.barra{{display:flex;gap:4px;margin:10px 0 6px;border-radius:10px;overflow:hidden}}
.barra span{{display:flex;align-items:center;justify-content:center;color:#fff;font-weight:900;min-width:60px;text-shadow:0 1px 2px rgba(0,0,0,.35)}}
.mley{{display:grid;grid-template-columns:1fr auto 1fr;font-weight:800;letter-spacing:1px;color:{COL["suave"]}}}
.mley span:last-child{{text-align:right}}
.pregunta{{position:relative;z-index:2;font-weight:900;text-align:center;line-height:1.05}}
.dato{{position:relative;z-index:2;background:{COL["marino"]};color:#fff;border-radius:18px;border-left:12px solid {COL["senal"]}}}
.dato .etq{{font-weight:900;letter-spacing:2px;color:{COL["senal"]}}}
.dato p{{font-weight:700;line-height:1.1}}
.pie{{display:flex;justify-content:space-between;align-items:baseline}}
.firma{{font-weight:800;color:{COL["marino"]};border-bottom:5px solid {COL["senal"]};line-height:1}}
.web{{font-weight:700;color:{COL["suave"]};letter-spacing:1px}}
{_css_vertical() if formato == "vertical" else _css_web() if formato == "web" else _css_vertical() + _css_historia()}
{_css_estilo(estilo, L, V)}
</style></head><body>{marca_prueba}{cuerpo}
<script>window.componer=()=>{{document.querySelectorAll('.nom').forEach(n=>{{const max=n.parentElement.clientWidth;let px=parseFloat(getComputedStyle(n).fontSize);while(n.scrollWidth>max&&px>24){{px--;n.style.fontSize=px+'px'}}}});const pa=document.querySelector('.panel'),pr=document.querySelector('.pregunta'),da=document.querySelector('.dato'),pi=document.querySelector('.pie');let solape=[];if(pa&&pr&&da&&getComputedStyle(pr).getPropertyValue('--apilar').trim()==='1'){{pr.style.top=(pa.offsetTop+pa.offsetHeight+14)+'px';da.style.top=(pr.offsetTop+pr.offsetHeight+12)+'px';if(pi&&da.getBoundingClientRect().bottom>pi.getBoundingClientRect().top-6)solape=['dato-solapa-firma'];}}const fuera=solape.concat([...document.querySelectorAll('.nom,.dato,.cuando,.panel,.pregunta,.pie,.extra,.cuenta')].filter(n=>{{const r=n.getBoundingClientRect();return r.right>innerWidth+1||r.bottom>innerHeight+1||r.left<-1}}).map(n=>n.className));
return {{fuentes:[700,800,900].every(p=>document.fonts.check(`${{p}} 40px 'Big Shoulders Display'`)),fuera}}}}</script></body></html>"""


ESTILOS = ("cal", "noche", "duelo")


def _css_estilo(estilo, L, V):
    """Variantes visuales de la previa sobre la misma composición."""
    if estilo == "noche":
        return f"""
body{{background:radial-gradient(120% 80% at 50% 35%,#16295c 0%,{COL["marino"]} 55%,#060d22 100%);color:#fff}}
body::before{{background:repeating-linear-gradient(135deg,rgba(255,255,255,.035) 0 2px,transparent 2px 26px)}}
body::after{{background:{COL["senal"]}}}
.fase,.donde,.web{{color:#aab4c8}} .cuando{{color:#fff}}
.estadio{{filter:invert(1);opacity:.10}}
.sky{{filter:brightness(0) invert(1);opacity:.92}}
.skylines::after{{background:{COL["senal"]}}}
.nom{{background:rgba(13,27,63,.7);color:#fff}}
.panel{{background:rgba(255,255,255,.07);box-shadow:none;border:1px solid rgba(255,255,255,.14)}}
.cab{{color:#fff;border-bottom-color:{COL["senal"]}}} .fila{{border-bottom-color:rgba(255,255,255,.12)}} .fila b{{color:#fff}} .mid{{color:#aab4c8}}
.dato{{background:{COL["senal"]};border-left-color:#fff}} .dato .etq{{color:{COL["marino"]}}}
.firma{{color:#fff}} .pregunta{{color:#fff}}
.modelo{{border-top-color:{COL["senal"]}}} .mtit,.mley{{color:#aab4c8}}"""
    if estilo == "duelo":
        cl, cv = L["color"], V["color"]
        return f"""
body{{background:linear-gradient(105deg,{cl}22 0 49.8%,{cv}22 50.2% 100%),{COL["cal"]}}}
body::after{{background:linear-gradient(90deg,{cl} 0 50%,{cv} 50% 100%);height:18px}}
.vs{{color:#fff;background:{COL["senal"]};border-radius:50%;line-height:1;padding:.18em .22em;box-shadow:0 8px 24px rgba(255,106,43,.45)}}
.skylines::after{{background:linear-gradient(90deg,{cl} 0 50%,{cv} 50% 100%)}}"""
    return ""


def _css_vertical():
    return """
.cabecera{position:absolute;left:64px;right:64px;top:62px}
.pill{font-size:34px} .fase{font-size:32px}
.cuando{font-size:118px;margin-top:22px} .sinhora{font-size:34px;margin-top:4px} .donde{font-size:30px;margin-top:6px} .extras{font-size:30px;margin-top:8px}
.duelo{position:absolute;left:0;right:0;top:390px;height:370px}
.estadio{top:-70px;width:760px}
.skylines{bottom:0;height:180px} .sky{width:540px;height:180px}
.eq{top:-50px;width:420px} .eq.izq{left:30px} .eq.der{right:30px}
.escudo{width:230px;height:226px} .escudo.hueco{width:230px;height:230px;font-size:26px;margin:0 auto}
.nom{font-size:46px;margin-top:10px;background:rgba(244,247,241,.85);display:inline-block;padding:2px 10px;border-radius:8px}
.vs{left:50%;top:14px;transform:translateX(-50%);font-size:110px}
.panel{position:absolute;left:64px;right:64px;top:782px;padding:4px 26px}
.cab{font-size:28px;padding:8px 0 6px} .fila{padding:5px 0} .fila b{font-size:33px} .mid{font-size:20px;padding:0 14px}
.mtit{font-size:19px} .barra span{font-size:23px;height:34px} .mley{font-size:17px}
.pregunta{position:absolute;left:64px;right:64px;top:1150px;font-size:32px;--apilar:1}
.r{width:34px;height:34px;font-size:22px}
.dato{position:absolute;left:64px;right:64px;top:1206px;padding:10px 24px}
.dato .etq{font-size:18px} .dato p{font-size:23px;margin-top:2px;line-height:1.15}
.pie{position:absolute;left:64px;right:64px;bottom:14px} .firma{font-size:36px} .web{font-size:24px}
"""


def cuenta_atras(p):
    """Días que faltan para el partido, contados desde hoy."""
    return (date.fromisoformat(p["fecha"][:10]) - date.today()).days


def _css_historia():
    """Historia 9:16: la portada 4:5 entera, con la cuenta atrás encima y el jugador a seguir y lo que hay en juego debajo."""
    return """
body::after{height:18px}
.lienzo{position:absolute;left:0;right:0;top:300px;height:1350px}
.cuenta{position:absolute;left:64px;right:64px;top:70px;height:200px;background:#0d1b3f;border-radius:26px;color:#fff;
  display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:3;border:5px solid #f2652d}
.cuenta .etq{font-size:30px;font-weight:800;letter-spacing:6px;color:#f2c14e}
.cuenta b{font-size:104px;font-weight:900;line-height:1;letter-spacing:1px}
.extra{position:absolute;left:64px;right:64px;top:1666px;height:220px;display:flex;flex-direction:column;gap:12px;z-index:3}
.extra div{background:#fff;border-radius:18px;padding:12px 24px;box-shadow:0 8px 22px rgba(13,27,63,.10)}
.extra .etq{font-size:22px;font-weight:900;letter-spacing:3px;color:#c2410c}
.extra p{font-size:30px;font-weight:800;margin-top:2px;color:#0d1b3f}
"""


def _css_web():
    return """
.colA{position:absolute;left:0;top:0;width:1060px;height:1080px}
.colB{position:absolute;left:1060px;top:0;width:860px;height:1080px}
.cabecera{position:absolute;left:72px;right:40px;top:64px}
.pill{font-size:34px} .fase{font-size:32px}
.cuando{font-size:124px;margin-top:20px} .sinhora{font-size:36px;margin-top:4px} .donde{font-size:32px;margin-top:6px} .extras{font-size:32px;margin-top:10px}
.duelo{position:absolute;left:0;right:0;top:400px;height:620px}
.estadio{top:-60px;width:820px}
.skylines{bottom:20px;height:230px} .sky{width:520px;height:230px}
.eq{top:-16px;width:440px} .eq.izq{left:40px} .eq.der{right:40px}
.escudo{width:250px;height:270px} .escudo.hueco{width:250px;height:250px;font-size:28px;margin:0 auto}
.nom{font-size:48px;margin-top:10px;background:rgba(244,247,241,.85);display:inline-block;padding:2px 10px;border-radius:8px}
.vs{left:50%;top:70px;transform:translateX(-50%);font-size:120px}
.panel{position:absolute;left:20px;right:72px;top:90px;padding:6px 28px}
.cab{font-size:30px;padding:14px 0 12px} .fila{padding:14px 0} .fila b{font-size:40px} .mid{font-size:22px;padding:0 14px}
.mtit{font-size:22px} .barra span{font-size:28px;height:46px} .mley{font-size:20px}
.pregunta{position:absolute;left:20px;right:72px;top:588px;font-size:40px}
.r{width:42px;height:42px;font-size:26px}
.dato{position:absolute;left:20px;right:72px;top:708px;padding:12px 28px}
.dato .etq{font-size:20px} .dato p{font-size:27px;margin-top:2px}
.extra{position:absolute;left:20px;right:72px;top:852px;display:flex;flex-direction:column;gap:6px}
.extra div{display:flex;align-items:baseline;gap:14px;border-left:6px solid #c2410c;padding:4px 14px;background:#fff;border-radius:8px}
.extra .etq{font-size:20px;font-weight:900;letter-spacing:2px;color:#c2410c;white-space:nowrap} .extra p{font-size:24px;font-weight:800;color:#0d1b3f}
.pie{position:absolute;left:20px;right:72px;bottom:28px} .firma{font-size:44px} .web{font-size:26px}
"""


# ---------------------------------------------------------------- generación

def generar(p, salida, prueba=False, registro=None, navegador=None, estilo="noche"):
    registro = registro or pr.cargar_equipos()
    control = pr.Control()
    for k in ("fecha", "competicion", "local", "visitante", "estadio"):
        control.anotar(f"dato-{k}", bool(p.get(k)), "" if p.get(k) else "falta")
    control.anotar("juega-el-zaragoza", any(_mismo(registro, p.get(x, ""), "Real Zaragoza") for x in ("local", "visitante")))
    control.anotar("hora", bool(p.get("hora")) or prueba, "" if p.get("hora") else "hora sin confirmar")
    control.anotar("dato-clave", bool(p.get("dato_clave")) or prueba, "" if p.get("dato_clave") else "falta el dato clave")
    rec = recursos(p, registro, control, prueba)
    tras, tabla = clasificacion()
    datos = {"tras_jornada": tras, "tiempo": prevision(p, registro), "modelo": modelo(registro, p["local"], p["visitante"])}
    control.anotar("modelo", True, "probabilidades incluidas" if datos["modelo"] else "el modelo no tiene este partido: la previa sale sin probabilidades")
    control.anotar("pregunta", bool(p.get("pregunta")) or prueba, "" if p.get("pregunta") else "falta la pregunta de la previa")
    control.anotar("tiempo", True, "previsión incluida" if datos["tiempo"] else "sin previsión (aún lejos, sin hora o servicio no disponible): la previa sale sin el tiempo")
    for lado in ("local", "visitante"):
        datos[lado] = {"tabla": fila_clasificacion(registro, tabla, p[lado]), "forma": forma(registro, p[lado])}
        ext = p.get("rival_externo")
        if ext and p["competicion"].lower().startswith("copa") and not _mismo(registro, p[lado], "Real Zaragoza"):
            faltan = [k for k in ("posicion", "puntos", "gf", "gc", "forma", "liga", "fuente") if ext.get(k) in (None, "", [])]
            control.anotar("rival-externo", not faltan, "datos del rival con fuente" if not faltan else "faltan: " + ", ".join(faltan))
            if not faltan:
                datos[lado] = {"tabla": ext, "forma": list(ext["forma"]), "liga": ext["liga"]}
        control.anotar(f"clasificacion-{lado}", datos[lado]["tabla"] is not None or p["competicion"].lower().startswith("copa"),
                       "" if datos[lado]["tabla"] else "equipo fuera de la clasificación del grupo")
    import datos_plantilla as dp
    ok_cal, det_cal = dp.verificar_calendario(p)
    control.anotar("coincide-con-calendario", ok_cal or prueba, det_cal)
    datos["a_seguir"] = dp.jugador_a_seguir()
    if any(datos[x].get("liga") for x in ("local", "visitante")):
        datos["titulo_panel"] = "EN LIGA"
        for lado in ("local", "visitante"):
            if _mismo(registro, p[lado], "Real Zaragoza"):
                datos[lado]["liga"] = f"1.ª Federación · J{tras}"
        if datos["a_seguir"]:
            datos["a_seguir"] = {**datos["a_seguir"], "texto": datos["a_seguir"]["texto"] + " en liga"}
    datos["en_juego"] = None
    if not p["competicion"].lower().startswith("copa"):
        import re as _re
        m = _re.search(r"(\d+)", p.get("fase") or "")
        jornada = int(m.group(1)) if m else None
        al_dia = jornada is None or int(tras) >= jornada - 1
        control.anotar("en-juego-al-dia", al_dia or prueba,
                       "" if al_dia else f"la clasificación es tras la J{tras}; «en juego» necesita la de la J{jornada - 1}: genera la previa la semana del partido")
        if al_dia:
            datos["en_juego"] = dp.en_juego(tabla, tras)
    dias = cuenta_atras(p)
    control.anotar("historia-a-tiempo", dias >= 0, "" if dias >= 0 else "el partido ya se jugó: no hay cuenta atrás")
    salida = Path(salida)
    salida.mkdir(parents=True, exist_ok=True)
    archivos = {}
    if control.ok or prueba:
        from playwright.sync_api import sync_playwright
        propio = None
        if navegador is None:
            propio = sync_playwright().start()
            navegador = propio.chromium.launch(executable_path=os.environ.get("CHROME_PATH") or None)
        try:
            for formato, (w, h) in FORMATOS.items():
                png, informe = pr.renderizar(navegador, componer(p, rec, datos, formato, prueba, estilo), w, h)
                control.anotar(f"{formato}-tipografia", informe["fuentes"], "Big Shoulders Display cargada")
                control.anotar(f"{formato}-nada-cortado", not informe["fuera"], ", ".join(informe["fuera"]))
                if control.ok or prueba:
                    destino = salida / (("PRUEBA_" if prueba else "") + NOMBRES[formato])
                    destino.write_bytes(png)
                    archivos[formato] = str(destino)
        finally:
            if propio is not None:
                navegador.close()
                propio.stop()
    if archivos:
        import json
        textos = {"alt": dp.texto_alternativo_previa(p, datos), "pie": dp.pie_previa(p, datos),
                  "jugador_a_seguir": datos["a_seguir"], "en_juego": datos["en_juego"]}
        destino = salida / f"textos_previa_{p['fecha'][:10]}.json"
        destino.write_text(json.dumps(textos, ensure_ascii=False, indent=2), encoding="utf-8")
        archivos["textos"] = str(destino)
    return {"publicable": control.ok and not prueba, "motivos": control.motivos, "archivos": archivos}


def main(argumentos=None):
    a = argparse.ArgumentParser(description="Imagen oficial de previa del Real Zaragoza")
    a.add_argument("partido")
    a.add_argument("--salida", default=str(DATOS / "salida" / "previa"))
    a.add_argument("--prueba", action="store_true")
    a.add_argument("--estilo", choices=ESTILOS, default="noche")
    o = a.parse_args(argumentos)
    r = generar(pr.leer_json(o.partido), o.salida, o.prueba, estilo=o.estilo)
    if r["archivos"]:
        print(("Prueba generada: " if o.prueba else "Imagen lista: ") + ", ".join(r["archivos"].values()))
    if r["motivos"]:
        print("Pendiente:" if o.prueba else "BLOQUEADO:", *r["motivos"], sep="\n  ")
    return 0 if r["archivos"] else 2


if __name__ == "__main__":
    sys.exit(main())
