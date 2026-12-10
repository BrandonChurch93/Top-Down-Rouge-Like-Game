// A BODY OF A BAKED PART HELD IN ICE IS AS LIGHT AS AN UNBAKED ONE (OWED O2504, the bodies' builder's row, named by
// the lead on Dec 9, 2026, 8:59 PM MT: "a body of a baked part held in ice is darker than an unbaked one
// (src/world/bodies/ice.ts, iceTint: the whole colour times the picture)"). A TEST ALONE, by the weapons' helper
// under the lead's order of Dec 10, 2026, 7:54 AM MT: no file of src is moved and no other file of tests; the cure,
// and whether another measure is the right one, are the bodies' builder's.
//
// WHAT IS READ. The real painter (src/world/bodies/regular.ts, regularPainter) paints one held body twice, clear of
// every danger mark and over one: from a book whose part keeps its edge as a frame of its own, and from a book whose
// part says `baked` (the two books of tests/world/bodies/baked.test.ts, written anew here). Of what it lays, the
// body's OWN pictures are taken, in the order laid (the pieces of the ice are other pictures: the cluster stands
// behind the body, the panes before its sides, the row before its feet: ice.ts, GLASS). One place INSIDE the body is
// then followed through them, where its key's picture has the colour `c`:
//   - a key laid in a tint is that colour times the key, channel by channel (ice.ts, iceTint: "The colour times the
//     picture"), laid over what lies under it at its opacity, or ADDED to it at its opacity where the call says so
//     (src/contracts/world.ts, WorldSink.picture: `tint`, `alpha`, `add`);
//   - a shape of the body (`flash-`: the wash, the hit's pulse) is its colour whole, laid over at its opacity;
//   - an edge of its own (`edge-`) lays nothing inside the body.
//
// THE RULE HELD (the row's word is "darker"; it names no measure). PICK, mine, marked: THE PLACE WHERE THE KEY IS
// WHITE, its lightest, channel by channel: there a held baked body is no darker than a held unbaked one. It is the
// LEAST that "not darker" can ask of a tint: a colour times a picture leaves black black (the lead's ruling of
// Dec 6, 2026, 6:58 AM MT, "the veil laid so that the edge stays dark", which this file holds too, below), while a
// wash laid over lifts black toward the ice; so under any tint every place darker than white stays under the washed
// one, and the white place alone can meet it. To undo: another measure in `lightest` (the mean of a real key).
//
// No number of the game is typed: every colour and opacity is the painter's own call or ice.ts's own word; FULL is a
// channel's whole, the machine's; WHITE is the contract's plain tint.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { FLAG } from '../../../src/world/index';
import { PAINTED } from '../../../src/world/bodies/index';
import { regularBody, regularPainter } from '../../../src/world/bodies/regular';
import type { FrameBook, FrameFacts } from '../../../src/world/bodies/regular';
import { glassStands } from '../../../src/world/bodies/ice';
import { BODY_TEST_LIMIT_MS } from './limit';
import { withWord } from './made';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

/** A channel's whole, and the tint that leaves a picture as it is. The machine's and the contract's. */
const FULL = 0xff;
const WHITE = 0xffffff;
const BLACK = 0x000000;
type Rgb = [number, number, number];
const channels = (rgb: number): Rgb => [(rgb >> 16) & FULL, (rgb >> 8) & FULL, rgb & FULL];

const BOAR = PAINTED[0]!;
const ELITE = PAINTED.find((b) => b.elite === true)!;
const item = (look: string, form: string, over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look, form, t: 0, value: 1, flags: 0, ...over });
type Laid = { frame: string; tint: number; alpha: number; add: boolean };

/** The test's own frames (a picture's size and anchor, none of the game's), as baked.test.ts has them. */
const FACTS: FrameFacts = { wL: 1, hL: 2, ax: 0.5, ay: 0.9 };
/** A part whose edge is a frame of its own; and a baked part as the sheets give it: `baked` on every frame, no `edge-`. */
const two: FrameBook = () => FACTS;
const baked: FrameBook = (name) => (name.includes('/edge-') ? null : { ...FACTS, baked: true });

/** The body's own pictures of one held body, in the order laid. `over`: its ice lies over a danger mark. */
function held(book: FrameBook, elite: boolean, over: boolean): Laid[] {
  const laid: Laid[] = [];
  const sink = withWord({
    now: 0, markOver: () => over,
    add: () => { throw new Error('a painted body lays no stand-in shape'); },
    picture: (frame, _x, _y, _sx, _sy, _rot, tint, alpha, _ax, _ay, add) => { laid.push({ frame, tint, alpha, add: add === true }); },
  } as WorldSink);
  const of = elite ? regularBody(ELITE.id, ELITE.part, true) : regularBody(BOAR.id, BOAR.part);
  regularPainter(of, book)(item(of.id, elite ? 'elite' : 'regular', { flags: FLAG.stunned }), sink);
  return laid.filter((l) => l.frame.startsWith(`${of.part}/`));
}

/** One place inside the body, where its key has the colour `c`, after every picture of `laid`. */
function seen(laid: Laid[], c: number): Rgb {
  const key = channels(c);
  let out: Rgb | null = null;
  for (const l of laid) {
    if (l.frame.includes('/edge-')) continue;
    const tint = channels(l.tint);
    const px: Rgb = l.frame.includes('/flash-') ? tint : [(key[0] * tint[0]) / FULL, (key[1] * tint[1]) / FULL, (key[2] * tint[2]) / FULL];
    const under: Rgb = out ?? px;
    out = l.add
      ? [Math.min(FULL, under[0] + px[0] * l.alpha), Math.min(FULL, under[1] + px[1] * l.alpha), Math.min(FULL, under[2] + px[2] * l.alpha)]
      : [under[0] + (px[0] - under[0]) * l.alpha, under[1] + (px[1] - under[1]) * l.alpha, under[2] + (px[2] - under[2]) * l.alpha];
  }
  expect(out, 'the body lays a picture of its own').not.toBeNull();
  return out!;
}

/** The measure (PICK, the file's head): the place where the key is white. */
const lightest = (laid: Laid[]): Rgb => seen(laid, WHITE);

const CASES = [
  { name: 'a regular, clear of a mark', elite: false, over: false },
  { name: 'an elite, clear of a mark', elite: true, over: false },
  { name: 'a regular, its ice over a danger mark', elite: false, over: true },
  { name: 'an elite, its ice over a danger mark', elite: true, over: true },
];

describe('O2504: a body of a baked part held in ice is as light as an unbaked one (src/world/bodies/ice.ts, iceTint; regular.ts)', () => {
  it('the premise: the painted ice stands in both books, the unbaked held body wears a wash over a plain key, and the baked one is told apart by its book alone', () => {
    expect([glassStands(two), glassStands(baked)]).toEqual([true, true]);
    for (const c of CASES) {
      const plain = held(two, c.elite, c.over);
      const keys = plain.filter((l) => !l.frame.includes('/flash-') && !l.frame.includes('/edge-'));
      expect(keys.map((l) => [l.tint, l.alpha, l.add]), c.name).toEqual([[WHITE, 1, false]]);
      // the wash is the last of its pictures: its own shape in one colour, laid over, less than whole
      const wash = plain.at(-1)!;
      expect([wash.frame.includes('/flash-'), wash.add, wash.alpha > 0 && wash.alpha < 1], c.name).toEqual([true, false, true]);
      // and the place where its key is white reads as that wash alone has it
      const ice = channels(wash.tint);
      expect(lightest(plain), c.name).toEqual(ice.map((v) => FULL + (v - FULL) * wash.alpha));
      // the baked body lays its key and no edge of its own
      expect(held(baked, c.elite, c.over).some((l) => l.frame.includes('/edge-')), c.name).toBe(false);
    }
  });

  for (const c of CASES) {
    it(`${c.name}: where its key is white, the held baked body is no darker than the held unbaked one, channel by channel`, () => {
      const plain = lightest(held(two, c.elite, c.over));
      const cold = lightest(held(baked, c.elite, c.over));
      const darker = cold.map((v, k) => plain[k]! - v);
      expect({ baked: cold, unbaked: plain, darkerBy: darker.map((d) => Math.max(0, d)) }).toEqual({ baked: cold, unbaked: plain, darkerBy: [0, 0, 0] });
    });
  }

  it('THE EDGE STAYS DARK (the lead\'s ruling of Dec 6, 2026, 6:58 AM MT), whatever the cure: where its key is black the held baked body is black, and the washed one is not', () => {
    for (const c of CASES) {
      expect(seen(held(baked, c.elite, c.over), BLACK), c.name).toEqual([0, 0, 0]);
      expect(seen(held(two, c.elite, c.over), BLACK).some((v) => v > 0), c.name).toBe(true);
    }
  });
});
