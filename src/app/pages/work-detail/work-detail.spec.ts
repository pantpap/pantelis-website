import { provideLocationMocks } from '@angular/common/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { PROJECTS } from '../../data/projects';

describe('Work detail page', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding()), provideLocationMocks()],
    });
  });

  async function visit(path: string): Promise<HTMLElement> {
    const harness = await RouterTestingHarness.create(path);
    return harness.routeNativeElement as HTMLElement;
  }

  it('renders the project for every known slug', async () => {
    for (const project of PROJECTS) {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [provideRouter(routes, withComponentInputBinding()), provideLocationMocks()],
      });

      const el = await visit(`/work/${project.slug}`);

      expect(el.querySelector('h1')?.textContent, project.slug).toContain(project.title);
      expect(el.textContent, project.slug).toContain(project.summary);
    }
  });

  it('lists the highlights and the stack of the project', async () => {
    const project = PROJECTS[0];
    const el = await visit(`/work/${project.slug}`);

    for (const highlight of project.highlights) {
      expect(el.textContent).toContain(highlight);
    }
    for (const item of project.stack) {
      expect(el.textContent).toContain(item);
    }
  });

  it('offers a way back to the work section', async () => {
    const el = await visit(`/work/${PROJECTS[0].slug}`);
    expect(el.querySelector('a[href="/#work"]')).toBeTruthy();
  });

  it('renders the not found page for an unknown slug', async () => {
    const el = await visit('/work/not-a-real-project');
    expect(el.textContent).toContain('404');
  });
});
