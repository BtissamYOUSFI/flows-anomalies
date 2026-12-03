import { Injectable, computed, inject, signal } from '@angular/core';
import { AnomalyFilters, EMPTY_FILTERS } from '../models/anomaly-filters';
import { Anomaly, AnomalyStatus } from '../models/anomaly.model';
import { filterAnomalies, hasActiveFilters, listCategories } from '../utils/anomaly-filter';
import { computeKpis } from '../utils/anomaly-kpis';
import { sortBySeverity } from '../utils/anomaly-sort';
import { paginate } from '../utils/paginate';
import { AnomalyDataService } from './anomaly-data.service';

/** Tailles de page proposées ; 10 lignes par page par défaut. */
export const PAGE_SIZES = [5, 10, 25] as const;
export const DEFAULT_PAGE_SIZE = 10;

/**
 * État de l'écran (signals) : source unique de vérité pour les anomalies.
 * Les modifications (ex. statut) sont uniquement locales, en mémoire.
 */
@Injectable({ providedIn: 'root' })
export class AnomalyStore {
  private readonly dataService = inject(AnomalyDataService);

  private readonly _anomalies = signal<Anomaly[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);
  private readonly _filters = signal<AnomalyFilters>(EMPTY_FILTERS);
  /** On mémorise l'identifiant (et non l'objet) pour toujours afficher la version à jour. */
  private readonly _selectedId = signal<string | null>(null);
  private readonly _page = signal(1);
  private readonly _pageSize = signal<number>(DEFAULT_PAGE_SIZE);

  readonly anomalies = this._anomalies.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly filters = this._filters.asReadonly();
  readonly selectedId = this._selectedId.asReadonly();
  readonly isEmpty = computed(() => !this._loading() && this._anomalies().length === 0);

  /** Options du filtre catégorie, issues des données. */
  readonly categories = computed(() => listCategories(this._anomalies()));
  readonly hasActiveFilters = computed(() => hasActiveFilters(this._filters()));

  /** Anomalies correspondant aux filtres et à la recherche. */
  private readonly filteredAnomalies = computed(() =>
    filterAnomalies(this._anomalies(), this._filters()),
  );

  /** Anomalies affichées dans la liste, triées par ordre de traitement. */
  readonly visibleAnomalies = computed(() => sortBySeverity(this.filteredAnomalies()));

  /**
   * Page affichée dans le tableau. La page est bornée par `paginate` : si la liste rétrécit
   * (filtre, changement de statut), on reste sur une page valide.
   */
  readonly page = computed(() => paginate(this.visibleAnomalies(), this._page(), this._pageSize()));

  /** Indicateurs calculés sur toute la sélection filtrée (pas seulement la page affichée). */
  readonly kpis = computed(() => computeKpis(this.filteredAnomalies()));

  /** Anomalie consultée dans le panneau de détail (null si aucune). */
  readonly selectedAnomaly = computed(
    () => this._anomalies().find((a) => a.id === this._selectedId()) ?? null,
  );

  load(): void {
    this._loading.set(true);
    this._error.set(null);
    this.dataService.getAnomalies().subscribe({
      next: (anomalies) => {
        this._anomalies.set(anomalies);
        this._loading.set(false);
      },
      error: (err: unknown) => {
        console.error(err);
        this._error.set('Impossible de charger le jeu de données des anomalies.');
        this._loading.set(false);
      },
    });
  }

  /** Met à jour un ou plusieurs critères sans toucher aux autres. */
  updateFilters(patch: Partial<AnomalyFilters>): void {
    this._filters.update((current) => ({ ...current, ...patch }));
    this._page.set(1); // une nouvelle sélection repart de la première page
  }

  resetFilters(): void {
    this._filters.set(EMPTY_FILTERS);
    this._page.set(1);
  }

  goToPage(page: number): void {
    // On part de la page effectivement affichée (déjà bornée) pour rester cohérent.
    const { totalPages } = this.page();
    this._page.set(Math.min(Math.max(1, page), totalPages));
  }

  setPageSize(pageSize: number): void {
    this._pageSize.set(pageSize);
    this._page.set(1);
  }

  select(id: string): void {
    this._selectedId.set(id);
  }

  clearSelection(): void {
    this._selectedId.set(null);
  }

  /**
   * Modifie localement le statut (en mémoire, sans persistance).
   * Mise à jour immuable : la liste, le détail et les indicateurs sont recalculés.
   */
  updateStatus(id: string, status: AnomalyStatus): void {
    this._anomalies.update((list) =>
      list.map((a) => (a.id === id && a.status !== status ? { ...a, status } : a)),
    );
  }
}
