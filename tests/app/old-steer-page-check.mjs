// node tests/app/old-steer-page-check.mjs
// NO STEER STANDS THAT NO DEVICE HOLDS, ON THE BUILT PAGE (found by the app's builder, Dec 11, 2026, 6:25 PM MT,
// MEASURED on the built page of 2128613f, the computer's window, a fresh save, the page by its clock).
//
// THE PLAN. game-plan/GAME-PLAN-exact-rules.md l.195, I6: "always clear stale input"; l.193, I5: "Consume that
// action, flush steering and require neutral then a fresh movement when live; no accidental card choice, chest
// Collect, or movement"; the lead's ruling fr7r5 (2) (row O3221): "after the clearing a held Move key, a held
// mouse button under Steer, a thumb on the touch stick and a lean of the controller alike steer only after
// that device has been at rest once since the clearing and moves anew."
//
// WHAT A PLAYER MET (case 1). He rides with a Move key held, clicks the mouse anywhere on the field, and lets
// the key go: the knight rode on that way with no key held, until another key was pressed (x 7.5 at the lift,
// 12.0 one and a half seconds after it, 16.3 three seconds after it). The page told the keys' steer only while
// the keys were the device used last, and a mouse's press makes the pointer that device: the key's lift was
// told to no one, and the steer told before it stood.
//
// HELD HERE, in the computer's window, each on a ride begun from the Title by a click:
//  1. a Move key held, the mouse clicked on the field, the key lifted: the knight is not carried on;
//  2. Controller lost put away by a click on RESUME, no key held: a Move key pressed after it moves the knight
//     at once (the rest every device is at is told, so a fresh movement is fresh);
//  3. Controller lost put away by a Move key's own press, the key kept down: it moves the knight nowhere;
//     lifted and pressed anew, it moves him (I5, row O3221, on the real page).
// The measure of "carried on" and of "moves" is the check's own and types no number of the game: the travel
// under the held key over a stretch of the clock is the ride's own, measured in case 1; "not carried on" is
// less than a quarter of it over the same stretch, "moves" is more than a quarter of it.
// A picture drawn in software may stall and the page then pauses the ride itself; the check resumes it and
// says how often. A RIDE'S FIRST HAND OPENS SOME SECONDS IN, whatever the knight does, and a hand stops him: a
// case whose measure a screen other than the ride's crossed is thrown away and taken again on a fresh page
// (the check's own tries; each line says how many it took), and each case is begun at the ride's first steps.
// Last line: `old-steer-page-check: ALL PASS` or `... n FAILED`; exit code 0 only on ALL PASS.
import { existsSync } from 'node:fs';
import { launch, serveDist } from '../../tools/browser.mjs';
import { at } from '../../tools/lib.mjs';

const NAME = 'old-steer-page-check';
if (!existsSync(at('dist', 'index.html'))) { console.log(`${NAME}: no built site: run npm run build first`); process.exit(1); }
const site = await serveDist();
const { browser } = await launch();

let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`${NAME}: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };

const RIDE = 'menu.title.ride';
const LOST = 'controller_lost';
const LOST_RESUME = 'run.ctrl.lost_resume';
/** The Move key of this check, as the keyboard names it; the default Move row holds it (read back: it must move the knight in case 1). */
const KEY = 'd';
// The check's own patience and stretches, in ms; no number of the game.
const TITLE_MS = 60000;
const RIDE_MS = 120000;
const SETTLE_MS = 250;
const STRETCH_MS = 700;
/** The rules' ticks a ride has gone before a case begins, and the tries a case has (a hand may cross it). */
const RIDDEN_TICKS = 20;
const TRIES = 4;
/** The screens of a ride with nothing over it, and the prompt the cases lay themselves. */
const RIDES = ['hud', 'teach_captions'];
/** The share of the held key's travel under which the knight is "not carried on" and over which he "moves". */
const SHARE = 0.25;

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function open() {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message)));
  await page.goto(`${site.url}?mode=live`);
  await page.evaluate(async () => { await window.showcase.ready; });
  const spotOf = (id) => page.evaluate((id) => {
    const c = document.getElementById('stage');
    const r = c.getBoundingClientRect();
    const k = window.game.controls().find((b) => b.id === id && b.enabled && !b.unseen);
    return k ? { x: r.left + ((k.x + k.width / 2) / c.width) * r.width, y: r.top + ((k.y + k.height / 2) / c.height) * r.height } : null;
  }, id);
  const until = (fn, ms, a = null) => page.waitForFunction(fn, a, { timeout: ms }).then(() => true, () => false);
  const title = await until((id) => window.game.controls().some((c) => c.id === id && c.enabled), TITLE_MS, RIDE);
  const ride = title ? await spotOf(RIDE) : null;
  if (ride !== null) await page.mouse.click(ride.x, ride.y);
  const riding = ride !== null && await until(([ticks, rides]) => { const s = window.game.state(); return s !== null && s.run.end === null && s.clock.tick >= ticks && rides.includes(window.game.screen().id); }, RIDE_MS, [RIDDEN_TICKS, RIDES]);
  let resumed = 0;
  /** A screen other than the ride's and the prompt's stood at a look: the case is not measured. */
  let crossed = false;
  /** The knight's place now; a Pause the page laid on itself is resumed and counted. */
  const look = async () => {
    const row = await page.evaluate(() => {
      const g = window.game; const s = g.state();
      const self = s !== null && s.run.pause !== null && (g.core.ui().selfPause ?? null) !== null && g.pressControl('run.pause.resume');
      return { screen: g.screen().id, x: s.rider.pos.x, y: s.rider.pos.y, paused: s.run.pause !== null, self };
    });
    if (row.self) resumed += 1;
    if (!RIDES.includes(row.screen) && row.screen !== LOST) crossed = true;
    return row;
  };
  /** The knight's travel over the check's stretch from now. */
  const travel = async () => { const a = await look(); await wait(STRETCH_MS); const b = await look(); return Math.hypot(b.x - a.x, b.y - a.y); };
  return { context, page, faults, spotOf, until, riding, look, travel, resumedCount: () => resumed, crossed: () => crossed };
}
const r3 = (n) => Math.round(n * 1000) / 1000;
/** One case, taken again on a fresh page while a screen crossed its measure; its line is said once. */
async function taken(one) {
  let last = null;
  for (let n = 1; n <= TRIES; n += 1) {
    const p = await open();
    last = await one(p);
    const crossed = p.crossed();
    await p.context.close();
    if (!crossed) { say(last.ok, `${last.text} (tries: ${n})`); return; }
  }
  say(false, `${last.text} (NOT MEASURED: a screen crossed the measure in each of ${TRIES} tries)`);
}

// 1. A MOVE KEY HELD, THE MOUSE CLICKED ON THE FIELD, THE KEY LIFTED.
let held = 0;
await taken(async (p) => {
  await p.page.keyboard.down(KEY);
  await wait(SETTLE_MS);
  held = await p.travel();
  // The click: on the field, where no control stands (the picture's middle height, a quarter in from the left).
  const free = await p.page.evaluate(() => {
    const c = document.getElementById('stage'); const r = c.getBoundingClientRect();
    const at = { x: c.width / 4, y: c.height / 2 };
    const under = window.game.controls().some((k) => !k.unseen && at.x >= k.x && at.x <= k.x + k.width && at.y >= k.y && at.y <= k.y + k.height);
    return { x: r.left + (at.x / c.width) * r.width, y: r.top + (at.y / c.height) * r.height, under };
  });
  await p.page.mouse.click(free.x, free.y);
  await wait(SETTLE_MS);
  await p.page.keyboard.up(KEY);
  await wait(SETTLE_MS);
  const after = await p.travel();
  const still = await p.look();
  return { ok: p.riding && held > 0 && !free.under && !still.paused && after < held * SHARE && p.faults.length === 0,
    text: `1. a Move key held, the mouse clicked on the field, the key lifted: the knight is not carried on: ${JSON.stringify({ riding: p.riding, heldTravel: r3(held), afterTheLift: r3(after), clickUnderAControl: free.under, screen: still.screen, selfPausesResumed: p.resumedCount(), faults: p.faults.length })}` };
});

/** Controller lost laid over the ride, as the page lays it when the controller that steered is gone. */
async function lost(p) {
  await p.page.evaluate(() => { window.game.core.setControllerLost(true); });
  return p.until((id) => window.game.screen().id === id, RIDE_MS, LOST);
}

// 2. CONTROLLER LOST PUT AWAY BY A CLICK ON RESUME, NO KEY HELD: A MOVE KEY PRESSED AFTER IT MOVES THE KNIGHT.
await taken(async (p) => {
  const stood = p.riding && await lost(p);
  const spot = stood ? await p.spotOf(LOST_RESUME) : null;
  if (spot !== null) await p.page.mouse.click(spot.x, spot.y);
  const cleared = spot !== null && await p.until((id) => window.game.screen().id !== id, RIDE_MS, LOST);
  await wait(SETTLE_MS);
  const rest = await p.travel();
  await p.page.keyboard.down(KEY);
  await wait(SETTLE_MS);
  const moved = await p.travel();
  await p.page.keyboard.up(KEY);
  return { ok: stood && cleared && held > 0 && rest < held * SHARE && moved > held * SHARE && p.faults.length === 0,
    text: `2. Controller lost put away by a click on RESUME, no key held: the knight stands, and a Move key pressed after it moves him at once: ${JSON.stringify({ promptStood: stood, cleared, heldTravelOfCase1: r3(held), atRest: r3(rest), underTheFreshKey: r3(moved), selfPausesResumed: p.resumedCount(), faults: p.faults.length })}` };
});

// 3. CONTROLLER LOST PUT AWAY BY A MOVE KEY'S OWN PRESS, THE KEY KEPT DOWN: NOWHERE; LIFTED AND PRESSED ANEW: HE MOVES.
await taken(async (p) => {
  const stood = p.riding && await lost(p);
  await p.page.keyboard.down(KEY);
  const cleared = stood && await p.until((id) => window.game.screen().id !== id, RIDE_MS, LOST);
  await wait(SETTLE_MS);
  const kept = await p.travel();
  await p.page.keyboard.up(KEY);
  await wait(SETTLE_MS);
  await p.page.keyboard.down(KEY);
  await wait(SETTLE_MS);
  const anew = await p.travel();
  await p.page.keyboard.up(KEY);
  return { ok: stood && cleared && held > 0 && kept < held * SHARE && anew > held * SHARE && p.faults.length === 0,
    text: `3. Controller lost put away by a Move key's own press, the key kept down: it moves the knight nowhere; lifted and pressed anew it moves him: ${JSON.stringify({ promptStood: stood, cleared, heldTravelOfCase1: r3(held), keyKeptDown: r3(kept), pressedAnew: r3(anew), selfPausesResumed: p.resumedCount(), faults: p.faults.length })}` };
});

await browser.close();
await site.close();
console.log(`${NAME}: ${bad === 0 ? 'ALL PASS' : bad + ' FAILED'}`);
process.exit(bad === 0 ? 0 : 1);
