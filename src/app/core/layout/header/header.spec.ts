import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ThemeService } from '../../theme/theme.service';
import { Header, NAV_SECTIONS } from './header';

describe('Header', () => {
  let fixture: ComponentFixture<Header>;

  function render(): HTMLElement {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(Header);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  function menuButton(el: HTMLElement): HTMLButtonElement {
    return el.querySelector('button[aria-controls]') as HTMLButtonElement;
  }

  function openMenu(el: HTMLElement): void {
    menuButton(el).click();
    fixture.detectChanges();
  }

  it('renders one navigation link per section', () => {
    const links = render().querySelectorAll('nav a[href*="#"]');
    expect(links.length).toBe(NAV_SECTIONS.length);
  });

  it('links to each section by fragment', () => {
    const hrefs = Array.from(render().querySelectorAll('nav a[href*="#"]')).map((a) =>
      a.getAttribute('href'),
    );
    for (const section of NAV_SECTIONS) {
      expect(hrefs).toContain(`/#${section.id}`);
    }
  });

  it('uses a landmark header with a nav inside', () => {
    const el = render();
    expect(el.querySelector('header')).toBeTruthy();
    expect(el.querySelector('header nav')).toBeTruthy();
  });

  it('offers a skip link to the main content', () => {
    const skip = render().querySelector('a[href="#main-content"]');
    expect(skip).toBeTruthy();
    expect(skip?.textContent?.toLowerCase()).toContain('skip');
  });

  it('exposes a menu button for small screens, collapsed by default', () => {
    const button = render().querySelector('button[aria-controls]');
    expect(button).toBeTruthy();
    expect(button?.getAttribute('aria-expanded')).toBe('false');
  });

  describe('mobile menu', () => {
    it('opens on the menu button and exposes the overlay it controls', () => {
      const el = render();
      openMenu(el);

      expect(menuButton(el).getAttribute('aria-expanded')).toBe('true');
      expect(el.querySelector('#mobile-menu')).toBeTruthy();
    });

    it('lists every section in the overlay', () => {
      const el = render();
      openMenu(el);

      const links = el.querySelectorAll('#mobile-menu a[href*="#"]');
      expect(links.length).toBe(NAV_SECTIONS.length);
    });

    it('locks page scroll while open and releases it on close', () => {
      const el = render();
      openMenu(el);
      expect(document.body.style.overflow).toBe('hidden');

      menuButton(el).click();
      fixture.detectChanges();
      expect(document.body.style.overflow).not.toBe('hidden');
    });

    it('closes on Escape and returns focus to the button', () => {
      const el = render();
      openMenu(el);

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      fixture.detectChanges();

      expect(menuButton(el).getAttribute('aria-expanded')).toBe('false');
      expect(el.querySelector('#mobile-menu')).toBeNull();
      expect(document.activeElement).toBe(menuButton(el));
    });

    it('closes when a section link is chosen', () => {
      const el = render();
      openMenu(el);

      (el.querySelector('#mobile-menu a[href*="#"]') as HTMLAnchorElement).click();
      fixture.detectChanges();

      expect(menuButton(el).getAttribute('aria-expanded')).toBe('false');
    });

    it('keeps focus inside the overlay when tabbing past the last item', () => {
      const el = render();
      openMenu(el);

      const focusable = Array.from(
        el.querySelectorAll<HTMLElement>('#mobile-menu a, #mobile-menu button'),
      );
      const last = focusable[focusable.length - 1];
      last.focus();
      last.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
      fixture.detectChanges();

      expect(document.activeElement).toBe(focusable[0]);
    });
  });

  describe('theme toggle', () => {
    function themeButton(el: HTMLElement): HTMLButtonElement {
      return el.querySelector('button[data-theme-toggle]') as HTMLButtonElement;
    }

    it('names the action it performs, not just the icon', () => {
      const el = render();
      const theme = TestBed.inject(ThemeService);
      const target = theme.theme() === 'dark' ? 'light' : 'dark';

      expect(themeButton(el).getAttribute('aria-label')?.toLowerCase()).toContain(target);
    });

    it('flips the active theme when pressed', () => {
      const el = render();
      const theme = TestBed.inject(ThemeService);
      const before = theme.theme();

      themeButton(el).click();
      fixture.detectChanges();

      expect(theme.theme()).not.toBe(before);
    });
  });
});
