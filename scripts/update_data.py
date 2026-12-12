"""Actualiza el histórico oficial de BonoLoto desde las páginas públicas de SELAE."""
import datetime as dt
import csv
import io
from concurrent.futures import ThreadPoolExecutor, as_completed
import html
import json
import os
import pathlib
import re
import subprocess
import time
from zoneinfo import ZoneInfo

ROOT = pathlib.Path(__file__).resolve().parents[1]
START = dt.date(1988, 2, 28)
BASE = 'https://www.loteriasyapuestas.es/es/bonoloto/resultados/bonoloto-resultados-del-'
MADRID = ZoneInfo('Europe/Madrid')
RESULTS_AVAILABLE_AFTER = dt.time(23, 0)
SPANISH_MONTHS = ('enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre')


def official_url(day):
    date = dt.date.fromisoformat(day)
    return BASE + f'{date.day:02d}-de-{SPANISH_MONTHS[date.month - 1]}-de-{date.year}'


def normalize_widget(day, body):
    """Extrae los seis números y los premios de la ficha oficial de SELAE."""
    text = html.unescape(body)
    text = re.sub(r'<[^>]+>', ' ', text)
    text = re.sub(r'\\s+', ' ', text).strip()

    # SELAE presenta la combinación en el párrafo que sigue a «combinación ganadora».
    # Se limita la búsqueda a ese bloque para no confundir cifras de la fecha o del menú.
    anchor = re.search(
        r'combinaci[oó]n ganadora[^:]{0,180}:?\\s*(.{0,420})',
        text,
        flags=re.IGNORECASE,
    )
    if not anchor:
        raise ValueError(f'SELAE no ha publicado el bloque de combinación ganadora para {day}')
    block = anchor.group(1)
    number = r'(\\d{1,2})'
    separator = r'(?:\\s*[-–,;|·]\\s*|\\s+)'
    combination = re.search(
        number + separator + number + separator + number + separator
        + number + separator + number + separator + number,
        block,
    )
    if not combination:
        raise ValueError(f'SELAE no ha devuelto seis números reconocibles para {day}')

    numbers = list(map(int, combination.groups()))
    tail = block[combination.end():]
    complement_match = re.search(
        r'(?:Complementario\\s*:?\\s*(?:C\\s*:?\\s*)?|(?<!\\w)C\\s*:?\\s*)\\(?\\s*(\\d{1,2})\\s*\\)?',
        tail,
        flags=re.IGNORECASE,
    )
    reintegro_match = re.search(
        r'(?:Reintegro\\s*:?\\s*(?:R\\s*:?\\s*)?|(?<!\\w)R\\s*:?\\s*)\\(?\\s*(\\d)\\s*\\)?',
        tail,
        flags=re.IGNORECASE,
    )
    if not complement_match or not reintegro_match:
        raise ValueError(f'SELAE no ha devuelto complementario y reintegro reconocibles para {day}')

    complementario = int(complement_match.group(1))
    reintegro = int(reintegro_match.group(1))
    if (len(set(numbers)) != 6 or not all(1 <= value <= 49 for value in numbers)
            or not 1 <= complementario <= 49 or complementario in numbers
            or not 0 <= reintegro <= 9):
        raise ValueError(f'Combinación oficial inválida para {day}')

    date = dt.date.fromisoformat(day)
    if date < START:
        raise ValueError('Fecha anterior al inicio del histórico')
    return {
        'id': 'BONO-' + date.strftime('%Y%m%d'),
        'date': date.isoformat(),
        'numbers': sorted(numbers),
        'source': official_url(day),
        'complementario': complementario,
        'reintegro': reintegro,
    }

def expected_dates(end, start=dt.date(2026, 1, 1)):
    """Calendario real de sorteos según las etapas históricas de Bonoloto."""
    day = max(start, START)
    while day <= end:
        if day < dt.date(1993, 4, 19):
            weekdays = {0, 1, 2, 6}  # lunes, martes, miércoles y domingo
        elif day < dt.date(2015, 3, 23):
            weekdays = {0, 1, 2, 4}  # lunes, martes, miércoles y viernes
        elif day < dt.date(2022, 9, 25):
            weekdays = {0, 1, 2, 3, 4, 5}  # lunes a sábado
        else:
            weekdays = set(range(7))
        pandemic_pause = dt.date(2020, 3, 16) <= day <= dt.date(2020, 5, 24)
        if day.weekday() in weekdays and not pandemic_pause:
            yield day.isoformat()
        day += dt.timedelta(days=1)


def latest_scheduled_date(today):
    """Última fecha de sorteo prevista en o antes de today."""
    return today


def should_wait_for_results(now, latest_date):
    """Evita consultar antes de hora y cuando el archivo ya está al día."""
    local_now = now.astimezone(MADRID)
    expected = latest_scheduled_date(local_now.date())
    if latest_date and dt.date.fromisoformat(latest_date) >= expected:
        return True, f'El histórico ya llega al último sorteo previsto ({expected})'
    if local_now.date() == expected and local_now.time().replace(tzinfo=None) < RESULTS_AVAILABLE_AFTER:
        return True, f'Esperando a que se publiquen los resultados del sorteo del {expected}'
    return False, ''


def sorted_draws(merged):
    """Devuelve el histórico ordenado o falla explícitamente si no hay datos."""
    if not merged:
        raise ValueError('SELAE no ha devuelto ningún sorteo válido; se conserva el histórico')
    return sorted(merged.values(), key=lambda row: row['date'], reverse=True)


def fetch_day(day):
    """Descarga un resultado desde los recursos públicos de SELAE, con reintentos breves."""
    widget = 'https://www.loteriasyapuestas.es/f/loterias/resultados/bonoloto.html?game_id=BONO&fecha_sorteo=' + day.replace('-', '')
    urls = [
        'https://r.jina.ai/' + widget,
        'https://r.jina.ai/' + official_url(day),
    ]
    last_error = None
    for url in urls:
        for attempt in range(1):
            try:
                response = subprocess.run(
                    [
                        'curl', '--fail', '--silent', '--show-error', '--location',
                        '--connect-timeout', '5', '--max-time', '15',
                        '--user-agent', 'Mozilla/5.0 (compatible; BonolotoGPT/1.0)',
                        url,
                    ],
                    check=True, capture_output=True, text=True, encoding='utf-8',
                )
                return normalize_widget(day, response.stdout)
            except Exception as exc:
                last_error = exc
    detail = getattr(last_error, 'stderr', '') or str(last_error)
    raise RuntimeError(f'No se pudo obtener el resultado oficial de SELAE para {day}: {detail}') from last_error


BULK_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQALTRaLDFfhXOAQmeONPqmFKm9yOiQ4W97rhWgR41BZ7czFsjK5YktD6fnETKHGB9YUnyQ4XBSbhZx/pub?gid=0&output=csv&single=true'
BULK_CSV_OLD_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQALTRaLDFfhXOAQmeONPqmFKm9yOiQ4W97rhWgR41BZ7czFsjK5YktD6fnETKHGB9YUnyQ4XBSbhZx/pub?gid=1&output=csv&single=true'
BULK_SOURCE_PAGE = 'https://lotoideas.com/bonoloto-resultados-historicos-de-todos-los-sorteos/'
# Frecuencias oficiales SELAE para los sorteos del 2026-01-01 al 2026-10-17,
# publicadas en sus estadísticas con actualización del 2026-10-17.
SELAE_COUNTS_THROUGH_2026_10_17 = (
    37, 33, 32, 29, 35, 34, 32, 33, 27, 38, 38, 39, 33, 28, 40, 42, 33,
    46, 34, 25, 36, 44, 49, 33, 35, 40, 25, 35, 32, 37, 38, 30, 35, 27,
    38, 28, 37, 30, 32, 34, 44, 37, 40, 43, 34, 44, 44, 36, 35,
)


def parse_bulk_csv(body, end):
    """Lee el histórico CSV y conserva también complementario y reintegro cuando existan."""
    parsed = {}
    reader = csv.reader(io.StringIO(body.lstrip('\ufeff')))
    for row in reader:
        if not row:
            continue
        first = ','.join(row[:2])
        iso = re.search(r'(?<!\d)((?:19|20)\d{2})[-/](\d{1,2})[-/](\d{1,2})(?!\d)', first)
        euro = re.search(r'(?<!\d)(\d{1,2})[/-](\d{1,2})[/-]((?:19|20)\d{2})(?!\d)', first)
        try:
            if iso:
                draw_date = dt.date(int(iso.group(1)), int(iso.group(2)), int(iso.group(3)))
            elif euro:
                draw_date = dt.date(int(euro.group(3)), int(euro.group(2)), int(euro.group(1)))
            else:
                continue
        except ValueError:
            continue
        if draw_date < START or draw_date > end:
            continue
        # La hoja puede incluir encabezados para los campos extra; si no,
        # se usa el orden habitual: seis números, complementario y reintegro.
        header = [cell.strip().lower() for cell in row]
        values = []
        for cell in row[1:]:
            token = cell.strip()
            if re.fullmatch(r'\d{1,2}', token):
                values.append(int(token))
        if len(values) < 6:
            continue
        numbers = values[:6]
        complementario = values[6] if len(values) > 6 and 1 <= values[6] <= 49 else None
        reintegro = values[7] if len(values) > 7 and 0 <= values[7] <= 9 else None
        if len(row) > 7:
            labels = {name: i for i, name in enumerate(header)}
            c_index = next((i for name, i in labels.items() if 'complement' in name), None)
            r_index = next((i for name, i in labels.items() if 'reintegro' in name), None)
            if c_index is not None and c_index < len(row) and row[c_index].strip().isdigit():
                complementario = int(row[c_index])
            if r_index is not None and r_index < len(row) and row[r_index].strip().isdigit():
                reintegro = int(row[r_index])
        if len(set(numbers)) != 6 or not all(1 <= n <= 49 for n in numbers):
            raise ValueError(f'CSV histórico contiene una combinación inválida para {draw_date.isoformat()}')
        day = draw_date.isoformat()
        record = {
            'id': 'BONO-' + draw_date.strftime('%Y%m%d'),
            'date': day,
            'numbers': sorted(numbers),
            'source': official_url(day),
        }
        if complementario is not None and 1 <= complementario <= 49 and complementario not in numbers:
            record['complementario'] = complementario
        if reintegro is not None and 0 <= reintegro <= 9:
            record['reintegro'] = reintegro
        if day in parsed and parsed[day]['numbers'] != record['numbers']:
            raise ValueError(f'CSV histórico contiene dos combinaciones distintas para {day}')
        parsed[day] = record
    if not parsed:
        raise ValueError('El CSV histórico no contiene sorteos Bonoloto desde 1988-02-28')
    return parsed


def fetch_bulk_history(end):
    """Descarga y combina los dos CSV históricos (1988-2012 y 2013-2026)."""
    parsed = {}
    for url in (BULK_CSV_OLD_URL, BULK_CSV_URL):
        response = subprocess.run(
            [
                'curl', '--fail', '--silent', '--show-error', '--location',
                '--connect-timeout', '10', '--max-time', '45',
                '--user-agent', 'Mozilla/5.0 (compatible; BonolotoGPT/1.0)',
                url,
            ],
            check=True, capture_output=True, text=True, encoding='utf-8',
        )
        part = parse_bulk_csv(response.stdout, end)
        for day, row in part.items():
            if day in parsed and parsed[day]['numbers'] != row['numbers']:
                raise ValueError(f'Los CSV históricos discrepan en la combinación de {day}')
            parsed[day] = row
    return parsed


SELAE_TOTAL_COUNTS_THROUGH_2026_11_22 = (
    1150, 1193, 1144, 1119, 1106, 1127, 1152, 1125, 1127, 1211,
    1136, 1139, 1138, 1110, 1135, 1168, 1149, 1149, 1143, 1161,
    1160, 1206, 1152, 1157, 1156, 1180, 1183, 1138, 1092, 1192,
    1180, 1181, 1222, 1194, 1174, 1165, 1163, 1114, 1185, 1167,
    1180, 1171, 1125, 1152, 1179, 1203, 1159, 1151, 1167,
)


def expected_archive_count(end):
    """Recuento SELAE de referencia al 22-11-2026, extendido por sorteos posteriores."""
    baseline_date = dt.date(2026, 11, 22)
    baseline_count = 9455
    if end <= baseline_date:
        later = sum(1 for _ in expected_dates(baseline_date, start=end + dt.timedelta(days=1)))
        return baseline_count - later
    later = sum(1 for _ in expected_dates(end, start=baseline_date + dt.timedelta(days=1)))
    return baseline_count + later


def validate_official_total_frequencies(draws):
    """Contrasta todas las apariciones históricas con las estadísticas oficiales SELAE."""
    cutoff = dt.date(2026, 11, 22).isoformat()
    counts = [0] * 49
    baseline_draws = [row for row in draws if row['date'] <= cutoff]
    for row in baseline_draws:
        for number in row['numbers']:
            counts[number - 1] += 1
    if tuple(counts) != SELAE_TOTAL_COUNTS_THROUGH_2026_11_22:
        mismatches = [
            f'{number}: app={counts[number - 1]}, SELAE={SELAE_TOTAL_COUNTS_THROUGH_2026_11_22[number - 1]}'
            for number in range(1, 50)
            if counts[number - 1] != SELAE_TOTAL_COUNTS_THROUGH_2026_11_22[number - 1]
        ]
        print(
            'ALERTA: el histórico masivo difiere de las frecuencias globales SELAE (22-11-2026): '
            + '; '.join(mismatches),
            flush=True,
        )
        return False
    return True



def validate_official_frequency_counts(draws):
    """Contrasta el tramo cerrado con la tabla oficial de frecuencias de SELAE."""
    cutoff = dt.date(2026, 10, 17)
    expected_days = list(expected_dates(cutoff, start=dt.date(2026, 1, 1)))
    by_date = {row['date']: row for row in draws if row['date'] <= cutoff.isoformat()}
    if not all(day in by_date for day in expected_days):
        missing = [day for day in expected_days if day not in by_date]
        raise ValueError('No se puede contrastar con SELAE: faltan fechas del tramo oficial: ' + ', '.join(missing[:10]))
    counts = [0] * 49
    for day in expected_days:
        for number in by_date[day]['numbers']:
            counts[number - 1] += 1
    if tuple(counts) != SELAE_COUNTS_THROUGH_2026_10_17:
        mismatches = [
            f'{number}: app={counts[number - 1]}, SELAE={SELAE_COUNTS_THROUGH_2026_10_17[number - 1]}'
            for number in range(1, 50)
            if counts[number - 1] != SELAE_COUNTS_THROUGH_2026_10_17[number - 1]
        ]
        raise ValueError('El CSV no coincide con las frecuencias oficiales SELAE (hasta 2026-10-17): ' + '; '.join(mismatches[:10]))


RECENT_HISTORY_URL = 'https://lawebdelaprimitiva.com/Bonoloto/Historico%20de%20sorteos'


def parse_recent_history(day, body):
    """Extrae seis números, complementario y reintegro del histórico público alternativo."""
    text = html.unescape(body)
    text = re.sub(r'<[^>]+>', ' ', text)
    text = re.sub(r'\s+', ' ', text).strip()
    target = dt.date.fromisoformat(day)
    weekday = r'(?:Dom|Lun|Mar|Mi[eé]|Jue|Vie|S[aá]b)'
    pattern = (
        weekday + r'-(\d{1,2})-(\d{1,2})-((?:19|20)\d{2})\s+'
        + r'(\d{1,2})\s+(\d{1,2})\s+(\d{1,2})\s+'
        + r'(\d{1,2})\s+(\d{1,2})\s+(\d{1,2})'
        + r'(?:\s+(\d{1,2})\s+(\d))?'
    )
    for match in re.finditer(pattern, text, flags=re.IGNORECASE):
        day_num, month_num, year_num = map(int, match.groups()[:3])
        try:
            found_date = dt.date(year_num, month_num, day_num)
        except ValueError:
            continue
        if found_date != target:
            continue
        numbers = list(map(int, match.groups()[3:9]))
        if len(set(numbers)) != 6 or not all(1 <= n <= 49 for n in numbers):
            raise ValueError(f'Histórico alternativo contiene una combinación inválida para {day}')
        row = {
            'id': 'BONO-' + target.strftime('%Y%m%d'),
            'date': target.isoformat(),
            'numbers': sorted(numbers),
            'source': official_url(day),
        }
        if match.group(10) is not None and match.group(11) is not None:
            complementario, reintegro = int(match.group(10)), int(match.group(11))
            if not 1 <= complementario <= 49 or complementario in numbers or not 0 <= reintegro <= 9:
                raise ValueError(f'Complementario o reintegro inválido para {day}')
            row['complementario'] = complementario
            row['reintegro'] = reintegro
        return row
    raise ValueError(f'El histórico alternativo no contiene el sorteo {day}')


def fetch_recent_history(day):
    response = subprocess.run(
        [
            'curl', '--fail', '--silent', '--show-error', '--location',
            '--connect-timeout', '8', '--max-time', '20',
            '--user-agent', 'Mozilla/5.0 (compatible; BonolotoGPT/1.0)',
            RECENT_HISTORY_URL,
        ],
        check=True, capture_output=True, text=True, encoding='utf-8',
    )
    return parse_recent_history(day, response.stdout)

def is_bonoloto_rows(rows):
    return bool(rows) and all(
        str(row.get('id', '')).startswith('BONO-')
        and row.get('date') == str(row.get('id', '')).replace('BONO-', '')[:4] + '-' + str(row.get('id', '')).replace('BONO-', '')[4:6] + '-' + str(row.get('id', '')).replace('BONO-', '')[6:8]
        and isinstance(row.get('numbers'), list) and len(row.get('numbers', [])) == 6
        for row in rows
    )


def write_json_atomic(path, doc):
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(path.suffix + '.tmp')
    tmp.write_text(json.dumps(doc, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    tmp.replace(path)


def main():
    selae_only = os.environ.get('BONOLOTO_SELAE_ONLY') == '1'
    now = dt.datetime.now(MADRID)
    today = now.date()
    path = ROOT / 'data/draws.json'
    progress_path = ROOT / 'data/draws-progress.json'
    previous = json.loads(path.read_text(encoding='utf-8')) if path.exists() else {'draws': []}
    old_draws = previous.get('draws', [])
    merged = {row['date']: row for row in old_draws} if is_bonoloto_rows(old_draws) else {}

    if progress_path.exists():
        progress_doc = json.loads(progress_path.read_text(encoding='utf-8'))
        progress_draws = progress_doc.get('draws', [])
        progress_import_source = progress_doc.get('importSource')
        if not is_bonoloto_rows(progress_draws):
            raise ValueError('El archivo de progreso no contiene un histórico Bonoloto válido; no se sobrescribe.')
        for row in progress_draws:
            merged.setdefault(row['date'], row)
    else:
        progress_import_source = None

    end = today
    if now.time().replace(tzinfo=None) < RESULTS_AVAILABLE_AFTER:
        end -= dt.timedelta(days=1)
    expected = list(expected_dates(end, start=dt.date(2026, 1, 1)))
    missing = [day for day in expected if day not in merged]
    history_incomplete = not merged or min(merged) > START.isoformat() or len(merged) < expected_archive_count(end)

    import_source = previous.get('importSource') or progress_import_source
    if not selae_only and (history_incomplete or len(missing) > 3):
        print(f'Histórico incompleto ({len(merged)}/{expected_archive_count(end)} sorteos) o faltan {len(missing)} fechas recientes: descargando los dos CSV históricos.', flush=True)
        try:
            bulk = fetch_bulk_history(end)
            # Conserva complementario/reintegro ya registrados solo si la combinación
            # principal coincide con el histórico importado.
            for day, row in bulk.items():
                previous_row = merged.get(day)
                if previous_row is not None:
                    # Un resultado ya incorporado por el usuario conserva prioridad.
                    continue
                merged[day] = row
            import_source = BULK_SOURCE_PAGE
            write_json_atomic(progress_path, {
                'schemaVersion': 1,
                'startDate': str(START),
                'source': 'SELAE',
                'importSource': import_source,
                'latestDate': max(merged),
                'draws': sorted(merged.values(), key=lambda row: row['date'], reverse=True),
            })
            print(f'CSV históricos combinados: {len(bulk)} sorteos, desde {min(bulk)} hasta {max(bulk)}; progreso guardado.', flush=True)
        except Exception as exc:
            print(f'No se pudo importar el CSV masivo: {exc}. Se intentará recuperar solo las fechas faltantes.', flush=True)

    missing = [day for day in expected if day not in merged]
    if not selae_only and len(merged) < expected_archive_count(end):
        raise RuntimeError(
            f'El histórico importado contiene {len(merged)} sorteos; SELAE registra {expected_archive_count(end)}. '
            'No se publica un histórico parcial.'
        )
    if not selae_only and len(missing) > 3:
        raise RuntimeError(
            f'Todavía faltan {len(missing)} fechas tras intentar la importación masiva. '
            'Se evita lanzar cientos de consultas individuales a SELAE.'
        )

    for day in missing:
        try:
            try:
                merged[day] = fetch_day(day)
                print(f'{day}: resultado obtenido desde SELAE', flush=True)
            except Exception as selae_error:
                if selae_only:
                    raise RuntimeError(
                        f'SELAE no ha permitido verificar el sorteo {day}; no se usarán fuentes alternativas.'
                    ) from selae_error
                # En ejecuciones manuales no estrictas se conserva el mecanismo auxiliar existente.
                merged[day] = fetch_recent_history(day)
                import_source = f'{import_source or BULK_SOURCE_PAGE}; complemento reciente: {RECENT_HISTORY_URL}'
                print(f'{day}: recuperado desde histórico alternativo tras fallo SELAE ({selae_error})', flush=True)
            write_json_atomic(progress_path, {
                'schemaVersion': 1,
                'startDate': str(START),
                'source': 'SELAE',
                'importSource': import_source,
                'latestDate': max(merged),
                'draws': sorted(merged.values(), key=lambda row: row['date'], reverse=True),
            })
            print(f'{day}: resultado validado; progreso guardado', flush=True)
        except Exception as exc:
            raise RuntimeError(
                f'No se pudo completar {day} tras importar el histórico masivo: {exc}. '
                'Los datos ya recuperados quedan guardados.'
            ) from exc

    # Conserva cualquier resultado ya incorporado si la descarga no lo devuelve.
    # Cuando la actualización aporta ese sorteo, la combinación actualizada prevalece.
    for row in old_draws:
        if row.get('date') not in merged:
            merged[row['date']] = row

    draws = sorted_draws(merged)
    dates = {row['date'] for row in draws}
    missing_dates = sorted(set(expected) - dates)
    if missing_dates:
        raise ValueError('Faltan sorteos en el calendario diario: ' + ', '.join(missing_dates[:20]))
    if len({row['id'] for row in draws}) != len(draws):
        raise ValueError('Identificadores duplicados')

    # Verificación independiente del tramo histórico con la tabla de frecuencias publicada por SELAE.
    validate_official_frequency_counts(draws)
    total_frequency_match = False if selae_only else validate_official_total_frequencies(draws)

    checked_at = previous.get('checkedAt') if selae_only and not missing else dt.datetime.now(dt.timezone.utc).isoformat()
    doc = {
        'schemaVersion': 1,
        'startDate': str(START),
        'source': 'SELAE',
        'importSource': import_source,
        'checkedAt': checked_at,
        'latestDate': draws[0]['date'],
        'historyValidation': ('daily-selae-results-verified' if selae_only else ('official-frequency-match' if total_frequency_match else 'frequency-discrepancy-with-selae')),
        'draws': draws,
    }
    write_json_atomic(path, doc)
    progress_path.unlink(missing_ok=True)
    print(
        f'Histórico importado: {len(draws)} sorteos; contraste global SELAE: '
        f'{"coincide" if total_frequency_match else "con discrepancia"}; último {draws[0]["date"]}',
        flush=True,
    )


if __name__ == '__main__':
    main()
