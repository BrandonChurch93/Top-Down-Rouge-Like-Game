// THE JUDGE'S SECOND COUNT: how much of a painted danger mark's edge is read through what lies over it (the
// lead's order of Dec 6, 2026, 7:53 AM MT: "YOUR JUDGE CANNOT FAIL A COVERED EDGE. It counts only what is
// still of the mark's two colours ... Widen it, red first: a second count, the share of the edge's pairs read
// through (as his sheet counts it), with a floor as ONE named pick"). Pure: pictures in, numbers out.
//
// The judge of today is tools/lib/mark-floor.mjs, screenOf (R37): this count stands beside it and reads its
// luminance and its ratio; the plan's distance and ratio are handed in as that file's `lawOf` reads them
// from game-plan/GAME-PLAN-settings.md, `Paint dimensions and checks`. None of the plan's numbers is typed
// here.
//
// THE COUNT, as the effects painter's tool makes it (src/world/effects/dev/still.mjs of agent/world-effects
// fc046bb7, l.1688 to l.1723, READ; his mail of Dec 6, 2026, 8:15 AM MT), of three stills of one tick, one
// ride, one window: `off` (the mark, nothing over it), `offBare` (no mark, nothing over it) and `on` (the
// mark with the thing over it):
//   1. A dark-edge pixel is a pixel `off` and `offBare` differ in whose colour in `off` is the palette's
//      `Dark outer rim`; a pale pixel one of `Bright interior motion`. (A body or a prop that stands on the
//      mark in every still is of neither: it is in no count.)
//   2. A PAIR is a dark-edge pixel with its nearest pale pixel within the plan's distance, by its true
//      distance, the first met winning a tie (as screenOf pairs them). A dark pixel with none is no pair.
//   3. A pair is READ where the ratio of the two places' luminances on `on` is at least the plan's ratio.
//   4. THE SHARE is the read pairs over the pairs.
//   5. THE LONGEST UNREAD RUN (the effects painter's second clause, his mail of 8:15 AM MT: "no unread run of
//      the edge longer than a quarter of its length (a ring three quarters read but with one quarter gone in
//      one piece hides which way is out)"): the pairs are set round the middle of all the dark pixels of the
//      pairs in `stretches` stretches of equal angle; a stretch is unread where fewer than `stretchRead` of
//      its pairs are read; the run is the most pairs in unread stretches side by side, the turn closed on
//      itself, over all the pairs. A stretch with no pair (an edge the screen cuts) is passed over: it
//      neither ends a run nor adds to one.
// WHAT IT DOES NOT KNOW (STATED): the run is counted round ONE middle, so of a still with several marks, or
// of a mark that is no round or pointed thing seen from inside (a long lane, a ring's two edges are well
// read; a cross of two lanes less so), it says less than of one mark; the share does not suffer from it.

import { COLOUR_NEAR, luminance, ratioOf } from '../../../../tools/lib/mark-floor.mjs';

/**
 * The count's own figures. WORKING FIGURES until the lead rules on the marks' measure (the report, MARKS 54):
 *  - `floor`: the least share of the pairs read through on any one still. PICK (no line of the plan: its
 *    screen, GAME-PLAN-settings.md `Paint dimensions and checks`, asks "at least 95% paired samples" of a
 *    mark with nothing over it and says nothing of a thing over it): the effects painter's of 8:15 AM MT,
 *    "75 in 100 pairs read, on any one still. It fails the 0.8 that the lead ruled out and holds the 0.6 he
 *    ruled in".
 *  - `run`: the longest unread run as a share of the pairs, at the most. PICK: his "a quarter".
 *  - `stretches`: into how many stretches of equal angle the turn is cut: a fineness of the count, no number
 *    of the game. PICK: five degrees each.
 *  - `stretchRead`: under which share of its pairs read a stretch is unread. PICK: half.
 * To undo: this object; `how.floor` and `how.run` stand over the first two.
 */
export const READ_THROUGH = Object.freeze({ floor: 0.75, run: 0.25, stretches: 72, stretchRead: 0.5 });

/**
 * The second count of three stills.
 * @param {{ width: number, height: number, data: Uint8Array }} on the mark with the thing over it (RGBA)
 * @param {{ width: number, height: number, data: Uint8Array }} off the mark with nothing over it
 * @param {{ width: number, height: number, data: Uint8Array }} offBare neither
 * @param {{ rim: number[], bright: number[], law: { near: number, least: number }, tolerance?: number, floor?: number, run?: number }} how
 * @returns {{ passed: boolean, pairs: number, read: number, share: number, run: number, faults: string[] }}
 */
export function readThroughOf(on, off, offBare, how) {
  for (const [name, p] of [['with the thing over the mark', on], ['with no mark', offBare]]) {
    if (p.width !== off.width || p.height !== off.height) throw new Error(`the still ${name} is not of the size of the still with the mark alone (${p.width}x${p.height} and ${off.width}x${off.height})`);
  }
  const { width, height } = off;
  const tolerance = how.tolerance ?? COLOUR_NEAR;
  const floor = how.floor ?? READ_THROUGH.floor;
  const most = how.run ?? READ_THROUGH.run;
  const out = off.data;
  const base = offBare.data;
  const over = on.data;
  const is = (i, c) => Math.abs(out[i] - c[0]) <= tolerance && Math.abs(out[i + 1] - c[1]) <= tolerance && Math.abs(out[i + 2] - c[2]) <= tolerance;
  const pale = new Uint8Array(width * height);
  const dark = [];
  let pales = 0;
  for (let p = 0, i = 0; p < width * height; p++, i += 4) {
    if (out[i] === base[i] && out[i + 1] === base[i + 1] && out[i + 2] === base[i + 2]) continue;
    if (is(i, how.rim)) dark.push(p);
    if (is(i, how.bright)) { pale[p] = 1; pales++; }
  }
  const reach = Math.floor(how.law.near);
  const limit = how.law.near * how.law.near;
  const lum = (p) => luminance(over[p * 4], over[p * 4 + 1], over[p * 4 + 2]);
  // The pairs: where each dark pixel stands and whether it is read.
  const xs = [];
  const ys = [];
  const reads = [];
  let read = 0;
  if (pales) {
    for (const p of dark) {
      const x = p % width;
      const y = (p - x) / width;
      let best = -1;
      let bestD = Infinity;
      for (let dy = -reach; dy <= reach; dy++) {
        const yy = y + dy;
        if (yy < 0 || yy >= height) continue;
        for (let dx = -reach; dx <= reach; dx++) {
          const xx = x + dx;
          if (xx < 0 || xx >= width) continue;
          const d = dx * dx + dy * dy;
          if (d > limit || d >= bestD || !pale[yy * width + xx]) continue;
          bestD = d;
          best = yy * width + xx;
        }
      }
      if (best < 0) continue;
      const ok = ratioOf(lum(p), lum(best)) >= how.law.least;
      xs.push(x);
      ys.push(y);
      reads.push(ok);
      if (ok) read++;
    }
  }
  const pairs = xs.length;
  if (pairs === 0) {
    return { passed: false, pairs: 0, read: 0, share: 0, run: 0, faults: [`no pair was found: no pixel of the dark edge with a pale one within ${how.law.near} px among the pixels the mark changed (${dark.length} dark, ${pales} pale)`] };
  }
  // The stretches round the middle of the pairs.
  let mx = 0;
  let my = 0;
  for (let n = 0; n < pairs; n++) { mx += xs[n]; my += ys[n]; }
  mx /= pairs;
  my /= pairs;
  const count = READ_THROUGH.stretches;
  const all = new Uint32Array(count);
  const got = new Uint32Array(count);
  const turn = Math.PI * 2;
  for (let n = 0; n < pairs; n++) {
    const a = (Math.atan2(ys[n] - my, xs[n] - mx) + turn) % turn;
    const s = Math.min(count - 1, Math.floor((a / turn) * count));
    all[s]++;
    if (reads[n]) got[s]++;
  }
  // The stretches that hold pairs, in their order; the longest run of unread ones, the turn closed on itself.
  const held = [];
  for (let s = 0; s < count; s++) if (all[s] > 0) held.push({ pairs: all[s], unread: got[s] < all[s] * READ_THROUGH.stretchRead });
  let longest = 0;
  if (held.every((h) => h.unread)) longest = pairs;
  else {
    const first = held.findIndex((h) => !h.unread);
    let running = 0;
    for (let k = 1; k <= held.length; k++) {
      const h = held[(first + k) % held.length];
      if (h.unread) { running += h.pairs; if (running > longest) longest = running; } else running = 0;
    }
  }
  const share = read / pairs;
  const run = longest / pairs;
  const faults = [];
  const pc = (v) => `${(v * 100).toFixed(1)}%`;
  if (share < floor) faults.push(`${pc(share)} of the edge's pairs are read through (${read} of ${pairs}, at ${how.law.least}:1 between the dark edge and its pale edge), under ${pc(floor)}`);
  if (run > most) faults.push(`the longest unread run of the edge holds ${pc(run)} of its pairs, over ${pc(most)}`);
  return { passed: faults.length === 0, pairs, read, share, run, faults };
}

/** One line of the count, as a command says it. */
export function readThroughLine(name, law, r, how = {}) {
  const pc = (v) => `${(v * 100).toFixed(1)}%`;
  return `${r.passed ? 'PASS' : 'FAIL'}  ${name}: ${r.read} of ${r.pairs} pairs read through at ${law.least}:1, ${pc(r.share)} (at least ${pc(how.floor ?? READ_THROUGH.floor)}); ` +
    `the longest unread run ${pc(r.run)} of the pairs (at most ${pc(how.run ?? READ_THROUGH.run)})`;
}
