/** Pure helpers for the sitemap, kept free of filesystem access so they can be tested. */

/**
 * Turns prerendered file paths into site-relative routes.
 * @param {string[]} files Paths like "index.html" or "blog/a-post/index.html".
 * @returns {string[]} Routes like "/" and "/blog/a-post", sorted, without the 404 page.
 */
export function routesFromFiles(files) {
  const routes = files
    .filter((file) => file.endsWith('index.html'))
    .map((file) => '/' + file.replace(/index\.html$/, '').replace(/\/$/, ''))
    .map((route) => (route === '/' ? '/' : route))
    .filter((route) => route !== '/404');

  return [...new Set(routes)].sort();
}

/**
 * @param {string} origin Site origin with no trailing slash.
 * @param {string[]} routes
 * @param {string} lastmod ISO date.
 */
export function buildSitemap(origin, routes, lastmod) {
  const entries = routes
    .map(
      (route) =>
        `  <url>\n    <loc>${origin}${route === '/' ? '/' : route}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`,
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}
