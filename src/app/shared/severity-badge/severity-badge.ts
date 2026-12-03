import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Severity } from '../../core/models/anomaly.model';

const SEVERITY_CLASS: Record<Severity, string> = {
  Critique: 'critical',
  Élevée: 'high',
  Moyenne: 'medium',
  Faible: 'low',
};

/** Gravité : point de couleur + libellé (la couleur n'est jamais la seule information). */
@Component({
  selector: 'app-severity-badge',
  template: `<span [class]="'severity severity--' + modifier()">{{ severity() }}</span>`,
  styleUrl: './severity-badge.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SeverityBadge {
  readonly severity = input.required<Severity>();
  protected readonly modifier = computed(() => SEVERITY_CLASS[this.severity()]);
}
