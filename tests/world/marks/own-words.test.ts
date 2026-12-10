// THE PAINTERS READ THE CONTRACT'S OWN WORDS (a row of my own list, named in the mail of MARKS 84: "the cast
// of it.path in trail.ts, red first").
//
// Three words of an item were first read by the marks' painters BEFORE the contract held them, each through
// a cast of the item to a thing with that key: `path` (trail.ts, the Fox's dust trail), `cast` (paint.ts,
// castOf: the discs of a lingering patch's group) and `gates` (paint.ts, gapsOf: the ring wall's gates). The
// contract holds all three now (src/contracts/world.ts, WorldItem). A key read through a cast is a key the
// compiler does not hold: were the contract's word renamed, the painter would go on reading the old one,
// find nothing and lay nothing, with no red anywhere.
//
// THE LAW ASKED:
//   - each of the three words stands in the contract's WorldItem by its name;
//   - no painter of the marks (src/world/marks/*.ts; the dev pages are no painters) reads a key of an item
//     through a cast of the item: `(it as { ... })`.
// What a painter does with the VALUE is not asked here: each still reads it as a thing that may be anything
// (a list that is none, a place that is no number: nothing thrown, as its own tests hold).
// NOT ASKED: sweep.ts, sweepPart and beamPart, whose `it` is typed `unknown` by their own word (they are
// handed things that are no items by their tests): no cast of a WorldItem.
//
// Written BEFORE the cure (red first): the three casts stood when it was first run. No picture is read.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

const WORDS = ['path', 'cast', 'gates'] as const;
const contract = readFileSync(new URL('../../../src/contracts/world.ts', import.meta.url), 'utf8');
const dir = new URL('../../../src/world/marks/', import.meta.url);
const files = readdirSync(dir).filter((f) => f.endsWith('.ts'));

describe('the marks\' painters read the contract\'s own words of an item', () => {
  it('the contract\'s WorldItem holds `path`, `cast` and `gates`, each by its name', () => {
    const from = contract.indexOf('export interface WorldItem');
    expect(from).toBeGreaterThan(-1);
    const item = contract.slice(from);
    for (const word of WORDS) expect(new RegExp(`^  readonly ${word}\\?: `, 'm').test(item), word).toBe(true);
  });

  it('no painter reads a key of an item through a cast of the item', () => {
    expect(files.length).toBeGreaterThan(3);
    const found: string[] = [];
    for (const f of files) {
      const lines = readFileSync(new URL(f, dir), 'utf8').split('\n');
      lines.forEach((line, k) => {
        if (/\(it as \{[^}]*\}\)/.test(line)) found.push(`${f} l.${k + 1}: ${line.trim()}`);
      });
    }
    expect(found).toEqual([]);
  });

  it.each(WORDS)('the word `%s` is read as the item\'s own in one place of the painters', (word) => {
    let read = 0;
    for (const f of files) read += (readFileSync(new URL(f, dir), 'utf8').match(new RegExp(`\\bit\\.${word}\\b`, 'g')) ?? []).length;
    expect(read, word).toBe(1);
  });
});
