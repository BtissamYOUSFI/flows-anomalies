import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { computeKpis } from '../../../core/utils/anomaly-kpis';
import { makeAnomaly } from '../../../testing/anomaly.fixtures';
import { KpiCards } from './kpi-cards';

registerLocaleData(localeFr);

/** Normalise les espaces insécables produits par le formatage fr-FR. */
const text = (el: Element | null) => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();

describe('KpiCards', () => {
  function render(anomalies = [makeAnomaly()]) {
    TestBed.configureTestingModule({
      imports: [KpiCards],
      providers: [{ provide: LOCALE_ID, useValue: 'fr-FR' }],
    });
    const fixture = TestBed.createComponent(KpiCards);
    fixture.componentRef.setInput('kpis', computeKpis(anomalies));
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('affiche le total et le nombre de critiques', () => {
    const el = render([
      makeAnomaly({ severity: 'Critique' }),
      makeAnomaly({ severity: 'Faible' }),
      makeAnomaly({ severity: 'Moyenne' }),
      makeAnomaly({ severity: 'Critique' }),
    ]);
    expect(text(el.querySelector('[data-testid="kpi-total"] .kpi-value'))).toBe('4');
    expect(text(el.querySelector('[data-testid="kpi-critical"] .kpi-value'))).toBe('2');
    expect(text(el.querySelector('[data-testid="kpi-critical"] .kpi-hint'))).toContain('50');
  });

  it('affiche une ligne de montant distincte par devise', () => {
    const el = render([
      makeAnomaly({ amountHt: 12500, currency: 'EUR' }),
      makeAnomaly({ amountHt: 8200, currency: 'MAD' }),
      makeAnomaly({ amountHt: 2200, currency: 'MAD' }),
    ]);
    const eur = text(el.querySelector('[data-currency="EUR"] .kpi-amount-value'));
    const mad = text(el.querySelector('[data-currency="MAD"] .kpi-amount-value'));
    expect(eur).toBe('12 500 €');
    expect(mad).toBe('10 400 MAD');
  });

  it('affiche un tiret quand aucune anomalie', () => {
    const el = render([]);
    expect(text(el.querySelector('[data-testid="kpi-amounts"] .kpi-value'))).toBe('—');
  });
});
