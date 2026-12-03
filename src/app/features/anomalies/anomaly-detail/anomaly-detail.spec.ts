import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { LOCALE_ID } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnomalyStatus } from '../../../core/models/anomaly.model';
import { makeAnomaly } from '../../../testing/anomaly.fixtures';
import { AnomalyDetail } from './anomaly-detail';

registerLocaleData(localeFr);

const text = (el: Element | null) => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();

describe('AnomalyDetail', () => {
  let fixture: ComponentFixture<AnomalyDetail>;

  function render() {
    TestBed.configureTestingModule({
      imports: [AnomalyDetail],
      providers: [{ provide: LOCALE_ID, useValue: 'fr-FR' }],
    });
    fixture = TestBed.createComponent(AnomalyDetail);
    fixture.componentRef.setInput(
      'anomaly',
      makeAnomaly({
        id: 'AN-002',
        invoiceRef: 'FAC-FR-260042',
        invoiceDate: '2026-11-04',
        supplier: 'Bureau Central',
        category: 'Référentiel',
        severity: 'Élevée',
        status: 'En cours',
        amountHt: 3480,
        currency: 'EUR',
        description: 'Identifiant fournisseur absent du référentiel validé.',
        ruleCode: 'UNKNOWN_SUPPLIER',
      }),
    );
    fixture.detectChanges();
    let closed = 0;
    fixture.componentInstance.close.subscribe(() => closed++);
    return { el: fixture.nativeElement as HTMLElement, closed: () => closed };
  }

  it('affiche toutes les informations de l’anomalie', () => {
    const { el } = render();
    const content = text(el);
    expect(text(el.querySelector('h2'))).toBe('FAC-FR-260042');
    expect(content).toContain('Anomalie AN-002');
    expect(content).toContain('Identifiant fournisseur absent du référentiel validé.');
    expect(text(el.querySelector('[data-testid="rule-code"]'))).toBe('UNKNOWN_SUPPLIER');
    expect(content).toContain('3 480,00 €');
    expect(content).toContain('4 novembre 2026');
    expect(content).toContain('Bureau Central');
    expect(content).toContain('FLOWS France SAS');
    expect(content).toContain('Référentiel');
    expect(text(el.querySelector('app-severity-badge'))).toBe('Élevée');
    expect(text(el.querySelector('app-status-badge'))).toBe('En cours');
  });

  it('émet close au clic sur le bouton de fermeture', () => {
    const { el, closed } = render();
    el.querySelector<HTMLButtonElement>('[data-testid="close-detail"]')!.click();
    expect(closed()).toBe(1);
  });

  it('émet le statut choisi et affiche une confirmation', () => {
    const { el } = render();
    const emitted: AnomalyStatus[] = [];
    fixture.componentInstance.statusChange.subscribe((s) => emitted.push(s));

    el.querySelector<HTMLInputElement>('input[data-status="Résolue"]')!.click();
    fixture.detectChanges();

    expect(emitted).toEqual(['Résolue']);
    expect(text(el.querySelector('[data-testid="status-feedback"]'))).toBe(
      'Statut mis à jour : Résolue',
    );
  });

  it('conserve la confirmation quand la même anomalie est mise à jour (nouvelle instance)', () => {
    const { el } = render();
    el.querySelector<HTMLInputElement>('input[data-status="Résolue"]')!.click();
    // Simule le retour du store : même identifiant, nouvel objet avec le nouveau statut.
    fixture.componentRef.setInput('anomaly', { ...fixture.componentInstance.anomaly(), status: 'Résolue' });
    fixture.detectChanges();

    expect(text(el.querySelector('[data-testid="status-feedback"]'))).toBe(
      'Statut mis à jour : Résolue',
    );
    expect(text(el.querySelector('app-status-badge'))).toBe('Résolue');
  });

  it('efface la confirmation quand une autre anomalie est affichée', () => {
    const { el } = render();
    el.querySelector<HTMLInputElement>('input[data-status="Résolue"]')!.click();
    fixture.detectChanges();

    fixture.componentRef.setInput('anomaly', makeAnomaly({ id: 'AN-009' }));
    fixture.detectChanges();

    expect(text(el.querySelector('[data-testid="status-feedback"]'))).toBe('');
  });

  it('émet close sur la touche Échap', () => {
    const { closed } = render();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(closed()).toBe(1);
  });
});
