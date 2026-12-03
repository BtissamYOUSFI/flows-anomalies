import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AnomalyDto } from '../models/anomaly.model';
import { AnomalyDataService, DATASET_URL, toAnomaly } from './anomaly-data.service';

const dto: AnomalyDto = {
  anomaly_id: 'AN-001',
  invoice_ref: 'FAC-FR-260041',
  invoice_date: '2026-11-03',
  legal_entity: 'FLOWS France SAS',
  supplier: 'Atlas Fournitures',
  category: 'TVA',
  severity: 'Critique',
  status: 'Ouverte',
  amount_ht: 12500,
  currency: 'EUR',
  description: 'Taux de TVA incohérent avec le code taxe attendu.',
  rule_code: 'VAT_RATE_MISMATCH',
};

describe('toAnomaly', () => {
  it('convertit le DTO snake_case vers le modèle', () => {
    expect(toAnomaly(dto)).toEqual({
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
      description: 'Taux de TVA incohérent avec le code taxe attendu.',
      ruleCode: 'VAT_RATE_MISMATCH',
    });
  });

  it('rejette une devise hors référentiel', () => {
    expect(() => toAnomaly({ ...dto, currency: 'USD' })).toThrowError(/currency/);
  });

  it('rejette un statut hors référentiel', () => {
    expect(() => toAnomaly({ ...dto, status: 'Fermée' })).toThrowError(/status/);
  });
});

describe('AnomalyDataService', () => {
  let service: AnomalyDataService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AnomalyDataService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('charge le JSON local et retourne les anomalies converties', () => {
    let result: unknown;
    service.getAnomalies().subscribe((a) => (result = a));

    http.expectOne(DATASET_URL).flush({ notice: 'fictif', anomalies: [dto] });

    expect(result).toEqual([toAnomaly(dto)]);
  });
});
