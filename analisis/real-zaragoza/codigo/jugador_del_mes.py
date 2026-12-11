"""
Jugador del mes del Real Zaragoza, elegido solo con datos.

Puntuación por partido (la misma del jugador del partido): 3 por gol, 2 por asistencia, 0,5 por 90 minutos,
+1 al portero con portería a cero, −0,3 por amarilla y −2 por roja. Se suma en los partidos de liga del mes,
se expresa por 90 minutos y solo optan quienes jugaron al menos la mitad de los minutos posibles.

Uso:  python3 jugador_del_mes.py 2026-11 [--salida DIR] [--prueba]
Genera la imagen 4:5 (Instagram), la 16:9 (web, LinkedIn y Facebook) y textos_jugador_mes_<mes>.json.
"""

import argparse
import json
import os
import sys
from html import escape
from pathlib import Path

import datos_plantilla as dp
import plantilla_resultado as pr

FORMATOS = {"vertical": (1080, 1350), "web": (1920, 1080)}
MESES = ["ENERO", "FEBRERO", "MARZO", "ABRIL", "MAYO", "JUNIO", "JULIO", "AGOSTO", "SEPTIEMBRE", "OCTUBRE", "NOVIEMBRE", "DICIEMBRE"]
NAVY, SENAL, ORO = "#0d1b3f", "#ff6a2b", "#f2c14e"


def _num(x):
    return f"{x:.2f}".replace(".", ",")


def componer(r, formato, prueba):
    ancho, alto = FORMATOS[formato]
    anio, mes = r["mes"].split("-")
    titulo = f"{MESES[int(mes) - 1]} {anio}"
    g = r["ranking"][0]
    otros = "".join(
        f'<li><span class="pos">{i}</span><b>{escape(x["jugador"])}</b><span class="v">{_num(x["por90"])}</span>'
        f'<small>{escape(x["justificacion"])}</small></li>' for i, x in enumerate(r["ranking"][1:], start=2))
    partidos = " · ".join(f'J{p["jornada"]} {escape(p["rival"])} {p["marcador"]}' for p in r["partidos"])
    metodo = (f"Puntos por partido: 3 por gol, 2 por asistencia, 0,5 por 90', +1 portería a cero (portero), "
              f"−0,3 amarilla, −2 roja. Por 90 minutos; mínimo {r['minimo_minutos']}' jugados.")
    marca = '<div class="prueba">PRUEBA · NO PUBLICAR</div>' if prueba else ""
    vertical = formato == "vertical"
    css = """
.cab{left:64px;right:64px;top:70px} .gan{left:64px;right:64px;top:330px;height:450px} .top{left:64px;right:64px;top:810px}
.pie{left:64px;right:64px;bottom:40px}
""" if vertical else """
.cab{left:80px;width:900px;top:80px} .gan{left:80px;width:900px;top:330px;height:520px} .top{left:1060px;right:80px;top:120px}
.pie{left:80px;right:80px;bottom:40px}
"""
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>
{pr._fuentes_css(pr.cargar_config())}
*{{box-sizing:border-box;margin:0;padding:0}}
body{{width:{ancho}px;height:{alto}px;overflow:hidden;background:{NAVY};color:#fff;font-family:'Big Shoulders Display',sans-serif;position:relative}}
body::before{{content:"";position:absolute;inset:0;background:repeating-linear-gradient(135deg,rgba(255,255,255,.035) 0 2px,transparent 2px 26px)}}
body::after{{content:"";position:absolute;left:0;right:0;top:0;height:14px;background:{SENAL}}}
.cab,.gan,.top,.pie{{position:absolute;z-index:2}}
.prueba{{position:absolute;top:28px;right:28px;background:#c2410c;font-weight:800;font-size:30px;padding:6px 16px;border-radius:8px;z-index:9}}
.pill{{display:inline-block;background:{SENAL};font-weight:900;letter-spacing:3px;font-size:34px;padding:6px 20px;border-radius:999px}}
.mes{{font-size:{110 if vertical else 120}px;font-weight:900;line-height:1;margin-top:18px}}
.sub{{font-size:28px;font-weight:700;color:#aab4c8;letter-spacing:1px;margin-top:8px}}
.gan{{background:#fff;color:{NAVY};border-radius:28px;border-left:16px solid {ORO};padding:36px 44px;display:flex;flex-direction:column;justify-content:center}}
.gan .etq{{font-size:28px;font-weight:900;letter-spacing:4px;color:#c2410c}}
.gan .nombre{{font-size:{104 if vertical else 112}px;font-weight:900;line-height:1;margin-top:10px}}
.gan .just{{font-size:38px;font-weight:800;margin-top:14px}}
.gan .cifra{{display:flex;align-items:baseline;gap:16px;margin-top:22px}}
.gan .cifra b{{font-size:96px;font-weight:900;color:{SENAL};line-height:1}} .gan .cifra span{{font-size:30px;font-weight:800;color:#5b6577}}
.top h3{{font-size:28px;font-weight:900;letter-spacing:4px;color:{ORO};margin-bottom:12px}}
.top ol{{list-style:none;display:flex;flex-direction:column;gap:12px}}
.top li{{display:grid;grid-template-columns:56px 1fr auto;align-items:baseline;background:rgba(255,255,255,.08);border-radius:16px;padding:14px 22px}}
.top .pos{{font-size:40px;font-weight:900;color:{SENAL}}} .top b{{font-size:40px;font-weight:900}} .top .v{{font-size:40px;font-weight:900;color:{ORO}}}
.top small{{grid-column:2/4;font-size:24px;font-weight:700;color:#c9d1e0}}
.top .met{{font-size:{20 if vertical else 22}px;font-weight:600;color:#aab4c8;line-height:1.25;margin-top:16px}}
.pie{{display:flex;justify-content:space-between;align-items:baseline}} .firma{{font-size:44px;font-weight:900}} .web{{font-size:26px;color:#aab4c8}}
{css}
</style></head><body>{marca}
<div class="cab"><span class="pill">JUGADOR DEL MES · DATOS</span><div class="mes">{titulo}</div><div class="sub">{partidos}</div></div>
<div class="gan"><span class="etq">★ REAL ZARAGOZA</span><div class="nombre">{escape(g["jugador"].upper())}</div>
<div class="just">{escape(g["justificacion"])}</div><div class="cifra"><b>{_num(g["por90"])}</b><span>PUNTOS POR 90 MINUTOS</span></div></div>
<div class="top"><h3>LE SIGUEN</h3><ol>{otros}</ol><p class="met">{escape(metodo)}</p></div>
<div class="pie"><span class="firma">Línea de pase</span><span class="web">lineadepase.com</span></div>
<script>window.componer=()=>{{const n=document.querySelector('.nombre');let px=parseFloat(getComputedStyle(n).fontSize);
while(n.scrollWidth>n.clientWidth&&px>40){{px--;n.style.fontSize=px+'px'}}
const caja=e=>e.getBoundingClientRect();const pie=caja(document.querySelector('.pie'));
const fuera=[...document.querySelectorAll('.cab,.gan,.top,.pie')].filter(e=>{{const r=caja(e);return r.right>innerWidth+1||r.bottom>innerHeight+1||r.left<-1}}).map(e=>e.className);
const top=caja(document.querySelector('.top'));if(top.bottom>pie.top-4)fuera.push('top-sobre-pie');
return {{fuentes:[700,800,900].every(p=>document.fonts.check(`${{p}} 40px 'Big Shoulders Display'`)),fuera}}}}</script>
</body></html>"""


def textos(r):
    anio, mes = r["mes"].split("-")
    nombre_mes = MESES[int(mes) - 1].lower()
    g = r["ranking"][0]
    alt = (f"Jugador del mes del Real Zaragoza en {nombre_mes} de {anio} según los datos: {g['jugador']}, "
           f"{g['justificacion']}, {_num(g['por90'])} puntos por 90 minutos. Le siguen "
           + " y ".join(f"{x['jugador']} ({_num(x['por90'])})" for x in r["ranking"][1:]) + ".")
    pie = "\n".join([
        f"⭐ Jugador del mes · {nombre_mes.capitalize()} {anio}: {g['jugador']}",
        f"📊 {g['justificacion']} · {_num(g['por90'])} puntos por 90'",
        "🥈🥉 " + " · ".join(f"{x['jugador']} {_num(x['por90'])}" for x in r["ranking"][1:]),
        f"Cómo se calcula: 3 por gol, 2 por asistencia, 0,5 por 90', +1 portería a cero (portero), −0,3 amarilla, −2 roja; "
        f"por 90 minutos y con un mínimo de {r['minimo_minutos']}' en liga.",
        "Datos y método en lineadepase.com",
        "#RealZaragoza #PrimeraFederacion #AnaliticaDeportiva"])
    return {"alt": alt, "pie": pie, "ranking": r["ranking"], "partidos": r["partidos"]}


def generar(mes, salida, prueba=False):
    anio, m = (int(x) for x in mes.split("-"))
    r = dp.jugador_del_mes(anio, m)
    if not r or not r["ranking"]:
        return {"archivos": {}, "motivos": [f"sin partidos de liga con datos en {mes}"]}
    salida = Path(salida)
    salida.mkdir(parents=True, exist_ok=True)
    archivos, motivos = {}, []
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        nav = pw.chromium.launch(executable_path=os.environ.get("CHROME_PATH") or None)
        for formato, (w, h) in FORMATOS.items():
            png, informe = pr.renderizar(nav, componer(r, formato, prueba), w, h)
            if informe["fuera"]:
                motivos.append(f"{formato}: cortado {', '.join(informe['fuera'])}")
            destino = salida / f"{'PRUEBA_' if prueba else ''}jugador_mes_{mes}_{formato}.png"
            destino.write_bytes(png)
            archivos[formato] = str(destino)
        nav.close()
    t = salida / f"textos_jugador_mes_{mes}.json"
    t.write_text(json.dumps(textos(r), ensure_ascii=False, indent=2), encoding="utf-8")
    archivos["textos"] = str(t)
    return {"archivos": archivos, "motivos": motivos}


def main(argumentos=None):
    a = argparse.ArgumentParser(description="Jugador del mes del Real Zaragoza (por datos)")
    a.add_argument("mes", help="AAAA-MM")
    a.add_argument("--salida", default=str(dp.DATOS / "salida" / "jugador-del-mes"))
    a.add_argument("--prueba", action="store_true")
    o = a.parse_args(argumentos)
    r = generar(o.mes, o.salida, o.prueba)
    if r["archivos"]:
        print("Generado:", *r["archivos"].values(), sep="\n  ")
    if r["motivos"]:
        print("Revisar:", *r["motivos"], sep="\n  ")
    return 0 if r["archivos"] and not r["motivos"] else 2


if __name__ == "__main__":
    sys.exit(main())
