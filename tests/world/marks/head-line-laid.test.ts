// THE GROWING FILL OF A CONE: THE END OF A GROWN SIDE'S STRIP, BARE BESIDE THE HEAD'S LINE AS THE LINE IS LAID
// (the keeper's row O2708, lent by the marks' painter for its measure; found on the WHOLE mark while the cut
// marks were measured, and so told apart from them: no cut is laid here).
//
// THE FAULT (MEASURED on the painter's own parts, on the six cards below, 201 shares of the tell each, places
// 0.001 L apart along a side and 0.004 L apart across it, at 96 points to the L): paint.ts, `front`, lays a
// grown side in strips so broad "that its bare end lies under the line", and reckons the line's room by the
// TRUE circle: the head less the pale breadth and the dark surround (`hide`). The line is not laid as a circle.
// shapes.ts, arcLine, lays it in STRAIGHT pieces, each of which may lie off its circle by an eighth of the
// line's width (ARC_OFF): toward a piece's two ends the inner edge of the dark surround stands farther out
// than the true circle, by up to 0.0115 L (1.1 px) for a surround 0.092 L broad. Where a strip's end is as
// deep as the room allows, a sliver of bare wash stands between the strip's end and the dark as laid:
//   - on every card of the six, in 8 to 28 pictures of the 164 to 201 this file asks of it;
//   - up to 0.86 px along the side and 11.5 px across it, up to 11.06 px2 on the two sides of one picture;
//   - from the share where the head first stands at about 1.31 L (one box a side from there on, its end as
//     deep as the line hides) and for some 8 to 28 shares of 200 after it; on the disk with a notch at the shares
//     0.065 and 0.070 too;
//   - never deeper behind the head than `hide` (5.74 to 5.83 px of 5.86): inside the line's own band, so
//     cone-fill.test.ts, which asks the places "nearer the middle than the line's dark inner edge" by the
//     true circle, is green on it and stays so.
//
// THE PLAN: game-plan/GAME-PLAN-settings.md l.136 (a shockwave's radial fill), l.132 (the footprint is the
// card's shape grown by the outset "as a true offset with round corners"); cone-fill.test.ts, THE LAW: "behind
// the head's line ... the fill is whole".
//
// THE LAW, on the tell of a cone that wears the growing fill: of the two grown sides, every place of the
// grown shape that lies behind the head's PALE line and within the dark surround's band is under the fill or
// under a part of a line laid at full strength. The band alone is asked: what lies nearer the middle is
// cone-fill.test.ts's.
//
// NOT ASKED, AND SAID: a mark the room's wall, a fence, a wedge of the walls' shadow or a hole cuts (MEASURED
// apart, in the row's own mail: a cut bares nothing more); the fan, whose fill is a true circle's; the ring
// with a gap; the cure, which is the painter's. The cards are cone-fill.test.ts's own six, written again here
// so that neither file reads the other.
// RED FIRST: the six laws are red on the painter's head 097bf80331884f884ca2f1937b576370e4bd489c, where they
// were written; the guard is green there.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { fill, type Card, type Lay } from '../../../src/world/marks/index';
import { paintNumbers, shockShare } from '../../../src/world/marks/numbers';
import { cardOf, hazard, widths } from '../../../src/world/marks/paint';
import { READ_LIMIT_MS } from './limits';
import { inPart, item, recorder, type Part } from './raster';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const RAD = Math.PI / 180;
/** The test's own: the length of a point in L; how far apart the places are asked, along a side and across it (L). */
const POINT_L = 1 / 96;
const ALONG_STEP = 0.001;
const OFF_STEP = 0.004;
/** The test's own: how far into cone-fill.test.ts's ground, nearer the middle than the true dark edge, the band is asked (L). */
const BAND_IN = 0.004;
/** The test's own: the shares of the tell asked, the lock and the release and so many between. */
const SHARES_MOST = 200;
/** The test's own: the least places a card is asked at. */
const ASKED_LEAST = 100000;
/** The rules' tick the row goes live on, and the picture's moment, before it (the test's own). */
const LIVE_AT = 400;
const NOW = 350;

const n = paintNumbers();
const w = widths(n, POINT_L, true);
const CORE = n.palette.core;
/** What a wash and a core are grown by (paint.ts, paintDanger: to the middle of the pale edge). */
const under = n.outsetL - w.dark - w.pale / 2;
/** What the head's line hides behind the head: its pale breadth and its dark surround (paint.ts, front). */
const hide = w.pale + w.surround;

interface Cone { readonly r: number; readonly hole: number; readonly half: number; readonly dir: number; readonly x: number; readonly y: number }
const CONES: Record<string, Cone> = {
  'a small cone with a hole': { r: 1.86, hole: 0.66, half: 54.6 * RAD, dir: 4.39, x: -7.5, y: 10.6 },
  'a narrow cone with a hole': { r: 3, hole: 0.6, half: 30 * RAD, dir: 0.4, x: 3.3, y: -1.7 },
  'a broad cone with a broad hole': { r: 2.4, hole: 0.9, half: 80 * RAD, dir: -1.9, x: 10.3, y: 8.1 },
  'a cone wider than a half turn with a hole': { r: 3, hole: 1.0, half: 120 * RAD, dir: 2.6, x: 0.3, y: -0.9 },
  'a long cone with a small hole': { r: 6, hole: 0.45, half: 45 * RAD, dir: -0.6, x: 5.5, y: 3.5 },
  'a disk with a notch of 120 degrees': { r: 1.4, hole: 0, half: 120 * RAD, dir: 1.1, x: -2.2, y: 1.7 },
};

function row(c: Cone, t: number): WorldItem {
  return item('hazard', { form: 'tell', t, x: c.x, y: c.y, look: 'sector.Crushing', size: c.r, size2: c.hole, angle: c.dir, arc: c.half, mark: 'cone.front', liveAt: LIVE_AT, endAt: LIVE_AT + 60 } as Partial<WorldItem>);
}

/** What the game's painter lays of a row, its wash kept apart. */
function laid(it: WorldItem): Part[] {
  const rec = recorder(POINT_L, NOW);
  const sink = rec.sink as { -readonly [K in keyof WorldSink]: WorldSink[K] };
  sink.wash = () => {};
  hazard(it, sink);
  return rec.parts;
}

/** The card grown by `g` as the wash and the core are (shapes.ts, fill). */
function print(card: Card, g: number): Part[] {
  const { sink, parts } = recorder();
  const lay: Lay = (shape, x, y, sx, sy, rot, p0, p1) => sink.add(shape, x, y, sx, sy, rot, 0xffffff, 1, p0, p1);
  fill(lay, card, g);
  return parts;
}

/** The head of the growing fill at a share of the tell (paint.ts, front: a shockwave's fill). */
function headOf(c: Cone, t: number): number {
  return Math.min(c.r + under, shockShare(t) * (c.r + n.outsetL));
}

/** The parts that may lie over a place within `reach` of (x, y). */
function about(parts: readonly Part[], x: number, y: number, reach: number): Part[] {
  return parts.filter((p) => Math.hypot(p.x - x, p.y - y) <= reach + Math.hypot(p.sx, p.sy));
}

interface Asked { readonly asked: number; readonly pictures: number; readonly bad: string[] }

/**
 * The band of the head's dark surround on the two grown sides, at every share: the places of the grown shape
 * there that neither the fill nor a line at full strength covers, a line a picture.
 */
function band(c: Cone): Asked {
  const grown = print(cardOf(row(c, 0)), under);
  const bad: string[] = [];
  let asked = 0;
  let pictures = 0;
  for (let k = 0; k <= SHARES_MOST; k++) {
    const t = k / SHARES_MOST;
    const head = headOf(c, t);
    // Behind the head's pale line, and no nearer the middle than the true dark edge and a little.
    const far = head - w.pale;
    const near = head - hide - BAND_IN;
    if (!(near > c.hole)) continue;
    pictures++;
    // The fill, and the lines at full strength: the brightening toward the head wears the pale colour faintly.
    const cover = laid(row(c, t)).filter((p) => p.colour === CORE || p.alpha >= 1);
    let bare = 0;
    let widest = 0;
    let first = '';
    for (const side of [-1, 1]) {
      const e = c.dir + side * c.half;
      const o = e + side * (Math.PI / 2);
      const mx = c.x + Math.cos(e) * head;
      const my = c.y + Math.sin(e) * head;
      const reach = under + hide + BAND_IN;
      const over = about(cover, mx, my, reach);
      const shape = about(grown, mx, my, reach);
      for (let off = OFF_STEP / 2; off < under; off += OFF_STEP) {
        if (!(near > off)) continue;
        let run = 0;
        const from = Math.sqrt(near * near - off * off);
        const to = Math.sqrt(far * far - off * off);
        for (let along = from; along <= to; along += ALONG_STEP) {
          const x = c.x + Math.cos(e) * along + Math.cos(o) * off;
          const y = c.y + Math.sin(e) * along + Math.sin(o) * off;
          asked++;
          if (over.some((p) => inPart(p, x, y)) || !shape.some((p) => inPart(p, x, y))) continue;
          bare++;
          run++;
          if (first === '') first = `first ${along.toFixed(3)} L along the side and ${off.toFixed(3)} L off it, ${((head - Math.hypot(along, off)) / POINT_L).toFixed(2)} px behind the head`;
        }
        widest = Math.max(widest, run);
      }
    }
    if (bare > 0) bad.push(`share ${t.toFixed(3)}, the head at ${head.toFixed(3)} L: ${bare} places bare, up to ${((widest * ALONG_STEP) / POINT_L).toFixed(2)} px along; ${first}`);
  }
  return { asked, pictures, bad };
}

describe("the growing fill of a cone: a grown side's end beside the head's line as the line is laid", () => {
  it("a guard: the band asked is the line's own, and broader than a straight piece may lie off its circle", () => {
    // shapes.ts, arcLine: a piece may lie off its circle by an eighth of the line's width.
    const off = (w.pale + w.surround * 2) / 8;
    expect(hide).toBeGreaterThan(off);
    expect(hide + BAND_IN - w.pale).toBeGreaterThan(off + BAND_IN);
    expect(ALONG_STEP).toBeLessThan(off / 4);
    for (const [name, c] of Object.entries(CONES)) {
      // Every card's head crosses the reach where one box is a side: its end is then as deep as the line hides.
      expect(headOf(c, 0), name).toBeLessThan(headOf(c, 1));
      expect(headOf(c, 1), name).toBeGreaterThan(under + hide);
    }
  });
  for (const [name, c] of Object.entries(CONES)) {
    it(`${name}: in the band of the head's dark surround every place of the two grown sides is under the fill or under a line`, () => {
      const got = band(c);
      expect(got.pictures).toBeGreaterThan(SHARES_MOST / 2);
      expect(got.asked).toBeGreaterThan(ASKED_LEAST);
      expect(got.bad.slice(0, 5), `${got.bad.length} pictures of ${got.pictures}`).toEqual([]);
    });
  }
});
