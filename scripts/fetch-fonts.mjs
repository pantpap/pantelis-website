#!/usr/bin/env node
/**
 * Downloads the latin subset of each web font into public/fonts.
 *
 * Self-hosting removes a third-party origin from the critical path, which the
 * T23 measurement showed was gating first paint, and keeps visitor requests off
 * Google's servers.
 *
 * Run again only when a family or an axis changes.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const CSS_URL =
  'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=JetBrains+Mono:wght@400;500&family=Manrope:wght@400;500;700&display=swap';

const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

const FILENAMES = {
  Fraunces: 'fraunces-latin.woff2',
  Manrope: 'manrope-latin.woff2',
  'JetBrains Mono': 'jetbrains-mono-latin.woff2',
};

const outDir = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'fonts');
mkdirSync(outDir, { recursive: true });

const css = await (await fetch(CSS_URL, { headers: { 'user-agent': UA } })).text();
const blocks = css.split('@font-face').slice(1);
const chosen = new Map();

for (const block of blocks) {
  const family = block.match(/font-family:\s*'([^']+)'/)?.[1];
  const url = block.match(/url\((https:[^)]+\.woff2)\)/)?.[1];
  const range = block.match(/unicode-range:\s*([^;]+);/)?.[1] ?? '';

  // The latin block is the one that starts at U+0000.
  if (family && url && range.includes('U+0000-00FF') && !chosen.has(family)) {
    chosen.set(family, url);
  }
}

for (const [family, url] of chosen) {
  const filename = FILENAMES[family];
  if (!filename) {
    continue;
  }

  const bytes = Buffer.from(await (await fetch(url, { headers: { 'user-agent': UA } })).arrayBuffer());
  writeFileSync(join(outDir, filename), bytes);
  console.log(`fetch-fonts: ${family} -> public/fonts/${filename} (${Math.round(bytes.length / 1024)} kB)`);
}
