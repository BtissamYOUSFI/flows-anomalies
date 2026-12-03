import { CurrencyPipe, DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import { Anomaly, AnomalyStatus } from '../../../core/models/anomaly.model';
import { SeverityBadge } from '../../../shared/severity-badge/severity-badge';
import { StatusBadge } from '../../../shared/status-badge/status-badge';
import { StatusSelector } from '../status-selector/status-selector';

/** Panneau de détail de l'anomalie sélectionnée (composant de présentation). */
@Component({
  selector: 'app-anomaly-detail',
  imports: [CurrencyPipe, DatePipe, SeverityBadge, StatusBadge, StatusSelector],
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
  readonly statusChange = output<AnomalyStatus>();

  /**
   * Identifiant affiché. Le computed ne notifie que si l'identifiant change réellement :
   * une nouvelle instance de la même anomalie (après changement de statut) est ignorée.
   */
  private readonly anomalyId = computed(() => this.anomaly().id);

  /** Message de confirmation, effacé automatiquement quand une autre anomalie est affichée. */
  protected readonly feedback = linkedSignal<string, string | null>({
    source: this.anomalyId,
    computation: () => null,
  });

  protected onStatusChange(status: AnomalyStatus): void {
    this.statusChange.emit(status);
    this.feedback.set(`Statut mis à jour : ${status}`);
  }
}
