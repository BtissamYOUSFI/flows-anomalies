import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { Anomaly } from '../../../core/models/anomaly.model';
import { SeverityBadge } from '../../../shared/severity-badge/severity-badge';
import { StatusBadge } from '../../../shared/status-badge/status-badge';

/** Liste tabulaire des anomalies (composant de présentation). */
@Component({
  selector: 'app-anomaly-table',
  imports: [CurrencyPipe, DatePipe, SeverityBadge, StatusBadge],
  templateUrl: './anomaly-table.html',
  styleUrl: './anomaly-table.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnomalyTable {
  /** Lignes à afficher (la page courante quand le tableau est paginé). */
  readonly anomalies = input.required<readonly Anomaly[]>();
  readonly selectedId = input<string | null>(null);
  /** Nombre total de résultats (toutes pages confondues) ; par défaut, le nombre de lignes. */
  readonly total = input<number | null>(null);

  protected readonly count = computed(() => this.total() ?? this.anomalies().length);

  /** Émis au clic sur une ligne (ou sur le bouton de la référence, accessible au clavier). */
  readonly select = output<string>();
}
