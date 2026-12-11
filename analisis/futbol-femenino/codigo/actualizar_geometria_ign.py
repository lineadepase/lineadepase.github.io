"""Descarga, simplifica y atribuye los límites autonómicos oficiales del IGN."""
from __future__ import annotations

from concurrent.futures import ThreadPoolExecutor
from datetime import date
import json
from pathlib import Path
import shutil
import subprocess
from urllib.parse import urlencode

from shapely import affinity, set_precision
from shapely.geometry import mapping, shape
from shapely.ops import unary_union
from shapely.validation import explain_validity

ROOT = Path(__file__).resolve().parents[3]
SOURCE = ROOT / "analisis/futbol-femenino/datos/entrada/comunidades.geojson"
API = "https://api-features.ign.es/collections/administrativeunit/items"
TOLERANCE_DEGREES = 0.008
MIN_COMPONENT_AREA_DEGREES_SQ = 0.00005
REGION_CODES = [f"34{number:02d}0000000" for number in range(1, 20)]


def simplify_geometry(geometry):
    original = shape(geometry)
    if original.is_empty or not original.is_valid:
        raise ValueError("El IGN devolvió una geometría vacía o topológicamente inválida.")
    # Compensa la diferencia de escala longitudinal antes de simplificar en grados.
    def simplify_polygon(polygon):
        projected = affinity.scale(polygon, xfact=0.7660444431, yfact=1, origin=(0, 0))
        candidate = projected.simplify(TOLERANCE_DEGREES, preserve_topology=True)
        return affinity.scale(candidate, xfact=1 / 0.7660444431, yfact=1, origin=(0, 0))

    if original.geom_type == "MultiPolygon":
        parts = [part for part in original.geoms if part.area >= MIN_COMPONENT_AREA_DEGREES_SQ]
        if not parts:
            parts = [max(original.geoms, key=lambda part: part.area)]
        # Descarta islotes menores que un píxel a la escala de la lámina.
        simplified = unary_union([simplify_polygon(part) for part in parts])
    else:
        simplified = simplify_polygon(original)
    # Ajusta coordenadas a ~0,1 m y limpia pequeñas inconsistencias topológicas.
    simplified = set_precision(simplified, grid_size=1e-6, mode="valid_output")
    if simplified.geom_type not in {"Polygon", "MultiPolygon"} or not simplified.is_valid or simplified.is_empty:
        raise ValueError(f"Simplificación inválida: {explain_validity(simplified)}; empty={simplified.is_empty}")
    return mapping(simplified)


def fetch_feature(code):
    curl = shutil.which("curl") or shutil.which("curl.exe")
    if not curl:
        raise RuntimeError("Se necesita curl para descargar las geometrías oficiales del IGN.")
    query = urlencode({"nationalcode": code, "limit": 1, "f": "json"})
    response = subprocess.run([curl, "-L", "--fail", "--silent", "--show-error", "--max-time", "60", f"{API}?{query}"],
                              capture_output=True, check=True).stdout
    data = json.loads(response)
    features = data.get("features", [])
    if data.get("numberMatched") != 1 or len(features) != 1:
        raise ValueError(f"El IGN devolvió un resultado inesperado para {code}.")
    feature = features[0]
    expected_type = {"Polygon", "MultiPolygon"}
    if feature.get("geometry", {}).get("type") not in expected_type:
        raise ValueError(f"Geometría inválida del IGN para {code}.")
    feature["geometry"] = simplify_geometry(feature["geometry"])
    return code, feature


def update():
    original = json.loads(SOURCE.read_text(encoding="utf-8"))
    original_codes = {str(f["properties"]["cod_ccaa"]).zfill(2) for f in original["features"]}
    if original_codes != {f"{number:02d}" for number in range(1, 20)}:
        raise ValueError("El mapa anterior no contiene exactamente las 19 comunidades autónomas.")

    with ThreadPoolExecutor(max_workers=2) as pool:
        downloaded = list(pool.map(fetch_feature, REGION_CODES))
    features = []
    seen = set()
    for code, feature in downloaded:
        regional_code = code[2:4]
        if regional_code not in original_codes or regional_code in seen:
            raise ValueError(f"Código autonómico duplicado o desconocido: {regional_code}")
        seen.add(regional_code)
        features.append({"type": "Feature", "geometry": feature["geometry"],
                         "properties": {"cod_ccaa": regional_code, "nationalcode": code}})
    if seen != original_codes:
        raise ValueError("La descarga no cubre todas las comunidades autónomas.")

    result = {key: value for key, value in original.items() if key != "features"}
    result["type"] = "FeatureCollection"
    result["features"] = features
    result["fuente_geometria"] = {
        "organismo": "Instituto Geográfico Nacional (IGN) / Centro Nacional de Información Geográfica (CNIG)",
        "conjunto": "Unidades administrativas de España · API-Features, colección administrativeunit",
        "url": API,
        "licencia": "CC BY 4.0",
        "atribucion": "Fuente: IGN-CNIG, Unidades administrativas de España (CC BY 4.0). Geometrías simplificadas para visualización.",
        "fecha_consulta": date.today().isoformat(),
        "simplificacion_tolerancia_grados_aprox": TOLERANCE_DEGREES,
        "simplificacion_preserva_topologia": True,
        "precision_grados": 0.000001,
        "area_minima_componentes_grados2": MIN_COMPONENT_AREA_DEGREES_SQ,
    }
    serialized = json.dumps(result, ensure_ascii=False, separators=(",", ":")) + "\n"
    temporary = SOURCE.with_suffix(".geojson.tmp")
    temporary.write_text(serialized, encoding="utf-8")
    temporary.replace(SOURCE)
    return len(features), len(serialized.encode("utf-8"))


if __name__ == "__main__":
    count, size = update()
    print(f"Geometrías IGN descargadas y simplificadas: {count} · {size:,} bytes")
