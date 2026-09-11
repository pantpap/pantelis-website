import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { POSTS } from '../../data/posts.generated';
import { BlogPost } from '../../models/content';
import { Journal } from './journal';

@Component({
  imports: [Journal],
  template: `<app-journal [posts]="posts()" />`,
})
class Host {
  readonly posts = signal<readonly BlogPost[]>(POSTS);
}

function post(slug: string, date: string): BlogPost {
  return {
    slug,
    title: `Post ${slug}`,
    date,
    excerpt: 'An excerpt.',
    tags: ['angular'],
    readingTime: 3,
    html: '<p>Body.</p>',
  };
}

describe('Journal', () => {
  function render(posts: readonly BlogPost[]): HTMLElement {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.posts.set(posts);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows at most the three most recent posts, newest first', () => {
    const el = render([
      post('oldest', '2024-01-01'),
      post('newest', '2026-05-05'),
      post('middle', '2025-01-01'),
      post('older', '2024-06-01'),
    ]);

    const links = Array.from(el.querySelectorAll('[data-post-card] a')).map((a) =>
      a.getAttribute('href'),
    );

    expect(links).toEqual(['/blog/newest', '/blog/middle', '/blog/older']);
  });

  it('links through to the full index', () => {
    expect(render([post('a', '2026-01-01')]).querySelector('a[href="/blog"]')).toBeTruthy();
  });

  it('omits itself entirely when there is nothing published', () => {
    const el = render([]);

    expect(el.querySelector('section')).toBeNull();
    expect(el.textContent?.trim()).toBe('');
  });

  it('anchors the section so the nav can reach it', () => {
    expect(render([post('a', '2026-01-01')]).querySelector('section#journal')).toBeTruthy();
  });
});
