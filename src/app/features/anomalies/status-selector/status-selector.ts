import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { AnomalyStatus, STATUSES } from '../../../core/models/anomaly.model';

/**
 * Sélecteur de statut en boutons radio (navigation clavier native par flèches).
 * Composant de présentation : il émet le statut choisi sans rien modifier lui-même.
 */
@Component({
  selector: 'app-status-selector',
  templateUrl: './status-selector.html',
  styleUrl: './status-selector.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusSelector {
  readonly status = input.required<AnomalyStatus>();
  readonly statusChange = output<AnomalyStatus>();

  protected readonly statuses = STATUSES;

  protected readonly slugs: Record<AnomalyStatus, string> = {
    Ouverte: 'open',
    'En cours': 'in-progress',
    Résolue: 'resolved',
  };

  protected choose(status: AnomalyStatus): void {
    if (status !== this.status()) {
      this.statusChange.emit(status);
    }
  }
}
