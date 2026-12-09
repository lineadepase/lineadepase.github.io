"""
Variante experimental (sin publicar): ¿mejora la simulación si el modelo
aprende también del xG?

Uso, desde la raíz del repositorio:
    python analisis/grupo2-simulacion/codigo/comparar_xg.py

Idea:
    El modelo publicado ajusta ataque y defensa con los goles. Aquí cada
    partido se ajusta a una mezcla
        objetivo = w · goles + (1 − w) · xG
    con el xG de FlashScore (grupo2_partidos.csv). Con w = 1 es exactamente el
    modelo publicado. El peso w y la penalización se eligen a la vez con la
    misma validación cruzada por jornadas, y la puntuación es siempre la
    verosimilitud de los GOLES REALES de la jornada que se deja fuera: el xG
    solo cuenta si ayuda a predecir resultados.

    Los partidos sin xG (la jornada 14, por ahora) se ajustan solo con goles.
    La simulación sigue jugando el resto de la temporada con goles de Poisson
    y el mismo reglamento de desempate.

Escribe documentacion/comparacion_xg.json y datos/salida/comparacion_xg.csv.
No toca la página ni las cifras publicadas.
"""
import json
from pathlib import Path

import numpy as np
import pandas as pd

from datos import ENTRADA, comprobar_contra_clasificacion, leer_resultados, matriz_goles, partidos_pendientes
from modelo import ajustar, log_verosimilitud
from simulacion import resumir, simular

RAIZ = Path(__file__).resolve().parents[1]
PESOS = (0.0, 0.25, 0.5, 0.75, 1.0)
PENALIZACIONES = (0.5, 1, 2, 4, 8, 16, 32, 64)
SIMULACIONES = 10_000
EQUIPO = "Real Zaragoza"


def con_xg(partidos):
    """Añade el xG de local y visitante (NaN si el partido no lo tiene)."""
    p = pd.read_csv(ENTRADA / "grupo2_partidos.csv", encoding="utf-8-sig")
    casa = p[p.sede == "Casa"][["jornada", "equipo", "rival", "xg", "xg_rival"]]
    casa = casa.rename(columns={"equipo": "local", "rival": "visitante", "xg": "xg_local", "xg_rival": "xg_visitante"})
    out = partidos.merge(casa, on=["jornada", "local", "visitante"], how="left")
    assert len(out) == len(partidos)
    return out


def objetivo(partidos, w):
    """w · goles + (1 − w) · xG; donde no hay xG, goles."""
    goles = partidos[["goles_local", "goles_visitante"]].to_numpy(float)
    xg = partidos[["xg_local", "xg_visitante"]].to_numpy(float)
    mezcla = w * goles + (1 - w) * xg
    return np.where(np.isnan(xg), goles, mezcla)


def validacion(partidos, equipos):
    """Log-verosimilitud media de los goles de la jornada excluida, para cada (w, penalización)."""
    jornadas = sorted(partidos.jornada.unique())
    puntuaciones = {}
    for w in PESOS:
        for pen in PENALIZACIONES:
            valores = []
            for j in jornadas:
                ent, prueba = partidos[partidos.jornada != j], partidos[partidos.jornada == j]
                modelo = ajustar(ent, equipos, pen, objetivo(ent, w))
                valores.append(log_verosimilitud(modelo, prueba))
            puntuaciones[(w, pen)] = float(np.mean(valores))
    return puntuaciones


def main():
    partidos = con_xg(leer_resultados())
    jornada = comprobar_contra_clasificacion(partidos)
    equipos, pendientes = partidos_pendientes(partidos)
    print(f"Tras la J{jornada}: {len(partidos)} partidos, {int(partidos.xg_local.notna().sum())} con xG.", flush=True)

    puntuaciones = validacion(partidos, equipos)
    mejor = max(puntuaciones, key=puntuaciones.get)
    publicado = max((k for k in puntuaciones if k[0] == 1.0), key=puntuaciones.get)
    solo_xg = max((k for k in puntuaciones if k[0] == 0.0), key=puntuaciones.get)

    resultados = {}
    for nombre, (w, pen) in (("publicado", publicado), ("mejor", mejor), ("solo_xg", solo_xg)):
        modelo = ajustar(partidos, equipos, pen, objetivo(partidos, w))
        puestos, puntos = simular(modelo, matriz_goles(partidos, equipos), pendientes, n=SIMULACIONES)
        tabla, _ = resumir(puestos, puntos, equipos)
        resultados[nombre] = {"w": w, "penalizacion": pen, "log_verosimilitud": puntuaciones[(w, pen)],
                              "tabla": tabla.set_index("equipo")}

    comparacion = pd.DataFrame({
        "ascenso_publicado": resultados["publicado"]["tabla"].ascenso_directo,
        "ascenso_xg": resultados["mejor"]["tabla"].ascenso_directo,
        "top5_publicado": resultados["publicado"]["tabla"].ascenso_o_playoff,
        "top5_xg": resultados["mejor"]["tabla"].ascenso_o_playoff,
        "descenso_publicado": resultados["publicado"]["tabla"].descenso,
        "descenso_xg": resultados["mejor"]["tabla"].descenso,
        "puntos_publicado": resultados["publicado"]["tabla"].puntos_medios,
        "puntos_xg": resultados["mejor"]["tabla"].puntos_medios,
    }).sort_values("puntos_xg", ascending=False)
    salida = RAIZ / "datos" / "salida"
    comparacion.round(4).rename_axis("equipo").to_csv(salida / "comparacion_xg.csv")

    informe = {
        "tras_jornada": jornada,
        "partidos": len(partidos),
        "partidos_con_xg": int(partidos.xg_local.notna().sum()),
        "fuente_xg": "FlashScore (grupo2_partidos.csv)",
        "simulaciones": SIMULACIONES,
        "validacion_cruzada": {f"w={w}|pen={p}": v for (w, p), v in puntuaciones.items()},
        "modelos": {k: {"w": v["w"], "penalizacion": v["penalizacion"], "log_verosimilitud": v["log_verosimilitud"]}
                    for k, v in resultados.items()},
        "mejora_mejor_sobre_publicado": resultados["mejor"]["log_verosimilitud"] - resultados["publicado"]["log_verosimilitud"],
        "zaragoza": {k: {c: float(v["tabla"].loc[EQUIPO, c]) for c in ("ascenso_directo", "ascenso_o_playoff", "descenso", "puntos_medios")}
                     for k, v in resultados.items()},
    }
    (RAIZ / "documentacion" / "comparacion_xg.json").write_text(json.dumps(informe, ensure_ascii=False, indent=2), encoding="utf-8")

    print(json.dumps({k: informe[k] for k in ("modelos", "mejora_mejor_sobre_publicado", "zaragoza")}, ensure_ascii=False, indent=2))
    pd.set_option("display.width", 200)
    print((comparacion * [100, 100, 100, 100, 100, 100, 1, 1]).round(1).to_string())


if __name__ == "__main__":
    main()
