import { makeAnomaly } from '../../testing/anomaly.fixtures';
import { sortBySeverity } from './anomaly-sort';

describe('sortBySeverity', () => {
  it('place les critiques en premier, puis Élevée, Moyenne, Faible', () => {
    const sorted = sortBySeverity([
      makeAnomaly({ id: 'A', severity: 'Faible' }),
      makeAnomaly({ id: 'B', severity: 'Critique' }),
      makeAnomaly({ id: 'C', severity: 'Moyenne' }),
      makeAnomaly({ id: 'D', severity: 'Élevée' }),
    ]);
    expect(sorted.map((a) => a.severity)).toEqual(['Critique', 'Élevée', 'Moyenne', 'Faible']);
  });

  it('à gravité égale, place la facture la plus récente en premier', () => {
    const sorted = sortBySeverity([
      makeAnomaly({ id: 'A', invoiceDate: '2026-11-01' }),
      makeAnomaly({ id: 'B', invoiceDate: '2026-11-09' }),
    ]);
    expect(sorted.map((a) => a.id)).toEqual(['B', 'A']);
  });

  it('ne modifie pas le tableau d’origine', () => {
    const input = [makeAnomaly({ id: 'A', severity: 'Faible' }), makeAnomaly({ id: 'B' })];
    sortBySeverity(input);
    expect(input.map((a) => a.id)).toEqual(['A', 'B']);
  });
});
