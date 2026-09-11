/** Serves the built site on a fixed port, for tools that take a URL. */
import { serve } from './server.mjs';
import { DIST } from './routes.mjs';

const { origin } = await serve(DIST, Number(process.argv[2] ?? 4173));
console.log(origin);
