import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { effect, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';

export type Theme = 'dark' | 'light';

export const THEME_STORAGE_KEY = 'pp-theme';

/**
 * Resolves the active theme once per session: an explicit stored choice wins,
 * otherwise the operating system preference decides, with dark as the floor.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly theme = signal<Theme>(this.resolveInitialTheme());

  constructor() {
    effect(() => {
      if (this.isBrowser) {
        this.document.documentElement.setAttribute('data-theme', this.theme());
      }
    });
  }

  toggle(): void {
    const next: Theme = this.theme() === 'dark' ? 'light' : 'dark';
    this.theme.set(next);
    this.persist(next);
  }

  private resolveInitialTheme(): Theme {
    if (!this.isBrowser) {
      return 'dark';
    }

    const stored = this.read();
    if (stored) {
      return stored;
    }

    // matchMedia is absent in some test and prerender environments; dark is the floor.
    const media = this.document.defaultView?.matchMedia?.('(prefers-color-scheme: light)');
    return media?.matches ? 'light' : 'dark';
  }

  private read(): Theme | null {
    try {
      const stored = localStorage.getItem(THEME_STORAGE_KEY);
      return stored === 'dark' || stored === 'light' ? stored : null;
    } catch {
      return null;
    }
  }

  private persist(theme: Theme): void {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Private browsing or blocked storage: the choice simply does not survive a reload.
    }
  }
}
