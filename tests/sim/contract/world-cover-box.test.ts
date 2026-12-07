// THE BOXES A MARK'S EDGES ARE LEFT OUT OF: `WorldSink.coverBox` (the lead's ruling of Dec 7, 2026, 3:12 AM
// MT, row (a), as the scene's builder mailed it at 3:20 AM MT: "both lines left out of the box of EVERY
// body laid in the picture and of every health mark, so over a foe stands only what addendum 029 ruled").
// The edges of a danger mark are laid after the last weapon's shape (`WorldItem.edges`), so over every body
// and every health mark; the marks' painter has to know where they lie. One door of the sink, beside
// `laidBox` and `riderBox`, answers the box about the pictures of ONE item of the kind enemy or of the kind
// health, the i-th of them in the order they were laid, and null past the last.
// The form and the sentences are held here. The boxes (the view's) and the cut (the marks' painter's) are
// held by their own tests. No number of the game is typed: the one length is the plan's own outset.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { LaidBox, WorldSink } from '../../../src/contracts/world';
import { readLimit } from '../integration/limits';

readLimit();

const OUTSET = settingNumber('mark_paint_outset_L');
const ROOT = path.resolve(__dirname, '../../..');
/** Three fills of this file, no numbers of the game: nought, the least step of a count, and how many boxes the sink of this file holds. */
const NOUGHT = 0;
const ONE = 1;
const BOXES = ONE + ONE + ONE;
/** The bound of a walk in this file: no walk asks more often than once past the last box, and one more. */
const WALK_BOUND = BOXES + ONE + ONE;

const COVER_BOX_LINE = '  coverBox?(i: number): LaidBox | null;';
const RULED = 'both lines left out of the box of EVERY body laid in the picture and of every health mark, so over a foe stands only what addendum 029 ruled';

/** A sink as every sink without the word is written: the two calls every sink owes. */
const bare: WorldSink = { add: () => {}, picture: () => {} };

/** The i-th box of this file: its own place, so that no two are alike. */
function boxAt(i: number): LaidBox {
  return { x0: i * OUTSET, y0: -OUTSET, x1: (i + ONE) * OUTSET, y1: OUTSET };
}

/** A sink that holds this file's boxes and counts its askings. */
function holding(): { sink: WorldSink; asked: number[] } {
  const asked: number[] = [];
  const sink = {
    ...bare,
    coverBox: (i: number): LaidBox | null => {
      asked.push(i);
      return i >= NOUGHT && i < BOXES ? boxAt(i) : null;
    },
  } as WorldSink;
  return { sink, asked };
}

/** The walk the sentence gives a painter: i from nought until null. null where the sink has no such word. */
function walk(sink: WorldSink): LaidBox[] | null {
  const ask = (sink as { coverBox?: (i: number) => LaidBox | null }).coverBox;
  if (ask === undefined) return null;
  const boxes: LaidBox[] = [];
  for (let i = NOUGHT; i < WALK_BOUND; i += ONE) {
    const box = ask.call(sink, i);
    if (box === null) return boxes;
    boxes.push({ ...box });
  }
  throw new Error(`the walk asked ${WALK_BOUND} times and met no null`);
}

/** The rule the word gives the marks' painter beside `riderBox`: where the sink cannot say either, nothing of an item with `edges`. */
function mayLayEdges(sink: WorldSink): boolean {
  return (sink as { riderBox?: unknown }).riderBox !== undefined && (sink as { coverBox?: unknown }).coverBox !== undefined;
}

/** The comment over a line of a file, as one run of words: the comment's stars, its ticks and its line ends taken out. */
function sentenceOver(file: string, line: string): string {
  const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const at = text.indexOf(line);
  expect(at, `the line "${line.trim()}" in ${file}`).toBeGreaterThan(-ONE);
  return text.slice(text.lastIndexOf('/**', at), at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

describe('WorldSink.coverBox: the box about the pictures laid so far for one item of the kind enemy or health', () => {
  it('is optional: a sink without it is a sink still, the walk says so, and nothing of an item with `edges` is laid then', () => {
    expect('coverBox' in bare).toBe(false);
    expect(walk(bare)).toBeNull();
    expect(mayLayEdges({ ...bare, riderBox: () => null })).toBe(false);
  });

  it('is one number in and a box or null out (held by tsc)', () => {
    type Call = NonNullable<WorldSink['coverBox']>;
    const oneNumberIn: Parameters<Call> extends [number] ? true : false = true;
    const boxOrNull: ReturnType<Call> extends LaidBox | null ? true : false = true;
    const nullToo: null extends ReturnType<Call> ? true : false = true;
    const optional: undefined extends WorldSink['coverBox'] ? true : false = true;
    expect([oneNumberIn, boxOrNull, nullToo, optional]).toEqual([true, true, true, true]);
    // @ts-expect-error the answer is a box or null, never a count
    const wrong: WorldSink = { ...bare, coverBox: () => BOXES };
    expect(typeof wrong.coverBox).toBe('function');
  });

  it('a painter walks i from nought until null: every box once, in the order they were laid, and one asking past the last', () => {
    const { sink, asked } = holding();
    const typed: WorldSink = { ...bare, coverBox: (i) => (i < BOXES ? boxAt(i) : null) };
    expect(typed.coverBox?.(BOXES)).toBeNull();
    const boxes = walk(sink);
    expect(boxes).toEqual(Array.from({ length: BOXES }, (_, i) => boxAt(i)));
    expect(asked).toEqual(Array.from({ length: BOXES + ONE }, (_, i) => i));
    expect(mayLayEdges({ ...sink, riderBox: () => null })).toBe(true);
  });

  it('it reads only: a second walk of the same picture finds the same boxes', () => {
    const { sink } = holding();
    expect(walk(sink)).toEqual(walk(sink));
  });

  it('a sink with no body and no health mark laid answers null at nought, and the walk is empty, not absent', () => {
    const none: WorldSink = { ...bare, coverBox: () => null };
    expect(walk(none)).toEqual([]);
  });

  it('the sentence over coverBox says whose boxes they are, their order, the null, what is not among them, and the ruling in its words', () => {
    const said = sentenceOver('src/contracts/world.ts', COVER_BOX_LINE);
    for (const words of [
      'the kind enemy', 'the kind health', 'counted from 0', 'in the order they were laid', 'null past the last',
      'One box an item', 'The knight is not among them', 'riderBox', 'laidBox', 'edges', 'Absent', 'read it, do not keep it',
    ]) expect(said, words).toContain(words);
    expect(said).toContain(RULED);
    expect(said).toContain('addendum 029');
  });

  it('the sentence over `edges` names the third asking beside the two', () => {
    const said = sentenceOver('src/contracts/world.ts', '  readonly edges?: true | undefined;');
    for (const words of ['riderBox', 'laidBox', 'coverBox']) expect(said, words).toContain(words);
  });

  it('the README of the contract names the door, who builds it and who asks it', () => {
    const readme = fs.readFileSync(path.join(ROOT, 'src/sim/contract/README.md'), 'utf8');
    const at = readme.indexOf('`WorldSink.coverBox`');
    expect(at).toBeGreaterThan(-ONE);
    const part = readme.slice(at, readme.indexOf('\n### ', at) === -ONE ? undefined : readme.indexOf('\n### ', at));
    for (const words of ['coverBox?(i: number): LaidBox | null', 'the scene\'s builder', 'the marks\' painter', 'world-cover-box.test.ts']) expect(part, words).toContain(words);
  });
});
