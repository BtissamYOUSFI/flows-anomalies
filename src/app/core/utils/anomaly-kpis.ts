import { Anomaly, CURRENCIES, Currency } from '../models/anomaly.model';

export interface CurrencyAmount {
  currency: Currency;
  amount: number;
  count: number;
}

export interface AnomalyKpis {
  total: number;
  critical: number;
  /** Un montant par devise : EUR et MAD ne sont jamais additionnés. */
  amountsByCurrency: CurrencyAmount[];
}

/** Calcule les indicateurs du Cockpit à partir d'une liste d'anomalies. */
export function computeKpis(anomalies: readonly Anomaly[]): AnomalyKpis {
  // Cumul en centimes pour éviter les erreurs d'arrondi des nombres flottants.
  const centsByCurrency = new Map<Currency, { cents: number; count: number }>();

  for (const anomaly of anomalies) {
    const entry = centsByCurrency.get(anomaly.currency) ?? { cents: 0, count: 0 };
    entry.cents += Math.round(anomaly.amountHt * 100);
    entry.count += 1;
    centsByCurrency.set(anomaly.currency, entry);
  }

  // Ordre stable (EUR puis MAD) ; seules les devises présentes sont retournées.
  const amountsByCurrency = CURRENCIES.filter((c) => centsByCurrency.has(c)).map((currency) => {
    const { cents, count } = centsByCurrency.get(currency)!;
    return { currency, amount: cents / 100, count };
  });

  return {
    total: anomalies.length,
    critical: anomalies.filter((a) => a.severity === 'Critique').length,
    amountsByCurrency,
  };
}
