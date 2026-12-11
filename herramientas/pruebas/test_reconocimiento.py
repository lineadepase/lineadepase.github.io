"""Comprueba la lectura del Zaragoza y el alcance del índice del mes."""
from pathlib import Path
import sys
import unittest

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
import linea2_actualidad
import experiencia


class ReconocimientoTests(unittest.TestCase):
    def test_balance_de_liga_separa_casa_y_fuera(self):
        html = linea2_actualidad.team_context(ROOT)
        self.assertIn('34 de 45 puntos', html)
        self.assertIn('2,27 por partido', html)
        self.assertIn('29 goles a favor y 13 en contra (+16)', html)
        self.assertIn('19 puntos', html)
        self.assertIn('13–3 goles · 6V 1E 0D', html)
        self.assertIn('15 puntos', html)
        self.assertIn('16–10 goles · 4V 3E 1D', html)
        self.assertIn('Solo 6 de las 15 fichas', html)

    def test_edicion_historica_no_se_presenta_como_mvp_global(self):
        html = linea2_actualidad.player_of_month(ROOT)
        self.assertIn('índice ofensivo observable', html)
        self.assertIn('No equivale al mejor jugador global', html)
        self.assertIn('un defensa o un portero sí podrán ganar', html)
        self.assertIn('no es posible recalcular noviembre con ese criterio', html)

    def test_comparador_no_retrocede_si_tiene_un_corte_completo_mas_reciente(self):
        fields = ['jornada', 'fecha', 'equipo', 'rival', 'sede', 'goles_favor', 'goles_contra',
                  'xg', 'xg_rival', 'ocasiones_claras', 'ocasiones_claras_rival', 'tiros',
                  'posesion_pct', 'fuente_url', 'fuente_xg']

        def row(round_number, team):
            values = {'jornada': str(round_number), 'fecha': f'2026-09-{round_number + 1:02d}',
                      'equipo': team, 'rival': 'Rival', 'sede': 'Casa', 'goles_favor': '1',
                      'goles_contra': '0', 'xg': '1.2', 'xg_rival': '0.5',
                      'ocasiones_claras': '2', 'ocasiones_claras_rival': '1', 'tiros': '10',
                      'posesion_pct': '55', 'fuente_url': 'https://example.test/match',
                      'fuente_xg': 'https://example.test/match'}
            return {field: values[field] for field in fields}

        old_data = {'jornada': 2, 'fecha': '2026-09-03',
                    'partidos': [row(n, f'Equipo {team}') for n in (1, 2) for team in range(20)]}
        csv_through_round_one = [row(1, f'Equipo {team}') for team in range(20)]
        selected = experiencia.comparator_payload(csv_through_round_one, old_data)
        self.assertEqual(selected['jornada'], 2)
        self.assertEqual(len(selected['partidos']), 40)

        csv_through_round_three = [row(n, f'Equipo {team}') for n in (1, 2, 3) for team in range(20)]
        selected = experiencia.comparator_payload(csv_through_round_three, old_data)
        self.assertEqual(selected['jornada'], 3)
        self.assertEqual(len(selected['partidos']), 60)


if __name__ == '__main__':
    unittest.main()
