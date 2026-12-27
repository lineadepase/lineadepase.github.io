"""
Qué pasa cuando el Real Zaragoza no acaba primero y cuánto pesa cada partido.

Usa el mismo modelo y el mismo reglamento que la simulación principal, con más
temporadas: al separarlas por resultado de un partido, cada grupo se queda con
una parte y hacen falta más para que el porcentaje sea estable.

La diferencia entre ganar y perder un partido no es solo el efecto de los tres
puntos. En cada simulación se sortean las fuerzas de los equipos, así que las
temporadas en las que el Zaragoza gana suelen ser también aquellas en las que
el modelo lo supone más fuerte.
"""
import numpy as np
import pandas as pd

from simulacion import simular

EQUIPO = "Real Zaragoza"
SEMILLAS = (2027, 1, 2, 3)          # la primera es la de la simulación principal


def calcular_escenarios(modelo, goles_jugados, pendientes, n=10_000, semillas=SEMILLAS, equipo=EQUIPO):
    """Devuelve (resumen, primeros, partidos) a partir de n temporadas por semilla."""
    equipos = modelo["equipos"]
    indice = {e: i for i, e in enumerate(equipos)}
    z = indice[equipo]
    propios = pendientes[(pendientes.local == equipo) | (pendientes.visitante == equipo)]
    li = np.array([indice[e] for e in propios.local], dtype=int)
    vi = np.array([indice[e] for e in propios.visitante], dtype=int)
    signo = np.where(li == z, 1, -1)
    diferencias = []

    def guardar(goles):
        diferencias.append(signo * (goles[li, vi, 0] - goles[li, vi, 1]))

    rondas = [simular(modelo, goles_jugados, pendientes, n=n, semilla=s, al_jugar=guardar) for s in semillas]
    puestos = np.concatenate([r[0] for r in rondas])
    puntos = np.concatenate([r[1] for r in rondas])
    diferencias = np.array(diferencias)
    primero = puestos[:, z] == 1
    resto = ~primero

    def media(valores):
        return float(valores.mean()) if len(valores) else None

    def mediana(valores):
        return float(np.median(valores)) if len(valores) else None

    resumen = {
        "simulaciones": len(primero),
        "primero": media(primero),
        "temporadas_sin_ser_primero": int(resto.sum()),
        "playoff_si_no_es_primero": media(puestos[resto, z] <= 5),
        "mediana_puntos_si_es_primero": mediana(puntos[primero, z]),
        "mediana_puntos_si_no_es_primero": mediana(puntos[resto, z]),
    }
    primeros = pd.DataFrame({"equipo": equipos, "gana_el_grupo": (puestos[resto] == 1).sum(0) / max(resto.sum(), 1)})
    primeros = primeros[primeros.gana_el_grupo > 0].sort_values("gana_el_grupo", ascending=False).reset_index(drop=True)

    filas = []
    for k, partido in enumerate(propios.itertuples()):
        d = diferencias[:, k]
        filas.append({"local": partido.local, "visitante": partido.visitante,
                      "primero_si_gana": media(primero[d > 0]), "primero_si_empata": media(primero[d == 0]),
                      "primero_si_pierde": media(primero[d < 0])})
    partidos = pd.DataFrame(filas, columns=["local", "visitante", "primero_si_gana", "primero_si_empata",
                                            "primero_si_pierde"]).astype({c: float for c in (
                                                "primero_si_gana", "primero_si_empata", "primero_si_pierde")})
    partidos["diferencia"] = partidos.primero_si_gana - partidos.primero_si_pierde
    return resumen, primeros, partidos.sort_values("diferencia", ascending=False).reset_index(drop=True)
