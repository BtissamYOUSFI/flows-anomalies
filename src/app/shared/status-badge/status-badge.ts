import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { AnomalyStatus } from '../../core/models/anomaly.model';

const STATUS_CLASS: Record<AnomalyStatus, string> = {
  Ouverte: 'open',
  'En cours': 'in-progress',
  Résolue: 'resolved',
};

/** Statut de traitement sous forme de pastille. */
@Component({
  selector: 'app-status-badge',
  template: `<span [class]="'status status--' + modifier()">{{ status() }}</span>`,
  styleUrl: './status-badge.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusBadge {
  readonly status = input.required<AnomalyStatus>();
  protected readonly modifier = computed(() => STATUS_CLASS[this.status()]);
}
