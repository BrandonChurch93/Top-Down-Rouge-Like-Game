// THE FOUR AURAS THAT SAY WHICH THEY ARE (MARKS 204, Dec 9, 2026; the keeper's row O1738, by the elites'
// builder's reading of the plan, Dec 6, 2026, 3:07 AM MT: "the Coven Mire-Witch's Drowned Toll aura (neutral
// 'aura', 3.00 L) is painted today as the same off-white broken ring as the Alpha Dire Wolf's howl ring").
// The contract's words (the contract builder's mail of Dec 9, 2026, 10:35 PM MT, f3aa72e1 on agent/door-cover:
// "NEUTRAL_MARK_KINDS = ['spark', 'aura', 'aura.howl', 'aura.toll', 'aura.sun', 'aura.chime', 'spot',
// 'bracket']", "markFamilyOf(word) is 'aura' for each ... Each says which aura it is and nothing of its look;
// no rule reads which"). The plan's line of each (game-plan/ENEMIES-elites.md):
//   aura.howl   l.120 "Broken warm-ivory howl ring, radius 3.20 L, pulses outward with jagged fang-notches"
//   aura.toll   l.207 "one broken bone-green aura circle (3.00 L radius)"
//   aura.sun    l.273 "Broken warm bone-gold sunburst ring, radius 3.20 L, unfolds radially around her planted staff point"
//   aura.chime  l.552 "Crisp geometric octagonal broken bone-gold aura, radius 3.40 L, unfolds from Chime Caller's shadow"
// and the plain `aura` stays the Captain's (l.43) and the War Banner's.
// HELD HERE (numbers.ts, PICK 86): each of the four is painted, as a picture of its own by what its line
// names, under the laws every aura keeps (the cue's graphite and one pale inside at full strength, inside its
// footprint, never a closed ring, nothing at its centre, clear of the radius its item tells, out over the
// tell and never back). WORKING PICTURES under the GUARD: no look is judged here, the laws alone.
// The data of this file alone is the game's with two words more, colours nobody has, so that the test sees
// which aura wears which (as aura-colour-named.test.ts does for the aura's own).
// RED FIRST (out/work/marks/a11/aura-red.log): before the painter knew the words each of them was the plain
// neutral rim in the cue's off-white.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { markFamilyOf } from '../../../src/sim/contract/marks';
import { count, item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The test's own words for the two auras with a colour of their own: no colour of the game (hoisted: the stand-in of the data below reads them).
const OWN = vi.hoisted(() => ({
  howl: { name: 'neutral_aura_howl_inner_rgb', word: '#0123AB', colour: 0x0123ab },
  toll: { name: 'neutral_aura_toll_inner_rgb', word: '#AB3210', colour: 0xab3210 },
}));

vi.mock('../../../src/data/index', async (original) => {
  const data = await original<typeof import('../../../src/data/index')>();
  const names = [OWN.howl.name, OWN.toll.name];
  const picks = {
    order: [...data.views.picks.order.filter((n) => !names.includes(n)), ...names],
    values: { ...data.views.picks.values, [OWN.howl.name]: { value: OWN.howl.word, source: 'the test\'s own' }, [OWN.toll.name]: { value: OWN.toll.word, source: 'the test\'s own' } },
  };
  return { ...data, views: { ...data.views, picks } };
});

const { AURA, AURA_CHIME, AURA_HOWL, AURA_HOWL_INNER_NAME, AURA_SUN, AURA_TOLL_INNER_NAME, CUE, NEUTRAL, paintNumbers } = await import('../../../src/world/marks/numbers');
const { AURA_WORDS, NEUTRAL_LOOK, NEUTRAL_WORDS, warning, widths } = await import('../../../src/world/marks/paint');

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

const POINT = 1 / 32;
const SAME = 1e-9;
// The test's own circle; it reaches no picture of the game.
const AT = { shape: 'circle', x: 1, y: -1, size: 3 } as const;
const of = (word: string, over: Partial<WorldItem> = {}): WorldItem => item('warning', { look: NEUTRAL_LOOK, form: 'tell', t: 0.4, ...AT, mark: word, ...over });
const paint = (it0: WorldItem): Part[] => {
  const rec = recorder(POINT, 0);
  const sink = { ...rec.sink, wash() { throw new Error('a mark that hurts nobody has no wash'); } };
  warning(it0, sink);
  return rec.parts;
};
const MOMENTS: readonly Partial<WorldItem>[] = [{ t: 0 }, { t: 0.2 }, { t: 0.6 }, { t: 1 }, { form: 'live', t: 1, liveAt: 3 }];
const WHOLE: Partial<WorldItem> = { form: 'live', t: 1, liveAt: 3 };

/** The corners of a laid part: a box's four, a triangle's three (its point, and the two ends of its base). */
function corners(p: Part): [number, number][] {
  const c = Math.cos(p.rot);
  const s = Math.sin(p.rot);
  const at = (u: number, v: number): [number, number] => [p.x + u * p.sx * c - v * p.sy * s, p.y + u * p.sx * s + v * p.sy * c];
  if (p.shape === 'tri') return [at(0.5, 0), at(-0.5, 0.5), at(-0.5, -0.5)];
  if (p.shape === 'box') return [at(0.5, 0.5), at(0.5, -0.5), at(-0.5, 0.5), at(-0.5, -0.5)];
  throw new Error(`the test reads no corners of "${p.shape}"`);
}
const off = ([x, y]: [number, number]): number => Math.hypot(x - AT.x, y - AT.y);
/** The farthest and the nearest a part comes to the circle's middle (a straight side's nearest place is asked along it). */
const far = (p: Part): number => Math.max(...corners(p).map(off));
function near(p: Part): number {
  const at = corners(p);
  let least = Infinity;
  for (let i = 0; i < at.length; i++) {
    const [ax, ay] = at[i]!;
    const [bx, by] = at[(i + 1) % at.length]!;
    for (let k = 0; k <= 16; k++) least = Math.min(least, off([ax + ((bx - ax) * k) / 16, ay + ((by - ay) * k) / 16]));
  }
  return least;
}
const reach = (parts: readonly Part[]): number => Math.max(...parts.map(far));
const inner = (parts: readonly Part[]): number => Math.min(...parts.map(near));
const paleOf = (word: string): number => (word === 'aura.howl' ? OWN.howl.colour : word === 'aura.toll' ? OWN.toll.colour : NEUTRAL.aura);
/** A picture as words, so that two can be told apart: every part's shape, place, sizes and turn, and no colour. */
const shapes = (parts: readonly Part[]): string[] => parts.map((p) => [p.shape, p.x, p.y, p.sx, p.sy, p.rot].map((v) => (typeof v === 'number' ? v.toFixed(6) : v)).join(' '));
/** How far two numbers stand apart as places on a circle of one whole: 0 where they differ by a whole number. */
const apart = (a: number, b: number): number => Math.abs((((a - b + 0.5) % 1) + 1) % 1 - 0.5);
/** The bearing of a place from the circle's middle, in turns of 0 to 1. */
const bearing = (x: number, y: number): number => ((Math.atan2(y - AT.y, x - AT.x) / (Math.PI * 2)) % 1 + 1) % 1;

describe('the four auras that say which they are: the words', () => {
  it('the painter has the four, each of the aura\'s family by the contract\'s own reading of a word, and holds them among its neutral words', () => {
    expect([...AURA_WORDS]).toEqual(['aura.howl', 'aura.toll', 'aura.sun', 'aura.chime']);
    for (const word of AURA_WORDS) {
      expect(markFamilyOf(word), word).toBe('aura');
      expect(NEUTRAL_WORDS as readonly string[], word).toContain(word);
    }
    expect(NEUTRAL_WORDS as readonly string[]).toContain('aura');
  });

  it('the names the painter reads the two colours by are the ones this test put into the data', () => {
    expect(AURA_HOWL_INNER_NAME).toBe(OWN.howl.name);
    expect(AURA_TOLL_INNER_NAME).toBe(OWN.toll.name);
    expect(NEUTRAL.auraHowl).toBe(OWN.howl.colour);
    expect(NEUTRAL.auraToll).toBe(OWN.toll.colour);
    expect(new Set([NEUTRAL.aura, NEUTRAL.inner, OWN.howl.colour, OWN.toll.colour]).size).toBeGreaterThanOrEqual(3);
  });
});

describe('the four auras that say which they are: the laws every aura keeps', () => {
  const n = paintNumbers();
  const hair = (widths(n, POINT, false).dark * CUE.widthInDarks) / 4;
  for (const word of ['aura.howl', 'aura.toll', 'aura.sun', 'aura.chime']) {
    it(`${word}: the cue's graphite and its own pale inside at full strength at every moment, the pale inside the dark, inside its footprint`, () => {
      for (const m of MOMENTS) {
        const parts = paint(of(word, m));
        expect(parts.length, `${word} at ${JSON.stringify(m)}`).toBeGreaterThan(0);
        const dark = parts.filter((p) => p.colour === NEUTRAL.outer);
        for (const p of parts) {
          expect([NEUTRAL.outer, paleOf(word)], `${word} at ${JSON.stringify(m)}`).toContain(p.colour);
          expect(p.alpha).toBe(1);
          expect(['box', 'tri']).toContain(p.shape);
          // not grown (GAME-PLAN-settings.md l.138): a chord's corners stand off the rim by less than a hair of the line
          expect(far(p), `${word} at ${JSON.stringify(m)}`).toBeLessThanOrEqual(AT.size + hair);
          if (p.colour === paleOf(word)) expect(count(dark, p.x, p.y)).toBeGreaterThan(0);
        }
        expect(parts.some((p) => p.colour === paleOf(word)), `${word} at ${JSON.stringify(m)}`).toBe(true);
        expect(dark.length).toBeGreaterThan(0);
      }
    });

    it(`${word}: nothing at its centre and never a closed ring: on every circle about the centre at least a fifth of the floor is bare`, () => {
      for (const m of MOMENTS) {
        const parts = paint(of(word, m));
        // no point at the origin (LEAD-RULINGS.md l.377, LR290 (2)): a quarter of the radius about it is bare
        expect(inner(parts), `${word} at ${JSON.stringify(m)}`).toBeGreaterThan(AT.size / 4);
        expect(count(parts, AT.x, AT.y)).toBe(0);
        const steps = 720;
        for (let k = 1; k <= 60; k++) {
          const r = (AT.size * k) / 60;
          let bare = 0;
          for (let i = 0; i < steps; i++) {
            const a = (Math.PI * 2 * i) / steps;
            if (count(parts, AT.x + Math.cos(a) * r, AT.y + Math.sin(a) * r) === 0) bare++;
          }
          expect(bare, `${word} at ${JSON.stringify(m)}, on the circle of ${r.toFixed(2)}`).toBeGreaterThan(steps / 5);
        }
      }
    });

    it(`${word}: out over the tell and never back, whole in the strike as at the tell's end`, () => {
      const STEPS = 20;
      let was = 0;
      for (let k = 0; k <= STEPS; k++) {
        const at = reach(paint(of(word, { t: k / STEPS })));
        if (k > 0) expect(at, `${word}, step ${k}`).toBeGreaterThan(was);
        was = at;
      }
      // the whole of it reaches its footprint's radius, and no further (the chime's dashes end short of the octagon's
      // corners, which lie on the rim: its own test below asks that)
      const corner = Math.hypot(Math.cos(Math.PI / AURA_CHIME.sides), Math.sin(Math.PI / AURA_CHIME.sides) * AURA_CHIME.along);
      expect(was).toBeGreaterThan((word === 'aura.chime' ? AT.size * corner : AT.size) - hair * 2);
      expect(was).toBeLessThanOrEqual(AT.size + hair);
      expect(shapes(paint(of(word, WHOLE)))).toEqual(shapes(paint(of(word, { t: 1 }))));
    });

    it(`${word}: clear of the radius its item tells (size2: the small bar of the body it stands about), from the first step`, () => {
      const wide = widths(n, POINT, false).dark * CUE.widthInDarks;
      // The radii told: one inside where the rim began before, one between that and the rim.
      for (const clear of [AT.size * AURA.from - wide * 2, (AT.size * AURA.from + AT.size) / 2]) {
        expect(clear).toBeGreaterThan(0);
        let was = 0;
        for (let k = 0; k <= 10; k++) {
          const parts = paint(of(word, { t: k / 10, size2: clear }));
          expect(parts.length, `${word}, clear of ${clear}, step ${k}: it is laid`).toBeGreaterThan(0);
          expect(inner(parts), `${word}, clear of ${clear}, step ${k}`).toBeGreaterThan(clear - SAME);
          expect(reach(parts), `${word}, clear of ${clear}, step ${k}`).toBeLessThanOrEqual(AT.size + hair);
          // never back (a rim that must begin at its radius to stand clear stands there through the tell)
          if (k > 0) expect(reach(parts), `${word}, clear of ${clear}, step ${k}: never back`).toBeGreaterThanOrEqual(was - SAME);
          was = reach(parts);
        }
      }
    });

    it(`${word} on a shape that is no whole circle (a lane): the look's own broken rim in the cue's off-white, said once`, () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      try {
        const lane = { shape: 'capsule', x2: 4, y2: 1, size: 0.4 } as const;
        const parts = paint(of(word, lane));
        expect(parts.length).toBeGreaterThan(0);
        expect(parts.some((p) => p.colour === NEUTRAL.inner)).toBe(true);
        for (const p of parts) expect([NEUTRAL.outer, NEUTRAL.inner]).toContain(p.colour);
        paint(of(word, lane));
        expect(warn).toHaveBeenCalledTimes(1);
      } finally {
        warn.mockRestore();
      }
    });
  }
});

describe('the four auras that say which they are: each a picture of its own, by what its line of the plan names', () => {
  const dark = (parts: readonly Part[]): Part[] => parts.filter((p) => p.colour === NEUTRAL.outer);

  it('no two of the five auras are the same picture; the toll\'s differs from the plain aura by its colour alone', () => {
    const words = ['aura', 'aura.howl', 'aura.toll', 'aura.sun', 'aura.chime'];
    for (const m of MOMENTS) {
      const seen = words.map((w) => paint(of(w, m)));
      for (let i = 0; i < words.length; i++) {
        for (let j = i + 1; j < words.length; j++) {
          const same = JSON.stringify(shapes(seen[i]!)) === JSON.stringify(shapes(seen[j]!)) && JSON.stringify(seen[i]!.map((p) => p.colour)) === JSON.stringify(seen[j]!.map((p) => p.colour));
          expect(same, `${words[i]} and ${words[j]} at ${JSON.stringify(m)}`).toBe(false);
        }
      }
      expect(shapes(seen[2]!), `the toll's shapes at ${JSON.stringify(m)}`).toEqual(shapes(seen[0]!));
      expect(seen[2]!.some((p) => p.colour === OWN.toll.colour)).toBe(true);
      expect(seen[0]!.some((p) => p.colour === OWN.toll.colour || p.colour === OWN.howl.colour)).toBe(false);
    }
  });

  it('aura.howl ("jagged fang-notches"): the aura\'s own segments, and in every bare notch one fang, its base on the rim, its point toward the middle, floor bare at both its sides', () => {
    for (const m of MOMENTS) {
      const plain = paint(of('aura', m));
      const parts = paint(of('aura.howl', m));
      const boxes = parts.filter((p) => p.shape === 'box');
      const fangs = dark(parts).filter((p) => p.shape === 'tri');
      // the segments are the aura's own, to the last piece
      expect(shapes(boxes), JSON.stringify(m)).toEqual(shapes(plain));
      expect(fangs.length, JSON.stringify(m)).toBe(AURA.segments);
      const rim = reach(boxes);
      const turn = 1 / AURA.segments;
      for (const f of fangs) {
        const [tip, a, b] = corners(f) as [[number, number], [number, number], [number, number]];
        // its base on the rim, its point toward the middle by the share of the rim's radius
        expect(off(a), JSON.stringify(m)).toBeGreaterThan(rim * 0.98);
        expect(off(a), JSON.stringify(m)).toBeLessThanOrEqual(AT.size + SAME);
        expect(off(b)).toBeCloseTo(off(a), 9);
        expect(off(tip), JSON.stringify(m)).toBeLessThan(off(a) - rim * AURA_HOWL.fang * 0.9);
        // on the middle bearing of a notch: the same bearing as its point's, between two segments
        const at = bearing(tip[0], tip[1]);
        const notch = ((AURA.firstDeg + AURA.segmentDeg + (360 / AURA.segments - AURA.segmentDeg) / 2) / 360) % turn;
        expect(apart((at - notch) / turn, 0), JSON.stringify(m)).toBeLessThan(1e-6);
        // floor bare at both its sides: no segment touches it
        for (const [x, y] of corners(f)) expect(count(boxes, x, y), JSON.stringify(m)).toBe(0);
        for (const s of boxes) for (const [x, y] of corners(s)) expect(count([f], x, y), JSON.stringify(m)).toBe(0);
      }
      // a fang's pale inside lies in its dark; the whole aura's fangs each have one (a fang too small for the
      // line's two colours, early in the tell, is the dark alone)
      const pale = parts.filter((p) => p.shape === 'tri' && p.colour === OWN.howl.colour);
      expect(pale.length, JSON.stringify(m)).toBeLessThanOrEqual(AURA.segments);
      if (m.t === 1) expect(pale.length, JSON.stringify(m)).toBe(AURA.segments);
      for (const p of pale) for (const [x, y] of corners(p)) expect(count(fangs, x, y), JSON.stringify(m)).toBeGreaterThan(0);
    }
  });

  it('aura.sun ("sunburst ring ... unfolds radially"): no piece along the rim at all: rays pointed at both ends, long and short by turns, each outer point on the rim', () => {
    for (const m of MOMENTS) {
      const parts = paint(of('aura.sun', m));
      expect(parts.filter((p) => p.shape !== 'tri'), JSON.stringify(m)).toEqual([]);
      const d = dark(parts);
      // a ray is two triangles, base to base
      expect(d.length, JSON.stringify(m)).toBe(AURA_SUN.rays * 2);
      const rim = reach(parts);
      const lengths: number[] = [];
      for (let i = 0; i < d.length; i += 2) {
        const [out, back] = [corners(d[i]!)[0]!, corners(d[i + 1]!)[0]!];
        // its outer point on the rim, its inner point on the same bearing
        expect(off(out), JSON.stringify(m)).toBeCloseTo(rim, 6);
        expect(apart(bearing(out[0], out[1]), bearing(back[0], back[1])), JSON.stringify(m)).toBeLessThan(1e-6);
        expect(apart(bearing(out[0], out[1]) * AURA_SUN.rays, 0), JSON.stringify(m)).toBeLessThan(1e-6);
        lengths.push(off(out) - off(back));
      }
      // long and short by turns, by the shares of the rim's radius
      for (let i = 0; i < lengths.length; i++) {
        expect(lengths[i]! / rim, `${JSON.stringify(m)}, ray ${i}`).toBeCloseTo(i % 2 === 0 ? AURA_SUN.long : AURA_SUN.short, 2);
      }
    }
  });

  it('aura.chime ("crisp geometric octagonal"): straight dashes alone, one on the middle of each side of the octagon whose corners lie on the rim; every corner bare', () => {
    for (const m of MOMENTS) {
      const parts = paint(of('aura.chime', m));
      expect(parts.filter((p) => p.shape !== 'box'), JSON.stringify(m)).toEqual([]);
      const d = dark(parts);
      expect(d.length, JSON.stringify(m)).toBe(AURA_CHIME.sides);
      const rim = reach(parts) / Math.hypot(Math.cos(Math.PI / AURA_CHIME.sides), Math.sin(Math.PI / AURA_CHIME.sides) * AURA_CHIME.along);
      const side = 2 * rim * Math.sin(Math.PI / AURA_CHIME.sides);
      d.forEach((p, i) => {
        // long along its side by the share, its outer edge on the octagon's side, its middle on the side's middle bearing
        const long = Math.max(p.sx, p.sy);
        expect(long, `${JSON.stringify(m)}, side ${i}`).toBeCloseTo(side * AURA_CHIME.along, 6);
        expect(off([p.x, p.y]) + Math.min(p.sx, p.sy) / 2, `${JSON.stringify(m)}, side ${i}`).toBeCloseTo(rim * Math.cos(Math.PI / AURA_CHIME.sides), 6);
        expect(apart(bearing(p.x, p.y) * AURA_CHIME.sides, 0), `${JSON.stringify(m)}, side ${i}`).toBeLessThan(1e-6);
      });
      // every corner of the octagon is bare floor
      for (let i = 0; i < AURA_CHIME.sides; i++) {
        const a = (Math.PI * 2 * (i + 0.5)) / AURA_CHIME.sides;
        for (const r of [rim, rim * 0.97, rim * 0.94]) expect(count(parts, AT.x + Math.cos(a) * r, AT.y + Math.sin(a) * r), `${JSON.stringify(m)}, corner ${i}`).toBe(0);
      }
      // the whole of it reaches the footprint's radius in the strike
      if (m.form === 'live') expect(rim).toBeCloseTo(AT.size, 6);
    }
  });
});
