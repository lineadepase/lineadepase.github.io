"""Read-only smoke audit for the public Línea de pase domain."""
from __future__ import annotations

import argparse
from concurrent.futures import ThreadPoolExecutor, as_completed
from dataclasses import dataclass
from html.parser import HTMLParser
import json
from time import perf_counter
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, urlopen
import xml.etree.ElementTree as ET


QUARANTINED_ROUTE_MARKERS = (
    "/proyectos/espana-eurocopa-redes/",
    "/proyectos/liga-f-perfiles/",
    "/proyectos/liga-f-xt/",
)
USER_AGENT = "LineaDePase-ReadOnly-Audit/1.0"
MAX_HOME_HTML_BYTES = 256 * 1024


@dataclass(frozen=True)
class FetchResult:
    status: int
    url: str
    content_type: str
    body: bytes
    elapsed_ms: float


class HomeMetadata(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.title = ""
        self.title_depth = 0
        self.h1_count = 0
        self.h1_depth = 0
        self.h1_text: list[str] = []
        self.meta: dict[tuple[str, str], str] = {}
        self.canonicals: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = {key.lower(): value or "" for key, value in attrs}
        if tag.lower() == "title":
            self.title_depth += 1
        elif tag.lower() == "h1":
            self.h1_count += 1
            self.h1_depth += 1
        elif tag.lower() == "meta":
            for key in ("name", "property"):
                if values.get(key):
                    self.meta[(key, values[key].lower())] = values.get("content", "").strip()
        elif tag.lower() == "link" and "canonical" in values.get("rel", "").lower().split():
            if values.get("href"):
                self.canonicals.append(values["href"].strip())

    def handle_endtag(self, tag: str) -> None:
        if tag.lower() == "title" and self.title_depth:
            self.title_depth -= 1
        elif tag.lower() == "h1" and self.h1_depth:
            self.h1_depth -= 1

    def handle_data(self, data: str) -> None:
        if self.title_depth:
            self.title += data.strip()
        if self.h1_depth:
            self.h1_text.append(data.strip())

    @property
    def h1(self) -> str:
        return " ".join(part for part in self.h1_text if part)


def fetch(url: str, timeout: float = 12.0) -> FetchResult:
    request = Request(url, headers={"User-Agent": USER_AGENT, "Accept": "text/html,application/xml,text/plain,*/*"})
    started = perf_counter()
    try:
        with urlopen(request, timeout=timeout) as response:
            body = response.read()
            return FetchResult(
                response.status,
                response.geturl(),
                response.headers.get("Content-Type", ""),
                body,
                (perf_counter() - started) * 1000,
            )
    except HTTPError as error:
        body = error.read()
        return FetchResult(
            error.code,
            error.geturl(),
            error.headers.get("Content-Type", ""),
            body,
            (perf_counter() - started) * 1000,
        )
    except URLError as error:
        raise RuntimeError(f"No se pudo consultar {url}: {error.reason}") from error


def _same_origin(url: str, host: str, port: int = 443) -> bool:
    parsed = urlsplit(url)
    try:
        candidate_port = parsed.port or 443
    except ValueError:
        return False
    return parsed.scheme.lower() == "https" and (parsed.hostname or "").lower() == host and candidate_port == port


def _check_routes(urls: list[str], host: str, port: int, timeout: float, workers: int, fetcher=fetch) -> list[dict[str, object]]:
    results: list[dict[str, object]] = []
    with ThreadPoolExecutor(max_workers=workers) as pool:
        futures = {pool.submit(fetcher, url, timeout): url for url in urls}
        for future in as_completed(futures):
            requested = futures[future]
            try:
                response = future.result()
                results.append({"url": requested, "status": response.status, "same_origin": _same_origin(response.url, host, port)})
            except RuntimeError as error:
                results.append({"url": requested, "status": None, "error": str(error), "same_origin": False})
    return sorted(results, key=lambda item: str(item["url"]))


def audit_domain(base_url: str, *, timeout: float = 12.0, check_routes: bool = False,
                 route_workers: int = 4, candidate_sitemap: Path | str | None = None,
                 fetcher=fetch) -> dict[str, object]:
    base = base_url.rstrip("/") + "/"
    parsed_base = urlsplit(base)
    host = (parsed_base.hostname or "").lower()
    try:
        port = parsed_base.port or 443
    except ValueError:
        port = -1
    issues: list[str] = []
    checks: dict[str, bool] = {}
    if parsed_base.scheme.lower() != "https" or not host:
        return {"base_url": base, "ok": False, "checks": {"https": False}, "issues": ["El dominio debe usar HTTPS y tener un host válido."], "metrics": {}}

    try:
        home = fetcher(base, timeout)
        sitemap = fetcher(urljoin(base, "sitemap.xml"), timeout)
        robots = fetcher(urljoin(base, "robots.txt"), timeout)
    except (RuntimeError, OSError) as error:
        return {"base_url": base, "ok": False, "checks": checks, "issues": [str(error)], "metrics": {}}

    checks["https_responses"] = all(_same_origin(item.url, host, port) for item in (home, sitemap, robots))
    checks["home_ok"] = home.status == 200 and "text/html" in home.content_type.lower()
    checks["home_html_budget"] = len(home.body) <= MAX_HOME_HTML_BYTES
    if not checks["https_responses"]:
        issues.append("Algún recurso principal redirige fuera del host HTTPS configurado.")
    if not checks["home_ok"]:
        issues.append(f"La portada respondió {home.status} con tipo {home.content_type!r}.")
    if not checks["home_html_budget"]:
        issues.append(f"El HTML inicial supera el presupuesto de {MAX_HOME_HTML_BYTES // 1024} KiB.")

    metadata = HomeMetadata()
    metadata.feed(home.body.decode("utf-8", errors="replace"))
    canonical_ok = len(metadata.canonicals) == 1 and metadata.canonicals[0].rstrip("/") == base.rstrip("/")
    checks["canonical"] = canonical_ok
    checks["title_and_description"] = bool(metadata.title.strip()) and bool(metadata.meta.get(("name", "description"), "").strip())
    checks["one_h1"] = metadata.h1_count == 1 and bool(metadata.h1.strip())
    checks["indexable_home"] = "noindex" not in metadata.meta.get(("name", "robots"), "").lower()
    og_image = metadata.meta.get(("property", "og:image"), "")
    checks["social_image_https"] = bool(og_image) and urlsplit(urljoin(base, og_image)).scheme.lower() == "https"
    if not canonical_ok:
        issues.append(f"Canonical ausente, repetido o distinto de {base}.")
    if not checks["title_and_description"]:
        issues.append("La portada debe incluir <title> y una descripción meta no vacía.")
    if not checks["one_h1"]:
        issues.append(f"Se esperaba un único H1 con texto; se encontraron {metadata.h1_count}.")
    if not checks["indexable_home"]:
        issues.append("La portada tiene la etiqueta noindex.")
    if not checks["social_image_https"]:
        issues.append("La portada no define una imagen social HTTPS.")

    urls: list[str] = []
    sitemap_status = sitemap.status == 200 and "xml" in sitemap.content_type.lower()
    if sitemap_status:
        try:
            root = ET.fromstring(sitemap.body)
            urls = [node.text.strip() for node in root.iter() if node.tag.endswith("}loc") and node.text and node.text.strip()]
        except ET.ParseError:
            sitemap_status = False
    checks["sitemap_ok"] = sitemap_status and bool(urls)
    unique_urls = len(set(urls)) == len(urls)
    checks["sitemap_unique"] = unique_urls
    same_origin_urls = all(_same_origin(url, host, port) for url in urls)
    checks["sitemap_same_origin_https"] = same_origin_urls
    quarantined = [url for url in urls if any(marker in urlsplit(url).path for marker in QUARANTINED_ROUTE_MARKERS)]
    checks["statsbomb_quarantine"] = not quarantined
    if not checks["sitemap_ok"]:
        issues.append(f"El sitemap respondió {sitemap.status}, no es XML válido o no contiene URLs.")
    if not unique_urls:
        issues.append("El sitemap contiene URLs duplicadas.")
    if not same_origin_urls:
        issues.append("El sitemap contiene URLs fuera del host HTTPS.")
    if quarantined:
        issues.append("El sitemap incluye rutas pendientes de autorización StatsBomb: " + ", ".join(quarantined))

    robots_text = robots.body.decode("utf-8", errors="replace")
    declared_sitemaps = [line.partition(":")[2].strip() for line in robots_text.splitlines()
                         if line.strip().lower().startswith("sitemap:")]
    expected_sitemap = urljoin(base, "sitemap.xml")
    checks["robots_sitemap"] = robots.status == 200 and expected_sitemap in declared_sitemaps
    if not checks["robots_sitemap"]:
        issues.append("robots.txt no declara el sitemap HTTPS esperado.")

    candidate_metrics: dict[str, object] = {}
    if candidate_sitemap is not None:
        candidate_path = Path(candidate_sitemap)
        candidate_urls: list[str] = []
        try:
            candidate_root = ET.parse(candidate_path).getroot()
            candidate_urls = [node.text.strip() for node in candidate_root.iter()
                              if node.tag.endswith("}loc") and node.text and node.text.strip()]
            candidate_routes = {urlsplit(url).path.rstrip("/") or "/" for url in candidate_urls}
            live_routes = {urlsplit(url).path.rstrip("/") or "/" for url in urls}
            missing_routes = sorted(live_routes - candidate_routes)
            candidate_https = bool(candidate_urls) and all(_same_origin(url, host, port) for url in candidate_urls)
            checks["candidate_sitemap_https"] = candidate_https
            checks["candidate_sitemap_unique"] = len(candidate_urls) == len(candidate_routes)
            checks["candidate_preserves_live_routes"] = not missing_routes
            candidate_metrics = {
                "candidate_sitemap": str(candidate_path.resolve()),
                "candidate_sitemap_urls": len(candidate_urls),
                "live_routes_missing_from_candidate": missing_routes,
            }
            if not candidate_https:
                issues.append("El sitemap de la candidata contiene URLs vacías o ajenas al host HTTPS.")
            if not checks["candidate_sitemap_unique"]:
                issues.append("El sitemap de la candidata contiene rutas duplicadas.")
            if missing_routes:
                issues.append("La candidata no conserva estas rutas públicas: " + ", ".join(missing_routes))
        except (OSError, ET.ParseError) as error:
            checks["candidate_sitemap_https"] = False
            checks["candidate_sitemap_unique"] = False
            checks["candidate_preserves_live_routes"] = False
            candidate_metrics = {"candidate_sitemap": str(candidate_path), "live_routes_missing_from_candidate": []}
            issues.append(f"No se pudo leer el sitemap de la candidata: {error}")

    route_results = _check_routes(urls, host, port, timeout, route_workers, fetcher) if check_routes and checks["sitemap_ok"] else []
    if check_routes:
        checks["sitemap_routes_200"] = len(route_results) == len(urls) and all(item.get("status") == 200 and item.get("same_origin") for item in route_results)
        if not checks["sitemap_routes_200"]:
            failures = [item for item in route_results if item.get("status") != 200 or not item.get("same_origin")]
            issues.append(f"{len(failures)} de {len(urls)} rutas del sitemap no respondieron 200 en HTTPS.")

    metrics: dict[str, object] = {
        "home_html_bytes": len(home.body),
        "home_html_budget_bytes": MAX_HOME_HTML_BYTES,
        "home_response_ms": round(home.elapsed_ms, 1),
        "sitemap_response_ms": round(sitemap.elapsed_ms, 1),
        "robots_response_ms": round(robots.elapsed_ms, 1),
        "sitemap_urls": len(urls),
        "quarantined_statsbomb_urls": len(quarantined),
        "title": metadata.title.strip(),
        "h1": metadata.h1.strip(),
        "og_image": urljoin(base, og_image) if og_image else "",
    }
    metrics.update(candidate_metrics)
    if check_routes:
        metrics["route_results"] = route_results
    return {"base_url": base, "ok": all(checks.values()), "checks": checks, "metrics": metrics, "issues": issues}


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Audita por HTTP el dominio público sin modificarlo.")
    parser.add_argument("dominio", nargs="?", default="https://lineadepase.com/", help="origen HTTPS del sitio")
    parser.add_argument("--timeout", type=float, default=12.0, help="tiempo máximo por petición")
    parser.add_argument("--rutas", action="store_true", help="comprueba también cada URL del sitemap")
    parser.add_argument("--candidata", type=Path, help="directorio local con el sitemap.xml de la candidata; comprueba que conserve todas las rutas actuales")
    parser.add_argument("--hilos", type=int, default=4, help="peticiones simultáneas al comprobar rutas (1–8)")
    parser.add_argument("--json", dest="json_path", help="guarda el resultado completo en un archivo JSON")
    options = parser.parse_args(argv)
    if options.timeout <= 0 or not 1 <= options.hilos <= 8:
        parser.error("--timeout debe ser positivo y --hilos debe estar entre 1 y 8.")
    report = audit_domain(options.dominio, timeout=options.timeout, check_routes=options.rutas,
                          route_workers=options.hilos,
                          candidate_sitemap=options.candidata / "sitemap.xml" if options.candidata else None)
    if options.json_path:
        with open(options.json_path, "w", encoding="utf-8") as output:
            json.dump(report, output, ensure_ascii=False, indent=2)
            output.write("\n")
    print(f"Dominio: {report['base_url']}")
    metrics = report.get("metrics", {})
    if metrics:
        print(f"Portada: {metrics['home_html_bytes']} bytes · {metrics['home_response_ms']} ms · {metrics['sitemap_urls']} URLs en sitemap")
        print(f"H1: {metrics['h1']}")
        print(f"Rutas StatsBomb en sitemap: {metrics['quarantined_statsbomb_urls']}")
    for name, passed in report.get("checks", {}).items():
        print(f"{'OK' if passed else 'FALLO'} · {name}")
    for issue in report.get("issues", []):
        print(f"REVISAR · {issue}")
    if options.json_path:
        print(f"Informe JSON: {options.json_path}")
    return 0 if report["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
