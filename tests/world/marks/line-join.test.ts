// THE TWO EDGE LINES OF A DANGER MARK: NO BARE FLOOR BETWEEN THEM (the T-joins row; the lead's word of Dec 6,
// 2026, 6:16 PM MT: "T-joins red first on a dev lay, a sheet first: yes").
//
// THE FAULT (MEASURED on held dev stills of Dec 6, 2026, a software GPU; on a real one UNKNOWN): single pixels
// of bare floor BETWEEN the dark edge line and the pale one, on a mark's round rim.
//   (a) On an UNCUT mark: V1's Gate Sweep, no stone: 7 pixels on the computer, 5 on the upright phone; V5's
//       and W2's fans: 0.
//   (b) On a CUT mark: V1 with the dev page's stone, the upright phone: 5 pixels more, three pixels apart,
//       where the stone's far end takes a part of the pale line.
// THE CAUSE, held below:
//   (a) src/world/marks/shapes.ts keeps a ring's inner share in steps (`share`, so that two marks of one card
//       share one made shape). The pale line's outer side is a radius as it is; the dark line's INNER side is
//       its own radius times a share in steps: for about half of all radii it lies OUTSIDE the pale line's
//       outer side, by up to the radius over twice the steps (2.6 L: some 0.00004 L out, 0.004 to 0.005 of
//       a pixel; 2.5 L: in). A pixel whose middle falls in that hairline is under neither line.
//   (b) src/world/marks/hole.ts cuts each line on its own: where the cutter meets the pale line's slice and
//       not the dark line's, the pale line's outer side is a straight chord against the dark line's true
//       arc, and the lens between them is bare (up to STRIP.rimOff of the pale line, less the lap).
//
// THE LAW: THE DARK LINE REACHES UNDER THE PALE LINE. Every place of the outer half of the pale line lies
// under the dark line too: the pale line is laid over it at full strength, so no eye sees it, and what the
// rounding of a share or the chord of a cut leaves open shows the dark line and never the floor. So
// (1) on every mark, uncut, in its tell, in its strike and spent: the dark line under the pale line's outer
//     half, all round the outline; (2) no bare hairline to either side of the line where the two meet; (3) through
//     the dev page's stone: every place of the two lines' band that the stone leaves lies under a line.
// PICK (no line of the plan names how the two lines meet; GAME-PLAN-settings.md l.137 orders them "dark
// edge, pale edge"): to the MIDDLE of the pale line, where the wash and the core end already (paint.ts,
// paintDanger, `under`): no new number. To undo: lay the dark line `w.dark` wide again in paint.ts
// (`darkWide`) and take this file away.
//
// NOT ASKED, AND SAID: the print of a beam's fan (shapes.ts, printStroke: built by the same `stroke`, no
// case here); the neutral ring (paint.ts, entryMark's band: its two lines may be translucent, where a lap
// would show twice: left as it is).
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { laneFrame } from '../../../src/world/marks/shapes';
import { paintNumbers, STRIP } from '../../../src/world/marks/numbers';
import type { Card } from '../../../src/world/marks/index';
import { cardOf, hazard, paintSpent, widths } from '../../../src/world/marks/paint';
import { behind, holeOf, type Hole } from '../../../src/world/marks/hole';
import { READ_LIMIT_MS } from './limits';
import { grid, item, outside, reader, recorder, type Part } from './raster';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const DEG = Math.PI / 180;
const n = paintNumbers();

// The test's own: the device pixels an L and the device pixels a point of the two windows the fault was
// found in (STATED: the dev stills' FACTS.json, `pxPerL`, the computer and the upright phone).
const WINDOWS: [string, number, number][] = [['the computer', 106.66666666666667, 1], ['the upright phone', 128.5889229720473, 3]];
// The test's own lengths, in L: how close the places asked lie along an outline, how far from the shape a
// place must lie for its way out to be read, how near a place is brought to the line asked, how far from a
// side of the stone's strip a place must lie to be asked.
const STEP = 0.043;
const CLEAR = 0.02;
const NEAR = 1e-9;
const AWAY = 0.004;
// How far to each side of the line where the two lines meet the hairline is asked, in L (the test's own:
// under the widest the steps leave, src/world/marks/shapes.ts SHARE_STEPS, for a radius of some L). Outward
// of it lies the dark line's stepped side on a mark's outer rim, inward of it the pale line's on a hole's rim.
const HAIRS = [-3e-5, -1e-5, -2e-6, 2e-6, 1e-5, 3e-5] as const;
// Where on the outer half of the pale line the dark line is asked: shares of that half, from its outer side in.
const HALVES = [0.1, 0.5, 0.9] as const;

const AT = { x: 10.3, y: 8.1 } as const;
const MARKS: Record<string, WorldItem> = {
  // V1 Gate Sweep (game-plan/ENEMIES-lords.md l.66: "a 115-degree fan out to 2.6 L"): the fault's own mark.
  "V1's fan": item('hazard', { look: 'sector.Heavy', ...AT, size: 2.6, angle: 0.4, arc: 57.5 * DEG }),
  // V5 Banner Reversal (l.110: "a 145-degree fan out to 2.5 L").
  "V5's fan": item('hazard', { look: 'sector.Heavy', ...AT, size: 2.5, angle: -2.2, arc: 72.5 * DEG }),
  // W2 Crooked Axe (l.153: "the outer 1.05 L to 2.5 L of a 100-degree sweep").
  "W2's fan with a hole": item('hazard', { look: 'sector.Heavy', ...AT, size: 2.5, size2: 1.05, angle: 2.3, arc: 50 * DEG }),
  // The test's own.
  'a disk': item('hazard', { look: 'circle.Hit', ...AT, size: 2 }),
  'a ring': item('hazard', { look: 'ring.Heavy', ...AT, size: 6.2, size2: 1.1 }),
  'a ring with its gap': item('hazard', { look: 'sector.Heavy', ...AT, size: 4.53, size2: 4.13, angle: 2, arc: Math.PI - 0.35 }),
  'a lane with round ends': { ...item('hazard', { look: 'capsule.Hit', ...AT, x2: AT.x + 5.2, y2: AT.y + 1.9, size: 0.8 }), mark: 'boltLine' } as WorldItem,
  'a lane with square ends': item('hazard', { look: 'capsule.Heavy', ...AT, x2: AT.x + 5.2, y2: AT.y + 1.9, size: 0.8 }),
};
const FORMS: [string, Partial<WorldItem>][] = [['in its tell', { form: 'tell', t: 0.3 }], ['in its strike', { form: 'live', t: 1 }]];

interface Laid { dark: Part[]; pale: Part[]; dark1: number; pale1: number; outset: number }

/** The two edge lines of what a painter laid: every part at full strength in the dark edge's colour, and in the pale one's. */
function linesOf(px: number, points: number, paint: (sink: WorldSink) => void): Laid {
  const rec = recorder(points / px, 0);
  const sink = rec.sink as { -readonly [K in keyof WorldSink]: WorldSink[K] };
  sink.wash = () => {};
  sink.pixelL = 1 / px;
  paint(sink);
  const w = widths(n, points / px, true, 1 / px);
  return {
    dark: rec.parts.filter((p) => p.alpha === 1 && p.colour === n.edge),
    pale: rec.parts.filter((p) => p.alpha === 1 && p.colour === n.palette.bright),
    dark1: w.dark, pale1: w.pale, outset: n.outsetL,
  };
}

/** How far a place lies outside a card's own shape, a lane with square ends as its rectangle (raster.ts reads every lane with round ends). */
function out(card: Card, x: number, y: number): number {
  if (card.kind !== 'lane' || !card.square) return outside(card, x, y);
  const f = laneFrame(card);
  const dx = x - (card.x + card.x2) / 2;
  const dy = y - (card.y + card.y2) / 2;
  const u = dx * Math.cos(f.turn) + dy * Math.sin(f.turn);
  const v = -dx * Math.sin(f.turn) + dy * Math.cos(f.turn);
  return Math.hypot(Math.max(Math.abs(u) - (f.len / 2 + f.reach), 0), Math.max(Math.abs(v) - card.r, 0));
}

/**
 * Places that lie `far` outside a card's shape, all round it: every place of a grid outside the shape is
 * brought along its own way out to that distance. A place whose way out is no one way (beside a corner of
 * the shape, in the middle of a hole) is left out.
 */
function round(card: Card, far: number, reach: number): [number, number][] {
  const places: [number, number][] = [];
  const h = 1e-6;
  for (const [gx, gy] of grid(card, reach, STEP)) {
    let x = gx;
    let y = gy;
    let ok = true;
    for (let k = 0; k < 3 && ok; k++) {
      const d = out(card, x, y);
      if (!(d > CLEAR) || d > reach) { ok = false; break; }
      const ux = (out(card, x + h, y) - out(card, x - h, y)) / (2 * h);
      const uy = (out(card, x, y + h) - out(card, x, y - h)) / (2 * h);
      if (Math.abs(Math.hypot(ux, uy) - 1) > 1e-4) { ok = false; break; }
      x += ux * (far - d);
      y += uy * (far - d);
      if (Math.abs(out(card, x, y) - far) <= NEAR) break;
    }
    if (ok && Math.abs(out(card, x, y) - far) <= NEAR) places.push([x, y]);
  }
  return places;
}

/** What is wrong at the places `far` outside the card: where `read` finds nothing. */
function bare(card: Card, far: number, reach: number, parts: Part[]): { asked: number; wrong: string[] } {
  const read = reader(parts);
  const wrong: string[] = [];
  const places = round(card, far, reach);
  for (const [x, y] of places) if (read(x, y) === 0) wrong.push(`${x.toFixed(4)}, ${y.toFixed(4)}`);
  return { asked: places.length, wrong };
}

describe('the two edge lines of a danger mark: the cases', () => {
  it('a guard: each mark wears a pale line and a dark line where the painter is said to lay them, and the places asked are all round it', () => {
    for (const [, px, points] of WINDOWS) {
      for (const [name, it0] of Object.entries(MARKS)) {
        for (const [, form] of FORMS) {
          const now = { ...it0, ...form } as WorldItem;
          const card = cardOf(now);
          const got = linesOf(px, points, (sink) => hazard(now, sink));
          const reach = got.outset + 0.3;
          // The middle of the pale line and the middle of the dark line, by the shape's own outline.
          const pale = bare(card, got.outset - got.dark1 - got.pale1 / 2, reach, got.pale);
          const dark = bare(card, got.outset - got.dark1 / 2, reach, got.dark);
          expect(pale.asked, name).toBeGreaterThan(150);
          expect(pale.wrong.slice(0, 3), name).toEqual([]);
          expect(dark.asked, name).toBeGreaterThan(150);
          expect(dark.wrong.slice(0, 3), name).toEqual([]);
          // And no dark line inside the pale one: the lap is under the pale line and nowhere else.
          const read = reader(got.dark);
          const inside = round(card, got.outset - got.dark1 - got.pale1 - AWAY, reach).filter(([x, y]) => read(x, y) > 0);
          // A tell's front wears a dark surround of its own inside the mark: only the strike is asked.
          if (now.form === 'live') expect(inside.length, name).toBe(0);
        }
      }
    }
  });
});

describe('the two edge lines of a danger mark: the dark line reaches under the pale line', () => {
  for (const [window, px, points] of WINDOWS) {
    for (const [name, it0] of Object.entries(MARKS)) {
      for (const [when, form] of FORMS) {
        it(`${name} ${when}, on ${window}: the dark line lies under the outer half of the pale line, all round`, () => {
          const now = { ...it0, ...form } as WorldItem;
          const card = cardOf(now);
          const got = linesOf(px, points, (sink) => hazard(now, sink));
          for (const share of HALVES) {
            const at = bare(card, got.outset - got.dark1 - (got.pale1 / 2) * share, got.outset + 0.3, got.dark);
            expect(at.asked).toBeGreaterThan(150);
            expect(at.wrong.slice(0, 3)).toEqual([]);
          }
        });
        it(`${name} ${when}, on ${window}: no bare hairline where the two lines meet`, () => {
          const now = { ...it0, ...form } as WorldItem;
          const card = cardOf(now);
          const got = linesOf(px, points, (sink) => hazard(now, sink));
          for (const hair of HAIRS) {
            const at = bare(card, got.outset - got.dark1 + hair, got.outset + 0.3, [...got.dark, ...got.pale]);
            expect(at.asked).toBeGreaterThan(150);
            expect(at.wrong.slice(0, 3)).toEqual([]);
          }
        });
      }
      it(`${name} spent, on ${window}: the dark line lies under the outer half of the pale line, and no hairline is bare`, () => {
        const card = cardOf({ ...it0, form: 'live', t: 1 } as WorldItem);
        const got = linesOf(px, points, (sink) => paintSpent(card, sink));
        for (const share of HALVES) {
          const at = bare(card, got.outset - got.dark1 - (got.pale1 / 2) * share, got.outset + 0.3, got.dark);
          expect(at.asked).toBeGreaterThan(150);
          expect(at.wrong.slice(0, 3)).toEqual([]);
        }
        for (const hair of HAIRS) expect(bare(card, got.outset - got.dark1 + hair, got.outset + 0.3, [...got.dark, ...got.pale]).wrong.slice(0, 3)).toEqual([]);
      });
    }
  }
});

// THE CUT MARK. The dev page's stone (src/world/marks/dev/sweep-lay.ts, STONE: the strip behind a stand-in
// stone on the cone's middle way, from 0.6 to 1.15 of the way to the reach, as wide as the plan's
// `boggart.lee_width_L`): its far end lies ACROSS the pale line of V1's rim, so the cut takes a part of the
// pale line's slices and none of the dark line's.
describe('the two edge lines of a danger mark through a cut: no bare floor between them', () => {
  /** The test's own, as the dev page's: where the strip begins and ends, as shares of the way to the reach. */
  const FROM = 0.6;
  const TO = 1.15;
  const WIDE = settingNumber('boggart.lee_width_L') / 2;
  /** The strip as the contract says a hole: a box by the two ends of its middle line, half its width, half its length, its way. */
  const strip = (it0: WorldItem, turn: number): NonNullable<WorldItem['hole']> => {
    const way = it0.angle + turn;
    const from = it0.size2 + (it0.size - it0.size2) * FROM;
    const to = it0.size2 + (it0.size - it0.size2) * TO;
    const mid = (from + to) / 2;
    const half = (to - from) / 2;
    const run = Math.max(half - WIDE, 0);
    const mx = it0.x + Math.cos(way) * mid;
    const my = it0.y + Math.sin(way) * mid;
    return { x: mx - Math.cos(way) * run, y: my - Math.sin(way) * run, x2: mx + Math.cos(way) * run, y2: my + Math.sin(way) * run, size: WIDE, size2: half, angle: way };
  };
  /** Whether a place lies in the strip grown by `by` (drawn in by a `by` under 0). */
  const inStrip = (h: Hole, x: number, y: number, by: number): boolean => {
    const dx = x - h.x;
    const dy = y - h.y;
    const u = dx * h.ux + dy * h.uy;
    const v = -dx * h.uy + dy * h.ux;
    return Math.abs(u) < h.half + by && Math.abs(v) < h.wide + by;
  };
  // The test's own: how far the strip is turned off the cone's middle way.
  const TURNS = [0, 0.2, -0.35] as const;
  const CUT = ["V1's fan", "V5's fan", "W2's fan with a hole"] as const;

  // EDITED with the cure of strip-end.test.ts (Dec 6, 2026): the paint is cut by the hole made longer behind an
  // end that lies between the rim's lines (hole.ts, `behind`), so the stone's far end no longer takes the
  // pale line and leaves the dark one whole. The guard holds what is left to ask: the rules' own strip still
  // ends between the two lines, and the paint is cut through both; the band is asked beside the strip's sides.
  it("a guard: on V1 the stone's own far end lies in the pale line, and the cut takes both lines behind it", () => {
    const [, px, points] = WINDOWS[1]!;
    const it0 = { ...MARKS["V1's fan"]!, form: 'tell', t: 0.3 } as WorldItem;
    const hole = strip(it0, 0);
    const got = linesOf(px, points, (sink) => hazard({ ...it0, hole } as WorldItem, sink));
    const rim = it0.size + got.outset - got.dark1;
    const end = it0.size2 + (it0.size - it0.size2) * TO;
    expect(end).toBeGreaterThan(rim - got.pale1);
    expect(end).toBeLessThan(rim);
    const x = it0.x + Math.cos(it0.angle) * (rim - got.pale1 / 8);
    const y = it0.y + Math.sin(it0.angle) * (rim - got.pale1 / 8);
    const xd = it0.x + Math.cos(it0.angle) * (rim + got.dark1 / 2);
    const yd = it0.y + Math.sin(it0.angle) * (rim + got.dark1 / 2);
    expect(got.pale.filter((p) => reader([p])(x, y) > 0).map((p) => p.shape)).toEqual([]);
    expect(got.dark.filter((p) => reader([p])(xd, yd) > 0).map((p) => p.shape)).toEqual([]);
    // And beside the strip's side, a line's width off it, both lines stand.
    const off = WIDE + got.pale1;
    const sx = -Math.sin(it0.angle) * off;
    const sy = Math.cos(it0.angle) * off;
    const far = Math.sqrt((rim - got.pale1 / 2) ** 2 - off ** 2);
    const farDark = Math.sqrt((rim + got.dark1 / 2) ** 2 - off ** 2);
    expect(reader(got.pale)(it0.x + Math.cos(it0.angle) * far + sx, it0.y + Math.sin(it0.angle) * far + sy)).toBeGreaterThan(0);
    expect(reader(got.dark)(it0.x + Math.cos(it0.angle) * farDark + sx, it0.y + Math.sin(it0.angle) * farDark + sy)).toBeGreaterThan(0);
  });
  for (const [window, px, points] of WINDOWS) {
    for (const name of CUT) {
      for (const [when, form] of FORMS) {
        it(`${name} ${when} with the stone, on ${window}: every place of the two lines' band that the stone leaves lies under a line`, () => {
          const it0 = { ...MARKS[name]!, ...form } as WorldItem;
          const card = cardOf(it0);
          let asked = 0;
          const wrong: string[] = [];
          for (const turn of TURNS) {
            const said = strip(it0, turn);
            const got = linesOf(px, points, (sink) => hazard({ ...it0, hole: said } as WorldItem, sink));
            // The strip as the paint is cut by it: longer behind an end that lies between the rim's lines
            // (hole.ts, `behind`; strip-end.test.ts holds where it may be).
            const hole = behind(holeOf({ ...it0, hole: said } as WorldItem)!, card, got.outset);
            const read = reader([...got.dark, ...got.pale]);
            // From the pale line's middle out to the dark line's, in steps of a quarter of the pale line's
            // own slack off its circle (STRIP.rimOff).
            // The first step is half a step: no place is asked on the line where the two meet, which is
            // either's by the rounding of a sum.
            const fine = (got.pale1 * STRIP.rimOff) / 4;
            for (let far = got.outset - got.dark1 - got.pale1 / 2 + fine / 2; far <= got.outset - got.dark1 / 2; far += fine) {
              for (const [x, y] of round(card, far, got.outset + 0.3)) {
                if (inStrip(hole, x, y, AWAY)) continue;
                asked++;
                if (read(x, y) === 0) wrong.push(`${x.toFixed(4)}, ${y.toFixed(4)}, ${((far - (got.outset - got.dark1)) * px).toFixed(2)} px outside the pale line's outer side, the strip turned ${turn}`);
              }
            }
          }
          expect(asked).toBeGreaterThan(3000);
          expect(wrong.slice(0, 5)).toEqual([]);
        });
      }
    }
  }
});
