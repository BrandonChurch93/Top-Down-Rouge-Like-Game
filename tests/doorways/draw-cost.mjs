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
 * @param {{ first: number, count: number, warm: number }} ask
 */
export async function ridePictures({ first, count, warm }) {
  const g = window.game;
  const s = window.showcase;
  const cost = window.__drawCost;
  const out = { pictures: [], byName: {}, fault: null };
  if (!cost) return { ...out, fault: 'the count of draw calls is not laid under the page' };
  const start = Math.max(0, first - 1 - warm);
  s.toTick(start);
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
