import { TestBed } from '@angular/core/testing';
import { AnomalyStatus } from '../../../core/models/anomaly.model';
import { StatusSelector } from './status-selector';

describe('StatusSelector', () => {
  function render(status: AnomalyStatus) {
    const fixture = TestBed.createComponent(StatusSelector);
    fixture.componentRef.setInput('status', status);
    fixture.detectChanges();
    const emitted: AnomalyStatus[] = [];
    fixture.componentInstance.statusChange.subscribe((s) => emitted.push(s));
    return { el: fixture.nativeElement as HTMLElement, emitted };
  }

  const radio = (el: HTMLElement, status: string) =>
    el.querySelector<HTMLInputElement>(`input[data-status="${status}"]`)!;

  it('propose les trois statuts et coche le statut courant', () => {
    const { el } = render('En cours');
    const radios = [...el.querySelectorAll<HTMLInputElement>('input[type="radio"]')];
    expect(radios.map((r) => r.value)).toEqual(['Ouverte', 'En cours', 'Résolue']);
    expect(radios.filter((r) => r.checked).map((r) => r.value)).toEqual(['En cours']);
  });

  it('émet le nouveau statut choisi', () => {
    const { el, emitted } = render('Ouverte');
    radio(el, 'Résolue').click();
    expect(emitted).toEqual(['Résolue']);
  });

  it('n’émet rien si le statut choisi est déjà le statut courant', () => {
    const { el, emitted } = render('Ouverte');
    radio(el, 'Ouverte').dispatchEvent(new Event('change'));
    expect(emitted).toEqual([]);
  });
});
