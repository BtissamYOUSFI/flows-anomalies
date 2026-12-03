import { AnomalyFilters } from '../models/anomaly-filters';
import { Anomaly } from '../models/anomaly.model';

/** Minuscules, sans accents ni espaces superflus : « Référentiel » ~ « referentiel ». */
export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

export function hasActiveFilters(filters: AnomalyFilters): boolean {
  return (
    filters.severity !== null ||
    filters.category !== null ||
    filters.status !== null ||
    normalizeText(filters.search) !== ''
  );
}

/** Applique tous les critères renseignés (combinaison ET). */
export function filterAnomalies(
  anomalies: readonly Anomaly[],
  filters: AnomalyFilters,
): Anomaly[] {
  const search = normalizeText(filters.search);

  return anomalies.filter(
    (a) =>
      (filters.severity === null || a.severity === filters.severity) &&
      (filters.category === null || a.category === filters.category) &&
      (filters.status === null || a.status === filters.status) &&
      (search === '' ||
        normalizeText(a.invoiceRef).includes(search) ||
        normalizeText(a.supplier).includes(search)),
  );
}

/** Liste des catégories présentes dans les données, triée alphabétiquement. */
export function listCategories(anomalies: readonly Anomaly[]): string[] {
  return [...new Set(anomalies.map((a) => a.category))].sort((a, b) => a.localeCompare(b, 'fr'));
}
