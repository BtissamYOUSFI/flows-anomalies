import { paginate } from './paginate';

const list = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

describe('paginate', () => {
  it('retourne la première page', () => {
    expect(paginate(list, 1, 5)).toEqual({
      items: [1, 2, 3, 4, 5],
      page: 1,
      pageSize: 5,
      totalPages: 2,
      totalItems: 10,
      from: 1,
      to: 5,
    });
  });

  it('retourne une dernière page incomplète', () => {
    const page = paginate(list, 4, 3);
    expect(page.items).toEqual([10]);
    expect(page.totalPages).toBe(4);
    expect(page.from).toBe(10);
    expect(page.to).toBe(10);
  });

  it('ramène une page trop grande sur la dernière page', () => {
    const page = paginate(list, 99, 5);
    expect(page.page).toBe(2);
    expect(page.items).toEqual([6, 7, 8, 9, 10]);
  });

  it('ramène une page nulle ou négative sur la première page', () => {
    expect(paginate(list, 0, 5).page).toBe(1);
    expect(paginate(list, -3, 5).page).toBe(1);
  });

  it('gère une liste vide (une page vide)', () => {
    expect(paginate([], 3, 5)).toEqual({
      items: [],
      page: 1,
      pageSize: 5,
      totalPages: 1,
      totalItems: 0,
      from: 0,
      to: 0,
    });
  });

  it('gère une taille de page supérieure à la liste', () => {
    const page = paginate(list, 1, 25);
    expect(page.items.length).toBe(10);
    expect(page.totalPages).toBe(1);
  });
});
