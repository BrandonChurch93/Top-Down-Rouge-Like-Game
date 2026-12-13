// Mire Grasp's rings on clear ground (game-plan/ENEMIES-elites.md l.218): "BOTH locked at W1 onset at 0.40 L
// and 1.60 L ahead along the rider's current velocity bearing (...; clamped to valid clear ground ensuring
// `EscapeGap` sideways (2.1 L to another damage shape, 1.63 L to a solid), per LR471 (13) point 11)"; l.217,
// When: "with valid open ground ahead of rider's heading and safe route"; l.224, the veteran's third ring:
// "always verifying a clean sideways exit of the same width".
// The rider of the bed looks along +x and stands, so the rings lie along that bearing from him. Every place
// is made of the card's own numbers and the data's two widths, read by their names; none is typed.
import { describe, expect, it, vi } from 'vitest';
import { addHazard } from '../../../../src/sim/contract/index';
import type { Hazard, Vec } from '../../../../src/sim/contract/index';
import { eliteTrimNumber } from '../../../../src/data/index';
import { eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { half, makeEliteBed, NEVER } from './bed';
import type { EliteBed } from './bed';

/**
 * The time limit of every test of this file that names none beside its own title, in the machine's
 * milliseconds: a named number of its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: none stands on
 * vitest's own; the keeper's row O3634). No test of this file rides the real loop. No number of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const ELITE = 'Coven Mire-Witch';
const H = 'Mire Grasp, Coven Mire-Witch';
const n = (key: string): number => eliteNumber(H, key);
const t = (key: string): number => eliteTrimNumber(ELITE, key);
const rider: Vec = { x: half(n('rangeFrom_L') + n('range_L')), y: 0 };
/** A place `d` L ahead of the rider on his bearing, `off` L to his left of it. */
const ahead = (d: number, off = 0): Vec => ({ x: rider.x + d, y: rider.y + off });
const far = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

interface Opts {
  veteran?: boolean;
  /** The places the field says are not free. */
  taken?: (p: Vec, r: number) => boolean;
  setup?: (bed: EliteBed) => void;
}

/** One try of the card: whether it began, and the rings it laid in the order of its marks. */
function tryCard(opts: Opts = {}): { began: boolean; rings: Hazard[]; bed: EliteBed } {
  const bed = makeEliteBed(ELITE, false, opts.veteran ?? false);
  const field = bed.ctx.modules.field as { freePlace?: (s: unknown, c: unknown, p: Vec, r: number) => Vec };
  const was = field.freePlace;
  const taken = opts.taken ?? ((): boolean => false);
  field.freePlace = (_s, _c, p, r) => (taken(p, r) ? { x: p.x + r + r + 1, y: p.y + r + r + 1 } : p);
  try {
    bed.rider(rider.x, rider.y);
    opts.setup?.(bed);
    const at = bed.cards.findIndex((c) => c.heading === H);
    const bag = bed.bag();
    bag.cds = bag.cds.map((_, i) => (i === at ? 0 : NEVER));
    bed.step();
    const rings = bed.hazards().filter((h) => h.ownerId === bed.e.id && h.own['form'] === 'disk');
    return { began: bag.card === at, rings, bed };
  } finally {
    if (was) field.freePlace = was;
    else delete field.freePlace;
  }
}

/** How far ahead of the rider a ring's centre lies on his bearing; it lies on that line. */
function along(h: Hazard): number {
  expect(h.shape.kind).toBe('circle');
  const c = h.shape as { x: number; y: number };
  expect(c.y).toBeCloseTo(rider.y);
  return c.x - rider.x;
}

describe('Mire Grasp: the rings are clamped to clear ground with a way out sideways (ENEMIES-elites.md l.218)', () => {
  const probe = makeEliteBed(ELITE);
  const pad = probe.data.number('ClearancePad');
  const toSolid = probe.data.number('way_out_solid_L');
  const toDamage = probe.data.number('EscapeGap');
  const r = n('reach_L');
  /** True for the asking of a ring's own ground (a thing of no size), false for the gap beside it. */
  const ground = (size: number): boolean => size === 0;

  it('on open floor both rings lie where the card locks them', () => {
    const { began, rings } = tryCard();
    expect(began).toBe(true);
    expect(rings.map(along).map((d) => d.toFixed(6))).toEqual([n('ahead_L'), n('ahead2_L')].map((d) => d.toFixed(6)));
  });

  it('ground that is not free where the second ring locks moves it back along the bearing, no more than it must and never behind the first', () => {
    const at = ahead(n('ahead2_L'));
    const blocked = (p: Vec, size: number): boolean => ground(size) && far(p, at) < half(n('ahead_L'));
    const { began, rings } = tryCard({ taken: blocked });
    expect(began).toBe(true);
    expect(rings.length).toBe(probe.cards.find((c) => c.heading === H)!.acts[0]!.marks.length);
    const [d1, d2] = rings.map(along) as [number, number];
    expect(d1).toBeCloseTo(n('ahead_L'));
    expect(d2).toBeLessThan(n('ahead2_L'));
    expect(d2).toBeGreaterThanOrEqual(d1);
    // Its ground is free, and the place one step nearer the card's own is not.
    expect(blocked(ahead(d2), 0)).toBe(false);
    expect(blocked(ahead(d2 + pad), 0)).toBe(true);
  });

  it('no way out sideways where the second ring locks (a solid on either side) moves it back to where one side is open', () => {
    // The gap beside a ring is asked of the field as a circle as wide as the width to a solid, set against
    // the ring's rim; here both are taken about the card's own place of the second ring and nowhere else.
    const blocked = (p: Vec, size: number): boolean => !ground(size) && Math.abs(p.x - ahead(n('ahead2_L')).x) < half(n('ahead_L'));
    const { began, rings } = tryCard({ taken: blocked });
    expect(began).toBe(true);
    const [d1, d2] = rings.map(along) as [number, number];
    expect(d1).toBeCloseTo(n('ahead_L'));
    expect(d2).toBeLessThan(n('ahead2_L'));
    expect(d2).toBeGreaterThanOrEqual(d1);
    expect(blocked(ahead(d2, r + half(toSolid)), toSolid)).toBe(false);
    expect(blocked(ahead(d2 + pad, r + half(toSolid)), toSolid)).toBe(true);
  });

  it('one side open is a way out: a solid on one side alone moves no ring', () => {
    const { began, rings } = tryCard({ taken: (p, size) => !ground(size) && p.y > rider.y });
    expect(began).toBe(true);
    expect(rings.map(along).map((d) => d.toFixed(6))).toEqual([n('ahead_L'), n('ahead2_L')].map((d) => d.toFixed(6)));
  });

  it('another damage shape nearer a side than the width between two damage shapes closes that side', () => {
    // A point that hurts, of another body, beside the second ring's rim by half that width, on the left of the
    // bearing at the card's own place; the right side is a solid's there.
    const beside = (bed: EliteBed): void => {
      const at = ahead(n('ahead2_L'), r + half(toDamage));
      addHazard(bed.state, { ownerId: NEVER, owner: 'enemies', attack: '', class: 'Hit', phase: 'live', shape: { kind: 'circle', x: at.x, y: at.y, r: 0 }, liveAt: 0, endAt: NEVER, once: true, own: {} });
    };
    const right = (p: Vec, size: number): boolean => !ground(size) && p.y < rider.y && Math.abs(p.x - ahead(n('ahead2_L')).x) < half(n('ahead_L'));
    // The solid alone leaves the left side open: no ring moves.
    const open = tryCard({ taken: right });
    expect(open.began).toBe(true);
    expect(open.rings.map(along).map((d) => d.toFixed(6))).toEqual([n('ahead_L'), n('ahead2_L')].map((d) => d.toFixed(6)));
    // With the point that hurts on the left the second ring has no side there, and is moved back.
    const shut = tryCard({ taken: right, setup: beside });
    expect(shut.began).toBe(true);
    const [d1, d2] = shut.rings.map(along) as [number, number];
    expect(d1).toBeCloseTo(n('ahead_L'));
    expect(d2).toBeLessThan(n('ahead2_L'));
    expect(d2).toBeGreaterThanOrEqual(d1);
  });

  it('with no clear ground on the bearing, or no way out sideways anywhere on it, the card does not begin (l.217)', () => {
    const none = tryCard({ taken: (_p, size) => ground(size) });
    expect(none.began).toBe(false);
    expect(none.rings.length).toBe(0);
    const walled = tryCard({ taken: (_p, size) => !ground(size) });
    expect(walled.began).toBe(false);
    expect(walled.rings.length).toBe(0);
  });

  it('the veteran\'s third ring is clamped as the two (l.224): ground not free where it locks moves it back, never behind the second', () => {
    const at = ahead(t('trimAlong_L'));
    const blocked = (p: Vec, size: number): boolean => ground(size) && far(p, at) < half(n('ahead_L'));
    const { began, rings } = tryCard({ veteran: true, taken: blocked });
    expect(began).toBe(true);
    const [d1, d2, d3] = rings.map(along) as [number, number, number];
    expect(d1).toBeCloseTo(n('ahead_L'));
    expect(d2).toBeCloseTo(n('ahead2_L'));
    expect(d3).toBeLessThan(t('trimAlong_L'));
    expect(d3).toBeGreaterThanOrEqual(d2);
    expect(blocked(ahead(d3), 0)).toBe(false);
    expect(blocked(ahead(d3 + pad), 0)).toBe(true);
  });
});
