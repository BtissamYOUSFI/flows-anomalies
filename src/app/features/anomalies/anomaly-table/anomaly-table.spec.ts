import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Anomaly } from '../../../core/models/anomaly.model';
import { makeAnomaly } from '../../../testing/anomaly.fixtures';
import { AnomalyTable } from './anomaly-table';

registerLocaleData(localeFr);

const text = (el: Element | null) => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();

describe('AnomalyTable', () => {
  function render(anomalies: Anomaly[]) {
    TestBed.configureTestingModule({
      imports: [AnomalyTable],
      providers: [{ provide: LOCALE_ID, useValue: 'fr-FR' }],
    });
    const fixture = TestBed.createComponent(AnomalyTable);
    fixture.componentRef.setInput('anomalies', anomalies);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('affiche les colonnes demandées', () => {
    const el = render([makeAnomaly()]);
    const headers = [...el.querySelectorAll('th')].map((th) => text(th));
    expect(headers).toEqual([
      'Référence facture',
      'Fournisseur',
      'Entité',
      'Catégorie',
      'Gravité',
      'Statut',
      'Montant HT',
    ]);
  });

  it('affiche une ligne par anomalie avec ses informations', () => {
    const el = render([
      makeAnomaly({ id: 'AN-001' }),
      makeAnomaly({
        id: 'AN-003',
        invoiceRef: 'INV-MA-260018',
        invoiceDate: '2026-11-05',
        supplier: 'Maghreb Services',
        legalEntity: 'FLOWS Maroc SARL',
        category: 'Complétude',
        severity: 'Moyenne',
        status: 'En cours',
        amountHt: 8200,
        currency: 'MAD',
      }),
    ]);

    expect(el.querySelectorAll('tbody tr').length).toBe(2);
    expect(text(el.querySelector('[data-testid="row-count"]'))).toBe('2 anomalies');

    const row = el.querySelector('tr[data-id="AN-003"]')!;
    expect(text(row.querySelector('.ref'))).toBe('INV-MA-260018');
    expect(text(row.querySelector('.sub'))).toBe('05/11/2026');

    const cells = [...row.querySelectorAll('td')].slice(1).map((td) => text(td));
    expect(cells).toEqual([
      'Maghreb Services',
      'FLOWS Maroc SARL',
      'Complétude',
      'Moyenne',
      'En cours',
      '8 200 MAD',
    ]);
  });

  describe('sélection', () => {
    function renderWithSelection(selectedId: string | null) {
      TestBed.configureTestingModule({
        imports: [AnomalyTable],
        providers: [{ provide: LOCALE_ID, useValue: 'fr-FR' }],
      });
      const fixture = TestBed.createComponent(AnomalyTable);
      fixture.componentRef.setInput('anomalies', [
        makeAnomaly({ id: 'AN-001' }),
        makeAnomaly({ id: 'AN-002', invoiceRef: 'FAC-FR-260042' }),
      ]);
      fixture.componentRef.setInput('selectedId', selectedId);
      fixture.detectChanges();
      const selected: string[] = [];
      fixture.componentInstance.select.subscribe((id) => selected.push(id));
      return { el: fixture.nativeElement as HTMLElement, selected };
    }

    it('émet l’identifiant au clic sur une ligne', () => {
      const { el, selected } = renderWithSelection(null);
      el.querySelector<HTMLElement>('tr[data-id="AN-002"] td:nth-child(2)')!.click();
      expect(selected).toEqual(['AN-002']);
    });

    it('émet une seule fois au clic sur le bouton de la référence', () => {
      const { el, selected } = renderWithSelection(null);
      el.querySelector<HTMLButtonElement>('tr[data-id="AN-002"] button.ref')!.click();
      expect(selected).toEqual(['AN-002']);
    });

    it('met en évidence la ligne sélectionnée', () => {
      const { el } = renderWithSelection('AN-002');
      expect(el.querySelector('tr[data-id="AN-002"]')!.classList).toContain('selected');
      expect(el.querySelector('tr[data-id="AN-001"]')!.classList).not.toContain('selected');
      expect(
        el.querySelector('tr[data-id="AN-002"] button.ref')!.getAttribute('aria-pressed'),
      ).toBe('true');
    });
  });

  it('affiche le total de résultats fourni (toutes pages confondues)', () => {
    TestBed.configureTestingModule({
      imports: [AnomalyTable],
      providers: [{ provide: LOCALE_ID, useValue: 'fr-FR' }],
    });
    const fixture = TestBed.createComponent(AnomalyTable);
    fixture.componentRef.setInput('anomalies', [makeAnomaly()]);
    fixture.componentRef.setInput('total', 42);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(text(el.querySelector('[data-testid="row-count"]'))).toBe('42 anomalies');
    expect(el.querySelectorAll('tbody tr').length).toBe(1);
  });

  it('affiche un message quand la liste est vide', () => {
    const el = render([]);
    expect(text(el.querySelector('.empty'))).toContain('Aucune anomalie');
    expect(text(el.querySelector('[data-testid="row-count"]'))).toBe('0 anomalie');
  });
});
