// WORDS OF AN ITEM THAT THE PAINTER HOLDS (MARKS, Dec 12, 2026; the keeper's rows O2686, O2699: the changed
// copies of src/world/marks/paint.ts that stood every test reaching them, read head by head). Laws only, no
// look is judged here (the GUARD): each is a line the file's own words already say, asked at the one place
// no test asked it.
//   tollOf (the Toll's one stripe): "none (null) once the strike has begun: in the strike, and in the harmless
//     drop between the two beats, where the row says a tell again past the tick it went live on"; the tick it
//     goes live on is of the strike (`sink.now >= liveAt`). The share of the tell is held to 0..1.
//   auraClear: "The radius an aura's whole line stands clear of where it begins ... 0 where it is not told,
//     and for a word that is no radius"; a radius of 1 L or less is a radius as any other.
//   formOf: "A circle's word on a shape that is no whole circle is never thrown for: the look's own form is
//     drawn and the word is said once"; a ring with a hole of 1 L or less is no whole circle.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { enemyCardNumber } from '../../../src/data/enemy-card-measures';
import { AURA, TOLL_SIGNS } from '../../../src/world/marks/numbers';
import { NEUTRAL_LOOK, hazard, warning } from '../../../src/world/marks/paint';
import { item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

const SAME = 1e-9;
const key = (p: Part): string => [p.shape, p.x, p.y, p.sx, p.sy, p.rot, p.colour, p.alpha, p.p0, p.p1].map((v) => (typeof v === 'number' ? v.toFixed(9) : v)).join(' ');
const keys = (parts: readonly Part[]): string[] => parts.map(key);

// THE TOLL (as tests/world/marks/toll-signs.test.ts lays it): the card's own disk less its notch, and the rules' ticks.
const LIVE_AT = 400;
const REACH = enemyCardNumber(TOLL_SIGNS.heading, 'Strike', 'radius_L');
const NOTCH = (enemyCardNumber(TOLL_SIGNS.heading, 'When', 'angle_deg') * Math.PI) / 180;
const toll = (t: number, more: Partial<WorldItem> = {}): WorldItem =>
  item('hazard', { form: 'tell', t, x: 10.3, y: 8.1, look: 'sector.Crushing', size: REACH, size2: 0, angle: -1.9, arc: Math.PI - NOTCH / 2, mark: 'cone.front', card: TOLL_SIGNS.card, liveAt: LIVE_AT, endAt: 463, ...more } as Partial<WorldItem>);
/** All the game's painter lays of a mark at a moment of the rules' clock, its wash first. */
function laid(it0: WorldItem, now: number): string[] {
  const rec = recorder(1 / 96, now);
  const sink = rec.sink as { -readonly [K in keyof WorldSink]: WorldSink[K] };
  const wash: Part[] = [];
  sink.wash = (shape, x, y, sx, sy, rot, colour, alpha, p0 = 0, p1 = 0) => { wash.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); };
  hazard(it0, sink);
  return keys([...wash, ...rec.parts]);
}

// THE AURA AND THE RING: the test's own small circle; it reaches no picture of the game.
const AT = { x: 1, y: -1 } as const;
const SMALL = 1.2;
const aura = (over: Partial<WorldItem> = {}): WorldItem => item('warning', { look: NEUTRAL_LOOK, form: 'tell', t: 0, shape: 'circle', ...AT, size: SMALL, mark: 'aura', ...over });
const ring = (word?: string): WorldItem => item('warning', { look: NEUTRAL_LOOK, form: 'tell', t: 0.4, shape: 'ring', ...AT, size: 3, size2: 0.5, ...(word === undefined ? {} : { mark: word }) });
const paint = (it0: WorldItem): Part[] => {
  const rec = recorder(1 / 32, 0);
  warning(it0, rec.sink);
  return rec.parts;
};
/** The corners of a laid part: a box's four, a triangle's three. */
function corners(p: Part): [number, number][] {
  const c = Math.cos(p.rot);
  const s = Math.sin(p.rot);
  const at = (u: number, v: number): [number, number] => [p.x + u * p.sx * c - v * p.sy * s, p.y + u * p.sx * s + v * p.sy * c];
  if (p.shape === 'tri') return [at(0.5, 0), at(-0.5, 0.5), at(-0.5, -0.5)];
  if (p.shape === 'box') return [at(0.5, 0.5), at(0.5, -0.5), at(-0.5, -0.5), at(-0.5, 0.5)];
  throw new Error(`the test reads no corners of "${p.shape}"`);
}
/** The nearest the paint comes to the circle's middle, asked along every straight side. */
function inner(parts: readonly Part[]): number {
  let least = Infinity;
  for (const p of parts) {
    const at = corners(p);
    for (let i = 0; i < at.length; i++) {
      const [ax, ay] = at[i]!;
      const [bx, by] = at[(i + 1) % at.length]!;
      for (let k = 0; k <= 16; k++) least = Math.min(least, Math.hypot(ax + ((bx - ax) * k) / 16 - AT.x, ay + ((by - ay) * k) / 16 - AT.y));
    }
  }
  return least;
}

describe('the Toll\'s one stripe: the tick the mark goes live on is of the strike, and the tell\'s share is held', () => {
  it('ON THE TICK IT GOES LIVE a row that says a tell again wears no stripe of the first beat: as past that tick, part for part, and not as the tick before it', () => {
    for (const t of [0.4, 1]) {
      expect(laid(toll(t), LIVE_AT), `t ${t}`).toEqual(laid(toll(t), LIVE_AT + 30));
      expect(laid(toll(t), LIVE_AT), `t ${t}: the lever`).not.toEqual(laid(toll(t), LIVE_AT - 1));
    }
  });

  it('a share of the tell below 0 is painted as 0 and one above 1 as 1, part for part; the lever: 0 and 1 are not one picture', () => {
    const now = LIVE_AT - 50;
    expect(laid(toll(-0.3), now)).toEqual(laid(toll(0), now));
    expect(laid(toll(1.7), now)).toEqual(laid(toll(1), now));
    expect(laid(toll(0), now)).not.toEqual(laid(toll(1), now));
  });
});

describe('the radius an aura stands clear of, on a small circle', () => {
  it('NONE TOLD: the rim begins as every aura\'s, AURA.from of its radius out: at the first step every part of it comes that near the middle; a word that is no radius (0, below 0, no number, no end) is none told, part for part', () => {
    const none = paint(aura());
    expect(none.length).toBeGreaterThan(0);
    for (const p of none) expect(inner([p]), 'a part of the rim at the first step').toBeLessThanOrEqual(SMALL * AURA.from + SAME);
    for (const no of [0, -2, Number.NaN, Infinity]) expect(keys(paint(aura({ size2: no }))), `size2 ${no}`).toEqual(keys(none));
  });

  it('A RADIUS OF 1 L OR LESS IS HELD: told 0.9 L on a circle of 1.2 L, the whole line stands clear of it on every step of the tell, and the picture is not the one with none told', () => {
    const clear = 0.9;
    expect(clear).toBeGreaterThan(SMALL * AURA.from);
    for (let k = 0; k <= 10; k++) {
      const parts = paint(aura({ t: k / 10, size2: clear }));
      expect(parts.length, `step ${k}: it is laid`).toBeGreaterThan(0);
      expect(inner(parts), `step ${k}`).toBeGreaterThan(clear - SAME);
    }
    expect(keys(paint(aura({ size2: clear })))).not.toEqual(keys(paint(aura())));
  });
});

describe('a circle\'s word on a ring with a hole of 1 L or less', () => {
  it('is no whole circle: the look\'s own rim is drawn, as on the same ring with no word, part for part, and the word is said once', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    try {
      const plain = keys(paint(ring()));
      expect(plain.length).toBeGreaterThan(0);
      expect(warn).toHaveBeenCalledTimes(0);
      const words = ['spark', 'aura', 'spot'];
      for (const word of words) {
        expect(keys(paint(ring(word))), word).toEqual(plain);
        paint(ring(word));
      }
      expect(warn).toHaveBeenCalledTimes(words.length);
    } finally {
      warn.mockRestore();
    }
  });
});
