import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { AnomalyFilters } from '../../../core/models/anomaly-filters';
import { AnomalyStatus, SEVERITIES, STATUSES, Severity } from '../../../core/models/anomaly.model';

/** Barre de recherche et de filtres (composant de présentation). */
@Component({
  selector: 'app-filter-bar',
  templateUrl: './filter-bar.html',
  styleUrl: './filter-bar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FilterBar {
  readonly filters = input.required<AnomalyFilters>();
  readonly categories = input.required<readonly string[]>();
  readonly hasActiveFilters = input(false);

  readonly filtersChange = output<Partial<AnomalyFilters>>();
  readonly reset = output<void>();

  protected readonly severities = SEVERITIES;
  protected readonly statuses = STATUSES;

  protected onSearch(value: string): void {
    this.filtersChange.emit({ search: value });
  }

  // La valeur "" de l'option « Toutes » correspond à l'absence de filtre (null).
  protected onSeverity(value: string): void {
    this.filtersChange.emit({ severity: (value || null) as Severity | null });
  }

  protected onCategory(value: string): void {
    this.filtersChange.emit({ category: value || null });
  }

  protected onStatus(value: string): void {
    this.filtersChange.emit({ status: (value || null) as AnomalyStatus | null });
  }
}
