"""Impide que un archivo bruto identificable de StatsBomb llegue al sitio público."""

from __future__ import annotations

import subprocess
import sys
import zipfile
from pathlib import Path


RAIZ = Path(__file__).resolve().parents[2]
EXTENSIONES_DATOS = {".csv", ".json", ".jsonl", ".ndjson", ".zip", ".parquet"}
MARCAS_DE_ORIGEN = (
    b"shot_statsbomb_xg",
    b"event_uuid",
    b"visible_area",
    b"freeze_frame",
)
LIMITE_LECTURA = 4 * 1024 * 1024


def archivos_del_sitio() -> list[Path]:
    """Enumera archivos seguidos por Git y otros no ignorados del directorio."""
    salida = subprocess.run(
        ["git", "ls-files", "--cached", "--others", "--exclude-standard", "-z"],
        cwd=RAIZ,
        check=True,
        capture_output=True,
    ).stdout
    rutas = salida.decode("utf-8", errors="replace").split("\0")
    return [RAIZ / ruta for ruta in rutas if ruta]


def revisar_archivo(ruta: Path) -> list[str]:
    """Busca nombres de origen y campos característicos de eventos/360."""
    relativa = ruta.relative_to(RAIZ).as_posix().lower()
    problemas = []
    if ruta.suffix.lower() not in EXTENSIONES_DATOS:
        return problemas

    if "statsbomb" in relativa:
        problemas.append(f"archivo de datos con StatsBomb en la ruta: {relativa}")
        return problemas

    # Las marcas se limitan a archivos de datos: las páginas pueden citar al proveedor.
    if ruta.suffix.lower() == ".zip":
        return revisar_paquete(ruta, relativa)

    try:
        with ruta.open("rb") as archivo:
            muestra = archivo.read(LIMITE_LECTURA).lower()
    except OSError as error:
        return [f"no se pudo leer {relativa}: {error}"]

    detectadas = [marca.decode("ascii") for marca in MARCAS_DE_ORIGEN if marca in muestra]
    if all(marca in muestra for marca in (b'"possession_team"', b'"play_pattern"', b'"timestamp"')):
        detectadas.append("estructura de eventos de fútbol")
    if detectadas:
        problemas.append(
            f"posible archivo de origen StatsBomb {relativa} (campos: {', '.join(detectadas)})"
        )
    return problemas


def revisar_paquete(ruta: Path, relativa: str) -> list[str]:
    """Revisa nombres y muestras de archivos dentro de un ZIP publicado."""
    problemas = []
    try:
        with zipfile.ZipFile(ruta) as paquete:
            for miembro in paquete.infolist():
                nombre = miembro.filename.lower().replace("\\", "/")
                es_dato = Path(nombre).suffix in EXTENSIONES_DATOS
                ruta_statsbomb = "statsbomb" in nombre and es_dato
                carpeta_360 = any(
                    parte in nombre.split("/")
                    for parte in ("three-sixty", "three_sixty")
                )
                if ruta_statsbomb or (carpeta_360 and Path(nombre).suffix in {".json", ".csv"}):
                    problemas.append(f"posible archivo de origen dentro del paquete {relativa}: {nombre}")
                    continue
                if not es_dato or miembro.file_size > 64 * 1024 * 1024:
                    continue
                with paquete.open(miembro) as contenido:
                    muestra = contenido.read(LIMITE_LECTURA).lower()
                detectadas = [marca.decode("ascii") for marca in MARCAS_DE_ORIGEN if marca in muestra]
                if detectadas:
                    problemas.append(
                        f"posible archivo de origen dentro del paquete {relativa}: {nombre} "
                        f"(campos: {', '.join(detectadas)})"
                    )
    except (OSError, zipfile.BadZipFile) as error:
        return [f"no se pudo revisar el paquete {relativa}: {error}"]
    return problemas


def main() -> int:
    """Devuelve error si el despliegue incluiría un posible archivo bruto."""
    problemas = [problema for ruta in archivos_del_sitio() for problema in revisar_archivo(ruta)]
    if problemas:
        print("Publicación detenida: revisa los archivos de datos señalados.", file=sys.stderr)
        for problema in problemas:
            print(f"- {problema}", file=sys.stderr)
        return 1
    print("Correcto: no se detectan archivos brutos identificables de StatsBomb entre los archivos públicos.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
