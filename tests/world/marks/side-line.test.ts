// THE IVORY LINE OF A SEEN STRIP ENDS AS THE MARK'S PAINT ENDS, ACROSS ITS WHOLE WIDTH (the lead's order of
// Dec 6, 2026, 6:57 PM MT: "NEXT, red first: the side line of the T-join at the rim").
//
// The plan: game-plan/boss-cards/LA7-gloaming-glade.md l.53, "The strip's edges are drawn with a thin ivory
// line, never the danger colour"; game-plan/GAME-PLAN-settings.md l.132, "Holes and safe wedges shrink by the
// same amount" (the strip is SEEN drawn in by the paint's growth: hole.ts, seenHole; hole-hurt.test.ts).
//
// THE FAULT: the line lies inside the seen strip along each long side, as wide as the mark's pale line. It was
// laid as boxes that end SQUARE where the side itself leaves the mark's paint (hole.ts, sideLines). Where the
// mark's rim crosses the strip aslant, the paint's edge crosses the line's inner edge at another place than its
// outer edge: at one end the square corner stands out of the paint on bare floor, at the other the line stops
// short of the rim and leaves a notch.
//
// THE LAW: the line is the band of its width inside the seen strip, less what lies outside the mark's paint:
//   - no place of the line lies outside the paint (the mark's own shape grown by the plan's growth);
//   - every place of that band that lies inside the paint carries the line.
// A place nearer the paint's edge than a tenth of a screen pixel is not asked.
//
// ADDED with the cure (Dec 6, 2026; no red of their own: the two ways of hole.ts, sideLines, that the game's
// four cases above do not reach), on the line laid by itself, sizes the test's own:
//   - a line broader than its stretch is long beyond the slant: the same law (the slanted corner is laid alone);
//   - a rim that grazes the line (the side itself in the paint, the line's inner edge nowhere): one box, as
//     long as the side lies in the paint, ending square, as every stretch did before.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { sideLines, type Hole as SeenHole } from '../../../src/world/marks/hole';
import type { Card, Lay } from '../../../src/world/marks/index';
import { paintNumbers, STRIP } from '../../../src/world/marks/numbers';
import { cardOf, hazard, widths } from '../../../src/world/marks/paint';
import { READ_LIMIT_MS } from './limits';
import { item, outside, reader, recorder, type Part } from './raster';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const DEG = Math.PI / 180;
const n = paintNumbers();
const g = n.outsetL;
// The test's own: the device pixels an L and the device pixels a point of the computer and of the upright
// phone (STATED: the dev stills' FACTS.json, `pxPerL`).
const WINDOWS: [string, number, number][] = [['the computer', 106.66666666666667, 1], ['the upright phone', 128.5889229720473, 3]];
// The test's own: how near the paint's edge a place is not asked, and how close the places lie, in screen pixels.
const NEAR_PX = 0.1;
const FINE_PX = 0.25;
const AT = { x: 10.3, y: 8.1 } as const;
const WIDE = settingNumber('boggart.lee_width_L') / 2;

type Hole = NonNullable<WorldItem['hole']>;
/** A box by its middle, half its length, half its width and the way of its length, as the contract says a hole. */
function holeBox(mx: number, my: number, half: number, wide: number, way: number): Hole {
  const run = Math.max(half - wide, 0);
  const ux = Math.cos(way);
  const uy = Math.sin(way);
  return { x: mx - ux * run, y: my - uy * run, x2: mx + ux * run, y2: my + uy * run, size: wide, size2: half, angle: way };
}
/** A strip from `from` to `to` away from a place along the way `way`. */
function strip(x: number, y: number, way: number, from: number, to: number, wide: number): Hole {
  const mid = (from + to) / 2;
  return holeBox(x + Math.cos(way) * mid, y + Math.sin(way) * mid, (to - from) / 2, wide, way);
}
/** A place of the strip's own frame: `along` from its middle on its way, `across` to its left. */
function at(h: Hole, along: number, across: number): [number, number] {
  const ux = Math.cos(h.angle);
  const uy = Math.sin(h.angle);
  return [(h.x + h.x2) / 2 + ux * along - uy * across, (h.y + h.y2) / 2 + uy * along + ux * across];
}

// V1 Gate Sweep (game-plan/ENEMIES-lords.md l.66: "a 115-degree fan out to 2.6 L").
const FAN = item('hazard', { look: 'sector.Heavy', ...AT, size: 2.6, angle: 0.4, arc: 57.5 * DEG });
// The plan's own kind, a band of a ring with its gap (LA7 l.49), the test's own sizes (hole-hurt.test.ts).
const BAND = item('hazard', { look: 'sector.Heavy', ...AT, size: 4.53, size2: 3.13, angle: 2, arc: Math.PI - 0.35 });
// A disk, the test's own size (hole.test.ts).
const DISK = item('hazard', { look: 'circle.Hit', ...AT, size: 3.4 });
/** The way of the fan's left side, and a place on it at a share of its reach. */
const FAN_SIDE = FAN.angle + 57.5 * DEG;
const ON_SIDE = { x: AT.x + Math.cos(FAN_SIDE) * 2.6 * 0.6, y: AT.y + Math.sin(FAN_SIDE) * 2.6 * 0.6 };

interface Case { it0: WorldItem; hole: Hole }
// Each strip is the test's own: the plan's width but for the disk's, and laid so the mark's edge crosses its long sides aslant.
const CASES: Record<string, Case> = {
  "V1's fan, a strip from inside it on out past its round rim, turned off its way": { it0: FAN, hole: strip(AT.x, AT.y, FAN.angle + 0.2, 2.6 * 0.6, 2.6 * 1.6, WIDE) },
  "V1's fan, a strip across its straight side": { it0: FAN, hole: holeBox(ON_SIDE.x, ON_SIDE.y, 2.2, WIDE, FAN_SIDE + 0.9) },
  'a band of a ring with its gap, a strip across the band, turned off its way': { it0: BAND, hole: strip(AT.x, AT.y, BAND.angle + 0.2, 1.6, 5.9, WIDE) },
  'a disk, a strip that passes its middle by': { it0: DISK, hole: holeBox(AT.x + 1.4, AT.y - 2.1, 5.5, 0.8, -1.9) },
};
const FORMS: [string, Partial<WorldItem>][] = [['in its tell', { form: 'tell', t: 0.3 }], ['in its strike', { form: 'live', t: 1 }]];

/** The strip's ivory line as a painter laid it on a window, and the width of the mark's pale line there. */
function laid(px: number, points: number, it0: WorldItem): { ivory: Part[]; pale: number } {
  const rec = recorder(points / px, 0);
  const sink = rec.sink as { -readonly [K in keyof WorldSink]: WorldSink[K] };
  sink.wash = () => {};
  sink.pixelL = 1 / px;
  hazard(it0, sink);
  return { ivory: rec.parts.filter((p) => p.alpha === 1 && p.colour === STRIP.line), pale: widths(n, points / px, true, 1 / px).pale };
}

describe("the ivory line of a seen strip's sides ends as the mark's paint ends", () => {
  for (const [window, px, points] of WINDOWS) {
    for (const [name, c] of Object.entries(CASES)) {
      for (const [when, form] of FORMS) {
        it(`${name}, ${when}, on ${window}: no place of the line outside the paint, and no place of its band inside the paint without it`, () => {
          const it0 = { ...c.it0, ...form, hole: c.hole } as WorldItem;
          const card = cardOf({ ...c.it0, ...form } as WorldItem);
          const got = laid(px, points, it0);
          expect(got.ivory.length).toBeGreaterThan(0);
          const ivory = reader(got.ivory);
          // The strip as it is seen: drawn in by the paint's growth on every side (GAME-PLAN-settings.md l.132).
          const half = c.hole.size2 - g;
          const wide = c.hole.size - g;
          const band = Math.min(got.pale, wide);
          const fine = FINE_PX / px;
          const near = NEAR_PX / px;
          const out: string[] = [];
          const short: string[] = [];
          let inside = 0;
          let beyond = 0;
          for (const side of [-1, 1]) {
            for (let v = wide - band + fine / 2; v < wide; v += fine) {
              for (let u = -half + fine / 2; u < half; u += fine) {
                const [x, y] = at(c.hole, u, side * v);
                const d = outside(card, x, y) - g;
                if (Math.abs(d) <= near) continue;
                const line = ivory(x, y) > 0;
                if (d < 0) {
                  inside++;
                  if (!line) short.push(`no line ${u.toFixed(4)} along, ${(wide - v).toFixed(4)} in from the side ${side}, ${(-d * px).toFixed(2)} px inside the paint`);
                } else {
                  beyond++;
                  if (line) out.push(`the line ${u.toFixed(4)} along, ${(wide - v).toFixed(4)} in from the side ${side}, ${(d * px).toFixed(2)} px outside the paint`);
                }
              }
            }
          }
          // The case is one whose strip runs on out of the paint: both kinds of place were asked.
          expect(inside).toBeGreaterThan(100);
          expect(beyond).toBeGreaterThan(100);
          expect(`${out.length} outside the paint; ${short.length} bare inside it: ${[...out.slice(0, 2), ...short.slice(0, 2)].join('; ')}`).toBe('0 outside the paint; 0 bare inside it: ');
        });
      }
    }
  }
});

/** The line of a hole's sides laid by itself (hole.ts, sideLines), as parts. */
function lineOf(hole: SeenHole, card: Card, grown: number, wide: number): Part[] {
  const { sink, parts } = recorder();
  const lay: Lay = (shape, x, y, sx, sy, rot, p0, p1) => sink.add(shape, x, y, sx, sy, rot, 0xffffff, 1, p0, p1);
  sideLines(lay, hole, card, grown, wide);
  return parts;
}

describe("the ivory line of a seen strip's sides: the two ways the game's cases do not reach", () => {
  // The test's own: a hole along x about the origin, and how near an edge a place is not asked.
  const hole: SeenHole = { x: 0, y: 0, ux: 1, uy: 0, half: 6, wide: 1 };
  const NEAR = 0.002;
  const FINE = 0.004;

  it('a line broader than its stretch is long beyond the slant: no place of it outside the paint, none of its band inside the paint without it', () => {
    // A thin lane across the hole's sides at half a right angle; the line seven tenths of an L broad.
    const card: Card = { kind: 'lane', x: -3, y: -3, x2: 3, y2: 3, r: 0.2, square: false };
    const grown = 0.1;
    const band = 0.7;
    const parts = lineOf(hole, card, grown, band);
    // The slanted corner alone, as two triangles, at each end of each side: no triangle runs back under a box.
    expect(parts.filter((q) => q.shape === 'box').length).toBe(2);
    expect(parts.filter((q) => q.shape === 'tri').length).toBe(8);
    const line = reader(parts);
    const wrong: string[] = [];
    let inside = 0;
    let beyond = 0;
    for (const side of [-1, 1]) {
      for (let v = hole.wide - band + FINE / 2; v < hole.wide; v += FINE) {
        for (let u = -hole.half + FINE / 2; u < hole.half; u += FINE) {
          const d = outside(card, u, side * v) - grown;
          if (Math.abs(d) <= NEAR) continue;
          const laid = line(u, side * v) > 0;
          if (d < 0) inside++;
          else beyond++;
          if (laid !== d < 0) wrong.push(`${laid ? 'the line' : 'no line'} ${u.toFixed(3)} along, ${v.toFixed(3)} across on the side ${side}, ${d.toFixed(4)} from the paint's edge`);
        }
      }
    }
    expect(inside).toBeGreaterThan(1000);
    expect(beyond).toBeGreaterThan(1000);
    expect(wrong.length, wrong.slice(0, 3).join('; ')).toBe(0);
  });

  it('a rim that grazes the line: one box as long as the side itself lies in the paint, ending square', () => {
    // A disk whose paint reaches a twentieth of an L over one side of the hole, the line a tenth broad.
    const r = 2;
    const grown = 0.5;
    const over = 0.05;
    const card: Card = { kind: 'round', x: 0.7, y: hole.wide + r + grown - over, r, hole: 0 };
    const parts = lineOf(hole, card, grown, 0.1);
    expect(parts.length).toBe(1);
    const box = parts[0]!;
    expect(box.shape).toBe('box');
    // The chord of the paint's edge along the side.
    const reach = r + grown;
    const chord = 2 * Math.sqrt(reach * reach - (reach - over) * (reach - over));
    expect(box.sx).toBeCloseTo(chord, 4);
    expect(box.sy).toBeCloseTo(0.1, 9);
    expect(box.x).toBeCloseTo(0.7, 4);
    expect(box.y).toBeCloseTo(hole.wide - 0.05, 9);
  });
});
