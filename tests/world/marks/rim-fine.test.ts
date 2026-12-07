// THE FINENESS OF A ROUND RIM (the read of the rim px, MARKS 96; the lead's word of Dec 6, 2026, 10:46 PM MT:
// "the read of the rim px, the test that holds the fault and the one-line ask for the scene").
// A mark's round rim is drawn by the scene as a polygon (src/scenes/level/shapes.ts, makeDynamicShape): a
// whole ring (`annulus`) in bands of steps, a part of one (`sector`) in steps from its own start. Where a
// sector's steps are wider than the ring's, a fan's far arc is cornered at a big size, and the far rim of a
// ring steps when a hole first meets it: the painter then lays the ring's untouched part as true sectors
// (src/world/marks/hole.ts, `round`: "A run of slices the cutter does not meet: one true sector"), which are
// the coarser polygon at another phase.
// Held here, by the scene's own polygons and no number typed:
//   - the ring's rim is one fineness all the way round (the measure the others are held to);
//   - no sector the scene makes has a chord of its far arc wider than the ring's;
//   - so the far rim of a ring cut by a hole lies no farther inside the true circle than the uncut ring's.
// The sizes and places here are the test's own and reach no picture of the game.
import { describe, expect, it, vi } from 'vitest';
import type { GraphicsContext } from 'pixi.js';
import type { WorldItem } from '../../../src/contracts/world';
import { makeDynamicShape } from '../../../src/scenes/level/shapes';
import { hazard } from '../../../src/world/marks/paint';
import { item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

// PixiJS asks the page whose browser it is as it is loaded; the test reads its outlines alone and draws
// nothing (as tests/app/level-up-show.test.ts does, before the scene's file is read).
vi.hoisted(() => {
  if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
});

/** How near 1 a corner's distance from the middle must be to count as a corner of the outer rim. */
const ON_RIM = 1e-9;
/** The room of the sums: a chord may be wider than the ring's by no more than this share. */
const ROOM = 1e-9;
/** How many half angles are asked, spread evenly up to a half turn: a fineness of the test. */
const ASKED = 96;

/** Every outline the scene laid in a made shape, as its corners. */
function outlines(ctx: GraphicsContext): [number, number][][] {
  const out: [number, number][][] = [];
  for (const ins of ctx.instructions) {
    const path = (ins.data as { path?: { instructions: { action: string; data: unknown[] }[] } }).path;
    if (!path) continue;
    for (const p of path.instructions) {
      // PixiJS begins each outline after the first where the last one ended: a place, no line.
      if (p.action === 'moveTo') continue;
      if (p.action !== 'poly') throw new Error(`a made shape holds a ${p.action}: the test reads outlines of corners alone`);
      const flat = p.data[0] as number[];
      const pts: [number, number][] = [];
      for (let i = 0; i + 1 < flat.length; i += 2) pts.push([flat[i]!, flat[i + 1]!]);
      out.push(pts);
    }
  }
  return out;
}

/** The chords of a made shape's far arc, each as the angle it spans at the middle (radians). */
function chords(ctx: GraphicsContext): number[] {
  const got: number[] = [];
  for (const pts of outlines(ctx)) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i]!;
      const b = pts[(i + 1) % pts.length]!;
      if (Math.abs(Math.hypot(a[0], a[1]) - 1) > ON_RIM || Math.abs(Math.hypot(b[0], b[1]) - 1) > ON_RIM) continue;
      const turn = Math.abs(Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]));
      // The two ends of a band of no inner radius meet at the middle, not on the rim; a side of a thin
      // band joins two corners of the rim only where it is a chord.
      if (turn > 0) got.push(turn);
    }
  }
  return got;
}

/** How far inside the true circle the middle of a chord lies, as a share of the radius. */
const sag = (chord: number): number => 1 - Math.cos(chord / 2);

/** The first faults of a list and how many more there are: a red says what it found in a few lines. */
const few = (faults: readonly string[], shown = 3): string[] => faults.length <= shown ? [...faults] : [...faults.slice(0, shown), `and ${faults.length - shown} more`];

/** The ring's own chords, read from a ring the scene makes (its inner share is the test's own). */
const RING = chords(makeDynamicShape('annulus', 0.5, 0));
const RING_CHORD = Math.max(...RING);

describe('the fineness of a round rim', () => {
  it('the ring the scene makes is one fineness all the way round, and its chords close the circle', () => {
    expect(RING.length).toBeGreaterThan(0);
    expect(Math.min(...RING)).toBeGreaterThan(RING_CHORD * (1 - ROOM));
    expect(RING.reduce((s, c) => s + c, 0)).toBeCloseTo(Math.PI * 2, 9);
  });

  it('no sector the scene makes has a chord of its far arc wider than the ring\'s', () => {
    const wide: string[] = [];
    for (let k = 1; k <= ASKED; k++) {
      const half = (Math.PI * k) / ASKED;
      for (const inner of [0, 0.5]) {
        const got = chords(makeDynamicShape('sector', half, inner));
        expect(got.length).toBeGreaterThan(0);
        expect(got.reduce((s, c) => s + c, 0)).toBeCloseTo(half * 2, 9);
        const most = Math.max(...got);
        if (most > RING_CHORD * (1 + ROOM)) wide.push(`a sector of half angle ${half.toFixed(4)} (inner ${inner}): a chord of ${most.toFixed(5)} rad against the ring's ${RING_CHORD.toFixed(5)}`);
      }
    }
    expect(few(wide)).toEqual([]);
  });

  it('the far rim of a ring cut by a hole lies no farther inside the true circle than the uncut ring\'s', () => {
    const AT = { x: 3, y: -2 };
    const ring = item('hazard', { look: 'ring.Heavy', ...AT, size: 6.2, size2: 1.1, form: 'live', t: 1 });
    // A strip from near the middle out past the rim, along x: the contract's box (WorldItem.hole).
    const hole: NonNullable<WorldItem['hole']> = { x: AT.x + 1.4, y: AT.y, x2: AT.x + 8.6, y2: AT.y, size: 0.4, size2: 4, angle: 0 };
    const paint = (it: WorldItem): Part[] => { const r = recorder(0, 0); hazard(it, r.sink); return r.parts; };
    const whole = paint(ring);
    const cut = paint({ ...ring, hole });
    // The uncut ring is laid as rings; the cut one lays true sectors where the hole does not meet it.
    expect(whole.some((p) => p.shape === 'annulus')).toBe(true);
    const sectors = cut.filter((p) => p.shape === 'sector' && p.sx === p.sy);
    expect(sectors.length).toBeGreaterThan(0);
    const far: string[] = [];
    for (const p of sectors) {
      const most = Math.max(...chords(makeDynamicShape('sector', p.p0, p.p1)));
      if (sag(most) > sag(RING_CHORD) * (1 + ROOM)) far.push(`a sector of half angle ${p.p0.toFixed(4)} at radius ${p.sx.toFixed(3)} L: its rim sags ${(sag(most) * p.sx).toFixed(5)} L, the ring's ${(sag(RING_CHORD) * p.sx).toFixed(5)} L`);
    }
    expect(few(far)).toEqual([]);
  });
});
