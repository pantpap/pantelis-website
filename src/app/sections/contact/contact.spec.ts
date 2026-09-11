import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PROFILE } from '../../data/profile';
import { Profile } from '../../models/content';
import { Contact } from './contact';

@Component({
  imports: [Contact],
  template: `<app-contact [profile]="profile()" />`,
})
class Host {
  readonly profile = signal<Profile>(PROFILE);
}

const COMPLETE: Profile = {
  ...PROFILE,
  email: 'someone@example.com',
  github: 'https://github.com/example',
  cvPath: 'cv.pdf',
};

describe('Contact', () => {
  function render(profile: Profile): HTMLElement {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.profile.set(profile);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('anchors the section so the nav can reach it', () => {
    expect(render(PROFILE).querySelector('section#contact')).toBeTruthy();
  });

  it('offers a mailto link with a prefilled subject when an email is known', () => {
    const link = render(COMPLETE).querySelector('a[href^="mailto:"]');

    expect(link?.getAttribute('href')).toContain('someone@example.com');
    expect(link?.getAttribute('href')).toContain('subject=');
  });

  it('falls back to LinkedIn when no email has been supplied', () => {
    const el = render({ ...PROFILE, email: null });

    expect(el.querySelector('a[href^="mailto:"]')).toBeNull();
    expect(el.querySelector(`a[href="${PROFILE.linkedin}"]`)).toBeTruthy();
  });

  it('hides the CV download while the file is absent', () => {
    expect(render({ ...COMPLETE, cvPath: null }).querySelector('[data-cv]')).toBeNull();
    expect(render(COMPLETE).querySelector('[data-cv]')).toBeTruthy();
  });

  it('opens external profiles in a new tab, safely and with a name', () => {
    const links = Array.from(
      render(COMPLETE).querySelectorAll<HTMLAnchorElement>('a[target="_blank"]'),
    );

    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      expect(link.getAttribute('rel')).toContain('noopener');
      expect((link.textContent ?? '').trim().length + (link.getAttribute('aria-label')?.length ?? 0))
        .toBeGreaterThan(0);
    }
  });

  it('reads every contact detail from profile data', () => {
    const el = render(COMPLETE);
    expect(el.querySelector('a[href="https://github.com/example"]')).toBeTruthy();
  });
});
