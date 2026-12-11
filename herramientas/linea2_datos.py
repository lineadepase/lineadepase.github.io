"""Contrasta resultados, cobertura y procedencia local sin completar cifras."""
import csv
import hashlib
from datetime import date
import json
from pathlib import Path
from pathlib import PurePosixPath


def freshness(cutoff, today=None):
    """Clasifica la antigüedad del corte respecto a la fecha de construcción."""
    cutoff_date = date.fromisoformat(cutoff)
    checked_on = today or date.today()
    age = (checked_on - cutoff_date).days
    if age < 0:
        return {'corte': cutoff, 'revision': checked_on.isoformat(), 'dias': age,
                'estado': 'fecha_futura', 'aviso': 'El corte es posterior a la fecha de revisión; comprueba la fecha del equipo.'}
    if age <= 3:
        state, message = 'reciente', 'Corte reciente.'
    elif age <= 7:
        state, message = 'revisar', 'Conviene comprobar y actualizar los datos tras el siguiente encuentro.'
    else:
        state, message = 'desactualizado', 'Actualización pendiente: comprueba los resultados posteriores al corte antes de reutilizar el panel.'
    return {'corte': cutoff, 'revision': checked_on.isoformat(), 'dias': age,
            'estado': state, 'aviso': message}


def audit_museum_rights(root):
    """Comprueba procedencia, rutas seguras e integridad de las imágenes del Museo."""
    manifest_path = root / 'documentacion/museo-imagenes.json'
    registry = json.loads(manifest_path.read_text(encoding='utf-8'))
    errors = []
    seen = set()
    root_resolved = root.resolve()
    for item in registry.get('imagenes', []):
        image_id = item.get('id', '(sin id)')
        if image_id in seen:
            errors.append(f'{image_id}: id duplicado')
        seen.add(image_id)
        for field in ('titulo', 'autor', 'licencia', 'alcance', 'adaptacion'):
            if not item.get(field):
                errors.append(f'{image_id}: falta {field}')
        if not item.get('fuente', '').startswith('https://'):
            errors.append(f'{image_id}: fuente no HTTPS')
        if item.get('licencia', '').startswith('CC BY') and not item.get('licencia_url', '').startswith('https://'):
            errors.append(f'{image_id}: falta enlace de licencia')
        for field, checksum_field in (('archivo_original', 'sha256_original'),
                                      ('archivo_web', 'sha256_web')):
            relative_path = item.get(field, '')
            if not isinstance(relative_path, str) or not relative_path:
                errors.append(f'{image_id}: ruta insegura en {field}')
                continue
            path = PurePosixPath(relative_path)
            if path.is_absolute() or '..' in path.parts:
                errors.append(f'{image_id}: ruta insegura en {field}')
                continue
            file_path = (root / Path(*path.parts)).resolve()
            try:
                file_path.relative_to(root_resolved)
            except ValueError:
                errors.append(f'{image_id}: ruta fuera del proyecto en {field}')
                continue
            if not file_path.is_file():
                errors.append(f'{image_id}: falta {field}')
                continue
            expected = item.get(checksum_field, '')
            if not isinstance(expected, str) or len(expected) != 64 or any(char not in '0123456789abcdef' for char in expected):
                errors.append(f'{image_id}: falta o no es válida {checksum_field}')
            else:
                content = file_path.read_bytes()
                # Git may check SVG text out with CRLF on Windows and LF on Linux.
                if file_path.suffix.lower() == '.svg':
                    content = content.replace(b'\r\n', b'\n')
                actual = hashlib.sha256(content).hexdigest()
                if actual != expected:
                    errors.append(f'{image_id}: {checksum_field} no coincide con el archivo')
    if not registry.get('imagenes'):
        errors.append('El registro del Museo no contiene imágenes')
    return {'imagenes': len(registry.get('imagenes', [])), 'errores': errors}


def audit(root, today=None):
    data = json.loads((root / 'datos/zaragoza.json').read_text(encoding='utf-8'))
    group = json.loads((root / 'datos/comparador-grupo2.json').read_text(encoding='utf-8'))
    folder = root / 'analisis/real-zaragoza/datos/entrada'
    with (folder / 'partidos.csv').open(encoding='utf-8-sig', newline='') as stream:
        source = {int(row['jornada']): row for row in csv.DictReader(stream) if row['competicion'] == 'Primera Federación'}
    with (folder / 'estadisticas.csv').open(encoding='utf-8-sig', newline='') as stream:
        statistics = {(row['partido_id'],row['metrica']):row for row in csv.DictReader(stream) if row['periodo']=='Partido' and row['calidad']=='ok'}
    with (folder / 'tiros.csv').open(encoding='utf-8-sig', newline='') as stream:
        shots = {row['partido_id']:row for row in csv.DictReader(stream)}
    errors, rows = [], []
    seen = set()
    for match in data['partidos']:
        number = match['jornada']
        if number in seen:
            errors.append(f'Jornada duplicada: {number}')
        seen.add(number)
        original = source.get(number)
        if not original:
            errors.append(f'J{number}: sin procedencia local')
            continue
        for field in ['fecha', 'rival', 'sede']:
            if match[field] != original[field]:
                errors.append(f'J{number}: discrepancia en {field}')
        for field in ['goles_favor', 'goles_contra']:
            if type(match[field]) is not int or match[field] < 0 or match[field] != int(original[field]):
                errors.append(f'J{number}: marcador inconsistente')
        if date.fromisoformat(match['fecha']) > date.fromisoformat(data['corte']):
            errors.append(f'J{number}: fecha posterior al corte')
        if not original['fuente_url'].startswith('https://'):
            errors.append(f'J{number}: falta URL de fuente')
        if match.get('completo') is True:
            for field in ['tiros_zaragoza', 'tiros_rival', 'posesion_pct']:
                value = match.get(field)
                if not isinstance(value, (float, int)) or isinstance(value, bool) or value < 0:
                    errors.append(f'J{number}: ficha completa sin {field} válido')
            shot_source=shots.get(original['partido_id'])
            if not shot_source or shot_source.get('completo')!='si' or not shot_source.get('fuente_url','').startswith('https://'):
                errors.append(f'J{number}: falta ficha de tiros completa con fuente')
            else:
                for field in ['tiros_zaragoza','tiros_rival','posesion_pct']:
                    if match.get(field)!=float(shot_source[field]):
                        errors.append(f'J{number}: {field} no coincide con tiros.csv')
            for field,metric,column in [('tiros_zaragoza','tiros','zaragoza'),('tiros_rival','tiros','valor_rival'),('posesion_pct','posesion_pct','zaragoza')]:
                record=statistics.get((original['partido_id'],metric))
                if record and match.get(field)!=float(record[column]):
                    errors.append(f'J{number}: {field} difiere de estadisticas.csv')
            if isinstance(match.get('posesion_pct'),(int,float)) and match['posesion_pct'] > 100:
                errors.append(f'J{number}: posesión fuera de rango')
        rows.append({'jornada': number, 'fecha': match['fecha'], 'rival': match['rival'],
                     'fuente': original['fuente_url'], 'metricas_validadas': match.get('completo') is True})
    if set(source) != seen:
        errors.append('El conjunto de jornadas de origen no coincide con el JSON')
    current_freshness = freshness(data['corte'], today)
    if current_freshness['estado'] == 'fecha_futura':
        errors.append(current_freshness['aviso'])
    return {'corte_zaragoza': data['corte'], 'corte_grupo': group['fecha'],
            'jornada_zaragoza': data['jornada'], 'jornada_grupo': group['jornada'],
            'resultados': len(rows), 'fichas_completas': sum(r['metricas_validadas'] for r in rows),
            'fichas_pendientes': [r['jornada'] for r in rows if not r['metricas_validadas']],
            'vigencia': current_freshness,
            'alcance': 'Consistencia con archivos de origen locales; no certifica todas las fuentes externas ni actualiza el corte.',
            'errores': errors, 'jornadas': rows}


if __name__ == '__main__':
    root = Path(__file__).resolve().parents[1]
    result = audit(root)
    rights = audit_museum_rights(root)
    (root / 'documentacion/linea2-revision-datos.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(json.dumps({k: v for k, v in result.items() if k != 'jornadas'}, ensure_ascii=False))
    print(json.dumps({'registro_derechos_museo': rights}, ensure_ascii=False))
    raise SystemExit(bool(result['errores'] or rights['errores']))


def coverage_note(data, group):
    from html import escape
    from cortes import nota_corte_grupo
    available = sum(m.get('completo') is True for m in data['partidos'])
    note = nota_corte_grupo(group['jornada'],group['fecha'],data['jornada'],data['corte'])
    return '<aside class="catalogue-note" aria-label="Cobertura y cortes de los datos"><h3>Antes de comparar</h3><p>'+escape(note)+'</p><p>'+str(available)+' fichas estadísticas completas de '+str(len(data['partidos']))+' resultados. Las demás siguen pendientes y no aportan valores a las medias.</p><a href="../datos-en-revision/">Revisar discrepancias y fuentes →</a></aside>'
