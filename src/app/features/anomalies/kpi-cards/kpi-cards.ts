import { CurrencyPipe, PercentPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { AnomalyKpis } from '../../../core/utils/anomaly-kpis';

/** Bandeau des trois indicateurs du Cockpit (composant de présentation). */
@Component({
  selector: 'app-kpi-cards',
  imports: [CurrencyPipe, PercentPipe],
  templateUrl: './kpi-cards.html',
  styleUrl: './kpi-cards.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KpiCards {
  readonly kpis = input.required<AnomalyKpis>();
  /** Vrai quand les indicateurs portent sur une sélection filtrée. */
  readonly filtered = input(false);

  protected readonly criticalRatio = computed(() => {
    const { total, critical } = this.kpis();
    return total === 0 ? 0 : critical / total;
  });
}
