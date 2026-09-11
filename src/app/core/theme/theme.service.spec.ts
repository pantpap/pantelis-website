import { TestBed } from '@angular/core/testing';
import { THEME_STORAGE_KEY, ThemeService } from './theme.service';

describe('ThemeService', () => {
  function systemPrefersLight(prefersLight: boolean): void {
    window.matchMedia = ((query: string) =>
      ({
        matches: prefersLight && query.includes('light'),
        media: query,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      }) as unknown as MediaQueryList) as typeof window.matchMedia;
  }

  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    TestBed.resetTestingModule();
  });

  it('follows the system preference when nothing is stored', () => {
    systemPrefersLight(true);
    expect(TestBed.inject(ThemeService).theme()).toBe('light');
  });

  it('falls back to dark when the system has no light preference', () => {
    systemPrefersLight(false);
    expect(TestBed.inject(ThemeService).theme()).toBe('dark');
  });

  it('prefers a stored choice over the system preference', () => {
    systemPrefersLight(true);
    localStorage.setItem(THEME_STORAGE_KEY, 'dark');

    expect(TestBed.inject(ThemeService).theme()).toBe('dark');
  });

  it('persists the choice when toggled', () => {
    systemPrefersLight(false);
    const service = TestBed.inject(ThemeService);

    service.toggle();

    expect(service.theme()).toBe('light');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
  });

  it('applies the active theme to the document element', () => {
    systemPrefersLight(false);
    const service = TestBed.inject(ThemeService);
    TestBed.tick();
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');

    service.toggle();
    TestBed.tick();
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });
});
