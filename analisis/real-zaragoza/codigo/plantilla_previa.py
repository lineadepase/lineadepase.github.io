"""
Plantilla oficial de PREVIAS del Real Zaragoza en Línea de Pase.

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
FORMATOS = {"vertical": (1080, 1350), "web": (1920, 1080)}
NOMBRES = {"vertical": "previa_portada.png", "web": "previa_web.png"}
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


def fila_clasificacion(registro, tabla, equipo):
    for f in tabla:
        if _mismo(registro, equipo, f["equipo"]):
            return f
    return None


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


def _cuadros(res):
    return "".join(f'<span class="r r{x}">{x}</span>' for x in res) or '<span class="sin">—</span>'


def componer(p, rec, datos, formato, prueba, estilo="cal"):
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

    sky_l = f'<img class="sky izq" src="{L["skyline"]}" alt="">' if L["skyline"] else ""
    sky_v = f'<img class="sky der" src="{V["skyline"]}" alt="">' if V["skyline"] else ""
    estadio_img = f'<img class="estadio" src="{rec["estadio"]["imagen"]}" alt="">' if rec["estadio"]["imagen"] else ""
    tv = f' · {escape(p["tv"].upper())}' if p.get("tv") else ""
    dato = escape(p.get("dato_clave") or "")
    marca_prueba = '<div class="prueba">PRUEBA · NO PUBLICAR</div>' if prueba else ""
    tras = datos["tras_jornada"]

    datos_html = f"""
    <div class="panel">
      <div class="cab"><span>{escape(L["nombre"].upper())}</span><span class="mid">TRAS LA J{tras}</span><span>{escape(V["nombre"].upper())}</span></div>
      <div class="fila"><b>{pos(dl["tabla"])}</b><span class="mid">CLASIFICACIÓN</span><b>{pos(dv["tabla"])}</b></div>
      <div class="fila"><span class="forma">{_cuadros(dl["forma"])}</span><span class="mid">ÚLTIMOS 5</span><span class="forma">{_cuadros(dv["forma"])}</span></div>
      <div class="fila"><b>{goles(dl["tabla"])}</b><span class="mid">GOLES</span><b>{goles(dv["tabla"])}</b></div>
    </div>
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
      <div class="donde">{escape(rec["estadio"]["nombre"].upper())}{tv}</div>
    </div>"""

    pie = '<div class="pie"><span class="firma">Línea de Pase</span><span class="web">lineadepase.com</span></div>'

    if formato == "vertical":
        cuerpo = f'{cabecera}{duelo}{datos_html}{pie}'
    else:
        cuerpo = f'<div class="colA">{cabecera}{duelo}</div><div class="colB">{datos_html}{pie}</div>'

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
.nom{{font-weight:900;letter-spacing:1px;line-height:1}}
.vs{{position:absolute;font-weight:900;color:{COL["senal"]};z-index:3}}
.panel{{background:#fff;border-radius:22px;box-shadow:0 10px 30px rgba(13,27,63,.10);position:relative;z-index:2}}
.cab,.fila{{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;text-align:center}}
.cab{{font-weight:900;letter-spacing:1px;color:{COL["marino"]};border-bottom:3px solid {COL["marino"]}}}
.fila{{border-bottom:1px solid #e3e7ee}} .fila:last-child{{border-bottom:none}}
.fila b{{font-weight:800;color:{COL["tinta"]}}}
.mid{{font-weight:800;letter-spacing:2px;color:{COL["suave"]}}}
.forma{{display:flex;justify-content:center;gap:8px}}
.r{{display:inline-flex;align-items:center;justify-content:center;border-radius:7px;color:#fff;font-weight:900}}
.rV{{background:{COL["V"]}}} .rE{{background:{COL["E"]}}} .rD{{background:{COL["D"]}}}
.dato{{position:relative;z-index:2;background:{COL["marino"]};color:#fff;border-radius:18px;border-left:12px solid {COL["senal"]}}}
.dato .etq{{font-weight:900;letter-spacing:2px;color:{COL["senal"]}}}
.dato p{{font-weight:700;line-height:1.1}}
.pie{{display:flex;justify-content:space-between;align-items:baseline}}
.firma{{font-weight:800;color:{COL["marino"]};border-bottom:5px solid {COL["senal"]};line-height:1}}
.web{{font-weight:700;color:{COL["suave"]};letter-spacing:1px}}
{_css_vertical() if formato == "vertical" else _css_web()}
{_css_estilo(estilo, L, V)}
</style></head><body>{marca_prueba}{cuerpo}
<script>window.componer=()=>{{const fuera=[...document.querySelectorAll('.nom,.dato p,.cuando,.panel')].filter(n=>{{const r=n.getBoundingClientRect();return r.right>innerWidth+1||r.bottom>innerHeight+1||r.left<-1}}).map(n=>n.className);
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
.firma{{color:#fff}}"""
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
.cuando{font-size:118px;margin-top:22px} .sinhora{font-size:34px;margin-top:4px} .donde{font-size:30px;margin-top:6px}
.duelo{position:absolute;left:0;right:0;top:370px;height:430px}
.estadio{top:0;width:760px}
.skylines{bottom:0;height:200px} .sky{width:540px;height:200px}
.eq{top:46px;width:420px} .eq.izq{left:30px} .eq.der{right:30px}
.escudo{width:230px;height:250px} .escudo.hueco{width:230px;height:230px;font-size:26px;margin:0 auto}
.nom{font-size:46px;margin-top:10px;background:rgba(244,247,241,.85);display:inline-block;padding:2px 10px;border-radius:8px}
.vs{left:50%;top:120px;transform:translateX(-50%);font-size:110px}
.panel{position:absolute;left:64px;right:64px;top:836px;padding:6px 26px}
.cab{font-size:30px;padding:14px 0 12px} .fila{padding:14px 0} .fila b{font-size:38px} .mid{font-size:22px;padding:0 14px}
.r{width:38px;height:38px;font-size:24px}
.dato{position:absolute;left:64px;right:64px;top:1128px;padding:16px 26px}
.dato .etq{font-size:24px} .dato p{font-size:32px;margin-top:4px}
.pie{position:absolute;left:64px;right:64px;bottom:28px} .firma{font-size:44px} .web{font-size:26px}
"""


def _css_web():
    return """
.colA{position:absolute;left:0;top:0;width:1060px;height:1080px}
.colB{position:absolute;left:1060px;top:0;width:860px;height:1080px}
.cabecera{position:absolute;left:72px;right:40px;top:64px}
.pill{font-size:34px} .fase{font-size:32px}
.cuando{font-size:124px;margin-top:20px} .sinhora{font-size:36px;margin-top:4px} .donde{font-size:32px;margin-top:6px}
.duelo{position:absolute;left:0;right:0;top:400px;height:620px}
.estadio{top:10px;width:820px}
.skylines{bottom:20px;height:230px} .sky{width:520px;height:230px}
.eq{top:70px;width:440px} .eq.izq{left:40px} .eq.der{right:40px}
.escudo{width:250px;height:270px} .escudo.hueco{width:250px;height:250px;font-size:28px;margin:0 auto}
.nom{font-size:48px;margin-top:10px;background:rgba(244,247,241,.85);display:inline-block;padding:2px 10px;border-radius:8px}
.vs{left:50%;top:160px;transform:translateX(-50%);font-size:120px}
.panel{position:absolute;left:20px;right:72px;top:120px;padding:8px 28px}
.cab{font-size:30px;padding:16px 0 14px} .fila{padding:22px 0} .fila b{font-size:42px} .mid{font-size:22px;padding:0 14px}
.r{width:42px;height:42px;font-size:26px}
.dato{position:absolute;left:20px;right:72px;top:640px;padding:22px 30px}
.dato .etq{font-size:26px} .dato p{font-size:36px;margin-top:6px}
.pie{position:absolute;left:20px;right:72px;bottom:56px} .firma{font-size:48px} .web{font-size:28px}
"""


# ---------------------------------------------------------------- generación

def generar(p, salida, prueba=False, registro=None, navegador=None, estilo="cal"):
    registro = registro or pr.cargar_equipos()
    control = pr.Control()
    for k in ("fecha", "competicion", "local", "visitante", "estadio"):
        control.anotar(f"dato-{k}", bool(p.get(k)), "" if p.get(k) else "falta")
    control.anotar("juega-el-zaragoza", any(_mismo(registro, p.get(x, ""), "Real Zaragoza") for x in ("local", "visitante")))
    control.anotar("hora", bool(p.get("hora")) or prueba, "" if p.get("hora") else "hora sin confirmar")
    control.anotar("dato-clave", bool(p.get("dato_clave")) or prueba, "" if p.get("dato_clave") else "falta el dato clave")
    rec = recursos(p, registro, control, prueba)
    tras, tabla = clasificacion()
    datos = {"tras_jornada": tras}
    for lado in ("local", "visitante"):
        datos[lado] = {"tabla": fila_clasificacion(registro, tabla, p[lado]), "forma": forma(registro, p[lado])}
        control.anotar(f"clasificacion-{lado}", datos[lado]["tabla"] is not None or p["competicion"].lower().startswith("copa"),
                       "" if datos[lado]["tabla"] else "equipo fuera de la clasificación del grupo")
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
    return {"publicable": control.ok and not prueba, "motivos": control.motivos, "archivos": archivos}


def main(argumentos=None):
    a = argparse.ArgumentParser(description="Imagen oficial de previa del Real Zaragoza")
    a.add_argument("partido")
    a.add_argument("--salida", default=str(DATOS / "salida" / "previa"))
    a.add_argument("--prueba", action="store_true")
    a.add_argument("--estilo", choices=ESTILOS, default="cal")
    o = a.parse_args(argumentos)
    r = generar(pr.leer_json(o.partido), o.salida, o.prueba, estilo=o.estilo)
    if r["archivos"]:
        print(("Prueba generada: " if o.prueba else "Imagen lista: ") + ", ".join(r["archivos"].values()))
    if r["motivos"]:
        print("Pendiente:" if o.prueba else "BLOQUEADO:", *r["motivos"], sep="\n  ")
    return 0 if r["archivos"] else 2


if __name__ == "__main__":
    sys.exit(main())
