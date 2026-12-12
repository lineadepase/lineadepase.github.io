"""Prepara una página HTML imprimible a partir de un documento Markdown del Aula."""

import sys
from html import escape
from pathlib import Path

import markdown


if len(sys.argv) != 4:
    raise SystemExit("Uso: renderizar-markdown-pdf.py entrada.md salida.html título")

entrada = Path(sys.argv[1]).resolve()
salida = Path(sys.argv[2]).resolve()
titulo = sys.argv[3]
contenido = markdown.markdown(
    entrada.read_text(encoding="utf-8"),
    extensions=["extra", "sane_lists", "toc"],
    output_format="html5",
)

documento = f"""<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{escape(titulo)}</title>
  <meta name="author" content="Ángel Marqueta Alonso">
  <style>
    @page {{ size: A4; margin: 18mm 19mm 20mm; }}
    :root {{ color-scheme: light; font-family: Arial, Helvetica, sans-serif; color: #17241d; }}
    * {{ box-sizing: border-box; }}
    body {{ margin: 0; font-size: 10.5pt; line-height: 1.55; }}
    main {{ max-width: 175mm; margin: 0 auto; }}
    h1, h2, h3 {{ color: #123f2d; line-height: 1.2; break-after: avoid; }}
    h1 {{ font-size: 25pt; margin: 0 0 8mm; padding-bottom: 5mm; border-bottom: 2px solid #c33b35; }}
    h2 {{ font-size: 16pt; margin: 9mm 0 3mm; }}
    h3 {{ font-size: 12pt; margin: 6mm 0 2mm; }}
    p, li {{ orphans: 3; widows: 3; }}
    p {{ margin: 0 0 3.5mm; }}
    ol, ul {{ padding-left: 7mm; margin: 2mm 0 5mm; }}
    li {{ padding-left: 1mm; margin: 0 0 2mm; }}
    strong {{ color: #123f2d; }}
    blockquote {{ margin: 5mm 0; padding: 3mm 5mm; border-left: 3px solid #c33b35; background: #f1f5f2; }}
    blockquote p:last-child {{ margin-bottom: 0; }}
    hr {{ border: 0; border-top: 1px solid #b8c5bd; margin: 6mm 0; }}
    a {{ color: #124a32; text-decoration: underline; }}
    code {{ font-family: Consolas, monospace; font-size: .92em; }}
    @media print {{ a {{ color: #123f2d; }} }}
  </style>
</head>
<body><main>{contenido}</main></body>
</html>
"""
salida.parent.mkdir(parents=True, exist_ok=True)
salida.write_text(documento, encoding="utf-8")
print(salida)
