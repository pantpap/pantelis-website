#!/usr/bin/env node
/**
 * Responsive audit: loads every prerendered route at every breakpoint in a real
 * browser and fails on horizontal overflow, clipped content or undersized
 * touch targets. Exits non-zero so it can gate a build.
 */
import { launchChrome } from './chrome.mjs';
import { DIST, prerenderedRoutes } from './routes.mjs';
import { serve } from './server.mjs';

const WIDTHS = [
  { width: 320, height: 640, name: '320 portrait' },
  { width: 375, height: 667, name: '375 portrait' },
  { width: 640, height: 360, name: '640x360 landscape' },
  { width: 768, height: 1024, name: '768 portrait' },
  { width: 1024, height: 768, name: '1024' },
  { width: 1440, height: 900, name: '1440' },
  { width: 2560, height: 1440, name: '2560' },
];

const PAGE_CHECKS = `
  const failures = [];
  const doc = document.documentElement;

  if (doc.scrollWidth > doc.clientWidth + 1) {
    const wide = [...document.querySelectorAll('body *')]
      .filter((el) => {
        const rect = el.getBoundingClientRect();
        return rect.right > doc.clientWidth + 1 || rect.left < -1;
      })
      .filter((el) => getComputedStyle(el).overflowX !== 'auto' && getComputedStyle(el).overflowX !== 'scroll')
      .slice(0, 5)
      .map((el) => el.tagName.toLowerCase() + (el.className ? '.' + String(el.className).split(' ').slice(0, 2).join('.') : ''));

    failures.push({ kind: 'horizontal-overflow', detail: doc.scrollWidth + 'px wide in a ' + doc.clientWidth + 'px viewport', elements: wide });
  }

  const small = [...document.querySelectorAll('a[href], button, [role="button"], input, select, textarea')]
    .filter((el) => {
      const style = getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || el.offsetParent === null) return false;
      if (el.closest('.prose')) return false;
      // Visually hidden until focused: measured at its clipped size, not its real one.
      if (el.classList.contains('sr-only')) return false;
      const rect = el.getBoundingClientRect();
      return rect.width > 0 && (rect.height < 24 || rect.width < 24);
    })
    .slice(0, 8)
    .map((el) => ({
      tag: el.tagName.toLowerCase(),
      text: (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 40),
      size: Math.round(el.getBoundingClientRect().width) + 'x' + Math.round(el.getBoundingClientRect().height),
    }));

  if (small.length > 0 && window.innerWidth < 1024) {
    failures.push({ kind: 'small-touch-target', elements: small });
  }

  const clipped = [...document.querySelectorAll('h1, h2, h3, p, li')]
    .filter((el) => el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflowX === 'hidden')
    .slice(0, 5)
    .map((el) => el.tagName.toLowerCase() + ': ' + (el.textContent || '').trim().slice(0, 40));

  if (clipped.length > 0) {
    failures.push({ kind: 'clipped-text', elements: clipped });
  }

  return failures;
`;

const { origin, close: closeServer } = await serve(DIST);
const { session, close: closeChrome } = await launchChrome();
const routes = prerenderedRoutes();
const report = [];

try {
  for (const viewport of WIDTHS) {
    await session.viewport(viewport.width, viewport.height);

    for (const route of routes) {
      await session.navigate(`${origin}${route}`);
      const failures = await session.evaluate(PAGE_CHECKS);

      for (const failure of failures) {
        report.push({ viewport: viewport.name, route, ...failure });
      }
    }
  }
} finally {
  session.close();
  closeChrome();
  closeServer();
}

if (report.length === 0) {
  console.log(`responsive: ${routes.length} route(s) x ${WIDTHS.length} viewport(s), no findings.`);
  process.exit(0);
}

console.error(`responsive: ${report.length} finding(s).`);
for (const finding of report) {
  console.error(`  [${finding.viewport}] ${finding.route} — ${finding.kind}`);
  if (finding.detail) console.error(`      ${finding.detail}`);
  if (finding.elements) console.error(`      ${JSON.stringify(finding.elements)}`);
}
process.exit(1);
