import { TestBed } from '@angular/core/testing';
import { PROFILE } from '../../../data/profile';
import { Footer } from './footer';

describe('Footer', () => {
  function render(): HTMLElement {
    const fixture = TestBed.createComponent(Footer);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('uses a footer landmark', () => {
    expect(render().querySelector('footer')).toBeTruthy();
  });

  it('shows the name and the current year', () => {
    const text = render().textContent ?? '';
    expect(text).toContain('Pantelis Papasavvas');
    expect(text).toContain(String(new Date().getFullYear()));
  });

  it('links to the LinkedIn profile from the data file', () => {
    expect(render().querySelector(`a[href="${PROFILE.linkedin}"]`)).toBeTruthy();
  });
});
