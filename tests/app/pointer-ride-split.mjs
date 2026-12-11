// node tests/app/pointer-ride-split.mjs [--window=<name>]
// THE SPLIT OF ROW O1931: HOW MANY FILES OF THE MENUS A FIRST RIDE ASKS OF THE SERVER BEFORE ITS FIRST STEP AND
// HOW MANY AFTER IT. tests/app/pointer-ride-check.mjs says the count of the files first asked in ride 1 (its
// line 4) and not the split; its owner named the split UNKNOWN (work/reports/screens_app_builder.md, row O1931).
// A MEASURE, NOT A JUDGE: no line of this script is red for a figure. It says what the page does and ends
// `pointer-split: MEASURED`, exit 0; where the road could not be ridden or a figure could not be read it ends
// `pointer-split: NOT MEASURED`, exit 1.
// THE ROAD is the check's own, ride 1: the built page of a visitor (mode=live, a fresh save) in the four
// windows, each as its device opens it (tests/app/true-window.mjs); RIDE pressed by the pointer on the middle
// of the control as soon as it stands on the Title (a finger's tap where the window's device is touched, the
// mouse's click where it is not). The files of the menus are the rows of the ledger's group of the menus
// (src/app/doorways/picture-memory.mjs `LEDGER`, `MENUS`), told by their paths as the check tells them.
// WHAT IS READ, from inside the page:
//   - every file the page asks of the server, with the time of its asking on the page's own clock (the
//     browser's resource timing, `startTime`, kept by an observer put in before the page's own code);
//   - the press, on the same clock, read in the page just before the pointer goes down;
//   - the ride's state standing and the rules' first step, by a look that asks `game.state()` between the
//     page's own tasks from the press on (a timer of no delay). The rules step inside a task of the page; the
//     look cannot stand inside it, so it knows two times: the last look BEFORE the step (the task of the first
//     step had not begun) and the first look that finds the step taken (that task has ended).
// SO THREE PARTS ARE TOLD, of the files of the menus asked from the press on:
//   BEFORE the first step: asked before the last look that found no step;
//   IN THE TASK of the first step: asked between that look and the first look that found the step taken (the
//     picture in which the rules first step: src/app/game.ts asks the bytes of the rows left "from the first
//     picture on which the ride may step", `fetches.due()`, a gang at a time, src/ui/paint.ts);
//   AFTER the first step: asked after the look that found the step taken, until no file of the menus has been
//     asked for a quiet stretch (QUIET_MS) or the far limit.
// Beside them: the files of the menus asked before the press (the opening of the page), those asked a second
// time from the press on, the count as the node side saw the requests go out (which must be the page's), and
// how many of them had gone out a rest after the first step was seen: the check's line 4 counts the files
// first asked up to its own reading, shortly after the first step is painted, and so says a part of the whole
// where the asking goes on after it. (This script's early figure is not the check's: the check reads later.)
// WHAT THE LOOK COSTS: a callback between the page's tasks from the press to the first step; it reads one
// field. It is off from the first step on. The ride is left to itself in the quiet stretch: no press is made.
// No number of the game is typed here: the waits are this script's own patience.
import { readFileSync } from 'node:fs';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { at, config } from '../../tools/lib.mjs';
import { LEDGER, MENUS } from '../../src/app/doorways/picture-memory.mjs';
import { trueWindow } from './true-window.mjs';

// The script's own patience, in ms: each wait's far limit, the rest between two askings, and the quiet stretch that ends the count.
const PATIENCE_MS = 240000;
const REST_MS = 100;
const QUIET_MS = 3000;
const RIDE = 'menu.title.ride';
/** Put in before the page's own code: every file asked of the server, by its address and the time of its asking. */
const ASKED_SCRIPT = `(() => {
  const A = (window.__splitAsked = []);
  try {
    new PerformanceObserver((list) => { for (const e of list.getEntries()) A.push({ name: e.name, start: e.startTime }); }).observe({ type: 'resource', buffered: true });
  } catch (e) { window.__splitFault = String(e && e.message ? e.message : e); }
})()`;

const only = process.argv.find((a) => a.startsWith('--window='))?.slice('--window='.length) ?? null;
ensureBuilt();
const site = await serveDist();
const { browser, drawing } = await launch({});
let unread = 0;
const say = (text) => console.log(`pointer-split: ${text}`);
const fail = (text) => { unread += 1; console.log(`pointer-split: NOT READ  ${text}`); };
say(`drawing with ${drawing}`);

try {
  const rows = readFileSync(at(LEDGER), 'utf8').split('\n').filter((l) => l && !l.startsWith('#')).slice(1).map((l) => l.split('\t')).map(([group, file]) => ({ group, file }));
  const menus = rows.filter((r) => r.group === MENUS);
  const pathOf = (address) => decodeURIComponent(new URL(address).pathname);
  const ofMenus = (address) => { const path = pathOf(address); return menus.some((r) => path.endsWith(`/${r.file}`)); };
  say(`the ledger names ${menus.length} files of the menus`);
  if (menus.length === 0) fail('the ledger names no file of the menus');

  for (const [name] of menus.length === 0 ? [] : Object.entries(config().windows).filter(([n, w]) => typeof w === 'object' && (only === null || n === only))) {
    const device = trueWindow(name);
    const context = await browser.newContext(device.context);
    await context.addInitScript(ASKED_SCRIPT);
    const page = await context.newPage();
    const faults = [];
    page.on('pageerror', (e) => faults.push(String(e.message).slice(0, 200)));
    /** The node side: every file of the menus as its request goes out, with the part of the road it went out in. */
    let part = 'opening';
    const out = [];
    const seenOnce = new Set();
    let lastOut = Date.now();
    page.on('request', (r) => {
      if (!ofMenus(r.url())) return;
      const path = pathOf(r.url());
      out.push({ path, part, again: seenOnce.has(path) });
      seenOnce.add(path);
      lastOut = Date.now();
    });
    await page.goto(`${site.url}?mode=live&window=${name}`);
    const until = (fn, arg) => page.waitForFunction(fn, arg, { timeout: PATIENCE_MS, polling: REST_MS }).then(() => true, () => false);

    const titled = await until((c) => { const g = window.game; return !!g && String(g.laid ? g.laid() : g.screen().id).startsWith('title/') && g.controls().some((b) => b.id === c && b.enabled !== false); }, RIDE);
    if (!titled) { fail(`${name}: RIDE never stood on the Title`); await context.close(); continue; }
    const family = await page.evaluate(() => window.game.layout().family);
    // The look and the press's own time, on the page's clock; then the pointer on the middle of RIDE.
    const where = await page.evaluate((c) => {
      const canvas = document.getElementById('stage');
      const k = window.game.controls().find((b) => b.id === c && b.enabled !== false);
      if (!k || !canvas) return null;
      const r = canvas.getBoundingClientRect();
      const S = (window.__split = { pressAt: performance.now(), last: performance.now(), looks: 0, beforeState: null, stateAt: null, beforeStep: null, stepAt: null, tick: null, fault: null });
      const look = () => {
        try {
          const now = performance.now();
          const state = window.game.state();
          S.looks += 1;
          if (state !== null && S.stateAt === null) { S.stateAt = now; S.beforeState = S.last; }
          if (state !== null && state.clock.tick > 0) { S.stepAt = now; S.beforeStep = S.last; S.tick = state.clock.tick; return; }
          S.last = now;
          setTimeout(look, 0);
        } catch (e) { S.fault = String(e && e.message ? e.message : e); }
      };
      setTimeout(look, 0);
      return { x: r.left + r.width * (k.x + k.width / 2) / canvas.width, y: r.top + r.height * (k.y + k.height / 2) / canvas.height };
    }, RIDE);
    if (where === null) { fail(`${name}: RIDE was not on the screen laid at the press`); await context.close(); continue; }
    part = 'pressed';
    if (device.context.hasTouch) await page.touchscreen.tap(where.x, where.y);
    else await page.mouse.click(where.x, where.y);
    const began = await until(() => window.game.state() !== null);
    part = 'riding';
    const stepped = began && await until(() => window.__split.stepAt !== null || window.__split.fault !== null);
    // A rest after the first step is seen: how many had gone out by then (a count read early says a part).
    await page.waitForTimeout(REST_MS);
    const early = out.filter((o) => o.part !== 'opening' && !o.again).length;
    part = 'after';
    if (!stepped) { fail(`${name}: the ride took no step (state ${began})`); await context.close(); continue; }
    // The quiet stretch: no file of the menus asked for QUIET_MS, or the far limit.
    const waited = Date.now();
    lastOut = Math.max(lastOut, waited);
    while (Date.now() - lastOut < QUIET_MS && Date.now() - waited < PATIENCE_MS) await page.waitForTimeout(REST_MS);
    const quiet = Date.now() - lastOut >= QUIET_MS;
    const read = await page.evaluate(() => { const g = window.game; const s = g.state(); return { split: window.__split, asked: window.__splitAsked, fault: window.__splitFault ?? null, laid: String(g.laid ? g.laid() : g.screen().id), tick: s === null ? null : s.clock.tick, now: performance.now() }; });
    const S = read.split;
    if (read.fault !== null || S.fault !== null) { fail(`${name}: the page's watch failed: ${read.fault ?? S.fault}`); await context.close(); continue; }
    const asked = read.asked.filter((a) => ofMenus(a.name)).map((a) => ({ path: pathOf(a.name), start: a.start })).sort((a, b) => a.start - b.start);
    const opening = asked.filter((a) => a.start < S.pressAt);
    const ride = asked.filter((a) => a.start >= S.pressAt);
    const known = new Set(opening.map((a) => a.path));
    const again = [];
    const first = [];
    for (const a of ride) { (known.has(a.path) ? again : first).push(a); known.add(a.path); }
    const before = first.filter((a) => a.start < S.beforeStep);
    const inTask = first.filter((a) => a.start >= S.beforeStep && a.start <= S.stepAt);
    const after = first.filter((a) => a.start > S.stepAt);
    const beforeState = before.filter((a) => a.start < S.beforeState);
    const ms = (n) => Math.round(n);
    const lastAfter = after.length ? ms(after.at(-1).start - S.stepAt) : 0;
    const outRide = out.filter((o) => o.part !== 'opening');
    say(`${name} (${family}): the press to the first step ${ms(S.stepAt - S.pressAt)} ms on the page's clock (the state stood by ${ms(S.stateAt - S.pressAt)} ms; the first step seen is tick ${S.tick}; ${S.looks} looks; the task of the first step lies in the ${ms(S.stepAt - S.beforeStep)} ms between two looks)`);
    say(`${name}: files of the menus asked before the press, the page's opening: ${opening.length} (${new Set(opening.map((a) => a.path)).size} files)`);
    say(`${name}, ride 1: files of the menus first asked from the press on: ${first.length} = ${before.length} BEFORE the first step (${beforeState.length} of them before the ride's state stood) + ${inTask.length} IN THE TASK of the first step + ${after.length} AFTER it (the last ${lastAfter} ms after the step was seen)`);
    say(`${name}, ride 1: asked a second time from the press on: ${again.length}${again.length ? `: ${again.slice(0, 4).map((a) => a.path.split('/').pop()).join(', ')}` : ''}`);
    say(`${name}, ride 1: the node side saw ${outRide.length} requests of the menus' files go out from the press on (${outRide.filter((o) => o.again).length} of a file asked before), the page's own list ${ride.length}; a rest after the step was seen ${early} of them had gone out`);
    say(`${name}: the count ended ${quiet ? `on ${QUIET_MS} ms with no file of the menus asked` : 'at the far limit, NOT quiet'}, ${ms(read.now - S.stepAt)} ms after the first step, the ride at tick ${read.tick}, ${read.laid} laid; page faults ${faults.length}${faults.length ? `: ${faults.slice(0, 2).join(' | ')}` : ''}`);
    if (!quiet) fail(`${name}: the files of the menus were still being asked at the far limit`);
    if (outRide.length !== ride.length) fail(`${name}: the node side and the page do not tell one count (${outRide.length} and ${ride.length})`);
    await context.close();
  }
} finally {
  await browser.close();
  await site.close();
}
console.log(`pointer-split: ${unread === 0 ? 'MEASURED' : 'NOT MEASURED'}`);
process.exit(unread === 0 ? 0 : 1);
