// THE STALLS OF A CHECK THAT RIDES BY THE CLOCK, SAID BESIDE ITS RESULT (the lead's order of Dec 8, 2026,
// 8:57 AM MT, row O2009 (3a): "the checks that ride by the clock under software drawing say the count of stalls
// beside their result; say for each check in one line what it still catches, and show by an edit put back that
// a hitch of the pages own making still turns it red").
// WHY: drawn in software, one ordinary picture of a ride takes a quarter to a third of a second here, and now
// and then one takes twice that, with nothing of the page's in it (work/reports/screens_app_builder.md, the
// report of Dec 8, 9:24 AM MT). The plan's rule pauses the ride on a picture longer than its stall line
// (game-plan/BALANCE-feel.md l.412; src/app/core.ts `frame`); the checks resume that Pause and go on. So a
// reader of a check's result must see how many stalls stood in it, and the check must still tell the machine's
// stall from one the page made itself.
// WHAT IS WATCHED, from inside the page, put in before the page's own code and before the check's own watch:
//   - every picture the browser asks for while a ride stands: its length (from the picture before, by the time
//     the browser hands the page) and the time the PAGE'S OWN CODE ran in it. The page's own code is every
//     callback the page gives `requestAnimationFrame` (its loop and its canvas library's); the check's own
//     watch asks its pictures by `window.__watchRaf` and is not counted (its haste and its holds are its own);
//   - the pictures longer than the plan's stall line (the line read from src/data/views.json by its name);
//   - every Pause the page laid on itself for a stalled picture (`core.ui().selfPause`), with the length the
//     page's loop was handed and the time the page's own code ran in that picture.
// THE ORDER IN ONE PICTURE, which the pairing rests on: this watch asked first, so it looks first; then the
// check's watch; then the page. The page judges the picture before at its own callback, so its Pause is seen at
// the look after, and the picture judged is the one the look before measured (`before`).
// WHAT IS JUDGED (`stallsHeld`): no Pause of the page's own stands on a picture in which the page's own code
// ran for more than half of the picture's length, or for longer than the plan's stall line by itself. More
// than half its own: the page made that stall. Longer than the line by itself: the page would have stalled
// on any machine, however long the machine then took to draw. A stall under a hand, a chest or a prompt
// raises no Pause (src/app/core.ts, NOT UNDER A HAND) and is counted, not judged: the long picture of a
// sending under a screen at rest is the page's own and ruled.
// NOT CAUGHT: work of the page outside the browser's pictures (a timer, a promise, a pointer's listener); a
// hitch of the page's own under a hand, a chest, a prompt or with the player's switch off (no Pause is laid);
// a hitch shorter than both measures (under the line and under half of the machine's picture it fell in).
// The half is the check's own measure; no number of the game is typed here.
import { at, readJson } from '../../tools/lib.mjs';

const MS_PER_S = 1000;
/** The plan's stall line in seconds (game-plan/BALANCE-feel.md l.412), by its name in the data. */
export const STALL_LINE_S = readJson(at('src/data/views.json')).frameStallPause.value_s;
if (typeof STALL_LINE_S !== 'number' || !(STALL_LINE_S > 0)) throw new Error('stall-watch: src/data/views.json holds no frameStallPause.value_s.');
/** The part of a stalled picture's length over which the page's own code makes the stall the page's own: the check's measure. */
export const OWN_PART = 1 / 2;

/** Put in the page before its own code and before the check's own watch (context.addInitScript, first). */
export const STALL_WATCH = `(() => {
  const raf = window.requestAnimationFrame.bind(window);
  const S = (window.__stalls = { pictures: 0, long: 0, longestMs: 0, ownMostMs: 0, paused: [], faults: [] });
  let own = 0;
  window.__watchRaf = raf;
  window.requestAnimationFrame = (cb) => raf((t) => { const a = performance.now(); try { cb(t); } finally { own += performance.now() - a; } });
  let last = null;
  let before = null;
  let pause = null;
  const look = (t) => {
    const row = { lengthMs: last === null ? 0 : t - last, ownMs: own };
    own = 0;
    last = t;
    // The picture that just ended, for a check whose own watch looks after this one in the same picture.
    S.now = row;
    try {
      const g = window.game;
      const state = g && g.state ? g.state() : null;
      if (state) {
        S.pictures += 1;
        if (row.lengthMs > ${STALL_LINE_S * MS_PER_S}) S.long += 1;
        if (row.lengthMs > S.longestMs) S.longestMs = row.lengthMs;
        if (row.ownMs > S.ownMostMs) S.ownMostMs = row.ownMs;
        const self = g.core.ui().selfPause ?? null;
        if (self !== null && self !== pause) S.paused.push({ tick: self.tick, toldMs: self.seconds * ${MS_PER_S}, lengthMs: before === null ? null : before.lengthMs, ownMs: before === null ? null : before.ownMs });
        pause = self;
      } else { pause = null; }
    } catch (e) { S.faults.push(String(e && e.message ? e.message : e).slice(0, 160)); }
    before = row;
    raf(look);
  };
  raf(look);
  // A page loaded again begins its count anew: where a check keeps the counts of the documents that went
  // (\`window.__stallsKeep\`, tests/app/page-check.mjs), each is handed over as it goes, under its own stamp.
  window.addEventListener('pagehide', () => { try { if (typeof window.__stallsKeep === 'function') window.__stallsKeep(JSON.stringify({ doc: performance.timeOrigin, told: S })); } catch (e) { /* no keeper */ } });
})()`;

const ms = (n) => (n === null || n === undefined ? 'unmeasured' : `${Math.round(n)} ms`);
/** The Pauses of the page's own in which the page's own code ran for more than `OWN_PART` of the picture, or for longer than the stall line by itself. */
export const ownMaking = (told) => told.paused.filter((p) => p.ownMs !== null && (p.ownMs > OWN_PART * Math.max(p.toldMs, p.lengthMs ?? 0) || p.ownMs > STALL_LINE_S * MS_PER_S));
/** The counts of a page's documents as one: the pictures and the Pauses added, the longest of each kept. */
export const stallsSum = (list) => list.reduce((sum, told) => ({
  pictures: sum.pictures + told.pictures, long: sum.long + told.long, longestMs: Math.max(sum.longestMs, told.longestMs), ownMostMs: Math.max(sum.ownMostMs, told.ownMostMs),
  paused: [...sum.paused, ...told.paused], faults: [...sum.faults, ...told.faults],
}), { pictures: 0, long: 0, longestMs: 0, ownMostMs: 0, paused: [], faults: [] });
/** What `window.__stalls` holds, read at the end of a window's ride. */
export const stallsOf = (page) => page.evaluate(() => window.__stalls ?? null);

/**
 * The line a check says beside its result, and its judgment. `say` is the check's own (ok, text); `lines` takes
 * the line said before the check's last one. Answers nothing.
 */
export function stallsHeld(say, lines, check, name, told) {
  if (told === null) { say(false, `${name}: the watch of the stalls was not in the page`); return; }
  const made = ownMaking(told);
  lines.push(`${check}: STALLS  ${name}: ${told.long} of ${told.pictures} pictures of a ride were longer than the plan's stall line of ${STALL_LINE_S} s (the longest ${ms(told.longestMs)}); the page paused itself on ${told.paused.length} (${told.paused.map((p) => `tick ${p.tick}: ${ms(p.toldMs)}, its own code ${ms(p.ownMs)}`).join('; ') || 'none'}); the most the page's own code ran in one picture, ${ms(told.ownMostMs)}`);
  say(made.length === 0 && told.faults.length === 0,
    `${name}: no Pause the page laid on itself stands on a picture of the page's own making (its own code over ${OWN_PART} of the picture's length or over the stall line of ${STALL_LINE_S} s: ${made.length} of ${told.paused.length}${made.length > 0 ? `: ${made.map((p) => `tick ${p.tick}, ${ms(p.ownMs)} of ${ms(p.toldMs)}`).join('; ')}` : ''}${told.faults.length > 0 ? `; the watch threw ${JSON.stringify(told.faults.slice(0, 2))}` : ''})`);
}
