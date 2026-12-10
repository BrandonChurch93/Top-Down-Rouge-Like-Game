// THE ORDER NOTCHES, THEIR PLACES AND SIZES (src/world/marks/notch.ts, `notchMarks` and `notchAsk`), asked of
// the file's own functions with a recording layer. sweep-notch.test.ts and notch-fill.test.ts ask the notches
// through the whole mark (that they are there, how many, over what); neither asks WHERE a notch lies, how long
// and how broad it is, or when a mark can hold none.
//
// FOUND BY THE MUTATION SWEEP (MARKS 213's map, judged in MARKS 214; out/work/marks/a20/results/
// notch.ts.jsonl): of 165 changed copies of notch.ts, 37 passed every fast test of the marks' list that
// reaches the file. Among them, with no slow test to hold them either: the notch's breadth reckoned as the
// pale line OVER the fuse's share where it is TIMES it; the dark surround's breadth with `+` turned to `-`;
// a notch's place along the rim with `+ long / 2` turned to `- long / 2` (the run then stands off the middle);
// the band's outer radius; the room of a cone's rim; and every guard of `runOf`.
//
// THE LAW ASKED is the file's own word and numbers.ts' (ORDER_NOTCH, FUSE): "so many short pale lines along
// the rim, each in its dark surround whole about it and round at both ends, a bare length of rim between two;
// about 12 o'clock on a round mark, about its middle line on a cone ... One made shape for a mark (a piece of
// a ring), laid twice (the surround, the pale) for each notch, and four discs"; "A notch runs from the middle
// of its near cap to the middle of its far cap: the pale caps' tips are its ends"; "a notch is as long, from
// tip to tip, as ... an arc of so many degrees on so long a radius ... a length, so a notch on a cone's far
// rim is no longer than one on a disk"; "`gapDeg`: the bare rim between two notches, tip to tip"; "Its breadth
// and how far inside the painted outline it lies are the fuse marks' (FUSE.cordOfPale, FUSE.insetL)";
// "Whether a mark can hold so many notches: on a whole round mark or on a cone, their whole run with a bare
// gap at each end no longer than the rim's line there"; "Says whether it laid them"; and of the word, "how
// many (0: none), and the mark's other words (undefined: none)".
//
// THE FILE'S OWN LINE, in no word of it and held here as the code draws it, said so in its test's name: a
// mark holds no notch where the fuse's line is no further out than the dark's whole breadth.
//
// NO PAINTER IS CHANGED: a held law, not a cure. The cards, their places and sizes, the outset and the two
// widths are the test's own and no number of the game; the notch's span, gap, radius, share and inset are
// read by name.
//
// MEASURED (Dec 10, 2026; out/work/marks/a20/results/notch.ts.kill.jsonl; each of the 37 copies that lived
// laid in a copy of the tree and this file alone run on it): GREEN AT ITS FIRST RUN on the true file, 55
// tests; 21 of the 37 then failed a test of it. One test was added for the three copies of the dark's whole
// breadth in `runOf` (`+` to `-`, `*` to `/`, 2 to 3): 56 tests, 25 of the 37 fail, 12 live:
//   l.42, 2 (`||` to `&&`, `>` to `>=` on the count read of ORDER_NOTCH.counts): the same on a table whose
//     every count is over none, and the table's is; a count of none or under it in the table is asked by no
//     test, the table being the data's.
//   l.63, 5 (`+` to `-` inside `Number.isFinite(card.x + card.y + at + mid + whole + room)`): a sum and a
//     difference of the same numbers are both a number or neither, short of numbers too great to add.
//   l.63, 2 (`long > cord` to `>=`, `whole + gap * 2 <= room` to `<`): the two differ only where the two
//     sides are the same number to the last bit; no word says which way that falls, and it is not asked.
//   l.64, 2 (a cone's half angle not over none): a cone of no angle or under none has no room on its rim
//     and is turned away a line earlier; the line bars nothing more. Both are asked above and say no.
//   l.81, 1 (a cap's disc turned by 1 where it is turned by 0): a disc turned is the same disc; the test
//     does not ask how far a disc is turned.
// NO SLOW TEST of the list reaches any of the 12. The one copy of the 37 that slow tests reach (l.23, the
// degrees of a half turn 180 to 181; 15 slow files, asked together) passed them all; this file fails it.
import { describe, expect, it, vi } from 'vitest';
import { FUSE, ORDER_NOTCH } from '../../../src/world/marks/numbers';
import { notchAsk, notchMarks } from '../../../src/world/marks/notch';
import type { Card, Lay } from '../../../src/world/marks/shapes';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const TURN = Math.PI * 2;
const DEG = Math.PI / 180;
const CLOSE = 9;
/** The test's own: how far the painted outline stands out of the card, and the two widths of a mark's paint. */
const OUTSET = 0.05;
const W = { pale: 0.05, surround: 0.03 };
/** The notch's own sizes, by the names of numbers.ts: lengths in L, whatever the mark's radius. */
const LONG = ORDER_NOTCH.spanDeg * DEG * ORDER_NOTCH.atL;
const GAP = ORDER_NOTCH.gapDeg * DEG * ORDER_NOTCH.atL;
const CORD = W.pale * FUSE.cordOfPale;
const ALL = CORD + W.surround * 2;

interface Piece { who: 'dark' | 'pale'; shape: string; x: number; y: number; sx: number; sy: number; rot: number; p0: number | undefined; p1: number | undefined }
function laid(card: Card, count: number, outset = OUTSET, w = W): { said: boolean; pieces: Piece[] } {
  const pieces: Piece[] = [];
  const layer = (who: 'dark' | 'pale'): Lay => (shape, x, y, sx, sy, rot, p0, p1) => { pieces.push({ who, shape, x, y, sx, sy, rot, p0, p1 }); };
  const said = notchMarks(card, count, layer('dark'), layer('pale'), outset, w);
  return { said, pieces };
}
const round = (r: number, hole = 0): Card => ({ kind: 'round', x: 2, y: -1, r, hole });
const cone = (r: number, dir: number, half: number, hole = 0): Card => ({ kind: 'wedge', x: 2, y: -1, r, hole, dir, half });
const ringOf = (card: Card, outset = OUTSET): number => card.r + outset - FUSE.insetL;
/** The run of `count` notches, tip to tip, with the bare rim between them. */
const runOf = (count: number): number => count * LONG + (count - 1) * GAP;
/** The smallest angle from `a` to `b`, signed. */
const turnTo = (a: number, b: number): number => Math.atan2(Math.sin(b - a), Math.cos(b - a));

const MARKS: readonly (readonly [string, Card, number])[] = [
  ['a round mark', round(3), -TURN / 4],
  ['a large round mark', round(7.5), -TURN / 4],
  ['a cone', cone(4, 0.7, 0.5), 0.7],
  ['a cone that points down the screen and left, with a hole', cone(6, 2.4, 0.9, 1.5), 2.4],
];

describe('the order notches, their places and sizes (notch.ts)', () => {
  it('the test asks something: the notch is longer than its cord, the two widths are above nothing, and the counts are more than one', () => {
    expect(LONG).toBeGreaterThan(CORD);
    expect(GAP).toBeGreaterThan(0);
    expect(W.pale).toBeGreaterThan(0);
    expect(W.surround).toBeGreaterThan(0);
    expect(Object.values(ORDER_NOTCH.counts).length).toBeGreaterThan(1);
  });

  describe.each(MARKS)('%s', (_name, card, middle) => {
    it.each(Object.values(ORDER_NOTCH.counts))('%i: laid, the surround of every notch first and then the pale, each one piece of a ring and its two round ends', (count) => {
      const { said, pieces } = laid(card, count);
      expect(said).toBe(true);
      expect(pieces.map((p) => p.who)).toEqual([...Array<'dark'>(count * 3).fill('dark'), ...Array<'pale'>(count * 3).fill('pale')]);
      expect(pieces.map((p) => p.shape)).toEqual(Array.from({ length: count * 2 }, () => ['sector', 'disc', 'disc']).flat());
    });

    it.each(Object.values(ORDER_NOTCH.counts))('%i: every notch lies on the fuse\'s line inside the painted outline, the pale as broad as the fuse\'s cord and the dark a surround broader on each side', (count) => {
      const { pieces } = laid(card, count);
      const at = ringOf(card);
      for (const p of pieces.filter((q) => q.shape === 'sector')) {
        const b = p.who === 'pale' ? CORD : ALL;
        expect([p.x, p.y]).toEqual([card.x, card.y]);
        expect(p.sy).toBe(p.sx);
        const outer = p.sx;
        const inner = p.sx * p.p1!;
        expect((outer + inner) / 2, `${p.who}: the band's middle`).toBeCloseTo(at, CLOSE);
        expect(outer - inner, `${p.who}: the band's breadth`).toBeCloseTo(b, CLOSE);
      }
      // The dark is broader than the pale by one surround a side.
      expect(ALL - CORD).toBeCloseTo(W.surround * 2, CLOSE);
    });

    it.each(Object.values(ORDER_NOTCH.counts))('%i: every notch is round at both ends: a disc half as broad as its band, on the fuse\'s line, at each end of its piece of ring', (count) => {
      const { pieces } = laid(card, count);
      const at = ringOf(card);
      for (let i = 0; i < pieces.length; i += 3) {
        const [s, near, far] = [pieces[i]!, pieces[i + 1]!, pieces[i + 2]!];
        const b = s.who === 'pale' ? CORD : ALL;
        const ends = [s.rot - s.p0!, s.rot + s.p0!];
        [near, far].forEach((d, k) => {
          expect(d.who).toBe(s.who);
          expect(d.x, `${s.who} ${k}`).toBeCloseTo(card.x + Math.cos(ends[k]!) * at, CLOSE);
          expect(d.y, `${s.who} ${k}`).toBeCloseTo(card.y + Math.sin(ends[k]!) * at, CLOSE);
          expect([d.sx, d.sy]).toEqual([b / 2, b / 2]);
        });
      }
    });

    it.each(Object.values(ORDER_NOTCH.counts))('%i: a notch is as long from tip to tip as the fixture\'s notch, a length whatever the mark\'s radius, and the bare rim between two is the fixture\'s too; the dark lies about the same line', (count) => {
      const { pieces } = laid(card, count);
      const at = ringOf(card);
      const pale = pieces.filter((p) => p.who === 'pale' && p.shape === 'sector');
      const dark = pieces.filter((p) => p.who === 'dark' && p.shape === 'sector');
      expect(pale.length).toBe(count);
      pale.forEach((p, i) => {
        // From the middle of one cap to the middle of the other, and half a cord more at each tip.
        expect(p.p0! * 2 * at + CORD, `notch ${i}`).toBeCloseTo(LONG, CLOSE);
        expect(dark[i]!.rot).toBe(p.rot);
        expect(dark[i]!.p0).toBe(p.p0);
      });
      for (let i = 1; i < count; i++) {
        const bare = turnTo(pale[i - 1]!.rot + pale[i - 1]!.p0!, pale[i]!.rot - pale[i]!.p0!) * at - CORD;
        expect(bare, `between ${i - 1} and ${i}`).toBeCloseTo(GAP, CLOSE);
        // In the order of the angles: the next notch stands further round.
        expect(turnTo(pale[i - 1]!.rot, pale[i]!.rot)).toBeGreaterThan(0);
      }
    });

    it.each(Object.values(ORDER_NOTCH.counts))('%i: the run stands about the mark\'s middle: 12 o\'clock on a round mark, the middle line of a cone', (count) => {
      const { pieces } = laid(card, count);
      const at = ringOf(card);
      const pale = pieces.filter((p) => p.who === 'pale' && p.shape === 'sector');
      const first = pale[0]!.rot - pale[0]!.p0! - CORD / 2 / at;
      const last = pale[count - 1]!.rot + pale[count - 1]!.p0! + CORD / 2 / at;
      expect(turnTo(middle, first), 'the first tip').toBeCloseTo(-runOf(count) / 2 / at, CLOSE);
      expect(turnTo(middle, last), 'the last tip').toBeCloseTo(runOf(count) / 2 / at, CLOSE);
    });
  });

  it('12 o\'clock is up the screen: on a round mark one notch has its middle straight over the mark\'s middle', () => {
    const card = round(3);
    const s = laid(card, 1).pieces.find((p) => p.who === 'pale' && p.shape === 'sector')!;
    expect(Math.cos(s.rot)).toBeCloseTo(0, CLOSE);
    expect(Math.sin(s.rot)).toBeCloseTo(-1, CLOSE);
  });

  describe('a mark that can hold none says so and nothing is laid', () => {
    const none = (name: string, card: Card, count: number, outset = OUTSET, w = W): void => {
      const { said, pieces } = laid(card, count, outset, w);
      expect(said, name).toBe(false);
      expect(pieces, name).toEqual([]);
    };
    const some = (name: string, card: Card, count: number, outset = OUTSET, w = W): void => {
      const { said, pieces } = laid(card, count, outset, w);
      expect(said, name).toBe(true);
      expect(pieces.length, name).toBe(count * 6);
    };

    it('a lane', () => {
      const lane: Card = { kind: 'lane', x: 0, y: 0, x2: 5, y2: 0, r: 3 };
      none('a lane', lane, 2);
    });

    it('no notch asked, or fewer than none', () => {
      none('none asked of a round mark', round(3), 0);
      none('none asked of a cone', cone(4, 0.7, 0.5), 0);
      none('fewer than none', round(3), -1);
    });

    it('a round mark with a hole, small or large; a cone with a hole holds them', () => {
      none('a hole under one', round(3, 0.5), 2);
      none('a hole over one', round(3, 1.5), 2);
      some('whole', round(3), 2);
      some('a cone with a hole', cone(4, 0.7, 0.5, 0.5), 2);
    });

    it('a place or a size that is no number', () => {
      for (const [name, card] of [
        ['x', { ...round(3), x: Number.NaN }], ['y', { ...round(3), y: Number.POSITIVE_INFINITY }], ['r', round(Number.NaN)],
        ['a cone\'s way', cone(4, Number.NaN, 0.5)], ['a cone\'s half angle', cone(4, 0.7, Number.NaN)],
      ] as const) none(name, card, 1);
      none('the outset', round(3), 1, Number.NaN);
    });

    it('a mark so small that the fuse\'s line is no further out than a notch is broad', () => {
      // The fuse's line at the radius of the dark's whole breadth, and a little under and over it.
      const r = (at: number): number => at - OUTSET + FUSE.insetL;
      none('under', round(r(ALL * 0.5)), 1);
      // On a ring so tight one notch still has room along it only where the ring is long enough: asked larger.
      some('well over', round(r(ALL * 20)), 1);
    });

    it('where that line is drawn: the dark\'s whole breadth, the cord and a surround on each side of it', () => {
      // A surround so broad that a ring of the dark's breadth is long enough for one notch and its two gaps:
      // only the breadth then says no. Half a surround under the breadth holds none, half a surround over holds one.
      const wide = { pale: W.pale, surround: LONG + 2 * GAP };
      const all = wide.pale * FUSE.cordOfPale + wide.surround * 2;
      const r = (at: number): number => at - OUTSET + FUSE.insetL;
      expect(TURN * (all - wide.surround / 2)).toBeGreaterThan(LONG + 2 * GAP);
      none('half a surround under', round(r(all - wide.surround / 2)), 1, OUTSET, wide);
      none('the breadth itself', round(r(all)), 1, OUTSET, wide);
      some('half a surround over', round(r(all + wide.surround / 2)), 1, OUTSET, wide);
    });

    it('a pale line so broad that the cord is as long as the notch or longer', () => {
      const broad = { pale: LONG / FUSE.cordOfPale * 1.5, surround: W.surround };
      none('broad', round(7.5), 1, OUTSET, broad);
      some('the test\'s own width', round(7.5), 1);
    });

    it('a cone whose rim is shorter than the run and a bare gap at each end: a gap and a half over the run is too short, two and a half is enough', () => {
      const r = 4;
      const at = r + OUTSET - FUSE.insetL;
      for (const count of Object.values(ORDER_NOTCH.counts)) {
        const halfOf = (gaps: number): number => (runOf(count) + gaps * GAP) / 2 / at;
        none(`${count}, a gap and a half`, cone(r, 0.7, halfOf(1.5)), count);
        none(`${count}, the run alone`, cone(r, 0.7, halfOf(0)), count);
        some(`${count}, two gaps and a half`, cone(r, 0.7, halfOf(2.5)), count);
      }
      none('a cone of no angle', cone(r, 0.7, 0), 1);
      none('a cone of an angle under nothing', cone(r, 0.7, -0.5), 1);
    });

    it('a round mark\'s rim is its whole turn: a ring too short for two holds one', () => {
      // The fuse's line so long that one notch and its two gaps fit and two notches do not.
      const at = (runOf(1) + 2 * GAP + (runOf(2) + 2 * GAP)) / 2 / TURN;
      const r = at - OUTSET + FUSE.insetL;
      expect(at).toBeGreaterThan(ALL);
      some('one', round(r), 1);
      none('two', round(r), 2);
    });
  });

  describe('what a word of an item\'s mark asks (notchAsk)', () => {
    const WORD = ORDER_NOTCH.word;
    it.each(Object.entries(ORDER_NOTCH.counts))('the word and the count "%s" alone ask %i and leave NO other word: undefined, not an empty word', (name, count) => {
      expect(notchAsk(`${WORD}.${name}`)).toStrictEqual({ count, rest: undefined });
    });
    it.each(Object.entries(ORDER_NOTCH.counts))('behind other words the count "%s" asks %i and the other words stay as they were', (name, count) => {
      expect(notchAsk(`sweep.${WORD}.${name}`)).toStrictEqual({ count, rest: 'sweep' });
      expect(notchAsk(`sweep.head.${WORD}.${name}`)).toStrictEqual({ count, rest: 'sweep.head' });
    });
    it('a mark without the word asks none and keeps its words; the word with no count the file knows, or not last, asks nothing at all', () => {
      expect(notchAsk('sweep.head')).toStrictEqual({ count: 0, rest: 'sweep.head' });
      expect(notchAsk('')).toStrictEqual({ count: 0, rest: '' });
      expect(notchAsk(undefined)).toStrictEqual({ count: 0, rest: undefined });
      expect(notchAsk(WORD)).toStrictEqual({ count: 0, rest: undefined });
      expect(notchAsk(`${WORD}.many`)).toStrictEqual({ count: 0, rest: undefined });
      expect(notchAsk(`${WORD}.${Object.keys(ORDER_NOTCH.counts)[0]}.sweep`)).toStrictEqual({ count: 0, rest: undefined });
    });
  });
});
