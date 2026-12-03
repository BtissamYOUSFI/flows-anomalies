import { AnomalyStatus, Severity } from './anomaly.model';

/** Critères de filtrage ; `null` signifie « Tous ». Les critères se combinent (ET). */
export interface AnomalyFilters {
  severity: Severity | null;
  category: string | null;
  status: AnomalyStatus | null;
  /** Recherche libre sur la référence facture ou le fournisseur. */
  search: string;
}

export const EMPTY_FILTERS: AnomalyFilters = {
  severity: null,
  category: null,
  status: null,
  search: '',
};
