import { registerLocaleData } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import localeFr from '@angular/common/locales/fr';
import { LOCALE_ID } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import dataset from '../../../../public/data/02_Dataset_Anomalies.json';
import { DATASET_URL } from '../../core/services/anomaly-data.service';
import { AnomaliesPage } from './anomalies-page';

registerLocaleData(localeFr);

const text = (el: Element | null) => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();

/**
 * Test d'intégration : la page complète alimentée par le JSON fourni
 * (seul l'appel HTTP est simulé).
 */
describe('AnomaliesPage (intégration avec le jeu de données fourni)', () => {
  let fixture: ComponentFixture<AnomaliesPage>;
  let el: HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [AnomaliesPage],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: LOCALE_ID, useValue: 'fr-FR' },
      ],
    });
    fixture = TestBed.createComponent(AnomaliesPage);
    fixture.detectChanges();
    TestBed.inject(HttpTestingController).expectOne(DATASET_URL).flush(dataset);
    await fixture.whenStable();
    el = fixture.nativeElement as HTMLElement;
  });

  const kpi = (id: string) => text(el.querySelector(`[data-testid="${id}"] .kpi-value`));
  const amount = (currency: string) =>
    text(el.querySelector(`[data-currency="${currency}"] .kpi-amount-value`));
  const rowIds = () =>
    [...el.querySelectorAll('tbody tr[data-id]')].map((tr) => tr.getAttribute('data-id'));

  async function choose(selector: string, value: string) {
    const select = el.querySelector<HTMLSelectElement>(selector)!;
    select.value = value;
    select.dispatchEvent(new Event('change'));
    await fixture.whenStable();
  }

  const range = () => text(el.querySelector('[data-testid="page-range"]'));

  async function click(selector: string) {
    el.querySelector<HTMLElement>(selector)!.click();
    await fixture.whenStable();
  }

  async function search(value: string) {
    const input = el.querySelector<HTMLInputElement>('#filter-search')!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  it('affiche les indicateurs du jeu de données (devises séparées)', () => {
    expect(kpi('kpi-total')).toBe('10');
    expect(kpi('kpi-critical')).toBe('2');
    expect(amount('EUR')).toBe('23 280 €');
    expect(amount('MAD')).toBe('35 700 MAD');
    // 10 résultats : tous visibles sur une seule page (10 lignes par page par défaut).
    expect(text(el.querySelector('[data-testid="row-count"]'))).toBe('10 anomalies');
    expect(rowIds()).toEqual([
      'AN-004', 'AN-001', 'AN-009', 'AN-006', 'AN-002',
      'AN-010', 'AN-007', 'AN-003', 'AN-008', 'AN-005',
    ]);
  });

  describe('pagination', () => {
    const prev = () => el.querySelector<HTMLButtonElement>('[data-testid="prev-page"]')!;
    const next = () => el.querySelector<HTMLButtonElement>('[data-testid="next-page"]')!;

    it('affiche 10 lignes par page par défaut (une seule page ici)', () => {
      expect(range()).toBe('1–10 sur 10');
      expect(el.querySelector<HTMLSelectElement>('[data-testid="page-size"]')!.value).toBe('10');
      expect(prev().disabled).toBe(true);
      expect(next().disabled).toBe(true);
      expect(el.querySelector('[data-page="2"]')).toBeNull();
    });

    it('avec 5 lignes par page, permet d’aller à la page suivante', async () => {
      await choose('[data-testid="page-size"]', '5');
      expect(rowIds()).toEqual(['AN-004', 'AN-001', 'AN-009', 'AN-006', 'AN-002']);
      expect(range()).toBe('1–5 sur 10');

      await click('[data-testid="next-page"]');

      expect(rowIds()).toEqual(['AN-010', 'AN-007', 'AN-003', 'AN-008', 'AN-005']);
      expect(range()).toBe('6–10 sur 10');
      expect(next().disabled).toBe(true);
      expect(el.querySelector('[data-page="2"]')!.getAttribute('aria-current')).toBe('page');
    });

    it('permet d’aller directement à une page', async () => {
      await choose('[data-testid="page-size"]', '5');
      await click('[data-page="2"]');
      expect(range()).toBe('6–10 sur 10');
      await click('[data-page="1"]');
      expect(range()).toBe('1–5 sur 10');
    });

    it('revient à la première page quand un filtre change', async () => {
      await choose('[data-testid="page-size"]', '5');
      await click('[data-testid="next-page"]');
      await choose('#filter-status', 'Ouverte');
      expect(range()).toBe('1–5 sur 5');
      expect(rowIds()).toEqual(['AN-001', 'AN-006', 'AN-010', 'AN-003', 'AN-008']);
    });

    it('les indicateurs portent sur toute la sélection, pas seulement la page', async () => {
      await choose('[data-testid="page-size"]', '5');
      await click('[data-testid="next-page"]');
      expect(rowIds().length).toBe(5);
      expect(kpi('kpi-total')).toBe('10');
    });
  });

  it('filtre par gravité et met à jour les indicateurs', async () => {
    await choose('#filter-severity', 'Critique');
    expect(rowIds().sort()).toEqual(['AN-001', 'AN-004']);
    expect(kpi('kpi-total')).toBe('2');
    expect(amount('EUR')).toBe('12 500 €');
    expect(amount('MAD')).toBe('15 400 MAD');
    expect(el.querySelector('[data-testid="kpi-scope"]')).not.toBeNull();
  });

  it('combine le filtre statut et la recherche', async () => {
    await choose('#filter-status', 'Ouverte');
    await search('INV-MA');
    // Anomalies ouvertes sur des factures marocaines : uniquement en MAD.
    expect(rowIds().sort()).toEqual(['AN-003', 'AN-006', 'AN-008', 'AN-010']);
    expect(el.querySelector('[data-currency="EUR"]')).toBeNull();
    expect(amount('MAD')).toBe('20 300 MAD');
  });

  it('recherche par nom de fournisseur (partiel, insensible à la casse)', async () => {
    await search('atlas');
    // « Atlas Fournitures » (FR et MA) et « Techno Atlas ».
    expect(rowIds().sort()).toEqual(['AN-001', 'AN-004', 'AN-006']);
  });

  it('recherche sans tenir compte des accents', async () => {
    await search('batiment');
    expect(rowIds()).toEqual(['AN-008']);
  });

  it('recherche par référence facture exacte', async () => {
    await search('FAC-FR-260042');
    expect(rowIds()).toEqual(['AN-002']);
  });

  it('ouvre le détail au clic sur une ligne, puis le ferme', async () => {
    const detail = () => el.querySelector('[data-testid="anomaly-detail"]');
    expect(detail()).toBeNull();

    el.querySelector<HTMLElement>('tr[data-id="AN-003"]')!.click();
    await fixture.whenStable();
    expect(text(detail()!.querySelector('h2'))).toBe('INV-MA-260018');
    expect(text(detail())).toContain('Adresse de facturation incomplète.');
    expect(text(detail())).toContain('MISSING_BILLING_ADDRESS');
    expect(el.querySelector('tr[data-id="AN-003"]')!.classList).toContain('selected');

    el.querySelector<HTMLButtonElement>('[data-testid="close-detail"]')!.click();
    await fixture.whenStable();
    expect(detail()).toBeNull();
  });

  describe('changement de statut', () => {
    const rowStatus = (id: string) => text(el.querySelector(`tr[data-id="${id}"] app-status-badge`));
    const detail = () => el.querySelector('[data-testid="anomaly-detail"]')!;

    async function openAndSetStatus(id: string, status: string) {
      el.querySelector<HTMLElement>(`tr[data-id="${id}"]`)!.click();
      await fixture.whenStable();
      detail().querySelector<HTMLInputElement>(`input[data-status="${status}"]`)!.click();
      await fixture.whenStable();
    }

    it('rend le nouveau statut visible dans le tableau et le détail', async () => {
      expect(rowStatus('AN-001')).toBe('Ouverte');

      await openAndSetStatus('AN-001', 'Résolue');

      expect(rowStatus('AN-001')).toBe('Résolue');
      expect(text(detail().querySelector('app-status-badge'))).toBe('Résolue');
      expect(text(detail().querySelector('[data-testid="status-feedback"]'))).toBe(
        'Statut mis à jour : Résolue',
      );
    });

    it('met à jour la liste et les indicateurs quand un filtre statut est actif', async () => {
      await choose('#filter-status', 'Ouverte');
      expect(kpi('kpi-total')).toBe('5');
      expect(kpi('kpi-critical')).toBe('1');

      await openAndSetStatus('AN-001', 'En cours');

      // AN-001 (critique, 12 500 €) n'est plus « Ouverte » : il sort de la sélection.
      expect(rowIds()).not.toContain('AN-001');
      expect(kpi('kpi-total')).toBe('4');
      expect(kpi('kpi-critical')).toBe('0');
      expect(el.querySelector('[data-currency="EUR"]')).toBeNull();
      // Le détail reste ouvert pour permettre de revenir sur le choix.
      expect(text(detail().querySelector('app-status-badge'))).toBe('En cours');
    });
  });

  it('affiche un message quand aucun résultat, puis réinitialise', async () => {
    await search('introuvable');
    expect(rowIds()).toEqual([]);
    expect(text(el.querySelector('.empty'))).toContain('Aucune anomalie');
    expect(kpi('kpi-total')).toBe('0');
    expect(range()).toBe('Aucun résultat');

    el.querySelector<HTMLButtonElement>('[data-testid="reset-filters"]')!.click();
    await fixture.whenStable();
    expect(text(el.querySelector('[data-testid="row-count"]'))).toBe('10 anomalies');
    expect(range()).toBe('1–10 sur 10');
    expect(el.querySelector<HTMLInputElement>('#filter-search')!.value).toBe('');
  });
});
