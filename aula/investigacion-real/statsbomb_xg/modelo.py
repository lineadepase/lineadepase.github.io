"""Entrena y compara modelos de gol con particiones agrupadas por partido."""

from __future__ import annotations

import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import brier_score_loss, log_loss, roc_auc_score
from sklearn.model_selection import GroupKFold
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler


SEMILLA = 42
BASE = ["distancia_porteria", "angulo_porteria"]
EVENTOS_NUM = BASE + ["penalti"]
EVENTOS_CAT = ["shot_type", "shot_body_part", "shot_technique", "play_pattern",
               "under_pressure", "shot_first_time", "shot_one_on_one", "shot_open_goal"]
ESPACIO_NUM = EVENTOS_NUM + ["360_numero_rivales_visibles", "360_rivales_en_corredor_a_porteria",
    "360_distancia_al_rival_mas_cercano", "360_portero_visible", "360_portero_distancia_a_porteria",
    "360_portero_distancia_al_remate", "360_portero_desplazamiento_lateral"]


def preparar(tabla: pd.DataFrame) -> pd.DataFrame:
    """Da un tipo estable a cada categoría sin usar el resultado del remate."""
    salida = tabla.copy()
    for columna in EVENTOS_CAT:
        salida[columna] = salida[columna].astype("string").fillna("sin registro").astype(str)
    return salida


def crear_modelo(nombre: str) -> Pipeline:
    """Construye un modelo con transformaciones aprendidas solo al entrenar."""
    numericas, categoricas = {
        "base": (BASE, []),
        "eventos": (EVENTOS_NUM, EVENTOS_CAT),
        "360": (ESPACIO_NUM, EVENTOS_CAT),
        "boosting": (ESPACIO_NUM, EVENTOS_CAT),
    }[nombre]
    transformaciones = [("numericas", Pipeline([
        ("faltantes", SimpleImputer(strategy="median", add_indicator=True, keep_empty_features=True)),
        ("escala", StandardScaler()),
    ]), numericas)]
    if categoricas:
        transformaciones.append(("categorias", OneHotEncoder(handle_unknown="ignore", sparse_output=False), categoricas))
    estimador = (HistGradientBoostingClassifier(max_iter=150, max_leaf_nodes=15, l2_regularization=1.0,
                 early_stopping=False, random_state=SEMILLA) if nombre == "boosting"
                 else LogisticRegression(max_iter=2000, random_state=SEMILLA))
    return Pipeline([("variables", ColumnTransformer(transformaciones)), ("modelo", estimador)])


def metricas(y: np.ndarray, p: np.ndarray) -> dict:
    """Calcula medidas de probabilidad y devuelve AUC vacía si falta una clase."""
    return {"brier": float(brier_score_loss(y, p)), "log_loss": float(log_loss(y, p, labels=[0, 1])),
            "auc": float(roc_auc_score(y, p)) if len(np.unique(y)) == 2 else None}


def validar_ajuste(tabla: pd.DataFrame) -> dict:
    """Compara modelos mediante cinco particiones de partidos del entrenamiento."""
    y = tabla["gol"].to_numpy(dtype=int)
    grupos = tabla["match_id"].to_numpy()
    particiones = list(GroupKFold(n_splits=5).split(tabla, y, grupos))
    resultados = {}
    for nombre in ("base", "eventos", "360", "boosting"):
        predicciones = np.empty(len(y))
        for entrenamiento, validacion in particiones:
            modelo = crear_modelo(nombre)
            modelo.fit(tabla.iloc[entrenamiento], y[entrenamiento])
            predicciones[validacion] = modelo.predict_proba(tabla.iloc[validacion])[:, 1]
        resultados[nombre] = metricas(y, predicciones)
    return resultados


def intervalos_calibracion(y: np.ndarray, p: np.ndarray) -> list[dict]:
    """Agrupa probabilidades en intervalos fijos para mostrar la calibración."""
    grupos = np.minimum((p * 10).astype(int), 9)
    return [{"desde": i / 10, "hasta": (i + 1) / 10, "remates": int((grupos == i).sum()),
             "probabilidad_media": float(p[grupos == i].mean()), "frecuencia_gol": float(y[grupos == i].mean())}
            for i in range(10) if (grupos == i).sum() >= 20]


def diferencia_brier_por_partido(tabla: pd.DataFrame, referencia: np.ndarray, candidato: np.ndarray) -> dict:
    """Estima la incertidumbre de la diferencia mediante remuestreo de partidos."""
    y = tabla["gol"].to_numpy(dtype=int)
    diferencias = pd.DataFrame({"partido": tabla["match_id"].to_numpy(),
        "diferencia": (y - candidato) ** 2 - (y - referencia) ** 2})
    grupos = diferencias.groupby("partido")["diferencia"].agg(["sum", "count"]).to_numpy()
    generador = np.random.default_rng(SEMILLA)
    valores = []
    for _ in range(2000):
        muestra = grupos[generador.integers(0, len(grupos), len(grupos))].sum(axis=0)
        valores.append(muestra[0] / muestra[1])
    return {"diferencia": float(diferencias["diferencia"].mean()),
            "intervalo_95": [float(v) for v in np.quantile(valores, [0.025, 0.975])],
            "sentido": "candidato menos referencia; negativo favorece al candidato"}
