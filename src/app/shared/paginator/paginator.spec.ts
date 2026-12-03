import { TestBed } from '@angular/core/testing';
import { paginate } from '../../core/utils/paginate';
import { Paginator, pageLinks } from './paginator';

const text = (el: Element | null) => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();

describe('pageLinks', () => {
  it('affiche toutes les pages jusqu’à 7', () => {
    expect(pageLinks(1, 1)).toEqual([1]);
    expect(pageLinks(3, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it('résume avec des « … » au-delà de 7 pages', () => {
    expect(pageLinks(1, 20)).toEqual([1, 2, 'ellipsis', 20]);
    expect(pageLinks(10, 20)).toEqual([1, 'ellipsis', 9, 10, 11, 'ellipsis', 20]);
    expect(pageLinks(20, 20)).toEqual([1, 'ellipsis', 19, 20]);
  });
});

describe('Paginator', () => {
  const list = Array.from({ length: 12 }, (_, i) => i + 1);

  function render(page: number, pageSize = 5) {
    const fixture = TestBed.createComponent(Paginator);
    fixture.componentRef.setInput('page', paginate(list, page, pageSize));
    fixture.detectChanges();
    const pages: number[] = [];
    const sizes: number[] = [];
    fixture.componentInstance.pageChange.subscribe((p) => pages.push(p));
    fixture.componentInstance.pageSizeChange.subscribe((s) => sizes.push(s));
    return { el: fixture.nativeElement as HTMLElement, pages, sizes };
  }

  const button = (el: HTMLElement, selector: string) => el.querySelector<HTMLButtonElement>(selector)!;

  it('affiche la plage affichée et le total', () => {
    expect(text(render(2).el.querySelector('[data-testid="page-range"]'))).toBe('6–10 sur 12');
  });

  it('désactive « précédent » en page 1 et « suivant » en dernière page', () => {
    expect(button(render(1).el, '[data-testid="prev-page"]').disabled).toBe(true);
    expect(button(render(1).el, '[data-testid="next-page"]').disabled).toBe(false);
    expect(button(render(3).el, '[data-testid="next-page"]').disabled).toBe(true);
  });

  it('émet la page demandée', () => {
    const { el, pages } = render(2);
    button(el, '[data-testid="prev-page"]').click();
    button(el, '[data-testid="next-page"]').click();
    button(el, '[data-page="3"]').click();
    expect(pages).toEqual([1, 3, 3]);
  });

  it('n’émet rien au clic sur la page courante, marquée aria-current', () => {
    const { el, pages } = render(2);
    const current = button(el, '[data-page="2"]');
    expect(current.getAttribute('aria-current')).toBe('page');
    current.click();
    expect(pages).toEqual([]);
  });

  it('émet la nouvelle taille de page', () => {
    const { el, sizes } = render(1);
    const select = el.querySelector<HTMLSelectElement>('[data-testid="page-size"]')!;
    expect(select.value).toBe('5');
    select.value = '25';
    select.dispatchEvent(new Event('change'));
    expect(sizes).toEqual([25]);
  });
});
