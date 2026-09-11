import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ExperienceEntry } from '../../models/content';
import { Experience } from './experience';

const ENTRIES: ExperienceEntry[] = [
  {
    company: 'Current Company',
    title: 'Senior Frontend Engineer',
    location: 'Athens, Greece',
    start: '2022-03',
    end: null,
    impact: 'Owns the Angular client and the services it talks to.',
  },
  {
    company: 'Previous Company',
    title: 'Frontend Engineer',
    location: 'Rhodes, Greece',
    start: '2019-01',
    end: '2022-02',
    impact: 'Shipped the customer portal and its component library.',
  },
];

@Component({
  imports: [Experience],
  template: `<app-experience [entries]="entries()" />`,
})
class Host {
  readonly entries = signal<readonly ExperienceEntry[]>(ENTRIES);
}

describe('Experience', () => {
  function render(entries: readonly ExperienceEntry[]): HTMLElement {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.entries.set(entries);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('renders one item per entry', () => {
    expect(render(ENTRIES).querySelectorAll('[data-experience-entry]').length).toBe(ENTRIES.length);
  });

  it('shows the company, the title and the line of impact', () => {
    const text = render(ENTRIES).textContent ?? '';

    for (const entry of ENTRIES) {
      expect(text).toContain(entry.company);
      expect(text).toContain(entry.title);
      expect(text).toContain(entry.impact);
    }
  });

  it('marks up dates as machine-readable time elements', () => {
    const times = Array.from(render(ENTRIES).querySelectorAll('time'));

    expect(times.length).toBeGreaterThan(0);
    for (const time of times) {
      expect(time.getAttribute('datetime')).toMatch(/^\d{4}(-\d{2})?$/);
    }
  });

  it('labels an open-ended role as present rather than leaving it blank', () => {
    expect(render(ENTRIES).textContent).toContain('Present');
  });

  it('omits the whole section when there is nothing to show', () => {
    const el = render([]);

    expect(el.querySelector('section')).toBeNull();
    expect(el.textContent?.trim()).toBe('');
  });

  it('anchors the section so the nav can reach it', () => {
    expect(render(ENTRIES).querySelector('section#experience')).toBeTruthy();
  });

  it('renders a year-only entry without inventing a month', () => {
    const el = render([
      {
        company: 'Year Only',
        title: 'Engineer',
        start: '2019',
        end: '2024',
        impact: 'Did the work.',
      },
    ]);

    const times = Array.from(el.querySelectorAll('time'));
    expect(times.map((t) => t.textContent?.trim())).toEqual(['2019', '2024']);
  });

  it('omits the location when the data does not carry one', () => {
    const el = render([
      { company: 'No Location', title: 'Engineer', start: '2019', end: null, impact: 'Work.' },
    ]);

    expect(el.textContent).toContain('No Location');
    expect(el.textContent).not.toContain('·');
  });
});
