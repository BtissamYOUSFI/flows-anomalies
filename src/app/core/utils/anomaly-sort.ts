import { Anomaly, SEVERITIES } from '../models/anomaly.model';

/**
 * Ordre de traitement : gravité décroissante (Critique d'abord),
 * puis facture la plus récente, puis identifiant (ordre stable).
 */
export function sortBySeverity(anomalies: readonly Anomaly[]): Anomaly[] {
  return [...anomalies].sort(
    (a, b) =>
      SEVERITIES.indexOf(a.severity) - SEVERITIES.indexOf(b.severity) ||
      b.invoiceDate.localeCompare(a.invoiceDate) ||
      a.id.localeCompare(b.id),
  );
}
