import datetime as dt
import unittest
from zoneinfo import ZoneInfo

from scripts.update_data import (
    expected_dates,
    parse_bulk_csv,
    parse_recent_history,
    latest_scheduled_date,
    normalize_widget,
    should_wait_for_results,
    sorted_draws,
    expected_archive_count,
)

MADRID = ZoneInfo('Europe/Madrid')


class UpdateDataScheduleTests(unittest.TestCase):
    def test_empty_archive_fails_clearly_instead_of_index_error(self):
        with self.assertRaisesRegex(ValueError, 'ningún sorteo válido'):
            sorted_draws({})

    def test_historical_calendar_matches_each_official_stage(self):
        self.assertEqual(
            list(expected_dates(dt.date(1988, 3, 2), start=dt.date(1988, 2, 28))),
            ['1988-02-28', '1988-02-29', '1988-03-01', '1988-03-02'],
        )
        self.assertEqual(
            list(expected_dates(dt.date(1993, 4, 23), start=dt.date(1993, 4, 18))),
            ['1993-04-18', '1993-04-19', '1993-04-20', '1993-04-21', '1993-04-23'],
        )
        self.assertEqual(
            list(expected_dates(dt.date(2015, 3, 28), start=dt.date(2015, 3, 22))),
            ['2015-03-23', '2015-03-24', '2015-03-25', '2015-03-26', '2015-03-27', '2015-03-28'],
        )
        self.assertEqual(
            list(expected_dates(dt.date(2022, 9, 25), start=dt.date(2022, 9, 24))),
            ['2022-09-24', '2022-09-25'],
        )

    def test_official_archive_count_baseline_and_next_draw(self):
        self.assertEqual(expected_archive_count(dt.date(2026, 11, 22)), 9455)
        self.assertEqual(expected_archive_count(dt.date(2026, 11, 23)), 9456)

    def test_calendar_excludes_the_covid_suspension(self):
        dates = list(expected_dates(dt.date(2020, 5, 26), start=dt.date(2020, 3, 14)))
        self.assertEqual(dates, ['2020-03-14', '2020-05-25', '2020-05-26'])

    def test_bonoloto_is_scheduled_every_day_including_sunday(self):
        self.assertEqual(
            latest_scheduled_date(dt.date(2026, 10, 18)),
            dt.date(2026, 10, 18),
        )
        dates = list(expected_dates(dt.date(2026, 1, 3)))
        self.assertEqual(dates, ['2026-01-01', '2026-01-02', '2026-01-03'])

    def test_parses_official_selae_widget_with_six_numbers_and_bonus_fields(self):
        body = '''
        <div>08 - 11 - 21 - 41 - 47 - 48
        Complementario: C(34) Reintegro: R(4)</div>
        '''
        record = normalize_widget('2026-10-14', body)
        self.assertEqual(record['date'], '2026-10-14')
        self.assertEqual(record['numbers'], [8, 11, 21, 41, 47, 48])
        self.assertEqual(set(record), {'id', 'date', 'numbers', 'source', 'complementario', 'reintegro'})
        self.assertEqual(record['id'], 'BONO-20261014')
        self.assertEqual(record['source'], 'https://www.loteriasyapuestas.es/es/bonoloto/resultados/bonoloto-resultados-del-14-de-octubre-de-2026')

    def test_parses_official_html_when_numbers_are_separated_by_whitespace(self):
        # SELAE puede devolver los números en spans separados, sin guiones.
        record = normalize_widget(
            '2026-01-01',
            '<div>07</div><div>08</div><div>10</div><div>13</div><div>41</div><div>43</div> Complementario: C(30) Reintegro: R(5)',
        )
        self.assertEqual(record['numbers'], [7, 8, 10, 13, 41, 43])

    def test_parses_widget_with_comma_separated_numbers_and_full_bonus_labels(self):
        record = normalize_widget(
            '2026-12-09',
            '<div>08, 11, 21, 41, 47, 48</div>'
            '<p>Complementario: 34</p><p>Reintegro: 4</p>',
        )
        self.assertEqual(record['numbers'], [8, 11, 21, 41, 47, 48])
        self.assertEqual(record['complementario'], 34)
        self.assertEqual(record['reintegro'], 4)

    def test_parses_widget_with_comma_separated_numbers_and_c_r_labels(self):
        record = normalize_widget(
            '2026-12-09',
            '<p>08, 11, 21, 41, 47, 48 C: 34 R: 4</p>',
        )
        self.assertEqual(record['numbers'], [8, 11, 21, 41, 47, 48])
        self.assertEqual(record['complementario'], 34)
        self.assertEqual(record['reintegro'], 4)

    def test_bulk_csv_parses_dates_and_keeps_only_six_numbers(self):
        body = 'Fecha,N1,N2,N3,N4,N5,N6,C\n17/10/2026,18,32,37,38,42,49,20\n18/10/2026,9,18,21,23,48,49,29\n'
        rows = parse_bulk_csv(body, dt.date(2026, 10, 18))
        self.assertEqual(len(rows), 2)
        self.assertEqual(rows['2026-10-17']['numbers'], [18, 32, 37, 38, 42, 49])
        self.assertEqual(rows['2026-10-18']['numbers'], [9, 18, 21, 23, 48, 49])
        self.assertTrue(rows['2026-10-17']['source'].startswith('https://www.loteriasyapuestas.es/'))

    def test_bulk_csv_accepts_dates_from_the_first_1988_draw(self):
        body = '''Fecha,N1,N2,N3,N4,N5,N6,C
28/02/1988,6,8,12,23,24,45,3
'''
        rows = parse_bulk_csv(body, dt.date(1988, 3, 1))
        self.assertEqual(rows['1988-02-28']['numbers'], [6, 8, 12, 23, 24, 45])

    def test_bulk_csv_preserves_complementario_and_reintegro(self):
        body = 'Fecha,N1,N2,N3,N4,N5,N6,Complementario,Reintegro\n29/10/2026,11,13,24,26,42,48,9,7\n'
        row = parse_bulk_csv(body, dt.date(2026, 10, 29))['2026-10-29']
        self.assertEqual(row['numbers'], [11, 13, 24, 26, 42, 48])
        self.assertEqual(row['complementario'], 9)
        self.assertEqual(row['reintegro'], 7)

    def test_parses_recent_history_fallback_with_complementario_and_reintegro(self):
        body = '<tr><td>Dom-18-10-2026</td><td>9</td><td>18</td><td>21</td><td>23</td><td>48</td><td>49</td><td>29</td><td>1</td></tr>'
        row = parse_recent_history('2026-10-18', body)
        self.assertEqual(row['numbers'], [9, 18, 21, 23, 48, 49])
        self.assertEqual(row['complementario'], 29)
        self.assertEqual(row['reintegro'], 1)
        self.assertEqual(row['source'], 'https://www.loteriasyapuestas.es/es/bonoloto/resultados/bonoloto-resultados-del-18-de-octubre-de-2026')

    def test_parses_widget_without_optional_labels(self):
        record = normalize_widget(
            '2026-10-17',
            '<p>18 - 32 - 37 - 38 - 42 - 49 C(20) R(7)</p>',
        )
        self.assertEqual(record['numbers'], [18, 32, 37, 38, 42, 49])


    def test_parses_official_selae_result_page_with_full_labels(self):
        body = (
            '<h1>BonoLoto: resultados del 10 de diciembre de 2026</h1>'
            '<p>En el sorteo de BonoLoto del 10 de diciembre de 2026, '
            'la combinación ganadora ha correspondido a los siguientes números:</p>'
            '<p>01 - 03 - 04 - 12 - 25 - 31 '
            'Complementario: C(40) Reintegro: R(9)</p>'
        )
        row = normalize_widget('2026-12-10', body)
        self.assertEqual(row['numbers'], [1, 3, 4, 12, 25, 31])
        self.assertEqual(row['complementario'], 40)
        self.assertEqual(row['reintegro'], 9)

    def test_rejects_unrecognized_or_invalid_official_result(self):
        with self.assertRaisesRegex(ValueError, 'combinación reconocible'):
            normalize_widget('2026-10-14', '<p>Resultados pendientes</p>')
        with self.assertRaisesRegex(ValueError, 'Combinación oficial inválida'):
            normalize_widget(
                '2026-10-14',
                '<p>08 - 08 - 21 - 41 - 47 - 48 C(34) R(4)</p>',
            )

    def test_waits_until_2300_on_expected_draw_day(self):
        now = dt.datetime(2026, 10, 19, 22, 59, tzinfo=MADRID)
        wait, reason = should_wait_for_results(now, '2026-10-18')
        self.assertTrue(wait)
        self.assertIn('Esperando', reason)

    def test_allows_check_after_2300_on_draw_day(self):
        now = dt.datetime(2026, 10, 19, 23, 1, tzinfo=MADRID)
        wait, _ = should_wait_for_results(now, '2026-10-18')
        self.assertFalse(wait)

    def test_skips_when_archive_already_has_latest_scheduled_draw(self):
        now = dt.datetime(2026, 10, 20, 10, 0, tzinfo=MADRID)
        wait, reason = should_wait_for_results(now, '2026-10-20')
        self.assertTrue(wait)
        self.assertIn('ya llega', reason)

    def test_checks_if_expected_draw_is_missing_from_archive(self):
        now = dt.datetime(2026, 10, 20, 23, 1, tzinfo=MADRID)
        wait, _ = should_wait_for_results(now, '2026-10-19')
        self.assertFalse(wait)


if __name__ == '__main__':
    unittest.main()
