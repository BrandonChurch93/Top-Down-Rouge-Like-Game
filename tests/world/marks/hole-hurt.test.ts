// A HOLED MARK IS PAINTED WHERE IT HURTS: THE HOLE SHRINKS BY THE PAINT'S GROWTH (the T-joins row, MARKS 87).
//
// THE FAULT (found Dec 6, 2026, 7:25 PM MT, on held dev stills with the dev page's stone and by reading the
// rules): a holed mark leaves the rules' box bare from side to side, 2.1 L of floor for the plan's strip
// (`boggart.lee_width_L`), where the plan says the player sees 1.16 L (`way_out_clear_L`). The rules hit a
// body that touches the whole shape and does not lie WHOLLY inside the hole (src/sim/contract/shapes.ts,
// touchesHoled): a rider whose middle stands in the bare strip nearer than his hurt circle
// (`rider_hurt_radius_L`) to a side or an end of the box IS HIT, on floor that shows no mark.
//
// THE PLAN:
//   - game-plan/GAME-PLAN-settings.md l.132: "Every floor mark that can hurt the rider is painted as the
//     card's shape grown outward by `mark_paint_outset_L` on every side ... Holes and safe wedges shrink by
//     the same amount. Where that closes a hole or a wedge (any opening narrower than 0.94 L), the footprint
//     is painted closed there and nothing is drawn to mark the opening".
//   - game-plan/boss-cards/LA7-gloaming-glade.md l.53: "left unfilled behind it, in a strip
//     `boggart.lee_width_L` = 2.1 L wide ..., 0.3 L wider than the stone on each side, so the clear floor the
//     player sees, 1.16 L, lies inside the stone's own outline ... The strip's edges are drawn with a thin
//     ivory line, never the danger colour."
//   - game-plan/LEAD-RULINGS.md LR333: "paint the truth: the floor shows the whole area in which the rider's
//     feet are in danger"; LR458 (2): "Between two damage shapes: 2.1 L (1.16 plus twice the 0.47 L paint
//     outset)".
//
// THE LAW, on the computer's and the upright phone's scale, in the tell and in the strike:
//   (1) NEVER LESS THAN HURTS: every place where the rules hit a rider's middle (the rules' own touchesHoled,
//       his hurt circle by its name) lies under the mark's danger paint.
//   (2) THE PLAN'S WIDTH: across the strip, where the mark lies to both sides of it, the bare floor is
//       `way_out_clear_L` wide: the box less the paint's growth on each side.
//   (3) NEVER MORE THAN THE PLAN'S GROWTH: no danger paint inside the box shrunk by `mark_paint_outset_L`.
//   (4) THE IVORY LINE lies along the long sides of the floor that is SEEN bare, inside it, and not along the
//       rules' box.
//   (5) A HOLE THAT CLOSES (narrower than twice the growth) is painted closed: the mark as the whole mark's,
//       and no ivory line.
// PICK (settings l.132, LA7 l.53 against the order of Dec 4, 2026, 3:17 AM MT, "nothing of the mark is painted
// inside the hole", and src/contracts/world.ts, WorldItem.hole, "the rectangle left unfilled is exactly the
// ground that is no part of what hurts"): the plan. All four sides of the box shrink, the ends too: the rules
// hit a body that lies over an end of the box as one that lies over a side.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { shapeBox, shapeHoled, touchesHoled } from '../../../src/sim/contract/index';
import type { AnyShape } from '../../../src/sim/contract/index';
import { paintNumbers, STRIP } from '../../../src/world/marks/numbers';
import { cardOf, hazard, widths } from '../../../src/world/marks/paint';
import { READ_LIMIT_MS } from './limits';
import { item, outside, reader, recorder, type Part } from './raster';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const DEG = Math.PI / 180;
const n = paintNumbers();
// The test's own: the device pixels an L and the device pixels a point of the computer and of the upright
// phone (STATED: the dev stills' FACTS.json, `pxPerL`).
const WINDOWS: [string, number, number][] = [['the computer', 106.66666666666667, 1], ['the upright phone', 128.5889229720473, 3]];
// The test's own lengths, in L: how far from an edge a place must lie to be asked; how close the places lie.
const AWAY = 0.004;
const STEP = 0.017;
const AT = { x: 10.3, y: 8.1 } as const;
const HURT = settingNumber('rider_hurt_radius_L');
const WIDE = settingNumber('boggart.lee_width_L') / 2;

interface Case { it0: WorldItem; whole: AnyShape; from: number; to: number; inside: number }
const CASES: Record<string, Case> = {
  // V1 Gate Sweep (game-plan/ENEMIES-lords.md l.66: "a 115-degree fan out to 2.6 L"): the dev page's stone,
  // from 0.6 of the reach to beyond it; `inside`: an end that lies in the fan.
  "V1's fan": {
    it0: item('hazard', { look: 'sector.Heavy', ...AT, size: 2.6, angle: 0.4, arc: 57.5 * DEG }),
    whole: { kind: 'sector', x: AT.x, y: AT.y, rInner: 0, rOuter: 2.6, dir: 0.4, halfAngle: 57.5 * DEG },
    from: 2.6 * 0.6, to: 2.6 * 1.15, inside: 2.6 * 0.85,
  },
  // The plan's own kind, a band of a ring with its gap (LA7 l.49: "Shockwave ring ... with the kit's gap ...
  // clipped by the planted stone so the strip behind it stays unfilled"): the strip crosses the band whole.
  'a band of a ring with its gap': {
    it0: item('hazard', { look: 'sector.Heavy', ...AT, size: 4.53, size2: 3.13, angle: 2, arc: Math.PI - 0.35 }),
    whole: { kind: 'sector', x: AT.x, y: AT.y, rInner: 3.13, rOuter: 4.53, dir: 2, halfAngle: Math.PI - 0.35 },
    from: 2.2, to: 5.6, inside: 4.1,
  },
};
const FORMS: [string, Partial<WorldItem>][] = [['in its tell', { form: 'tell', t: 0.3 }], ['in its strike', { form: 'live', t: 1 }]];
// The test's own: how far the strip is turned off the mark's middle way.
const TURNS = [0, 0.2] as const;

type Hole = NonNullable<WorldItem['hole']>;
interface Strip { hole: Hole; box: ReturnType<typeof shapeBox>; half: number; wide: number }
/** A strip from the mark's middle, as the rules' box and as the contract says a hole of it (the scene's model.ts, holeOf). */
function strip(c: Case, turn: number, to: number, wide = WIDE): Strip {
  const way = c.it0.angle + turn;
  const ux = Math.cos(way);
  const uy = Math.sin(way);
  const mid = (c.from + to) / 2;
  const half = (to - c.from) / 2;
  const run = Math.max(half - wide, 0);
  const mx = c.it0.x + ux * mid;
  const my = c.it0.y + uy * mid;
  return {
    hole: { x: mx - ux * run, y: my - uy * run, x2: mx + ux * run, y2: my + uy * run, size: wide, size2: half, angle: way },
    box: shapeBox(c.it0.x + ux * c.from, c.it0.y + uy * c.from, c.it0.x + ux * to, c.it0.y + uy * to, wide),
    half, wide,
  };
}
/** A place of the strip's own frame: `along` from its middle on its way, `across` to its left. */
function at(h: Hole, along: number, across: number): [number, number] {
  const ux = Math.cos(h.angle);
  const uy = Math.sin(h.angle);
  return [(h.x + h.x2) / 2 + ux * along - uy * across, (h.y + h.y2) / 2 + uy * along + ux * across];
}

interface Laid { ivory: Part[]; mark: Part[]; pale: number; lap: number }
/** What a painter laid, on a window: the strip's ivory line, and all else (the wash too). */
function laid(px: number, points: number, it0: WorldItem): Laid {
  const rec = recorder(points / px, 0);
  const washes: Part[] = [];
  const sink = rec.sink as { -readonly [K in keyof WorldSink]: WorldSink[K] };
  sink.wash = (shape, x, y, sx, sy, rot, colour, alpha, p0 = 0, p1 = 0) => { washes.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); };
  sink.pixelL = 1 / px;
  hazard(it0, sink);
  const ivory = rec.parts.filter((p) => p.alpha === 1 && p.colour === STRIP.line);
  return { ivory, mark: [...washes, ...rec.parts.filter((p) => !(p.alpha === 1 && p.colour === STRIP.line))], pale: widths(n, points / px, true, 1 / px).pale, lap: (STRIP.lap * STRIP.lapMost) / px };
}

describe('a holed mark is painted where it hurts: the names', () => {
  it("the plan's strip less the paint's growth on each side is the plan's clear floor; the hurt circle lies inside the growth", () => {
    expect(WIDE * 2 - n.outsetL * 2).toBeCloseTo(settingNumber('way_out_clear_L'), 9);
    expect(HURT).toBeGreaterThan(0);
    expect(HURT).toBeLessThan(n.outsetL);
  });
  it('a guard: each strip is one the rules spare a rider in, at its middle, and hit him in, beside its side', () => {
    for (const c of Object.values(CASES)) {
      const card = cardOf(c.it0);
      for (const turn of TURNS) {
        const s = strip(c, turn, c.to);
        const holed = shapeHoled(c.whole, s.box);
        // The station asked across the strip lies in the mark's own shape, from side to side.
        const along = (c.inside - (c.from + c.to) / 2);
        for (const across of [-s.wide, 0, s.wide]) expect(outside(card, ...at(s.hole, along, across))).toBe(0);
        const mid = at(s.hole, along, 0);
        const edge = at(s.hole, along, s.wide - HURT / 2);
        expect(touchesHoled(holed, ...mid, HURT, () => outside(card, ...mid) <= HURT)).toBe(false);
        expect(touchesHoled(holed, ...edge, HURT, () => outside(card, ...edge) <= HURT)).toBe(true);
      }
    }
  });
});

describe('a holed mark is painted where it hurts', () => {
  for (const [window, px, points] of WINDOWS) {
    for (const [name, c] of Object.entries(CASES)) {
      for (const [when, form] of FORMS) {
        const it0 = { ...c.it0, ...form } as WorldItem;
        const card = cardOf(it0);

        it(`${name} ${when} with the strip, on ${window}: every place where the rules hit a rider's middle lies under the mark's paint`, () => {
          const wrong: string[] = [];
          let asked = 0;
          for (const turn of TURNS) {
            for (const to of [c.to, c.inside]) {
              const s = strip(c, turn, to);
              const holed = shapeHoled(c.whole, s.box);
              const paint = reader(laid(px, points, { ...it0, hole: s.hole } as WorldItem).mark);
              // The hurt circle drawn in by the test's own margin: a place on the very edge of what is hit is not asked.
              const r = HURT - AWAY;
              for (let u = -s.half - n.outsetL; u <= s.half + n.outsetL; u += STEP) {
                for (let v = -s.wide - n.outsetL; v <= s.wide + n.outsetL; v += STEP) {
                  const [x, y] = at(s.hole, u, v);
                  if (!touchesHoled(holed, x, y, r, () => outside(card, x, y) <= r)) continue;
                  asked++;
                  if (!(paint(x, y) > 0)) wrong.push(`bare floor ${u.toFixed(3)} along and ${v.toFixed(3)} across the strip (half ${s.half.toFixed(3)} long, ${s.wide} wide), turned ${turn}`);
                }
              }
            }
          }
          expect(asked).toBeGreaterThan(2000);
          expect(wrong.length, wrong.slice(0, 3).join('; ')).toBe(0);
        });

        it(`${name} ${when} with the strip, on ${window}: the bare floor across the strip is the plan's clear floor wide, and the ivory line lies along it`, () => {
          for (const turn of TURNS) {
            const s = strip(c, turn, c.to);
            const got = laid(px, points, { ...it0, hole: s.hole } as WorldItem);
            const paint = reader(got.mark);
            const ivory = reader(got.ivory);
            const along = c.inside - (c.from + c.to) / 2;
            const fine = 1 / px / 4;
            let bare = 0;
            for (let v = -s.wide - n.outsetL; v <= s.wide + n.outsetL; v += fine) if (!(paint(...at(s.hole, along, v)) > 0)) bare += fine;
            expect(Math.abs(bare - settingNumber('way_out_clear_L')), `the bare floor is ${bare.toFixed(3)} L wide, turned ${turn}`).toBeLessThan(2 / px + got.lap * 2);
            for (const side of [-1, 1]) {
              // In the line's middle, inside the floor seen bare; and not along the rules' box.
              expect(ivory(...at(s.hole, along, side * (s.wide - n.outsetL - got.pale / 2))), `the line along the bare floor, side ${side}, turned ${turn}`).toBeGreaterThan(0);
              expect(ivory(...at(s.hole, along, side * (s.wide - got.pale / 2))), `no line along the rules' box, side ${side}, turned ${turn}`).toBe(0);
            }
          }
        });

        it(`${name} ${when} with the strip, on ${window}: no danger paint inside the box drawn in by the paint's growth`, () => {
          const wrong: string[] = [];
          let asked = 0;
          for (const turn of TURNS) {
            const s = strip(c, turn, c.to);
            const got = laid(px, points, { ...it0, hole: s.hole } as WorldItem);
            const paint = reader(got.mark);
            const edge = n.outsetL + got.lap + AWAY;
            for (let u = -s.half + edge; u <= s.half - edge; u += STEP) {
              for (let v = -s.wide + edge; v <= s.wide - edge; v += STEP) {
                asked++;
                if (paint(...at(s.hole, u, v)) > 0) wrong.push(`paint ${u.toFixed(3)} along and ${v.toFixed(3)} across the strip, turned ${turn}`);
              }
            }
          }
          expect(asked).toBeGreaterThan(2000);
          expect(wrong.length, wrong.slice(0, 3).join('; ')).toBe(0);
        });

        it(`${name} ${when} with a strip narrower than twice the growth, on ${window}: painted closed, as the whole mark, and no ivory line`, () => {
          // The test's own share: a strip four fifths of the growth to each side of its middle.
          const s = strip(c, 0, c.to, n.outsetL * 0.8);
          const got = laid(px, points, { ...it0, hole: s.hole } as WorldItem);
          const whole = laid(px, points, it0);
          expect(got.ivory.length).toBe(0);
          expect(got.mark.length).toBe(whole.mark.length);
          const paint = reader(got.mark);
          const along = c.inside - (c.from + c.to) / 2;
          for (let v = -s.wide; v <= s.wide; v += STEP / 4) expect(paint(...at(s.hole, along, v)), `${v.toFixed(3)} across the strip`).toBeGreaterThan(0);
        });
      }
    }
  }
});
