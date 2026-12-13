// ROWS O2686 AND O2699, THE SWEEP OF SMALL CHANGES: build of status.ts, the five shapes by their parts.
// Small changes of it stood the fast tests on Dec 11, 2026: a short bar of the snowflake left out or laid off its
// arm, a stroke of the spore's crack moved off its joint, a lit knob laid off its knob, the flame's heart left out.
// The tests asked each mark whole (its box, its outline, its tone), and no shape by its parts.
// THE LAWS ASKED HERE ARE THE FILE'S OWN WORDS (THE SHAPES, status.ts), no look is judged:
//   "bleed, a falling drop: a round belly low in the box and a point over it, whose foot lies inside the belly
//    so that the two are one outline; a lit touch on the belly's left."
//   "burn, a flame: a round foot and three tongues, the middle one the tallest and leaning a little, the left and
//    the right lower and leaning out; a lighter heart, a round and a tongue, with no outline of its own."
//   "chill, a snowflake: three bars through the middle, a sixth of a turn apart, one of them upright (six arms),
//    and a short bar across each arm at `tickAt` of the way out; a lit round on the middle."
//   "rot, a cracked spore: a round body with `knobs` small rounds on its line, and a crack down it in three
//    strokes that turn at each joint; two lit knobs." And of a stroke: "Each stroke runs past its joints by half
//    its breadth, so no joint gapes."
//   "shock, a spark: ST2's four-pointed star, an upright lozenge crossed by a shorter one, and a lit lozenge on
//    the middle." And of a lozenge: "`long` from point to point along `rot` (0: upright)".
// A number of a shape is asked nowhere here: which knob is lit, how far a tongue leans, are the look's.
import { describe, expect, it, vi } from 'vitest';
import { STATUS_MARK, statusMarkParts, type StatusMarkLook, type StatusPart } from '../../../src/world/marks/status';
import { READ_LIMIT_MS } from './limits';
vi.setConfig({ testTimeout: READ_LIMIT_MS });

const TURN = Math.PI * 2;
/** As near as two lengths or two turns of a mark are the same: far under any part of a shape. */
const SAME = 1e-9;
interface At { readonly x: number; readonly y: number }
const far = (a: At, b: At): number => Math.hypot(a.x - b.x, a.y - b.y);
const MIDDLE: At = { x: 0, y: 0 };
/** The parts of a mark of one shape and one tone, in the order laid. */
const of = (look: StatusMarkLook, shape: StatusPart['shape'], colour: number): StatusPart[] => statusMarkParts(look).filter((p) => p.shape === shape && p.colour === colour);
/** A turn as a share of the whole turn, from 0 up to `whole` (1: a pointed part; 1/2: a bar, which is the same turned half round). */
const share = (rot: number, whole = 1): number => { const t = ((rot / TURN) % whole + whole) % whole; return whole - t < SAME ? 0 : t; };
/** The two ends of a part along its turn: the point and the foot's middle of a triangle, the two ends of a bar less `less` at each. */
const ends = (p: StatusPart, less = 0): [At, At] => {
  const h = p.sx / 2 - less;
  return [{ x: p.x - Math.cos(p.rot) * h, y: p.y - Math.sin(p.rot) * h }, { x: p.x + Math.cos(p.rot) * h, y: p.y + Math.sin(p.rot) * h }];
};

describe('the five shapes by their parts (THE SHAPES of status.ts)', () => {
  it('bleed: one round belly low in the box, one point over it with its foot inside the belly, one lit round on the belly\'s left', () => {
    const bellies = of('bleed', 'disc', STATUS_MARK.bleed.mid);
    const points = of('bleed', 'tri', STATUS_MARK.bleed.mid);
    const lit = statusMarkParts('bleed').filter((p) => p.colour === STATUS_MARK.bleed.light);
    expect([bellies.length, points.length, lit.length, lit[0]?.shape]).toEqual([1, 1, 1, 'disc']);
    const belly = bellies[0]!;
    expect(belly.y).toBeGreaterThan(0);
    const [foot, point] = ends(points[0]!);
    expect(far(foot, belly)).toBeLessThan(belly.sx);
    expect(point.y).toBeLessThan(belly.y - belly.sx);
    expect(lit[0]!.x).toBeLessThan(belly.x);
    expect(far(lit[0]!, belly) + lit[0]!.sx).toBeLessThanOrEqual(belly.sx);
  });

  it('burn: one round foot and three tongues, the middle one the tallest and leaning the least, the left and the right leaning out', () => {
    const tongues = of('burn', 'tri', STATUS_MARK.burn.mid).map((p) => ends(p)).sort((a, b) => a[1].x - b[1].x);
    expect([of('burn', 'disc', STATUS_MARK.burn.mid).length, tongues.length]).toEqual([1, 3]);
    const [left, mid, right] = tongues.map(([foot, point]) => ({ top: point.y, lean: point.x - foot.x }));
    expect(mid!.top).toBeLessThan(Math.min(left!.top, right!.top));
    expect(left!.lean).toBeLessThan(0);
    expect(right!.lean).toBeGreaterThan(0);
    expect(Math.abs(mid!.lean)).toBeGreaterThan(SAME);
    expect(Math.abs(mid!.lean)).toBeLessThan(Math.min(-left!.lean, right!.lean));
  });

  it('burn: a lighter heart, one round and one tongue with its foot in the round and its point over it, and no outline of its own', () => {
    const rounds = of('burn', 'disc', STATUS_MARK.burn.light);
    const tongues = of('burn', 'tri', STATUS_MARK.burn.light);
    expect([rounds.length, tongues.length]).toEqual([1, 1]);
    const [foot, point] = ends(tongues[0]!);
    expect(far(foot, rounds[0]!)).toBeLessThan(rounds[0]!.sx);
    expect(point.y).toBeLessThan(rounds[0]!.y - rounds[0]!.sx);
    // The foot and the three tongues have an outline each, and the heart none.
    expect(statusMarkParts('burn').filter((p) => p.colour === STATUS_MARK.outline).length).toBe(4);
  });

  it('chill: three bars through the middle a sixth of a turn apart, one upright, and a short bar across each of the six arms, all as far out', () => {
    const bars = of('chill', 'box', STATUS_MARK.chill.mid);
    const arms = bars.filter((p) => far(p, MIDDLE) < SAME);
    const ticks = bars.filter((p) => far(p, MIDDLE) >= SAME);
    expect([arms.length, ticks.length]).toEqual([3, 6]);
    const turns = arms.map((p) => share(p.rot, 1 / 2)).sort((a, b) => a - b);
    [1 / 12, 3 / 12, 5 / 12].forEach((t, i) => expect(turns[i]).toBeCloseTo(t, 9));
    const out = far(ticks[0]!, MIDDLE);
    const at = ticks.map((p) => share(Math.atan2(p.y, p.x))).sort((a, b) => a - b);
    [1, 3, 5, 7, 9, 11].forEach((t, i) => expect(at[i]).toBeCloseTo(t / 12, 9));
    for (const p of ticks) {
      expect(far(p, MIDDLE)).toBeCloseTo(out, 9);
      expect(out).toBeLessThan(arms[0]!.sx / 2);
      expect(p.sx).toBeLessThan(arms[0]!.sx);
      // Across its arm: a quarter turn from the way out.
      expect(share(p.rot - Math.atan2(p.y, p.x), 1 / 2)).toBeCloseTo(1 / 4, 9);
    }
    const lit = statusMarkParts('chill').filter((p) => p.colour === STATUS_MARK.chill.light);
    expect([lit.length, lit[0]?.shape]).toEqual([1, 'disc']);
    expect(far(lit[0]!, MIDDLE)).toBeLessThan(SAME);
  });

  it('rot: a round body with small rounds on its line, evenly about it, and two lit rounds, each on a knob of its own', () => {
    const rounds = of('rot', 'disc', STATUS_MARK.rot.mid);
    const body = rounds.filter((p) => far(p, MIDDLE) < SAME);
    const knobs = rounds.filter((p) => far(p, MIDDLE) >= SAME);
    expect(body.length).toBe(1);
    expect(knobs.length).toBeGreaterThan(2);
    const at = knobs.map((p) => share(Math.atan2(p.y, p.x))).sort((a, b) => a - b);
    knobs.forEach((p, i) => {
      expect(far(p, MIDDLE)).toBeCloseTo(body[0]!.sx, 9);
      expect(p.sx).toBeLessThan(body[0]!.sx);
      expect(at[i]! - at[0]!).toBeCloseTo(i / knobs.length, 9);
    });
    const lit = statusMarkParts('rot').filter((p) => p.colour === STATUS_MARK.rot.light);
    expect([lit.length, lit[0]?.shape, lit[1]?.shape]).toEqual([2, 'disc', 'disc']);
    const on = lit.map((l) => knobs.findIndex((k) => far(l, k) < SAME && l.sx < k.sx));
    expect(Math.min(...on)).toBeGreaterThanOrEqual(0);
    expect(on[0]).not.toBe(on[1]);
  });

  it('rot: a crack down it in three strokes, each run past its joints by half its breadth, that meet at each joint and turn there', () => {
    const strokes = of('rot', 'box', STATUS_MARK.rot.crack);
    expect(strokes.length).toBe(3);
    const joints = strokes.map((p) => ends(p, p.sy / 2));
    for (let i = 0; i + 1 < strokes.length; i++) {
      expect(far(joints[i]![1], joints[i + 1]![0]), `the joint after stroke ${i + 1}`).toBeLessThan(SAME);
      expect(Math.abs(share(strokes[i]!.rot, 1 / 2) - share(strokes[i + 1]!.rot, 1 / 2)), `the turn after stroke ${i + 1}`).toBeGreaterThan(SAME);
      expect(joints[i + 1]![0].y, `down: the joint after stroke ${i + 1}`).toBeGreaterThan(joints[i]![0].y);
    }
    expect(joints[2]![1].y).toBeGreaterThan(joints[2]![0].y);
  });

  it('shock: an upright lozenge crossed by a shorter one about the middle, and what is lit lies on the middle, within both', () => {
    const star = of('shock', 'diamond', STATUS_MARK.shock.mid);
    expect(star.length).toBe(2);
    const [tall, flat] = star;
    for (const p of star) expect(far(p, MIDDLE)).toBeLessThan(SAME);
    expect(share(tall!.rot, 1 / 2)).toBeCloseTo(0, 9);
    expect(share(flat!.rot, 1 / 2)).toBeCloseTo(1 / 4, 9);
    expect(flat!.sy).toBeLessThan(tall!.sy);
    const lit = statusMarkParts('shock').filter((p) => p.colour === STATUS_MARK.shock.light);
    expect(lit.length).toBeGreaterThan(0);
    for (const p of lit) {
      expect(p.shape).toBe('diamond');
      expect(far(p, MIDDLE)).toBeLessThan(SAME);
      expect(p.sy).toBeLessThan(flat!.sy);
    }
  });
});
