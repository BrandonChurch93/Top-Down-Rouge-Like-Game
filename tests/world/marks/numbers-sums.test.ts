// THE SUMS OF A LOOK THAT NO TEST HELD (numbers.ts): the reach of a lane's glow, the way and the width of a
// patch's stripe, the length of a neutral cue's dash, the width of an arena tick. MARKS 221, found by the
// mutation sweep of numbers.ts (the keeper's rows O2686 and O2699; the lead's mp183: "On the seven sums of
// numbers.ts that no test holds: whether a test is owed for each is your call").
//
// Each is a number of a look, taken from an approved picture and written in numbers.ts as the sum it was
// taken by. The tests that stood read the same constant the painter reads, so a changed sum changed both
// alike. Here each is asked on the painter's own parts, by what the file's own words say the number MEANS,
// with the picture's figures typed once below as the words give them:
//   - the glow (numbers.ts): "the fill brightens toward the head ... nothing 0.22 of the lane's length behind
//     the head ... The approved lane is the fixture's 3.20 L (mark_paint.py l.74), so the reach is 0.22 x
//     3.20 L; it is laid in steps that rise evenly to 0.5 at the head";
//   - the patch (PICK 34: "s.line([(x - .39, .61), (x + .39, -.61)], 5, s.dd, 1)" and "DARK_PX = 6"): "`runX`,
//     `runY`: the way a stripe runs (y down the screen), the fixture's line from its first end to its
//     second"; "`lineOfDark`: a stripe's width, 5 px where the dark edge is 6 px, said as a share of the dark
//     edge's plain width so that it holds the same floor in points of the screen; never over half the pitch
//     across the stripes";
//   - the bracket: "each corner piece runs along the long side from 0.43 to the corner at 0.75"; "`along`:
//     an arm's length on a long side, of half the footprint's length"; "`along` stays the fixture's share for
//     the pieces of a wedge and of a neutral lane's dashes"; paint.ts: "a dash in the middle of each half",
//     "each side one dash in its middle";
//   - the arena's ticks (FX9-1): "4 px wide: two thirds of the dark edge".
// A wedge's two rim arcs wear the same share of its angle; their pieces are the arc's own (shapes.ts, arcLine)
// and are not read here.
// NOT ASKED HERE, and why (the record, MARKS 220 and 221): the broad entry line's left share, while
// `ENTRY_BROAD.inGame` is false; the sweep's slice, which goes with sweep.ts's own turn in the sweep.
// NO PAINTER IS CHANGED: held laws, not a cure. The lanes, the patch, the cues and the rings are the test's own.
// MEASURED (out/work/marks/a20/results/numbers.ts.kill.jsonl; kill-numbers-3.log; each of the 117 changed
// copies of numbers.ts that passed every fast test laid in a copy of the tree, and this file run on it with
// numbers-room.test.ts and numbers-none.test.ts): 3 of this file's 22 tests red at its first run on the true
// file, by the test's own fault (a rim arc's boxes taken for a side's dash), and mended. The five copies
// that change one of the five sums (l.122, l.526 two, l.998, l.1227) fail a test of this file; 102 of the
// 117 fail one of the three files; 15 live: the 13 named in numbers-room.test.ts's head, and the two not
// asked here (l.973, l.1521).
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { paintNumbers } from '../../../src/world/marks/index';
import { GLOW_STEPS, NEUTRAL, PATCH, paintLook } from '../../../src/world/marks/numbers';
import { NEUTRAL_LOOK, arena, hazard, warning, widths } from '../../../src/world/marks/paint';
import { READ_LIMIT_MS } from './limits';
import { item, recorder, type Part } from './raster';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const CLOSE = 9;
const HAIR = 1e-9;

/** The approved picture's figures, typed once, each from the words quoted in this file's head. */
const GLOW_SHARE = 0.22;
const APPROVED_LANE_L = 3.2;
const STRIPE_FIRST_END = [-0.39, 0.61] as const;
const STRIPE_SECOND_END = [0.39, -0.61] as const;
const STRIPE_PX = 5;
const DARK_PX = 6;
const PLATE_CORNER = 0.75;
const PLATE_ARM_FROM = 0.43;
const TICK_PX = 4;

/** The points of the screen the test asks at: a far view, where the dark edge is its plain width in L, and a near one, where its floor in points rules. */
const FAR = 1 / 80;
const NEAR = 1 / 30;

const LOOK_AT_START = paintLook();
beforeAll(() => { paintLook('approved'); });
afterAll(() => { paintLook(LOOK_AT_START); });

/** A place's length along a way from a middle. */
const alongOf = (p: { x: number; y: number }, mx: number, my: number, way: number): number => (p.x - mx) * Math.cos(way) + (p.y - my) * Math.sin(way);

describe('MARKS 221: the glow of a lane reaches 0.22 of the approved lane\'s 3.20 L behind the head (numbers.ts l.122)', () => {
  /** A lane's tell as the scene lists a box (lane-whole.test.ts, rowOf): `half` from its middle to a flat end, `wide` its half breadth. */
  function glow(half: number, wide: number, way: number, t: number, mx: number, my: number, pointL: number): { from: number; to: number; alpha: number }[] {
    const n = paintNumbers();
    const inner = half - wide;
    const rec = recorder(pointL, 0);
    hazard(item('hazard', { look: 'capsule.Hit', form: 'tell', t, x: mx - Math.cos(way) * inner, y: my - Math.sin(way) * inner, x2: mx + Math.cos(way) * inner, y2: my + Math.sin(way) * inner, size: wide, size2: half, angle: way }), rec.sink);
    // The steps of the glow: the bright tone under full strength, each a box across the lane.
    const steps = rec.parts.filter((p) => p.colour === n.palette.bright && p.alpha < 1);
    for (const p of steps) {
      expect(p.shape).toBe('box');
      expect(Math.cos(p.rot - way), 'it lies square to the lane').toBeCloseTo(1, CLOSE);
    }
    return steps.map((p) => ({ from: alongOf(p, mx, my, way) - p.sx / 2, to: alongOf(p, mx, my, way) + p.sx / 2, alpha: p.alpha })).sort((a, b) => a.from - b.from);
  }

  const LANES: [string, number, number, number, number, number, number][] = [
    ['the approved lane\'s own length, 3.20 L', APPROVED_LANE_L / 2, 0.26, 0.4, 0.6, 2.1, -1.3],
    ['a lane of 8 L', 4, 0.5, 0, 0.5, 0, 0],
    ['a lane of 24 L, turned about', 12, 0.7, Math.PI, 0.35, -3, 4],
    ['a lane of 3.2 L up the screen, the head near its far end', 1.6, 0.375, -Math.PI / 2 + 0.2, 0.9, 0.5, 0.5],
  ];
  for (const [name, half, wide, way, t, mx, my] of LANES) {
    for (const pointL of [FAR, NEAR]) {
      it(`${name}, a point of ${pointL.toFixed(4)} L: the steps rise evenly from nothing 0.22 x 3.20 L behind their front to the glow's most`, () => {
        const n = paintNumbers();
        expect(n.glowMost, 'a guard: the approved look glows').toBeGreaterThan(0);
        const steps = glow(half, wide, way, t, mx, my, pointL);
        expect(steps.length).toBe(GLOW_STEPS);
        steps.forEach((s, k) => {
          expect(s.alpha, `step ${k}: its strength`).toBeCloseTo((n.glowMost * (k + 1)) / GLOW_STEPS, CLOSE);
          expect(s.to - s.from, `step ${k}: as long as every other`).toBeCloseTo((GLOW_SHARE * APPROVED_LANE_L) / GLOW_STEPS, CLOSE);
          if (k > 0) expect(s.from, `step ${k}: begins where the one before ends`).toBeCloseTo(steps[k - 1]!.to, CLOSE);
        });
        const run = steps[GLOW_STEPS - 1]!.to - steps[0]!.from;
        expect(run / APPROVED_LANE_L, 'of the approved lane\'s length').toBeCloseTo(GLOW_SHARE, CLOSE);
      });
    }
  }
});

describe('MARKS 221: a patch\'s stripe runs as the fixture\'s line and is 5 wide where the dark edge is 6 (numbers.ts l.526)', () => {
  const AT = { x: 1.3, y: -0.7 };
  function stripes(pointL: number, r = 0.6): Part[] {
    const n = paintNumbers();
    const rec = recorder(pointL, 2.5);
    hazard(item('hazard', { look: 'circle.Graze', form: 'live', ...AT, size: r, t: 1, liveAt: 2, endAt: 4, mark: PATCH.word } as Partial<WorldItem>), rec.sink);
    return rec.parts.filter((p) => p.shape === 'box' && p.colour === n.palette.core);
  }
  /** How far apart two neighbouring stripes lie, across them. */
  function pitchOf(boxes: readonly Part[]): number {
    const rot = boxes[0]!.rot;
    const across = boxes.map((p) => -p.x * Math.sin(rot) + p.y * Math.cos(rot)).sort((a, b) => a - b);
    const gaps = across.slice(1).map((v, i) => v - across[i]!);
    for (const g of gaps) expect(g, 'the stripes lie evenly').toBeCloseTo(gaps[0]!, CLOSE);
    return gaps[0]!;
  }

  it('every stripe runs the way of the fixture\'s line from its first end to its second: up the screen as it goes right, 1.22 for each 0.78', () => {
    const dx = STRIPE_SECOND_END[0] - STRIPE_FIRST_END[0];
    const dy = STRIPE_SECOND_END[1] - STRIPE_FIRST_END[1];
    expect(dy, 'a guard: y is down the screen, and the line climbs').toBeLessThan(0);
    for (const pointL of [FAR, NEAR]) {
      const boxes = stripes(pointL);
      expect(boxes.length, 'a guard: the patch is striped').toBeGreaterThan(5);
      for (const p of boxes) {
        expect(p.sx, 'its length along its way').toBeGreaterThan(p.sy);
        // The way, either end first: the same line.
        expect(Math.sin(p.rot) * dx - Math.cos(p.rot) * dy, 'along the fixture\'s line').toBeCloseTo(0, CLOSE);
        expect(Math.sin(p.rot) * Math.cos(p.rot), 'up as it goes right').toBeLessThan(0);
      }
    }
  });

  it('a stripe is 5 wide where the dark edge\'s plain width is 6: at a far view by the edge\'s width in L, at a near one by its floor in points', () => {
    const n = paintNumbers();
    const plain = [FAR, NEAR].map((pointL) => widths(n, pointL, false, 0).dark);
    expect(plain[1], 'a guard: the near view\'s edge is the wider').toBeGreaterThan(plain[0]! + 0.001);
    [FAR, NEAR].forEach((pointL, k) => {
      const boxes = stripes(pointL);
      expect(plain[k]! * (STRIPE_PX / DARK_PX), 'a guard: narrower than half the pitch').toBeLessThan(pitchOf(boxes) / 2 - 0.001);
      for (const p of boxes) expect(p.sy * DARK_PX, `a point of ${pointL.toFixed(4)} L`).toBeCloseTo(plain[k]! * STRIPE_PX, CLOSE);
    });
  });

  it('seen from so near that 5 of the edge\'s 6 would be over half the pitch, a stripe is half the pitch and no wider: the patch is still striped', () => {
    const n = paintNumbers();
    const pointL = 1 / 8;
    const boxes = stripes(pointL, 1.5);
    const pitch = pitchOf(boxes);
    expect(widths(n, pointL, false, 0).dark * (STRIPE_PX / DARK_PX), 'a guard').toBeGreaterThan(pitch / 2 + 0.01);
    for (const p of boxes) expect(p.sy).toBeCloseTo(pitch / 2, CLOSE);
  });
});

describe('MARKS 221: a neutral cue\'s dash is the fixture\'s arm, 0.43 to 0.75 of a half side of 0.75 (numbers.ts l.998)', () => {
  const ARM = (PLATE_CORNER - PLATE_ARM_FROM) / PLATE_CORNER;
  function cue(more: Partial<WorldItem>, pointL = FAR): Part[] {
    const rec = recorder(pointL, 0);
    warning(item('warning', { look: NEUTRAL_LOOK, form: 'tell', t: 0.4, ...more }), rec.sink);
    return rec.parts;
  }

  it('a lane with the plate\'s own long side, 0.75 L to each side of its middle: four dashes, each 0.75 - 0.43 L long, in the middle of each half', () => {
    const parts = cue({ shape: 'capsule', x: -PLATE_CORNER, y: 0, x2: PLATE_CORNER, y2: 0, size: 0.25 } as Partial<WorldItem>);
    const dark = parts.filter((p) => p.colour === NEUTRAL.outer);
    expect(dark.length).toBe(4);
    for (const p of dark) {
      expect(p.shape).toBe('box');
      expect(p.sx, 'its length').toBeCloseTo(PLATE_CORNER - PLATE_ARM_FROM, CLOSE);
      expect(Math.abs(p.x), 'the middle of its half').toBeCloseTo(PLATE_CORNER / 2, CLOSE);
    }
  });

  for (const [name, half, wide, way, mx, my] of [['a short lane askew', 0.4, 0.2, 0.7, 2, -1], ['a long lane up the screen', 6.5, 0.7, -Math.PI / 2, -3, 4], ['a lane turned about', 1.9, 0.3, 2.6, 0.5, 0.5]] as const) {
    it(`${name}: each dash is the same share of half the long side, in the middle of its half`, () => {
      const parts = cue({ shape: 'capsule', x: mx - Math.cos(way) * half, y: my - Math.sin(way) * half, x2: mx + Math.cos(way) * half, y2: my + Math.sin(way) * half, size: wide } as Partial<WorldItem>);
      const dark = parts.filter((p) => p.colour === NEUTRAL.outer);
      expect(dark.length).toBe(4);
      for (const p of dark) {
        expect(p.sx / half, 'its length, of half the side').toBeCloseTo(ARM, CLOSE);
        expect(Math.abs(alongOf(p, mx, my, way)), 'the middle of its half').toBeCloseTo(half / 2, CLOSE);
      }
    });
  }

  for (const [name, r, hole, dir, arc] of [['a wedge', 3, 0, 0.4, 0.7], ['a wedge with a hole', 3, 1.5, -2, 1.1], ['a deep narrow wedge', 9, 0, 1.9, 0.3]] as const) {
    it(`${name}: each side's dash is the same share of the side, in its middle`, () => {
      const parts = cue({ shape: 'sector', x: 0.6, y: -0.2, size: r, size2: hole, angle: dir, arc } as Partial<WorldItem>);
      // The sides' dashes: the dark boxes that lie along the way out from the apex. (A rim's arc has boxes too; they lie across it.)
      const dashes = parts.filter((p) => p.colour === NEUTRAL.outer && p.shape === 'box' && Math.abs(Math.sin(p.rot - Math.atan2(p.y + 0.2, p.x - 0.6))) < 0.5);
      expect(dashes.length, 'one dash a side').toBe(2);
      for (const p of dashes) {
        expect(p.sx / (r - hole), 'its length, of the side').toBeCloseTo(ARM, CLOSE);
        expect(Math.hypot(p.x - 0.6, p.y + 0.2), 'about the side\'s middle').toBeGreaterThan((r + hole) / 2 - HAIR);
        expect(Math.hypot(p.x - 0.6, p.y + 0.2), 'about the side\'s middle, half a line off it').toBeLessThan((r + hole) / 2 + p.sy);
      }
    });
  }
});

describe('MARKS 221: an arena tick is 4 wide where the dark edge is 6 (numbers.ts l.1227)', () => {
  const LOCKED = 128;
  for (const [name, flags] of [['the warning band', 0], ['the locked band', LOCKED]] as const) {
    for (const pointL of [FAR, NEAR]) {
      it(`${name}, a point of ${pointL.toFixed(4)} L: every tick points inward and is two thirds of the dark edge wide`, () => {
        const n = paintNumbers();
        const rec = recorder(pointL, 0);
        arena(item('arena', { x: -2, y: 3, size: 6, form: 'fight', flags, t: 1 }), rec.sink);
        const ticks = rec.parts.filter((p) => p.shape === 'box' && p.colour === NEUTRAL.inner);
        expect(ticks.length, 'a guard: the band is ticked').toBeGreaterThan(10);
        const dark = widths(n, pointL, false, 0).dark;
        for (const p of ticks) {
          expect(p.sy * DARK_PX, 'its width').toBeCloseTo(dark * TICK_PX, CLOSE);
          expect(p.sx, 'its length lies along its way').toBeGreaterThan(p.sy);
          const out = Math.atan2(p.y - 3, p.x + 2);
          expect(Math.abs(Math.sin(p.rot - out)), 'it points at the ring\'s middle').toBeLessThan(1e-6);
        }
      });
    }
  }
});
