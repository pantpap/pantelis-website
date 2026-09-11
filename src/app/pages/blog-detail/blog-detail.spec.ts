import { provideLocationMocks } from '@angular/common/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { POSTS } from '../../data/posts.generated';

describe('Blog detail page', () => {
  beforeEach(() => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding()), provideLocationMocks()],
    });
  });

  async function visit(path: string): Promise<HTMLElement> {
    const harness = await RouterTestingHarness.create(path);
    return harness.routeNativeElement as HTMLElement;
  }

  it('renders the post body for a known slug', async () => {
    const post = POSTS[0];
    const el = await visit(`/blog/${post.slug}`);

    expect(el.querySelector('h1')?.textContent).toContain(post.title);
    expect(el.querySelector('[data-prose]')?.innerHTML).toContain('<p>');
  });

  it('shows the date and reading time', async () => {
    const post = POSTS[0];
    const el = await visit(`/blog/${post.slug}`);

    expect(el.querySelector('time')?.getAttribute('datetime')).toBe(post.date);
    expect(el.textContent).toContain(`${post.readingTime} min`);
  });

  it('constrains the measure so long lines stay readable', async () => {
    const el = await visit(`/blog/${POSTS[0].slug}`);
    expect((el.querySelector('[data-prose]') as HTMLElement).className).toContain('prose');
  });

  it('offers a way back to the index', async () => {
    const el = await visit(`/blog/${POSTS[0].slug}`);
    expect(el.querySelector('a[href="/blog"]')).toBeTruthy();
  });

  it('renders the not found page for an unknown slug', async () => {
    const el = await visit('/blog/nothing-here');
    expect(el.textContent).toContain('404');
  });
});
