import { TestBed } from '@angular/core/testing';
import { PROFILE } from '../../data/profile';
import { About } from './about';

describe('About', () => {
  function render(): HTMLElement {
    const fixture = TestBed.createComponent(About);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('anchors the section so the nav can reach it', () => {
    expect(render().querySelector('section#about')).toBeTruthy();
  });

  it('renders every intro paragraph from profile data', () => {
    const paragraphs = Array.from(render().querySelectorAll('[data-intro] p'));
    expect(paragraphs.length).toBe(PROFILE.intro.length);
  });

  it('names the section with its heading', () => {
    const section = render().querySelector('section#about');
    const labelledBy = section?.getAttribute('aria-labelledby');

    expect(labelledBy).toBeTruthy();
    expect(render().querySelector(`#${labelledBy}`)?.tagName).toBe('H2');
  });

  it('reserves no space for a photograph', () => {
    expect(render().querySelector('img')).toBeNull();
  });

  it('carries the stack marquee', () => {
    expect(render().querySelector('app-marquee')).toBeTruthy();
  });
});
