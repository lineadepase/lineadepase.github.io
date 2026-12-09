"""Punto de entrada único: de las clasificaciones de Wikipedia al análisis, los gráficos y la página.

    python codigo/ejecutar.py --cache <carpeta local para las páginas descargadas>
    python codigo/ejecutar.py --solo-analizar        (parte de datos/salida/*.csv, sin descargar)

1. datos.py     descarga (con pausas), lectura y comprobaciones -> clasificaciones_finales.csv, evolucion_posiciones.csv
2. analisis.py  umbrales, remuestreo, líderes a mitad de curso y ritmo del Zaragoza
3. graficos.py  gráficos de web, LinkedIn, Facebook e Instagram
4. web.py       página del estudio y textos de las redes
"""
import argparse
import json
from pathlib import Path
import sys

import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parent))
import analisis  # noqa: E402
import datos  # noqa: E402
import graficos  # noqa: E402
import web  # noqa: E402

ESTUDIO = Path(__file__).resolve().parents[1]
SALIDA = ESTUDIO / 'datos' / 'salida'


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--cache', help='carpeta fuera del repositorio con las páginas de Wikipedia')
    ap.add_argument('--solo-analizar', action='store_true')
    args = ap.parse_args()
    if not args.solo_analizar:
        if not args.cache:
            ap.error('--cache es obligatorio salvo con --solo-analizar')
        datos.descargar(args.cache)
        finales, evol = datos.construir(args.cache)
        pd.DataFrame(finales).to_csv(SALIDA / 'clasificaciones_finales.csv', index=False)
        pd.DataFrame(evol).to_csv(SALIDA / 'evolucion_posiciones.csv', index=False)
        doc = ESTUDIO / 'documentacion'
        doc.mkdir(exist_ok=True)
        (doc / 'manifiesto_descargas.json').write_text(
            json.dumps(datos.manifiesto(args.cache), ensure_ascii=False, indent=2), encoding='utf-8')
        (doc / 'calidad_datos.json').write_text(
            json.dumps(datos.comprobar(finales, evol), ensure_ascii=False, indent=2), encoding='utf-8')
    analisis.ejecutar()
    graficos.crear_todo()
    web.main()


if __name__ == '__main__':
    main()
