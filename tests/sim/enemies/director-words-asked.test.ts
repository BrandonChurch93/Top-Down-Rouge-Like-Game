// THE DIRECTOR'S WORDS ARE ASKED OF THE CONTRACT (work/OWED.md O433, O43, O1884; the lead's word of Dec 6,
// 2026, 10:05 PM MT: "the contract names the shared words and holds the one reader of each ...; the data
// stays where it lies; NO HASH MOVES"). src/sim/contract/director-words.ts: "A module's own bag (`own`, `ai`)
// is its owner's to shape, and no other module reads it: but for the words named here."
// The enemies read six words of the director's bag: the lesson's beat (lessonOf: the Cut-in's lesson cap and
// the reserved place of a role's first tell), a ring's gap (ringGapAt), a ground stampede's crossing
// (crossingAt) and the bodies its running warnings have promised (promisedBodies). Each was a typed string
// in src/sim/enemies/index.ts and hand.ts. Held here, by the text of the files: no file of the enemies'
// folder names the director's bag, so that a word of it can be asked through the contract's readers alone.
// That each reading says what the line it took the place of said, on the real loop, is the contract's own
// test (tests/sim/integration/director-words-ride.test.ts); that the Cut-in's cap, the reserved place, the
// gap and the crossing behave is held by their own tests of this folder and of the director's.
// No number of the game is typed: there is none here.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DIRECTOR_WORDS } from '../../../src/sim/contract/index';
import { RIDE_LIMIT_MS } from './driver';

/** A count's step and a count that has not begun: no numbers of the game. */
const ONE = 1;
const NONE = 0;

const FOLDER = join(import.meta.dirname, '..', '..', '..', 'src', 'sim', 'enemies');

/** Every file of rules under a folder, the folders under it too, each with its text; in the order of their names. */
function filesOf(folder: string): { name: string; text: string }[] {
  const out: { name: string; text: string }[] = [];
  for (const name of readdirSync(folder).sort()) {
    const at = join(folder, name);
    if (statSync(at).isDirectory()) out.push(...filesOf(at));
    else if (name.endsWith('.ts')) out.push({ name: relative(FOLDER, at), text: readFileSync(at, 'utf8') });
  }
  return out;
}

/** The lines of a text that name the director's own bag, each with its number from one. */
function namesTheBag(text: string): string[] {
  return text.split('\n').map((line, i) => ({ line, n: i + ONE })).filter((row) => /\bdirector\s*\.\s*own\b/.test(row.line)).map((row) => `l.${row.n}: ${row.line.trim()}`);
}

describe('the enemies ask the director\'s words of the contract\'s readers, and read its bag nowhere', () => {
  const files = filesOf(FOLDER);

  it('the folder is read: it holds the module\'s index and the hands\' shared file', () => {
    expect(files.map((f) => f.name)).toEqual(expect.arrayContaining(['index.ts', 'hand.ts']));
  }, RIDE_LIMIT_MS);

  it('no file of the enemies\' folder names the director\'s own bag', () => {
    const faults = files.flatMap((f) => namesTheBag(f.text).map((line) => `${f.name} ${line}`));
    expect(faults).toEqual([]);
  }, RIDE_LIMIT_MS);

  it('the reader of this test finds a line that names the bag, and no line that names another thing of the director', () => {
    expect(namesTheBag('const bag = state.director.own;\nconst held = state.director.heldElites;')).toEqual(['l.1: const bag = state.director.own;']);
    // The contract names words: a clause on none would be empty.
    expect(DIRECTOR_WORDS.length).toBeGreaterThan(NONE);
  }, RIDE_LIMIT_MS);
});
