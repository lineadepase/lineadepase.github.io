"""
Imágenes del resultado y análisis del último partido para redes y web.

Lee las cifras de datos/salida y datos/entrada y los textos editoriales de
textos/resultado_jornada.json. La portada del carrusel y la imagen de la web salen
de la plantilla oficial (plantilla_resultado.py, ../plantilla-resultado/ESPECIFICACION.md),
que las bloquea si el resultado o los recursos no están verificados. Las otras cuatro
imágenes son de datos, sin escudos, fotografías ni imágenes generadas con IA.

Uso, desde la raíz del repositorio:
    python analisis/real-zaragoza/codigo/resultado_redes.py [--salida CARPETA] [--sustituir]

Escribe en datos/salida/resultado/:
    resultado_1_portada.png      1080 × 1350 (plantilla oficial, para Instagram)
    resultado_historia.png       1080 × 1920 (plantilla oficial, historia 9:16)
    resultado_2_cronologia.png   1080 × 1350
    resultado_3_numeros.png      1080 × 1350
    resultado_4_contexto.png     1080 × 1350
    resultado_5_siguiente.png    1080 × 1350
    resultado_web.png            1920 × 1080 (plantilla oficial: web, LinkedIn y Facebook; copia .webp)
    resultado.json               cifras y textos usados en las imágenes
    partido.json                 datos que recibe la plantilla (sirve para --texto y --registrar)
    control_<partido>.json       comprobaciones de la plantilla y motivo si queda bloqueada

Termina con código 2 si la plantilla queda bloqueada: ese partido no se publica.
"""

import json
import os
import sys
from datetime import datetime
from html import escape
from pathlib import Path
from zoneinfo import ZoneInfo

import pandas as pd

import plantilla_resultado
from cargar_datos import CARPETA_ENTRADA, CARPETA_SALIDA, CARPETA_TEXTOS, RAIZ_WEB

ZARAGOZA = "Real Zaragoza"
FUENTES = Path(__file__).resolve().parent / "recursos" / "fuentes"
SALIDA = CARPETA_SALIDA / "resultado"
DIAS = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"]
MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto",
         "septiembre", "octubre", "noviembre", "diciembre"]


def fecha_larga(fecha):
    d = pd.Timestamp(fecha)
    return f"{DIAS[d.weekday()]} {d.day} de {MESES[d.month - 1]}"


def minuto_texto(minuto, anadido):
    return f"{int(minuto)}+{int(anadido)}" if int(anadido) else f"{int(minuto)}"


def datos_partido(pid):
    partidos = pd.read_csv(CARPETA_SALIDA / "partidos_liga.csv", encoding="utf-8-sig")
    p = partidos[partidos["partido_id"] == pid].iloc[0]
    casa = p["sede"] == "Casa"
    local, visitante = (ZARAGOZA, p["rival"]) if casa else (p["rival"], ZARAGOZA)
    gl, gv = (int(p["goles_favor"]), int(p["goles_contra"])) if casa else (int(p["goles_contra"]), int(p["goles_favor"]))

    goles = pd.read_csv(CARPETA_ENTRADA / "goles.csv")
    goles = goles[goles["partido_id"] == pid].copy()
    goles["orden"] = goles["minuto"] + goles["anadido"] / 100
    goles = goles.sort_values("orden")
    eventos, a_favor, en_contra = [], 0, 0
    for g in goles.itertuples():
        if g.sentido == "Favor":
            a_favor += 1
        else:
            en_contra += 1
        marcador = f"{a_favor}-{en_contra}" if casa else f"{en_contra}-{a_favor}"
        detalle = []
        if g.penalti == "si":
            detalle.append("de penalti")
        if g.propia_puerta == "si":
            detalle.append("en propia puerta")
        if isinstance(g.asistencia, str) and g.asistencia:
            detalle.append(f"pase de {g.asistencia}")
        eventos.append({"tipo": "gol", "minuto": minuto_texto(g.minuto, g.anadido), "orden": g.orden,
                        "jugador": g.jugador, "equipo": ZARAGOZA if g.sentido == "Favor" else p["rival"],
                        "propio": g.sentido == "Favor", "marcador": marcador, "detalle": ", ".join(detalle)})

    tarjetas = pd.read_csv(CARPETA_ENTRADA / "tarjetas.csv")
    rojas = tarjetas[(tarjetas["partido_id"] == pid) & tarjetas["tarjeta"].isin(["Roja", "Segunda amarilla"])]
    for t in rojas.itertuples():
        m = int(t.minuto)
        texto = f"90+{m - 90}" if m > 90 else str(m)
        eventos.append({"tipo": "roja", "minuto": texto, "orden": 90 + (m - 90) / 100 if m > 90 else m,
                        "jugador": t.jugador, "equipo": ZARAGOZA, "propio": True,
                        "detalle": "doble amarilla" if t.tarjeta == "Segunda amarilla" else "roja directa"})

    cambios = pd.read_csv(CARPETA_ENTRADA / "cambios.csv")
    cambios = cambios[cambios["partido_id"] == pid]
    por_minuto = cambios.groupby("minuto")["entra"].apply(list)
    for minuto, nombres in por_minuto.items():
        if len(nombres) >= 2:   # solo los cambios múltiples, para no saturar la cronología
            eventos.append({"tipo": "cambios", "minuto": str(int(minuto)), "orden": float(minuto),
                            "jugador": ", ".join(nombres), "equipo": ZARAGOZA, "propio": True,
                            "detalle": f"{len(nombres)} cambios a la vez"})
    eventos.sort(key=lambda e: e["orden"])

    est = pd.read_csv(CARPETA_ENTRADA / "estadisticas.csv")
    est = est[(est["partido_id"] == pid) & (est["periodo"] == "Partido") & (est["calidad"] == "ok")]
    numeros = []
    if pd.notna(p["posesion_pct"]):
        numeros.append(("Posesión", f"{int(p['posesion_pct'])} %", f"{100 - int(p['posesion_pct'])} %",
                        float(p["posesion_pct"]), 100 - float(p["posesion_pct"])))
    if pd.notna(p["tiros_zaragoza"]):
        numeros.append(("Tiros", str(int(p["tiros_zaragoza"])), str(int(p["tiros_rival"])),
                        float(p["tiros_zaragoza"]), float(p["tiros_rival"])))
    if pd.notna(p["a_puerta_zaragoza"]):
        numeros.append(("Tiros a puerta", str(int(p["a_puerta_zaragoza"])), str(int(p["a_puerta_rival"])),
                        float(p["a_puerta_zaragoza"]), float(p["a_puerta_rival"])))
    valores = {r.metrica: (r.zaragoza, r.valor_rival) for r in est.itertuples()}
    if "pases" in valores:
        z, r = valores["pases"]
        numeros.append(("Pases", str(int(z)), str(int(r)), float(z), float(r)))
        if "pases_completados" in valores:
            cz, cr = valores["pases_completados"]
            pz, pr = round(100 * cz / z), round(100 * cr / r)
            numeros.append(("Precisión en el pase", f"{pz} %", f"{pr} %", float(pz), float(pr)))

    return {"partido": p, "casa": casa, "local": local, "visitante": visitante, "gl": gl, "gv": gv,
            "eventos": eventos, "numeros": numeros}


def siguiente_partido(despues_de):
    cal = json.loads((RAIZ_WEB / "datos" / "sofascore.json").read_text(encoding="utf-8"))
    madrid = ZoneInfo("Europe/Madrid")
    for p in sorted(cal["partidos"], key=lambda x: x["inicio"]):
        inicio = datetime.fromisoformat(p["inicio"].replace("Z", "+00:00")).astimezone(madrid)
        if inicio.date() > pd.Timestamp(despues_de).date():
            return {"local": p["local"], "visitante": p["visitante"], "competicion": p["competicion"],
                    "jornada": p["jornada"], "inicio": inicio,
                    "hora_confirmada": p.get("hora_confirmada", True),
                    "tv": ", ".join(t["canal"] + (" (en abierto)" if t.get("abierto") else "") for t in p.get("tv", []))}
    return None


CSS = """
@font-face{font-family:Archivo;font-weight:400;src:url(FUENTES/archivo-latin-400-normal.woff2)}
@font-face{font-family:Archivo;font-weight:600;src:url(FUENTES/archivo-latin-600-normal.woff2)}
@font-face{font-family:Archivo;font-weight:700;src:url(FUENTES/archivo-latin-700-normal.woff2)}
@font-face{font-family:Archivo;font-weight:800;src:url(FUENTES/archivo-latin-800-normal.woff2)}
@font-face{font-family:Big;font-weight:700;src:url(FUENTES/big-shoulders-display-latin-700-normal.woff2)}
@font-face{font-family:Big;font-weight:800;src:url(FUENTES/big-shoulders-display-latin-800-normal.woff2)}
@font-face{font-family:Big;font-weight:900;src:url(FUENTES/big-shoulders-display-latin-900-normal.woff2)}
*{box-sizing:border-box;margin:0;padding:0}
:root{--noche:#0f3d25;--franja:#14492d;--cal:#f4f7f1;--suave:#b9cdbf;--senal:#ff6a2b;--claro:#a8d5b5;--linea:rgba(244,247,241,.18)}
body{width:WIDTHpx;height:HEIGHTpx;overflow:hidden;font-family:Archivo,sans-serif;color:var(--cal);
 background:repeating-linear-gradient(90deg,var(--noche) 0 90px,var(--franja) 90px 180px)}
.lienzo{position:relative;width:100%;height:100%;padding:72px 76px}
.campo{position:absolute;inset:40px;border:3px solid var(--linea);border-radius:6px;pointer-events:none}
.campo:before{content:"";position:absolute;left:50%;top:50%;width:300px;height:300px;margin:-150px 0 0 -150px;border:3px solid var(--linea);border-radius:50%}
.campo:after{content:"";position:absolute;left:0;right:0;top:50%;border-top:3px solid var(--linea)}
.velo{position:absolute;inset:0;background:linear-gradient(180deg,rgba(9,30,18,.55),rgba(9,30,18,.88))}
.contenido{position:relative;height:100%;display:flex;flex-direction:column}
.etiqueta{font-weight:700;font-size:25px;letter-spacing:.2em;text-transform:uppercase;color:var(--claro)}
.etiqueta b{color:var(--senal)}
.pie{margin-top:auto;display:flex;justify-content:space-between;align-items:flex-end;font-size:22px;color:var(--suave);border-top:2px solid var(--linea);padding-top:22px}
.pie strong{color:var(--cal);font-size:26px;letter-spacing:.02em}
.titulo{font-family:Big;font-weight:900;text-transform:uppercase;line-height:.92;letter-spacing:.005em;text-wrap:balance}
.barra{width:120px;height:10px;background:var(--senal);border-radius:5px}
"""


def pagina(cuerpo, ancho=1080, alto=1350, extra=""):
    css = CSS.replace("FUENTES", FUENTES.as_uri()).replace("WIDTH", str(ancho)).replace("HEIGHT", str(alto))
    return f"""<!doctype html><html lang="es"><head><meta charset="utf-8"><style>{css}{extra}</style></head>
<body><div class="lienzo"><div class="campo"></div><div class="velo"></div><div class="contenido">{cuerpo}</div></div></body></html>"""


def pie(fuentes):
    marca = '<span><strong>Línea de pase</strong><br>lineadepase.com</span>'
    credito = f'<span style="text-align:right;max-width:620px">{escape(fuentes)}</span>' if fuentes.strip() else ''
    return f'<div class="pie">{marca}{credito}</div>'


def cronologia(d, t, cab):
    extra = """
.lista{margin-top:40px;position:relative;padding-left:190px;flex:1;display:flex;flex-direction:column;justify-content:center;gap:22px}
.lista:before{content:"";position:absolute;left:152px;top:10px;bottom:10px;width:4px;background:var(--linea)}
.ev{position:relative;background:rgba(244,247,241,.07);border:2px solid var(--linea);border-radius:18px;padding:18px 26px}
.ev .min{position:absolute;left:-190px;top:50%;transform:translateY(-50%);width:120px;text-align:right;font-family:Big;font-weight:900;font-size:50px}
.ev:after{content:"";position:absolute;left:-46px;top:50%;width:24px;height:24px;margin-top:-12px;border-radius:50%;background:var(--suave)}
.ev.propio{border-color:rgba(255,106,43,.75)}
.ev.propio:after{background:var(--senal)}
.ev.roja:after{background:#e23b3b;border-radius:4px}
.ev h3{font-size:34px;font-weight:800;display:flex;justify-content:space-between;gap:20px}
.ev h3 span{font-family:Big;font-weight:900;font-size:44px;color:var(--senal)}
.ev p{margin-top:6px;font-size:24px;color:var(--suave)}
"""
    filas = []
    for e in d["eventos"]:
        clase = "ev" + (" propio" if e["propio"] and e["tipo"] == "gol" else "") + (" roja" if e["tipo"] == "roja" else "")
        if e["tipo"] == "gol":
            h = f"Gol de {escape(e['jugador'])} <span>{e['marcador']}</span>"
            p = escape(e["equipo"] + (f" · {e['detalle']}" if e["detalle"] else ""))
        elif e["tipo"] == "roja":
            h = f"Expulsión de {escape(e['jugador'])}"
            p = escape(f"{e['equipo']} · {e['detalle']}")
        else:
            h = "Triple cambio" if e["detalle"].startswith("3") else escape(e["detalle"].capitalize())
            p = escape(f"Entran {e['jugador']}")
        filas.append(f'<div class="{clase}"><span class="min">{e["minuto"]}\'</span><h3>{h}</h3><p>{p}</p></div>')
    cuerpo = f"""<p class="etiqueta">{escape(cab)}</p>
<h2 class="titulo" style="font-size:96px;margin-top:22px">Cómo se movió<br>el marcador</h2>
<div class="lista">{''.join(filas)}</div>{pie(t['fuentes'])}"""
    return pagina(cuerpo, extra=extra)


def numeros(d, t, cab):
    extra = """
.cab{display:flex;justify-content:space-between;margin-top:40px;font-size:30px;font-weight:800}
.cab span:last-child{color:var(--suave)}
.fila{margin-top:28px}
.fila p{text-align:center;font-size:26px;color:var(--suave);font-weight:600;letter-spacing:.06em;text-transform:uppercase}
.par{display:grid;grid-template-columns:150px 1fr 150px;align-items:center;gap:20px;margin-top:12px}
.par b{font-family:Big;font-weight:900;font-size:62px}
.par b:last-child{text-align:right;color:var(--suave)}
.pista{display:flex;height:26px;border-radius:13px;overflow:hidden;background:rgba(244,247,241,.12)}
.pista i{display:block;background:var(--senal)}
.pista u{display:block;background:var(--suave);opacity:.55}
.nota{margin-top:30px;margin-bottom:24px;font-size:23px;color:var(--suave);line-height:1.45}
"""
    filas = []
    for nombre, tz, tr, vz, vr in d["numeros"]:
        total = (vz + vr) or 1
        filas.append(f'<div class="fila"><p>{escape(nombre)}</p><div class="par"><b>{escape(tz)}</b>'
                     f'<div class="pista"><i style="width:{100 * vz / total:.1f}%"></i><u style="width:{100 * vr / total:.1f}%"></u></div>'
                     f'<b>{escape(tr)}</b></div></div>')
    rival = d["partido"]["rival"]
    cuerpo = f"""<p class="etiqueta">{escape(cab)}</p>
<h2 class="titulo" style="font-size:96px;margin-top:22px">Los números<br>del partido</h2>
<div class="cab"><span style="color:var(--senal)">{ZARAGOZA}</span><span>{escape(rival)}</span></div>
{''.join(filas)}<p class="nota">{escape(t['nota_estadisticas'])}</p>{pie(t['fuentes'])}"""
    return pagina(cuerpo, extra=extra)


def contexto(d, t, cab):
    extra = """
.rejilla{margin-top:56px;display:grid;grid-template-columns:1fr 1fr;gap:26px;flex:1;align-content:center}
.dato{background:rgba(244,247,241,.07);border:2px solid var(--linea);border-radius:20px;padding:34px 30px;min-height:330px;display:flex;flex-direction:column}
.dato b{font-family:Big;font-weight:900;font-size:110px;line-height:.9;color:var(--senal)}
.dato p{margin-top:auto;font-size:29px;line-height:1.35;font-weight:600}
"""
    datos = "".join(f'<div class="dato"><b>{escape(x["cifra"])}</b><p>{escape(x["texto"])}</p></div>' for x in t["destacados"])
    cuerpo = f"""<p class="etiqueta">{escape(cab)}</p>
<h2 class="titulo" style="font-size:96px;margin-top:22px">Lo que deja<br>la jornada</h2>
<div class="rejilla">{datos}</div>{pie(t['fuentes'])}"""
    return pagina(cuerpo, extra=extra)


def siguiente(d, t, cab, s):
    extra = """
.caja{margin:auto 0;padding:56px 50px;border:3px solid var(--senal);border-radius:26px;background:rgba(9,30,18,.55)}
.caja .equipos{font-family:Big;font-weight:900;font-size:118px;line-height:.95;text-transform:uppercase;margin-top:26px}
.caja .equipos span{color:var(--senal)}
.caja .cuando{margin-top:40px;font-size:40px;font-weight:800}
.caja .donde{margin-top:12px;font-size:30px;color:var(--suave)}
"""
    if s is None:
        return None
    comp = s["competicion"] + (f" · Jornada {s['jornada']}" if s["jornada"] else "")
    hora = s["inicio"].strftime("%H:%M")
    lugar = "Ibercaja Estadio" if s["local"] == ZARAGOZA else ""
    donde = " · ".join(x for x in [lugar, s["tv"]] if x)
    cuerpo = f"""<p class="etiqueta">{escape(cab)}</p>
<div class="caja"><p class="etiqueta">Próximo partido · {escape(comp)}</p>
<p class="equipos">{escape(s['local'])}<br><span>–</span><br>{escape(s['visitante'])}</p>
<p class="cuando">{escape(fecha_larga(s['inicio']).capitalize())}{f" · {hora} h" if s.get("hora_confirmada", True) else ""}</p>
<p class="donde">{escape(donde) if donde else ('Hora peninsular' if s.get("hora_confirmada", True) else 'Hora por confirmar')}</p></div>{pie(t['fuentes'])}"""
    return pagina(cuerpo, extra=extra)


def partido_plantilla(d, t):
    """Datos del partido en el formato de la plantilla, con la verificación anotada en resultado_jornada.json."""
    p = d["partido"]
    comprobado = t.get("verificacion", {})
    return {"fecha": str(pd.Timestamp(p["fecha"]).date()), "competicion": str(p["competicion"]),
            "fase": comprobado.get("fase") or (f"Jornada {int(p['jornada'])}" if pd.notna(p["jornada"]) else ""),
            "local": d["local"], "visitante": d["visitante"], "goles_local": d["gl"], "goles_visitante": d["gv"],
            "estadio": t["estadio"], "estado": comprobado.get("estado", "sin comprobar"),
            "fuentes": comprobado.get("fuentes", []),
            "goles": [{"equipo": "local" if e["equipo"] == d["local"] else "visitante", "jugador": e["jugador"],
                       "minuto": e["minuto"], "penalti": "de penalti" in e.get("detalle", ""),
                       "propia": "propia puerta" in e.get("detalle", "")}
                      for e in d["eventos"] if e["tipo"] == "gol"],
            "rojas": [{"equipo": "local" if e["equipo"] == d["local"] else "visitante", "jugador": e["jugador"],
                       "minuto": e["minuto"]} for e in d["eventos"] if e["tipo"] == "roja"],
            **{k: comprobado[k] for k in ("penaltis", "prorroga", "sede_neutral", "estadio_confirmado", "eliminatoria_global")
               if k in comprobado}}


def main(argumentos=None):
    import argparse
    from playwright.sync_api import sync_playwright
    opciones = argparse.ArgumentParser(description="Imágenes del resultado del último partido")
    opciones.add_argument("--salida", default=str(SALIDA))
    opciones.add_argument("--sustituir", action="store_true", help="rehacer la portada de un partido ya anotado como publicado")
    o = opciones.parse_args(argumentos)
    salida = Path(o.salida).resolve()
    t = json.loads((CARPETA_TEXTOS / "resultado_jornada.json").read_text(encoding="utf-8"))
    d = datos_partido(t["partido_id"])
    p = d["partido"]
    # Expulsiones del rival (tarjetas.csv solo recoge las del Zaragoza), comprobadas y anotadas a mano
    for e in t.get("expulsiones_rival", []):
        m, a = (int(x) for x in (str(e["minuto"]).split("+") + ["0"])[:2])
        d["eventos"].append({"tipo": "roja", "minuto": minuto_texto(m, a), "orden": m + a / 100,
                             "jugador": e["jugador"], "equipo": p["rival"], "propio": False,
                             "detalle": e.get("detalle", "")})
    d["eventos"].sort(key=lambda e: e["orden"])
    cab = (f"{p['competicion']} · Jornada {int(p['jornada'])}" if pd.notna(p["jornada"])
           else str(p["competicion"])) + f" · {pd.Timestamp(p['fecha']).day} {MESES[pd.Timestamp(p['fecha']).month - 1][:3]}"
    s = siguiente_partido(p["fecha"])
    piezas = [("resultado_2_cronologia", cronologia(d, t, cab)), ("resultado_3_numeros", numeros(d, t, cab)),
              ("resultado_4_contexto", contexto(d, t, cab)), ("resultado_5_siguiente", siguiente(d, t, cab, s))]
    salida.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        navegador = pw.chromium.launch(executable_path=os.environ.get("CHROME_PATH") or None)
        for nombre, html in piezas:
            if html is None:
                continue
            ruta_html = salida / f"{nombre}.html"
            ruta_html.write_text(html, encoding="utf-8")
            pagina_nav = navegador.new_page(viewport={"width": 1080, "height": 1350})
            pagina_nav.goto(ruta_html.as_uri())
            pagina_nav.evaluate("document.fonts.ready")
            pagina_nav.wait_for_timeout(300)
            pagina_nav.screenshot(path=str(salida / f"{nombre}.png"))
            pagina_nav.close()
            ruta_html.unlink()
        publicaciones = plantilla_resultado.REGISTRO if salida == SALIDA.resolve() else salida / "publicaciones.json"
        partido = partido_plantilla(d, t)
        (salida / "partido.json").write_text(json.dumps(partido, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        portada = plantilla_resultado.generar(partido, salida, sustituir=o.sustituir,
                                              publicaciones=publicaciones, navegador=navegador)
        navegador.close()
    resumen = {"partido_id": t["partido_id"], "local": d["local"], "visitante": d["visitante"],
               "marcador": f"{d['gl']}-{d['gv']}", "fecha": str(p["fecha"]),
               "eventos": [{k: v for k, v in e.items() if k != "orden"} for e in d["eventos"]],
               "numeros": [{"metrica": n[0], "zaragoza": n[1], "rival": n[2]} for n in d["numeros"]],
               "siguiente": None if s is None else {**{k: v for k, v in s.items() if k != "inicio"},
                                                    "inicio": s["inicio"].isoformat()},
               "portada": {k: portada[k] for k in ("partido", "publicable", "motivos", "version_plantilla")},
               "textos": t}
    (salida / "resultado.json").write_text(json.dumps(resumen, ensure_ascii=False, indent=1), encoding="utf-8")
    print("Imágenes del resultado en", salida)
    if not portada["publicable"]:
        print("BLOQUEADO: sin portada ni imagen web de la plantilla; no publiques este resultado.",
              *portada["motivos"], sep="\n  ")
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
