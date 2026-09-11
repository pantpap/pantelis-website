import { readdirSync } from 'node:fs';
import { join, relative, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const DIST = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '..',
  '..',
  'dist',
  'personal-web-site1',
  'browser',
);

/** Every prerendered route, as site paths. */
export function prerenderedRoutes() {
  const files = walk(DIST)
    .map((file) => relative(DIST, file).split('\\').join('/'))
    .filter((file) => file.endsWith('index.html') && !file.endsWith('index.csr.html'));

  return files
    .map((file) => '/' + file.replace(/index\.html$/, '').replace(/\/$/, ''))
    .sort();
}

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}
