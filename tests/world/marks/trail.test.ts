// THE FOX'S DUST TRAIL (the lead's rulings of Dec 5, 2026, 3:56 AM MT, point 3: "build each of yours red
// first on a dev lay that hands the word by hand, a sheet each ... the Fox's dust trail (level 3)", and 5:11
// and 5:37 AM MT: "NEXT ... the Fox's dust trail, red first, a sheet to me").
//
// The card (game-plan/boss-cards/LA1-borderland-keep.md, Head Off):
//   l.175 "Sees: a faint dust trail (neutral, not the danger colour) shows the path the Runner will take for
//          the next `fox.path_preview_s` = 1.5 s, curving along the inside of the ring wall."
//   l.176 "if the rider gets onto that path ahead of the Runner, within `fox.headoff_range_L` ... the boar shies"
//   l.177 "Can do: cut across the ring's chord to the trail's end instead of chasing from behind. Plant the
//          horse on the trail and wait."
//   l.178 "the trail is never a lie: the Runner follows it unless it shies."
// The rulings of harmless cues (game-plan/LEAD-RULINGS.md):
//   LR290 (2) "A harmless cue is drawn as a thing or the trace of a thing: rope, dust ... It has no closed
//          outline, no point at its origin, no glow and no flat fill, and it touches the body or floor
//          feature that makes it." (3) "A harmless cue stays visible; fading a cue is not a fix."
//   LR328 (2) "A harmless effect that spreads is things in motion (puffs, flecks), never a line or band
//          that travels." (7) a moving front is "any line, band or edge that travels over the floor".
// The rules (src/sim/boss/runner-la1.ts): the trail is no hazard; it is the places the Runner will stand on,
// nearest first, a Run's stride apart, one a tick of `fox.path_preview_s`; a place once on it stays, the
// Runner rides them off its near end and the trail grows at its far end alone.
//
// THE SECOND LOOK (the lead's ruling of Dec 5, 2026, 8:54 AM MT, (B), on the first sheet): "AS BUILT IT IS
// NOT TAKEN: at 100 percent the grey-white round puffs read as cotton or popcorn laid in a row ... RULED:
// (1) THE TONE: the lands dust tan as the gusts. (2) THE SHAPE: each puff low and broad and DRAWN OUT ALONG
// THE PATHS WAY (dust lying on the ground seen from above and in front: longer along the path than across
// it, uneven soft lobes, a weak heart, no stepped rim), so that the row reads as a way to ride and not as
// stones ... (3) YOUR D3 CURE: YES, the last half L at the far end thinner by its distance from the end,
// and the same at the near end if a puff pops under the Runner. (4) YOUR D1: YES to your pick, still first
// ... (5) YOUR D9: YES to your pick, no edge. (6) D5 and D7: left as they are and named. THE HAND-IN: ...
// red first for what a test can hold (the tone from the lands one figure; a puff longer along the way than
// across; no pixel farther from the path than your bound)."
// REWRITTEN IN PART BEFORE THE PAINTER WAS CHANGED, Dec 5, 2026, 9:08 AM MT (red first again; the report
// says the red's figures and every edit made after it): the tones' test, the test of things (ellipses now),
// the test of the bound off the path, the test of longer strides (it counted shades), the two tests of the
// dust lying still (a place's look is told apart from its strength now: the ends thin), and the test of the
// cast shade is gone (dust that lies on the ground casts none); new: the second look's and the thin ends'.
//
// Written BEFORE the painter (red first): `TRAIL` and `trail` did not stand when it was first run. The word
// reaches the painter as an item of the row `warning` with the look `trail` and the places in `path`: no
// builder of the scene lists one yet, so every item here is made by hand. No picture is read.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { MARK_ROWS, painterFaults, paintNumbers } from '../../../src/world/marks/index';
import { ANY } from '../../../src/world/index';
import { warning } from '../../../src/world/marks/paint';
import * as numbers from '../../../src/world/marks/numbers';
import { TRAIL } from '../../../src/world/marks/numbers';
import { trail } from '../../../src/world/marks/trail';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { inPart, item, outline, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The test's own: the length of a point in L, and where the ring's middle lies.
const POINT_L = 1 / 80;
const RING = { x: 1.7, y: -0.9 };

// The data's, by the names the rules read them by (src/sim/boss/runner.ts, runnerKit; runner-la1.ts, stride).
const HZ = settingNumber('sim_step_hz');
const STRIDE = (settingNumber('speed_run') * settingNumber('knight_ride_speed_L_s')) / HZ;
const PLACES = Math.round(settingNumber('fox.path_preview_s') * HZ);
const BODY_R = settingNumber('enemy_boss_body_radius_L');
const WALL_R = settingNumber('boss_arena_radius_runner_L') - BODY_R;
/** How near the trail's line the rider's body must come for the Head Off (runner-la1.ts, shies: `rider_body_radius_L`). */
const TOUCH = settingNumber('rider_body_radius_L');

type Place = { x: number; y: number };
/**
 * A path as the rules lay one: `n` places a stride apart, the first a stride from the Runner. It runs
 * straight toward the wall for `straight` places and then along the inside of the wall, clockwise.
 * `from`: how many strides of this same path the Runner has already ridden (the path of a later tick).
 */
function pathOf(n = PLACES, from = 0, stride = STRIDE, straight = 30): { at: Place; path: Place[] } {
  const all: Place[] = [];
  const start = { x: RING.x + WALL_R - straight * STRIDE, y: RING.y };
  const count = Math.round(((n + from) * stride) / STRIDE) + 1;
  for (let k = 0; k <= count; k++) {
    if (k <= straight) all.push({ x: start.x + k * STRIDE, y: start.y });
    else {
      // Along the wall: a stride is the chord of so much of a turn.
      const a = (k - straight) * 2 * Math.asin(STRIDE / 2 / WALL_R);
      all.push({ x: RING.x + Math.cos(a) * WALL_R, y: RING.y + Math.sin(a) * WALL_R });
    }
  }
  const step = Math.round(stride / STRIDE);
  const path: Place[] = [];
  for (let k = from + step; path.length < n; k += step) path.push(all[k]!);
  return { at: all[from]!, path };
}

const fox = (p = pathOf(), more: Partial<WorldItem> = {}): WorldItem =>
  ({ ...item('warning', { look: TRAIL.look, form: 'tell', x: p.at.x, y: p.at.y, size: BODY_R, ...more }), path: p.path }) as WorldItem;
/** What the painter lays for an item. */
function paint(it: WorldItem, now = 0): Part[] {
  const rec = recorder(POINT_L, now);
  trail(it, rec.sink);
  return rec.parts;
}
/** How far a place lies from the nearest piece of a line of places. */
function offLine(line: readonly Place[], x: number, y: number): number {
  let best = Infinity;
  for (let k = 1; k < line.length; k++) {
    const a = line[k - 1]!;
    const b = line[k]!;
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    const s = len > 0 ? Math.max(0, Math.min(1, ((x - a.x) * (b.x - a.x) + (y - a.y) * (b.y - a.y)) / (len * len))) : 0;
    best = Math.min(best, Math.hypot(x - a.x - (b.x - a.x) * s, y - a.y - (b.y - a.y) * s));
  }
  return best;
}
const covered = (parts: readonly Part[], x: number, y: number): boolean => parts.some((p) => inPart(p, x, y));
/** A part as it lies: its place, its shape, its turn and its tone, and not how strong it is (the ends of the trail thin). */
const lies = (p: Part): string => `${p.shape}:${p.x}:${p.y}:${p.sx}:${p.sy}:${p.rot}:${p.colour}`;
const key = (p: Part): string => `${lies(p)}:${p.alpha}`;

// The second look's numbers, read as things that may not be there yet (red first).
const T2 = TRAIL as unknown as { longL?: readonly [number, number]; offMostL?: number; thinL?: number; lobeAlpha?: number; heartAlpha?: number };
const LONG_MOST = T2.longL?.[1] ?? NaN;
const OFF_MOST = T2.offMostL ?? NaN;
const THIN_L = T2.thinL ?? NaN;
const LOBE_ALPHA = T2.lobeAlpha ?? NaN;
const HEART_ALPHA = T2.heartAlpha ?? NaN;
/** The land's one dust (numbers.ts, landDust): asked as a thing that may not be there yet. */
const DUST = (numbers as unknown as { landDust?: (land?: string) => { dust: number; light: number } }).landDust?.('LA1') ?? { dust: NaN, light: NaN };

it('replaces only the Fox’s dust lobes with stationary Keep grit inside the same bends', () => {
  const key = 'floor-la1/wear_e';
  const pack = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8')) as PackJson;
  const sheet = { ...pack, frames: { [key]: pack.frames[key]! } };
  const route = pathOf();
  const row = fox(route, { form: '' });
  const plain = paint(row);
  const lobes = plain.filter(p => p.colour === DUST.dust);
  const pale = plain.filter(p => p.colour === DUST.light);
  expect(lobes.length).toBeGreaterThan(0);
  hold(sheet);
  try {
    for (const now of [0, 83]) {
      const { sink, parts } = recorder(POINT_L, now);
      let n = 0;
      sink.picture = (name, x, y, sx, sy, rot, tint, alpha, ax, ay) => {
        const l = lobes[n++]!;
        expect([name, x, y, rot, tint, alpha, ax, ay]).toEqual([key, l.x, l.y, l.rot, 0xffffff, l.alpha, .5, .5]);
        expect(Math.hypot(sx/(2*l.sx), sy/(2*l.sy))).toBeCloseTo(1);
        expect(sx).toBeGreaterThan(sy);
      };
      warning(row, sink);
      expect(n).toBe(lobes.length);
      expect(parts).toEqual(pale);
      // Even the transparent spaces within a patch cannot hide the route.
      let gap = 0;
      for (const p of route.path) {
        gap = covered(parts, p.x, p.y) ? 0 : gap + STRIDE;
        expect(gap).toBeLessThanOrEqual(TRAIL.gapMostL);
      }
    }
  } finally { drop(sheet); }
});
// The test's own bounds, each the ruling's word made a figure:
/** "longer along the path than across it": a lobe is at least so many times as long as it is broad. */
const LOBE_LONG_LEAST = 1.5;
/** "DRAWN OUT ALONG THE PATHS WAY": a lobe's long way lies no farther off the path's way at its place than this, in degrees. */
const OFF_WAY_MOST_DEG = 15;
/** "uneven": among a trail's lobes so many lengths are met, and the longest is so many times the shortest. */
const LENGTHS_LEAST = 8;
const LENGTHS_APART = 1.5;
/** "soft lobes, a weak heart": no lobe is stronger than this, and the heart is weaker than a lobe. */
const SOFT_MOST = 0.5;
/** D3: a part that comes at the far end comes no stronger than this share of its full strength. */
const COME_MOST = 0.15;
/** A lobe (not a fleck): longer than the most a fleck is across. */
const isLobe = (d: Part): boolean => d.sx * 2 > TRAIL.fleckL;
/** How far along the path a place lies from its far end, by the nearest place of the path. */
function fromEnd(path: readonly Place[], x: number, y: number): number {
  let best = 0;
  for (let k = 1; k < path.length; k++) if (Math.hypot(path[k]!.x - x, path[k]!.y - y) < Math.hypot(path[best]!.x - x, path[best]!.y - y)) best = k;
  return (path.length - 1 - best) * STRIDE;
}
/** The path's way at the place nearest a point: the bearing from the place before it to the place after. */
function wayAt(path: readonly Place[], x: number, y: number): number {
  let best = 0;
  for (let k = 1; k < path.length; k++) if (Math.hypot(path[k]!.x - x, path[k]!.y - y) < Math.hypot(path[best]!.x - x, path[best]!.y - y)) best = k;
  const a = path[Math.max(0, best - 1)]!;
  const b = path[Math.min(path.length - 1, best + 1)]!;
  return Math.atan2(b.y - a.y, b.x - a.x);
}

const n = paintNumbers();

describe('the dust trail is neutral, and nothing of it is a danger mark\'s (card l.175: "neutral, not the danger colour")', () => {
  it('no colour of the danger palette, none of the neutral cue\'s closed-line pair laid as a line, and no wash', () => {
    const rec = recorder(POINT_L, 0);
    let washed = 0;
    const sink = { ...rec.sink, wash: () => { washed++; } } as WorldSink;
    trail(fox(), sink);
    expect(rec.parts.length).toBeGreaterThan(0);
    expect(washed).toBe(0);
    const danger = [n.edge, ...Object.values(n.palette)];
    for (const p of rec.parts) expect(danger, `colour ${p.colour.toString(16)}`).not.toContain(p.colour);
    // (1) THE TONE: the land's one dust and its lit heart, and no other: no tone of the trail's own, no cast shade.
    const tones = new Set(rec.parts.map((p) => p.colour));
    expect([...tones].sort()).toEqual([DUST.dust, DUST.light].sort());
  });

  it('it is things, never a line, a band or a ring (LR290 (2), LR328 (2)): small filled rounds alone, none longer than a puff, and no edge (D9)', () => {
    const parts = paint(fox());
    expect(LONG_MOST).toBeGreaterThan(0);
    for (const p of parts) {
      expect(p.shape).toBe('disc');
      expect(p.sx * 2).toBeLessThanOrEqual(LONG_MOST + 1e-9);
      expect(p.sy).toBeLessThanOrEqual(p.sx + 1e-9);
      expect(p.alpha).toBeGreaterThan(0);
      expect(p.alpha).toBeLessThanOrEqual(1);
    }
  });

  it('(2) THE SHAPE: every lobe is drawn out along the path\'s way: longer along it than across, its long way the path\'s at its place', () => {
    const p = pathOf();
    const lobes = paint(fox(p)).filter(isLobe);
    expect(lobes.length).toBeGreaterThan(0);
    for (const d of lobes) {
      expect(d.sx / d.sy, `${d.x}, ${d.y}`).toBeGreaterThanOrEqual(LOBE_LONG_LEAST);
      const off = d.rot - wayAt(p.path, d.x, d.y);
      // A long way has two ends: half a turn off is the same way.
      const turned = Math.abs(Math.atan2(Math.sin(off * 2), Math.cos(off * 2))) / 2;
      expect((turned * 180) / Math.PI, `${d.x}, ${d.y}`).toBeLessThanOrEqual(OFF_WAY_MOST_DEG + 1e-6);
    }
  });

  it('(2) uneven soft lobes, a weak heart, no stepped rim: the lobes are of unlike lengths, none strong, the heart weaker than a lobe, and no two parts of one tone lie one in another about one middle', () => {
    const parts = paint(fox());
    const lobes = parts.filter((d) => isLobe(d) && d.colour === DUST.dust);
    const hearts = parts.filter((d) => isLobe(d) && d.colour === DUST.light);
    expect(lobes.length).toBeGreaterThan(0);
    expect(hearts.length).toBeGreaterThan(0);
    const lengths = [...new Set(lobes.map((d) => Math.round(d.sx * 2000)))].sort((a, b) => a - b);
    expect(lengths.length).toBeGreaterThanOrEqual(LENGTHS_LEAST);
    expect(lengths[lengths.length - 1]! / lengths[0]!).toBeGreaterThanOrEqual(LENGTHS_APART);
    expect(LOBE_ALPHA).toBeLessThanOrEqual(SOFT_MOST);
    expect(HEART_ALPHA).toBeLessThan(LOBE_ALPHA);
    for (const d of lobes) expect(d.alpha).toBeLessThanOrEqual(LOBE_ALPHA + 1e-9);
    for (const d of hearts) expect(d.alpha).toBeLessThanOrEqual(HEART_ALPHA + 1e-9);
    // No stepped rim: the first look laid four discs one in another about each lobe's middle.
    const middles = new Set(lobes.map((d) => `${d.x}:${d.y}`));
    expect(middles.size).toBe(lobes.length);
  });

  it('it never fills and never closes: a good share of the path\'s own line lies bare between the puffs, and a good share under dust', () => {
    const p = pathOf();
    const parts = paint(fox(p));
    const under = p.path.filter((q) => covered(parts, q.x, q.y)).length / p.path.length;
    expect(under).toBeGreaterThanOrEqual(TRAIL.underLeast);
    expect(under).toBeLessThanOrEqual(TRAIL.underMost);
  });
});

describe('the dust trail shows the path (card l.175, l.177)', () => {
  it('no place of the dust lies farther from the path than the bound named, and the bound is no more than the rider\'s body reaches: a rider on the dust is on the trail', () => {
    const p = pathOf();
    const line = [p.at, ...p.path];
    expect(OFF_MOST).toBeGreaterThan(0);
    expect(OFF_MOST).toBeLessThanOrEqual(TOUCH);
    // Round every part's rim as it is laid (turned, longer than broad).
    for (const d of paint(fox(p))) for (const q of outline(d, 64)) expect(offLine(line, q.x, q.y), `${d.x}, ${d.y}`).toBeLessThanOrEqual(OFF_MOST + 1e-9);
  });

  it('from the body that makes it (LR290 (2): "it touches the body") to the trail\'s end (l.177), with no long bare stretch between', () => {
    const p = pathOf();
    const parts = paint(fox(p));
    // Dust inside the Runner's own body.
    expect(parts.some((d) => Math.hypot(d.x - p.at.x, d.y - p.at.y) < BODY_R)).toBe(true);
    // Dust at the far end: no farther from the last place than the most a gap may be.
    const end = p.path[p.path.length - 1]!;
    expect(parts.some((d) => Math.hypot(d.x - end.x, d.y - end.y) < TRAIL.gapMostL)).toBe(true);
    // No stretch of the path longer than the most a gap may be lies bare.
    let bare = 0;
    let longest = 0;
    for (const q of p.path) {
      bare = covered(parts, q.x, q.y) ? 0 : bare + 1;
      longest = Math.max(longest, bare);
    }
    expect(longest * STRIDE).toBeLessThanOrEqual(TRAIL.gapMostL);
  });

  it('a path handed in longer strides wears its puffs as far apart: the dust is the ground\'s, not the count of places', () => {
    const fine = paint(fox(pathOf(PLACES, 0, STRIDE))).filter((d) => isLobe(d) && d.colour === DUST.dust).length;
    const coarse = paint(fox(pathOf(PLACES / 2, 0, STRIDE * 2))).filter((d) => isLobe(d) && d.colour === DUST.dust).length;
    expect(fine).toBeGreaterThan(0);
    expect(coarse).toBeGreaterThan(fine / 2);
    expect(coarse).toBeLessThan(fine * 2);
  });
});

describe('the trail is never a lie (card l.178), and it lies still: no line, band or edge travels over the floor (LR328 (7))', () => {
  it('as the Runner rides it, every puff away from its two ends lies where it lay, as it lay', () => {
    for (const ridden of [1, 2, 7, 23]) {
      const before = paint(fox(pathOf(PLACES, 0)));
      const after = paint(fox(pathOf(PLACES, ridden)));
      const was = pathOf(PLACES, 0);
      const is = pathOf(PLACES, ridden);
      // Away from the ends: farther than HALF a puff's spacing (how far a puff is weighed among its neighbours), the
      // thinning's length and a puff from the Runner then and now, and from the far end then and now.
      // EDITED after the red (Dec 5, 2026, 9:11 AM MT), and said in the report: this read the WHOLE spacing; with the
      // spacing picked for the drawn-out puffs that left no part to hold at 23 strides ("expected 0 to be greater
      // than 0"). Half the spacing is what the painter needs, and it holds MORE of the dust still than before.
      const ends = [was.at, is.at, was.path[was.path.length - 1]!, is.path[is.path.length - 1]!];
      const inner = (d: Part): boolean => ends.every((e) => Math.hypot(d.x - e.x, d.y - e.y) > TRAIL.everyL / 2 + THIN_L + LONG_MOST);
      const a = new Set(before.filter(inner).map(key));
      const b = new Set(after.filter(inner).map(key));
      expect(a.size, `ridden ${ridden}`).toBeGreaterThan(0);
      expect([...a].filter((k) => !b.has(k)), `ridden ${ridden}: gone or moved`).toEqual([]);
      expect([...b].filter((k) => !a.has(k)), `ridden ${ridden}: new or moved`).toEqual([]);
    }
  });

  it('stride by stride: no dust is taken away or thinned before the Runner\'s body is at it, and none comes late: new dust comes at the far end alone', () => {
    // Added after the first stills (Dec 5, 2026): a small puff by the far end went out when a whole puff came beside it.
    let seen = 0;
    for (let ridden = 0; ridden < PLACES * 2; ridden++) {
      const next = pathOf(PLACES, ridden + 1);
      const before = paint(fox(pathOf(PLACES, ridden)));
      const after = paint(fox(next));
      const a = new Set(before.map(lies));
      const b = new Set(after.map(key));
      const end = next.path[next.path.length - 1]!;
      // Gone, or no longer as strong: away from the far end (where the dust is still coming) every part keeps its strength until the body is at it.
      const gone = before.filter((d) => !b.has(key(d)) && Math.hypot(d.x - next.at.x, d.y - next.at.y) > BODY_R + LONG_MOST && Math.hypot(d.x - end.x, d.y - end.y) > TRAIL.everyL + THIN_L + LONG_MOST);
      // The flecks under the Runner's own body are its own (LR290 (2), "it touches the body ... that makes it"): they come as it comes.
      const kicked = (d: Part): boolean => d.sx * 2 <= TRAIL.fleckL && Math.hypot(d.x - next.at.x, d.y - next.at.y) <= BODY_R + TRAIL.fleckAsideL;
      const late = after.filter((d) => !a.has(lies(d)) && !kicked(d) && Math.hypot(d.x - end.x, d.y - end.y) > TRAIL.everyL + LONG_MOST);
      expect(gone.map(key), `ridden ${ridden}: taken away ahead of the Runner`).toEqual([]);
      expect(late.map(key), `ridden ${ridden}: come late, away from the far end`).toEqual([]);
      seen += after.filter((d) => !a.has(lies(d))).length;
    }
    // New dust did come, at the far end.
    expect(seen).toBeGreaterThan(0);
  });

  it('it reads no clock and no chance: the same places wear the same dust at any tick, every time', () => {
    const one = paint(fox(), 0).map(key);
    expect(paint(fox(), 0).map(key)).toEqual(one);
    expect(paint(fox(), 977).map(key)).toEqual(one);
  });
});

describe('(3) the ends thin (the cure of D3: "the last half L at the far end thinner by its distance from the end, and the same at the near end if a puff pops under the Runner")', () => {
  it('at the far end no dust comes whole: a part that was not there a stride before is faint, and from stride to stride no part grows by more than a stride\'s share of the thinning', () => {
    expect(THIN_L).toBeGreaterThan(0);
    let came = 0;
    for (let ridden = 0; ridden < PLACES; ridden++) {
      const before = paint(fox(pathOf(PLACES, ridden)));
      const next = pathOf(PLACES, ridden + 1);
      const after = paint(fox(next));
      const was = new Map(before.map((d) => [lies(d), d.alpha]));
      const full = (d: Part): number => (!isLobe(d) ? TRAIL.fleckAlpha : d.colour === DUST.dust ? LOBE_ALPHA : HEART_ALPHA);
      for (const d of after) {
        // The flecks at the Runner's feet are its own and come as it comes.
        if (!isLobe(d) && Math.hypot(d.x - next.at.x, d.y - next.at.y) <= BODY_R + TRAIL.fleckAsideL) continue;
        const then = was.get(lies(d));
        if (then === undefined) {
          came++;
          expect(d.alpha / full(d), `ridden ${ridden}: come at ${d.x}, ${d.y}`).toBeLessThanOrEqual(COME_MOST);
        } else if (Math.hypot(d.x - next.at.x, d.y - next.at.y) > BODY_R + LONG_MOST) {
          expect((d.alpha - then) / full(d), `ridden ${ridden}: grown at ${d.x}, ${d.y}`).toBeLessThanOrEqual((STRIDE / THIN_L) * 1.001 + 1e-9);
          expect(d.alpha, `ridden ${ridden}: thinned at ${d.x}, ${d.y}`).toBeGreaterThanOrEqual(then - 1e-9);
        }
      }
    }
    expect(came).toBeGreaterThan(0);
  });

  it('a part is at its full strength farther than the thinning\'s length (and a puff) from the far end and outside the Runner\'s body, and thinner the nearer the far end it lies', () => {
    const p = pathOf();
    const parts = paint(fox(p)).filter(isLobe);
    const end = p.path[p.path.length - 1]!;
    const full = (d: Part): number => (d.colour === DUST.dust ? LOBE_ALPHA : HEART_ALPHA);
    let thinned = 0;
    for (const d of parts) {
      const share = d.alpha / full(d);
      const far = fromEnd(p.path, d.x, d.y);
      if (Math.hypot(d.x - end.x, d.y - end.y) > TRAIL.everyL + THIN_L + LONG_MOST && Math.hypot(d.x - p.at.x, d.y - p.at.y) > BODY_R + LONG_MOST) expect(share, `${d.x}, ${d.y}`).toBeCloseTo(1, 9);
      // Never stronger than its distance from the end allows (a lobe lies up to half a puff from its puff's place).
      expect(share, `${d.x}, ${d.y}`).toBeLessThanOrEqual(Math.min(1, (far + LONG_MOST / 2) / THIN_L) + 1e-9);
      if (share < 1 - 1e-9 && far < TRAIL.everyL + THIN_L) thinned++;
    }
    expect(thinned).toBeGreaterThan(0);
  });

  it('at the near end no dust outside the Runner\'s body is thinned or gone: what thins lies under the body that rides it off', () => {
    for (const ridden of [0, 3, 11, 40]) {
      const p = pathOf(PLACES, ridden);
      const full = (d: Part): number => (d.colour === DUST.dust ? LOBE_ALPHA : HEART_ALPHA);
      const end = p.path[p.path.length - 1]!;
      for (const d of paint(fox(p)).filter(isLobe)) {
        if (Math.hypot(d.x - end.x, d.y - end.y) <= TRAIL.everyL + THIN_L + LONG_MOST) continue;
        if (d.alpha / full(d) < 1 - 1e-9) expect(Math.hypot(d.x - p.at.x, d.y - p.at.y), `ridden ${ridden}`).toBeLessThanOrEqual(BODY_R + LONG_MOST / 2);
      }
    }
  });
});

describe('the dust trail costs little and stops no picture', () => {
  it('the plan\'s whole trail is no more parts than the most named', () => {
    expect(paint(fox()).length).toBeLessThanOrEqual(TRAIL.partsMost);
  });

  it('no path, an empty one, one place, places that are no numbers, a path that stands still: nothing is thrown', () => {
    const p = pathOf();
    const odd: unknown[] = [undefined, null, [], [p.path[0]], 'path', 7, [{ x: NaN, y: 1 }, { x: 2, y: Infinity }, null, 'a', { x: 1 }], Array.from({ length: 40 }, () => ({ x: 1, y: 1 }))];
    for (const path of odd) {
      const rec = recorder(POINT_L, 0);
      expect(() => trail({ ...fox(p), path } as unknown as WorldItem, rec.sink), JSON.stringify(path)?.slice(0, 40)).not.toThrow();
      for (const d of rec.parts) for (const v of [d.x, d.y, d.sx, d.sy, d.alpha]) expect(Number.isFinite(v)).toBe(true);
    }
    const none = recorder(POINT_L, 0);
    trail({ ...fox(p), path: undefined } as unknown as WorldItem, none.sink);
    expect(none.parts).toEqual([]);
  });

  it('the row warning lays it for the look, lays nothing of it above the bodies, and its guarded painter keeps no fault', () => {
    const direct = paint(fox()).map(key);
    const rec = recorder(POINT_L, 0);
    warning(fox(), rec.sink);
    expect(rec.parts.map(key)).toEqual(direct);
    const line = recorder(POINT_L, 0);
    warning({ ...fox(), line: true } as unknown as WorldItem, line.sink);
    expect(line.parts).toEqual([]);
    const [, , guarded] = MARK_ROWS.find(([kind, look]) => kind === 'warning' && look === ANY)!;
    const caught = painterFaults().length;
    const safe = recorder(POINT_L, 0);
    guarded({ ...fox(), path: [{ x: NaN, y: NaN }, 3] } as unknown as WorldItem, safe.sink);
    guarded(fox(), safe.sink);
    expect(painterFaults().slice(caught)).toEqual([]);
    expect(safe.parts.map(key)).toEqual(direct);
  });
});
