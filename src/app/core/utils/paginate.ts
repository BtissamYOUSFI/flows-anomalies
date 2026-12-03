export interface Page<T> {
  items: T[];
  /** Page courante (1-based), toujours valide : bornée entre 1 et totalPages. */
  page: number;
  pageSize: number;
  totalPages: number;
  totalItems: number;
  /** Rang (1-based) du premier et du dernier élément affiché ; 0 si la liste est vide. */
  from: number;
  to: number;
}

/**
 * Découpe une liste en pages. Une page hors limites est ramenée dans les bornes
 * (ex. la liste a rétréci après un filtre ou un changement de statut).
 */
export function paginate<T>(list: readonly T[], page: number, pageSize: number): Page<T> {
  const size = Math.max(1, Math.floor(pageSize));
  const totalItems = list.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / size));
  const current = Math.min(Math.max(1, Math.floor(page)), totalPages);
  const start = (current - 1) * size;
  const items = list.slice(start, start + size);

  return {
    items,
    page: current,
    pageSize: size,
    totalPages,
    totalItems,
    from: totalItems === 0 ? 0 : start + 1,
    to: start + items.length,
  };
}
