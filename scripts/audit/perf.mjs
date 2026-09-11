#!/usr/bin/env node
/**
 * Performance audit: loads key routes in Chrome under Lighthouse-style Slow 4G
 * and 4x CPU throttling, and reports the metrics that decide the score rather
 * than a score itself.
 */
import { launchChrome } from './chrome.mjs';
import { DIST } from './routes.mjs';
import { serve } from './server.mjs';

const ROUTES = ['/', '/blog/signals-changed-how-i-write-angular', '/work/component-library'];

// Lighthouse "Slow 4G": 1.6 Mbps down, 750 Kbps up, 150 ms RTT, 4x CPU.
const THROTTLE = {
  offline: false,
  latency: 150,
  downloadThroughput: (1.6 * 1024 * 1024) / 8,
  uploadThroughput: (750 * 1024) / 8,
};

const BUDGETS = { lcpMs: 2000, cls: 0.1, initialJsKb: 200 };

const COLLECTOR = `
  window.__metrics = { lcp: 0, cls: 0, shifts: 0 };

  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      window.__metrics.lcp = Math.max(window.__metrics.lcp, entry.startTime);
    }
  }).observe({ type: 'largest-contentful-paint', buffered: true });

  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (!entry.hadRecentInput) {
        window.__metrics.cls += entry.value;
        window.__metrics.shifts++;
      }
    }
  }).observe({ type: 'layout-shift', buffered: true });
`;

const { origin, close: closeServer } = await serve(DIST);
const { session, close: closeChrome } = await launchChrome();
const results = [];

try {
  await session.viewport(1366, 768);
  await session.call('Network.enable');
  await session.call('Page.addScriptToEvaluateOnNewDocument', { source: COLLECTOR });

  for (const route of ROUTES) {
    await session.call('Network.emulateNetworkConditions', THROTTLE);
    await session.call('Emulation.setCPUThrottlingRate', { rate: 4 });

    const transfers = [];
    const listener = (params) => transfers.push(params);
    session.onResponse = listener;

    await session.navigate(`${origin}${route}`);
    await session.evaluate('return new Promise((r) => setTimeout(r, 2500));');

    const metrics = await session.evaluate(`
      const nav = performance.getEntriesByType('navigation')[0];
      const resources = performance.getEntriesByType('resource');
      const sum = (filter) =>
        resources.filter(filter).reduce((total, entry) => total + (entry.transferSize || 0), 0);

      return {
        lcp: Math.round(window.__metrics.lcp),
        cls: Number(window.__metrics.cls.toFixed(4)),
        shifts: window.__metrics.shifts,
        fcp: Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0),
        ttfb: Math.round(nav?.responseStart ?? 0),
        documentKb: Math.round(((nav?.transferSize ?? 0) / 1024) * 10) / 10,
        scriptKb: Math.round((sum((r) => r.initiatorType === 'script' || r.name.endsWith('.js')) / 1024) * 10) / 10,
        styleKb: Math.round((sum((r) => r.name.endsWith('.css')) / 1024) * 10) / 10,
        fontKb: Math.round((sum((r) => /\\.(woff2?|ttf)$/.test(r.name)) / 1024) * 10) / 10,
        lazyImages: [...document.querySelectorAll('img')].filter((i) => i.loading === 'lazy').length,
        imagesWithoutSize: [...document.querySelectorAll('img')].filter(
          (i) => !i.getAttribute('width') || !i.getAttribute('height'),
        ).length,
      };
    `);

    results.push({ route, ...metrics });
  }
} finally {
  session.close();
  closeChrome();
  closeServer();
}

console.log('\nMeasured under Slow 4G (1.6 Mbps, 150 ms RTT) with 4x CPU throttling:\n');
console.log(
  ['route', 'LCP ms', 'CLS', 'FCP ms', 'TTFB ms', 'JS kB', 'CSS kB', 'Font kB'].join('\t'),
);
for (const row of results) {
  console.log(
    [row.route, row.lcp, row.cls, row.fcp, row.ttfb, row.scriptKb, row.styleKb, row.fontKb].join(
      '\t',
    ),
  );
}

const failures = [];
for (const row of results) {
  if (row.lcp > BUDGETS.lcpMs) failures.push(`${row.route}: LCP ${row.lcp}ms over ${BUDGETS.lcpMs}ms`);
  if (row.cls > BUDGETS.cls) failures.push(`${row.route}: CLS ${row.cls} over ${BUDGETS.cls}`);
  if (row.scriptKb > BUDGETS.initialJsKb)
    failures.push(`${row.route}: ${row.scriptKb}kB of JavaScript over ${BUDGETS.initialJsKb}kB`);
  if (row.imagesWithoutSize > 0)
    failures.push(`${row.route}: ${row.imagesWithoutSize} image(s) without width and height`);
}

if (failures.length === 0) {
  console.log('\nperf: every route inside budget.');
  process.exit(0);
}

console.error('\nperf findings:');
for (const failure of failures) {
  console.error(`  ${failure}`);
}
process.exit(1);
