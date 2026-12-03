import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { AnomalyStore } from '../../core/services/anomaly.store';

/** Écran de consultation et de qualification des anomalies. */
@Component({
  selector: 'app-anomalies-page',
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
