"""Puerta de calidad, procedencia visual y cuarentena para candidatas estáticas."""
from __future__ import annotations

import argparse
import hashlib
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import sys
from urllib.parse import unquote, urlsplit
import xml.etree.ElementTree as ET

import auditar_enlaces
import auditar_imagenes

ROOT = Path(__file__).resolve().parents[1]
QUARANTINED = (
    "proyectos/espana-eurocopa-redes/",
    "proyectos/liga-f-perfiles/",
    "proyectos/liga-f-xt/",
)
HISTORICAL_CLUB = re.compile(
    r"(?i)\b(?:el\s+|del\s+|al\s+)?Zaragoza\s+"
    r"(?:Foot[- ]?Ball\s+Club|Club\s+Deportivo)\b")
SHORT_CLUB_NAME = re.compile(
    r"(?i)\b(?:el|del|al)\s+Zaragoza\b"
    r"(?!\s+(?:Foot[- ]?Ball\s+Club|Club\s+Deportivo))")
DOUBLE_CLUB_NAME = re.compile(r"(?i)\bReal\s+Real\s+Zaragoza\b")
CLUB_AS_SUBJECT = re.compile(
    r"(?i)(?<!Real )(?<![\w/])Zaragoza(?=\s+(?:(?:ha|habia)\s+)?"
    r"(?:gan|perd|venc|empat|sum|marc|cay|visit|recib|mant|sell|jug|avanz|lleg|alcanz|"
    r"rescat|evit|encontr|pud|termin|acab|gestion|tuv|sig|ampli|cerr|decid|logr|qued|viaj|"
    r"\d+\s*(?:-|–|—))\w*)")


class VisibleCopy(HTMLParser):
    """Captura texto visible y rótulos críticos sin ejecutar la página."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.hidden_depth = 0
        self.text: list[str] = []
        self.titles: list[str] = []
        self.headings: list[dict[str, str]] = []
        self.links: list[dict[str, str]] = []
        self._active_title: list[str] | None = None
        self._active_heading: dict[str, str] | None = None
        self._active_link: dict[str, str] | None = None

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = {key: value or "" for key, value in attrs}
        if tag in {"script", "style", "template"}:
            self.hidden_depth += 1
            return
        if self.hidden_depth:
            return
        if tag == "title":
            self._active_title = []
        elif tag in {"h1", "h2", "h3"}:
            self._active_heading = {"tag": tag, "text": ""}
            self.headings.append(self._active_heading)
        elif tag == "a":
            self._active_link = {"href": values.get("href", ""), "text": ""}
            self.links.append(self._active_link)

    def handle_endtag(self, tag: str) -> None:
        if tag in {"script", "style", "template"}:
            self.hidden_depth = max(0, self.hidden_depth - 1)
            return
        if tag == "title":
            if self._active_title is not None:
                self.titles.append("".join(self._active_title).strip())
                self._active_title = None
        elif tag in {"h1", "h2", "h3"}:
            self._active_heading = None
        elif tag == "a":
            self._active_link = None

    def handle_data(self, data: str) -> None:
        if self.hidden_depth or not data.strip():
            return
        self.text.append(data)
        if self._active_title is not None:
            self._active_title.append(data)
        if self._active_heading is not None:
            self._active_heading["text"] += data
        if self._active_link is not None:
            self._active_link["text"] += data


class PageMedia(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.images: list[dict[str, str]] = []
        self.social_images: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = {key: value or "" for key, value in attrs}
        if tag == "img":
            self.images.append(values)
        if tag == "meta" and values.get("property", "").lower() == "og:image":
            self.social_images.append(values.get("content", ""))


class ChartFigureAudit(HTMLParser):
    """Collect chart figures and require an explanatory, non-generic caption."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.figures: list[dict[str, object]] = []
        self.stack: list[dict[str, object]] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = {key: value or "" for key, value in attrs}
        if tag == "figure":
            self.stack.append({"chart": False, "caption": "", "in_caption": False})
        elif self.stack and tag == "img":
            source = values.get("src", "").lower().split("?", 1)[0]
            if re.search(r"(?:^|/)graficos?\/", source):
                self.stack[-1]["chart"] = True
        elif self.stack and tag == "figcaption":
            self.stack[-1]["in_caption"] = True

    def handle_data(self, data: str) -> None:
        if self.stack and self.stack[-1]["in_caption"]:
            self.stack[-1]["caption"] += data

    def handle_endtag(self, tag: str) -> None:
        if not self.stack:
            return
        if tag == "figcaption":
            self.stack[-1]["in_caption"] = False
        elif tag == "figure":
            figure = self.stack.pop()
            if figure["chart"]:
                self.figures.append(figure)


def audit_chart_captions(root: Path) -> tuple[int, list[str]]:
    """Check every chart image has a useful caption, not a generic chart label."""
    issues: list[str] = []
    checked = 0
    generic = re.compile(r"(?i)\b(?:un\s+)?gr[aá]fic[oa]\s+del\b")
    for path in html_pages(root):
        parser = ChartFigureAudit()
        parser.feed(path.read_text(encoding="utf-8"))
        relative = path.relative_to(root).as_posix()
        for figure in parser.figures:
            checked += 1
            caption = " ".join(str(figure["caption"]).split())
            if not caption:
                issues.append(f"{relative}: una gráfica carece de pie explicativo")
            elif generic.search(caption):
                issues.append(f"{relative}: el pie de una gráfica usa la fórmula genérica «Gráfico del…»")
    return checked, issues


def _site_asset(root: Path, page: Path, uri: str) -> Path | None:
    parsed = urlsplit(uri)
    if parsed.scheme and (parsed.hostname or "").lower() not in {"lineadepase.com", "www.lineadepase.com"}:
        return None
    path = unquote(parsed.path)
    if not path:
        return None
    target = (root / path.lstrip("/")) if path.startswith("/") else (page.parent / path)
    target = target.resolve()
    return target if target.is_relative_to(root.resolve()) else None


def html_pages(root: Path) -> list[Path]:
    excluded = {".git", "node_modules", ".codex", "work", "test-results", "playwright-report"}
    return [path for path in root.rglob("*.html")
            if not any(part in excluded for part in path.relative_to(root).parts)]


def audit_names(root: Path) -> tuple[int, list[str]]:
    issues: list[str] = []
    pages = html_pages(root)
    for path in pages:
        parser = VisibleCopy()
        parser.feed(path.read_text(encoding="utf-8"))
        rel = path.relative_to(root).as_posix()
        visible = " ".join(parser.text)
        if DOUBLE_CLUB_NAME.search(visible):
            issues.append(f"{rel}: contiene el nombre duplicado «Real Real Zaragoza»")
        if SHORT_CLUB_NAME.search(visible):
            issues.append(f"{rel}: usa «el/del/al Zaragoza» como nombre del equipo")
        if CLUB_AS_SUBJECT.search(visible):
            issues.append(f"{rel}: nombra al club como sujeto con «Zaragoza» sin «Real»")
        if rel == "zaragoza/index.html":
            if not parser.titles or not parser.titles[-1].startswith("Real Zaragoza"):
                issues.append(f"{rel}: el título de página debe comenzar por «Real Zaragoza»")
            h1 = next((h["text"].strip() for h in parser.headings if h["tag"] == "h1"), "")
            if h1 != "Real Zaragoza":
                issues.append(f"{rel}: el H1 debe ser «Real Zaragoza»")
        for link in parser.links:
            if re.match(r"^/?zaragoza/(?:#.*)?$", link["href"].strip(), re.I) and link["text"].strip() == "Zaragoza":
                issues.append(f"{rel}: enlace a la sección con rótulo incompleto «Zaragoza»")
    for path in (root / "datos/previas.json", root / "analisis/real-zaragoza/textos/resultado_jornada.json"):
        if not path.is_file():
            continue
        data = json.loads(path.read_text(encoding="utf-8"))
        values = []
        def collect(value):
            if isinstance(value, dict):
                for child in value.values():
                    collect(child)
            elif isinstance(value, list):
                for child in value:
                    collect(child)
            elif isinstance(value, str):
                values.append(value)
        collect(data)
        rel = path.relative_to(root).as_posix()
        for value in values:
            if DOUBLE_CLUB_NAME.search(value) or SHORT_CLUB_NAME.search(value) or CLUB_AS_SUBJECT.search(value):
                issues.append(f"{rel}: queda una mención editorial del club sin el nombre completo")
                break
    return len(pages), issues


def _verified_resources(value, path="registro"):
    if isinstance(value, dict):
        if value.get("verificado") is True and "archivo" in value:
            yield path, value
        for key, child in value.items():
            yield from _verified_resources(child, f"{path}.{key}")
    elif isinstance(value, list):
        for index, child in enumerate(value):
            yield from _verified_resources(child, f"{path}[{index}]")


def audit_visual_records(root: Path, source_root: Path = ROOT) -> tuple[dict[str, int], list[str]]:
    issues: list[str] = []
    counts = {"museum": 0, "match_resources": 0}
    museum_path = root / "documentacion/museo-imagenes.json"
    if not museum_path.is_file():
        issues.append("Falta documentacion/museo-imagenes.json")
    else:
        registry = json.loads(museum_path.read_text(encoding="utf-8"))
        for index, item in enumerate(registry.get("imagenes", [])):
            counts["museum"] += 1
            for key in ("titulo", "autor", "licencia", "alcance", "archivo_original", "archivo_web", "adaptacion", "fuente"):
                if not str(item.get(key, "")).strip():
                    issues.append(f"museo-imagenes.json imagen {index}: falta {key}")
            for key in ("archivo_original", "archivo_web"):
                value = item.get(key)
                if value and not (root / value).is_file():
                    issues.append(f"museo-imagenes.json imagen {index}: no existe {value}")

    teams_path = source_root / "analisis/real-zaragoza/plantilla-resultado/equipos.json"
    if not teams_path.is_file():
        issues.append("Falta el registro de recursos de las plantillas de partido")
    else:
        registry = json.loads(teams_path.read_text(encoding="utf-8"))
        digest_cache: dict[Path, str] = {}
        registry_root = teams_path.parent
        for name, resource in _verified_resources(registry):
            counts["match_resources"] += 1
            missing = [key for key in ("archivo", "sha256", "fuente", "licencia", "consultado")
                       if not str(resource.get(key, "")).strip()]
            if missing:
                issues.append(f"{name}: recurso verificado sin {', '.join(missing)}")
                continue
            target = (registry_root / resource["archivo"]).resolve()
            if not target.is_relative_to(source_root.resolve()) or not target.is_file():
                issues.append(f"{name}: no existe el recurso registrado {resource['archivo']}")
                continue
            if target not in digest_cache:
                digest_cache[target] = hashlib.sha256(target.read_bytes()).hexdigest()
            if digest_cache[target].lower() != resource["sha256"].lower():
                issues.append(f"{name}: SHA-256 distinto para {resource['archivo']}")
    return counts, issues


def audit_quarantine(root: Path) -> tuple[int, list[str]]:
    issues: list[str] = []
    sitemap_path = root / "sitemap.xml"
    sitemap_text = sitemap_path.read_text(encoding="utf-8") if sitemap_path.is_file() else ""
    if not sitemap_text:
        issues.append("Falta sitemap.xml")
    for route in QUARANTINED:
        route_path = root / route.rstrip("/")
        page = route_path / "index.html"
        if not page.is_file():
            issues.append(f"Falta aviso de cuarentena: {route}")
            continue
        source = page.read_text(encoding="utf-8")
        if not re.search(r'<meta\s+name=["\']robots["\']\s+content=["\']noindex,nofollow', source, re.I):
            issues.append(f"{route}: el aviso debe ser noindex,nofollow")
        if route in sitemap_text:
            issues.append(f"{route}: aparece en sitemap.xml")
        remaining = [item.relative_to(root).as_posix() for item in route_path.rglob("*") if item.is_file() and item != page]
        if remaining:
            issues.append(f"{route}: quedan recursos retirados: {', '.join(remaining[:5])}")
        for other in html_pages(root):
            if other == page:
                continue
            if route in other.read_text(encoding="utf-8"):
                issues.append(f"{other.relative_to(root).as_posix()}: vuelve a enlazar o incluir {route}")
    return len(QUARANTINED), issues


def audit_match_publications(root: Path, source_root: Path) -> tuple[int, list[str]]:
    """Check the newest match page against its recorded image and result sources."""
    issues: list[str] = []
    registry_path = root / "datos/previas.json"
    if not registry_path.is_file():
        return 0, ["Falta datos/previas.json"]
    entries = json.loads(registry_path.read_text(encoding="utf-8"))
    valid_entries = []
    for index, entry in enumerate(entries):
        page_name, image_name = entry.get("pagina"), entry.get("imagen")
        if not page_name or not image_name:
            issues.append(f"datos/previas.json entrada {index}: falta página o imagen")
            continue
        page = root / page_name
        image = root / image_name
        if not page.is_file():
            issues.append(f"datos/previas.json entrada {index}: no existe {page_name}")
            continue
        if not image.is_file():
            issues.append(f"datos/previas.json entrada {index}: no existe {image_name}")
            continue
        if not entry.get("alt", "").strip():
            issues.append(f"datos/previas.json entrada {index}: la imagen no tiene alt editorial")
        if entry.get("resultado_confirmado"):
            sources = entry["resultado_confirmado"].get("fuentes", [])
            domains = {urlsplit(item.get("url", "")).hostname for item in sources if item.get("url")}
            if len(domains) < 2:
                issues.append(f"datos/previas.json entrada {index}: resultado sin dos dominios fuente")
        valid_entries.append((entry, page, image))

    if not valid_entries:
        return 0, issues
    latest, page, image = max(valid_entries, key=lambda row: row[0].get("fecha_publicacion", ""))
    latest_result = latest_result_publication(valid_entries)
    if latest_result:
        result_entry, _, result_image = latest_result
        issues.extend(audit_zaragoza_area(root, result_entry, result_image))
    source = page.read_text(encoding="utf-8")
    parser = PageMedia()
    parser.feed(source)
    article_image_found = False
    for attrs in parser.images:
        target = _site_asset(root, page, attrs.get("src", ""))
        if target == image.resolve():
            article_image_found = True
            if attrs.get("alt", "").strip() != latest.get("alt", "").strip():
                issues.append(f"{latest['pagina']}: el alt de la imagen no coincide con datos/previas.json")
    if not article_image_found:
        issues.append(f"{latest['pagina']}: no muestra la imagen principal registrada")
    expected_social = latest.get("imagen_social") or latest.get("imagen")
    expected_path = (root / expected_social).resolve()
    actual_social = any(_site_asset(root, page, value) == expected_path for value in parser.social_images)
    if not actual_social:
        issues.append(f"{latest['pagina']}: Open Graph no comparte la imagen registrada")
    try:
        from PIL import Image
        with Image.open(image) as rendered:
            expected_dimensions = (latest.get("ancho"), latest.get("alto"))
            if all(isinstance(value, int) for value in expected_dimensions) and rendered.size != expected_dimensions:
                issues.append(f"{latest['pagina']}: dimensiones declaradas {expected_dimensions}, archivo {rendered.size}")
    except Exception as error:
        issues.append(f"{latest['pagina']}: no se pudieron comprobar las dimensiones de {latest['imagen']}: {error}")
    return len(valid_entries), issues


def latest_result_publication(entries: list[tuple[dict[str, object], Path, Path]]) -> tuple[dict[str, object], Path, Path] | None:
    """Return the latest finished match; a newer upcoming preview is not a result."""
    results = [row for row in entries if isinstance(row[0].get("resultado_confirmado"), dict)]
    return max(results, key=lambda row: row[0].get("fecha_actualizacion", row[0].get("fecha_publicacion", "")), default=None)


def audit_zaragoza_area(root: Path, latest: dict[str, object], image: Path) -> list[str]:
    """Keep the area shortcuts ordered and its featured result in sync with Home."""
    issues: list[str] = []
    page = root / "zaragoza/index.html"
    if not page.is_file():
        return ["Falta la página principal de Real Zaragoza: zaragoza/index.html"]
    source = page.read_text(encoding="utf-8")
    copy = VisibleCopy()
    copy.feed(source)
    shortcuts = [link for link in copy.links if "/zaragoza/#" in link["href"]]
    expected = [
        ("/zaragoza/#zaragoza-forma", "Rendimiento por jornada"),
        ("/zaragoza/#jugador-mes", "Jugador del mes"),
    ]
    if [(link["href"], link["text"].strip()) for link in shortcuts[:2]] != expected:
        issues.append("Real Zaragoza: los accesos deben empezar por Rendimiento por jornada y Jugador del mes")
    media = PageMedia()
    media.feed(source)
    if not any(_site_asset(root, page, attrs.get("src", "")) == image.resolve()
               for attrs in media.images):
        issues.append("Real Zaragoza: falta la imagen del resultado que aparece como última publicación en Inicio")
    return issues


def audit_match_templates(source_root: Path) -> list[str]:
    issues: list[str] = []
    required = {
        "plantilla previa": source_root / "analisis/real-zaragoza/codigo/plantilla_previa.py",
        "plantilla resultado": source_root / "analisis/real-zaragoza/codigo/plantilla_resultado.py",
        "integración de resultado de liga": source_root / "analisis/real-zaragoza/codigo/resultado_redes.py",
    }
    for name, path in required.items():
        if not path.is_file():
            issues.append(f"Falta {name}: {path.relative_to(source_root)}")
    result_script = required["integración de resultado de liga"]
    if result_script.is_file() and "plantilla_resultado.generar(" not in result_script.read_text(encoding="utf-8"):
        issues.append("resultado_redes.py ya no delega el cartel principal a plantilla_resultado.generar")
    guide = source_root / "analisis/real-zaragoza/README.md"
    if not guide.is_file():
        issues.append("Falta la guía de publicación del Real Zaragoza")
    else:
        text = guide.read_text(encoding="utf-8")
        for token in ("plantilla_previa.py", "plantilla_resultado.py", "resultado_redes.py"):
            if token not in text:
                issues.append(f"La guía de publicación ya no menciona {token}")
    return issues


def audit_candidate(root: Path, source_root: Path = ROOT) -> dict[str, object]:
    root = root.resolve()
    source_root = source_root.resolve()
    errors: list[str] = []
    if not root.is_dir():
        return {"root": str(root), "ok": False, "issues": ["La carpeta candidata no existe"]}
    if not (root / ".linea2-publicada.json").is_file():
        errors.append("No se reconoce la carpeta como candidata preparada por linea2_candidata.py")

    try:
        links_ok = auditar_enlaces.audit(root)
    except SystemExit as exc:
        links_ok = False
        errors.append(f"Auditoría de enlaces: {exc}")
    except Exception as exc:  # Keep the report complete if a malformed page breaks a sub-audit.
        links_ok = False
        errors.append(f"Auditoría de enlaces no completada: {exc}")

    try:
        image_report = auditar_imagenes.audit(root)
    except Exception as exc:
        image_report = None
        errors.append(f"Auditoría de imágenes: {exc}")

    pages, name_issues = audit_names(root)
    errors.extend(name_issues)
    chart_figures, caption_issues = audit_chart_captions(root)
    errors.extend(caption_issues)
    visual_counts, visual_issues = audit_visual_records(root, source_root)
    errors.extend(visual_issues)
    quarantined_count, quarantine_issues = audit_quarantine(root)
    errors.extend(quarantine_issues)
    match_publications, match_issues = audit_match_publications(root, source_root)
    errors.extend(match_issues)
    template_issues = audit_match_templates(source_root)
    errors.extend(template_issues)

    return {
        "root": str(root),
        "source_root": str(source_root),
        "ok": links_ok and image_report is not None and not errors,
        "html_pages": pages,
        "quarantined_routes": quarantined_count,
        "match_publications": match_publications,
        "chart_figures_with_captions_checked": chart_figures,
        "visual_records": visual_counts,
        "image_budget": image_report,
        "checks": {"links_and_anchors": links_ok, "images_and_alt": image_report is not None,
                   "club_names": not name_issues, "licensed_visual_records": not visual_issues,
                   "license_quarantine": not quarantine_issues,
                   "match_template_consistency": not match_issues and not template_issues,
                   "chart_captions": not caption_issues},
        "issues": errors,
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Audita una candidata antes de darla por lista para publicar.")
    parser.add_argument("candidata", type=Path, help="carpeta local generada por herramientas/linea2_candidata.py")
    parser.add_argument("--fuentes", type=Path, default=ROOT,
                        help="repositorio fuente con los generadores y registros de recursos verificados")
    parser.add_argument("--json", dest="json_path", type=Path, help="guarda el informe en JSON")
    options = parser.parse_args(argv)
    report = audit_candidate(options.candidata, options.fuentes)
    rendered = json.dumps(report, ensure_ascii=False, indent=2)
    print(rendered)
    if options.json_path:
        options.json_path.parent.mkdir(parents=True, exist_ok=True)
        options.json_path.write_text(rendered + "\n", encoding="utf-8")
    return 0 if report["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
