import { TestBed } from '@angular/core/testing';
import { AnomalyFilters, EMPTY_FILTERS } from '../../../core/models/anomaly-filters';
import { FilterBar } from './filter-bar';

describe('FilterBar', () => {
  function render(filters: AnomalyFilters = EMPTY_FILTERS, active = false) {
    const fixture = TestBed.createComponent(FilterBar);
    fixture.componentRef.setInput('filters', filters);
    fixture.componentRef.setInput('categories', ['Complétude', 'TVA']);
    fixture.componentRef.setInput('hasActiveFilters', active);
    fixture.detectChanges();

    const emitted: Partial<AnomalyFilters>[] = [];
    fixture.componentInstance.filtersChange.subscribe((f) => emitted.push(f));
    let resets = 0;
    fixture.componentInstance.reset.subscribe(() => resets++);

    const el = fixture.nativeElement as HTMLElement;
    return { el, emitted, resets: () => resets };
  }

  function choose(select: HTMLSelectElement, value: string) {
    select.value = value;
    select.dispatchEvent(new Event('change'));
  }

  it('propose les catégories reçues en option', () => {
    const { el } = render();
    const options = [...el.querySelectorAll<HTMLOptionElement>('#filter-category option')];
    expect(options.map((o) => o.textContent?.trim())).toEqual(['Toutes', 'Complétude', 'TVA']);
  });

  it('émet la recherche saisie', () => {
    const { el, emitted } = render();
    const input = el.querySelector<HTMLInputElement>('#filter-search')!;
    input.value = 'atlas';
    input.dispatchEvent(new Event('input'));
    expect(emitted).toEqual([{ search: 'atlas' }]);
  });

  it('émet chaque critère choisi, et null pour « Toutes »', () => {
    const { el, emitted } = render();
    choose(el.querySelector('#filter-severity')!, 'Critique');
    choose(el.querySelector('#filter-category')!, 'TVA');
    choose(el.querySelector('#filter-status')!, 'En cours');
    choose(el.querySelector('#filter-severity')!, '');
    expect(emitted).toEqual([
      { severity: 'Critique' },
      { category: 'TVA' },
      { status: 'En cours' },
      { severity: null },
    ]);
  });

  it('désactive « Réinitialiser » sans filtre actif', () => {
    const { el } = render();
    expect(el.querySelector<HTMLButtonElement>('[data-testid="reset-filters"]')!.disabled).toBe(true);
  });

  it('émet reset au clic quand un filtre est actif', () => {
    const { el, resets } = render({ ...EMPTY_FILTERS, status: 'Ouverte' }, true);
    const button = el.querySelector<HTMLButtonElement>('[data-testid="reset-filters"]')!;
    expect(button.disabled).toBe(false);
    button.click();
    expect(resets()).toBe(1);
  });

  it('reflète les filtres courants dans les champs', () => {
    const { el } = render({ ...EMPTY_FILTERS, status: 'Résolue', search: 'fac' }, true);
    expect(el.querySelector<HTMLSelectElement>('#filter-status')!.value).toBe('Résolue');
    expect(el.querySelector<HTMLInputElement>('#filter-search')!.value).toBe('fac');
  });
});
