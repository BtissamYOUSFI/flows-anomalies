import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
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
  readonly anomalies = input.required<readonly Anomaly[]>();
  readonly selectedId = input<string | null>(null);

  /** Émis au clic sur une ligne (ou sur le bouton de la référence, accessible au clavier). */
  readonly select = output<string>();
}
