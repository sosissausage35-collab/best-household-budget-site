// Take the screenshots listed in shots.json: serve app/ locally, drive the
// cached headless Chromium over CDP, wait for window.__shotReady on each
// view, and capture a JPEG into screenshots/. Node 22+, standard library only
// (the global WebSocket client) plus the Chromium binary from the Playwright
// cache. Usage: node tools/take-shots.mjs [--port 8091]

import { spawn, execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('..', import.meta.url));
const chrome = `${process.env.HOME}/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`;
const port = Number(process.argv[process.argv.indexOf('--port') + 1] || 8091);
const cdpPort = port + 100;
const shots = JSON.parse(readFileSync(join(here, 'shots.json'), 'utf8'));

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function getJson(url) {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return await res.json();
    } catch {
      // Not up yet.
    }
    await sleep(250);
  }
  throw new Error(`no response from ${url}`);
}

async function waitShotReady(ws, timeoutMs = 15000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    const ready = await new Promise((resolve) => {
      const id = Math.floor(Math.random() * 1e9);
      const onMessage = (event) => {
        const msg = JSON.parse(event.data);
        if (msg.id === id) {
          ws.removeEventListener('message', onMessage);
          resolve(msg.result?.result?.value === true);
        }
      };
      ws.addEventListener('message', onMessage);
      ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression: 'window.__shotReady === true' } }));
      setTimeout(() => {
        ws.removeEventListener('message', onMessage);
        resolve(false);
      }, 1000);
    });
    if (ready) return;
    await sleep(200);
  }
  throw new Error('page never became shot-ready');
}

async function capture(ws, file, width, height) {
  await new Promise((resolve, reject) => {
    const id = Math.floor(Math.random() * 1e9);
    const onMessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id === id) {
        ws.removeEventListener('message', onMessage);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      }
    };
    ws.addEventListener('message', onMessage);
    ws.send(JSON.stringify({
      id,
      method: 'Page.captureScreenshot',
      params: { format: 'jpeg', quality: 82 },
    }));
    setTimeout(() => reject(new Error('capture timed out')), 15000);
  }).then((result) => {
    writeFileSync(file, Buffer.from(result.data, 'base64'));
  });
}

async function send(ws, method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = Math.floor(Math.random() * 1e9);
    const onMessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id === id) {
        ws.removeEventListener('message', onMessage);
        if (msg.error) reject(new Error(`${method}: ${msg.error.message}`));
        else resolve(msg.result);
      }
    };
    ws.addEventListener('message', onMessage);
    ws.send(JSON.stringify({ id, method, params }));
    setTimeout(() => reject(new Error(`${method} timed out`)), 15000);
  });
}

const server = spawn(process.execPath, [join(here, 'serve.ts'), '--port', String(port)], {
  stdio: ['ignore', 'pipe', 'pipe'],
});
server.stdout.on('data', (d) => process.stdout.write(`[serve] ${d}`));
server.stderr.on('data', (d) => process.stderr.write(`[serve] ${d}`));

const chromeProc = spawn(chrome, [
  '--headless=new',
  `--remote-debugging-port=${cdpPort}`,
  '--no-sandbox',
  '--disable-gpu',
  '--hide-scrollbars',
  'about:blank',
], { stdio: ['ignore', 'pipe', 'pipe'] });
chromeProc.stderr.on('data', () => { /* Chrome is chatty; ignore. */ });

const errors = [];
try {
  const targets = await getJson(`http://127.0.0.1:${cdpPort}/json/list`);
  const page = targets.find((t) => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve);
    ws.addEventListener('error', reject);
  });
  await send(ws, 'Page.enable');
  await send(ws, 'Runtime.enable');

  // Collect console errors so a broken page fails loudly.
  ws.addEventListener('message', (event) => {
    const msg = JSON.parse(event.data);
    if (msg.method === 'Runtime.exceptionThrown') {
      errors.push(`exception: ${msg.params.exceptionDetails?.text ?? ''} ${msg.params.exceptionDetails?.exception?.description ?? ''}`);
    }
    if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      errors.push(`console.error: ${msg.params.args.map((a) => a.value ?? a.description ?? '').join(' ')}`);
    }
  });

  mkdirSync(join(here, 'screenshots'), { recursive: true });
  for (const shot of shots) {
    const { width, height } = shot.viewport;
    await send(ws, 'Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 });
    await send(ws, 'Page.navigate', { url: `http://127.0.0.1:${port}/${shot.path}` });
    await waitShotReady(ws);
    await sleep(400);
    const out = join(here, 'screenshots', shot.file);
    await capture(ws, out, width, height);
    const size = (await import('node:fs')).statSync(out).size;
    console.log(`${shot.file}: ${width}x${height} ${size} bytes`);
  }
  ws.close();
} finally {
  chromeProc.kill('SIGKILL');
  server.kill('SIGKILL');
}

if (errors.length) {
  console.error('PAGE ERRORS:\n' + errors.join('\n'));
  process.exit(1);
}
console.log('done, no page errors');
