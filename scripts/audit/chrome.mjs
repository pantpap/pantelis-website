/**
 * A very small Chrome DevTools Protocol client: launch, navigate, evaluate.
 * Uses the WebSocket built into Node, so the audits need no npm dependency.
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME_PATHS = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
];

export async function launchChrome() {
  const binary = process.env['CHROME_PATH'] ?? CHROME_PATHS.find(exists);
  if (!binary) {
    throw new Error('audit: no Chrome or Chromium found. Set CHROME_PATH to point at one.');
  }

  const profile = mkdtempSync(join(tmpdir(), 'pp-audit-'));
  const chrome = spawn(binary, [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${profile}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-extensions',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
  ]);

  const wsUrl = await new Promise((resolve, reject) => {
    let buffer = '';
    const timer = setTimeout(() => reject(new Error('audit: Chrome did not report a debugging URL.')), 20000);

    chrome.stderr.on('data', (chunk) => {
      buffer += String(chunk);
      const match = buffer.match(/ws:\/\/[^\s]+/);
      if (match) {
        clearTimeout(timer);
        resolve(match[0]);
      }
    });
    chrome.on('exit', (code) => reject(new Error(`audit: Chrome exited early with code ${code}.`)));
  });

  const session = await connect(wsUrl);
  return { session, close: () => chrome.kill() };
}

async function connect(wsUrl) {
  const socket = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });

  let nextId = 1;
  const pending = new Map();
  const waiters = [];

  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);

    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      message.error ? reject(new Error(message.error.message)) : resolve(message.result);
      return;
    }

    for (let i = waiters.length - 1; i >= 0; i--) {
      if (waiters[i].method === message.method) {
        waiters[i].resolve(message.params);
        waiters.splice(i, 1);
      }
    }
  });

  const send = (method, params = {}, sessionId) =>
    new Promise((resolve, reject) => {
      const id = nextId++;
      pending.set(id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params, sessionId }));
    });

  const once = (method, timeout = 20000) =>
    new Promise((resolve, reject) => {
      const waiter = { method, resolve };
      waiters.push(waiter);
      setTimeout(() => {
        const index = waiters.indexOf(waiter);
        if (index !== -1) {
          waiters.splice(index, 1);
          reject(new Error(`audit: timed out waiting for ${method}.`));
        }
      }, timeout);
    });

  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });

  const call = (method, params = {}) => send(method, params, sessionId);
  await call('Page.enable');
  await call('Runtime.enable');

  return {
    call,
    once,
    async navigate(url) {
      const loaded = once('Page.loadEventFired');
      await call('Page.navigate', { url });
      await loaded;
      await new Promise((resolve) => setTimeout(resolve, 350));
    },
    async evaluate(expression) {
      const result = await call('Runtime.evaluate', {
        expression: `(async () => { ${expression} })()`,
        awaitPromise: true,
        returnByValue: true,
      });

      if (result.exceptionDetails) {
        throw new Error(result.exceptionDetails.exception?.description ?? 'evaluate failed');
      }

      return result.result.value;
    },
    async viewport(width, height) {
      await call('Emulation.setDeviceMetricsOverride', {
        width,
        height,
        deviceScaleFactor: 1,
        mobile: width < 768,
      });
    },
    close: () => socket.close(),
  };
}

function exists(path) {
  return existsSync(path);
}
