// ROW O1978 (c), THE FADE ROUND A BEND IN MORE RUNS THAN ONE (the lead's scene253 of Dec 13, 2026, 6:57 PM
// MT: "your cure of O1978 (c) that calls them: a failing test first"; his idle228 (3) of 7:50 PM MT: "a
// failing test of your own first").
//
// THE WRITTEN LINES IT ASKS FOR. src/world/marks/edge-fade.ts, the file's head, named the fault as KNOWN
// before this row's cure: "Two straight boxes that meet on a bend lie over one another, or apart, by a sliver
// beside their ends"; it names the cure there now (runOn).
// src/contracts/world.ts (WorldShape, `fadeCut` and `boxCut`, row O3598) gives the form made for its cure:
// the box "with its ends cut aslant", "for a fade that goes round a bend in more runs than one".
//
// WHAT IT ASKS: where two runs of one line's fade stand side by side on a bend, every place asked between
// their middles lies in ONE run. In two it is ground laid twice (the sliver); in none it is left bare.
//
// HOW IT FINDS TWO RUNS SIDE BY SIDE (from the parts laid alone, no number of the paint): the parts of one
// turn are one run; two runs stand side by side where the crossing of their middle lines lies in the boxes
// of both. The places asked lie on each middle line, from the part's middle toward that crossing.
//
// NOT ASKED: how strong a place is; a straight piece; the pale line; a run laid in steps end to end (a sink
// that cuts so near: row O1978 (e)); where a run meets a part that is not straight.

import { describe, expect, it, vi } from 'vitest';
import type { LaidBox, WorldItem, WorldShape, WorldSink } from '../../../src/contracts/world';
import { cardOf, paintNumbers } from '../../../src/world/marks/index';
import { ACCENT_TICKS } from '../../../src/world/marks/numbers';
import { hazard } from '../../../src/world/marks/paint';
import { inPart, item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The test's own, as tests/world/marks/edge-fade.test.ts has them for its small ring in a far view: the
// length of a point (L) and of a point in a view so far that the lines are broad against a small ring (no
// view of the game); the tick a strike went live and a moment well after it; where the mark stands and how
// big it is (L); the half side of the box on its rim (L) and the ways round at which the box stands.
const POINT_L = 1 / 80;
const FAR_POINT_L = 1 / 10;
const LIVE_AT = 500;
const LATER = LIVE_AT + ACCENT_TICKS + 7;
const AT = { x: 10.3, y: 8.1 } as const;
const SIZE = 0.3;
const BOX_HALF = 0.05;
const TURNS = [0, 0.7, 2.9, 4.4];
// How many places are asked on a middle line between a part's middle and the crossing (the test's own).
const PLACES = 64;
// The straight shapes of the seam: the box, its fade, and the two of them with ends cut aslant.
const STRAIGHT: ReadonlySet<WorldShape> = new Set<WorldShape>(['box', 'fade', 'boxCut', 'fadeCut']);
const N = paintNumbers();

type Sink = { -readonly [K in keyof WorldSink]: WorldSink[K] };

/** The straight parts of the dark edge's line of the small ring in the far view, a body's box on its rim at this way round (as tests/world/marks/edge-fade.test.ts lays it). */
function straightParts(turn: number): Part[] {
  const mark = item('hazard', { look: 'circle.Hit', ...AT, size: SIZE, form: 'live', t: 1, liveAt: LIVE_AT });
  const card = cardOf(mark);
  const rim = card.r + N.outsetL;
  const x = card.x + rim * Math.cos(turn);
  const y = card.y + rim * Math.sin(turn);
  const box: LaidBox = { x0: x - BOX_HALF, y0: y - BOX_HALF, x1: x + BOX_HALF, y1: y + BOX_HALF };
  const got = recorder(POINT_L, LATER);
  const sink = got.sink as Sink;
  sink.flashing = 'on';
  Object.assign(sink, { riderBox: () => box, coverBox: () => null, pointL: FAR_POINT_L });
  hazard({ ...mark, line: true, edges: true } as WorldItem, sink);
  return got.parts.filter((p) => p.colour === N.edge && STRAIGHT.has(p.shape));
}

interface Run { parts: Part[]; whole: boolean }

/** The runs of these parts: the parts of one turn are one run, laid whole when they all lie on one footprint (a `fade` laid turned about has its length minus). */
function runsOf(parts: readonly Part[]): Run[] {
  const by = new Map<number, Part[]>();
  for (const p of parts) by.set(p.rot, [...(by.get(p.rot) ?? []), p]);
  return [...by.values()].map((of) => {
    const first = of[0]!;
    return { parts: of, whole: of.every((p) => p.x === first.x && p.y === first.y && Math.abs(p.sx) === Math.abs(first.sx) && p.sy === first.sy) };
  });
}

/** Where the middle lines (along the length) of two parts cross; null where they run one way. */
function crossing(a: Part, b: Part): { x: number; y: number } | null {
  const ax = Math.cos(a.rot);
  const ay = Math.sin(a.rot);
  const bx = Math.cos(b.rot);
  const by = Math.sin(b.rot);
  const den = ax * by - ay * bx;
  if (den === 0) return null;
  const s = ((b.x - a.x) * by - (b.y - a.y) * bx) / den;
  return { x: a.x + ax * s, y: a.y + ay * s };
}

/** The whole box of a part: its footprint with square ends. */
const boxOf = (p: Part): Part => ({ ...p, shape: 'box', p0: 0, p1: 0 });

describe('a fade round a bend in more runs than one (row O1978 (c))', () => {
  it('two runs side by side: every place asked between their middles lies in one run, none laid twice, none left bare', () => {
    let pairs = 0;
    let twice = 0;
    let bare = 0;
    for (const turn of TURNS) {
      const runs = runsOf(straightParts(turn)).filter((r) => r.whole);
      for (let i = 0; i < runs.length; i++) {
        for (let j = i + 1; j < runs.length; j++) {
          const a = runs[i]!.parts[0]!;
          const b = runs[j]!.parts[0]!;
          const at = crossing(a, b);
          if (!at || !inPart(boxOf(a), at.x, at.y) || !inPart(boxOf(b), at.x, at.y)) continue;
          pairs++;
          for (const own of [a, b]) {
            for (let k = 0; k < PLACES; k++) {
              const share = (k + 0.5) / PLACES;
              const x = own.x + (at.x - own.x) * share;
              const y = own.y + (at.y - own.y) * share;
              const held = runs.filter((r) => r.parts.some((p) => inPart(p, x, y))).length;
              if (held > 1) twice++;
              if (held < 1) bare++;
            }
          }
        }
      }
    }
    // The premise: the far view lays runs side by side (else the law asks nothing).
    expect(pairs).toBeGreaterThan(0);
    expect({ twice, bare }).toEqual({ twice: 0, bare: 0 });
  });
});
