// THE EDGE LINES LESS THE BOXES, PIXEL BY PIXEL (the row of Dec 7, 2026: "the slivers of 1 to 3 px on tight
// bends and the single pixels along a cut side, counted in a test of my folder, red first"; the lead's word
// of 2:13 PM MT: YES; his rule of Dec 5, 2026, 2:20 AM MT: "a figure of a builders own probe is STATED until
// a test holds it"). No picture is read: the parts are asked place by place (raster.ts), at the middles of
// the device pixels of two windows.
//
// (1) THE SINGLE PIXELS ALONG A CUT SIDE. THE FAULT (STATED: dev stills of Dec 7, 2026, a software GPU; on a
//     real one UNKNOWN): while a body's box cuts a straight side of a mark, single pixels far up that side,
//     far from the body, stand a line's colour off the picture with the lines not listed, at places that
//     change with the body's step (the dots of the dev strips' edge row: 2 to 9 pieces of 40 px or fewer a
//     step on the walk over the sides).
//     THE CAUSE (STATED; no test can hold a rasteriser): the edges' listing lays the two lines over the
//     ground's own lines. A piece no box reaches is laid as it came, number for number: the same pixels as
//     the ground's line under it. Of a piece a box cuts, the stretches left whole are laid as SHORTER boxes
//     as broad as the piece: another part on the same sides, whose long sides the rasteriser rounds its own
//     way, so some pixel whose middle lies on a side is painted by the listing and not by the ground's line.
//     And the stretch is another box at every step of the body.
//     THE LAW (1): A WHOLE STRETCH OF A CUT STRAIGHT PIECE LIES INSIDE THE BARE PART OF ITS LINE AS IT CAME
//     (what of the line no later line covers: the pale line lies over a part of the dark one) BY THE LAP ON
//     EITHER SIDE ACROSS (numbers.ts, STRIP.lap of a device pixel: the lap the whole stretches already reach
//     along the line), and by no more. So where the ground's own lines lie under the listing no pixel is
//     painted in a colour the ground's lines do not paint it in, whatever the rounding; over a weapon's
//     shape each line is narrower by a quarter of a device pixel, and between the dark and the pale one a
//     quarter of a device pixel shows the weapon's look over the ground's line.
//     THE FIRST CURE WAS WRONG AND IS SAID (the rev before this law's: each stretch inside its WHOLE piece):
//     the dark stretch still lay under the pale one, and the pale one drawn in bared it: dark pixels in the
//     pale line (STATED: the dev stills of the walk over the sides, the computer, the step 0: 28 pixels pale
//     in the picture with the lines not listed and dark as built).
//     PICK (no line of the plan names a hairline of the listing; kit/FAULTS.md, "flicker or pop"): the lap.
//     To undo: lay the stretches `over` as broad as before in edge-fade.ts (fadedLine, `inside`).
//     THE FADES TOO (law 2; STATED: the same stills with the whole stretches cured, the computer, 48 steps:
//     of the pixels that stand off the picture with the lines not listed where the whole lines' listing
//     changes nothing, 321 were left of 539, 296 of them within 40 px of the knight's box, at the fades): A
//     FADE OF A CUT STRAIGHT PIECE, AND EVERY FLAT STEP OF ONE, LIES INSIDE THE BARE PART OF ITS LINE BY THE
//     LAP ON EITHER SIDE as the whole stretch beside it does. So the dark fade and the pale one share no
//     side any more by a quarter of a device pixel (the lead's word of Dec 7, 2026, 5:44 AM MT, "the dark
//     box as broad as the dark line alone, the pale box beside it, one shared straight side", is bent by
//     that much where a device pixel is said: SAID TO THE LEAD with the hand-in, his to rule).
//     A RING'S WHOLE STRETCHES AND FADES are asked since by edge-fade-ring-pixels.test.ts (law 3: they lie
//     on the ring's own corners, a box a step on the ring's own side, drawn in by the lap as here).
//     NOT ASKED, AND SAID: the shapes of a join (`tri`).
//
// (2) THE SLIVER WHERE TWO STRAIGHT RUNS OF A FADE MEET ON A BEND (edge-fade.ts, the file's head: "Two
//     straight boxes that meet on a bend lie over one another ... by a sliver beside their ends and are
//     nowhere apart (arcRun): KNOWN"). The report said "about 1 to 3 px" (STATED). COUNTED HERE: the device
//     pixels whose middle two runs of one colour lie on, how many of them hang together at one meeting, how
//     much stronger such a pixel stands than the stronger run alone, and that no pixel deep in the line is
//     left bare between two runs (the quarter of a device pixel ACROSS the line between the dark fade and
//     the pale one, which law 3 lays on a ring as law 2 does on a straight piece, is no gap between two
//     runs and is not counted as one). The ceilings are this test's own, set over what it counted on the day
//     (computer / upright phone: at most 36 / 48 pixels a lay, 11 / 15 at one meeting, on the ladder of
//     before law 3; with the runs on the ring's own corners, each end on its own line's breadth, 22 / 42
//     and 4 / 7, printed by a scratch copy of this clause on Dec 7, 2026; with the ends on the band's whole
//     breadth it was 39 / 69, over the ceiling, and was not kept): a count that grows past one is a red to
//     look at, not a law of the game. The strength is arithmetic's: two runs of the
//     strengths a and b lie together as 1 - (1 - a)(1 - b), over the stronger alone by no more than a
//     quarter of the scale.
//     NO CURE HERE: a box cannot be cut askew; a mitre would be one part more a meeting and a line, laid
//     over its neighbours by the lap, which is the sliver again. Named in the report as a fault of the kind
//     "visible seam or edge", the lead's to rule.
//
// The sizes and places here are the test's own and reach no picture of the game.
import { describe, expect, it, vi } from 'vitest';
import type { LaidBox, WorldItem, WorldSink } from '../../../src/contracts/world';
import { cardOf, paintNumbers } from '../../../src/world/marks/index';
import { ACCENT_TICKS, STRIP } from '../../../src/world/marks/numbers';
import { hazard } from '../../../src/world/marks/paint';
import { inPart, item, recorder, strengthAt, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The windows the fault was found in: device pixels to one L and device pixels to a point (STATED: the dev
// stills' FACTS.json, `pxPerL`, the computer and the upright phone; line-join.test.ts names the same).
const WINDOWS: [string, number, number][] = [['the computer', 106.66666666666667, 1], ['the upright phone', 128.5889229720473, 3]];
// The test's own: the tick a strike went live and a moment well after it; how near two numbers are one;
// half the breadth and half the height of a walking body's box (L); where a mark stands.
const LIVE_AT = 500;
const LATER = LIVE_AT + ACCENT_TICKS + 7;
const SAME = 1e-9;
// How many places after the point two ways across a line are one (L): far under the lap of either window.
const CLOSE = 7;
const BODY = { halfWide: 0.39, halfHigh: 0.26 } as const;
const AT = { x: 10.3, y: 8.1 } as const;
const LIVE: Partial<WorldItem> = { form: 'live', t: 1, liveAt: LIVE_AT };
const N = paintNumbers();

type Sink = { -readonly [K in keyof WorldSink]: WorldSink[K] };

/** The parts of the edges' listing of a mark in a window, less this box (null: none). */
function edges(mark: WorldItem, px: number, points: number, box: LaidBox | null): Part[] {
  const got = recorder(points / px, LATER);
  const sink = got.sink as Sink;
  sink.flashing = 'on';
  Object.assign(sink, { riderBox: () => box, coverBox: () => null, pixelL: 1 / px });
  hazard({ ...mark, line: true, edges: true } as WorldItem, sink);
  return got.parts;
}
const bodyAt = (x: number, y: number): LaidBox => ({ x0: x - BODY.halfWide, y0: y - BODY.halfHigh, x1: x + BODY.halfWide, y1: y + BODY.halfHigh });
const same = (a: Part, b: Part): boolean => a.shape === b.shape && a.x === b.x && a.y === b.y && a.sx === b.sx && a.sy === b.sy && a.rot === b.rot && a.colour === b.colour && a.alpha === b.alpha && a.p0 === b.p0 && a.p1 === b.p1;
const wholeBox = (p: Part): boolean => p.shape === 'box' && p.alpha === 1;

describe('a whole stretch of a cut straight piece and a fade of it lie inside the bare part of the line as it came, by the lap on either side (laws 1 and 2)', () => {
  // Marks with straight sides longer than a body: a lane, a cone, a lane with round ends.
  const MARKS: Record<string, WorldItem> = {
    'a lane with square ends': item('hazard', { look: 'capsule.Heavy', ...AT, x2: AT.x + 1.6, y2: AT.y + 0.6, size: 0.3, ...LIVE }),
    'a cone': item('hazard', { look: 'sector.Hit', ...AT, size: 1.5, angle: 0.5, arc: 0.6, ...LIVE }),
    'a lane with round ends': { ...item('hazard', { look: 'capsule.Hit', ...AT, x2: AT.x + 1.6, y2: AT.y + 0.6, size: 0.3, ...LIVE }), mark: 'boltLine' } as WorldItem,
  };
  // The test's own: where along a straight piece the body's middle stands, as shares of its length from its middle.
  const ALONG = [-0.3, -0.11, 0.07, 0.26] as const;

  /** The straight pieces of a line's colour as they came: the whole lay's boxes of it, the longest first. */
  const piecesOf = (whole: readonly Part[], colour: number): Part[] => whole.filter((p) => wholeBox(p) && p.colour === colour).sort((a, b) => Math.abs(b.sx) - Math.abs(a.sx));
  /** Where a place lies against a part: along its length and across it, from its middle (L). */
  const against = (p: Part, x: number, y: number): { along: number; across: number } => {
    const dx = x - p.x;
    const dy = y - p.y;
    return { along: dx * Math.cos(p.rot) + dy * Math.sin(p.rot), across: -dx * Math.sin(p.rot) + dy * Math.cos(p.rot) };
  };

  /**
   * The bare part of a straight piece: its two sides across, from its middle, less what the pieces of the
   * lines laid after it cover (a later piece lies along it over one of its sides, or not on it at all).
   */
  const bareOf = (side: Part, later: readonly Part[]): [number, number] => {
    let lo = -Math.abs(side.sy) / 2;
    let hi = Math.abs(side.sy) / 2;
    for (const q of later) {
      const at = against(side, q.x, q.y);
      const half = Math.abs(q.sy) / 2;
      if (Math.abs(Math.sin(side.rot - q.rot)) > SAME || at.across - half >= hi || at.across + half <= lo) continue;
      if (Math.abs(at.along) > (Math.abs(side.sx) + Math.abs(q.sx)) / 2) continue;
      if (at.across + half >= hi) hi = at.across - half;
      else if (at.across - half <= lo) lo = at.across + half;
      else throw new Error('a later line lies in the middle of an earlier one: the test knows no such mark');
    }
    return [lo, hi];
  };

  for (const [window, px, points] of WINDOWS) {
    for (const [name, mark] of Object.entries(MARKS)) {
      it(`${name}, on ${window}: every whole stretch a box leaves of a side, and every fade of it, lies inside the side's bare part by the lap on either side, and by no more`, () => {
        const lap = STRIP.lap / px;
        const whole = edges(mark, px, points, null);
        let stretches = 0;
        for (const colour of [N.edge, N.palette.bright]) {
          const pieces = piecesOf(whole, colour);
          expect(pieces.length, 'the mark has straight pieces of this colour').toBeGreaterThan(0);
          const side = pieces[0]!;
          for (const share of ALONG) {
            const cut = edges(mark, px, points, bodyAt(side.x + Math.cos(side.rot) * side.sx * share, side.y + Math.sin(side.rot) * side.sx * share));
            const bare = bareOf(side, colour === N.edge ? piecesOf(whole, N.palette.bright) : []);
            expect(bare[1] - bare[0], 'the side has a bare part broader than two laps').toBeGreaterThan(lap * 2);
            // The side itself is laid no more as it came: the box cuts it.
            expect(cut.some((p) => same(p, side)), 'the box cuts the side').toBe(false);
            let mine = 0;
            let fading = 0;
            for (const p of cut) {
              if ((p.shape !== 'box' && p.shape !== 'fade') || p.colour !== colour || whole.some((w) => same(w, p))) continue;
              // A stretch of the side: turned as the side, its middle on the side (a ring's whole stretches
              // are straight boxes too, about other middles: not asked, the file's head).
              const at = against(side, p.x, p.y);
              if (Math.abs(Math.sin(side.rot - p.rot)) > SAME || Math.abs(at.across) > Math.abs(side.sy) / 2 || Math.abs(at.along) > Math.abs(side.sx) / 2 + Math.abs(p.sx)) continue;
              const what = wholeBox(p) ? 'a whole stretch' : 'a fade';
              if (wholeBox(p)) mine++;
              else fading++;
              expect(at.across - Math.abs(p.sy) / 2, `${what} inside the bare part by the lap on the one side, and by no more`).toBeCloseTo(bare[0] + lap, CLOSE);
              expect(at.across + Math.abs(p.sy) / 2, `${what} inside the bare part by the lap on the other side, and by no more`).toBeCloseTo(bare[1] - lap, CLOSE);
            }
            expect(mine, 'the box leaves a whole stretch of the side').toBeGreaterThan(0);
            expect(fading, 'and a fade of it').toBeGreaterThan(0);
            stretches += mine;
          }
        }
        expect(stretches, 'whole stretches were asked').toBeGreaterThan(0);
      });
    }
  }

  it('a guard: with no box every piece is laid as it came, and a sink that says no device pixel lays the stretches as broad as the pieces', () => {
    const [, px, points] = WINDOWS[0]!;
    const mark = MARKS['a lane with square ends']!;
    const whole = edges(mark, px, points, null);
    const side = piecesOf(whole, N.edge)[0]!;
    // No pixel said: no lap is known, and nothing is drawn in.
    const got = recorder(points / px, LATER);
    const sink = got.sink as Sink;
    sink.flashing = 'on';
    Object.assign(sink, { riderBox: () => bodyAt(side.x, side.y), coverBox: () => null });
    hazard({ ...mark, line: true, edges: true } as WorldItem, sink);
    const stretches = got.parts.filter((p) => wholeBox(p) && p.colour === N.edge && Math.abs(Math.sin(p.rot - side.rot)) <= SAME && !whole.some((w) => same(w, p)));
    expect(stretches.length).toBeGreaterThan(0);
    for (const p of stretches) expect(Math.abs(p.sy)).toBeCloseTo(Math.abs(side.sy), 9);
  });
});

describe('the sliver where two straight runs of a fade meet on a bend: counted, pixel by pixel (KNOWN; the ceilings are the test\'s own)', () => {
  // Marks with a bend: a ring, a ring with its gap, a disk, a small disk.
  const MARKS: Record<string, WorldItem> = {
    'a ring': item('hazard', { look: 'ring.Heavy', ...AT, size: 1.5, size2: 0.6, ...LIVE }),
    'a ring with its gap': item('hazard', { look: 'sector.Heavy', ...AT, size: 2.4, size2: 1.3, angle: 2.2, arc: 2.75, ...LIVE }),
    'a disk': item('hazard', { look: 'circle.Hit', ...AT, size: 0.9, ...LIVE }),
    'a small disk': item('hazard', { look: 'circle.Hit', ...AT, size: 0.3, ...LIVE }),
  };
  // The test's own: where round the rim the body stands (radians) and how far outside it (L); how far a
  // pixel's neighbours are asked (device pixels) along the rim and across it; how near a box a bare pixel
  // is the box's own (device pixels).
  const TURNS = [0, 0.7, 2.9, 4.4] as const;
  const OFF = [0, 0.3, 0.6] as const;
  const BESIDE = 1.5;
  const DEEP = 1.2;
  const BOXES = 2;
  // The ceilings (the file's head): the most device pixels of one lay that two runs of one colour lie on,
  // and the most of them that hang together at one meeting.
  const MOST = { lay: 60, meeting: 16 } as const;
  // Arithmetic's: 1 - (1 - a)(1 - b) stands over the greater of a and b by no more than a quarter.
  const QUARTER = 1 / 4;

  const faded = (p: Part): boolean => p.shape !== 'tri' && (p.shape === 'fade' || p.alpha < 1);
  const strengthOf = (parts: readonly Part[], x: number, y: number): number => {
    let bare = 1;
    for (const p of parts) bare *= 1 - strengthAt(p, x, y);
    return 1 - bare;
  };

  interface Count { lay: number; meeting: number; over: number; bare: number; fades: number }
  /** One lay counted: the pixels two runs lie on, the greatest group of them, the greatest strength over the stronger run, the pixels left bare deep in the line. */
  function count(mark: WorldItem, px: number, points: number, turn: number, off: number): Count {
    const card = cardOf(mark);
    const rim = card.r + N.outsetL + off;
    const box = bodyAt(card.x + rim * Math.cos(turn), card.y + rim * Math.sin(turn));
    const cut = edges(mark, px, points, box);
    const whole = edges(mark, px, points, null);
    const fades = cut.filter(faded);
    const got: Count = { lay: 0, meeting: 0, over: 0, bare: 0, fades: fades.length };
    if (fades.length === 0) return got;
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (const p of fades) {
      const r = Math.hypot(p.sx, p.sy) / 2;
      x0 = Math.min(x0, p.x - r);
      x1 = Math.max(x1, p.x + r);
      y0 = Math.min(y0, p.y - r);
      y1 = Math.max(y1, p.y + r);
    }
    const twice = new Set<string>();
    for (let i = Math.floor(x0 * px); i <= Math.ceil(x1 * px); i++) {
      for (let j = Math.floor(y0 * px); j <= Math.ceil(y1 * px); j++) {
        const x = (i + 0.5) / px;
        const y = (j + 0.5) / px;
        // The runs on this pixel, a colour each: a run's flat box and its fade lie about one middle.
        const runs = new Map<number, Map<string, number>>();
        for (const p of fades) {
          if (!inPart(p, x, y)) continue;
          const mine = runs.get(p.colour) ?? new Map<string, number>();
          runs.set(p.colour, mine);
          const key = `${p.x} ${p.y} ${p.rot}`;
          mine.set(key, 1 - (1 - (mine.get(key) ?? 0)) * (1 - strengthAt(p, x, y)));
        }
        for (const mine of runs.values()) {
          if (mine.size < 2) continue;
          twice.add(`${i} ${j}`);
          const each = [...mine.values()];
          got.over = Math.max(got.over, 1 - each.reduce((a, b) => a * (1 - b), 1) - Math.max(...each));
        }
        // Bare: nothing of the cut lay where the whole line lies, off the box, a line on either side along
        // the rim and the whole line on either side across it; and nothing of the cut lay twice the lap
        // nearer the mark's middle or farther from it either (the file's head: between the dark fade and the
        // pale one a quarter of a device pixel is bare across the line, by law).
        if (strengthOf(cut, x, y) > 0 || !(strengthOf(whole, x, y) > 0)) continue;
        if (x > box.x0 - BOXES / px && x < box.x1 + BOXES / px && y > box.y0 - BOXES / px && y < box.y1 + BOXES / px) continue;
        const r = Math.hypot(x - card.x, y - card.y);
        const a = Math.atan2(y - card.y, x - card.x);
        const at = (parts: readonly Part[], far: number, way: number): number => strengthOf(parts, card.x + far * Math.cos(way), card.y + far * Math.sin(way));
        const d = BESIDE / px / r;
        const seam = (STRIP.lap * 2) / px;
        if (at(cut, r - seam, a) > 0 || at(cut, r + seam, a) > 0) continue;
        if (at(cut, r, a - d) > 0 && at(cut, r, a + d) > 0 && at(whole, r - DEEP / px, a) > 0 && at(whole, r + DEEP / px, a) > 0) got.bare++;
      }
    }
    got.lay = twice.size;
    // The pixels that hang together (eight neighbours): the greatest group.
    const left = new Set(twice);
    for (const first of twice) {
      if (!left.delete(first)) continue;
      const stack = [first];
      let n = 0;
      while (stack.length > 0) {
        const [ci, cj] = stack.pop()!.split(' ').map(Number) as [number, number];
        n++;
        for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) if (left.delete(`${ci + di} ${cj + dj}`)) stack.push(`${ci + di} ${cj + dj}`);
      }
      got.meeting = Math.max(got.meeting, n);
    }
    return got;
  }

  for (const [window, px, points] of WINDOWS) {
    it(`on ${window}: no pixel deep in a line is left bare between two runs; the pixels laid twice are no more than the ceilings, and none stands over the stronger run by more than a quarter`, () => {
      let lays = 0;
      let most = 0;
      for (const [name, mark] of Object.entries(MARKS)) {
        for (const turn of TURNS) {
          for (const off of OFF) {
            const got = count(mark, px, points, turn, off);
            if (got.fades === 0) continue;
            lays++;
            most = Math.max(most, got.lay);
            const at = `${name}, the body at ${turn} round the rim and ${off} L outside it`;
            expect(got.bare, at).toBe(0);
            expect(got.lay, at).toBeLessThanOrEqual(MOST.lay);
            expect(got.meeting, at).toBeLessThanOrEqual(MOST.meeting);
            expect(got.over, at).toBeLessThanOrEqual(QUARTER + SAME);
          }
        }
      }
      // A guard: fades were laid on most of the lays, and the sliver is there to count.
      expect(lays).toBeGreaterThan((Object.keys(MARKS).length * TURNS.length * OFF.length) / 2);
      expect(most).toBeGreaterThan(0);
    });
  }
});
