/** Captures reference screenshots of the built site. */
import { writeFileSync, mkdirSync } from 'node:fs';
import { launchChrome } from './chrome.mjs';
import { DIST } from './routes.mjs';
import { serve } from './server.mjs';

const outDir = process.argv[2] ?? 'screenshots';
mkdirSync(outDir, { recursive: true });

const SHOTS = [
  { name: 'home-dark-1440', route: '/', theme: 'dark', width: 1440, height: 1100 },
  { name: 'home-light-1440', route: '/', theme: 'light', width: 1440, height: 1100 },
  { name: 'home-dark-375', route: '/', theme: 'dark', width: 375, height: 812 },
  { name: 'work-dark-1440', route: '/work/booking-platform', theme: 'dark', width: 1440, height: 1000 },
  { name: 'post-dark-1440', route: '/blog/signals-changed-how-i-write-angular', theme: 'dark', width: 1440, height: 1000 },
];

const { origin, close: closeServer } = await serve(DIST);
const { session, close: closeChrome } = await launchChrome();

for (const shot of SHOTS) {
  await session.viewport(shot.width, shot.height);
  await session.navigate(`${origin}${shot.route}`);
  await session.evaluate(
    `document.documentElement.setAttribute('data-theme', '${shot.theme}');
     await document.fonts.ready;
     return new Promise((r) => setTimeout(r, 700));`,
  );

  const { data } = await session.call('Page.captureScreenshot', { format: 'png' });
  writeFileSync(`${outDir}/${shot.name}.png`, Buffer.from(data, 'base64'));
  console.log(`screenshot: ${outDir}/${shot.name}.png`);
}

session.close();
closeChrome();
closeServer();
