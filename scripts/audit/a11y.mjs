#!/usr/bin/env node
/**
 * Accessibility audit in a real browser: computed-style contrast in both
 * themes, accessible names, heading structure, landmarks, focus visibility and
 * tab order. Exits non-zero on any finding.
 */
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchChrome } from './chrome.mjs';
import { DIST, prerenderedRoutes } from './routes.mjs';
import { serve } from './server.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const contrastSource = readFileSync(join(here, 'contrast.mjs'), 'utf8').replace(/export /g, '');

const CHECKS = `
  ${contrastSource}

  const findings = [];

  // --- contrast -----------------------------------------------------------
  function effectiveBackground(element) {
    let node = element;
    while (node) {
      const colour = parseRgb(getComputedStyle(node).backgroundColor);
      if (colour && colour[3] > 0.95) return colour;
      node = node.parentElement;
    }
    return [11, 13, 16, 1];
  }

  const textNodes = [...document.querySelectorAll('body *')].filter((el) => {
    if (!el.textContent || !el.textContent.trim()) return false;
    if (el.children.length > 0 && ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return false;
    const style = getComputedStyle(el);
    if (style.visibility === 'hidden' || style.display === 'none' || Number(style.opacity) < 0.1) return false;
    if (el.classList.contains('sr-only')) return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  });

  for (const el of textNodes) {
    const style = getComputedStyle(el);
    const foreground = parseRgb(style.color);
    if (!foreground) continue;

    const ratio = contrastRatio(foreground.slice(0, 3), effectiveBackground(el).slice(0, 3));
    const required = requiredRatio(Number.parseFloat(style.fontSize), style.fontWeight);

    if (ratio + 0.05 < required) {
      findings.push({
        kind: 'contrast',
        detail: ratio.toFixed(2) + ':1 against a required ' + required + ':1',
        element: el.tagName.toLowerCase() + ' — "' + el.textContent.trim().slice(0, 40) + '"',
      });
    }
  }

  // --- names, structure, landmarks ----------------------------------------
  const named = (el) =>
    (el.textContent || '').trim() ||
    el.getAttribute('aria-label') ||
    el.getAttribute('title') ||
    (el.getAttribute('aria-labelledby') && document.getElementById(el.getAttribute('aria-labelledby'))?.textContent) ||
    (el.querySelector('img') && el.querySelector('img').alt);

  for (const el of document.querySelectorAll('a[href], button')) {
    if (!named(el)) {
      findings.push({ kind: 'missing-accessible-name', element: el.outerHTML.slice(0, 80) });
    }
  }

  for (const img of document.querySelectorAll('img')) {
    if (!img.hasAttribute('alt')) {
      findings.push({ kind: 'image-without-alt', element: img.outerHTML.slice(0, 80) });
    }
    if (!img.getAttribute('width') || !img.getAttribute('height')) {
      findings.push({ kind: 'image-without-dimensions', element: img.outerHTML.slice(0, 80) });
    }
  }

  const h1s = document.querySelectorAll('h1');
  if (h1s.length !== 1) {
    findings.push({ kind: 'heading-count', detail: h1s.length + ' h1 elements' });
  }

  let previous = 0;
  for (const heading of document.querySelectorAll('h1, h2, h3, h4, h5, h6')) {
    const level = Number(heading.tagName.slice(1));
    if (previous && level > previous + 1) {
      findings.push({
        kind: 'heading-skip',
        detail: 'h' + previous + ' to h' + level,
        element: (heading.textContent || '').trim().slice(0, 40),
      });
    }
    previous = level;
  }

  if (!document.querySelector('main')) findings.push({ kind: 'missing-landmark', detail: 'main' });
  if (!document.querySelector('header')) findings.push({ kind: 'missing-landmark', detail: 'header' });
  if (!document.querySelector('footer')) findings.push({ kind: 'missing-landmark', detail: 'footer' });
  if (!document.documentElement.lang) findings.push({ kind: 'missing-lang' });

  for (const el of document.querySelectorAll('[tabindex]')) {
    if (Number(el.getAttribute('tabindex')) > 0) {
      findings.push({ kind: 'positive-tabindex', element: el.outerHTML.slice(0, 60) });
    }
  }

  // --- focus visibility ---------------------------------------------------
  const focusable = [...document.querySelectorAll('a[href], button, input, select, textarea')].filter(
    (el) => el.offsetParent !== null || el.classList.contains('sr-only'),
  );

  for (const el of focusable) {
    el.focus();
    const style = getComputedStyle(el);
    const outline = Number.parseFloat(style.outlineWidth) || 0;
    const hasRing = outline > 0 || style.boxShadow !== 'none';

    if (document.activeElement === el && !hasRing) {
      findings.push({
        kind: 'focus-not-visible',
        element: el.tagName.toLowerCase() + ' — "' + (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30) + '"',
      });
    }
  }

  document.activeElement?.blur?.();

  return { findings, focusableCount: focusable.length };
`;

const TAB_ORDER = `
  return [...document.querySelectorAll('a[href], button, input, select, textarea')]
    .filter((el) => el.offsetParent !== null || el.classList.contains('sr-only'))
    .map((el, index) => { el.dataset.a11yOrder = String(index); return index; }).length;
`;

const { origin, close: closeServer } = await serve(DIST);
const { session, close: closeChrome } = await launchChrome();
const routes = prerenderedRoutes();
const report = [];

try {
  await session.viewport(1440, 900);

  for (const theme of ['dark', 'light']) {
    for (const route of routes) {
      await session.navigate(`${origin}${route}`);
      await session.evaluate(
        `const style = document.createElement('style');
         style.textContent = '*, *::before, *::after { transition: none !important; animation: none !important; }';
         document.head.appendChild(style);
         document.documentElement.setAttribute('data-theme', '${theme}');
         return true;`,
      );
      await session.evaluate('return new Promise((r) => setTimeout(r, 120));');

      const { findings } = await session.evaluate(CHECKS);
      for (const finding of findings) {
        report.push({ theme, route, ...finding });
      }
    }
  }

  // Tab order on the home page: does keyboard order match DOM order?
  await session.navigate(`${origin}/`);
  const count = await session.evaluate(TAB_ORDER);
  const visited = [];

  for (let i = 0; i < count; i++) {
    await session.call('Input.dispatchKeyEvent', {
      type: 'rawKeyDown',
      windowsVirtualKeyCode: 9,
      key: 'Tab',
      code: 'Tab',
    });
    await session.call('Input.dispatchKeyEvent', {
      type: 'keyUp',
      windowsVirtualKeyCode: 9,
      key: 'Tab',
      code: 'Tab',
    });

    const order = await session.evaluate(
      "return document.activeElement?.dataset?.a11yOrder ?? null;",
    );
    if (order !== null) {
      visited.push(Number(order));
    }
  }

  const ascending = visited.every((value, index) => index === 0 || value > visited[index - 1]);
  if (!ascending) {
    report.push({
      theme: 'dark',
      route: '/',
      kind: 'tab-order',
      detail: `keyboard order ${visited.join(',')} does not follow DOM order`,
    });
  } else {
    console.log(`a11y: tab order follows DOM order across ${visited.length} stops on /.`);
  }
} finally {
  session.close();
  closeChrome();
  closeServer();
}

if (report.length === 0) {
  console.log(`a11y: ${routes.length} route(s) x 2 themes, no findings.`);
  process.exit(0);
}

console.error(`a11y: ${report.length} finding(s).`);
for (const finding of report) {
  console.error(`  [${finding.theme}] ${finding.route} — ${finding.kind}`);
  if (finding.detail) console.error(`      ${finding.detail}`);
  if (finding.element) console.error(`      ${finding.element}`);
}
process.exit(1);
