// THE OFFER GROWN OUT TO THE BLOW'S OWN REACH, A FILM'S THIRD PANE ON THE DEV PAGE, NOTHING OF IT IN THE GAME (the
// lead's ruling of Dec 8, 2026, 1:16 PM MT: "ONE PANE MORE IN IT, by paint alone on the dev page: the offer with its
// feathers grown out to the blows own reach to either side of his way, rooted at the wing, strongest at the root,
// palest at the tips, in the shape of a spread wing and not of a leaf"). What the film's script measures on the
// drawn stills (assets-src/fx-flare/wing_three_film.py) is held here on the offer's own calls
// (src/world/effects/dev/wings.ts, wingRooted with `atReach`, WING_AT_REACH): its arm runs from the root to the
// middle of the box's far short side and ends on it when the wing is spread; nothing of it lies past that reach
// and each feather is cut by its own turn to the box's half width; the feathers hang from the arm toward his rear; the
// nearer the root the stronger; paint alone where the added light is not laid. The frames' numbers are this file's.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { WING_AT_REACH, WING_ROOTED, wingRooted } from '../../../src/world/effects/dev/wings';
import { PULSE_PART } from '../../../src/world/effects/mutations';
import type { FrameBook, SettingsOf } from '../../../src/world/effects/steel';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

const STREAK = { wL: 2, hL: 0.5, ax: 1, ay: 0.5 };
const WING = { wL: 0.6, hL: 0.5, ax: 0.9, ay: 1.4 };
const HORSE = { wL: 1.1, hL: 0.9, ax: 0.5, ay: 1 };
const PLUME = { wL: 1.4, hL: 2.3, ax: 0.5, ay: 0.5 };
const FRAMES: Record<string, typeof STREAK> = { [`${PULSE_PART}/streak`]: STREAK, [WING_ROOTED.wingFrame]: WING, [WING_ROOTED.horseFrame]: HORSE, [WING_ROOTED.plume]: PLUME };
const book: FrameBook = (name) => FRAMES[name] ?? null;
const settings = (() => ({ brightness: 1 })) as unknown as SettingsOf;

type Call = { frame: string; x: number; y: number; w: number; h: number; angle: number; alpha: number; ax: number; ay: number; added: boolean };
/** His place in this file, and a box of the sweep as the scene lists it: its middle, the middle of its far short side, its half width. */
const HIS = { x: 5, y: 7 };
const HALF = 0.8, HALF_WIDE = 0.4;
/** This file's own slack for a feather's point beside the arm's line, as a share of the box's half width (see the test that reads it). */
const TRAIL_OVER = 0.1;
function box(up: number): WorldItem {
  return { kind: 'shape', id: 1, look: 'mutation_holy', form: 'base', shape: 'box', x: HIS.x, y: HIS.y + up * HALF, x2: HIS.x, y2: HIS.y + up * 2 * HALF, size: HALF_WIDE, size2: 0, angle: 0, arc: 0, facing: 1, t: 0, value: 0, flags: 0, state: 'live', stateSince: 0, until: 0 } as unknown as WorldItem;
}
function lay(item: WorldItem, facing: number, t: number, openShare: number, flashing?: string, atReach = true): { said: ReturnType<ReturnType<typeof wingRooted>>; calls: Call[] } {
  const calls: Call[] = [];
  const sink = {
    now: 0,
    ...(flashing === undefined ? {} : { flashing }),
    add: () => undefined,
    picture: (frame: string, x: number, y: number, w: number, h: number, angle: number, _tint: unknown, alpha: number, ax: number, ay: number, added: boolean) => { calls.push({ frame, x, y, w, h, angle, alpha, ax, ay, added: added === true }); },
  } as unknown as WorldSink;
  const said = wingRooted(book, settings)(item, sink, facing, t, openShare, 0.7, atReach);
  return { said, calls };
}
const OPEN = 1 / 3;
const streaks = (calls: Call[]): Call[] => calls.filter((c) => c.frame === `${PULSE_PART}/streak`);
const plumes = (calls: Call[]): Call[] => calls.filter((c) => c.frame === WING_ROOTED.plume);
const root = (facing: number): { x: number; y: number } => ({ x: HIS.x + facing * (0.5 - WING.ax) * WING.wL, y: HIS.y + (0.5 - WING.ay) * WING.hL });
/** A feather's point: from where it is laid along its way (the piece is turned half round, its point at its left end). */
const point = (c: Call): { x: number; y: number } => ({ x: c.x + c.w * Math.cos(c.angle - Math.PI), y: c.y + c.w * Math.sin(c.angle - Math.PI) });
const plumeLong = (c: Call): number => Math.hypot((WING_ROOTED.plumeTo[0] - WING_ROOTED.plumeFrom[0]) * c.w, (WING_ROOTED.plumeTo[1] - WING_ROOTED.plumeFrom[1]) * c.h);

describe('the offer grown out to the blow\'s own reach, the dev page\'s third pane (nothing of the game)', () => {
  it('is asked for by name: without the word the offer is the one no longer than the horse', () => {
    const plain = lay(box(1), 1, OPEN, OPEN, 'off', false), grown = lay(box(1), 1, OPEN, OPEN, 'off', true);
    expect(plain.said?.reach).toBeCloseTo(HORSE.wL * WING_ROOTED.reach, 12);
    expect(grown.said?.reach).toBeGreaterThan(plain.said?.reach ?? Infinity);
    expect(grown.said?.rootX).toBe(plain.said?.rootX);
    expect(grown.said?.rootY).toBe(plain.said?.rootY);
    expect(grown.calls).not.toEqual(plain.calls);
  });

  it('reaches the blow\'s own end: the arm runs from the root to the middle of the box\'s far short side and ends on it when the wing is spread', () => {
    for (const facing of [1, -1]) for (const up of [1, -1]) for (const t of [OPEN, 0.5, 0.9]) {
      const item = box(up), r = root(facing);
      const { said, calls } = lay(item, facing, t, OPEN, 'off');
      const reach = Math.hypot(item.x2 - r.x, item.y2 - r.y);
      expect(said?.reach).toBeCloseTo(reach, 12);
      // the arm: the two first pieces (the broad faint one, then the piece itself), laid at the root
      const arm = streaks(calls).slice(0, 2);
      for (const c of arm) {
        expect(c.x).toBeCloseTo(r.x, 12); expect(c.y).toBeCloseTo(r.y, 12);
        expect(point(c).x).toBeCloseTo(item.x2, 9); expect(point(c).y).toBeCloseTo(item.y2, 9);
      }
    }
  });

  it('says no more than the hit: no point of it lies past the reach from the root, and each feather is cut by its own turn to the box\'s half width', () => {
    for (const facing of [1, -1]) for (const up of [1, -1]) for (const t of [0, 0.1, 0.2, OPEN, 0.6, 0.95]) {
      const item = box(up), r = root(facing);
      const { said, calls } = lay(item, facing, t, OPEN, 'off');
      const reach = said?.reach ?? 0, ax = (item.x2 - r.x) / reach, ay = (item.y2 - r.y) / reach;
      for (const c of streaks(calls)) {
        const p = point(c);
        expect(Math.hypot(p.x - r.x, p.y - r.y)).toBeLessThanOrEqual(reach + 1e-9);
        // where the piece is laid lies on the arm
        expect(Math.abs((c.x - r.x) * ay - (c.y - r.y) * ax)).toBeLessThan(1e-9);
        // its point: the turn is counted toward his rear on the ground, not square to the arm, so on this file's slanting arm a point may lie a
        // little further from the arm's own line than the box's half width; never by more than TRAIL_OVER of it (MEASURED here: 0.422 against 0.4)
        expect(Math.abs((p.x - r.x) * ay - (p.y - r.y) * ax)).toBeLessThanOrEqual(HALF_WIDE * (1 + TRAIL_OVER));
      }
      // the cut itself, on the feathers (the pieces after the arm's two): the length by the sine of the turn is no more than the box's half width
      const open = Math.min(1, t / OPEN), ease = 1 - (1 - open) * (1 - open), spread = WING_ROOTED.foldTurn + (1 - WING_ROOTED.foldTurn) * ease;
      streaks(calls).slice(2).forEach((c, i) => {
        const turn = (WING_AT_REACH.turn[Math.floor(i / 2)] ?? 0) * spread * Math.PI / 180;
        expect(c.w * Math.sin(turn)).toBeLessThanOrEqual(HALF_WIDE + 1e-9);
      });
      for (const c of plumes(calls)) expect(plumeLong(c)).toBeLessThanOrEqual(reach + 1e-9);
    }
  });

  it('is a spread wing: the feathers hang along the arm, each turned from it toward his rear, the outermost in the arm\'s own line', () => {
    expect(WING_AT_REACH.hang.length).toBe(WING_AT_REACH.turn.length);
    expect(WING_AT_REACH.hang.length).toBe(WING_AT_REACH.long.length);
    expect(WING_AT_REACH.turn[0]).toBe(0);
    for (const facing of [1, -1]) for (const up of [1, -1]) {
      const item = box(up), r = root(facing);
      const { said, calls } = lay(item, facing, OPEN, OPEN, 'off');
      const reach = said?.reach ?? 0, ax = (item.x2 - r.x) / reach;
      const feathers = streaks(calls).slice(2).filter((_, i) => i % 2 === 1);
      expect(feathers.length).toBe(WING_AT_REACH.hang.length);
      feathers.forEach((c, i) => {
        expect(Math.hypot(c.x - r.x, c.y - r.y)).toBeCloseTo((WING_AT_REACH.hang[i] ?? 0) * reach, 9);
        const p = point(c), dx = (p.x - c.x) / c.w, dy = (p.y - c.y) / c.w;
        // toward his rear: against the way he faces, no less than the arm itself points there
        expect(dx * -facing).toBeGreaterThanOrEqual(ax * -facing - 1e-9);
        // and outward, to the box's side of his way: no feather crosses back over his line
        expect(dy * up).toBeGreaterThan(0);
      });
      // more than one place on the arm: not a fan from one point
      expect(new Set(feathers.map((c) => `${c.x.toFixed(6)},${c.y.toFixed(6)}`)).size).toBe(feathers.length);
    }
  });

  it('is strongest at the root and palest at the tips: the further out a feather hangs the fainter it is laid, and each piece comes to its own point', () => {
    expect(WING_AT_REACH.tipShare).toBeLessThan(1);
    const r = root(1);
    const feathers = streaks(lay(box(1), 1, OPEN, OPEN, 'off').calls).slice(2).filter((_, i) => i % 2 === 1);
    const byPlace = [...feathers].sort((a, b) => Math.hypot(a.x - r.x, a.y - r.y) - Math.hypot(b.x - r.x, b.y - r.y));
    for (let i = 1; i < byPlace.length; i++) expect((byPlace[i] as Call).alpha).toBeLessThan((byPlace[i - 1] as Call).alpha);
    expect((byPlace[byPlace.length - 1] as Call).alpha / (byPlace[0] as Call).alpha).toBeLessThan(0.5);
    // the piece is held at its broad end (its right end) where it hangs, its point outward
    for (const c of feathers) { expect(c.ax).toBe(1); expect(c.ay).toBe(STREAK.ay); }
    // the plumes, the soft body, lie at the root and are shorter than half the reach
    const { said, calls } = lay(box(1), 1, OPEN, OPEN, 'off');
    for (const c of plumes(calls)) { expect(c.x).toBeCloseTo(r.x, 12); expect(c.y).toBeCloseTo(r.y, 12); expect(plumeLong(c)).toBeLessThan((said?.reach ?? 0) / 2); }
  });

  it('opens with the wing and thins to nothing as the offer does', () => {
    const arm = (t: number): number => Math.max(...streaks(lay(box(1), 1, t, OPEN, 'off').calls).map((c) => c.w));
    const whole = arm(OPEN);
    expect(arm(0)).toBeCloseTo(whole * WING_ROOTED.foldLong, 9);
    let last = arm(0);
    for (const t of [0.05, 0.1, 0.2, 0.3, OPEN]) { const now = arm(t); expect(now).toBeGreaterThan(last); last = now; }
    for (const t of [0.4, 0.7, 0.99]) expect(arm(t)).toBeCloseTo(whole, 9);
    const strength = (t: number): number => Math.max(...lay(box(1), 1, t, OPEN, 'off').calls.map((c) => c.alpha));
    expect(strength(OPEN + (1 - OPEN) / 2)).toBeCloseTo(strength(OPEN) / 2, 9);
    expect(lay(box(1), 1, 1, OPEN, 'off').calls).toEqual([]);
  });

  it('is paint alone where the added light is not laid, and paint under light where it is', () => {
    const pieces = WING_AT_REACH.plumeTurn.length + 2 + WING_AT_REACH.hang.length * 2;
    for (const word of ['reduced', 'off']) {
      const { calls } = lay(box(1), 1, 0.2, OPEN, word);
      expect(calls.length).toBe(pieces);
      expect(calls.some((c) => c.added)).toBe(false);
    }
    for (const word of [undefined, 'on']) {
      const { calls } = lay(box(1), 1, 0.2, OPEN, word);
      expect(calls.filter((c) => c.added).length).toBe(pieces);
      expect(calls.filter((c) => !c.added).length).toBe(pieces);
    }
  });
});
