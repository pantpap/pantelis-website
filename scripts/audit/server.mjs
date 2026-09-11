/** Minimal static server for the built site. No dependencies, no configuration. */
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { createGzip } from 'node:zlib';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.json': 'application/json',
};

export function serve(rootDir, port = 0) {
  const server = createServer((request, response) => {
    const url = new URL(request.url ?? '/', 'http://localhost');
    let file = join(rootDir, normalize(decodeURIComponent(url.pathname)));

    if (existsSync(file) && statSync(file).isDirectory()) {
      file = join(file, 'index.html');
    }

    if (!existsSync(file)) {
      const fallback = join(rootDir, '404', 'index.html');
      response.writeHead(404, { 'content-type': TYPES['.html'] });
      if (existsSync(fallback)) {
        createReadStream(fallback).pipe(response);
      } else {
        response.end('Not found');
      }
      return;
    }

    // Compress like a real host would, so measured transfer sizes mean something.
    const type = TYPES[extname(file)] ?? 'application/octet-stream';
    const compressible = /^(text\/|application\/(javascript|json|xml)|image\/svg)/.test(type);
    const wantsGzip = /\bgzip\b/.test(request.headers['accept-encoding'] ?? '');

    if (compressible && wantsGzip) {
      response.writeHead(200, { 'content-type': type, 'content-encoding': 'gzip', vary: 'Accept-Encoding' });
      createReadStream(file).pipe(createGzip()).pipe(response);
      return;
    }

    response.writeHead(200, { 'content-type': type });
    createReadStream(file).pipe(response);
  });

  return new Promise((resolve) => {
    server.listen(port, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ origin: `http://127.0.0.1:${port}`, close: () => server.close() });
    });
  });
}
