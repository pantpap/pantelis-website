// Tests for build-time code. The spec lives under src/ because the Angular
// unit-test builder only discovers specs inside the project source root.
import { buildSitemap, routesFromFiles } from '../../scripts/sitemap.mjs';

describe('sitemap', () => {
  const files = [
    'index.html',
    'index.csr.html',
    '404/index.html',
    'blog/index.html',
    'blog/a-post/index.html',
    'work/a-project/index.html',
    'styles-abc.css',
  ];

  it('turns prerendered files into routes', () => {
    expect(routesFromFiles(files)).toEqual([
      '/',
      '/blog',
      '/blog/a-post',
      '/work/a-project',
    ]);
  });

  it('leaves the 404 page out of the sitemap', () => {
    expect(routesFromFiles(files)).not.toContain('/404');
  });

  it('writes one url entry per route against the given origin', () => {
    const xml = buildSitemap('https://example.com', ['/', '/blog'], '2026-09-11');

    expect(xml).toContain('<loc>https://example.com/</loc>');
    expect(xml).toContain('<loc>https://example.com/blog</loc>');
    expect(xml.match(/<url>/g)?.length).toBe(2);
    expect(xml).toContain('<lastmod>2026-09-11</lastmod>');
  });
});
