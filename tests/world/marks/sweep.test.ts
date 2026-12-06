// A SWEPT CONE'S EDGE (Castellan Vane's V1 Gate Sweep and V5 Banner Reversal; the mapper's row O1474:
// "Castellan Vane's cones, lanes and rows are drawn as the generic mark"; the lead's order of Dec 6, 2026,
// 2:39 AM MT: "take the first OPEN row ... in your own area ... and begin it"; his ruling of Dec 5, 3:56 AM
// MT: "red first on a dev lay that hands the word by hand, a sheet each ... TO ME FIRST").
//
// THE PLAN (game-plan/ENEMIES-lords.md l.64, V1: "Tell: Cone, 1.25 s. A bright edge sweeps through the fill
// in the blade's direction"; l.108, V5: "A pale stripe sweeps in the opposite direction to V1"; l.113: "Stay
// out until the moving fill makes the reversal clear"; l.58: "Expect ... the arc fill to show which side he
// sweeps"; game-plan/LEAD-RULINGS.md l.361, LR274: "the band at 26.7% (m2) and 53.3% (m3) of the cone's 110
// degrees", the mark "runs linearly from 0 on tell frame 1 to 1 on the snap frame"; GAME-PLAN-settings.md
// l.136: "an angle is not changed"; l.137: "Every pale line is Bright interior motion at full strength, with
// the dark surround ... All of it lies inside the two edge lines"; l.103, Reduce Motion: "a steady
// positional step at 0%, 50% and 90% of the authored tell").
//
// THE LAW ASKED (src/world/marks/numbers.ts, SWEEP, PICK 75; sweep.ts; paint.ts):
//   A cone with no hole, in its tell, whose item carries the word of the sweep lays, in the crescent's place:
//   - ONE straight pale line at full strength in its dark surround, from the apex out to the cone's own
//     stopping place, at the tell's share of the CARD's angle from the side the blade enters at: with the
//     state's growing angle for the plain word, against it for the word `against`;
//   - with the fill asked, the core's colour at the core's strength ONCE on every place of the card's fan
//     from the entering side to the line, and on the grown strip outside the entering side from the first
//     frame; none ahead of the line, none on the far side's strip at any share of the tell;
//   - nothing outside the two edge lines; no made shape that changes as the tell runs;
//   - with the row's bit of Reduce Motion, what it lays without the bit at the last of the data's three
//     steps the tell has reached.
//   Its strike, and every mark that is no cone without a hole, are laid as without the word.
//
// Written BEFORE the painter (red first). The items carry the word by hand: no builder writes it. No picture
// is read. The cones' places and sizes are the test's own (V1's and V5's angles and reaches as the cards
// say them, l.66 and l.110) and reach no picture of the game.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { REDUCE_MOTION_BIT, SWEEP, chevronStep, paintNumbers } from '../../../src/world/marks/numbers';
import { hazard, widths } from '../../../src/world/marks/paint';
import { item, outside, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The test's own: the length of a point in L, how near two numbers are one, how far beside the line a place is asked (radians). */
const POINT_L = 1 / 96;
const EPS = 1e-6;
const BESIDE = (6 * Math.PI) / 180;
const DEG = Math.PI / 180;

interface Cone { x: number; y: number; r: number; half: number; dir: number }
const CONES: Record<string, Cone> = {
  // V1 Gate Sweep (l.66: "a 115-degree fan out to 2.6 L").
  v1: { x: 1.3, y: -0.7, r: 2.6, half: 57.5 * DEG, dir: 0.4 },
  // V5 Banner Reversal (l.110: "a 145-degree fan out to 2.5 L").
  v5: { x: -4.2, y: 3.1, r: 2.5, half: 72.5 * DEG, dir: -2.2 },
  // A narrow one, up the screen.
  thin: { x: 0.5, y: 0.25, r: 1.2, half: 20 * DEG, dir: -Math.PI / 2 + 0.1 },
};
const SHARES = [0, 0.01, 0.25, 0.5, 0.8, 0.99, 1];

const WITH = SWEEP.word;
const AGAINST = `${SWEEP.word}.${SWEEP.asAgainst}`;
const named = (word: string, look: string): string => `${word}.${look}`;

function row(c: Cone, t: number, word: string | undefined, more: Partial<WorldItem> = {}): WorldItem {
  return item('hazard', { look: 'sector.Heavy', form: 'tell', t, x: c.x, y: c.y, size: c.r, size2: 0, angle: c.dir, arc: c.half, ...(word === undefined ? {} : { mark: word }), ...more } as Partial<WorldItem>);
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

/** The parts of `it` that the same item with another word (or none) does not lay. */
function own(it: WorldItem, other: WorldItem): Part[] {
  const left = new Map<string, number>();
  for (const p of laid(other)) left.set(key(p), (left.get(key(p)) ?? 0) + 1);
  return laid(it).filter((p) => {
    const n = left.get(key(p)) ?? 0;
    if (n > 0) { left.set(key(p), n - 1); return false; }
    return true;
  });
}

/** The sweep's own parts at a share of the tell: what the plain cone of the same row does not lay. */
const swept = (c: Cone, t: number, word: string, more: Partial<WorldItem> = {}): Part[] => own(row(c, t, word, more), row(c, t, undefined, more));

const n = paintNumbers();
const w = widths(n, POINT_L, true);
const isPale = (p: Part): boolean => p.colour === n.palette.bright && Math.abs(p.alpha - 1) < EPS;
const isDark = (p: Part): boolean => p.colour === n.edge && Math.abs(p.alpha - 1) < EPS;
const isCore = (p: Part): boolean => p.colour === n.palette.core && Math.abs(p.alpha - n.coreStrength) < EPS;

/** Whether a place lies in a part (raster.ts, inPart, for the three shapes a sweep may lay and the made ones). */
function inPart(p: Part, x: number, y: number): boolean {
  const dx = x - p.x;
  const dy = y - p.y;
  const c = Math.cos(-p.rot);
  const s = Math.sin(-p.rot);
  const u = (dx * c - dy * s) / p.sx;
  const v = (dx * s + dy * c) / p.sy;
  const d = Math.hypot(u, v);
  switch (p.shape) {
    case 'box': return Math.abs(u) <= 0.5 && Math.abs(v) <= 0.5;
    case 'tri': return u >= -0.5 && u <= 0.5 && Math.abs(v) <= 0.5 * (0.5 - u);
    case 'sector': return d <= 1 && d >= p.p1 && Math.abs(Math.atan2(v, u)) <= p.p0;
    case 'annulus': return d <= 1 && d >= p.p0;
    case 'disc': case 'discBig': return d <= 1;
    case 'half': return u >= 0 && d <= 1;
    default: throw new Error(`the test reads no shape "${p.shape}"`);
  }
}
const on = (parts: Part[], x: number, y: number): number => parts.reduce((got, p) => got + (inPart(p, x, y) ? 1 : 0), 0);

/** The corners of a part, for the shapes with corners; a made round shape's rim, in points. */
function corners(p: Part): { x: number; y: number }[] {
  const unit = p.shape === 'box' ? [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]
    : p.shape === 'tri' ? [[0.5, 0], [-0.5, -0.5], [-0.5, 0.5]]
      : p.shape === 'sector' ? [[0, 0], ...Array.from({ length: 9 }, (_, i) => { const a = -p.p0 + (p.p0 * 2 * i) / 8; return [Math.cos(a), Math.sin(a)]; })]
        : null;
  if (unit === null) throw new Error(`the test reads no corners of "${p.shape}"`);
  const c = Math.cos(p.rot);
  const s = Math.sin(p.rot);
  return unit.map(([u, v]) => ({ x: p.x + u! * p.sx * c - v! * p.sy * s, y: p.y + u! * p.sx * s + v! * p.sy * c }));
}

/** The angle the edge stands at: the share of the card's angle from the entering side, the way `turn`. */
const edgeAt = (c: Cone, t: number, turn: 1 | -1): number => c.dir + turn * (-c.half + 2 * c.half * t);
const at = (c: Cone, a: number, r: number): [number, number] => [c.x + Math.cos(a) * r, c.y + Math.sin(a) * r];
const stopOf = (c: Cone): number => c.r + n.outsetL - n.coneInsetL;
const WAYS: [string, 1 | -1][] = [[WITH, 1], [AGAINST, -1]];

describe("a swept cone's edge: the words", () => {
  it('the words are the painter\'s own and no two are one', () => {
    const words = [SWEEP.word, SWEEP.asAgainst, SWEEP.asBare, SWEEP.asFilled];
    expect(new Set(words).size).toBe(words.length);
    for (const word of words) expect(word).toMatch(/^[A-Za-z]+$/);
    expect(SWEEP.sliceRad).toBeGreaterThan(0);
  });

  it('a guard against a green for nothing: the plain cone lays its crescent, and no core in its tell', () => {
    for (const c of Object.values(CONES)) {
      const plain = laid(row(c, 0.5, undefined));
      const r = ((0.25 + 0.46 * 0.5) / 0.71) * stopOf(c);
      // The crescent's middle, on the cone's own middle line.
      expect(on(plain.filter(isPale), ...at(c, c.dir, r))).toBeGreaterThan(0);
      expect(plain.filter(isCore)).toHaveLength(0);
    }
  });
});

describe("a swept cone's edge: the line", () => {
  for (const [name, c] of Object.entries(CONES)) {
    for (const [word, turn] of WAYS) {
      it(`${name}, "${word}": one pale line in its dark surround stands at the tell's share of the card's angle, from the apex to the stopping place`, () => {
        for (const t of SHARES) {
          const parts = swept(c, t, word);
          const pale = parts.filter(isPale);
          const dark = parts.filter(isDark);
          expect(pale.length, `share ${t}`).toBe(1);
          expect(dark.length, `share ${t}`).toBe(1);
          expect(pale[0]!.shape).toBe('box');
          expect(dark[0]!.shape).toBe('box');
          const a = edgeAt(c, t, turn);
          const stop = stopOf(c);
          for (const s of [0.02, 0.15, 0.5, 0.9, 0.995]) {
            expect(on(pale, ...at(c, a, s * stop)), `share ${t}, on the line at ${s}`).toBe(1);
            expect(on(dark, ...at(c, a, s * stop)), `share ${t}, its surround at ${s}`).toBe(1);
          }
          // No pale beyond the stopping place, nor beside the line.
          expect(on(pale, ...at(c, a, stop + w.pale))).toBe(0);
          for (const side of [-1, 1]) expect(on(pale, ...at(c, a + side * BESIDE, 0.5 * stop))).toBe(0);
          // The line is the rim's pale line broad, its surround that much wider at each side.
          expect(pale[0]!.sy).toBeCloseTo(w.pale, 9);
          expect(dark[0]!.sy).toBeCloseTo(w.pale + w.surround * 2, 9);
        }
      });
    }

    it(`${name}: the crescent is gone where the edge is asked`, () => {
      const r = ((0.25 + 0.46 * 0.5) / 0.71) * stopOf(c);
      const mine = laid(row(c, 0.5, WITH)).filter(isPale);
      // A place on the crescent well aside of the edge (the edge stands on the middle line at half the tell).
      expect(on(mine, ...at(c, c.dir + c.half * 0.6, r))).toBe(0);
      expect(on(mine, ...at(c, c.dir - c.half * 0.6, r))).toBe(0);
    });
  }
});

describe("a swept cone's edge: the fill behind it", () => {
  for (const [name, c] of Object.entries(CONES)) {
    for (const [word, turn] of WAYS) {
      it(`${name}, "${word}": the core once on every place from the entering side to the edge, none ahead of it`, () => {
        for (const t of SHARES) {
          const core = swept(c, t, named(word, SWEEP.asFilled)).filter(isCore);
          const head = edgeAt(c, t, turn);
          for (let deg = -c.half / DEG + 0.5; deg < c.half / DEG; deg += 1) {
            const a = c.dir + deg * DEG;
            // How far the place lies behind the edge, the way the edge goes (radians).
            const behind = turn * (head - a);
            if (Math.abs(behind) < 1 * DEG) continue;
            for (const s of [0.1, 0.45, 0.8, 0.999]) {
              const got = on(core, ...at(c, a, s * c.r));
              expect(got, `share ${t}, ${deg.toFixed(1)} degrees, at ${s}`).toBe(behind > 0 ? 1 : 0);
            }
          }
        }
      });

      it(`${name}, "${word}": the strip outside the entering side is filled from the first frame, the far side's at no share of the tell`, () => {
        const under = n.outsetL - w.dark - w.pale / 2;
        for (const t of SHARES) {
          const core = swept(c, t, named(word, SWEEP.asFilled)).filter(isCore);
          for (const s of [0.2, 0.5, 0.9]) {
            for (const side of [-1, 1] as const) {
              const e = c.dir + side * c.half;
              const out = e + side * (Math.PI / 2);
              const x = c.x + Math.cos(e) * s * c.r + Math.cos(out) * (under / 2);
              const y = c.y + Math.sin(e) * s * c.r + Math.sin(out) * (under / 2);
              // The entering side is the one the edge starts from.
              expect(on(core, x, y), `share ${t}, side ${side}, at ${s}`).toBe(side === -turn ? 1 : 0);
            }
          }
        }
      });

      it(`${name}, "${word}": no place wears the core twice`, () => {
        for (const t of [0, 0.37, 1]) {
          const core = swept(c, t, named(word, SWEEP.asFilled)).filter(isCore);
          expect(core.length).toBeGreaterThan(0);
          const reach = c.r + n.outsetL;
          // Places off every seam: an odd step and an odd start.
          for (let y = c.y - reach + 0.0137; y <= c.y + reach; y += 0.0531) {
            for (let x = c.x - reach + 0.0071; x <= c.x + reach; x += 0.0531) expect(on(core, x, y)).toBeLessThanOrEqual(1);
          }
        }
      });
    }

    it(`${name}: the look asked bare lays the edge alone, and the plain word wears the look the lever names`, () => {
      for (const t of SHARES) {
        const bare = swept(c, t, named(WITH, SWEEP.asBare));
        const filled = swept(c, t, named(WITH, SWEEP.asFilled));
        expect(bare.filter(isCore)).toHaveLength(0);
        expect(bare.filter(isPale).map(key)).toEqual(filled.filter(isPale).map(key));
        expect(bare.filter(isDark).map(key)).toEqual(filled.filter(isDark).map(key));
        expect(swept(c, t, WITH).map(key)).toEqual((SWEEP.filled ? filled : bare).map(key));
      }
    });
  }
});

describe("a swept cone's edge: where it may lie and what it is made of", () => {
  for (const [name, c] of Object.entries(CONES)) {
    it(`${name}: nothing of it lies outside the two edge lines`, () => {
      const card = { kind: 'wedge' as const, x: c.x, y: c.y, r: c.r, hole: 0, dir: c.dir, half: c.half };
      const under = n.outsetL - w.dark - w.pale / 2;
      const inside = n.outsetL - w.dark - w.pale;
      for (const [word] of WAYS) {
        for (const t of SHARES) {
          for (const p of swept(c, t, named(word, SWEEP.asFilled))) {
            // What is translucent ends under the middle of the pale edge; a line lies inside both edges.
            const most = isCore(p) ? under : inside;
            for (const q of corners(p)) expect(outside(card, q.x, q.y), `share ${t}, a ${p.shape}`).toBeLessThanOrEqual(most + EPS);
          }
        }
      }
    });

    it(`${name}: no made shape changes as the tell runs`, () => {
      const madeAt = (t: number): string[] => swept(c, t, named(WITH, SWEEP.asFilled)).filter((p) => p.shape === 'sector' || p.shape === 'annulus').map((p) => `${p.shape} ${p.p0.toFixed(9)} ${p.p1.toFixed(9)}`).sort();
      const first = madeAt(0);
      for (const t of SHARES) expect(madeAt(t), `share ${t}`).toEqual(first);
    });
  }
});

describe("a swept cone's edge: Reduce Motion, the strike, and the marks that are no such cone", () => {
  it('with the bit it stands at the last of the data\'s steps the tell has reached', () => {
    for (const c of Object.values(CONES)) {
      for (const [word] of WAYS) {
        for (const t of [0, 0.2, 0.49, 0.5, 0.7, 0.89, 0.9, 0.99]) {
          const stepped = swept(c, t, word, { flags: REDUCE_MOTION_BIT });
          const smooth = swept(c, chevronStep(t), word);
          expect(stepped.length).toBeGreaterThan(0);
          expect(stepped.map(key)).toEqual(smooth.map(key));
        }
      }
    }
  });

  it('the strike is laid as without the word', () => {
    for (const c of Object.values(CONES)) {
      for (const word of [WITH, AGAINST, named(WITH, SWEEP.asBare)]) {
        expect(laid(row(c, 1, word, { form: 'live' })).map(key)).toEqual(laid(row(c, 1, undefined, { form: 'live' })).map(key));
      }
    }
  });

  it('a cone with a hole, a round mark and a ring are laid as without the word', () => {
    const others: Partial<WorldItem>[] = [
      { look: 'sector.Heavy', size: 4, size2: 1.6, angle: 1, arc: 0.9 },
      { look: 'circle.Heavy', size: 2 },
      { look: 'ring.Hit', size: 2.5, size2: 1.2 },
      // A cone wider than a half turn is no pie (shapes.ts, wedgeBuild).
      { look: 'sector.Heavy', size: 3, size2: 0, angle: 0.2, arc: 2.2 },
    ];
    for (const more of others) {
      const plain = item('hazard', { form: 'tell', t: 0.4, x: 1, y: 2, ...more } as Partial<WorldItem>);
      expect(laid({ ...plain, mark: WITH } as WorldItem).map(key)).toEqual(laid(plain).map(key));
    }
  });

  it('it never throws, whatever the numbers', () => {
    const c = CONES.v1!;
    for (const more of [{ t: Number.NaN }, { t: -3 }, { t: 7 }, { arc: 0 }, { arc: Number.NaN }, { size: 0 }, { size: -1 }, { size: Number.NaN }, { angle: Number.NaN }, { mark: `${SWEEP.word}.` }, { mark: `${SWEEP.word}.nothing` }] as Partial<WorldItem>[]) {
      expect(() => laid(row(c, 0.5, WITH, more))).not.toThrow();
    }
  });
});
