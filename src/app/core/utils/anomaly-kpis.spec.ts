import { makeAnomaly } from '../../testing/anomaly.fixtures';
import { computeKpis } from './anomaly-kpis';

describe('computeKpis', () => {
  it('retourne des indicateurs vides pour une liste vide', () => {
    expect(computeKpis([])).toEqual({ total: 0, critical: 0, amountsByCurrency: [] });
  });

  it('compte le total et les anomalies critiques', () => {
    const kpis = computeKpis([
      makeAnomaly({ severity: 'Critique' }),
      makeAnomaly({ severity: 'Critique', status: 'Résolue' }),
      makeAnomaly({ severity: 'Élevée' }),
    ]);
    expect(kpis.total).toBe(3);
    expect(kpis.critical).toBe(2);
  });

  it('ne mélange jamais EUR et MAD', () => {
    const kpis = computeKpis([
      makeAnomaly({ amountHt: 100, currency: 'MAD' }),
      makeAnomaly({ amountHt: 12500, currency: 'EUR' }),
      makeAnomaly({ amountHt: 200, currency: 'MAD' }),
    ]);
    expect(kpis.amountsByCurrency).toEqual([
      { currency: 'EUR', amount: 12500, count: 1 },
      { currency: 'MAD', amount: 300, count: 2 },
    ]);
  });

  it('additionne les décimales sans erreur d’arrondi', () => {
    const kpis = computeKpis([
      makeAnomaly({ amountHt: 0.1 }),
      makeAnomaly({ amountHt: 0.2 }),
    ]);
    expect(kpis.amountsByCurrency[0].amount).toBe(0.3);
  });

  it('n’affiche que les devises présentes', () => {
    const kpis = computeKpis([makeAnomaly({ currency: 'MAD', amountHt: 50 })]);
    expect(kpis.amountsByCurrency.map((a) => a.currency)).toEqual(['MAD']);
  });
});
