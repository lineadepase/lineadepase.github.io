"""Genera el Word editable y el PDF etiquetado de la hoja de evaluación."""

from __future__ import annotations

import re
import subprocess
import zipfile
from pathlib import Path
from xml.etree import ElementTree as ET

RAIZ = Path(__file__).resolve().parents[1]
FUENTE = RAIZ / "evaluacion_usuarios.md"
DOCX_PUBLICO = RAIZ / "evaluacion_usuarios.docx"


def bloques_markdown(texto: str):
    """Lee los bloques sencillos usados en la hoja, sin depender de un paquete Markdown."""
    lineas = texto.splitlines()
    indice = 0
    while indice < len(lineas):
        linea = lineas[indice].strip()
        if not linea:
            indice += 1
            continue
        if linea.startswith("## Continúa en la página 2"):
            yield ("pagebreak", "")
            indice += 1
            continue
        if linea.startswith("|"):
            tabla = []
            while indice < len(lineas) and lineas[indice].strip().startswith("|"):
                celdas = [celda.strip() for celda in lineas[indice].strip().strip("|").split("|")]
                if not all(re.fullmatch(r":?-{3,}:?", celda or "-") for celda in celdas):
                    tabla.append(celdas)
                indice += 1
            yield ("table", tabla)
            continue
        if re.fullmatch(r"_\s*_+\s*_", linea) or set(linea.replace("_", "").strip()) <= {" "}:
            cuenta = 0
            while indice < len(lineas) and re.fullmatch(r"_+", lineas[indice].strip()):
                cuenta += 1
                indice += 1
            yield ("answer", max(1, cuenta))
            continue
        if linea.startswith("# "):
            yield ("title", linea[2:])
        elif linea.startswith("## "):
            yield ("subtitle", linea[3:])
        elif linea.startswith("### "):
            yield ("question", linea[4:])
        elif linea == "Respuesta:":
            yield ("label", "Respuesta")
        elif linea.startswith("**") and linea.endswith("**"):
            yield ("callout", linea[2:-2])
        elif linea.startswith("_") and linea.endswith("_"):
            yield ("note", linea.strip("_"))
        else:
            yield ("paragraph", linea)
        indice += 1


def markdown_a_texto(texto: str) -> str:
    """Limpia el formato sencillo para conservar las frases al abrir el Word."""
    texto = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r"\1 (\2)", texto)
    return texto.replace("**", "").replace("_", "")



NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"
ET.register_namespace("w", NS)
W = f"{{{NS}}}"


def elemento(nombre: str, atributos: dict[str, str] | None = None):
    return ET.Element(W + nombre, {W + k: v for k, v in (atributos or {}).items()})


def crear_parrafo(contenedor, texto: str, estilo: str = "Normal", salto: bool = False):
    p = ET.SubElement(contenedor, W + "p")
    ppr = ET.SubElement(p, W + "pPr")
    ET.SubElement(ppr, W + "pStyle", {W + "val": estilo})
    if salto:
        run = ET.SubElement(p, W + "r")
        ET.SubElement(run, W + "br", {W + "type": "page"})
        return p
    run = ET.SubElement(p, W + "r")
    t = ET.SubElement(run, W + "t")
    t.text = texto
    return p


def crear_tabla_word(contenedor, filas: list[list[str]], respuesta: bool = False):
    tabla = ET.SubElement(contenedor, W + "tbl")
    props = ET.SubElement(tabla, W + "tblPr")
    ET.SubElement(props, W + "tblStyle", {W + "val": "TableGrid"})
    bordes = ET.SubElement(props, W + "tblBorders")
    for lado in ("top", "left", "bottom", "right", "insideH", "insideV"):
        ET.SubElement(bordes, W + lado, {W + "val": "single", W + "sz": "4", W + "color": "D5E0D8"})
    for idx, fila in enumerate(filas):
        tr = ET.SubElement(tabla, W + "tr")
        for texto in fila:
            tc = ET.SubElement(tr, W + "tc")
            tcpr = ET.SubElement(tc, W + "tcPr")
            if idx == 0 and not respuesta:
                shd = ET.SubElement(tcpr, W + "shd")
                shd.set(W + "fill", "EAF3EB")
            p = ET.SubElement(tc, W + "p")
            if respuesta:
                ET.SubElement(p, W + "pPr")
                if idx == 0:
                    r = ET.SubElement(p, W + "r")
                    rpr = ET.SubElement(r, W + "rPr")
                    ET.SubElement(rpr, W + "color", {W + "val": "8A938C"})
                    t = ET.SubElement(r, W + "t")
                    t.text = "Haz clic aquí y escribe tu respuesta. Puedes ampliar este espacio."
            else:
                r = ET.SubElement(p, W + "r")
                t = ET.SubElement(r, W + "t")
                t.text = texto


def crear_docx(texto: str) -> None:
    raiz_doc = ET.Element(W + "document")
    body = ET.SubElement(raiz_doc, W + "body")
    esperando_respuesta = False
    for tipo, dato in bloques_markdown(texto):
        if tipo == "pagebreak":
            crear_parrafo(body, "", salto=True)
            crear_parrafo(body, "Tus respuestas · continuación", "Subtitle")
        elif tipo in {"title", "subtitle", "question", "paragraph", "note", "label", "callout"}:
            estilo = {
                "title": "Title", "subtitle": "Subtitle", "question": "Heading1",
                "paragraph": "Normal", "note": "Caption", "label": "Caption", "callout": "Quote",
            }[tipo]
            if tipo == "label":
                esperando_respuesta = True
                continue
            crear_parrafo(body, markdown_a_texto(dato), estilo)
        elif tipo == "answer":
            lineas = max(2, min(dato, 3))
            crear_tabla_word(body, [[""] for _ in range(lineas)], respuesta=True)
            esperando_respuesta = False
        elif tipo == "table":
            crear_tabla_word(body, dato)
    sect = ET.SubElement(body, W + "sectPr")
    margenes = ET.SubElement(sect, W + "pgMar")
    for lado, medida in (("top", "1080"), ("bottom", "1080"), ("left", "1080"), ("right", "1080")):
        margenes.set(W + lado, medida)
    margenes.set(W + "header", "540")
    margenes.set(W + "footer", "540")

    styles = ET.Element(W + "styles")
    definiciones = [
        ("Normal", "Aptos", "22", "27251F", False, "160"),
        ("Title", "Aptos Display", "38", "17664F", True, "220"),
        ("Subtitle", "Aptos", "26", "43584E", True, "160"),
        ("Heading1", "Aptos", "24", "17664F", True, "140"),
        ("Caption", "Aptos", "19", "43584E", False, "100"),
        ("Quote", "Aptos", "21", "17664F", True, "160"),
    ]
    for nombre, fuente, tamano, color, negrita, despues in definiciones:
        estilo = ET.SubElement(styles, W + "style", {W + "type": "paragraph", W + "styleId": nombre})
        ET.SubElement(estilo, W + "name", {W + "val": nombre})
        ppr = ET.SubElement(estilo, W + "pPr")
        ET.SubElement(ppr, W + "spacing", {W + "after": despues, W + "line": "300", W + "lineRule": "auto"})
        rpr = ET.SubElement(estilo, W + "rPr")
        ET.SubElement(rpr, W + "rFonts", {W + "ascii": fuente, W + "hAnsi": fuente})
        ET.SubElement(rpr, W + "sz", {W + "val": tamano})
        ET.SubElement(rpr, W + "color", {W + "val": color})
        if negrita:
            ET.SubElement(rpr, W + "b")

    tipos = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
</Types>"""
    relaciones = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>"""
    relaciones_word = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>"""
    propiedades = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
<dc:title>Evaluación del Aula de Línea de Pase</dc:title><dc:creator>Línea de Pase</dc:creator>
<dc:subject>Formulario voluntario para mejorar la claridad del Aula</dc:subject>
<dc:description>Participación anónima si no se añaden datos identificativos; el envío desde correo personal revela la dirección remitente.</dc:description>
</cp:coreProperties>"""
    aplicacion = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>Línea de Pase</Application></Properties>"""

    DOCX_PUBLICO.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(DOCX_PUBLICO, "w", zipfile.ZIP_DEFLATED) as paquete:
        paquete.writestr("[Content_Types].xml", tipos)
        paquete.writestr("_rels/.rels", relaciones)
        paquete.writestr("word/_rels/document.xml.rels", relaciones_word)
        paquete.writestr("word/document.xml", ET.tostring(raiz_doc, encoding="utf-8", xml_declaration=True))
        paquete.writestr("word/styles.xml", ET.tostring(styles, encoding="utf-8", xml_declaration=True))
        paquete.writestr("docProps/core.xml", propiedades)
        paquete.writestr("docProps/app.xml", aplicacion)


def main() -> None:
    texto = FUENTE.read_text(encoding="utf-8")
    crear_docx(texto)
    subprocess.run(
        ["node", str(RAIZ / "pruebas" / "navegador" / "generar-evaluacion-pdf.cjs")],
        cwd=RAIZ.parent,
        check=True,
    )
    print("El PDF imprimible se genera desde el formulario web con etiquetas de accesibilidad.")
    print(f"Word editable: {DOCX_PUBLICO}")


if __name__ == "__main__":
    main()
