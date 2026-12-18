"""Evalúa si conocer al rival mejora la previsión del avance por partido."""
from __future__ import annotations

import argparse
import json
from pathlib import Path

import numpy as np
from sklearn.compose import ColumnTransformer
from sklearn.linear_model import Ridge
from sklearn.preprocessing import OneHotEncoder
from sklearn.pipeline import make_pipeline

import estudiar_contexto_colectivo as contexto

RAIZ = Path(__file__).resolve().parent
SEMILLA = 20261219


def observaciones(partidos: list) -> list:
    """Obtiene una fila por equipo y encuentro, con al menos 30 pases."""
    salida = []
    for partido, fecha, filas in partidos:
        equipos = {}
        for _, _, equipo, local, _, tipo, acierto, coord in filas:
            if tipo != "Pass" or acierto is None or not coord:
                continue
            if equipo not in equipos:
                equipos[equipo] = [local, []]
            equipos[equipo][1].append(coord[2] - coord[0])
        if len(equipos) != 2:
            continue
        for equipo, (local, pases) in equipos.items():
            rival = next(e for e in equipos if e != equipo)
            if len(pases) >= 30:
                salida.append((partido, fecha, str(equipo), str(rival), str(int(local)), float(np.mean(pases))))
    return salida


def ajustar(entrenamiento: list, prueba: list, rival: bool) -> np.ndarray:
    """La codificación y los coeficientes se aprenden solo en fechas anteriores."""
    columnas = [0, 1, 2] if rival else [0, 2]
    modelo = make_pipeline(OneHotEncoder(handle_unknown="ignore"), Ridge(alpha=10, solver="lsqr"))
    modelo.fit([[f[i + 2] for i in columnas] for f in entrenamiento], [f[5] for f in entrenamiento])
    return modelo.predict([[f[i + 2] for i in columnas] for f in prueba])


def evaluar(filas: list) -> dict:
    """Separa fechas completas y remuestrea partidos para comparar errores."""
    fechas = sorted({f[1][:10] for f in filas})
    if len(fechas) < 10:
        raise ValueError("Se necesitan al menos diez fechas distintas.")
    corte = fechas[int(len(fechas) * .7)]
    ajuste = [f for f in filas if f[1][:10] < corte]
    prueba = [f for f in filas if f[1][:10] >= corte]
    y = np.asarray([f[5] for f in prueba])
    sin = ajustar(ajuste, prueba, False)
    con = ajustar(ajuste, prueba, True)
    ids = np.asarray([f[0] for f in prueba])
    _, indice = np.unique(ids, return_inverse=True)
    diferencias = np.bincount(indice, weights=(con-y)**2 - (sin-y)**2) / np.bincount(indice)
    rng = np.random.default_rng(SEMILLA)
    medias = [rng.choice(diferencias, len(diferencias), replace=True).mean() for _ in range(3000)]
    return {"corte": corte, "partidos_ajuste": len({f[0] for f in ajuste}),
            "partidos_prueba": len(diferencias), "filas_prueba": len(prueba),
            "rmse_sin_rival": round(float(np.sqrt(np.mean((sin-y)**2))), 4),
            "rmse_con_rival": round(float(np.sqrt(np.mean((con-y)**2))), 4),
            "diferencia_error_cuadratico": round(float(diferencias.mean()), 5),
            "intervalo_95": [round(float(x), 5) for x in np.quantile(medias, [.025, .975])]}


def amenaza_retorno(partidos: list, valores: list, nx: int = 8, ny: int = 6) -> dict:
    """Describe el valor espacial del primer evento al recuperar el control."""
    cantidades = []
    retornos = 0
    for _, _, filas in partidos:
        for i, (periodo, t, equipo, _, _, tipo, acierto, _) in enumerate(filas):
            if tipo != "Pass" or acierto != 0:
                continue
            rival = False
            for j in range(i + 1, len(filas)):
                per, tt, eq, _, _, accion, _, coord = filas[j]
                if per != periodo or tt-t > 20 or accion in ("Interruption", "Foul", "Offside", "Free Kick"):
                    break
                if accion not in ("Pass", "Shot"):
                    continue
                if eq != equipo:
                    rival = True
                elif rival:
                    retornos += 1
                    if coord:
                        x, y = coord[:2]
                        zona = min(nx-1, int(x*nx/100))*ny + min(ny-1, int(y*ny/100))
                        cantidades.append(valores[zona])
                    break
    return {"retornos": retornos, "con_zona": len(cantidades),
            "valor_medio": round(float(np.mean(cantidades)), 6) if cantidades else None}


def analizar(carpeta: Path) -> dict:
    for spec in contexto.base.ARCHIVOS.values():
        contexto.base.comprobar_licencia(spec["doi"])
        if contexto.base.sha256(carpeta / spec["nombre"]) != spec["sha256"]:
            raise ValueError("Huella de fuente incorrecta.")
    contexto.base.comprobar_diccionario_tags(carpeta / "tags2name.csv")
    texto = (RAIZ.parent / "amenaza-datos.js").read_text(encoding="utf-8")
    amenaza = json.loads(texto.split("window.AMENAZA_DATOS = ", 1)[1].strip().rstrip(";"))
    valores = amenaza["valores"]
    if len(valores) != 48:
        raise ValueError("La cuadrícula de amenaza ha cambiado.")
    resultado = {}
    for liga in contexto.comp.LIGAS:
        partidos = contexto.cargar(carpeta, liga)
        resultado[liga] = evaluar(observaciones(partidos))
        resultado[liga]["amenaza_retorno"] = amenaza_retorno(partidos, valores)
        print(liga, resultado[liga], flush=True)
    return {"ligas": resultado}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--datos", type=Path, default=RAIZ / "datos")
    args = parser.parse_args()
    (RAIZ.parent / "ajuste-rival-datos.js").write_text("window.AJUSTE_RIVAL = "
        + json.dumps(analizar(args.datos), ensure_ascii=False, indent=2, allow_nan=False) + ";\n", encoding="utf-8")
