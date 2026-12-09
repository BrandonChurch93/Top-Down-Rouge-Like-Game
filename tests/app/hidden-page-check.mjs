// node tests/app/hidden-page-check.mjs [red]      (after `npm run build`)
// game-plan/STORES.md l.179: "When the page is hidden the game pauses and saves. ... Proved by: a test that
// hides the page in a run, ends it and opens it again"; kit/addenda/015-the-save-at-the-hiding.md rule 1 (the
// pause and the checkpoint in the task of the hiding, every time); game-plan/GAME-PLAN-exact-rules.md l.195
// (I6), l.121 (H2); game-plan/GAME-PLAN-settings.md l.56.
//
// The game's own page of the built site (dist/), in a real browser, on the browser's own storage. The stores'
// tests/app/save/hidden-page-check.mjs proves the save's half on a small page of its own; this one proves the
// app's wiring: src/app/game.ts's watch, src/app/core.ts's `away`, the save's `leave`.
//
// Why a command of its own and no part of page-check.mjs: a page driven by playwright-core is never hidden
// (MEASURED by the stores' agent, in the file named above). So the browser is started by hand here and driven
// by the bare protocol, where a tab is hidden as a browser hides it: another tab of its window comes in front.
//
// `red` is the control: the page is kept from hearing its own hiding (a listener set before the page's own
// stops `visibilitychange` and `pagehide`), and the check must then FAIL. It ends 0 when it failed as it must.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

if (typeof globalThis.WebSocket !== 'function') {
  const again = spawnSync(process.execPath, ['--experimental-websocket', '--no-warnings', fileURLToPath(import.meta.url), ...process.argv.slice(2)], { stdio: 'inherit' });
  process.exit(again.status ?? 1);
}

const { findBrowser, serveDist } = await import('../../tools/browser.mjs');
const { at } = await import('../../tools/lib.mjs');
const { STALL_WATCH, stallsHeld } = await import('./stall-watch.mjs');

const RED = process.argv.slice(2).includes('red');
const NAME = RED ? 'hidden-page-check (red control)' : 'hidden-page-check';
if (!existsSync(at('dist', 'index.html'))) { console.log(`${NAME}: no built site: run npm run build first`); process.exit(1); }
const profile = at('out', 'work', 'hidden-page-profile');
rmSync(profile, { recursive: true, force: true });
mkdirSync(profile, { recursive: true });
const site = await serveDist(at('dist'));

let bad = 0;
/** The stalls of the live page's ride, said before the last line (tests/app/stall-watch.mjs). */
const stallLines = [];
const say = (ok, text) => { if (!ok) bad += 1; console.log(`${NAME}: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
/** The check's own waits, in milliseconds of the machine: no number of the game. */
const WAIT_MS = RED ? 3000 : 20000;
const LOAD_MS = 60000;
const LOOK_MS = 50;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// The browser, started by hand, drawing in software as the cloud machines do (tools/browser.mjs). Every name
// but this machine's resolves to nothing, so no other site can be reached.
const found = findBrowser();
const child = spawn(found.path, [
  '--headless', `--user-data-dir=${profile}`, '--remote-debugging-port=0', '--no-first-run', '--no-default-browser-check', '--no-sandbox',
  '--disable-background-networking', '--disable-component-update', '--disable-sync', '--disable-extensions', '--mute-audio',
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--window-size=1280,720',
  '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1', 'about:blank',
], { stdio: ['ignore', 'ignore', 'pipe'] });
let told = '';
const endpoint = await new Promise((resolve, reject) => {
  const timer = setTimeout(() => reject(new Error(`The browser named no port: ${told.slice(-400)}`)), LOAD_MS);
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
  if (o.method === 'Network.requestWillBeSent' && !/^(about:|data:|blob:)/.test(o.params.request.url) && !o.params.request.url.startsWith(site.url)) outside.push(o.params.request.url);
};
const send = (method, params = {}, sessionId = undefined) => new Promise((ok, no) => {
  sent += 1;
  waits.set(sent, { ok, no, method });
  ws.send(JSON.stringify({ id: sent, method, params, ...(sessionId === undefined ? {} : { sessionId }) }));
});

/** The control's deafness: set before any script of the page, it stops the two events ahead of the page's own listeners. */
const DEAF = `for (const [where, type] of [[document, 'visibilitychange'], [window, 'pagehide']]) where.addEventListener(type, (e) => { (window.stopped ??= []).push(type); e.stopImmediatePropagation(); }, true);`;
/** The page's own account of what the browser told it, kept apart from the game's listeners. */
const SEEN = `window.seen = []; document.addEventListener('visibilitychange', () => window.seen.push(document.visibilityState), true); window.addEventListener('pagehide', () => window.seen.push('pagehide'), true);`;

/** A tab: its target, and a way to ask its page. */
async function tab(targetId, stalls = false) {
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  await send('Runtime.enable', {}, sessionId);
  await send('Network.enable', {}, sessionId);
  await send('Page.enable', {}, sessionId);
  // First set, first told: the page's account stands whether or not the control then stops the event.
  await send('Page.addScriptToEvaluateOnNewDocument', { source: SEEN }, sessionId);
  if (RED) await send('Page.addScriptToEvaluateOnNewDocument', { source: DEAF }, sessionId);
  // The live page's stalls (tests/app/stall-watch.mjs): watched where the clock steps the ride.
  if (stalls) await send('Page.addScriptToEvaluateOnNewDocument', { source: STALL_WATCH }, sessionId);
  const ask = async (expression) => {
    const answer = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, sessionId);
    if (answer.exceptionDetails) throw new Error(`The page threw at ${expression.slice(0, 80)}: ${answer.exceptionDetails.exception?.description ?? answer.exceptionDetails.text}`);
    return answer.result.value;
  };
  const until = async (expression, what, patience = WAIT_MS) => {
    for (let waited = 0; waited < patience; waited += LOOK_MS) {
      if (await ask(expression)) return true;
      await sleep(LOOK_MS);
    }
    console.log(`${NAME}: waited ${patience} ms and it did not come: ${what}`);
    return false;
  };
  return {
    targetId,
    ask,
    until,
    /** The game's page at an address of the site, opened: its first screen. */
    async load(query) {
      await send('Page.navigate', { url: `${site.url}?${query}` }, sessionId);
      await until('window.showcase !== undefined && window.showcase.ready !== undefined && window.game !== undefined', 'the game\'s page', LOAD_MS);
      return ask('(async () => { await window.showcase.ready; return window.game.screen(); })()');
    },
  };
}
const inFront = (targetId) => send('Target.activateTarget', { targetId });
/**
 * The rides as they lie in the browser's storage: what each was kept for, its id and its tick. A record's
 * body is the text from its first brace (src/app/save/record.ts lays a check and a count before it).
 */
const KEPT = `(() => { const rides = []; for (let i = 0; i < localStorage.length; i++) { const text = localStorage.getItem(localStorage.key(i)); const from = text.indexOf('{'); if (from < 0) continue; let body; try { body = JSON.parse(text.slice(from)); } catch { continue; } if (body !== null && typeof body === 'object' && typeof body.why === 'string' && body.state) rides.push({ why: body.why, id: body.run_id, tick: body.state.clock.tick, paused: body.state.run.pause !== null }); } return rides; })()`;
/** The ride as the page holds it: paused or not, the loop's steps, its tick. */
const RIDE = `(() => { const s = window.game.state(); return s === null ? null : { paused: s.run.pause !== null, steps: s.run.gateTick, tick: s.clock.tick, ended: s.run.end !== null }; })()`;
const DRIVEN = 'mode=capture&window=wide&scene=game&save=page';
const LIVE = 'mode=live&window=wide';
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

try {
  const { product } = await send('Browser.getVersion');
  console.log(`${NAME}: ${product}, started by hand (${found.from}), driven by the bare protocol; the game's own page of dist/`);
  const { targetInfos } = await send('Target.getTargets');
  const first = targetInfos.find((t) => t.type === 'page');
  if (first === undefined) throw new Error('The browser opened no tab.');

  // 1. The driven page (nothing steps but what is asked): a ride from the Title, in the tab in front.
  const a = await tab(first.targetId);
  const opened = await a.load(DRIVEN);
  const reached = await a.ask(`(() => { const g = window.game; g.pressControl('menu.title.ride'); const limit = g.handLimitSteps(); for (let n = 0; g.screen().id !== 'hud' && n < limit; n++) g.advance(1); g.advance(2); return g.screen(); })()`);
  await a.until(`${KEPT}.length > 0`, 'the ride\'s first record in the browser\'s storage');
  const before = await a.ask(RIDE);
  const keptBefore = await a.ask(KEPT);
  const sight = await a.ask('[document.visibilityState, document.hidden, window.seen]');
  say(opened.id === 'title' && reached.id === 'hud' && before !== null && before.paused === false && sight[1] === false && sight[2].length === 0 && keptBefore.every((r) => r.why !== 'background'),
    `a ride from the Title on the driven page, in the tab in front: ${JSON.stringify({ opened, reached, before, page: sight[0], kept: keptBefore })}`);

  // 2. Another tab of the same window comes in front: the browser hides the page and tells it. Nobody asks a step.
  const { targetId: other } = await send('Target.createTarget', { url: 'about:blank', newWindow: false, background: false });
  const hid = await a.until('document.hidden', 'the page hidden behind another tab');
  const seen = await a.ask('window.seen');
  say(hid && same(seen, ['hidden']), `another tab of its window in front: the browser told the page ${JSON.stringify(seen)}`);
  const hidden = await a.ask(RIDE);
  const at2 = await a.ask('window.game.screen()');
  say(hidden.paused === true && hidden.steps === before.steps + 1 && at2.id === 'pause',
    `the hidden page paused its ride in the hiding itself, no step asked of it: ${JSON.stringify({ before: before.steps, hidden, screen: at2.id })} (one step, the Pause)`);
  const wrote = await a.until(`${KEPT}.some((r) => r.why === 'background')`, 'the ride saved for "background" in the browser\'s storage');
  const keptHidden = await a.ask(KEPT);
  const forBackground = keptHidden.filter((r) => r.why === 'background');
  say(wrote && forBackground.some((r) => r.tick === hidden.tick && r.paused), `the hidden page saved its ride: the browser's storage holds it for "background", paused, at the page's own tick ${hidden.tick}: ${JSON.stringify(keptHidden)}`);

  // 3. In front again and hidden once more with no step between: the one Pause, the ride as it stood.
  await inFront(a.targetId);
  const back = await a.until('!document.hidden', 'the page in front again');
  const shown = await a.ask(RIDE);
  say(back && same(shown, hidden), `in front again (${JSON.stringify(await a.ask('window.seen'))}): the ride waits paused, nothing stepped`);
  await inFront(other);
  const hidTwice = await a.until('document.hidden', 'the page hidden a second time');
  const twice = await a.ask(RIDE);
  say(hidTwice && same(twice, hidden), `hidden a second time: still the one Pause, the ride as it stood: ${JSON.stringify(twice)}`);

  // 4. The page ended while hidden; the live page opened again in a new tab of the same profile.
  await send('Target.closeTarget', { targetId: a.targetId });
  const { targetId: third } = await send('Target.createTarget', { url: 'about:blank', newWindow: false, background: false });
  const c = await tab(third, true);
  const again = await c.load(LIVE);
  const keptAgain = (await c.ask(KEPT)).filter((r) => r.why === 'background');
  const main = await c.ask(`(async () => { const g = window.game; g.pressControl('menu.title.main_menu'); await g.draw(); return g.screen(); })()`);
  // NOT DONE (ROAD 6): Main's Resume card and the taking up of the stored ride. Main is told here, not judged;
  // that a page's save reads the record whole, for `background`, is tests/app/away.test.ts.
  say(again.id === 'title' && again.moment === 'returning_main' && keptAgain.length > 0 && keptAgain.every((r) => same(r, forBackground[0])) && main.id === 'main_menu',
    `ended while hidden and opened again (the live page): the returning profile's Title, and the stored ride is the one kept at the hiding: ${JSON.stringify({ again, kept: keptAgain[0] })}; its Main is ${JSON.stringify(main)} (the Resume card is not built yet)`);

  // 5. The live page itself (the clock steps it; a hidden page gets no frame): a ride, hidden while it runs.
  //    The profile is emptied first, so the Title rides at once.
  await c.ask('localStorage.clear(); 1');
  const live = await c.load(LIVE);
  await c.ask(`window.game.pressControl('menu.title.ride')`);
  const riding = await c.until(`window.game.screen().id === 'hud' && ${RIDE} !== null && ${RIDE}.tick > 0`, 'the live page\'s ride at its hud', LOAD_MS);
  await send('Target.createTarget', { url: 'about:blank', newWindow: false, background: false });
  const liveHid = await c.until('document.hidden', 'the live page hidden behind another tab');
  const livePaused = await c.until(`${RIDE}.paused`, 'the hidden live page paused');
  const liveRide = await c.ask(RIDE);
  const liveWrote = await c.until(`${KEPT}.some((r) => r.why === 'background' && r.paused)`, 'the live page\'s ride saved for "background"');
  await sleep(LOOK_MS * 4);
  const liveLater = await c.ask(RIDE);
  say(live.id === 'title' && live.moment === 'first_ride' && riding && liveHid && livePaused && liveWrote && same(liveLater, liveRide),
    `the live page, hidden while its ride ran by the clock: paused, saved for "background", and nothing steps after: ${JSON.stringify({ live, ride: liveRide, kept: (await c.ask(KEPT)).filter((r) => r.why === 'background') })}`);

  stallsHeld(say, stallLines, NAME, 'the live page', await c.ask('window.__stalls ?? null').catch(() => null));
  if (RED) console.log(`${NAME}: the events kept from the pages: ${JSON.stringify(await c.ask('window.stopped ?? []'))}`);
  say(faults.length === 0, `no fault of the page${faults.length ? ': ' + faults.join(' | ').slice(0, 400) : ''}`);
  say(outside.length === 0, `nothing asked of another site${outside.length ? ': ' + outside.join(', ') : ''}`);
} finally {
  // The browser is asked to end and is waited for: it writes into its profile until it is gone.
  const gone = new Promise((ok) => { if (child.exitCode !== null || child.signalCode !== null) ok(); else child.once('exit', ok); });
  send('Browser.close').catch(() => {});
  await Promise.race([gone, sleep(10000)]);
  if (child.exitCode === null && child.signalCode === null) { child.kill('SIGKILL'); await gone; }
  ws.close();
  await site.close();
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: LOOK_MS });
}
for (const line of stallLines) console.log(line);
if (RED) {
  console.log(`${NAME}: ${bad > 0 ? `${bad} FAILED, as it must with the page deaf to its hiding: the check sees the wiring` : 'NOTHING FAILED: the check does not see the wiring'}`);
  process.exit(bad > 0 ? 0 : 1);
}
console.log(`${NAME}: ${bad === 0 ? 'ALL PASS' : bad + ' FAILED'}`);
process.exit(bad === 0 ? 0 : 1);
