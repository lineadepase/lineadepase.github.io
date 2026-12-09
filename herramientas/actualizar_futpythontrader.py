"""Descarga, integra y regenera el seguimiento de Primera Federación."""
import argparse
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
STEPS = (
    "herramientas/futpythontrader.py",
    "herramientas/integrar_metricas_futpythontrader.py",
    "analisis/real-zaragoza/codigo/grupo2.py",
    "herramientas/actualizar_exploracion.py",
    "herramientas/actualizar_seo.py",
)


def run_update(skip_download=False, runner=subprocess.run):
    steps = STEPS[1:] if skip_download else STEPS
    for relative in steps:
        runner([sys.executable, str(ROOT / relative)], cwd=ROOT, check=True)


def main(argv=None):
    parser = argparse.ArgumentParser(description="Actualiza el análisis del Grupo 2 desde FutPythonTrader.")
    parser.add_argument("--skip-download", action="store_true", help="Usa el CSV local que ya está descargado y validado.")
    args = parser.parse_args(argv)
    try:
        run_update(skip_download=args.skip_download)
    except (OSError, subprocess.CalledProcessError) as exc:
        print(f"La actualización se detuvo: {exc}", file=sys.stderr)
        return 1
    print("Datos, comparador, análisis del grupo y SEO actualizados. Revisa los cambios antes de publicarlos.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
