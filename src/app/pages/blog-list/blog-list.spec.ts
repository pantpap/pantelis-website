import { provideLocationMocks } from '@angular/common/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { POSTS } from '../../data/posts.generated';

describe('Blog list page', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding()), provideLocationMocks()],
    });
  });

  it('lists every published post', async () => {
    const harness = await RouterTestingHarness.create('/blog');
    const el = harness.routeNativeElement as HTMLElement;

    expect(el.querySelectorAll('[data-post-card]').length).toBe(POSTS.length);
  });

  it('shows the title, the date and the reading time of each post', async () => {
    const harness = await RouterTestingHarness.create('/blog');
    const el = harness.routeNativeElement as HTMLElement;
    const text = el.textContent ?? '';

    for (const post of POSTS) {
      expect(text).toContain(post.title);
      expect(text).toContain(`${post.readingTime} min`);
    }
    expect(el.querySelectorAll('time').length).toBe(POSTS.length);
  });

  it('gives the page a single top-level heading', async () => {
    const harness = await RouterTestingHarness.create('/blog');
    expect((harness.routeNativeElement as HTMLElement).querySelectorAll('h1').length).toBe(1);
  });
});
