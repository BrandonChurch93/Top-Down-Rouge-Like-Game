// node tests/app/chest-close-check.mjs [--window=<name>] [--rides=<n>]
// THE FIRST RUNNING PICTURE AFTER THE TREASURE SHOW CLOSES, ON THE REAL PAGE (row O2009, by the lead's ruling of
// Dec 8, 2026, 2:35 AM MT: "THE GAME PAUSES ITSELF IN THE FIRST RUNNING PICTURE AFTER THE TREASURE SHOW CLOSES";
// found by the sheets' builder's probe on one machine, "held by no test"; the lead's line of 3:07 AM MT: "a
// chests show closes inside the first ten minutes of level 1"; his order of 2:06 PM MT: "work at the other
// parts of your row (the self-pause after the Treasure show, the cure of the check)").
// The plan's rule pauses the ride on a picture longer than its stall line (game-plan/BALANCE-feel.md l.412;
// src/app/core.ts `frame`), and never under a hand, a chest or a prompt. So the first picture the rule judges
// again is the first one drawn after the show has closed. Drawn in software that picture is now and then over
// the line with almost nothing of the page's own code in it; this check says how long it was and how much of it
// was the page's own, and is red where the page made the stall itself.
// The page is the built one, running by its own clock (mode=live, a fresh save): a ride begun from the Title;
// a chest of an elite laid on the ground at the knight's feet (the state's own list, as the sheets' probe
// lays one: tests/world/sheets/dev/staged-probe.mjs, case=chest), which the rules themselves touch and open;
// the show closed by the key a player has (Enter), pressed until it is gone. No step is asked beside the
// loop's. A window other than the computer's is opened as its device opens it (tests/app/true-window.mjs).
// The proof holds when, in each ride:
//   1. the show stands, opened by the rules from the chest laid, and no Pause stands under it;
//   2. Enter closes it, and the ride goes on: the rules' tick grows after the close;
//   3. every Pause after the close is the page's own for a stalled picture (it is resumed by the watch and
//      told), and none stands at the last picture;
//   4. no Pause the page laid on itself stands on a picture of the page's own making (tests/app/stall-watch.mjs).
//      The stalls of each ride are said before the last line, `chest-close: STALLS`;
//   5. the page threw nothing.
// SAID AND NOT JUDGED (`chest-close: NOTE`, and the line before the last): the length of the first running
// picture after the close, the page's own code in it, and whether the page paused itself on it. A stall of the
// machine's own drawing there is no red: it is counted, as the checks of the hand count theirs.
// Last line: `chest-close: PASS` or `chest-close: FAIL`; exit code 0 only on PASS.
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { config } from '../../tools/lib.mjs';
import { STALL_LINE_S, STALL_WATCH, stallsHeld, stallsOf } from './stall-watch.mjs';
import { trueWindow } from './true-window.mjs';

// The check's own patience (no number of the game): each wait's far limit in ms, the rest between two presses
// of Enter in ms, the presses it will make before it gives up, the rides, the steps a ride has gone before the
// chest is laid, and the pictures watched after the close.
const PATIENCE_MS = 240000;
const PRESS_REST_MS = 700;
const PRESSES = 40;
const RIDES = 3;
const LAY_AFTER_STEPS = 30;
const AFTER = 20;
const MS_PER_S = 1000;
const WINDOW = 'wide';
/** What drops the chest laid: an elite's, the chest of a first level (src/sim/contract/types.ts, ChestSource). */
const SOURCE = 'elite';
const CHEST = 'chest';
const RIDE = 'menu.title.ride';
const RESUME = 'run.pause.resume';

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? null;
const name = arg('window') ?? WINDOW;
const rides = arg('rides') === null ? RIDES : Number(arg('rides'));
const win = config().windows[name];
if (typeof win !== 'object' || win === null) { console.error(`chest-close: no window ${name}`); process.exit(1); }

/**
 * Put in the page after the watch of the stalls and before the page's own code: one row at every picture from
 * the laying of the chest on (the picture that just ended: its length and the page's own code in it, as the
 * watch of the stalls measured them), and a Pause of the page's own outside the show resumed and counted.
 */
const WATCH_SCRIPT = `(() => {
  const W = (window.__chestClose = { rows: [], phase: 'ride', after: 0, resumedBefore: 0, resumedAfter: 0, faults: [] });
  const look = () => {
    try {
      const g = window.game;
      const state = g && g.state ? g.state() : null;
      if (state) {
        const open = state.run.overlay;
        const self = g.core.ui().selfPause ?? null;
        const now = window.__stalls ? window.__stalls.now : null;
        if (W.phase === 'laid' && open !== null && open.kind === '${CHEST}') W.phase = 'show';
        else if (W.phase === 'show' && open === null) W.phase = 'closed';
        if (W.phase !== 'ride') W.rows.push({ phase: W.phase, lengthMs: now === null ? null : now.lengthMs, ownMs: now === null ? null : now.ownMs, tick: state.clock.tick, open: open === null ? null : open.kind, paused: state.run.pause !== null, self: self === null ? null : { tick: self.tick, ms: self.seconds * ${MS_PER_S} }, screen: g.screen().id });
        if (W.phase === 'closed') W.after += 1;
        // A stalled picture pauses the ride by the plan's own rule; that Pause is the machine's or the page's,
        // which the watch of the stalls judges: here it is resumed, and counted.
        if (open === null && state.run.pause !== null && self !== null && g.pressControl('${RESUME}')) { if (W.phase === 'closed') W.resumedAfter += 1; else W.resumedBefore += 1; }
      }
    } catch (e) { W.faults.push(String(e && e.message ? e.message : e).slice(0, 200)); }
    (window.__watchRaf ?? requestAnimationFrame)(look);
  };
  (window.__watchRaf ?? requestAnimationFrame)(look);
})()`;

ensureBuilt();
const site = await serveDist();
const { browser, drawing } = await launch({});
let bad = 0;
/** The stalls of each ride, said before the last line (tests/app/stall-watch.mjs). */
const stallLines = [];
/** The first running picture after the close, of each ride: its length, the page's own code in it, whether the page paused itself on it. */
const firsts = [];
const say = (ok, text) => { if (!ok) bad += 1; console.log(`chest-close: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
const ms = (n) => (n === null || n === undefined ? 'unmeasured' : `${Math.round(n)} ms`);
console.log(`chest-close: drawing with ${drawing}; window ${name}; ${rides} rides; the plan's stall line ${STALL_LINE_S} s`);

try {
  const opened = name === WINDOW ? { viewport: { width: win.width, height: win.height }, deviceScaleFactor: 1 } : trueWindow(name).context;
  for (let ride = 1; ride <= rides; ride += 1) {
    const at = `${name}, ride ${ride}`;
    const context = await browser.newContext(opened);
    await context.addInitScript(STALL_WATCH);
    await context.addInitScript(WATCH_SCRIPT);
    const page = await context.newPage();
    const faults = [];
    page.on('pageerror', (e) => faults.push(String(e.message).slice(0, 200)));
    await page.goto(`${site.url}?mode=live&window=${name}`);
    const until = (test, value) => page.waitForFunction(test, value, { timeout: PATIENCE_MS }).then(() => true, () => false);
    const title = await until((id) => !!window.game && window.game.screen().id === 'title' && window.game.controls().some((c) => c.id === id), RIDE);
    const began = title && await page.evaluate((id) => window.game.pressControl(id), RIDE);
    const riding = began === true && await until((steps) => { const s = window.game.state(); return s !== null && s.clock.tick > steps && !window.game.world().entering && s.run.pause === null && s.run.overlay === null; }, LAY_AFTER_STEPS);
    const laid = riding ? await page.evaluate((source) => {
      const s = window.game.core.state();
      s.field.chests.push({ id: s.nextId.chest++, pos: { x: s.rider.pos.x, y: s.rider.pos.y }, source, baseGold: 0, opened: false, touched: false });
      window.__chestClose.phase = 'laid';
      return s.clock.tick;
    }, SOURCE) : null;
    const stood = laid !== null && await until(() => window.__chestClose.phase === 'show');
    let presses = 0;
    let closed = false;
    while (stood && !closed && presses < PRESSES) {
      await page.keyboard.press('Enter');
      presses += 1;
      await page.waitForTimeout(PRESS_REST_MS);
      closed = await page.evaluate(() => window.__chestClose.phase === 'closed');
    }
    if (closed) await until((n) => { const W = window.__chestClose; return W.after >= n && W.rows[W.rows.length - 1].paused === false; }, AFTER);
    const told = await page.evaluate(() => window.__chestClose);
    const rows = told.rows;
    const under = rows.filter((r) => r.phase === 'show');
    const after = rows.filter((r) => r.phase === 'closed');
    // 1. The show stands, opened by the rules, and no Pause stands under it.
    say(began === true && stood && under.length > 0 && under.every((r) => !r.paused && r.self === null),
      `${at}: RIDE pressed on the Title of a fresh save; a chest of an ${SOURCE} laid at the knight's feet at the rules' step ${laid}; the Treasure show stood, opened by the rules, and no Pause stood under it (${under.length} pictures, ${under.filter((r) => r.lengthMs > STALL_LINE_S * MS_PER_S).length} of them longer than the stall line, the longest ${ms(Math.max(0, ...under.map((r) => r.lengthMs ?? 0)))})`);
    // 2. Enter closes it and the ride goes on.
    const last = after[after.length - 1];
    say(closed && after.length > 1 && last.tick > after[0].tick && after.every((r) => r.open === null || r.open !== CHEST),
      `${at}: Enter closed the show (${presses} presses) and the ride goes on (${after.length} pictures after the close, the rules' step ${after[0]?.tick} to ${last?.tick})`);
    // 3. Every Pause after the close is the page's own for a stalled picture, resumed; none stands at the end.
    const paused = after.filter((r) => r.paused);
    say(closed && paused.every((r) => r.self !== null) && last !== undefined && !last.paused,
      `${at}: after the close ${paused.length} pictures stood paused, each by the page itself on a stalled picture; the watch resumed ${told.resumedAfter} times (${told.resumedBefore} before the chest); the last picture is not paused`);
    // The first running picture after the close is drawn in the picture the close is taken in; the watch of the
    // stalls measures a picture at the look after, so its length and the page's own code in it stand in the
    // first row after the close. The page judges it one look later: its Pause, if any, shows in the second row.
    const first = after.length > 1 ? after[0] : null;
    if (first !== null) {
      const over = first.lengthMs > STALL_LINE_S * MS_PER_S;
      const self = first.self === null ? after[1].self : null;
      firsts.push({ lengthMs: first.lengthMs, ownMs: first.ownMs, over, paused: self !== null });
      console.log(`chest-close: NOTE  ${at}: the first running picture after the close was ${ms(first.lengthMs)} long, the page's own code ${ms(first.ownMs)} of it: ${over ? 'OVER' : 'under'} the stall line of ${STALL_LINE_S} s; the page ${self !== null ? `paused itself on it (the rules' step ${self.tick}, ${ms(self.ms)})` : 'did not pause itself on it'}`);
    }
    say(faults.length === 0 && told.faults.length === 0, `${at}: the page threw nothing (${JSON.stringify([...faults, ...told.faults].slice(0, 3))})`);
    // 4. The watch of the stalls: its line, and its judgment.
    stallsHeld(say, stallLines, 'chest-close', at, await stallsOf(page));
    await context.close();
  }
} finally {
  await browser.close();
  await site.close();
}
for (const line of stallLines) console.log(line);
const lengths = firsts.map((f) => f.lengthMs).sort((a, b) => a - b);
console.log(`chest-close: FIRST PICTURE AFTER THE CLOSE  ${name}: over the plan's stall line of ${STALL_LINE_S} s in ${firsts.filter((f) => f.over).length} of ${firsts.length} rides, the page paused itself on it in ${firsts.filter((f) => f.paused).length}; its length ${ms(lengths[0])} to ${ms(lengths[lengths.length - 1])}; the page's own code in it at most ${ms(Math.max(0, ...firsts.map((f) => f.ownMs ?? 0)))}`);
console.log(`chest-close: ${bad === 0 ? 'PASS' : 'FAIL'}`);
process.exit(bad === 0 ? 0 : 1);
