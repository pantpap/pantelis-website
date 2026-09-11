import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PROJECTS } from '../../data/projects';
import { Work } from './work';

describe('Work', () => {
  let fixture: ComponentFixture<Work>;

  function render(): HTMLElement {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(Work);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  function cards(el: HTMLElement): Element[] {
    return Array.from(el.querySelectorAll('[data-project-card]'));
  }

  function filters(el: HTMLElement): HTMLButtonElement[] {
    return Array.from(el.querySelectorAll('button[data-filter]'));
  }

  it('anchors the section so the nav can reach it', () => {
    expect(render().querySelector('section#work')).toBeTruthy();
  });

  it('shows every project before any filter is chosen', () => {
    expect(cards(render()).length).toBe(PROJECTS.length);
  });

  it('links every card to its own project page', () => {
    const el = render();
    const hrefs = Array.from(el.querySelectorAll('[data-project-card] a')).map((a) =>
      a.getAttribute('href'),
    );

    for (const project of PROJECTS) {
      expect(hrefs).toContain(`/work/${project.slug}`);
    }
  });

  it('offers one filter per category plus an all option', () => {
    const categories = new Set(PROJECTS.map((project) => project.category));
    expect(filters(render()).length).toBe(categories.size + 1);
  });

  it('narrows the grid to the chosen category', () => {
    const el = render();
    const button = filters(el).find((b) => b.dataset['filter'] === 'fullstack') as HTMLButtonElement;

    button.click();
    fixture.detectChanges();

    const expected = PROJECTS.filter((project) => project.category === 'fullstack').length;
    expect(cards(el).length).toBe(expected);
  });

  it('announces which filter is active', () => {
    const el = render();
    expect(filters(el)[0].getAttribute('aria-pressed')).toBe('true');

    const button = filters(el).find((b) => b.dataset['filter'] === 'frontend') as HTMLButtonElement;
    button.click();
    fixture.detectChanges();

    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(filters(el)[0].getAttribute('aria-pressed')).toBe('false');
  });

  it('reflows from one column to three', () => {
    const grid = render().querySelector('[data-work-grid]') as HTMLElement;
    expect(grid.className).toContain('sm:grid-cols-2');
    expect(grid.className).toContain('lg:grid-cols-3');
  });
});
