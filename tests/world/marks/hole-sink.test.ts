// A SINK THAT CUTS: A CONE'S PIECES WHERE NO WASH IS ASKED, AND A PICTURE AS THE SINK BELOW'S OWN (hole.ts,
// bandsOf and cutSink; the keeper's rows O2686 and O2699, the mutation sweep of src/world/marks/, a head a
// group: hole.ts, group 6).
// The file's own words, of bandsOf: "`wash`: through that sink's `wash` where it has one"; of cutSink: "A
// picture is not cut: every word of it goes on as it came".
// The sweep left two changed copies that no test of the list failed on: bandsOf's `wash = false` read as
// `true` (every test that laid a cone through a sink with a wash SAID the word), and cutSink's own `picture`
// taken out (the sink it gives is made over the sink below, so the picture was still found, but asked of the
// cutting sink, not of the sink below; no test's sink minded whose it was asked of). Here both are asked.
// The cone, the cut, the colours and the picture's words are the test's own.
import { describe, expect, it, vi } from 'vitest';
import { bandsOf, cutSink, lessOf } from '../../../src/world/marks/hole';
import type { WorldSink } from '../../../src/contracts/world';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

type Call = { way: 'add' | 'wash' | 'picture'; words: unknown[]; asked: unknown };
/** A sink of the test's own that writes down what is laid through it, and of whom each way was asked. */
const written = (): { sink: WorldSink; calls: Call[] } => {
  const calls: Call[] = [];
  const sink = {
    add(this: unknown, ...words: unknown[]): void { calls.push({ way: 'add', words, asked: this }); },
    wash(this: unknown, ...words: unknown[]): void { calls.push({ way: 'wash', words, asked: this }); },
    picture(this: unknown, ...words: unknown[]): void { calls.push({ way: 'picture', words, asked: this }); },
  };
  return { sink: sink as unknown as WorldSink, calls };
};
/** All of the ground from x = `from` on is taken. */
const taking = (from: number) => lessOf([[-1, 0, -from]]);
const COLOUR = 0x2468ac;

describe('hole.ts, bandsOf: a cone laid with no word of a wash', () => {
  // A cone about 3, -2 towards its right, bands at 0.2, 0.6 and 1; the cut takes all from 0.3 to the right
  // of its middle on.
  const cone = (wash?: boolean): { met: boolean; calls: Call[] } => {
    const { sink, calls } = written();
    const cut = cutSink(sink, taking(3.3), 0.01, 0.02, 0.05);
    const bands = wash === undefined ? bandsOf(cut, COLOUR, 1) : bandsOf(cut, COLOUR, 1, wash);
    if (!bands) throw new Error('a sink that cuts gave no way to lay a cone');
    return { met: bands(3, -2, 0, 0.5, [0.2, 0.6, 1]), calls };
  };

  it('its pieces go through add, none through the wash the sink below has', () => {
    const unsaid = cone();
    expect(unsaid.met).toBe(true);
    expect(unsaid.calls.length).toBeGreaterThan(0);
    expect(unsaid.calls.map((c) => c.way).filter((w) => w !== 'add')).toEqual([]);
    expect(unsaid.calls.map((c) => c.words)).toEqual(cone(false).calls.map((c) => c.words));
  });

  it('with the word said they go through that wash, none through add', () => {
    const said = cone(true);
    expect(said.met).toBe(true);
    expect(said.calls.length).toBeGreaterThan(0);
    expect(said.calls.map((c) => c.way).filter((w) => w !== 'wash')).toEqual([]);
  });
});

describe('hole.ts, cutSink: a picture through a sink that cuts', () => {
  const WORDS = ['a picture', 1, -2, 3, 4, 0.5, 0xffffff, 0.75];

  it('goes on word for word, once, asked of the sink below as its own', () => {
    const { sink, calls } = written();
    const cut = cutSink(sink, taking(4), 0.01);
    (cut.picture as (...words: unknown[]) => void)(...WORDS);
    expect(calls).toHaveLength(1);
    expect(calls[0]!.way).toBe('picture');
    expect(calls[0]!.words).toEqual(WORDS);
    expect(calls[0]!.asked).toBe(sink);
  });

  it('and through a cut laid on a cut, of the lowest sink still', () => {
    const { sink, calls } = written();
    const upper = cutSink(cutSink(sink, taking(4), 0.01), taking(5), 0.01);
    (upper.picture as (...words: unknown[]) => void)(...WORDS);
    expect(calls).toHaveLength(1);
    expect(calls[0]!.words).toEqual(WORDS);
    expect(calls[0]!.asked).toBe(sink);
  });
});
