// THE SHAPES ASKED WHOLE: the fill and the line of small and plain forms, place by place, and the small
// answers of shapes.ts asked by themselves.
// Written Dec 11, 2026 (MARKS 245) in a sweep of shapes.ts with changed copies (the keeper's row O2699).
//
// WHY: 166 changed copies of shapes.ts pass every quick test and are reached only by the dear slow tests
// (their ground alone is 632 s; a copy took 878 s there). These rows ask the same code in seconds.
// THE FIGURES (MEASURED; the lists lie in out/work/marks/a20/ and a41/, not committed): of the 166, 7 fail
// the rows of shapes-room.test.ts; with these rows 100 fail. The 66 that still pass, each read in the code
// (STATED): 14 put `/` for `*` by a side or an end that is 1 or -1; 7 put `- pi` for `+ pi` in a turn; 27
// put `>` for `>=` or the like where a hairline case differs or none; 12 change a test that the numbers
// before it have settled, or that only a form no card has would meet (a wedge whose hole is not within its
// reach, a square-ended lane of no length and no reach, a lane of no breadth); 6 change a number: a ring's
// turn, a least slice where no slice is cut, a least count that is never the lesser, and three tuning
// figures by a hair (the slices of a cut corner 33 for 32, two slacks of a sum doubled).
//
// THE WORDS (src/world/marks/shapes.ts):
//   fill:   "The shape grown by `g`, in pieces that do not lie over one another."
//   stroke: "A line of the width `w` inward from the outline of the shape grown by `g`. Its pieces may lie
//           over one another."
//   padOf:  "a cone with no hole, narrower than a half turn, longer than the way its sides are moved, grown
//           by no less than nothing. 0 for every other: the wedge is built as without it."
//   squareAcross: "its four corners are quarters of a circle of the radius `g`" ... "Nothing beyond its two
//           painted ends."
//   arcOff, arcLine: "`fine`: the breadth the line's trueness is reckoned by, where it is less than the
//           line's own".
//
// THE TEST'S OWN FIGURES, none of them a number of the game or of numbers.ts:
//   STEP: the grid of asked places, in L.
//   NEAR: a place nearer than this to a border of what is asked is not asked. A share is laid in steps of
//         4,096 to a whole (shapes.ts, `share`), so an arc's inner border lies within the arc's radius over
//         8,192 of its place: under 0.0004 L for every form here.
// What these rows do NOT ask: a line wider than the growth; a cone wider than a half turn with a hole (the
// rows of shapes-room.test.ts and cone-gap.test.ts); any colour or strength.
import { describe, expect, it, vi } from 'vitest';
import { arcLine, arcOff, fill, holeGap, padOf, squareAcross, squareBand, stroke, wedgeBuild, type Card, type Lay } from '../../../src/world/marks/shapes';
import { READ_LIMIT_MS } from './limits';
import { count, outside, recorder, type Part } from './raster';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const STEP = 0.013;
const NEAR = 1e-3;
const RAD = Math.PI / 180;

type Wedge = Extract<Card, { kind: 'wedge' }>;
type Lane = Extract<Card, { kind: 'lane' }>;

function laid(paint: (lay: Lay) => void): Part[] {
  const { sink, parts } = recorder();
  paint((shape, x, y, sx, sy, rot, p0, p1) => sink.add(shape, x, y, sx, sy, rot, 0xffffff, 1, p0, p1));
  return parts;
}

/** The parts that show nothing: one with no length or no breadth, a ring or a slice of one with no room between its two circles, a slice of no angle. */
function bare(parts: readonly Part[]): string[] {
  const out: string[] = [];
  for (const p of parts) {
    const none = !(p.sx > 0) || !(p.sy > 0) || (p.shape === 'sector' && (!(p.p0 > 0) || !(p.p1 < 1))) || (p.shape === 'annulus' && !(p.p0 < 1));
    if (none) out.push(`${p.shape} ${p.sx} by ${p.sy}, ${p.p0}, ${p.p1}`);
  }
  return out;
}

/** How far a place lies outside a square-ended lane's rectangle: 0 inside it. */
function offRect(card: Lane, x: number, y: number): number {
  const len = Math.hypot(card.x2 - card.x, card.y2 - card.y);
  const way = card.way ?? Math.atan2(card.y2 - card.y, card.x2 - card.x);
  const reach = card.reach ?? card.r;
  const u = (x - card.x) * Math.cos(way) + (y - card.y) * Math.sin(way);
  const v = -(x - card.x) * Math.sin(way) + (y - card.y) * Math.cos(way);
  return Math.hypot(Math.max(0, -reach - u, u - len - reach), Math.max(0, Math.abs(v) - card.r));
}

const away = (card: Card, x: number, y: number): number => (card.kind === 'lane' && card.square ? offRect(card, x, y) : outside(card, x, y));

/**
 * Every place of a grid about the card asked: `want` says whether paint is owed there by how far the place
 * lies outside the card's own shape (null: too near a border to ask). `once`: no place is painted twice.
 */
function asked(parts: readonly Part[], card: Card, reach: number, want: (far: number) => boolean | null, once: boolean): { on: number; off: number; wrong: string[] } {
  const span = card.r + reach + 0.2 + (card.kind === 'lane' ? Math.hypot(card.x2 - card.x, card.y2 - card.y) + (card.reach ?? 0) : 0);
  let on = 0;
  let off = 0;
  const wrong: string[] = [];
  for (let y = card.y - span; y <= card.y + span; y += STEP) {
    for (let x = card.x - span; x <= card.x + span; x += STEP) {
      const far = away(card, x, y);
      const owed = want(far);
      if (owed === null) continue;
      const k = count(parts, x, y);
      if (owed) on++;
      else off++;
      if ((owed && k === 0) || (!owed && k > 0) || (once && k > 1)) wrong.push(`${k} at ${x.toFixed(3)}, ${y.toFixed(3)}, ${far.toFixed(4)} L outside the card`);
    }
  }
  return { on, off, wrong };
}

/** Within the shape grown by `g`. */
const grown = (g: number) => (far: number): boolean | null => (Math.abs(far - g) < NEAR ? null : far < g);
/** On the line `w` wide inward from the outline of the shape grown by `g`, the line no wider than the growth. */
const lined = (g: number, w: number) => (far: number): boolean | null => (Math.abs(far - g) < NEAR || Math.abs(far - (g - w)) < NEAR ? null : far < g && far > g - w);

interface Form { readonly name: string; readonly card: Card; readonly g: number; readonly lines: readonly number[] }

const FORMS: readonly Form[] = [
  { name: 'a small pie of 70 degrees, 0.5 L long, grown by 0.2 L', card: { kind: 'wedge', x: 0.3, y: -0.2, r: 0.5, hole: 0, dir: 0.9, half: 35 * RAD }, g: 0.2, lines: [0.06, 0.15] },
  { name: 'a band of 120 degrees from 0.8 to 2 L, grown by 0.4 L', card: { kind: 'wedge', x: -1, y: 0.5, r: 2, hole: 0.8, dir: -2.2, half: 60 * RAD }, g: 0.4, lines: [0.06, 0.2] },
  { name: 'a pie of a half turn, 1.5 L long, grown by 0.4 L', card: { kind: 'wedge', x: 2, y: 1, r: 1.5, hole: 0, dir: 0.4, half: Math.PI / 2 }, g: 0.4, lines: [0.06, 0.2] },
  { name: 'a ring from 0.6 to 1.2 L, grown by 0.2 L', card: { kind: 'round', x: 0.5, y: 0.5, r: 1.2, hole: 0.6 }, g: 0.2, lines: [0.06] },
  { name: 'a small disc of 0.5 L, grown by 0.2 L', card: { kind: 'round', x: -0.5, y: 1.5, r: 0.5, hole: 0 }, g: 0.2, lines: [0.06] },
  { name: 'a short round-ended lane, 0.6 L long, 0.5 L to a side, grown by 0.4 L', card: { kind: 'lane', x: 1, y: 1, x2: 1.36, y2: 1.48, r: 0.5 }, g: 0.4, lines: [0.06, 0.2] },
  { name: 'a round-ended lane of no length, 0.5 L to a side, grown by 0.4 L', card: { kind: 'lane', x: -2, y: 0.3, x2: -2, y2: 0.3, r: 0.5 }, g: 0.4, lines: [0.06, 0.2] },
  { name: 'a level square-ended lane 3 L long, 0.5 L to a side, grown by 0.4 L', card: { kind: 'lane', x: 1, y: 2, x2: 4, y2: 2, r: 0.5, square: true }, g: 0.4, lines: [0.06, 0.2] },
  { name: 'a square-ended lane askew, 0.2 L beyond each end, grown by 0.4 L', card: { kind: 'lane', x: -1, y: 0.5, x2: 0.2, y2: 2.1, r: 0.35, square: true, reach: 0.2, way: Math.atan2(1.6, 1.2) }, g: 0.4, lines: [0.06, 0.2] },
];

describe('the fill of a form grown', () => {
  for (const { name, card, g } of FORMS) {
    it(`${name}: once on every place nearer than the growth to the form, on none farther, and no part of it shows nothing`, () => {
      const parts = laid((lay) => fill(lay, card, g));
      const { on, off, wrong } = asked(parts, card, g, grown(g), true);
      expect(on).toBeGreaterThan(1000);
      expect(off).toBeGreaterThan(1000);
      expect(wrong.slice(0, 5), `${wrong.length} places`).toEqual([]);
      expect(bare(parts)).toEqual([]);
    });
  }

  it('a cone wider than a half turn with no hole, grown by 0.4 L: the same, its gap narrowed from both sides to a point', () => {
    const card: Wedge = { kind: 'wedge', x: 0.5, y: -1, r: 2, hole: 0, dir: 1.3, half: 2.4 };
    expect(wedgeBuild(card, 0.4)).toBe('closing');
    expect(holeGap(card, 0.4)).toBeNull();
    const parts = laid((lay) => fill(lay, card, 0.4));
    const { on, off, wrong } = asked(parts, card, 0.4, grown(0.4), true);
    expect(on).toBeGreaterThan(1000);
    expect(off).toBeGreaterThan(1000);
    expect(wrong.slice(0, 5), `${wrong.length} places`).toEqual([]);
    expect(bare(parts)).toEqual([]);
  });

  it('a band drawn in by 0.1 L: between its two circles each moved by that, its sides where they were', () => {
    const card: Wedge = { kind: 'wedge', x: 1, y: 1, r: 2, hole: 0.5, dir: 0.6, half: 50 * RAD };
    const parts = laid((lay) => fill(lay, card, -0.1));
    let on = 0;
    const wrong: string[] = [];
    for (let y = card.y - 2.2; y <= card.y + 2.2; y += STEP) {
      for (let x = card.x - 2.2; x <= card.x + 2.2; x += STEP) {
        const rho = Math.hypot(x - card.x, y - card.y);
        let phi = Math.atan2(y - card.y, x - card.x) - card.dir;
        while (phi > Math.PI) phi -= Math.PI * 2;
        while (phi < -Math.PI) phi += Math.PI * 2;
        if (Math.abs(rho - 1.9) < NEAR || Math.abs(rho - 0.6) < NEAR || Math.abs(Math.abs(phi) - card.half) * rho < NEAR) continue;
        const owed = rho < 1.9 && rho > 0.6 && Math.abs(phi) < card.half;
        const k = count(parts, x, y);
        if (owed) on++;
        if (k !== (owed ? 1 : 0)) wrong.push(`${k} at ${rho.toFixed(3)} L from the point, ${phi.toFixed(3)} round`);
      }
    }
    expect(on).toBeGreaterThan(1000);
    expect(wrong.slice(0, 5), `${wrong.length} places`).toEqual([]);
  });
});

describe('the line of a form grown, no wider than the growth', () => {
  for (const { name, card, g, lines } of FORMS) {
    for (const w of lines) {
      it(`${name}, a line ${w} L wide: on every place of the grown form within the line's width of its outline, on no other, and no part of it shows nothing`, () => {
        const parts = laid((lay) => stroke(lay, card, g, w));
        const { on, off, wrong } = asked(parts, card, g, lined(g, w), false);
        expect(on).toBeGreaterThan(300);
        expect(off).toBeGreaterThan(1000);
        expect(wrong.slice(0, 5), `${wrong.length} places`).toEqual([]);
        expect(bare(parts)).toEqual([]);
      });
    }
  }

  it('a wedge not grown: no part of its line shows nothing', () => {
    for (const card of [FORMS[0]!.card, FORMS[1]!.card]) {
      for (const w of [0.06, 0.2]) expect(bare(laid((lay) => stroke(lay, card, 0, w)))).toEqual([]);
    }
  });
});

describe('a wedge that is a round', () => {
  const ring: Card = { kind: 'round', x: 1, y: -1, r: 2, hole: 0.7 };
  const wedges: readonly (readonly [string, Wedge, number])[] = [
    ['a whole turn', { kind: 'wedge', x: 1, y: -1, r: 2, hole: 0.7, dir: 0.3, half: Math.PI }, 0.4],
    ['a whole turn, not grown', { kind: 'wedge', x: 1, y: -1, r: 2, hole: 0.7, dir: 0.3, half: Math.PI }, 0],
    ['a gap the growth shuts at the rim', { kind: 'wedge', x: 1, y: -1, r: 2, hole: 0.7, dir: 0.3, half: Math.PI - 0.1 }, 0.4],
  ];
  for (const [how, card, g] of wedges) {
    it(`${how}: its fill and its line are the ring's own`, () => {
      expect(wedgeBuild(card, g)).toBe('round');
      expect(laid((lay) => fill(lay, card, g))).toEqual(laid((lay) => fill(lay, ring, g)));
      expect(laid((lay) => stroke(lay, card, g, 0.06))).toEqual(laid((lay) => stroke(lay, ring, g, 0.06)));
    });
  }

  it('how a wedge is built: a half turn is still a pie or a band; a gap the growth does not shut at the rim is no round', () => {
    expect(wedgeBuild({ r: 2, hole: 0, half: Math.PI / 2 }, 0.4)).toBe('pie');
    expect(wedgeBuild({ r: 2, hole: 1, half: Math.PI / 2 }, 0.4)).toBe('band');
    expect(wedgeBuild({ r: 2, hole: 0, half: Math.PI - 0.1 }, 0.4)).toBe('round');
    expect(wedgeBuild({ r: 2, hole: 0, half: Math.PI - 0.3 }, 0.4)).toBe('closing');
    expect(wedgeBuild({ r: 0.5, hole: 0, half: Math.PI - 0.3 }, 0.4)).toBe('round');
  });
});

describe('a form drawn in to nothing, a line of no width', () => {
  const round: Card = { kind: 'round', x: 0, y: 0, r: 0.5, hole: 0 };
  const lane: Card = { kind: 'lane', x: 0, y: 0, x2: 1, y2: 0, r: 0.5 };
  const square: Card = { kind: 'lane', x: 0, y: 0, x2: 1, y2: 0, r: 0.5, square: true };
  const wedge: Card = { kind: 'wedge', x: 0, y: 0, r: 0.5, hole: 0, dir: 0, half: 1 };
  const band: Card = { kind: 'wedge', x: 0, y: 0, r: 0.5, hole: 0.25, dir: 0, half: 1 };
  const whole: Card = { kind: 'wedge', x: 0, y: 0, r: 0.5, hole: 0, dir: 0, half: Math.PI };

  for (const [name, card] of [['a disc', round], ['a round-ended lane', lane], ['a square-ended lane', square], ['a pie', wedge], ['a band', band], ['a wedge of a whole turn', whole]] as const) {
    it(`${name} drawn in by its whole breadth, or by more: nothing is laid, fill or line`, () => {
      for (const g of [-0.5, -0.75]) {
        expect(laid((lay) => fill(lay, card, g)), `fill, ${g}`).toEqual([]);
        expect(laid((lay) => stroke(lay, card, g, 0.06)), `line, ${g}`).toEqual([]);
      }
    });

    it(`${name}: a line of no width, or of less, is not laid`, () => {
      for (const g of [0.4, 0, -0.1]) {
        for (const w of [0, -0.06]) expect(laid((lay) => stroke(lay, card, g, w)), `grown by ${g}, ${w} wide`).toEqual([]);
      }
    });
  }

  it('a square-ended lane drawn in by half its whole length, or by more, while its breadth still stands: no line', () => {
    const short: Card = { kind: 'lane', x: 0, y: 0, x2: 0.5, y2: 0, r: 1, square: true, reach: 0, way: 0 };
    for (const g of [-0.25, -0.5]) expect(laid((lay) => stroke(lay, short, g, 0.06)), `${g}`).toEqual([]);
  });
});

describe('padOf: which wedge has its sides moved out', () => {
  const fan: Wedge = { kind: 'wedge', x: 0, y: 0, r: 3, hole: 0, dir: 0.7, half: 0.3, pad: 0.25 };

  it('a cone with no hole, narrower than a half turn, longer than the pad, grown or not: its pad', () => {
    expect(padOf(fan, 0.4)).toBe(0.25);
    expect(padOf(fan, 0)).toBe(0.25);
    expect(padOf({ ...fan, half: Math.PI / 2 - 0.01 }, 0)).toBe(0.25);
    expect(padOf({ ...fan, r: 0.26 }, 0)).toBe(0.25);
  });

  it('every other: 0', () => {
    const bareFan: Wedge = { kind: 'wedge', x: 0, y: 0, r: 3, hole: 0, dir: 0.7, half: 0.3 };
    const others: readonly (readonly [string, Wedge, number])[] = [
      ['no pad said', bareFan, 0.4],
      ['a pad of nothing', { ...fan, pad: 0 }, 0.4],
      ['a pad under nothing', { ...fan, pad: -0.25 }, 0.4],
      ['drawn in', fan, -0.1],
      ['a hole', { ...fan, hole: 0.5 }, 0.4],
      ['no angle', { ...fan, half: 0 }, 0.4],
      ['a half turn', { ...fan, half: Math.PI / 2 }, 0.4],
      ['wider than a half turn', { ...fan, half: 2 }, 0.4],
      ['as long as its pad', { ...fan, r: 0.25 }, 0.4],
      ['shorter than its pad', { ...fan, r: 0.2 }, 0.4],
    ];
    for (const [how, card, g] of others) expect(padOf(card, g), how).toBe(0);
  });
});

describe('squareAcross: how wide the paint of a square-ended lane is at a place along it', () => {
  const lanes: readonly (readonly [string, Lane, number, number])[] = [
    ['a level lane 3 L long, 0.5 L to a side', { kind: 'lane', x: 1, y: 2, x2: 4, y2: 2, r: 0.5, square: true }, 3, 0.5],
    ['a lane askew, 0.25 L beyond each end', { kind: 'lane', x: -1, y: 0.5, x2: 0.2, y2: 2.1, r: 0.375, square: true, reach: 0.25, way: Math.atan2(1.6, 1.2) }, 2, 0.25],
  ];
  for (const [name, card, len, reach] of lanes) {
    for (const g of [0.5, 0, -0.125]) {
      it(`${name}, grown by ${g}: the rectangle's breadth grown between its two ends, a round corner's chord beyond an end, nothing beyond the paint`, () => {
        const wrong: string[] = [];
        let rounds = 0;
        for (let at = -reach - 1; at <= len + reach + 1; at += 0.0137) {
          const past = Math.max(0, -reach - at, at - len - reach);
          // A place on a border of the paint is not asked.
          if (g > 0 ? Math.abs(past - g) < 1e-9 : Math.abs(Math.max(-reach - g - at, at - len - reach - g)) < 1e-9) continue;
          let want: number;
          if (g > 0) want = past > g ? 0 : (card.r + Math.sqrt(g * g - past * past)) * 2;
          else want = at < -reach - g || at > len + reach + g ? 0 : (card.r + g) * 2;
          if (past > 0 && past < g) rounds++;
          const got = squareAcross(card, g, at);
          if (Math.abs(got - want) > 1e-9) wrong.push(`${got} for ${want} at ${at.toFixed(4)}`);
        }
        expect(wrong.slice(0, 5), `${wrong.length} places`).toEqual([]);
        if (g > 0) expect(rounds).toBeGreaterThan(50);
      });
    }

    it(`${name}: at the painted end itself the breadth is the card's own; drawn in to nothing, nothing`, () => {
      expect(squareAcross(card, 0.5, -reach - 0.5)).toBe(card.r * 2);
      expect(squareAcross(card, 0.5, len + reach + 0.5)).toBeCloseTo(card.r * 2, 6);
      expect(squareAcross(card, -card.r, len / 2)).toBe(0);
      expect(squareAcross(card, -card.r - 0.25, len / 2)).toBe(0);
    });
  }
});

describe('a part of a square-ended lane that ends at the card\'s own end', () => {
  const card: Lane = { kind: 'lane', x: 1, y: 2, x2: 4, y2: 2, r: 0.5, square: true };
  for (const [how, from, to] of [['the grown near end and no more', -Infinity, -0.5], ['the grown far end and no more', 3.5, Infinity], ['the card\'s rectangle and no more', -0.5, 3.5]] as const) {
    it(`${how}: once on every place of it, and no part shows nothing`, () => {
      const parts = laid((lay) => squareBand(lay, card, 0.4, from, to, 0.05));
      const wrong: string[] = [];
      let on = 0;
      for (let y = 0.9; y <= 3.1; y += STEP) {
        for (let x = -0.1; x <= 5.1; x += STEP) {
          const u = x - 1;
          const far = offRect(card, x, y);
          if (Math.abs(u - from) < NEAR || Math.abs(u - to) < NEAR || Math.abs(far - 0.4) < NEAR) continue;
          const owed = u > from && u < to && far < 0.4;
          const k = count(parts, x, y);
          if (owed) on++;
          if (k !== (owed ? 1 : 0)) wrong.push(`${k} at ${x.toFixed(3)}, ${y.toFixed(3)}`);
        }
      }
      expect(on).toBeGreaterThan(1000);
      expect(wrong.slice(0, 5), `${wrong.length} places`).toEqual([]);
      expect(bare(parts)).toEqual([]);
    });
  }
});

describe('arcOff and arcLine: a piece of a circle as a line of straight pieces', () => {
  it('arcOff: an eighth of the line\'s width, or of the finer breadth where one is said and is less; no more than the radius; nothing for no circle or no line', () => {
    expect(arcOff(2, 0.1)).toBe(0.1 / 8);
    expect(arcOff(2, 0.1, 0.04)).toBe(0.04 / 8);
    expect(arcOff(2, 0.1, 0.4)).toBe(0.1 / 8);
    expect(arcOff(2, 0.1, 0)).toBe(0.1 / 8);
    expect(arcOff(2, 0.1, -0.04)).toBe(0.1 / 8);
    expect(arcOff(0.01, 0.4)).toBe(0.01);
    expect(arcOff(0, 0.1)).toBe(0);
    expect(arcOff(-1, 0.1)).toBe(0);
    expect(arcOff(2, 0)).toBe(0);
    expect(arcOff(2, -0.1)).toBe(0);
  });

  it('arcLine: no circle, no span, a span turned back or a line of no width: nothing is laid', () => {
    expect(laid((lay) => arcLine(lay, 0, 0, 2, 0, 1, 0))).toEqual([]);
    expect(laid((lay) => arcLine(lay, 0, 0, 2, 0, 1, -0.1))).toEqual([]);
    expect(laid((lay) => arcLine(lay, 0, 0, 0, 0, 1, 0.1))).toEqual([]);
    expect(laid((lay) => arcLine(lay, 0, 0, -1, 0, 1, 0.1))).toEqual([]);
    expect(laid((lay) => arcLine(lay, 0, 0, 2, 1, 1, 0.1))).toEqual([]);
    expect(laid((lay) => arcLine(lay, 0, 0, 2, 1, 0.5, 0.1))).toEqual([]);
  });

  it('arcLine: its pieces are each as wide as the line, their middles on the circle, and no part shows nothing', () => {
    const parts = laid((lay) => arcLine(lay, 1, -1, 2, 0.3, 2.1, 0.1));
    expect(parts.length).toBeGreaterThan(3);
    expect(bare(parts)).toEqual([]);
    for (const p of parts) {
      expect(p.shape).toBe('box');
      expect(p.sy).toBe(0.1);
      expect(Math.abs(Math.hypot(p.x - 1, p.y + 1) - 2)).toBeLessThan(1e-9);
    }
  });
});
