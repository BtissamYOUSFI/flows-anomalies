/** Valeurs métier autorisées (issues du jeu de données fourni). */
export const SEVERITIES = ['Critique', 'Élevée', 'Moyenne', 'Faible'] as const;
export const STATUSES = ['Ouverte', 'En cours', 'Résolue'] as const;
export const CURRENCIES = ['EUR', 'MAD'] as const;

export type Severity = (typeof SEVERITIES)[number];
export type AnomalyStatus = (typeof STATUSES)[number];
export type Currency = (typeof CURRENCIES)[number];

/** Modèle manipulé par l'application. */
export interface Anomaly {
  id: string;
  invoiceRef: string;
  invoiceDate: string; // ISO yyyy-MM-dd
  legalEntity: string;
  supplier: string;
  category: string;
  severity: Severity;
  status: AnomalyStatus;
  amountHt: number;
  currency: Currency;
  description: string;
  ruleCode: string;
}

/** Format brut du fichier JSON (snake_case). */
export interface AnomalyDto {
  anomaly_id: string;
  invoice_ref: string;
  invoice_date: string;
  legal_entity: string;
  supplier: string;
  category: string;
  severity: string;
  status: string;
  amount_ht: number;
  currency: string;
  description: string;
  rule_code: string;
}

export interface AnomalyDatasetDto {
  notice?: string;
  anomalies: AnomalyDto[];
}
