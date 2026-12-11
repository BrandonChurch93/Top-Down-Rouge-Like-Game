// THE GUST'S ROOM: what the words of numbers.ts say of the tell's litter, of the hang at a wall and of the
// settle, asked part by part. Written Dec 10, 2026 (MARKS 225) after a sweep of gust.ts with changed copies.
//
// THE SWEEP'S FIGURES (MEASURED; the lists lie in out/work/marks/a32/, not committed): 741 changed copies of
// gust.ts. 496 failed a quick test and 19 ran past the limit; of the 226 left, 44 failed a slow test and 3
// ran past the limit. 179 passed every test of the gust, 49 of them in the tell alone (the tell was asked
// only for how many parts it lays and how far they reach). 34 of the 179 fail these rows. The 145 that
// still pass, by my own read of each line (STATED, not measured further):
//   60 lay the same picture (a sparing that only spares asking, a guard that a later guard repeats, a figure
//      that is 1 in the kit: `hangL`; two of them only at the kit's figures: 75 whole rows, a bare row 0);
//   23 differ only where two exact figures meet (`<` for `<=`), which no card and no grain here brings about;
//   22 lay another picture of the same kind (another grain, a mirrored way, another order of asking which
//      puffs hang; one moves the nearest way to the pole by a share of a thing's own half size);
//   40 are not met with the kit's one card: a narrower sparing or a thinner asking of how far apart the
//      litter lies, which the tests of the separated puffs (gust-wisps.test.ts) still pass; and the reach
//      asked of a kit that names no gust. NOT PROVEN for every card; a second card would ask them again.
// Two rows below fail no copy (the paler hearts of the settle, the straw followed in the strike): they
// stand as the words' own rows.
//
// THE WORDS (src/world/marks/numbers.ts, GUST):
//   "`footL`, `footFlecks`, `footStraws`, `footTurns`, `fleckL`, `fleckAlpha`: THE TELL: so many flecks of
//    dust and so many straws stirring within so much of the banner's foot, each going round its own small
//    way so many turns in the tell; a fleck's breadth and strength."
//   "`footOff`: about a banner that stands alone, the nearest a thing's way lies to the pole, a share of
//    the foot's reach."
//   "`strawTurns`: ... how many turns it tumbles in its life."
//   "`hangMost`: THE RULING'S HALF: behind the band a puff is at most this share of the band's strongest
//    at that tick (the painter holds it at every tick, whatever the band holds)."
//   "AT REST ... a part that tick did not lay is never laid" (gust.ts, the settle).
//
// THE TEST'S OWN FIGURES, none of them a number of the game or of numbers.ts:
//   FLECK_LEAST: no fleck is under this share of `fleckL` broad (a fleck that is seen);
//   NEAR: the broadest fleck, and the thing that goes farthest round, come within this share of the word's
//         figure (the words give one figure for unlike things: the figure is the most of them). It leans on
//         the grain: with another grain the row fails where all eight flecks, or all twelve things, fall in
//         the lower half of their span: about 1 grain in 256 for the flecks, 1 in 4,096 for the turns
//         (reckoned from an even grain, not measured). At 0.9 it was 1 in 10: two copies with another grain
//         failed it, so it was set down to 0.8;
//   TURN_LEAST: no thing goes round under this share of `footTurns`.
// What these rows do NOT ask: which grain a thing takes its size, place or way from (another grain is
// another tell of the same kind), and which way a straw tumbles against the way it goes round.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { kitCardNumber } from '../../../src/data/index';
import { gust } from '../../../src/world/marks/gust';
import { GUST, landDust } from '../../../src/world/marks/numbers';
import { hanging } from './gust-read';
import { READ_LIMIT_MS } from './limits';
import { item, recorder, type Part } from './raster';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const DUST = landDust('LA1');
const POINT_L = 1 / 80;
const AT = { x: 1.3, y: -0.7 };
const HAIR = 1e-6;
const TURN = Math.PI * 2;
const FLECK_LEAST = 0.5;
const NEAR = 0.8;
const TURN_LEAST = 0.5;
/** The steps a tell is read at: fine enough that no thing goes a quarter turn between two of them. */
const STEPS = 64;

const TO = kitCardNumber('W2', 'Tell', 'to_L');
const DEEP = kitCardNumber('W2', 'Strike', 'deep_L');

const strike = (front: number, more: Partial<WorldItem> = {}): WorldItem => item('warning', { look: GUST.look, form: 'live', ...AT, size: front, t: 1, ...more });
const tell = (t: number, more: Partial<WorldItem> = {}): WorldItem => item('warning', { look: GUST.look, form: 'tell', ...AT, size: 0, t, ...more });
function paint(it: WorldItem): Part[] {
  const rec = recorder(POINT_L, 0);
  gust(it, rec.sink);
  return rec.parts;
}
const away = (p: Part, at: { x: number; y: number } = AT): number => Math.hypot(p.x - at.x, p.y - at.y);
const reach = (p: Part): number => (p.shape === 'box' ? Math.hypot(p.sx, p.sy) / 2 : Math.max(p.sx, p.sy));
/** The least turn from one bearing to another, with its sign. */
const turned = (from: number, to: number): number => {
  const d = (((to - from) % TURN) + TURN) % TURN;
  return d > TURN / 2 ? d - TURN : d;
};
/** How far each thing of the tell goes round the foot from the tell's start to its end, with its sign (in radians). */
function goesRound(more: Partial<WorldItem> = {}): number[] {
  let last = paint(tell(0, more));
  const sum = last.map(() => 0);
  for (let s = 1; s <= STEPS; s++) {
    const now = paint(tell(s / STEPS, more));
    expect(now.length).toBe(last.length);
    now.forEach((p, k) => {
      const q = last[k]!;
      sum[k] = sum[k]! + turned(Math.atan2(q.y - AT.y, q.x - AT.x), Math.atan2(p.y - AT.y, p.x - AT.x));
    });
    last = now;
  }
  return sum;
}

describe('the tell: "so many flecks of dust and so many straws"', () => {
  it('the flecks first and the straws over them, each by its own number, at every share of the tell', () => {
    for (const t of [0, 0.25, 0.5, 1]) {
      const parts = paint(tell(t));
      expect(parts.map((p) => p.shape), `t ${t}`).toEqual([...Array.from({ length: GUST.footFlecks }, () => 'disc'), ...Array.from({ length: GUST.footStraws }, () => 'box')]);
    }
  });

  it('a fleck is round, no broader than `fleckL` and not too small to see; the broadest comes near `fleckL`; they are unlike', () => {
    const flecks = paint(tell(0.3)).filter((p) => p.shape === 'disc');
    const broad = flecks.map((p) => p.sx * 2);
    for (const p of flecks) {
      expect(p.sy).toBe(p.sx);
      expect(p.sx * 2).toBeLessThanOrEqual(GUST.fleckL + HAIR);
      expect(p.sx * 2).toBeGreaterThanOrEqual(GUST.fleckL * FLECK_LEAST);
      expect(p.alpha).toBe(GUST.fleckAlpha);
    }
    expect(Math.max(...broad)).toBeGreaterThanOrEqual(GUST.fleckL * NEAR);
    expect(new Set(broad).size).toBeGreaterThan(1);
  });

  it('the flecks are of the land\'s two tones of dust, as many of the one as of the other', () => {
    const flecks = paint(tell(0.3)).filter((p) => p.shape === 'disc');
    const light = flecks.filter((p) => p.colour === DUST.light).length, dust = flecks.filter((p) => p.colour === DUST.dust).length;
    expect(light + dust).toBe(flecks.length);
    expect(Math.abs(light - dust)).toBeLessThanOrEqual(1);
    expect(Math.min(light, dust)).toBeGreaterThan(0);
  });
});

describe('the tell: "each going round its own small way so many turns in the tell"', () => {
  it('each keeps its distance from the foot; none goes round more than `footTurns`, the farthest comes near it, none stands nearly still', () => {
    const first = paint(tell(0));
    for (const t of [0.2, 0.55, 1]) paint(tell(t)).forEach((p, k) => expect(Math.abs(away(p) - away(first[k]!)), `t ${t}, thing ${k}`).toBeLessThan(HAIR));
    const round = goesRound().map(Math.abs);
    for (const r of round) {
      expect(r).toBeLessThanOrEqual(GUST.footTurns * TURN + HAIR);
      expect(r).toBeGreaterThanOrEqual(GUST.footTurns * TURN * TURN_LEAST);
    }
    expect(Math.max(...round)).toBeGreaterThanOrEqual(GUST.footTurns * TURN * NEAR);
  });

  it('some go round the one way and some the other', () => {
    const round = goesRound();
    expect(round.some((r) => r > 0)).toBe(true);
    expect(round.some((r) => r < 0)).toBe(true);
  });

  it('about a banner that stands alone no thing\'s way lies nearer the pole than `footOff` of the foot\'s reach', () => {
    for (const t of [0, 0.4, 1]) {
      for (const p of paint(tell(t))) expect(away(p), `t ${t}: a ${p.shape}`).toBeGreaterThanOrEqual((GUST.footL - reach(p)) * GUST.footOff - HAIR);
    }
  });

  it('a straw tumbles `strawTurns` turns in the tell, evenly', () => {
    const at = (t: number): Part[] => paint(tell(t)).filter((p) => p.shape === 'box');
    const start = at(0), half = at(0.5), end = at(1);
    expect(start.length).toBe(GUST.footStraws);
    start.forEach((p, k) => {
      expect(Number.isFinite(p.rot)).toBe(true);
      expect(Math.abs(end[k]!.rot - p.rot)).toBeCloseTo(GUST.strawTurns * TURN, 9);
      expect(half[k]!.rot - p.rot).toBeCloseTo((end[k]!.rot - p.rot) / 2, 9);
    });
  });

  it('a tell whose time is no number lays nothing', () => {
    for (const t of [NaN, Infinity, -Infinity]) expect(paint(tell(t)), `t ${t}`).toEqual([]);
  });
});

describe('the hang at a wall: "at most this share of the band\'s strongest at that tick ... whatever the band holds"', () => {
  it('a wall about the banner that cuts the whole band leaves nothing hanging behind it, though the hang lies whole inside that wall', () => {
    let asked = 0;
    for (const f of [2, 3, 4.5, TO]) {
      for (const share of [1, 0.85]) {
        const r = (f - DEEP) * share;
        // On the open floor parts of the hang lie whole inside this round: the row is not empty.
        const inside = paint(strike(f)).filter((p) => away(p) + reach(p) <= r);
        if (inside.length === 0) continue;
        asked++;
        expect(paint(strike(f, { x2: AT.x, y2: AT.y, size2: r })), `front ${f}, wall ${r.toFixed(2)}`).toEqual([]);
      }
    }
    expect(asked).toBeGreaterThanOrEqual(4);
  });

  it('a wall of under one L is a wall still: every part lies whole inside it, and some of the open floor\'s parts are gone', () => {
    const wall = { x2: AT.x + 2, y2: AT.y, size2: 0.9 };
    const open = paint(strike(2.4)), walled = paint(strike(2.4, wall));
    expect(walled.length).toBeGreaterThan(0);
    expect(walled.length).toBeLessThan(open.length);
    for (const p of walled) {
      if (p.shape === 'box') expect(away(p, { x: wall.x2, y: wall.y2 }) + reach(p)).toBeLessThanOrEqual(wall.size2 + HAIR);
      else expect(away(p, { x: wall.x2, y: wall.y2 })).toBeLessThanOrEqual(wall.size2 + HAIR);
    }
  });
});

describe('the settle: "a part that tick did not lay is never laid"', () => {
  it('no paler heart lies in the settle where the strike\'s last tick laid none', () => {
    const place = (p: Part): string => `${p.x}:${p.y}:${p.sx}:${p.sy}:${p.rot}`;
    const hearts = (parts: readonly Part[]): Part[] => parts.filter((p) => p.shape === 'disc' && p.colour === DUST.light);
    const last = new Set(hearts(paint(strike(TO))).map(place));
    expect(last.size).toBeGreaterThan(0);
    for (const past of [0.01, 0.1, 0.3, 0.6]) {
      for (const p of hearts(paint(strike(TO + past)))) expect(last.has(place(p)), `${past} L past the reach`).toBe(true);
    }
  });
});

describe('the settle: "what hung falls behind the carried front as fast as that goes on (the hang\'s own rule)"', () => {
  it('every part of what hung is thinner at each step of the settle than at the step before, from the first', () => {
    const place = (p: Part): string => `${p.x}:${p.y}:${p.sx}:${p.sy}:${p.rot}:${p.colour}`;
    let before = new Map<string, number>();
    let asked = 0;
    for (const past of [0.02, 0.06, 0.1, 0.2, 0.35]) {
      const parts = paint(strike(TO + past));
      const now = new Map<string, number>();
      for (const p of hanging(parts, AT, TO, DEEP)) now.set(place(p), p.alpha);
      for (const [k, alpha] of now) {
        const was = before.get(k);
        if (was === undefined) continue;
        asked++;
        expect(alpha, `${past} L past the reach`).toBeLessThan(was - HAIR);
      }
      before = now;
    }
    expect(asked).toBeGreaterThan(20);
  });
});

describe('a straw in the strike: "how many turns it tumbles in its life"', () => {
  it('followed front by front on its own bearing, a straw turns evenly and no more than `strawTurns` in all', () => {
    const STEP = 0.02;
    const seen = new Map<string, { rot: number; sum: number; steps: number[] }>();
    for (let f = 2; f <= 4.2 + HAIR; f += STEP) {
      for (const p of paint(strike(f)).filter((q) => q.shape === 'box')) {
        const key = Math.atan2(p.y - AT.y, p.x - AT.x).toFixed(9);
        const was = seen.get(key);
        if (was === undefined) seen.set(key, { rot: p.rot, sum: 0, steps: [] });
        else {
          was.steps.push(p.rot - was.rot);
          was.sum += Math.abs(p.rot - was.rot);
          was.rot = p.rot;
        }
      }
    }
    const long = [...seen.values()].filter((s) => s.steps.length >= 20);
    expect(long.length).toBeGreaterThan(10);
    for (const s of long) {
      expect(s.sum).toBeLessThanOrEqual(GUST.strawTurns * TURN + HAIR);
      for (const d of s.steps) expect(d).toBeCloseTo(s.steps[0]!, 9);
    }
    // The longest followed nearly saw a straw's whole life.
    expect(Math.max(...long.map((s) => s.sum))).toBeGreaterThanOrEqual(GUST.strawTurns * TURN * NEAR);
  });
});
