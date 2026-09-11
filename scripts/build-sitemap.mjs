#!/usr/bin/env node
/**
 * Generates sitemap.xml from what the build actually prerendered, so a route
 * cannot be listed unless it exists, and a new page needs no second edit.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSitemap, routesFromFiles } from './sitemap.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const browserDir = join(root, 'dist', 'personal-web-site1', 'browser');

const origin = readOrigin();
const files = walk(browserDir).map((file) => relative(browserDir, file).split('\\').join('/'));
const routes = routesFromFiles(files);
const xml = buildSitemap(origin, routes, new Date().toISOString().slice(0, 10));

writeFileSync(join(browserDir, 'sitemap.xml'), xml, 'utf8');
writeFileSync(
  join(browserDir, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`,
  'utf8',
);
console.log(`build-sitemap: ${routes.length} route(s) written for ${origin}.`);

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

/** Reads the origin from the one place that owns it, src/app/core/seo/site.config.ts. */
function readOrigin() {
  const config = readFileSync(join(root, 'src', 'app', 'core', 'seo', 'site.config.ts'), 'utf8');
  const match = config.match(/url:\s*'([^']+)'/);

  if (!match) {
    throw new Error('build-sitemap: could not read `url` from site.config.ts.');
  }

  return match[1].replace(/\/$/, '');
}
