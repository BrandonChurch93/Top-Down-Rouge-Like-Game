// THE BOLT'S TRACK, ITS OWN GUARDS (src/world/marks/track.ts, `laneTrack`), asked of the painter's own
// function with a recording layer. track.test.ts asks the track of the whole mark, where paint.ts stands
// before it; these are the lines of track.ts that no test of the marks' list held.
//
// FOUND BY THE MUTATION SWEEP OF MARKS 213 (out/work/marks/a20/results/track.ts.jsonl): of 54 changed copies
// of track.ts, 17 passed every test that reaches the file. Each clause below names the change it stops.
// Two of the 17 change nothing a player or a caller can tell and are held by no clause: `p > 0` to `p >= 0`
// (a share of 0 either way) and `p < 1` to `p <= 1` (a share of 1 either way).
//
// THE LAW ASKED is the file's own word: "False where the card can hold no track (no breadth, or a place
// that is no number): nothing is laid then"; "At the tell's first frame no part is lit"; "the lit stretch,
// the capsule from the shooter's end to the tell's share of the track's length"; "the surround, the lit
// stretch grown by the surround's width"; "It never throws."
//
// Green at its first run on the painter as it stands (no painter is changed): a held law, not a cure. The
// card, the shares and the breadths are the test's own and no number of the game.
import { describe, expect, it, vi } from 'vitest';
import { laneTrack } from '../../../src/world/marks/track';
import { fill, type Card, type Lay } from '../../../src/world/marks/shapes';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

type Lane = Extract<Card, { kind: 'lane' }>;
type Laid = (string | number | undefined)[];
/** The test's own card: a lane from (1, 2) to (5, 4), half a L broad on each side. */
const CARD: Lane = { kind: 'lane', x: 1, y: 2, x2: 5, y2: 4, r: 0.5 };
/** The test's own surround, in L. */
const SURROUND = 0.25;

function layer(): { parts: Laid[]; lay: Lay } {
  const parts: Laid[] = [];
  return { parts, lay: (...a) => { parts.push(a as Laid); } };
}
function track(card: Lane, p: number, surround: number): { held: boolean; faint: Laid[]; dark: Laid[]; lit: Laid[] } {
  const faint = layer();
  const dark = layer();
  const lit = layer();
  const held = laneTrack(card, p, faint.lay, dark.lay, lit.lay, surround);
  return { held, faint: faint.parts, dark: dark.parts, lit: lit.parts };
}
/** What shapes.ts lays for a lane grown by `g`: the painter's own filler, so that no shape is told by hand. */
function filled(card: Lane, g: number): Laid[] {
  const l = layer();
  fill(l.lay, card, g);
  return l.parts;
}
const stretch = (share: number): Lane => ({ kind: 'lane', x: CARD.x, y: CARD.y, x2: CARD.x + (CARD.x2 - CARD.x) * share, y2: CARD.y + (CARD.y2 - CARD.y) * share, r: CARD.r });

describe('the Bolt\'s track, its own guards (track.ts, laneTrack)', () => {
  it('the test\'s card is a track: it lays a faint part, a dark part and a lit part at half its tell', () => {
    const t = track(CARD, 0.5, SURROUND);
    expect(t.held).toBe(true);
    expect(t.faint.length).toBeGreaterThan(0);
    expect(t.dark.length).toBeGreaterThan(0);
    expect(t.lit.length).toBeGreaterThan(0);
  });

  // The sweep: the whole guard to "never", each `||` of it to `&&`, `r > 0` to `r >= 0`, and its `false` to `true`.
  it.each([
    ['no breadth', { r: 0 }],
    ['a breadth under nothing', { r: -0.5 }],
    ['a breadth that is no number', { r: Number.NaN }],
    ['a breadth without end', { r: Number.POSITIVE_INFINITY }],
    ['a shooter\'s end whose x is no number', { x: Number.NaN }],
    ['a shooter\'s end whose y is without end', { y: Number.NEGATIVE_INFINITY }],
    ['a far end whose x is without end', { x2: Number.POSITIVE_INFINITY }],
    ['a far end whose y is no number', { y2: Number.NaN }],
  ] as const)('a card that can hold no track (%s) is answered false, and nothing is laid in any layer', (_word, bad) => {
    const t = track({ ...CARD, ...bad }, 0.5, SURROUND);
    expect(t.held).toBe(false);
    expect(t.faint).toEqual([]);
    expect(t.dark).toEqual([]);
    expect(t.lit).toEqual([]);
  });

  // The sweep: `return true` to `return false` at the first frame; `p > 0` to "always".
  it.each([
    ['the first frame', 0],
    ['a share under nothing', -0.5],
    ['a share that is no number', Number.NaN],
  ] as const)('at %s the track is held: the faint track whole, and no part dark or lit', (_word, p) => {
    const t = track(CARD, p, SURROUND);
    expect(t.held).toBe(true);
    expect(t.faint).toEqual(filled(CARD, 0));
    expect(t.dark).toEqual([]);
    expect(t.lit).toEqual([]);
  });

  // The sweep: `p < 1` to "always" (a share past the whole would run the lit stretch beyond the far end).
  it.each([
    ['release', 1],
    ['a share past the whole', 2.5],
    ['a share without end', Number.POSITIVE_INFINITY],
  ] as const)('at %s the lit stretch is the whole track and no longer, the surround the whole track grown', (_word, p) => {
    const t = track(CARD, p, SURROUND);
    expect(t.held).toBe(true);
    expect(t.lit).toEqual(filled(CARD, 0));
    expect(t.dark).toEqual(filled(CARD, SURROUND));
    expect(t.faint).toEqual(filled(CARD, 0));
  });

  it('between them the lit stretch is the capsule to the tell\'s share, the surround that capsule grown, and the answer is true', () => {
    for (const share of [0.25, 0.5, 0.75]) {
      const t = track(CARD, share, SURROUND);
      expect(t.held, `share ${share}`).toBe(true);
      expect(t.lit, `share ${share}`).toEqual(filled(stretch(share), 0));
      expect(t.dark, `share ${share}`).toEqual(filled(stretch(share), SURROUND));
      expect(t.faint, `share ${share}`).toEqual(filled(CARD, 0));
    }
  });

  // The sweep: the surround's guard to "always", its `&&` to `||`, `surround > 0` to `surround >= 0`.
  it.each([
    ['no surround', 0],
    ['a surround under nothing', -0.25],
    ['a surround that is no number', Number.NaN],
    ['a surround without end', Number.POSITIVE_INFINITY],
  ] as const)('with %s nothing dark is laid, and the faint and the lit stand as they do with one', (_word, surround) => {
    const t = track(CARD, 0.5, surround);
    const with1 = track(CARD, 0.5, SURROUND);
    expect(t.held).toBe(true);
    expect(t.dark).toEqual([]);
    expect(t.faint).toEqual(with1.faint);
    expect(t.lit).toEqual(with1.lit);
  });
});
