// node tests/app/save/hidden-page-check.mjs
// O161 of work/OWED.md, for M12.12 (game-plan/STORES.md l.177: "When the page is hidden the game pauses
// and saves. ... Proved by: a test that hides the page in a run, ends it and opens it again"): the browser's
// own `visibilitychange`, in a real browser, on the browser's own storage.
//
// Why this is a command of its own and not a part of page-check.mjs. MEASURED Dec 3, 2026, Chromium
// 159.0.8154.6: a page driven by playwright-core is never hidden, because playwright switches the
// browser's focus emulation on for every page it holds (node_modules/playwright-core/lib/coreBundle.js:
// `Emulation.setFocusEmulationEnabled { enabled: true }`), and a page under that emulation stays `visible`
// behind another tab. The same program started by hand and driven by the bare protocol hides a tab as a
// browser does: when another tab of its window comes to the front. So this command starts the browser
// itself (the program tools/browser.mjs finds; nothing is downloaded), with no playwright in between.
//
// It builds the small page of tests/app/save/page/ into out/work/save-page-hidden/ (never committed) and
// serves it on this machine alone. Node 20 holds its WebSocket behind a flag: the command starts itself
// again with the flag when the name is not there.
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

if (typeof globalThis.WebSocket !== 'function') {
  const again = spawnSync(process.execPath, ['--experimental-websocket', '--no-warnings', fileURLToPath(import.meta.url), ...process.argv.slice(2)], { stdio: 'inherit' });
  process.exit(again.status ?? 1);
}

const { build } = await import('vite');
const { findBrowser, serveDist } = await import('../../../tools/browser.mjs');
const { at } = await import('../../../tools/lib.mjs');

function oneLine(rel, test) {
  const hits = readFileSync(at(rel), 'utf8').split('\n').map((l) => test.exec(l)).filter((m) => m !== null);
  if (hits.length !== 1) throw new Error(`Expected one line of ${rel} to match ${String(test)}, found ${hits.length}.`);
  return hits[0];
}
// The save's settings that src/data lacks today, read from the plan's lines (as page-check.mjs reads them).
const versions = oneLine('game-plan/GAME-PLAN-settings.md', /`account_schema_version` = `(\d+)` and `run_schema_version` = `(\d+)`/);
const bound = oneLine('game-plan/GAME-PLAN-exact-rules.md', /^H10\. The wallet's bound is seven digits, `([\d,]+)`/);
const lacking = { account_schema_version: Number(versions[1]), run_schema_version: Number(versions[2]), wallet_gold_max: Number(bound[1].replace(/,/g, '')) };

const NAME = 'save hidden-page-check';
const out = at('out', 'work', 'save-page-hidden');
const profile = at('out', 'work', 'save-hidden-profile');
rmSync(out, { recursive: true, force: true });
rmSync(profile, { recursive: true, force: true });
mkdirSync(profile, { recursive: true });
await build({ configFile: false, root: at('tests', 'app', 'save', 'page'), base: './', logLevel: 'warn', build: { outDir: out, emptyOutDir: true, target: 'es2022' } });
const site = await serveDist(out);

let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`${NAME}: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
/** A seed of the check: no number of the game. */
const SEED = 20261203;
/** The check's own waits, in milliseconds of the machine: no number of the game. */
const WAIT_MS = 10000;
const LOOK_MS = 50;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// The browser, started by hand. Every name but this machine's resolves to nothing, so no other site can be reached.
const found = findBrowser();
const child = spawn(found.path, [
  '--headless', `--user-data-dir=${profile}`, '--remote-debugging-port=0', '--no-first-run', '--no-default-browser-check', '--no-sandbox',
  '--disable-background-networking', '--disable-component-update', '--disable-sync', '--disable-extensions', '--mute-audio',
  '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1', 'about:blank',
], { stdio: ['ignore', 'ignore', 'pipe'] });
let told = '';
const endpoint = await new Promise((resolve, reject) => {
  const timer = setTimeout(() => reject(new Error(`The browser named no port: ${told.slice(-400)}`)), WAIT_MS * 2);
  child.stderr.on('data', (d) => { told += d; const m = /DevTools listening on (ws:\/\/\S+)/.exec(told); if (m) { clearTimeout(timer); resolve(m[1]); } });
  child.once('exit', (code) => { clearTimeout(timer); reject(new Error(`The browser ended (${code}): ${told.slice(-400)}`)); });
});

const ws = new WebSocket(endpoint);
await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = () => no(new Error('The browser did not take the connection.')); });
let sent = 0;
const waits = new Map();
const faults = [];
const outside = [];
ws.onmessage = (message) => {
  const o = JSON.parse(message.data);
  if (o.id !== undefined && waits.has(o.id)) {
    const { ok, no, method } = waits.get(o.id);
    waits.delete(o.id);
    if (o.error) no(new Error(`${method}: ${o.error.message}`)); else ok(o.result);
    return;
  }
  if (o.method === 'Runtime.exceptionThrown') faults.push(String(o.params.exceptionDetails.exception?.description ?? o.params.exceptionDetails.text).split('\n')[0]);
  if (o.method === 'Network.requestWillBeSent' && !o.params.request.url.startsWith(site.url) && !o.params.request.url.startsWith('about:')) outside.push(o.params.request.url);
};
const send = (method, params = {}, sessionId = undefined) => new Promise((ok, no) => {
  sent += 1;
  waits.set(sent, { ok, no, method });
  ws.send(JSON.stringify({ id: sent, method, params, ...(sessionId === undefined ? {} : { sessionId }) }));
});

/** A tab: its target, and a way to ask its page. */
async function tab(targetId) {
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  await send('Runtime.enable', {}, sessionId);
  await send('Network.enable', {}, sessionId);
  await send('Page.enable', {}, sessionId);
  const ask = async (expression) => {
    const answer = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, sessionId);
    if (answer.exceptionDetails) throw new Error(`The page threw at ${expression.slice(0, 80)}: ${answer.exceptionDetails.exception?.description ?? answer.exceptionDetails.text}`);
    return answer.result.value;
  };
  const until = async (expression, what) => {
    for (let waited = 0; waited < WAIT_MS; waited += LOOK_MS) {
      if (await ask(expression)) return true;
      await sleep(LOOK_MS);
    }
    console.log(`${NAME}: waited ${WAIT_MS} ms and it did not come: ${what}`);
    return false;
  };
  return {
    targetId,
    ask,
    until,
    /** The save's page, loaded and opened. */
    async load() {
      await send('Page.navigate', { url: site.url }, sessionId);
      await until('window.saveCheck !== undefined', 'the save\'s page');
      // The page's own account of what the browser told it, kept apart from the save's listener.
      await ask(`window.seen = []; document.addEventListener('visibilitychange', () => window.seen.push(document.visibilityState)); window.addEventListener('pagehide', () => window.seen.push('pagehide')); 1`);
      return ask(`window.saveCheck.open(${JSON.stringify(lacking)})`);
    },
  };
}
const inFront = (targetId) => send('Target.activateTarget', { targetId });
/** The ride's record as it lies in the browser's storage: what it was saved for, or null. */
const KEPT_WHY = `(() => { const whys = []; for (let i = 0; i < localStorage.length; i++) { const key = localStorage.key(i); if (/\\.run(\\.[^.]+)?\\.[ab]$/.test(key)) { const m = /"why":"([^"]*)"/.exec(localStorage.getItem(key)); if (m) whys.push(m[1]); } } return whys; })()`;

try {
  const { product } = await send('Browser.getVersion');
  console.log(`${NAME}: ${product}, started by hand (${found.from}), driven by the bare protocol; the page of tests/app/save/page/ built into out/work/save-page-hidden/`);
  const { targetInfos } = await send('Target.getTargets');
  const first = targetInfos.find((t) => t.type === 'page');
  if (first === undefined) throw new Error('The browser opened no tab.');

  // 1. A ride in the tab in front.
  const a = await tab(first.targetId);
  const opened = await a.load();
  say(opened.local === 'new' && opened.run.kind === 'none' && opened.status === 'saved', `a first launch: ${JSON.stringify(opened)}`);
  const stretch = await a.ask('window.saveCheck.stretch');
  const begun = await a.ask(`window.saveCheck.begin(${SEED})`);
  const ridden = await a.ask(`window.saveCheck.ride(${stretch + Math.floor(stretch / 2)})`);
  await a.ask('window.saveCheck.watch(); 1');
  const before = await a.ask('window.saveCheck.state()');
  const sight = await a.ask('[document.visibilityState, document.hidden, window.seen]');
  say(begun.saved && ridden.keptAt > 0 && before.paused === false && sight[0] === 'visible' && sight[1] === false && sight[2].length === 0,
    `a ride ${begun.runId} of ${before.steps} steps in the tab in front: the page is ${sight[0]}, the ride is live, saved last for ${JSON.stringify(await a.ask(KEPT_WHY))}`);

  // 2. Another tab of the same window comes to the front: the browser hides the page and tells it.
  const { targetId: other } = await send('Target.createTarget', { url: 'about:blank', newWindow: false, background: false });
  const hid = await a.until('document.hidden', 'the page hidden behind another tab');
  const seen = await a.ask('window.seen');
  say(hid && JSON.stringify(seen) === JSON.stringify(['hidden']), `another tab of its window in front: the browser told the page ${JSON.stringify(seen)} (visibilitychange; no pagehide)`);
  const hidden = await a.ask('window.saveCheck.state()');
  say(hidden.paused === true && hidden.steps === before.steps + 1, `the hidden page paused its ride: ${JSON.stringify({ paused: hidden.paused, steps: hidden.steps })} (one step, the pause)`);
  const kept = await a.until(`${KEPT_WHY}.includes('background')`, 'the ride saved for "background" in the browser\'s storage');
  say(kept && hidden.status === 'saved', `the hidden page saved its ride: the browser's storage holds a record saved for "background" (${JSON.stringify(await a.ask(KEPT_WHY))})`);

  // 3. Back in front and hidden once more, without an end: the ride stays paused, and no second pause is made.
  await inFront(a.targetId);
  const back = await a.until('!document.hidden', 'the page in front again');
  const shownAgain = await a.ask('window.saveCheck.state()');
  say(back && shownAgain.paused === true && shownAgain.steps === hidden.steps, `in front again (${JSON.stringify(await a.ask('window.seen'))}): the ride waits paused, nothing stepped`);
  await inFront(other);
  const hidTwice = await a.until('document.hidden', 'the page hidden a second time');
  const twice = await a.ask('window.saveCheck.state()');
  const seenAll = await a.ask('window.seen');
  say(hidTwice && twice.paused === true && twice.steps === hidden.steps && twice.hash === hidden.hash && JSON.stringify(seenAll) === JSON.stringify(['hidden', 'visible', 'hidden']),
    `hidden a second time (${JSON.stringify(seenAll)}): still the one pause, the ride as it stood (hash ${twice.hash})`);

  // 4. The page ended while hidden; opened again in a new tab of the same profile.
  await send('Target.closeTarget', { targetId: a.targetId });
  const { targetId: third } = await send('Target.createTarget', { url: 'about:blank', newWindow: false, background: false });
  const c = await tab(third);
  const again = await c.load();
  say(again.local === 'loaded' && again.run.kind === 'ready' && again.run.runId === begun.runId && again.run.why === 'background' && again.paused === true && again.hash === hidden.hash,
    `ended while hidden and opened again: the ride ${again.run.runId} is taken up paused, saved for "${again.run.why}", where the hidden page left it (hash ${again.hash}, tick ${again.tick})`);
  await c.ask(`window.saveCheck.from(${before.steps + 1}); window.saveCheck.resume(); 1`);
  const on = await c.ask(`window.saveCheck.ride(${stretch})`);
  const never = await c.ask(`window.saveCheck.never(${SEED}, ${before.steps + 2 + stretch}, ${before.steps})`);
  say(on.hash === never, `resumed and ridden on ${stretch} steps it stands where a ride paused and resumed in one page stands (hash ${on.hash})`);

  say(faults.length === 0, `no fault of the page${faults.length ? ': ' + faults.join(' | ').slice(0, 400) : ''}`);
  say(outside.length === 0, `nothing asked of another site${outside.length ? ': ' + outside.join(', ') : ''}`);
} finally {
  // The browser is asked to end and is waited for: it writes into its profile until it is gone, and a
  // profile taken away under it is a fault of this command, not of the page.
  const gone = new Promise((ok) => { if (child.exitCode !== null || child.signalCode !== null) ok(); else child.once('exit', ok); });
  send('Browser.close').catch(() => {});
  await Promise.race([gone, sleep(WAIT_MS)]);
  if (child.exitCode === null && child.signalCode === null) { child.kill('SIGKILL'); await gone; }
  ws.close();
  await site.close();
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: LOOK_MS });
}
console.log(`${NAME}: ${bad === 0 ? 'ALL PASS' : bad + ' FAILED'}`);
process.exit(bad === 0 ? 0 : 1);
