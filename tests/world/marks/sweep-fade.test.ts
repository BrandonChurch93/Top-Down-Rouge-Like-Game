// A SWEPT CONE'S EDGE FADES INTO THE RIM (the lead's ruling of Dec 6, 2026, 7:53 AM MT, on the sheets of the
// swept cones: "The fade of the edge's line and its surround into the rim over the last tenth of the tell:
// YES on V1, V5, W2 and A6, red first (at 300 percent the doubled rim of today reads as two lines to the end;
// with the fade it closes clean)"; his word of 6:58 AM MT: "the edge's line beside the far rim at 95 of 100
// reading as a doubled rim").
//
// THE LAW ASKED (src/world/marks/numbers.ts, SWEEP.fadeOf; sweep.ts, sweepFront), of every swept cone, with
// the state's growing angle and against it:
//   - before the tell's last share `fadeOf` the edge is two parts at full strength, its dark surround and its
//     pale line, as built;
//   - over that last share the two stand as the edge stands (one box on the other, the pale line's breadth
//     and the surround about it) and lose their strength evenly, to none at the tell's end, where no edge is
//     laid at all;
//   - the fill behind the edge is not touched: it is laid at every share, at the strength it has;
//   - with the row's bit of Reduce Motion the edge stands at the data's steps, at full strength at each
//     (GAME-PLAN-settings.md l.103: "a steady positional step at 0%, 50% and 90% of the authored tell").
//
// Written BEFORE the painter's change (red first). No picture is read. The cones' places and sizes are the
// test's own and reach no picture of the game.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { REDUCE_MOTION_BIT, SWEEP, paintNumbers } from '../../../src/world/marks/numbers';
import { hazard, widths } from '../../../src/world/marks/paint';
import { item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The share asked, read so that a tree without it is red and not broken. */
const FADE_OF = (SWEEP as unknown as { fadeOf?: number }).fadeOf ?? 0;

/** The test's own: the length of a point in L, how near two numbers are one. */
const POINT_L = 1 / 96;
const EPS = 1e-6;
const DEG = Math.PI / 180;

interface Cone { x: number; y: number; dir: number; half: number; r: number }
const CONES: Record<string, Cone> = {
  // Castellan Vane's V1 (game-plan/ENEMIES-lords.md l.64: a broad fan before him) and a narrower, longer one.
  broad: { x: 0.4, y: -0.7, dir: 2.1, half: 50 * DEG, r: 3.1 },
  narrow: { x: -1.3, y: 2.2, dir: -Math.PI / 2 + 0.3, half: 35 * DEG, r: 4.2 },
};
const WORDS = [SWEEP.word, `${SWEEP.word}.${SWEEP.asAgainst}`];

function cone(c: Cone, t: number, mark: string | undefined, more: Record<string, unknown> = {}): WorldItem {
  return item('hazard', { look: 'sector.Heavy', form: 'tell', t, x: c.x, y: c.y, size: c.r, size2: 0, angle: c.dir, arc: c.half, ...(mark === undefined ? {} : { mark }), ...more } as Partial<WorldItem>);
}
/** What the game's painter lays of an item, its wash apart. */
function laid(it: WorldItem): Part[] {
  const rec = recorder(POINT_L, 0);
  const sink = rec.sink as { -readonly [K in keyof WorldSink]: WorldSink[K] };
  sink.wash = () => {};
  hazard(it, sink);
  return rec.parts;
}
const key = (p: Part): string => [p.shape, p.x, p.y, p.sx, p.sy, p.rot, p.colour, p.alpha, p.p0, p.p1].map((v) => (typeof v === 'number' ? v.toFixed(9) : v)).join(' ');
/** The parts of `it` that `other` does not lay. */
function own(it: WorldItem, other: WorldItem): Part[] {
  const left = new Map<string, number>();
  for (const p of laid(other)) left.set(key(p), (left.get(key(p)) ?? 0) + 1);
  return laid(it).filter((p) => {
    const n = left.get(key(p)) ?? 0;
    if (n > 0) { left.set(key(p), n - 1); return false; }
    return true;
  });
}

const n = paintNumbers();
const w = widths(n, POINT_L, true);
const isCore = (p: Part): boolean => p.colour === n.palette.core;
/** What a swept cone lays that the cone with no word does not: its fill and its edge. */
const swept = (c: Cone, t: number, mark: string, more: Record<string, unknown> = {}): Part[] => own(cone(c, t, mark, more), cone(c, t, undefined, more));
const edgeOf = (c: Cone, t: number, mark: string, more: Record<string, unknown> = {}): Part[] => swept(c, t, mark, more).filter((p) => !isCore(p));
const fillOf = (c: Cone, t: number, mark: string): Part[] => swept(c, t, mark).filter(isCore);

/** The law of an edge at the strength `strength`: one dark box and one pale box on it, the line's breadth and its surround. */
function expectEdge(edge: Part[], strength: number, what: string): void {
  expect(edge, what).toHaveLength(2);
  const dark = edge.find((p) => p.colour === n.edge);
  const pale = edge.find((p) => p.colour === n.palette.bright);
  expect(dark, `${what}: the surround`).toBeDefined();
  expect(pale, `${what}: the pale line`).toBeDefined();
  for (const p of [dark!, pale!]) {
    expect(p.shape, what).toBe('box');
    expect(Math.abs(p.alpha - strength), `${what}: strength ${p.alpha}, asked ${strength}`).toBeLessThan(EPS);
  }
  expect(Math.hypot(dark!.x - pale!.x, dark!.y - pale!.y), `${what}: one on the other`).toBeLessThan(EPS);
  expect(Math.abs(dark!.rot - pale!.rot), what).toBeLessThan(EPS);
  expect(Math.abs(pale!.sy - w.pale), `${what}: the pale line's breadth`).toBeLessThan(EPS);
  expect(Math.abs(dark!.sy - (w.pale + w.surround * 2)), `${what}: the surround's breadth`).toBeLessThan(EPS);
  expect(Math.abs(dark!.sx - (pale!.sx + w.surround * 2)), `${what}: the surround's length`).toBeLessThan(EPS);
}

describe("a swept cone's edge fades into the rim over the tell's last share", () => {
  it('the share is a share: more than none, less than the whole tell', () => {
    expect(FADE_OF).toBeGreaterThan(0);
    expect(FADE_OF).toBeLessThan(1);
  });

  for (const [name, c] of Object.entries(CONES)) {
    for (const mark of WORDS) {
      it(`${name}, "${mark}": before the last share the edge stands at full strength, as built`, () => {
        for (const t of [0, 0.2, 0.5, 1 - FADE_OF - 0.01]) expectEdge(edgeOf(c, t, mark), 1, `share ${t}`);
      });

      it(`${name}, "${mark}": over the last share the edge's two parts lose their strength evenly, and it moves on as it fades`, () => {
        let last: Part | undefined;
        for (const back of [0.9, 0.75, 0.5, 0.25, 0.1]) {
          const t = 1 - FADE_OF * back;
          const edge = edgeOf(c, t, mark);
          expectEdge(edge, back, `share ${t}`);
          const pale = edge.find((p) => p.colour === n.palette.bright)!;
          if (last) expect(Math.hypot(pale.x - last.x, pale.y - last.y), `share ${t}: the edge stands still`).toBeGreaterThan(EPS);
          last = pale;
        }
      });

      it(`${name}, "${mark}": at the tell's end no edge is laid, and the fill stands`, () => {
        expect(edgeOf(c, 1, mark)).toHaveLength(0);
        expect(fillOf(c, 1, mark).length).toBeGreaterThan(0);
      });

      it(`${name}, "${mark}": the fill is not touched by the fade: laid at every share of the last tenth at the one strength it has`, () => {
        const strengths = new Set(fillOf(c, 0.5, mark).map((p) => p.alpha.toFixed(9)));
        expect(strengths.size).toBeGreaterThan(0);
        for (const back of [1, 0.9, 0.5, 0.1, 0]) {
          const fill = fillOf(c, 1 - FADE_OF * back, mark);
          expect(fill.length, `back ${back}`).toBeGreaterThan(0);
          for (const p of fill) expect(strengths.has(p.alpha.toFixed(9)), `back ${back}: a fill part at strength ${p.alpha}`).toBe(true);
        }
      });

      it(`${name}, "${mark}": with the row's bit of Reduce Motion the edge stands at full strength at every step, the last too`, () => {
        const flags = { flags: REDUCE_MOTION_BIT };
        for (const t of [0, 0.3, 0.5, 0.8, 0.9, 0.95, 0.99, 1]) expectEdge(edgeOf(c, t, mark, flags), 1, `share ${t}, stepped`);
      });
    }
  }

  it('a guard against a green for nothing: a cone with a word that is none lays nothing of the sweep', () => {
    for (const c of Object.values(CONES)) for (const t of [0.5, 0.95, 1]) expect(swept(c, t, 'no-such-word')).toHaveLength(0);
  });
});
