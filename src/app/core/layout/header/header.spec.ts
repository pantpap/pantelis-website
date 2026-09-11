import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Header, NAV_SECTIONS } from './header';

describe('Header', () => {
  function render(): HTMLElement {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Header);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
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
});
