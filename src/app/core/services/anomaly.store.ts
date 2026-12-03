import { Injectable, computed, inject, signal } from '@angular/core';
import { Anomaly } from '../models/anomaly.model';
import { computeKpis } from '../utils/anomaly-kpis';
import { sortBySeverity } from '../utils/anomaly-sort';
import { AnomalyDataService } from './anomaly-data.service';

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

  readonly anomalies = this._anomalies.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly isEmpty = computed(() => !this._loading() && this._anomalies().length === 0);

  /** Anomalies affichées dans la liste, triées par ordre de traitement. */
  readonly visibleAnomalies = computed(() => sortBySeverity(this._anomalies()));

  /** Indicateurs recalculés automatiquement à chaque changement des anomalies. */
  readonly kpis = computed(() => computeKpis(this._anomalies()));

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
}
