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
//
// ONE WORD READ AHEAD, BY ITS NAME (MARKS 202; AHEAD below): `boltGround`, the piece of a bent bolt's list the
// line on the ground begins at. The word stands in the contract's own sha 92e5f46b137f5758b937ce54fe237152f83aa8de
// (agent/door-cover; the scene writes it in dec79187 on agent/scene-dead) and in no main yet, and the lead's
// word is that nothing of that branch goes under this one before he says so. So the painter is built ahead on
// a stand-in (the guard of Dec 9, 1:08 PM: "build now ... parts on stand-ins"): bolt-one.ts reads the key
// through ONE cast, in ONE named line. THE DANGER OF IT IS THE ONE WRITTEN ABOVE and stands while the cast
// does: were the word renamed before a main holds it, the painter would read nothing and begin the line at
// boltOver as today, with no red here.
// PICK (mine, Dec 9; this law was found red by the cast in the round's whole list, 1 failed of 3,997): the
// law names that one line and allows no other: the casts found must be EXACTLY the lines of AHEAD, so a
// second cast, or this one moved to another file or key, is red as before. OWED, a cure of its own with this
// test first: when a main holds WorldItem.boltGround under this head, AHEAD is emptied (red), then the cast
// is taken out and the painter reads `it.boltGround`. To undo the pick: empty AHEAD.
// PAID AT MARKS 208 (Dec 10, 2026): main 817cc4b7 holds WorldItem.boltGround (src/contracts/world.ts) and
// stands under this head. AHEAD is EMPTY and `boltGround` is a fourth word of WORDS: in the contract by its
// name, read by no cast, read as the item's own in one place. THE RED, on the painter of MARKS 207 (the cast
// still in bolt-one.ts): out/work/marks/a15/words-red.log, 1 failed of 7 (the cast found where none is named). The law of a word read ahead stays
// (its two clauses hold for an empty list) for the next word a painter is built ahead of.
//
// A SECOND WORD READ AHEAD (Dec 12, 2026; the keeper's row O3450): `roots`, the places the rider has stood on
// since he crossed the Hollow Sentinel's seam (graft-seam.ts; the law of the look in graft-roots.test.ts). The
// word stands in the contract's own sha dc6f864b285ead7aa09905eaf58eab92e3784365 (agent/contract-seam-roots;
// the scene lists it in 7ed74ace96a26cbf39aca5413f4ef12f0c5e0aaf on agent/scene-seam-roots) and in no main
// under this head (a head over e6621f0f). So the painter is built ahead as the bolt's was: ONE cast in ONE
// named line, and the danger written above stands while the cast does. OWED, a cure of its own with this
// test first: when a main holds WorldItem.roots under this head, AHEAD is emptied (red), the cast is taken
// out, the painter reads `it.roots` and `roots` is a fifth word of WORDS.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

const WORDS = ['path', 'cast', 'gates', 'boltGround'] as const;
/** The casts allowed, each a file and the whole line as it stands (this file's head): words read ahead of a main. */
const AHEAD: readonly { readonly file: string; readonly line: string }[] = [
  { file: 'graft-seam.ts', line: 'const roots: unknown = (it as { roots?: unknown }).roots;' },
];
const contract = readFileSync(new URL('../../../src/contracts/world.ts', import.meta.url), 'utf8');
const dir = new URL('../../../src/world/marks/', import.meta.url);
const files = readdirSync(dir).filter((f) => f.endsWith('.ts'));

describe('the marks\' painters read the contract\'s own words of an item', () => {
  it('the contract\'s WorldItem holds `path`, `cast`, `gates` and `boltGround`, each by its name', () => {
    const from = contract.indexOf('export interface WorldItem');
    expect(from).toBeGreaterThan(-1);
    const item = contract.slice(from);
    for (const word of WORDS) expect(new RegExp(`^  readonly ${word}\\?: `, 'm').test(item), word).toBe(true);
  });

  it('no painter reads a key of an item through a cast of the item, but the one line named as read ahead', () => {
    expect(files.length).toBeGreaterThan(3);
    const found: string[] = [];
    for (const f of files) {
      const lines = readFileSync(new URL(f, dir), 'utf8').split('\n');
      lines.forEach((line) => {
        if (/\(it as \{[^}]*\}\)/.test(line)) found.push(`${f}: ${line.trim()}`);
      });
    }
    expect(found.sort()).toEqual(AHEAD.map((a) => `${a.file}: ${a.line}`).sort());
  });

  it('a word read ahead is read through its one cast alone, and each line named as read ahead holds one cast', () => {
    for (const a of AHEAD) {
      const key = /\}\)\.(\w+);$/.exec(a.line)?.[1];
      expect(key, a.line).toBeTruthy();
      expect((a.line.match(/\(it as \{/g) ?? []).length, a.line).toBe(1);
      let read = 0;
      // The painters' lines that are no comment (a line of `//`, `/**` or ` *`): the files' heads name the word freely.
      for (const f of files) {
        const code = readFileSync(new URL(f, dir), 'utf8').split('\n').filter((l) => !/^\s*(\/\/|\/\*|\*)/.test(l)).join('\n');
        read += (code.match(new RegExp(`\\.${key}\\b`, 'g')) ?? []).length;
      }
      expect(read, key).toBe(1);
    }
  });

  it.each(WORDS)('the word `%s` is read as the item\'s own in one place of the painters', (word) => {
    let read = 0;
    for (const f of files) read += (readFileSync(new URL(f, dir), 'utf8').match(new RegExp(`\\bit\\.${word}\\b`, 'g')) ?? []).length;
    expect(read, word).toBe(1);
  });
});
