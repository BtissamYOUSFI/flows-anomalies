import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { AnomalyStore, PAGE_SIZES } from '../../core/services/anomaly.store';
import { Paginator } from '../../shared/paginator/paginator';
import { AnomalyDetail } from './anomaly-detail/anomaly-detail';
import { AnomalyTable } from './anomaly-table/anomaly-table';
import { FilterBar } from './filter-bar/filter-bar';
import { KpiCards } from './kpi-cards/kpi-cards';

/** Écran de consultation et de qualification des anomalies. */
@Component({
  selector: 'app-anomalies-page',
  imports: [FilterBar, KpiCards, AnomalyTable, AnomalyDetail, Paginator],
  templateUrl: './anomalies-page.html',
  styleUrl: './anomalies-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnomaliesPage implements OnInit {
  protected readonly store = inject(AnomalyStore);
  protected readonly pageSizes = PAGE_SIZES;

  ngOnInit(): void {
    if (this.store.anomalies().length === 0) {
      this.store.load();
    }
  }
}
