import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Marquee } from './marquee';

@Component({
  imports: [Marquee],
  template: `<app-marquee [items]="items()" />`,
})
class Host {
  readonly items = signal(['Angular', 'NestJS', 'TypeScript']);
}

describe('Marquee', () => {
  function render(): HTMLElement {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('duplicates the track so the loop has no seam', () => {
    const tracks = render().querySelectorAll('[data-marquee-track]');
    expect(tracks.length).toBe(2);
    expect(tracks[0].textContent).toBe(tracks[1].textContent);
  });

  it('is decorative, so assistive technology skips it', () => {
    expect(render().querySelector('[aria-hidden="true"]')).toBeTruthy();
  });

  it('renders every item it is given', () => {
    const text = render().querySelector('[data-marquee-track]')?.textContent ?? '';
    for (const item of ['Angular', 'NestJS', 'TypeScript']) {
      expect(text).toContain(item);
    }
  });
});
