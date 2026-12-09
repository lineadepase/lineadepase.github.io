"""Genera las imágenes de prueba de todos los escenarios (marcadas «PRUEBA · NO PUBLICAR»).

    python analisis/real-zaragoza/pruebas/generar_escenarios.py CARPETA_FUERA_DEL_REPOSITORIO
"""
import json
import os
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parent / "codigo"))
import plantilla_resultado as pr  # noqa: E402

PROPIOS_DE_RECURSOS = ("escudo-", "colores-", "equipo-", "monumento", "estadio")


def main():
    if len(sys.argv) != 2:
        sys.exit("Indica la carpeta de salida (fuera del repositorio: todo lo que se sube se publica en la web).")
    salida = Path(sys.argv[1]).resolve()
    if AQUI.parents[2] in [salida, *salida.parents]:
        sys.exit("La carpeta de pruebas no puede estar dentro del repositorio.")
    from playwright.sync_api import sync_playwright
    escenarios = json.loads((AQUI / "escenarios.json").read_text(encoding="utf-8"))
    mal = 0
    with sync_playwright() as pw:
        navegador = pw.chromium.launch(executable_path=os.environ.get("CHROME_PATH") or None)
        for nombre, partido in escenarios.items():
            if nombre.startswith("_"):
                continue
            r = pr.generar(partido, salida / nombre, prueba=True, navegador=navegador)
            diseno = [c for c in r["comprobaciones"] if c["id"].startswith(("web-", "vertical-", "encaje-", "contraste-"))]
            fallos = [c for c in diseno if not c["ok"]]
            mal += bool(fallos) or len(r["archivos"]) != 3
            print(f"{nombre}: composición {len(diseno) - len(fallos)}/{len(diseno)}; bloqueos para publicar: {len(r['motivos'])}")
            for c in fallos:
                print(f"    FALLA {c['id']}: {c['detalle']}")
        navegador.close()
    return 1 if mal else 0


if __name__ == "__main__":
    sys.exit(main())
