"""Inventario de imágenes, gráficos y referencias visuales de una web estática."""
from __future__ import annotations

import argparse
from collections import defaultdict
from datetime import date
from html.parser import HTMLParser
import json
from pathlib import Path
import re
from urllib.parse import urlsplit

SITE_HOSTS = {"lineadepase.com", "www.lineadepase.com"}
VOID_TAGS = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"}


def _srcset_urls(value: str) -> list[str]:
    urls = []
    for candidate in value.split(","):
        candidate = candidate.strip()
        if candidate:
            urls.append(candidate.split()[0])
    return urls


def _local_path(root: Path, page: Path, reference: str) -> Path | None:
    parts = urlsplit(reference.strip())
    if parts.scheme in {"data", "blob", "javascript"}:
        return None
    if parts.scheme in {"http", "https"} and (parts.hostname or "").lower() not in SITE_HOSTS:
        return None
    path = parts.path
    if not path:
        return None
    target = root / path.lstrip("/") if path.startswith("/") or parts.scheme in {"http", "https"} else page.parent / path
    try:
        target = target.resolve()
        target.relative_to(root)
    except ValueError:
        return None
    return target


def _rights_bucket(path: str) -> tuple[str, str]:
    lower = path.lower()
    if "/adaptadas/" in f"/{lower}":
        return "derivada", "Versión adaptable; hereda la procedencia y licencia del original."
    if lower.endswith(("assets/real-zaragoza-escudo.png", "assets/real-zaragoza-escudo-96.png")) or "escudo" in lower:
        return "marca de tercero", "Escudo del Real Zaragoza; la web documenta fuente, pero no licencia abierta ni permiso escrito."
    if lower == "assets/angel-marqueta.webp":
        return "retrato personal", "Imagen del autor facilitada para la página de firma; no tratar como fotografía de agencia."
    if lower == "aula/share-card.png":
        return "gráfico editorial propio", "Tarjeta didáctica de Línea de Pase; ejemplos de datos sintéticos, según la página del Aula."
    if lower == "assets/xg-portada.jpg":
        return "miniatura editorial", "Composición del artículo xG; revisar la nota de producción y la procedencia de cada componente visual."
    if lower.startswith("proyectos/ml-tabla/") and lower.endswith(".svg"):
        return "gráfico estadístico", "Gráfico de resultados Elo; revisar en el estudio los datos, supuestos, código y atribuciones aplicables."
    if "assets/linea2-previews/" in lower:
        return "miniatura editorial", "Derivada para vista previa; revisar la procedencia del recurso original enlazado."
    if "assets/compartir/" in lower:
        return "tarjeta social generada", "Composición de metadatos; puede incorporar elementos de la página de origen."
    if "assets/fotos/" in lower:
        if lower.endswith(".svg"):
            return "ilustración o diagrama", "Consultar documentacion/registro-imagenes.md y documentacion/museo-imagenes.json; SVG no implica licencia abierta."
        return "fotografía registrada", "Consultar documentacion/registro-imagenes.md y documentacion/museo-imagenes.json."
    if "assets/marca/" in lower or "assets/redes/" in lower:
        return "marca / interfaz", "Logo derivado de material facilitado o icono de una plataforma; no asumir licencia general."
    if "/graficos/" in lower or "assets/ilustraciones/" in lower:
        return "gráfico / ilustración", "Elaboración editorial o derivada; revisar también la licencia de datos y componentes."
    if "futbol-femenino" in lower or "mapa.png" in lower:
        return "mapa / datos geográficos", "Procedencia geográfica identificada; licencia específica de geometría pendiente de aclaración."
    return "sin clasificar", "Añadir procedencia, licencia o condición de uso al registro editorial."


def _record_reference(root: Path, page: Path, reference: str, kind: str, alt: str,
                      assets: dict, missing: list) -> None:
    target = _local_path(root, page, reference)
    if target is None:
        parts = urlsplit(reference)
        if parts.scheme in {"http", "https"} and (parts.hostname or "").lower() in SITE_HOSTS:
            key = parts.path.lstrip("/")
            exists = (root / key).is_file()
        else:
            return
    else:
        key = target.relative_to(root).as_posix()
        exists = target.is_file()
    entry = assets.setdefault(key, {"usos": [], "existe": exists})
    if not exists:
        entry["existe"] = False
        missing.append({"page": page.relative_to(root).as_posix(), "src": reference})
    entry["usos"].append({"page": page.relative_to(root).as_posix(), "tipo": kind, "alt": alt})


class PageParser(HTMLParser):
    def __init__(self, root: Path, page: Path, assets: dict, missing: list, alt_issues: list, caption_issues: list):
        super().__init__(convert_charrefs=True)
        self.root, self.page = root, page
        self.assets, self.missing = assets, missing
        self.alt_issues, self.caption_issues = alt_issues, caption_issues
        self.hidden_depth = 0
        self.tag_stack: list[tuple[str, bool]] = []
        self.figure_stack: list[dict] = []
        self.caption_depth = 0

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        a = dict(attrs)
        hidden = a.get("aria-hidden", "").lower() == "true"
        if tag == "figure":
            self.figure_stack.append({"images": [], "caption": ""})
        if tag == "figcaption":
            self.caption_depth += 1
        if tag == "img":
            decorative = self.hidden_depth > 0 or hidden or a.get("role") == "presentation" or a.get("role") == "none"
            alt = a.get("alt")
            item = {"src": a.get("src", ""), "alt": alt or "", "decorative": decorative}
            if self.figure_stack:
                self.figure_stack[-1]["images"].append(item)
            if alt is None or (alt == "" and not decorative):
                self.alt_issues.append({"page": self.page.relative_to(self.root).as_posix(), "src": a.get("src", ""), "issue": "alt ausente" if alt is None else "alt vacío sin marcar como decorativo"})
            if a.get("src"):
                self._add(a["src"], "img", alt or "")
            for value in _srcset_urls(a.get("srcset", "")):
                self._add(value, "srcset", alt or "")
        elif tag == "source" and a.get("srcset"):
            for value in _srcset_urls(a["srcset"]):
                self._add(value, "source-srcset", "")
        elif tag == "video" and a.get("poster"):
            self._add(a["poster"], "poster", "póster de vídeo")
        elif tag == "meta" and a.get("content") and (
            a.get("property", "").lower() in {"og:image", "og:image:url"}
            or a.get("name", "").lower() in {"twitter:image", "twitter:image:src"}
        ):
            self._add(a["content"], "social-meta", "imagen social")
        if tag not in VOID_TAGS:
            self.tag_stack.append((tag, hidden))
            if hidden:
                self.hidden_depth += 1

    def handle_data(self, data: str) -> None:
        if self.caption_depth and self.figure_stack:
            self.figure_stack[-1]["caption"] += data

    def handle_endtag(self, tag: str) -> None:
        if tag == "figcaption" and self.caption_depth:
            self.caption_depth -= 1
        elif tag == "figure" and self.figure_stack:
            figure = self.figure_stack.pop()
            if figure["images"] and any(not image["decorative"] for image in figure["images"]):
                if not figure["caption"].strip():
                    self.caption_issues.append({"page": self.page.relative_to(self.root).as_posix(), "src": [i["src"] for i in figure["images"]]})
        for index in range(len(self.tag_stack) - 1, -1, -1):
            if self.tag_stack[index][0] == tag:
                closing = self.tag_stack[index:]
                self.hidden_depth -= sum(1 for _, hidden in closing if hidden)
                del self.tag_stack[index:]
                break

    def handle_startendtag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        self.handle_starttag(tag, attrs)
        if tag not in VOID_TAGS:
            self.handle_endtag(tag)

    def _add(self, reference: str, kind: str, alt: str) -> None:
        _record_reference(self.root, self.page, reference, kind, alt, self.assets, self.missing)


def audit(root: Path) -> dict:
    root = root.resolve()
    assets: dict = {}
    missing: list = []
    alt_issues: list = []
    caption_issues: list = []
    pages = sorted(root.rglob("*.html"))
    for page in pages:
        parser = PageParser(root, page, assets, missing, alt_issues, caption_issues)
        parser.feed(page.read_text(encoding="utf-8", errors="replace"))

    for css in root.rglob("*.css"):
        text = css.read_text(encoding="utf-8", errors="replace")
        for reference in re.findall(r"url\(\s*['\"]?([^)'\"]+)", text):
            reference = reference.strip()
            _record_reference(root, css, reference, "css-url", "", assets, missing)

    for path, entry in assets.items():
        bucket, note = _rights_bucket(path)
        entry["categoria"] = bucket
        entry["nota_procedencia"] = note
    unresolved = [path for path, item in assets.items() if item["categoria"] == "sin clasificar"]
    return {
        "fecha": date.today().isoformat(),
        "raiz": root.name,
        "resumen": {
            "paginas_html": len(pages),
            "archivos_visuales_unicos": len(assets),
            "referencias_visuales": sum(len(item["usos"]) for item in assets.values()),
            "archivos_locales_ausentes": len(missing),
            "imagenes_alt_pendientes": len(alt_issues),
            "figuras_sin_pie": len(caption_issues),
            "recursos_sin_clasificar": len(unresolved),
        },
        "pendientes": {"archivos_ausentes": missing, "texto_alternativo": alt_issues, "figuras_sin_pie": caption_issues,
                       "procedencia_sin_clasificar": unresolved},
        "recursos": assets,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--raiz", type=Path, default=Path(__file__).resolve().parents[1], help="Raíz del sitio estático a revisar")
    parser.add_argument("--salida", type=Path, help="Archivo JSON de informe (si se omite, escribe por stdout)")
    args = parser.parse_args()
    result = audit(args.raiz)
    content = json.dumps(result, ensure_ascii=False, indent=2) + "\n"
    if args.salida:
        args.salida.parent.mkdir(parents=True, exist_ok=True)
        args.salida.write_text(content, encoding="utf-8")
    else:
        print(content, end="")


if __name__ == "__main__":
    main()
