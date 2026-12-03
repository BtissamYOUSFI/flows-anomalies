import { TestBed } from '@angular/core/testing';
import { SeverityBadge } from './severity-badge/severity-badge';
import { StatusBadge } from './status-badge/status-badge';

describe('Badges', () => {
  it.each([
    ['Critique', 'severity--critical'],
    ['Élevée', 'severity--high'],
    ['Moyenne', 'severity--medium'],
    ['Faible', 'severity--low'],
  ])('SeverityBadge « %s » utilise la classe %s', (severity, cssClass) => {
    const fixture = TestBed.createComponent(SeverityBadge);
    fixture.componentRef.setInput('severity', severity);
    fixture.detectChanges();
    const span = (fixture.nativeElement as HTMLElement).querySelector('span')!;
    expect(span.classList).toContain(cssClass);
    expect(span.textContent).toBe(severity);
  });

  it.each([
    ['Ouverte', 'status--open'],
    ['En cours', 'status--in-progress'],
    ['Résolue', 'status--resolved'],
  ])('StatusBadge « %s » utilise la classe %s', (status, cssClass) => {
    const fixture = TestBed.createComponent(StatusBadge);
    fixture.componentRef.setInput('status', status);
    fixture.detectChanges();
    const span = (fixture.nativeElement as HTMLElement).querySelector('span')!;
    expect(span.classList).toContain(cssClass);
    expect(span.textContent).toBe(status);
  });
});
