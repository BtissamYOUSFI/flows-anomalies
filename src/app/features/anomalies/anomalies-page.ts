import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { AnomalyStore } from '../../core/services/anomaly.store';
import { AnomalyTable } from './anomaly-table/anomaly-table';
import { KpiCards } from './kpi-cards/kpi-cards';

/** Écran de consultation et de qualification des anomalies. */
@Component({
  selector: 'app-anomalies-page',
  imports: [KpiCards, AnomalyTable],
  templateUrl: './anomalies-page.html',
  styleUrl: './anomalies-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnomaliesPage implements OnInit {
  protected readonly store = inject(AnomalyStore);

  ngOnInit(): void {
    if (this.store.anomalies().length === 0) {
      this.store.load();
    }
  }
}
