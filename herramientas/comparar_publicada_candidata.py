"""Compare live sitemap pages with a local Línea de Pase candidate.

This read-only audit downloads publicly available HTML and reports route
coverage and main-content token coverage. It is a useful triage, not a
semantic/editorial certification.
"""
from __future__ import annotations

from collections import Counter
from concurrent.futures import ThreadPoolExecutor, as_completed
from html.parser import HTMLParser
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import unquote, urljoin, urlsplit
from urllib.request import Request, urlopen
import argparse
import re
import unicodedata
import xml.etree.ElementTree as ET


SITE = "https://lineadepase.com"
SKIP = {"script", "style", "svg", "noscript", "template"}
BLOCKS = {"h1", "h2", "h3", "h4", "p", "li", "figcaption", "blockquote", "dt", "dd"}


class MainContent(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.main_depth = 0
        self.found_main = False
        self.skip_depth = 0
        self.words: list[str] = []
        self.internal_links: list[str] = []
        self.images: list[str] = []
        self._tag_stack: list[str] = []
        self._block_stack: list[tuple[str, list[str]]] = []
        self.content_blocks: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attrs = dict(attrs)
        self._tag_stack.append(tag)
        if self.skip_depth:
            self.skip_depth += 1
            return
        if tag in SKIP:
            self.skip_depth = 1
            return
        if tag == "main":
            self.main_depth += 1
            self.found_main = True
        if self.main_depth and tag == "a" and attrs.get("href"):
            self.internal_links.append(attrs["href"] or "")
        if self.main_depth and tag == "img" and attrs.get("src"):
            self.images.append(attrs["src"] or "")
        if self.main_depth and tag in BLOCKS:
            self._block_stack.append((tag, []))

    def handle_endtag(self, tag: str) -> None:
        if self.skip_depth:
            self.skip_depth -= 1
        elif tag == "main" and self.main_depth:
            self.main_depth -= 1
        if not self.skip_depth and self._block_stack and self._block_stack[-1][0] == tag:
            _, parts = self._block_stack.pop()
            block = " ".join(" ".join(parts).split())
            if block:
                self.content_blocks.append(block)
        if self._tag_stack:
            self._tag_stack.pop()

    def handle_data(self, data: str) -> None:
        if not self.skip_depth and (self.main_depth or not self.found_main):
            self.words.append(data)
            for _, parts in self._block_stack:
                parts.append(data)

    def handle_startendtag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        self.handle_starttag(tag, attrs)
        self.handle_endtag(tag)


def get_page(url: str) -> tuple[str | None, str | None]:
    request = Request(url, headers={"User-Agent": "LineaDePase-ContentAudit/1.0"})
    try:
        with urlopen(request, timeout=25) as response:
            if response.status != 200:
                return None, f"HTTP {response.status}"
            return response.read().decode("utf-8", "replace"), None
    except (HTTPError, URLError, TimeoutError, OSError) as exc:
        return None, f"{type(exc).__name__}: {exc}"


def words(text: str) -> Counter[str]:
    normalized = unicodedata.normalize("NFKD", text.lower())
    normalized = "".join(c for c in normalized if not unicodedata.combining(c))
    return Counter(re.findall(r"[a-z0-9]+", normalized))


def extract_detail(html: str) -> tuple[str, list[str], list[str], list[str]]:
    parser = MainContent()
    parser.feed(html)
    return " ".join(parser.words), parser.internal_links, parser.images, parser.content_blocks


def extract(html: str) -> tuple[str, list[str], list[str]]:
    text, links, images, _ = extract_detail(html)
    return text, links, images


def local_page(candidate: Path, url: str) -> Path:
    route = unquote(urlsplit(url).path).lstrip("/")
    path = candidate / route
    if not route or not Path(route).suffix:
        path /= "index.html"
    return path


def audit(candidate: Path, report: Path) -> int:
    sitemap, error = get_page(urljoin(SITE, "/sitemap.xml"))
    if error or sitemap is None:
        raise RuntimeError(f"No se pudo leer el sitemap público: {error}")
    root = ET.fromstring(sitemap)
    urls = [node.text for node in root.iter() if node.tag.endswith("}loc") and node.text]
    fetched: dict[str, tuple[str | None, str | None]] = {}
    with ThreadPoolExecutor(max_workers=8) as pool:
        jobs = {pool.submit(get_page, url): url for url in urls}
        for job in as_completed(jobs):
            fetched[jobs[job]] = job.result()

    rows = []
    missing = []
    low_coverage = []
    failed = []
    old_words_total = new_words_total = 0
    for url in urls:
        page = local_page(candidate, url)
        live_html, fetch_error = fetched[url]
        if fetch_error or live_html is None:
            failed.append((url, fetch_error or "sin contenido"))
            continue
        live_text, live_links, live_images = extract(live_html)
        if not page.is_file():
            missing.append(url)
            rows.append((url, "FALTA", len(words(live_text)), 0, 0, len(live_links), 0, len(live_images), 0))
            continue
        candidate_html = page.read_text(encoding="utf-8", errors="replace")
        candidate_text, candidate_links, candidate_images = extract(candidate_html)
        old_count, new_count = words(live_text), words(candidate_text)
        old_total, new_total = sum(old_count.values()), sum(new_count.values())
        retained = sum(min(count, new_count[token]) for token, count in old_count.items())
        coverage = retained / old_total if old_total else 1.0
        old_words_total += old_total
        new_words_total += new_total
        if coverage < 0.86 or (old_total > 80 and new_total < old_total * 0.72):
            low_coverage.append((url, coverage, old_total, new_total))
        rows.append((url, "OK", old_total, new_total, coverage, len(live_links), len(candidate_links), len(live_images), len(candidate_images)))

    output = [
        "# Comparativa de contenidos: web pública y Línea de Pase 2.0",
        "",
        "Auditoría de solo lectura generada con `python herramientas/comparar_publicada_candidata.py --candidata RUTA --informe RUTA`.",
        "El recuento de palabras y su cobertura sirve para localizar posibles pérdidas; no prueba por sí solo que el significado o la vigencia editorial sean equivalentes.",
        "",
        f"- Sitio consultado: {SITE}",
        f"- Rutas del sitemap público examinadas: **{len(urls)}**",
        f"- Rutas no disponibles en la candidata: **{len(missing)}**",
        f"- Páginas públicas que no pudieron descargarse: **{len(failed)}**",
        f"- Palabras visibles dentro de `main`: pública **{old_words_total:,}**, candidata **{new_words_total:,}** en rutas coincidentes.",
        "",
        "## Rutas con menor cobertura textual: requieren cotejo manual",
        "",
    ]
    if low_coverage:
        output.append("| Ruta | Cobertura de palabras públicas | Pública | 2.0 |")
        output.append("|---|---:|---:|---:|")
        output.extend(f"| `{urlsplit(url).path}` | {coverage:.0%} | {old} | {new} |" for url, coverage, old, new in low_coverage)
    else:
        output.append("No se detectaron páginas bajo los umbrales de alerta automatizados.")
    output.extend(["", "## Todas las rutas", "", "| Ruta | Estado | Palabras pública/2.0 | Cobertura | Enlaces en main pública/2.0 | Imágenes pública/2.0 |", "|---|---|---:|---:|---:|---:|"])
    for url, status, old, new, coverage, old_links, new_links, old_imgs, new_imgs in rows:
        cov = f"{coverage:.0%}" if isinstance(coverage, float) else "—"
        output.append(f"| `{urlsplit(url).path or '/'}` | {status} | {old}/{new} | {cov} | {old_links}/{new_links} | {old_imgs}/{new_imgs} |")
    if missing:
        output.extend(["", "## Rutas que faltan", "", *[f"- {url}" for url in missing]])
    if failed:
        output.extend(["", "## Páginas públicas sin respuesta", "", *[f"- {url}: {reason}" for url, reason in failed]])
    output.extend(["", "## Criterio de interpretación", "", "La candidata debe conservar las rutas publicadas y el contenido sustancial. Las diferencias de redacción, navegación, fechas, resultados o elementos editoriales marcados con cobertura baja necesitan cotejo humano antes de concluir que son pérdidas o mejoras. La auditoría no cambia ni publica la web.", ""])
    report.parent.mkdir(parents=True, exist_ok=True)
    report.write_text("\n".join(output), encoding="utf-8")
    print(f"Rutas públicas: {len(urls)} · faltantes en candidata: {len(missing)} · fallos de lectura: {len(failed)} · alertas de cobertura: {len(low_coverage)}")
    print(f"Informe: {report}")
    return 1 if missing or failed else 0


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--candidata", type=Path, required=True)
    parser.add_argument("--informe", type=Path, required=True)
    args = parser.parse_args()
    raise SystemExit(audit(args.candidata.resolve(), args.informe.resolve()))


if __name__ == "__main__":
    main()
