/**
 * TODO(domain): replace `url` with the real domain before the first deploy.
 * It is the only place the origin appears: canonical links, Open Graph URLs and
 * the generated sitemap all read from here.
 */
export const SITE = {
  url: 'https://example.com',
  name: 'Pantelis Papasavvas',
  role: 'Frontend Engineer',
  description:
    'Pantelis Papasavvas builds fast, accessible web interfaces with Angular, and the NestJS services behind them.',
  /** TODO(og): most social platforms ignore SVG. Swap for a 1200x630 PNG. */
  ogImage: 'og-image.svg',
} as const;
