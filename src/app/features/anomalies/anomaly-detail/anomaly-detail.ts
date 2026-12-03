import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Anomaly } from '../../../core/models/anomaly.model';
import { SeverityBadge } from '../../../shared/severity-badge/severity-badge';
import { StatusBadge } from '../../../shared/status-badge/status-badge';

/** Panneau de détail de l'anomalie sélectionnée (composant de présentation). */
@Component({
  selector: 'app-anomaly-detail',
  imports: [CurrencyPipe, DatePipe, SeverityBadge, StatusBadge],
  templateUrl: './anomaly-detail.html',
  styleUrl: './anomaly-detail.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'close.emit()',
  },
})
export class AnomalyDetail {
  readonly anomaly = input.required<Anomaly>();
  readonly close = output<void>();
}
