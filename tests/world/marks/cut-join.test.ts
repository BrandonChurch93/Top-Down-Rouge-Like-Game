// THE TRANSLUCENT LAYERS OF A CUT MARK: PIECES STILL END ON THE MIDDLE OF ANOTHER'S SIDE. THE FAULT AS IT
// STANDS (the row I named in MARKS 91 and the lead's YES of Dec 6, 2026, 9:13 PM MT: "then the T-joins of the
// unlapped translucent layers, a sheet first").
//
// THE FAULT (kit/FAULTS.md: a visible seam or edge), on the HELD stills of the dev lay with the stand-in
// stone's strip (dev/lone-px-sheet.py says the counts of a still; a software GPU, a real one UNKNOWN): single
// px in the flat paint of a cut mark that are one layer weaker, or one layer stronger, than every px round them.
//
// THE CAUSE, STATED: what a cut leaves of a piece is a shape with any corners, and the scene has no piece with
// free corners: a three-sided one is the unit `tri`, its point over the middle of its base
// (src/contracts/world.ts, WorldShape). So hole.ts lays a three-sided shape as two to four such (`triangle`:
// by the foot of a height and the middles of sides), and a foot or a middle lies on the middle of the side
// of the piece beside it. A piece at full strength and a piece of the wash are laid over their neighbours
// there (`lapped`; twice is as once). A translucent piece through `add` cannot be: twice is darker.
//
// NOT CURED HERE, and why: no laying of unit `tri`, `box` and `sector` pieces that I know shares every side
// whole for any cut shape; the cure I can name needs one word of the scene (a three-sided piece with free
// corners), asked of the lead. Until then this file HOLDS THE FAULT so that its figures are a test's:
// each clause of "the fault as it stands" turns RED when a cure lands, and is then turned round to ask none.
import { describe, expect, it, vi } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { cutSink, lessOf, type Cutter } from '../../../src/world/marks/hole';
import type { Card } from '../../../src/world/marks/index';
import { paintNumbers, STRIP } from '../../../src/world/marks/numbers';
import { cardOf, paintDanger, widths } from '../../../src/world/marks/paint';
import { READ_LIMIT_MS } from './limits';
import { item, lapOf, recorder, sidesOf, type Part } from './raster';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const DEG = Math.PI / 180;
/** The test's own: the size of a screen pixel in L on the computer's window. */
const POINT_L = 1 / 32;
const n = paintNumbers();
const w = widths(n, POINT_L, true, POINT_L);
const LAP = POINT_L * STRIP.lap;

type Wedge = Extract<Card, { kind: 'wedge' }>;
// W2 Crooked Axe (game-plan/ENEMIES-lords.md l.153: "the outer 1.05 L to 2.5 L of a 100-degree sweep"), as
// fill-join.test.ts holds it: the one cone of the three lords' cards that wears translucent layers through `add`
// as the painter lays it by its card alone (its tell's front and glow, its strike's core).
const W2: Wedge = { kind: 'wedge', x: 0.6, y: 1.1, r: 2.5, half: 50 * DEG, dir: 2.3, hole: 1.05 };
/** The test's own stand-in stone's strip: along the cone's middle way from a share of its reach to past its paint, a width to each side (L). */
const STRIP_FROM = 0.6;
const STRIP_PAST = 1;
const STRIP_WIDE = 0.2;
/** The test's own: a cone has two straight sides, and the tell's fill lays a box along each. */
const PLAIN_SIDES = 2;

function strip(card: Wedge): Cutter {
  const ux = Math.cos(card.dir);
  const uy = Math.sin(card.dir);
  const along = ux * card.x + uy * card.y;
  const across = -uy * card.x + ux * card.y;
  return lessOf([[ux, uy, along + card.r + STRIP_PAST], [-ux, -uy, -(along + card.r * STRIP_FROM)], [-uy, ux, across + STRIP_WIDE], [uy, -ux, -(across - STRIP_WIDE)]]);
}

/** The translucent pieces laid through `add`, by layer (colour and strength), of the cone in its tell or its strike, cut by the strip or plain. */
function layers(card: Wedge, live: boolean, cut: boolean): Map<string, Part[]> {
  const it0 = item('hazard', { look: 'sector.Heavy', form: live ? 'live' : 'tell', t: 0.5, x: card.x, y: card.y, size: card.r, size2: card.hole, angle: card.dir, arc: card.half });
  const rec = recorder(POINT_L, 0);
  const sink = { ...rec.sink, pixelL: POINT_L } as { -readonly [K in keyof WorldSink]: WorldSink[K] };
  sink.wash = () => {};
  paintDanger(cardOf(it0), it0.t, live, cut ? cutSink(sink as WorldSink, strip(card), w.pale * STRIP.rimOff, LAP, LAP * STRIP.lapMost) : (sink as WorldSink));
  const by = new Map<string, Part[]>();
  for (const p of rec.parts) {
    if (p.alpha >= 1) continue;
    const key = `${p.colour.toString(16)} at ${p.alpha.toFixed(3)}`;
    by.set(key, [...(by.get(key) ?? []), p]);
  }
  return by;
}

/** How many pairs of pieces lie on one line and do not share the side end for end (raster.ts, lapOf). */
function joins(parts: readonly Part[]): number {
  const all = parts.map(sidesOf);
  let pairs = 0;
  for (let a = 0; a < all.length; a++) {
    for (let b = a + 1; b < all.length; b++) {
      if (all[a]!.sides.some((s) => all[b]!.sides.some((o) => lapOf(s, o) !== null))) pairs++;
    }
  }
  return pairs;
}

describe("a cut mark's translucent layers", () => {
  for (const live of [false, true]) {
    const what = live ? 'in its strike' : 'in its tell';
    it(`a guard: W2 ${what} wears a translucent layer through add, and the strip cuts it`, () => {
      const plain = layers(W2, live, false);
      const cut = layers(W2, live, true);
      expect(plain.size).toBeGreaterThan(0);
      expect([...cut.keys()].sort()).toEqual([...plain.keys()].sort());
      for (const [key, parts] of cut) expect(parts.length, key).toBeGreaterThan(plain.get(key)!.length);
    });
    it(`W2 ${what}, plain: ${live ? 'no translucent piece ends' : "the fill's two side boxes alone end"} on the middle of another's side`, () => {
      // The tell's fill is a part of a ring and a box along each grown side (paint.ts, front): a box ends short of
      // the ring's side at both its ends. THE FAULT AS IT STANDS of the plain mark, two pairs and no more; the
      // strike and every layer of the glow share their sides whole.
      const front = `${n.palette.core.toString(16)} at ${n.coreStrength.toFixed(3)}`;
      for (const [key, parts] of layers(W2, live, false)) expect(joins(parts), key).toBe(!live && key === front ? PLAIN_SIDES : 0);
    });
    it(`THE FAULT AS IT STANDS: W2 ${what}, cut by the strip: in every translucent layer pieces end on the middle of another's side`, () => {
      const cut = layers(W2, live, true);
      const said = [...cut].map(([key, parts]) => `${key}: ${parts.length} pieces, ${joins(parts)} pairs`);
      // Turn this round when the cure lands: every layer then asks 0 pairs.
      for (const [key, parts] of cut) expect(joins(parts), `${key} of ${said.join('; ')}`).toBeGreaterThan(0);
    });
    it(`W2 ${what}, cut by the strip: no translucent piece is laid over its neighbour (twice is darker)`, () => {
      // Each piece as the cut lays it with no lap, number for number: the lap is for full strength and the wash alone.
      const it0 = item('hazard', { look: 'sector.Heavy', form: live ? 'live' : 'tell', t: 0.5, x: W2.x, y: W2.y, size: W2.r, size2: W2.hole, angle: W2.dir, arc: W2.half });
      const rec = recorder(POINT_L, 0);
      const sink = { ...rec.sink, pixelL: POINT_L } as { -readonly [K in keyof WorldSink]: WorldSink[K] };
      sink.wash = () => {};
      paintDanger(cardOf(it0), it0.t, live, cutSink(sink as WorldSink, strip(W2), w.pale * STRIP.rimOff, 0, 0));
      const bare = rec.parts.filter((p) => p.alpha < 1);
      const lapped = [...layers(W2, live, true).values()].flat();
      expect(lapped.length).toBeGreaterThan(0);
      // Number for number as written (a nought and a nought below it are one place).
      expect(JSON.stringify(lapped.map((p) => [p.shape, p.colour, p.alpha, p.x, p.y, p.sx, p.sy, p.rot, p.p0, p.p1]).sort())).toBe(JSON.stringify(bare.map((p) => [p.shape, p.colour, p.alpha, p.x, p.y, p.sx, p.sy, p.rot, p.p0, p.p1]).sort()));
    });
  }
});
