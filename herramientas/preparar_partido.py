"""Genera el paquete gráfico de una previa o resultado con las plantillas oficiales.

El comando prepara archivos en una carpeta vacía. No edita páginas ni publica.
"""
from __future__ import annotations

import argparse
from datetime import datetime
import json
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
PREVIEW_GENERATOR = ROOT / "analisis/real-zaragoza/codigo/plantilla_previa.py"
RESULT_GENERATOR = ROOT / "analisis/real-zaragoza/codigo/plantilla_resultado.py"
LEAGUE_RESULT_GENERATOR = ROOT / "analisis/real-zaragoza/codigo/resultado_redes.py"


def build_command(kind: str, data: Path | None, output: Path, *, proof: bool = False,
                  style: str = "noche", text: Path | None = None,
                  text_only: bool = False, replace: bool = False) -> list[str]:
    if kind == "previa":
        if data is None:
            raise ValueError("La previa necesita un JSON de partido.")
        if text or text_only or replace:
            raise ValueError("--texto, --solo-texto y --sustituir solo se usan con resultados.")
        args = [str(PREVIEW_GENERATOR), str(data), "--salida", str(output), "--estilo", style]
        if proof:
            args.append("--prueba")
        return [sys.executable, *args]
    if kind == "resultado":
        if data is None:
            raise ValueError("El resultado necesita un JSON de partido.")
        args = [str(RESULT_GENERATOR), str(data), "--salida", str(output)]
        if proof:
            args.append("--prueba")
        if text:
            args.extend(("--texto", str(text)))
        if text_only:
            args.append("--solo-texto")
        if replace:
            args.append("--sustituir")
        return [sys.executable, *args]
    if kind == "resultado-liga":
        if data or proof or text or text_only:
            raise ValueError("Resultado de liga toma su JSON verificado del proyecto; no admite --datos ni --prueba.")
        args = [str(LEAGUE_RESULT_GENERATOR), "--salida", str(output)]
        if replace:
            args.append("--sustituir")
        return [sys.executable, *args]
    raise ValueError(f"Tipo de partido desconocido: {kind}")


def web_follow_up(kind: str) -> list[str]:
    if kind == "previa":
        return [
            "Registrar el título, resumen, imagen generada, dimensiones y alt en datos/previas.json.",
            "Sincronizar la noticia y portada: python herramientas/previas.py",
            "Actualizar SEO y optimización: python herramientas/actualizar_seo.py",
            "Ejecutar herramientas/auditar_publicacion.py sobre la candidata preparada.",
        ]
    if kind == "resultado-liga":
        return [
            "Revisar el cartel y todas las cifras generadas; la herramienta bloquea fuentes o goleadores incoherentes.",
            "Actualizar la ficha del último partido y su noticia en la candidata; no sustituir el archivo histórico.",
            "Actualizar SEO y optimización y ejecutar la auditoría previa a publicación.",
        ]
    return [
        "Integrar el cartel aprobado en la noticia permanente sin cambiar publicaciones archivadas.",
        "Actualizar Open Graph, Twitter, canonical y sitemap; ejecutar la auditoría previa a publicación.",
    ]


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Prepara piezas de partido con las plantillas oficiales; no publica.")
    parser.add_argument("tipo", choices=("previa", "resultado", "resultado-liga"))
    parser.add_argument("--datos", type=Path, help="JSON de partido para previa o resultado genérico")
    parser.add_argument("--salida", type=Path, required=True, help="carpeta vacía donde guardar el paquete")
    parser.add_argument("--prueba", action="store_true", help="marca las imágenes como prueba y no publicables")
    parser.add_argument("--estilo", choices=("noche", "cal", "duelo"), default="noche")
    parser.add_argument("--texto", type=Path, help="texto de redes que se valida frente al resultado")
    parser.add_argument("--solo-texto", action="store_true", help="valida únicamente el texto de un resultado")
    parser.add_argument("--sustituir", action="store_true", help="rehace un resultado ya registrado")
    options = parser.parse_args(argv)
    output = options.salida.resolve()
    if output.exists() and (not output.is_dir() or any(output.iterdir())):
        parser.error("La carpeta de salida debe estar vacía; no se sobrescriben entregas anteriores.")
    data = options.datos.resolve() if options.datos else None
    text = options.texto.resolve() if options.texto else None
    if data and not data.is_file():
        parser.error(f"No existe el JSON de partido: {data}")
    if text and not text.is_file():
        parser.error(f"No existe el texto indicado: {text}")
    try:
        command = build_command(options.tipo, data, output, proof=options.prueba,
                                style=options.estilo, text=text,
                                text_only=options.solo_texto, replace=options.sustituir)
    except ValueError as error:
        parser.error(str(error))
    output.mkdir(parents=True, exist_ok=True)
    result = subprocess.run(command, cwd=ROOT, check=False)
    files = sorted(path.relative_to(output).as_posix() for path in output.rglob("*") if path.is_file())
    manifest = {
        "tipo": options.tipo,
        "datos": str(data.relative_to(ROOT)) if data and data.is_relative_to(ROOT) else (str(data) if data else None),
        "generador": str(Path(command[1]).relative_to(ROOT)),
        "prueba": options.prueba,
        "publicado": False,
        "codigo_generador": result.returncode,
        "archivos": files,
        "siguientes_pasos_web": web_follow_up(options.tipo),
        "fecha_preparacion": datetime.now().astimezone().isoformat(timespec="minutes"),
    }
    (output / "paquete-partido.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("Paquete local preparado:", output)
    print("No se modificaron páginas, sitemap ni publicación remota.")
    return result.returncode


if __name__ == "__main__":
    raise SystemExit(main())
