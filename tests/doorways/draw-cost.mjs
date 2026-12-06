// What the drawing of a ride costs, before the packs ride (kit/addenda/028-the-largest-side-of-a-shipped-picture.md,
// rule 4: "The cost of the drawing is measured before the packs ride: the draw calls a frame and the frame's
// time at the 95th of 100 on the iPad's window in the densest stored ride, beside today's. Worse by more than a
// tenth: the numbers come to the lead and no pack lands."; the lead's naming of Dec 4, 2026, 9:30 PM MT, row
// O1252). This file holds what the check (tests/doorways/draw-cost-check.mjs) lays under the page, what it
// rides there, and the judging of what it read, which tests/doorways/draw-cost.test.ts holds on made numbers.
import { summary } from '../../tools/measure-scene.mjs';

/**
 * The rule's own numbers and its window.
 * PICK (addendum 028, rule 4, as quoted above; no file of the plan and no row of src/data holds "the 95th of
 * 100", "a tenth" or the window of this rule): they are typed here once, as named constants that name the
 * rule, and read from here by the check and its test. To undo: a row of the data, read by name.
 */
export const RULE = Object.freeze({
  where: 'kit/addenda/028-the-largest-side-of-a-shipped-picture.md, rule 4',
  window: 'ipad',
  hundred: 100,
  tenth: 0.1,
});

/** A hair, so that a tenth written as a sum of fractions is not taken for more than a tenth. A guard of the arithmetic. */
const HAIR = 1e-9;

/** The calls of WebGL that draw: each is one draw call. (A call of the extension that draws many at once is not among them; the page asks for none.) */
export const DRAW_CALLS = Object.freeze(['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'drawRangeElements']);

/**
 * Laid under the page before its own scripts: every draw call the page makes of WebGL is counted, by name,
 * in `window.__drawCost`, and made as the page asked it.
 */
export const COUNT_SCRIPT = `(() => {
  const cost = { calls: 0, byName: {} };
  window.__drawCost = cost;
  const kinds = [typeof WebGL2RenderingContext === 'undefined' ? null : WebGL2RenderingContext, typeof WebGLRenderingContext === 'undefined' ? null : WebGLRenderingContext];
  for (const kind of kinds) {
    if (!kind) continue;
    for (const name of ${JSON.stringify(DRAW_CALLS)}) {
      const own = kind.prototype[name];
      if (typeof own !== 'function') continue;
      kind.prototype[name] = function (...given) {
        cost.calls += 1;
        cost.byName[name] = (cost.byName[name] ?? 0) + 1;
        return own.apply(this, given);
      };
    }
  }
})()`;

/**
 * The densest of the stored rides: the one in which the most bodies stand at one step (the fullest field of
 * tools/views.mjs, `state.enemies.length`), the first of equals in the order given.
 * PICK (rule 4 says "on the iPad's window in the densest stored ride" and not which rides are that window's):
 * the rides recorded in the window's own shape (`own`) come first, and the densest of them is ridden; a ride
 * recorded in another window's field is drawn with that window's edges, which no player of this window sees.
 * Where no stored ride is the window's own, or with `any`, it is the densest of all. To undo: `any`.
 * @param {readonly { path: string, bodies: number, step: number, own?: boolean }[]} rides
 * @param {boolean} [any] the densest of all, whatever its window
 */
export function fullest(rides, any = false) {
  const own = any ? [] : rides.filter((ride) => ride.own === true);
  let most = null;
  for (const ride of own.length ? own : rides) if (most === null || ride.bodies > most.bodies) most = ride;
  if (most === null) throw new Error('No stored ride was played: there is no densest one.');
  return most;
}

/**
 * The first step of the hundred pictures, one a step of the rules, that hold the densest step in their
 * middle; at a ride's start or end the hundred is moved to lie within the ride.
 * @param {number} step the densest step
 * @param {number} steps the ride's steps
 * @param {number} [hundred]
 */
export function hundredFrom(step, steps, hundred = RULE.hundred) {
  if (steps < hundred) throw new Error(`The ride has ${steps} steps: no ${hundred} pictures, one a step, lie in it.`);
  return Math.max(1, Math.min(step - Math.floor(hundred / 2), steps - hundred + 1));
}

/**
 * Run in the page (the game in the driven drive, a stored ride loaded): the ride is taken with no picture to
 * the step before the first picture asked for less `warm`, then one step and one picture at a time. Each
 * picture is the game's own draw(), which returns when the card has drawn it (src/app/game.ts, `finish`).
 * Read for each picture from `first` on: the draw calls it made, the time of its step and of its drawing in
 * milliseconds, and the bodies that stood. The pictures before `first` warm the page and are not read.
 * With `seek` false the ride is not taken anywhere: the page must stand at the step before the warming
 * pictures (`startOf`), where the slowed measure took it at the machine's own pace; else a fault, and no step.
 * @param {{ first: number, count: number, warm: number, seek?: boolean }} ask
 */
export async function ridePictures({ first, count, warm, seek = true }) {
  const g = window.game;
  const s = window.showcase;
  const cost = window.__drawCost;
  const out = { pictures: [], byName: {}, fault: null };
  if (!cost) return { ...out, fault: 'the count of draw calls is not laid under the page' };
  // (the sum of `startOf`, written out: this function is sent to the page as its own text)
  const start = Math.max(0, first - 1 - warm);
  if (seek) s.toTick(start);
  else {
    const stands = s.clock();
    if (stands === null || stands.step !== start) return { ...out, fault: `the ride stands at step ${stands === null ? 'none' : stands.step}, not at step ${start}, the step before the pictures that warm the page` };
  }
  let base = null;
  for (let step = start + 1; step < first + count; step++) {
    const t0 = performance.now();
    g.advance(1);
    const t1 = performance.now();
    if (step === first) base = { ...cost.byName };
    const before = cost.calls;
    await g.draw({ interface: true, alpha: 1 });
    const t2 = performance.now();
    if (step < first) continue;
    const at = s.clock();
    if (at === null || at.step !== step) return { ...out, fault: `the ride stands at step ${at === null ? 'none' : at.step}, not at step ${step}` };
    out.pictures.push({ step, calls: cost.calls - before, stepMs: t1 - t0, drawMs: t2 - t1, bodies: g.state().enemies.length });
  }
  // By name, the calls of the pictures read: the count now less the count before the first of them was drawn.
  for (const name of Object.keys(cost.byName)) out.byName[name] = cost.byName[name] - ((base ?? {})[name] ?? 0);
  return out;
}

/** The step at which the ride stands before the pictures that warm the page: `warm` pictures before the first one read, or the ride's start. */
export function startOf(first, warm) {
  return Math.max(0, first - 1 - warm);
}

/**
 * THE SLOWED MEASURE (the lead's naming of Dec 5, 2026, 7:59 AM MT: "the machine slowed fourfold (the browsers
 * own CPU throttle, Emulation.setCPUThrottlingRate 4 ...), the STEP alone read against the ... ms a step has at
 * play: mean, 95th, worst, and how many of the 300 steps go over"; his order of 8:40 AM MT: "a flag of
 * tests/doorways/draw-cost-check.mjs, committed, no gate"). The word of the browser's own protocol that slows
 * the page's processor, and the rate at which nothing is slowed.
 */
export const SLOW_CALL = 'Emulation.setCPUThrottlingRate';
export const PLAIN = 1;

/** The rate of `--slow`: a number of one or more; without the word, the plain rate. Anything else is refused. */
export function slowRate(given) {
  if (given === undefined) return PLAIN;
  const rate = typeof given === 'number' ? given : typeof given === 'string' && given.trim() !== '' ? Number(given) : Number.NaN;
  if (!Number.isFinite(rate) || rate < PLAIN) throw new Error(`--slow is how many times the page's processor is slowed, a number of ${PLAIN} or more; given: ${String(given)}`);
  return rate;
}

/** The thousandths of a second in a second: a unit, no number of the game. */
const MS_A_SECOND = 1000;

/**
 * The steps of the rules in every run's pictures, read against the time a step has at play (a second over the
 * steps of a second, which the check reads by name from the data): how many steps were read, the mean, the
 * median, the 95th by the nearest rank and the worst of all of them, the mean of each run, and how many went
 * over that time, in all and in each run. A step of exactly that time is not over.
 * @param {readonly (readonly { stepMs: number }[])[]} runs
 * @param {number} hz the steps of a second
 */
export function stepsOf(runs, hz) {
  if (!(hz > 0)) throw new Error(`The steps of a second are ${hz}: no time of a step at play.`);
  const all = runs.flatMap((run) => run.map((p) => p.stepMs));
  if (all.length === 0) throw new Error('No step was read: there is no time of a step.');
  const budgetMs = MS_A_SECOND / hz;
  const of = summary(all);
  const over = (run) => run.filter((p) => p.stepMs > budgetMs).length;
  return {
    budgetMs, steps: all.length,
    meanMs: of.mean, medianMs: of.median, p95Ms: of.p95, worstMs: of.slowest,
    meanMsOfRuns: runs.map((run) => summary(run.map((p) => p.stepMs)).mean),
    over: all.filter((ms) => ms > budgetMs).length, overOfRuns: runs.map(over),
  };
}

/**
 * A time by the body: over the middle of the least and the most bodies that stood in the pictures (the lead's
 * order of Dec 5, 2026, 8:13 AM MT: "the frame BY THE BODY (the 95th over the bodies at that step) ..., so that
 * a fuller field and a dearer body are told apart").
 * PICK (the order says "the bodies at that step"; the hundred holds a hundred steps): the middle of the least
 * and the most of the hundred, as the lead's own sum of that mail reads it (154.5 of 153 to 156). To undo: the
 * bodies of the picture at the 95th.
 * @param {number} ms
 * @param {{ least: number, most: number }} bodies
 */
export function byTheBody(ms, bodies) {
  const middleOf = (bodies.least + bodies.most) / 2;
  if (!(middleOf > 0)) throw new Error('In the pictures no body stood: there is no time by the body.');
  return ms / middleOf;
}

/** The mean of a list of numbers (of the measures of a side). */
export function meanOf(numbers) {
  if (numbers.length === 0) throw new Error('No number: there is no mean.');
  return numbers.reduce((sum, n) => sum + n, 0) / numbers.length;
}

/**
 * What a hundred pictures cost: the draw calls a picture (mean, median, least, most), the time of a frame (its
 * step and its drawing) and of each half, in milliseconds, each with its 95th of 100 by the nearest rank
 * (tools/measure-scene.mjs, `summary`), and the bodies that stood.
 * @param {readonly { step: number, calls: number, stepMs: number, drawMs: number, bodies: number }[]} pictures
 */
export function costOf(pictures) {
  if (pictures.length === 0) throw new Error('No picture was read: there is no cost.');
  const calls = summary(pictures.map((p) => p.calls));
  const bodies = pictures.map((p) => p.bodies);
  return {
    pictures: pictures.length,
    firstStep: pictures[0].step,
    lastStep: pictures[pictures.length - 1].step,
    calls: { mean: calls.mean, median: calls.median, least: calls.fastest, most: calls.slowest },
    frameMs: summary(pictures.map((p) => p.stepMs + p.drawMs)),
    drawMs: summary(pictures.map((p) => p.drawMs)),
    stepMs: summary(pictures.map((p) => p.stepMs)),
    bodies: { least: Math.min(...bodies), most: Math.max(...bodies) },
  };
}

/** The middle of a list of numbers; of an even count, the mean of the two in the middle. */
export function middle(numbers) {
  if (numbers.length === 0) throw new Error('No number: there is no middle.');
  const sorted = [...numbers].sort((a, b) => a - b);
  const n = sorted.length;
  return n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
}

/**
 * Rule 4's judging: what is worse than today's by more than a tenth, in words; none is an empty list. Read of
 * each side: the draw calls a frame (the mean of its hundred) and the frame's time at the 95th of 100. A
 * tenth itself is not more than a tenth, and what costs less is no fault.
 * @param {{ calls: number, frameMs: number }} today
 * @param {{ calls: number, frameMs: number }} cut
 * @param {number} [tenth]
 */
export function worse(today, cut, tenth = RULE.tenth) {
  const faults = [];
  const more = (now, was) => (now - was) / was;
  const said = (share) => `${(share * RULE.hundred).toFixed(1)} in a hundred`;
  for (const [what, key, unit] of [['the draw calls a frame', 'calls', ''], ['the frame\'s time at the 95th of 100', 'frameMs', ' ms']]) {
    if (!(today[key] > 0) || !(cut[key] >= 0)) { faults.push(`${what}: not measured (${today[key]}${unit} today, ${cut[key]}${unit} beside it)`); continue; }
    const share = more(cut[key], today[key]);
    if (share > tenth + HAIR) faults.push(`${what}: ${cut[key].toFixed(2)}${unit} against ${today[key].toFixed(2)}${unit} today, worse by ${said(share)}, more than a tenth (${RULE.where})`);
  }
  return faults;
}
