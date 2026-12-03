import { TestBed } from '@angular/core/testing';
import { Subject, of, throwError } from 'rxjs';
import { Anomaly } from '../models/anomaly.model';
import { AnomalyDataService } from './anomaly-data.service';
import { AnomalyStore } from './anomaly.store';
import { makeAnomaly } from '../../testing/anomaly.fixtures';

function setup(getAnomalies: AnomalyDataService['getAnomalies']): AnomalyStore {
  TestBed.configureTestingModule({
    providers: [{ provide: AnomalyDataService, useValue: { getAnomalies } }],
  });
  return TestBed.inject(AnomalyStore);
}

describe('AnomalyStore', () => {
  it('expose les anomalies après chargement', () => {
    const store = setup(() => of([makeAnomaly()]));
    store.load();
    expect(store.anomalies().length).toBe(1);
    expect(store.loading()).toBe(false);
    expect(store.error()).toBeNull();
  });

  it('calcule les indicateurs à partir des anomalies chargées', () => {
    const store = setup(() =>
      of([
        makeAnomaly({ severity: 'Critique', amountHt: 100, currency: 'EUR' }),
        makeAnomaly({ severity: 'Faible', amountHt: 50, currency: 'MAD' }),
      ]),
    );
    store.load();
    expect(store.kpis().total).toBe(2);
    expect(store.kpis().critical).toBe(1);
    expect(store.kpis().amountsByCurrency.map((a) => a.currency)).toEqual(['EUR', 'MAD']);
  });

  it('expose la liste visible triée par gravité', () => {
    const store = setup(() =>
      of([
        makeAnomaly({ id: 'A', severity: 'Faible' }),
        makeAnomaly({ id: 'B', severity: 'Critique' }),
      ]),
    );
    store.load();
    expect(store.visibleAnomalies().map((a) => a.id)).toEqual(['B', 'A']);
  });

  it('indique le chargement en cours', () => {
    const pending = new Subject<Anomaly[]>();
    const store = setup(() => pending);
    store.load();
    expect(store.loading()).toBe(true);
    pending.next([]);
    pending.complete();
    expect(store.loading()).toBe(false);
    expect(store.isEmpty()).toBe(true);
  });

  it('expose un message en cas d’erreur', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const store = setup(() => throwError(() => new Error('404')));
    store.load();
    expect(store.error()).toContain('Impossible de charger');
    expect(store.loading()).toBe(false);
  });
});
