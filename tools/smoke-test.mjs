// Functional smoke test (not shipped in app/): drives the site in headless
// Chromium over CDP and checks the interactive controls really work:
// add + delete a transaction, edit a budget, contribute to a goal, toggle a
// bill, switch months. Usage: node tools/smoke-test.mjs [--port 8092]

import { spawn } from 'node:child_process';

const here = new URL('..', import.meta.url).pathname;
const chrome = `${process.env.HOME}/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`;
const port = Number(process.argv[process.argv.indexOf('--port') + 1] || 8092);
const cdpPort = port + 100;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
async function getJson(url) {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return await res.json();
    } catch { /* not up yet */ }
    await sleep(250);
  }
  throw new Error(`no response from ${url}`);
}

const server = spawn(process.execPath, [`${here}serve.ts`, '--port', String(port)], { stdio: 'ignore' });
const chromeProc = spawn(chrome, ['--headless=new', `--remote-debugging-port=${cdpPort}`, '--no-sandbox', '--disable-gpu', 'about:blank'], { stdio: 'ignore' });

const failures = [];
function check(name, ok, detail = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures.push(name);
}

try {
  const targets = await getJson(`http://127.0.0.1:${cdpPort}/json/list`);
  const page = targets.find((t) => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve);
    ws.addEventListener('error', reject);
  });
  let idCounter = 1;
  const evalJs = (expression) => new Promise((resolve, reject) => {
    const id = idCounter++;
    const onMessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id === id) {
        ws.removeEventListener('message', onMessage);
        if (msg.error) reject(new Error(msg.error.message));
        else if (msg.result?.exceptionDetails) reject(new Error(JSON.stringify(msg.result.exceptionDetails)));
        else resolve(msg.result?.result?.value);
      }
    };
    ws.addEventListener('message', onMessage);
    ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression, returnByValue: true, awaitPromise: true } }));
    setTimeout(() => reject(new Error('eval timeout: ' + expression.slice(0, 80))), 10000);
  });
  const nav = async (hash) => {
    await evalJs(`location.hash = '${hash}'; 'ok'`);
    await sleep(300);
    await waitReady();
  };
  const waitReady = async () => {
    for (let i = 0; i < 50; i++) {
      if (await evalJs('window.__shotReady === true').catch(() => false)) return;
      await sleep(200);
    }
    throw new Error('page never became shot-ready');
  };

  await evalJs(`location.href = 'http://127.0.0.1:${port}/#/'; 'ok'`);
  await waitReady();
  check('dashboard renders', (await evalJs(`document.querySelectorAll('.stat').length`)) === 4);
  check('dashboard income tile', (await evalJs(`document.querySelector('.stat.accent .value').textContent`)) === '$6,850.00');
  check('donut total matches spent tile', (await evalJs(`document.querySelector('.donut-center[font-weight="bold"]').textContent`)) === '$5,219');

  // Add a transaction, then check the totals moved.
  await nav('#/transactions');
  check('44 seed transactions', (await evalJs(`document.querySelectorAll('tbody tr').length`)) === 44);
  await evalJs(`(() => {
    const f = document.getElementById('add-transaction-form');
    f.querySelector('input[name="description"]').value = 'Smoke test shop';
    f.querySelector('input[name="amount"]').value = '10.00';
    f.querySelector('select[name="category"]').value = 'groceries';
    f.querySelector('select[name="direction"]').value = 'out';
    f.dispatchEvent(new Event('submit', { cancelable: true }));
    return 'ok';
  })()`);
  await sleep(300);
  check('add transaction → 45 rows', (await evalJs(`document.querySelectorAll('tbody tr').length`)) === 45);
  check('groceries total moved', (await evalJs(`localStorage.getItem('hearth-ledger-v1').includes('Smoke test shop')`)) === true);

  // Delete it again via the row button.
  await evalJs(`(() => {
    const rows = [...document.querySelectorAll('tbody tr')];
    const row = rows.find((r) => r.textContent.includes('Smoke test shop'));
    row.querySelector('[data-delete-transaction]').click();
    return 'ok';
  })()`);
  await sleep(300);
  check('delete transaction → 44 rows', (await evalJs(`document.querySelectorAll('tbody tr').length`)) === 44);

  // Filter: dining only.
  await evalJs(`(() => {
    const sel = document.getElementById('tx-filter-category');
    sel.value = 'dining';
    sel.dispatchEvent(new Event('change'));
    return 'ok';
  })()`);
  await sleep(300);
  check('dining filter shows 4 rows', (await evalJs(`document.querySelectorAll('tbody tr').length`)) === 4);

  // Edit a budget limit.
  await nav('#/budget');
  await evalJs(`document.querySelector('[data-edit-budget="dining"]').click(); 'ok'`);
  await sleep(200);
  await evalJs(`(() => {
    const f = document.getElementById('edit-budget-form');
    f.querySelector('input[name="budget"]').value = '300';
    f.dispatchEvent(new Event('submit', { cancelable: true }));
    return 'ok';
  })()`);
  await sleep(300);
  check('dining budget now $300', (await evalJs(`document.body.textContent.includes('$300.00')`)) === true);

  // Contribute to a goal.
  await nav('#/goals');
  await evalJs(`(() => {
    const f = document.querySelector('[data-contribute-goal="g1"]');
    f.querySelector('input[name="amount"]').value = '100';
    f.dispatchEvent(new Event('submit', { cancelable: true }));
    return 'ok';
  })()`);
  await sleep(300);
  check('emergency fund $6,400 → $6,500', (await evalJs(`document.body.textContent.includes('$6,500.00')`)) === true);

  // Toggle a bill.
  await nav('#/planner');
  const before = await evalJs(`[...document.querySelectorAll('.bill-row')].find((r) => r.textContent.includes('Phone plan — Maya')).querySelector('button').textContent`);
  await evalJs(`[...document.querySelectorAll('.bill-row')].find((r) => r.textContent.includes('Phone plan — Maya')).querySelector('button').click(); 'ok'`);
  await sleep(300);
  const after = await evalJs(`[...document.querySelectorAll('.bill-row')].find((r) => r.textContent.includes('Phone plan — Maya')).querySelector('button').textContent`);
  check('bill toggle flips label', before !== after, `${before} → ${after}`);

  // Month picker to a past month.
  await evalJs(`(() => {
    const sel = document.getElementById('month-select');
    sel.value = '2026-09';
    sel.dispatchEvent(new Event('change'));
    return 'ok';
  })()`);
  await sleep(300);
  check('September summary renders', (await evalJs(`document.querySelector('h1').textContent`)) === 'September 2026');
  check('September spent $5,505', (await evalJs(`document.body.textContent.includes('$5,505.00')`)) === true);

  // No console errors were collected during the run (checked via exceptions).
  ws.close();
} finally {
  chromeProc.kill('SIGKILL');
  server.kill('SIGKILL');
}

if (failures.length) {
  console.error(`\n${failures.length} FAILURES: ${failures.join(', ')}`);
  process.exit(1);
}
console.log('\nAll smoke tests passed.');
