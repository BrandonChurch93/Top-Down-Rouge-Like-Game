// THE END OF A HOLE'S STRIP IN A MARK'S RIM (the T-joins row; the lead's word of Dec 6, 2026, 6:57 PM MT:
// "NEXT, red first: the side line of the T-join at the rim and the closing wedge, as you name them. The
// crescent of dark line beyond the far end of the stone is listed with that row"). This file: the side line
// and the crescent. The closing wedge is a file of its own.
//
// THE FAULTS (MEASURED on held dev stills of Dec 6, 2026, a software GPU, head cb0f658c; on a real one
// UNKNOWN), with the dev page's stone (src/world/marks/dev/sweep-lay.ts, STONE: the strip behind a stand-in
// stone on the cone's middle way, from 0.6 to 1.15 of the way to the reach):
//   (a) THE CRESCENT. The strip's far end lies beyond the fan's reach and INSIDE the paint's growth, between
//       the rim's two lines: beyond it a crescent of the dark line stands alone, the pale line thinning to
//       single pixels at its two ends, and the ivory side lines stop at the strip's end, short of the rim's
//       outer side.
//   (b) THE SIDE LINE'S END. hole.ts, sideLines, ends each ivory line square, where the hole's SIDE leaves
//       the paint. The line lies inside the hole, `pale` wide: where the rim crosses it aslant, its inner
//       edge ends short of the rim's outer side or pokes past it (STATED from the lines' numbers: about a
//       pixel on the stone of the dev page, more on a strip turned off the middle way).
//
// THE LAW:
//   (1) NOTHING OF A MARK STANDS BEHIND A HOLE'S END THAT LIES OUTSIDE THE CARD. Where the far end of the
//       hole lies beyond the card's own shape and the nearest danger to every painted place behind it is
//       ground the hole itself takes, the growth of the paint behind that end is not laid: no line, no wash,
//       no core. PICK (game-plan/boss-cards/LA7-gloaming-glade.md l.53: "left unfilled behind it ... the
//       strip runs from the stone's far side to the toadstool ring": the plan's strip never ends inside a
//       mark's paint, and behind a hole no danger is left for the growth to mark). To undo: `behind` in
//       src/world/marks/hole.ts and its call in paint.ts, cutsOf.
//   (2) NEVER LESS (the manager's BUILD-57: "NO PART OF A DANGER MARK IS HIDDEN"): a hole that ends INSIDE
//       the card, and a hole that lies beside the card in its growth, take nothing more than their own
//       rectangle: what the uncut mark lays behind and beside them stands.
//   (3) THE IVORY LINE ENDS WITH THE PAINT. Every place of the band `pale` wide inside a long side, from the
//       hole's near end on, that lies in the mark's paint is ivory, and no place of it beyond the paint is.
//
// NOT ASKED, AND SAID: the hole's near end (the stone itself stands there); a hole whose far end lies in the
// growth with danger of the card ahead of it (a ring's middle): it is left as it is, never less.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { paintNumbers, STRIP } from '../../../src/world/marks/numbers';
import { cardOf, hazard, widths } from '../../../src/world/marks/paint';
import { READ_LIMIT_MS } from './limits';
import { item, outside, reader, recorder, type Part } from './raster';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const DEG = Math.PI / 180;
const n = paintNumbers();
// The test's own: the device pixels an L and the device pixels a point of the two windows the fault was
// found in (STATED: the dev stills' FACTS.json, `pxPerL`, the computer and the upright phone).
const WINDOWS: [string, number, number][] = [['the computer', 106.66666666666667, 1], ['the upright phone', 128.5889229720473, 3]];
// The test's own lengths, in L: how far from a side of the strip, or from the paint's end, a place must lie
// to be asked; how close the places asked lie.
const AWAY = 0.004;
const STEP = 0.011;
const AT = { x: 10.3, y: 8.1 } as const;
const MARKS: Record<string, WorldItem> = {
  // V1 Gate Sweep (game-plan/ENEMIES-lords.md l.66: "a 115-degree fan out to 2.6 L").
  "V1's fan": item('hazard', { look: 'sector.Heavy', ...AT, size: 2.6, angle: 0.4, arc: 57.5 * DEG }),
  // V5 Banner Reversal (l.110: "a 145-degree fan out to 2.5 L").
  "V5's fan": item('hazard', { look: 'sector.Heavy', ...AT, size: 2.5, angle: -2.2, arc: 72.5 * DEG }),
  // W2 Crooked Axe (l.153: "the outer 1.05 L to 2.5 L of a 100-degree sweep").
  "W2's fan with a hole": item('hazard', { look: 'sector.Heavy', ...AT, size: 2.5, size2: 1.05, angle: 2.3, arc: 50 * DEG }),
};
const FORMS: [string, Partial<WorldItem>][] = [['in its tell', { form: 'tell', t: 0.3 }], ['in its strike', { form: 'live', t: 1 }]];
/** The test's own, as the dev page's: where the strip begins and ends, as shares of the way to the reach; and an end inside the fan. */
const FROM = 0.6;
const TO = 1.15;
const TO_INSIDE = 0.85;
const WIDE = settingNumber('boggart.lee_width_L') / 2;
// The test's own: how far the strip is turned off the cone's middle way.
const TURNS = [0, 0.2, -0.35] as const;

type Hole = NonNullable<WorldItem['hole']>;
/** A strip as the contract says a hole: a box by the two ends of its middle line, half its width, half its length, its way. */
function box(x: number, y: number, way: number, from: number, to: number): Hole {
  const mid = (from + to) / 2;
  const half = (to - from) / 2;
  const run = Math.max(half - WIDE, 0);
  const mx = x + Math.cos(way) * mid;
  const my = y + Math.sin(way) * mid;
  return { x: mx - Math.cos(way) * run, y: my - Math.sin(way) * run, x2: mx + Math.cos(way) * run, y2: my + Math.sin(way) * run, size: WIDE, size2: half, angle: way };
}
/** The strip behind the dev page's stone on a fan, turned off its middle way. */
function strip(it0: WorldItem, turn: number, to = TO): Hole {
  return box(it0.x, it0.y, it0.angle + turn, it0.size2 + (it0.size - it0.size2) * FROM, it0.size2 + (it0.size - it0.size2) * to);
}
/** A place of the strip's own frame: `along` from its middle on its way, `across` to its left. */
function at(h: Hole, along: number, across: number): [number, number] {
  const ux = Math.cos(h.angle);
  const uy = Math.sin(h.angle);
  return [(h.x + h.x2) / 2 + ux * along - uy * across, (h.y + h.y2) / 2 + uy * along + ux * across];
}

interface Laid { ivory: Part[]; mark: Part[]; pale: number; outset: number }
/** What a painter laid, on a window: the strip's ivory line, and all else (the wash too). */
function laid(px: number, points: number, it0: WorldItem): Laid {
  const rec = recorder(points / px, 0);
  const washes: Part[] = [];
  const sink = rec.sink as { -readonly [K in keyof WorldSink]: WorldSink[K] };
  sink.wash = (shape, x, y, sx, sy, rot, colour, alpha, p0 = 0, p1 = 0) => { washes.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); };
  sink.pixelL = 1 / px;
  hazard(it0, sink);
  const ivory = rec.parts.filter((p) => p.alpha === 1 && p.colour === STRIP.line);
  return { ivory, mark: [...washes, ...rec.parts.filter((p) => !(p.alpha === 1 && p.colour === STRIP.line))], pale: widths(n, points / px, true, 1 / px).pale, outset: n.outsetL };
}

describe("the end of a hole's strip: the cases", () => {
  it("a guard: the dev page's stone ends beyond the reach of each fan and inside its paint; the end inside ends in the fan", () => {
    for (const it0 of Object.values(MARKS)) {
      const card = cardOf(it0);
      for (const turn of TURNS) {
        const far = strip(it0, turn);
        for (const across of [-WIDE / 2, 0, WIDE / 2]) {
          const out = outside(card, ...at(far, far.size2, across));
          expect(out).toBeGreaterThan(AWAY);
          expect(out).toBeLessThan(n.outsetL - AWAY);
        }
        const inside = strip(it0, turn, TO_INSIDE);
        expect(outside(card, ...at(inside, inside.size2, 0))).toBe(0);
      }
    }
  });
  it('a guard: the ivory line is the strip\'s alone, and a mark with no hole lays none', () => {
    const [, px, points] = WINDOWS[0]!;
    const it0 = { ...MARKS["V1's fan"]!, form: 'tell', t: 0.3 } as WorldItem;
    expect(laid(px, points, it0).ivory).toEqual([]);
    expect(laid(px, points, { ...it0, hole: strip(it0, 0) } as WorldItem).ivory.length).toBeGreaterThan(0);
    expect(STRIP.line).not.toBe(n.edge);
    expect(STRIP.line).not.toBe(n.palette.bright);
  });
});

describe("the end of a hole's strip: nothing of the mark stands behind an end that lies outside the card", () => {
  for (const [window, px, points] of WINDOWS) {
    for (const name of Object.keys(MARKS)) {
      for (const [when, form] of FORMS) {
        it(`${name} ${when} with the stone, on ${window}: no line, no wash and no core behind the strip's far end`, () => {
          const it0 = { ...MARKS[name]!, ...form } as WorldItem;
          let asked = 0;
          const wrong: string[] = [];
          for (const turn of TURNS) {
            const hole = strip(it0, turn);
            const read = reader(laid(px, points, { ...it0, hole } as WorldItem).mark);
            for (let t = AWAY; t <= n.outsetL + 0.1; t += STEP) {
              for (let v = -WIDE + AWAY; v <= WIDE - AWAY; v += STEP) {
                const [x, y] = at(hole, hole.size2 + t, v);
                asked++;
                if (read(x, y) !== 0) wrong.push(`${read(x, y)} at ${t.toFixed(3)} L behind the end, ${v.toFixed(3)} across, the strip turned ${turn}`);
              }
            }
          }
          expect(asked).toBeGreaterThan(20000);
          expect(wrong.slice(0, 5)).toEqual([]);
        });
      }
    }
  }
});

describe("the end of a hole's strip: never less", () => {
  /** Every place of the grid behind a strip's far end, in its own width, that the whole mark paints and the cut one does not. */
  const lost = (px: number, points: number, it0: WorldItem, hole: Hole, from: number, to: number): { asked: number; wrong: string[] } => {
    const whole = reader(laid(px, points, it0).mark);
    const cut = reader(laid(px, points, { ...it0, hole } as WorldItem).mark);
    let asked = 0;
    const wrong: string[] = [];
    for (let t = from; t <= to; t += STEP) {
      for (let v = -WIDE + AWAY; v <= WIDE - AWAY; v += STEP) {
        const [x, y] = at(hole, hole.size2 + t, v);
        if (whole(x, y) === 0) continue;
        asked++;
        if (cut(x, y) === 0) wrong.push(`bare at ${t.toFixed(3)} L behind the end, ${v.toFixed(3)} across`);
      }
    }
    return { asked, wrong };
  };
  for (const [window, px, points] of WINDOWS) {
    for (const name of Object.keys(MARKS)) {
      it(`${name} with a strip that ends inside it, on ${window}: all that the whole mark lays behind the end stands`, () => {
        for (const [, form] of FORMS) {
          const it0 = { ...MARKS[name]!, ...form } as WorldItem;
          for (const turn of TURNS) {
            // Past the lap of the cut's straight pieces (STRIP.lap of a device pixel, STRIP.lapMost at a corner).
            const got = lost(px, points, it0, strip(it0, turn, TO_INSIDE), (STRIP.lap * STRIP.lapMost) / px + AWAY, it0.size);
            expect(got.asked).toBeGreaterThan(5000);
            expect(got.wrong.slice(0, 5)).toEqual([]);
          }
        }
      });
    }
    it(`a strip beside a disk, outside it and in its growth, on ${window}: the rim behind its end stands`, () => {
      // The test's own: a disk, and a strip along its tangent whose near long side lies a little outside it.
      const disk = { ...item('hazard', { look: 'circle.Hit', ...AT, size: 2 }), form: 'tell', t: 0.3 } as WorldItem;
      const beside = 0.1;
      for (const way of [0.3, 2.9]) {
        // The strip's middle line: a tangent's way, `beside` and half the strip's width beyond the disk's rim; it ends where it stands nearest the disk.
        const off = disk.size + beside + WIDE;
        const hole = box(disk.x + Math.cos(way + Math.PI / 2) * off, disk.y + Math.sin(way + Math.PI / 2) * off, way, -1.5, 0);
        expect(outside(cardOf(disk), ...at(hole, hole.size2, -WIDE))).toBeCloseTo(beside, 6);
        const got = lost(px, points, disk, hole, (STRIP.lap * STRIP.lapMost) / px + AWAY, 1);
        expect(got.asked).toBeGreaterThan(300);
        expect(got.wrong.slice(0, 5)).toEqual([]);
      }
    });
  }
});

describe("the end of a hole's strip: the ivory line ends with the paint", () => {
  for (const [window, px, points] of WINDOWS) {
    for (const name of Object.keys(MARKS)) {
      for (const [when, form] of FORMS) {
        it(`${name} ${when} with the stone, on ${window}: the side lines run to the paint's end and not past it`, () => {
          const it0 = { ...MARKS[name]!, ...form } as WorldItem;
          const card = cardOf(it0);
          let inside = 0;
          let beyond = 0;
          const wrong: string[] = [];
          for (const turn of TURNS) {
            const hole = strip(it0, turn);
            const got = laid(px, points, { ...it0, hole } as WorldItem);
            const read = reader(got.ivory);
            for (const side of [-1, 1]) {
              // The line's band: from the side's own edge to its inner edge, a tenth of it from each.
              for (const deep of [0.1, 0.3, 0.5, 0.7, 0.9]) {
                const across = side * (WIDE - got.pale * deep);
                for (let t = -hole.size2 + AWAY; t <= hole.size2 + n.outsetL + 0.1; t += got.pale / 6) {
                  const [x, y] = at(hole, t, across);
                  const out = outside(card, x, y);
                  const c = read(x, y);
                  if (out <= got.outset - AWAY) {
                    inside++;
                    if (c === 0) wrong.push(`no ivory in the paint, ${((got.outset - out) * px).toFixed(2)} px inside its end, ${deep} of the line deep, side ${side}, the strip turned ${turn}`);
                  } else if (out >= got.outset + AWAY) {
                    beyond++;
                    if (c !== 0) wrong.push(`ivory ${((out - got.outset) * px).toFixed(2)} px beyond the paint, ${deep} of the line deep, side ${side}, the strip turned ${turn}`);
                  }
                }
              }
            }
          }
          expect(inside).toBeGreaterThan(3000);
          expect(beyond).toBeGreaterThan(300);
          expect(wrong.slice(0, 5)).toEqual([]);
        });
      }
    }
  }
});
