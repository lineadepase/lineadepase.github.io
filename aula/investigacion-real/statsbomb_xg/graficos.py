"""Dibuja gráficos agregados del informe local de evaluación."""

from __future__ import annotations

import json
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt


NOMBRES = {"base": "Distancia y ángulo", "eventos": "Eventos ampliados",
           "360": "Eventos y 360", "boosting": "Gradient boosting"}
LOGO = Path(__file__).resolve().parents[2] / "logo-statsbomb.png"


def acreditar(figura, nota: str) -> None:
    """Incluye la fuente y el logotipo oficial en cada imagen exportada."""
    figura.supxlabel(nota, x=0.03, ha="left", fontsize=9)
    eje_logo = figura.add_axes([0.82, 0.008, 0.15, 0.055])
    eje_logo.imshow(plt.imread(LOGO))
    eje_logo.axis("off")


def generar(informe: dict, carpeta: Path) -> None:
    """Genera curvas y comparaciones sin incluir registros de remates."""
    carpeta.mkdir(parents=True, exist_ok=True)
    evaluacion = informe["evaluacion"]
    fig, eje = plt.subplots(figsize=(7, 5), layout="constrained")
    eje.plot([0, 1], [0, 1], color="#777777", linestyle="--", label="Calibración ideal")
    for nombre, intervalos in evaluacion["calibracion_examen"].items():
        eje.plot([i["probabilidad_media"] for i in intervalos], [i["frecuencia_gol"] for i in intervalos],
                 marker="o", label=NOMBRES[nombre])
    eje.set(xlabel="Probabilidad media estimada", ylabel="Frecuencia observada de gol",
            title="Calibración en UEFA Euro 2024", xlim=(0, 1), ylim=(0, 1))
    eje.legend(fontsize=8)
    acreditar(fig, "Datos: StatsBomb · Intervalos con al menos 20 remates")
    fig.savefig(carpeta / "calibracion.png", dpi=160)
    plt.close(fig)

    fig, eje = plt.subplots(figsize=(7, 4), layout="constrained")
    nombres = list(NOMBRES)
    eje.barh([NOMBRES[n] for n in nombres], [evaluacion["metricas_examen"][n]["brier"] for n in nombres], color="#246b57")
    eje.set(xlabel="Brier score, menor es mejor", title="Error de probabilidad en UEFA Euro 2024")
    acreditar(fig, "Datos: StatsBomb · Misma muestra de remates con 360")
    fig.savefig(carpeta / "brier.png", dpi=160)
    plt.close(fig)


if __name__ == "__main__":
    carpeta_local = Path(__file__).parent / "resultados-locales"
    generar(json.loads((carpeta_local / "resumen-xg.json").read_text(encoding="utf-8")), carpeta_local)
