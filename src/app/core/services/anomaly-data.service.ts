import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import {
  Anomaly,
  AnomalyDatasetDto,
  AnomalyDto,
  AnomalyStatus,
  CURRENCIES,
  Currency,
  SEVERITIES,
  STATUSES,
  Severity,
} from '../models/anomaly.model';

/** Chemin du JSON fourni, servi en statique depuis /public. */
export const DATASET_URL = 'data/02_Dataset_Anomalies.json';

/**
 * Accès aux données : lecture du JSON local et conversion DTO -> modèle.
 * Aucun backend : le fichier est servi comme un asset statique.
 */
@Injectable({ providedIn: 'root' })
export class AnomalyDataService {
  private readonly http = inject(HttpClient);

  getAnomalies(): Observable<Anomaly[]> {
    return this.http
      .get<AnomalyDatasetDto>(DATASET_URL)
      .pipe(map((dataset) => (dataset.anomalies ?? []).map(toAnomaly)));
  }
}

export function toAnomaly(dto: AnomalyDto): Anomaly {
  return {
    id: dto.anomaly_id,
    invoiceRef: dto.invoice_ref,
    invoiceDate: dto.invoice_date,
    legalEntity: dto.legal_entity,
    supplier: dto.supplier,
    category: dto.category,
    severity: assertIn(dto.severity, SEVERITIES, 'severity') as Severity,
    status: assertIn(dto.status, STATUSES, 'status') as AnomalyStatus,
    amountHt: Number(dto.amount_ht),
    currency: assertIn(dto.currency, CURRENCIES, 'currency') as Currency,
    description: dto.description,
    ruleCode: dto.rule_code,
  };
}

/** Rejette une valeur hors référentiel plutôt que de l'afficher silencieusement. */
function assertIn(value: string, allowed: readonly string[], field: string): string {
  if (!allowed.includes(value)) {
    throw new Error(`Valeur inattendue pour "${field}" : ${value}`);
  }
  return value;
}
