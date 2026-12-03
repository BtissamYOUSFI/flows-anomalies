import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { Page } from '../../core/utils/paginate';

export type PageLink = number | 'ellipsis';

/**
 * Numéros de page à afficher : tous si peu de pages, sinon première, dernière,
 * page courante et ses voisines, séparées par des « … ».
 */
export function pageLinks(current: number, total: number): PageLink[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);

  const links: PageLink[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) {
      links.push('ellipsis');
    }
    links.push(p);
  });
  return links;
}

/** Pagination générique (composant de présentation). */
@Component({
  selector: 'app-paginator',
  templateUrl: './paginator.html',
  styleUrl: './paginator.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Paginator {
  readonly page = input.required<Page<unknown>>();
  readonly pageSizes = input<readonly number[]>([5, 10, 25]);

  readonly pageChange = output<number>();
  readonly pageSizeChange = output<number>();

  protected readonly links = computed(() => pageLinks(this.page().page, this.page().totalPages));
  protected readonly isFirst = computed(() => this.page().page <= 1);
  protected readonly isLast = computed(() => this.page().page >= this.page().totalPages);

  protected go(page: number): void {
    if (page !== this.page().page) {
      this.pageChange.emit(page);
    }
  }

  protected onPageSize(value: string): void {
    this.pageSizeChange.emit(Number(value));
  }
}
