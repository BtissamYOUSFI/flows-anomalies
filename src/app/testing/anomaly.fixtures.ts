import { Anomaly } from '../core/models/anomaly.model';

/** Fabrique une anomalie de test ; seuls les champs utiles au test sont surchargés. */
export function makeAnomaly(overrides: Partial<Anomaly> = {}): Anomaly {
  return {
    id: 'AN-001',
    invoiceRef: 'FAC-FR-260041',
    invoiceDate: '2026-11-03',
    legalEntity: 'FLOWS France SAS',
    supplier: 'Atlas Fournitures',
    category: 'TVA',
    severity: 'Critique',
    status: 'Ouverte',
    amountHt: 12500,
    currency: 'EUR',
    description: 'desc',
    ruleCode: 'VAT_RATE_MISMATCH',
    ...overrides,
  };
}
