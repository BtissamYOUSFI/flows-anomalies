import { EMPTY_FILTERS } from '../models/anomaly-filters';
import { makeAnomaly } from '../../testing/anomaly.fixtures';
import { filterAnomalies, hasActiveFilters, listCategories, normalizeText } from './anomaly-filter';

const data = [
  makeAnomaly({ id: '1', invoiceRef: 'FAC-FR-260041', supplier: 'Atlas Fournitures', category: 'TVA', severity: 'Critique', status: 'Ouverte' }),
  makeAnomaly({ id: '2', invoiceRef: 'FAC-FR-260042', supplier: 'Bureau Central', category: 'Référentiel', severity: 'Élevée', status: 'En cours' }),
  makeAnomaly({ id: '3', invoiceRef: 'INV-MA-260018', supplier: 'Maghreb Services', category: 'Complétude', severity: 'Moyenne', status: 'Ouverte' }),
  makeAnomaly({ id: '4', invoiceRef: 'INV-MA-260019', supplier: 'Atlas Maroc', category: 'TVA', severity: 'Critique', status: 'Résolue' }),
];

const ids = (list: { id: string }[]) => list.map((a) => a.id);

describe('filterAnomalies', () => {
  it('retourne tout sans filtre', () => {
    expect(ids(filterAnomalies(data, EMPTY_FILTERS))).toEqual(['1', '2', '3', '4']);
  });

  it('filtre par gravité', () => {
    expect(ids(filterAnomalies(data, { ...EMPTY_FILTERS, severity: 'Critique' }))).toEqual(['1', '4']);
  });

  it('filtre par catégorie', () => {
    expect(ids(filterAnomalies(data, { ...EMPTY_FILTERS, category: 'Référentiel' }))).toEqual(['2']);
  });

  it('filtre par statut', () => {
    expect(ids(filterAnomalies(data, { ...EMPTY_FILTERS, status: 'Ouverte' }))).toEqual(['1', '3']);
  });

  it('combine les filtres (ET)', () => {
    const filters = { ...EMPTY_FILTERS, severity: 'Critique' as const, category: 'TVA', status: 'Ouverte' as const };
    expect(ids(filterAnomalies(data, filters))).toEqual(['1']);
  });

  it('combine filtres et recherche', () => {
    const filters = { ...EMPTY_FILTERS, category: 'TVA', search: 'maroc' };
    expect(ids(filterAnomalies(data, filters))).toEqual(['4']);
  });

  it('recherche sur une partie de la référence facture', () => {
    expect(ids(filterAnomalies(data, { ...EMPTY_FILTERS, search: 'inv-ma' }))).toEqual(['3', '4']);
  });

  it('recherche sur le fournisseur, sans tenir compte de la casse ni des espaces', () => {
    expect(ids(filterAnomalies(data, { ...EMPTY_FILTERS, search: '  ATLAS ' }))).toEqual(['1', '4']);
  });

  it('ne recherche pas dans les autres champs (ex. catégorie)', () => {
    expect(filterAnomalies(data, { ...EMPTY_FILTERS, search: 'TVA' })).toEqual([]);
  });

  it('retourne une liste vide si rien ne correspond', () => {
    expect(filterAnomalies(data, { ...EMPTY_FILTERS, search: 'inconnu' })).toEqual([]);
  });
});

describe('normalizeText', () => {
  it('supprime accents, majuscules et espaces superflus', () => {
    expect(normalizeText('  Référentiel Élevée ')).toBe('referentiel elevee');
  });
});

describe('hasActiveFilters', () => {
  it('est faux pour les filtres vides ou une recherche faite d’espaces', () => {
    expect(hasActiveFilters(EMPTY_FILTERS)).toBe(false);
    expect(hasActiveFilters({ ...EMPTY_FILTERS, search: '   ' })).toBe(false);
  });

  it('est vrai dès qu’un critère est renseigné', () => {
    expect(hasActiveFilters({ ...EMPTY_FILTERS, status: 'Résolue' })).toBe(true);
    expect(hasActiveFilters({ ...EMPTY_FILTERS, search: 'fac' })).toBe(true);
  });
});

describe('listCategories', () => {
  it('retourne les catégories uniques triées', () => {
    expect(listCategories(data)).toEqual(['Complétude', 'Référentiel', 'TVA']);
  });
});
