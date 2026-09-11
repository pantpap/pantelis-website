import { TestBed } from '@angular/core/testing';
import { SKILL_GROUPS } from '../../data/skills';
import { Skills } from './skills';

describe('Skills', () => {
  function render(): HTMLElement {
    const fixture = TestBed.createComponent(Skills);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('anchors the section so the nav can reach it', () => {
    expect(render().querySelector('section#skills')).toBeTruthy();
  });

  it('renders one card per skill group', () => {
    expect(render().querySelectorAll('[data-skill-group]').length).toBe(SKILL_GROUPS.length);
  });

  it('lists every item of every group as text, never colour alone', () => {
    const text = render().textContent ?? '';

    for (const group of SKILL_GROUPS) {
      expect(text).toContain(group.title);
      for (const item of group.items) {
        expect(text, `${group.id} should list ${item}`).toContain(item);
      }
    }
  });

  it('reflows from one column to four', () => {
    const grid = render().querySelector('[data-skill-grid]') as HTMLElement;
    expect(grid.className).toContain('sm:grid-cols-2');
    expect(grid.className).toContain('lg:grid-cols-4');
  });
});
