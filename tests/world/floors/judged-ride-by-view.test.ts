// NO TEST OF THE FLOORS OR OF THE LIGHT TYPES THE NAME OF A JUDGED RIDE (the capture builder's mail of Dec 12,
// 2026, 12:49 AM MT, by the lead's cap79: the eighth round's record of the stored rides took the lord's ride
// out and set another in its place under another name, and two tests of this folder that typed the old name
// went red on the cut for a file that was no longer there; "If you read the ride by the config's view ... and
// not by its name, the mend outlives the next record").
//
// WHAT IS HELD: in the code of every test file and helper of tests/world/floors and tests/world/light (their
// comments apart) no string names a file of the judged rides' folder. A test that rides a judged ride asks the
// showcase's own file for it by the unit's and the view's key (tests/world/floors/showcase-ride.ts), so that a
// new record of the rides moves the name in one place.
// THE TEST BITES: the files read are more than one, and the reader finds such a name where one is typed (a line
// made here, of no file).
// NOT HELD HERE, said so (row O3989 of work/OWED.md, the reader as it reads, by words alone): a name that is not
// one whole string beginning with the folder and ending in .json: one put together from pieces (a join of the
// folder and a file, a string with a part filled in at its start), or one with anything before the folder; the
// rides of the other stored folder, whose names carry no window and no judged seed
// and which a record of the judged rides does not take out; the records under proof/ (JSON, what was measured
// on which ride, not code); what a view names (the tests that ride it hold what they need of it by their own
// biting clauses).
// Not about the view. No number of the game is typed.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { withoutLineComment } from './code';

const HERE = import.meta.dirname;
const FOLDERS = [HERE, join(HERE, '..', 'light')];
/** The judged rides' folder, as a path of the build begins with it (config/showcase.json, every view's `replay`). */
const FOLDER = ['judged', '/'].join('');

/** The code of a file without its comments: the blocks, then what follows two slashes on a line that are not part of an address (code.ts, the one cut of the floors' tests; row O3991). */
function code(text: string): string {
  return text.replace(/\/\*[\s\S]*?\*\//g, '').split('\n').map(withoutLineComment).join('\n');
}

/** The strings of a piece of code that name a file of the judged rides' folder. */
function typed(text: string): string[] {
  const found: string[] = [];
  for (const m of code(text).matchAll(/(['"`])((?:(?!\1).)*)\1/g)) if (m[2]!.startsWith(FOLDER) && m[2]!.endsWith('.json')) found.push(m[2]!);
  return found;
}

describe('a judged ride is read by the showcase\'s view, and no test of the floors or of the light types its name', () => {
  const files = FOLDERS.flatMap((dir) => readdirSync(dir).filter((f) => f.endsWith('.ts')).sort().map((f) => join(dir, f)));

  it('the reader finds a typed name, and leaves a comment and a ride of the other folder alone', () => {
    const name = `${FOLDER}a-ride.json`;
    expect(typed(`const RIDE = '${name}';`)).toEqual([name]);
    expect(typed(`// const RIDE = '${name}';\n/* '${name}' */ const OTHER = 'replays/a-ride.json';`)).toEqual([]);
    expect(files.length).toBeGreaterThan(1);
  });

  it('no file of tests/world/floors or tests/world/light names a judged ride in its code', () => {
    const faults = files.flatMap((file) => typed(readFileSync(file, 'utf8')).map((name) => `${file.slice(join(HERE, '..', '..', '..').length + 1)}: types ${name}`));
    expect(faults).toEqual([]);
  });
});
