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

  describe('filtres', () => {
    function loadedStore() {
      const store = setup(() =>
        of([
          makeAnomaly({ id: 'A', severity: 'Critique', category: 'TVA', amountHt: 100, currency: 'EUR' }),
          makeAnomaly({ id: 'B', severity: 'Faible', category: 'Doublon', amountHt: 50, currency: 'MAD' }),
          makeAnomaly({ id: 'C', severity: 'Critique', category: 'Doublon', amountHt: 30, currency: 'MAD' }),
        ]),
      );
      store.load();
      return store;
    }

    it('expose les catégories présentes', () => {
      expect(loadedStore().categories()).toEqual(['Doublon', 'TVA']);
    });

    it('applique les filtres à la liste et aux indicateurs', () => {
      const store = loadedStore();
      store.updateFilters({ category: 'Doublon' });
      expect(store.hasActiveFilters()).toBe(true);
      expect(store.visibleAnomalies().map((a) => a.id)).toEqual(['C', 'B']);
      expect(store.kpis()).toEqual({
        total: 2,
        critical: 1,
        amountsByCurrency: [{ currency: 'MAD', amount: 80, count: 2 }],
      });
    });

    it('cumule les critères successifs', () => {
      const store = loadedStore();
      store.updateFilters({ category: 'Doublon' });
      store.updateFilters({ severity: 'Critique' });
      expect(store.filters().category).toBe('Doublon');
      expect(store.visibleAnomalies().map((a) => a.id)).toEqual(['C']);
    });

    it('réinitialise les filtres', () => {
      const store = loadedStore();
      store.updateFilters({ category: 'Doublon', search: 'x' });
      store.resetFilters();
      expect(store.hasActiveFilters()).toBe(false);
      expect(store.visibleAnomalies().length).toBe(3);
      expect(store.kpis().total).toBe(3);
    });
  });

  describe('sélection', () => {
    it('expose l’anomalie sélectionnée puis la désélectionne', () => {
      const store = setup(() => of([makeAnomaly({ id: 'A' }), makeAnomaly({ id: 'B' })]));
      store.load();
      expect(store.selectedAnomaly()).toBeNull();

      store.select('B');
      expect(store.selectedId()).toBe('B');
      expect(store.selectedAnomaly()?.id).toBe('B');

      store.clearSelection();
      expect(store.selectedAnomaly()).toBeNull();
    });

    it('retourne null pour un identifiant inconnu', () => {
      const store = setup(() => of([makeAnomaly({ id: 'A' })]));
      store.load();
      store.select('ZZZ');
      expect(store.selectedAnomaly()).toBeNull();
    });
  });

  describe('changement de statut', () => {
    function loadedStore() {
      const store = setup(() =>
        of([
          makeAnomaly({ id: 'A', status: 'Ouverte' }),
          makeAnomaly({ id: 'B', status: 'Ouverte' }),
        ]),
      );
      store.load();
      return store;
    }

    it('met à jour uniquement l’anomalie ciblée, sans modifier l’objet d’origine', () => {
      const store = loadedStore();
      const [before, other] = store.anomalies();

      store.updateStatus('A', 'Résolue');

      const [afterA, afterB] = store.anomalies();
      expect(afterA.status).toBe('Résolue');
      expect(afterA).not.toBe(before); // nouvel objet
      expect(before.status).toBe('Ouverte'); // l'ancien objet n'a pas été modifié
      expect(afterB).toBe(other); // l'autre anomalie est inchangée
    });

    it('répercute le changement sur le détail et sur les filtres', () => {
      const store = loadedStore();
      store.select('A');
      store.updateFilters({ status: 'Ouverte' });

      store.updateStatus('A', 'En cours');

      expect(store.selectedAnomaly()?.status).toBe('En cours');
      expect(store.visibleAnomalies().map((a) => a.id)).toEqual(['B']);
      expect(store.kpis().total).toBe(1);
    });

    it('ne fait rien si le statut est identique', () => {
      const store = loadedStore();
      const before = store.anomalies()[0];
      store.updateStatus('A', 'Ouverte');
      expect(store.anomalies()[0]).toBe(before);
    });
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
