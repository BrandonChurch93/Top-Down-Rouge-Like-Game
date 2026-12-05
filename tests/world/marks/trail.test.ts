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
// Written BEFORE the painter (red first): `TRAIL` and `trail` did not stand when it was first run. The word
// reaches the painter as an item of the row `warning` with the look `trail` and the places in `path`: no
// builder of the scene lists one yet, so every item here is made by hand. No picture is read.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { MARK_ROWS, painterFaults, paintNumbers } from '../../../src/world/marks/index';
import { ANY } from '../../../src/world/index';
import { warning } from '../../../src/world/marks/paint';
import { NEUTRAL, TRAIL } from '../../../src/world/marks/numbers';
import { trail } from '../../../src/world/marks/trail';
import { inPart, item, recorder, type Part } from './raster';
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
const key = (p: Part): string => `${p.shape}:${p.x}:${p.y}:${p.sx}:${p.sy}:${p.colour}:${p.alpha}`;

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
    // Its own three tones, and no other.
    const tones = new Set(rec.parts.map((p) => p.colour));
    expect([...tones].sort()).toEqual([TRAIL.dust, TRAIL.light, TRAIL.shade].sort());
    expect(TRAIL.shade).not.toBe(NEUTRAL.outer);
  });

  it('it is things, never a line, a band or a ring (LR290 (2), LR328 (2)): small discs alone, none broader than a puff', () => {
    const parts = paint(fox());
    for (const p of parts) {
      expect(p.shape).toBe('disc');
      expect(p.sx).toBe(p.sy);
      expect(p.sx * 2).toBeLessThanOrEqual(TRAIL.puffL + 1e-9);
      expect(p.alpha).toBeGreaterThan(0);
      expect(p.alpha).toBeLessThanOrEqual(1);
    }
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
  it('every disc lies on the path: no farther off its line than the rider\'s body reaches, so a rider on the dust is on the trail', () => {
    const p = pathOf();
    const line = [p.at, ...p.path];
    expect(TRAIL.asideL + TRAIL.puffL / 2).toBeLessThanOrEqual(TOUCH);
    for (const d of paint(fox(p))) expect(offLine(line, d.x, d.y) + d.sx, `${d.x}, ${d.y}`).toBeLessThanOrEqual(TRAIL.asideL + TRAIL.puffL / 2 + 1e-9);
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
    const fine = paint(fox(pathOf(PLACES, 0, STRIDE))).filter((d) => d.colour === TRAIL.shade).length;
    const coarse = paint(fox(pathOf(PLACES / 2, 0, STRIDE * 2))).filter((d) => d.colour === TRAIL.shade).length;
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
      // Away from the ends: farther than a puff's spacing from the Runner then and now, and from the far end then and now.
      const ends = [was.at, is.at, was.path[was.path.length - 1]!, is.path[is.path.length - 1]!];
      const inner = (d: Part): boolean => ends.every((e) => Math.hypot(d.x - e.x, d.y - e.y) > TRAIL.everyL + TRAIL.puffL);
      const a = new Set(before.filter(inner).map(key));
      const b = new Set(after.filter(inner).map(key));
      expect(a.size, `ridden ${ridden}`).toBeGreaterThan(0);
      expect([...a].filter((k) => !b.has(k)), `ridden ${ridden}: gone or moved`).toEqual([]);
      expect([...b].filter((k) => !a.has(k)), `ridden ${ridden}: new or moved`).toEqual([]);
    }
  });

  it('stride by stride: no dust is taken away before the Runner\'s body is at it, and none comes late: new dust comes at the far end alone', () => {
    // Added after the first stills (Dec 5, 2026): a small puff by the far end went out when a whole puff came beside it.
    let seen = 0;
    for (let ridden = 0; ridden < PLACES * 2; ridden++) {
      const next = pathOf(PLACES, ridden + 1);
      const before = paint(fox(pathOf(PLACES, ridden)));
      const after = paint(fox(next));
      const a = new Set(before.map(key));
      const b = new Set(after.map(key));
      const end = next.path[next.path.length - 1]!;
      const gone = before.filter((d) => !b.has(key(d)) && Math.hypot(d.x - next.at.x, d.y - next.at.y) > BODY_R + TRAIL.puffL);
      // The flecks under the Runner's own body are its own (LR290 (2), "it touches the body ... that makes it"): they come as it comes.
      const kicked = (d: Part): boolean => d.sx * 2 <= TRAIL.fleckL && Math.hypot(d.x - next.at.x, d.y - next.at.y) <= BODY_R + TRAIL.fleckAsideL + TRAIL.shadeDropL;
      const late = after.filter((d) => !a.has(key(d)) && !kicked(d) && Math.hypot(d.x - end.x, d.y - end.y) > TRAIL.everyL + TRAIL.puffL);
      expect(gone.map(key), `ridden ${ridden}: taken away ahead of the Runner`).toEqual([]);
      expect(late.map(key), `ridden ${ridden}: come late, away from the far end`).toEqual([]);
      seen += after.filter((d) => !a.has(key(d))).length;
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

describe('the dust is seen on pale ground and on dark (LR290 (3): "A harmless cue stays visible")', () => {
  it('every puff of dust lies on a darker shade that shows beneath it, and wears a paler light', () => {
    const parts = paint(fox());
    const dust = parts.filter((d) => d.colour === TRAIL.dust && d.sx * 2 > TRAIL.fleckL);
    const shade = parts.filter((d) => d.colour === TRAIL.shade);
    const light = parts.filter((d) => d.colour === TRAIL.light && d.sx * 2 > TRAIL.fleckL);
    expect(dust.length).toBeGreaterThan(0);
    expect(light.length).toBeGreaterThan(0);
    // Down the screen from the lowest dust of a puff the shade alone lies.
    for (const d of dust) {
      const below = { x: d.x, y: d.y + d.sx + TRAIL.shadeDropL / 2 };
      if (dust.some((o) => inPart(o, below.x, below.y))) continue;
      expect(shade.some((s) => inPart(s, below.x, below.y)), `under ${d.x}, ${d.y}`).toBe(true);
    }
    // The shade is laid before the dust, the dust before its light.
    const first = (c: number): number => parts.findIndex((d) => d.colour === c);
    const last = (c: number): number => parts.length - 1 - [...parts].reverse().findIndex((d) => d.colour === c && d.sx * 2 > TRAIL.fleckL);
    expect(last(TRAIL.shade)).toBeLessThan(first(TRAIL.dust));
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
