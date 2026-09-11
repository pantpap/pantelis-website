import { TestBed } from '@angular/core/testing';
import { SITE } from './site.config';
import { SeoService } from './seo.service';

describe('SeoService', () => {
  function meta(selector: string): string | null {
    return document.querySelector(selector)?.getAttribute('content') ?? null;
  }

  beforeEach(() => {
    TestBed.resetTestingModule();
    document.head.querySelectorAll('link[rel="canonical"]').forEach((node) => node.remove());
  });

  it('sets the document title with the site name appended', () => {
    TestBed.inject(SeoService).apply({ title: 'Journal', description: 'Notes.', path: '/blog' });

    expect(document.title).toBe(`Journal — ${SITE.name}`);
  });

  it('does not repeat the site name when the page is the site itself', () => {
    TestBed.inject(SeoService).apply({ title: SITE.name, description: 'Home.', path: '/' });

    expect(document.title).toBe(`${SITE.name} — ${SITE.role}`);
  });

  it('writes the description once, not once per call', () => {
    const seo = TestBed.inject(SeoService);

    seo.apply({ title: 'One', description: 'First.', path: '/one' });
    seo.apply({ title: 'Two', description: 'Second.', path: '/two' });

    expect(document.querySelectorAll('meta[name="description"]').length).toBe(1);
    expect(meta('meta[name="description"]')).toBe('Second.');
  });

  it('sets a canonical URL built from the site origin', () => {
    TestBed.inject(SeoService).apply({ title: 'Journal', description: 'Notes.', path: '/blog' });

    const canonical = document.querySelector('link[rel="canonical"]');
    expect(canonical?.getAttribute('href')).toBe(`${SITE.url}/blog`);
  });

  it('fills in Open Graph and Twitter cards, including an image', () => {
    TestBed.inject(SeoService).apply({
      title: 'A post',
      description: 'About something.',
      path: '/blog/a-post',
      type: 'article',
    });

    expect(meta('meta[property="og:title"]')).toContain('A post');
    expect(meta('meta[property="og:description"]')).toBe('About something.');
    expect(meta('meta[property="og:url"]')).toBe(`${SITE.url}/blog/a-post`);
    expect(meta('meta[property="og:type"]')).toBe('article');
    expect(meta('meta[property="og:image"]')).toBe(`${SITE.url}/${SITE.ogImage}`);
    expect(meta('meta[name="twitter:card"]')).toBe('summary_large_image');
    expect(meta('meta[name="twitter:image"]')).toBe(`${SITE.url}/${SITE.ogImage}`);
  });
});
