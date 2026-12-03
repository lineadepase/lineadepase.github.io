"""Registra de forma segura un resultado final de Copa con fuentes verificables.

Recibe un JSON revisado por una persona; no raspa páginas ni publica cambios.
"""
from __future__ import annotations

import argparse
from datetime import date
import json
from pathlib import Path
import tempfile
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
DESTINATION = Path('datos/copa/2026-27.json')
ALLOWED_DOMAINS = {'realzaragoza.com', 'burgoscf.es', 'rfef.es', 'laliga.com'}


def _official_https(url: str) -> str:
    parsed = urlparse(url)
    host = (parsed.hostname or '').lower()
    domain = next((domain for domain in ALLOWED_DOMAINS
                   if host == domain or host.endswith('.' + domain)), None)
    if parsed.scheme != 'https' or domain is None:
        raise ValueError(f'La fuente no es una página HTTPS oficial admitida: {url}')
    return domain


def validate(record: dict, today: date | None = None) -> dict:
    """Valida el partido previsto sin convertir una previa en resultado."""
    if record.get('estado') != 'finalizado':
        raise ValueError('El partido debe constar como finalizado; una previa o programación no vale.')
    if record.get('competicion') != 'Copa del Rey':
        raise ValueError('Este registro está reservado a la Copa del Rey.')
    if record.get('local') != 'Real Zaragoza' or record.get('visitante') != 'Burgos CF':
        raise ValueError('El partido no coincide con Real Zaragoza–Burgos CF.')
    day = date.fromisoformat(record.get('fecha', ''))
    if day > (today or date.today()):
        raise ValueError('La fecha del partido es futura; no se puede registrar un marcador.')
    for key in ('goles_local', 'goles_visitante'):
        value = record.get(key)
        if type(value) is not int or value < 0:
            raise ValueError(f'{key} debe ser un entero no negativo confirmado.')
    sources = record.get('fuentes', [])
    if len(sources) < 2:
        raise ValueError('Se requieren al menos dos fuentes oficiales independientes.')
    hosts = {_official_https(url) for url in sources}
    if len(hosts) < 2:
        raise ValueError('Las dos comprobaciones deben proceder de dominios independientes.')
    return {
        'partido': 'real-zaragoza-burgos-copa-2026-12-03',
        'fecha': day.isoformat(), 'competicion': 'Copa del Rey',
        'estado': 'finalizado', 'local': 'Real Zaragoza', 'visitante': 'Burgos CF',
        'goles_local': record['goles_local'], 'goles_visitante': record['goles_visitante'],
        'fuentes': sources,
        'verificado_en': (today or date.today()).isoformat(),
    }


def store_result(record: dict, root: Path = ROOT, today: date | None = None) -> Path:
    """Valida primero y después escribe el archivo de Copa de forma atómica."""
    clean = validate(record, today=today)
    destination = root / DESTINATION
    destination.parent.mkdir(parents=True, exist_ok=True)
    results = []
    if destination.exists():
        results = json.loads(destination.read_text(encoding='utf-8')).get('partidos', [])
    existing = [row for row in results if row.get('partido') == clean['partido']]
    if existing and existing[-1] != clean:
        raise ValueError('Ya existe una ficha distinta para este partido; requiere revisión manual.')
    if not existing:
        results.append(clean)
    payload = json.dumps({'competicion': 'Copa del Rey', 'temporada': '2026/27',
                          'partidos': results}, ensure_ascii=False, indent=2) + '\n'
    with tempfile.NamedTemporaryFile('w', encoding='utf-8', newline='\n',
                                     dir=destination.parent, delete=False) as stream:
        temporary = Path(stream.name)
        stream.write(payload)
    temporary.replace(destination)
    return destination


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('json', type=Path, help='Ficha JSON confirmada con marcador final y dos fuentes oficiales')
    args = parser.parse_args(argv)
    try:
        record = json.loads(args.json.read_text(encoding='utf-8'))
        destination = store_result(record)
    except (OSError, ValueError, json.JSONDecodeError) as exc:
        parser.exit(1, f'No se registró ningún resultado: {exc}\n')
    print(f'Resultado de Copa registrado en {destination.relative_to(ROOT)}. Regenera la candidata y revisa cambios.')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
