"""Resume la calibración y los resultados observados del laboratorio de pases."""
from __future__ import annotations

import argparse
import json
import zipfile
from collections import defaultdict
from pathlib import Path

import ijson
import numpy as np
from sklearn.metrics import brier_score_loss

import analizar_decisiones as decision
import analizar_pases as base
import analizar_amenaza as amenaza
import analizar_perfiles as perfiles

RAIZ = Path(__file__).resolve().parent
LIMITES = [0, 15, 30, 50, 75, 142]
ETIQUETAS = ["0–15", "15–30", "30–50", "50–75", "75–142"]


def cargar_modelo() -> dict:
    texto = (RAIZ.parent / "decisiones-datos.js").read_text(encoding="utf-8-sig")
    return json.loads(texto.split(" = ", 1)[1].rstrip(";\n"))


def probabilidades(x: np.ndarray, modelo: dict) -> np.ndarray:
    z = x @ np.asarray(modelo["coeficientes"]) + modelo["intercepto"]
    return 1 / (1 + np.exp(-z))


def intervalo(y: np.ndarray, p: np.ndarray, partidos: np.ndarray) -> list[float]:
    """Remuestrea partidos completos para estimar la diferencia observada menos prevista."""
    _, indices = np.unique(partidos, return_inverse=True)
    sumas = np.bincount(indices, weights=y - p)
    cantidades = np.bincount(indices)
    if len(sumas) < 2:
        return []
    rng = np.random.default_rng(20261218)
    muestras = rng.integers(0, len(sumas), size=(2000, len(sumas)))
    valores = sumas[muestras].sum(axis=1) / cantidades[muestras].sum(axis=1)
    return [round(float(v), 4) for v in np.quantile(valores, [.025, .975])]


def resumen(y: np.ndarray, p: np.ndarray, partidos: np.ndarray) -> dict:
    if not len(y):
        return {"pases": 0}
    return {"pases": len(y), "partidos": len(np.unique(partidos)),
            "observado": round(float(y.mean()), 4), "previsto": round(float(p.mean()), 4),
            "brier": round(float(brier_score_loss(y, p)), 5),
            "diferencia_95": intervalo(y, p, partidos)}


def evaluar(x: np.ndarray, y: np.ndarray, grupos: np.ndarray, modelo: dict) -> dict:
    p = probabilidades(x, modelo)
    distancia = np.minimum(np.searchsorted(LIMITES[1:], x[:, 5], side="right"), len(ETIQUETAS) - 1)
    tramos = []
    for i, etiqueta in enumerate(ETIQUETAS):
        m = distancia == i
        tramos.append({"tramo": etiqueta, **resumen(y[m], p[m], grupos[m])})
    bandas = []
    for i in range(10):
        m = np.minimum((p * 10).astype(int), 9) == i
        bandas.append({"tramo": f"{i * 10}–{(i + 1) * 10} %", **resumen(y[m], p[m], grupos[m])})
    # Las parejas de zonas permiten contrastar escenarios sin publicar eventos.
    origen = np.minimum((x[:, 0] / 25).astype(int), 3) * 3 + np.minimum((x[:, 1] * 3 / 100).astype(int), 2)
    destino = np.minimum(((x[:, 0] + x[:, 2]) / 25).astype(int), 3) * 3 + np.minimum(((x[:, 1] + x[:, 3]) * 3 / 100).astype(int), 2)
    parejas = []
    for a in range(12):
        fila = []
        for b in range(12):
            m = (origen == a) & (destino == b)
            n = int(m.sum())
            fila.append({"pases": n, "partidos": int(len(np.unique(grupos[m]))),
                         "observado": round(float(y[m].mean()), 4),
                         "previsto": round(float(p[m].mean()), 4)} if n >= 50 else None)
        parejas.append(fila)
    return {"total": resumen(y, p, grupos), "distancias": tramos, "probabilidades": bandas,
            "parejas": parejas}


def equipos(carpeta: Path, pais: str, corte: str, modelo: dict) -> list[dict]:
    """Compara aciertos observados y previstos por equipo en partidos reservados."""
    comp, temporada, _ = amenaza.LIGAS[pais]
    nombres = {int(t["wyId"]): perfiles.nombre_publico(t["name"])
               for t in json.loads((carpeta / "teams.json").read_text(encoding="utf-8"))}
    with zipfile.ZipFile(carpeta / "matches.zip") as archivo:
        partidos = json.load(archivo.open(f"matches_{pais}.json"))
    ids = {int(p["wyId"]) for p in partidos if p.get("status") == "Played"
           and p.get("competitionId") == comp and p.get("seasonId") == temporada
           and p.get("duration") == "Regular"
           and (pais != "Spain" or p["dateutc"][:10] >= corte)}
    acumulado = defaultdict(lambda: defaultdict(lambda: [0, 0, 0.0]))
    with zipfile.ZipFile(carpeta / "events.zip") as archivo, archivo.open(f"events_{pais}.json") as fuente:
        for evento in ijson.items(fuente, "item", use_float=True):
            partido = int(evento.get("matchId", -1))
            if partido not in ids or evento.get("eventName") != "Pass":
                continue
            etiqueta = base.etiqueta_pase(evento.get("tags", []))
            if etiqueta is None:
                continue
            try:
                a, b = evento["positions"][:2]
                x, y, u, v = (float(p[k]) for p in (a, b) for k in ("x", "y"))
                if not all(0 <= z <= 100 for z in (x, y, u, v)):
                    continue
                equipo = int(evento["teamId"])
            except (KeyError, ValueError, TypeError):
                continue
            entrada = decision.variables(x, y, u, v)
            z = modelo["intercepto"] + sum(a * b for a, b in zip(entrada, modelo["coeficientes"]))
            prob = 1 / (1 + np.exp(-z))
            fila = acumulado[equipo][partido]
            fila[0] += 1
            fila[1] += etiqueta
            fila[2] += prob
    resultado = []
    for equipo, registros in acumulado.items():
        valores = np.asarray(list(registros.values()))
        n, aciertos, previsto = valores.sum(axis=0)
        if n < 1000 or len(valores) < 10:
            continue
        rng = np.random.default_rng(20261218)
        muestra = valores[rng.integers(0, len(valores), size=(2000, len(valores)))]
        diferencias = (muestra[:, :, 1] - muestra[:, :, 2]).sum(axis=1) / muestra[:, :, 0].sum(axis=1)
        resultado.append({"equipo": nombres.get(equipo, str(equipo)), "pases": int(n),
                          "partidos": len(valores), "observado": round(float(aciertos / n), 4),
                          "previsto": round(float(previsto / n), 4),
                          "diferencia": round(float((aciertos - previsto) / n), 4),
                          "intervalo_95": [round(float(z), 4) for z in np.quantile(diferencias, [.025, .975])]})
    return sorted(resultado, key=lambda r: r["equipo"])


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--datos", type=Path, default=RAIZ / "datos")
    parser.add_argument("--salida", type=Path, default=RAIZ.parent / "validacion-decisiones-datos.js")
    args = parser.parse_args()
    for spec in [*base.ARCHIVOS.values(), perfiles.EQUIPOS]:
        base.comprobar_licencia(spec["doi"])
        if base.sha256(args.datos / spec["nombre"]) != spec["sha256"]:
            raise RuntimeError("La huella de los datos no coincide.")
    base.comprobar_diccionario_tags(args.datos / "tags2name.csv")
    modelo = cargar_modelo()
    salida = {}
    for pais, clave in [("Spain", "laliga"), ("Italy", "serie_a")]:
        x, y, grupos, fechas = decision.cargar(args.datos, pais)
        if pais == "Spain":
            m = fechas >= modelo["corte"]
            x, y, grupos = x[m], y[m], grupos[m]
        salida[clave] = evaluar(x, y, grupos, modelo)
        salida[clave]["equipos"] = equipos(args.datos, pais, modelo["corte"], modelo)
    args.salida.write_text("// Resultados agregados de pases observados.\nwindow.VALIDACION_DECISIONES = "
                          + json.dumps(salida, ensure_ascii=False, indent=2, allow_nan=False) + ";\n",
                          encoding="utf-8")


if __name__ == "__main__":
    main()
