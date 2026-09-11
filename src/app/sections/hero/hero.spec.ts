import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PROFILE } from '../../data/profile';
import { Hero } from './hero';

describe('Hero', () => {
  function render(): HTMLElement {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Hero);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('leads with the name as the page heading', () => {
    const heading = render().querySelector('h1');
    expect(heading?.textContent).toContain(PROFILE.name);
  });

  it('states the role, the location and the positioning line from profile data', () => {
    const text = render().textContent ?? '';

    expect(text).toContain(PROFILE.role);
    expect(text).toContain(PROFILE.location);
    expect(text).toContain(PROFILE.tagline);
  });

  it('offers a way into the work and a way to make contact', () => {
    const el = render();

    expect(el.querySelector('a[href="/#work"]')).toBeTruthy();
    expect(el.querySelector('a[href="/#contact"]')).toBeTruthy();
  });

  it('scales the heading fluidly rather than by breakpoint', () => {
    const heading = render().querySelector('h1') as HTMLElement;
    expect(heading.className).toContain('text-hero');
    expect(heading.className).not.toMatch(/(sm|md|lg|xl):text-/);
  });
});
