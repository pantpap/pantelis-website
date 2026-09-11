/** Measures a webfont against its fallback so size-adjust can be tuned. */
import { launchChrome } from './chrome.mjs';
import { DIST } from './routes.mjs';
import { serve } from './server.mjs';

const { origin, close: closeServer } = await serve(DIST);
const { session, close: closeChrome } = await launchChrome();

await session.navigate(`${origin}/`);
const result = await session.evaluate(`
  await document.fonts.ready;
  const sample = 'Pantelis Papasavvas';
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  const width = (family) => { ctx.font = '100px ' + family; return ctx.measureText(sample).width; };
  const metrics = (family) => {
    ctx.font = '100px ' + family;
    const m = ctx.measureText(sample);
    return { ascent: m.fontBoundingBoxAscent, descent: m.fontBoundingBoxDescent };
  };

  return {
    fraunces: width('Fraunces'),
    georgia: width('Georgia'),
    frauncesMetrics: metrics('Fraunces'),
    georgiaMetrics: metrics('Georgia'),
  };
`);

const adjust = (result.fraunces / result.georgia) * 100;
console.log(result);
console.log('size-adjust for Georgia fallback:', adjust.toFixed(2) + '%');
console.log(
  'ascent-override:',
  ((result.frauncesMetrics.ascent / (result.georgiaMetrics.ascent + result.georgiaMetrics.descent)) * 100).toFixed(1) + '%',
);

session.close();
closeChrome();
closeServer();
