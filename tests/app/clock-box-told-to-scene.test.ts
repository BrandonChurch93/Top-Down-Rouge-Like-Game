// THE PAGE TELLS THE SCENE NO BOX IT COVERS: THE RUN'S CLOCK STANDS ON THE UPPER GATE'S SPIKES STILL
// (the keeper's row O2577, marked for the first ten minutes; LOT HH of floor reader 8, the keeper's order of
// Dec 11, 2026, 4:43 PM MT: "where a test can hold it and none stands: write the failing test, one new file a
// row ... red first; you cure nothing").
//
// THE PLAN. game-plan/SCREENS-run.md l.111 and l.225, the run's clock: "large white serif numerals, no box",
// "Top-center, below experience bar". The row, by the lead (his pm171 of Dec 10, 2026, 1:51 AM MT): "on the
// sideways phone at the fields top the runs clock is drawn across the upper gates spikes of land 1 ... it is
// the interfaces place, not the walls". HOW IT WAS SETTLED (src/contracts/level-scene.ts, `setCovered`, its own
// words; the lead's ct53 of 5:43 AM MT): the page tells the scene, at a frame, the boxes it covers, in two
// lists: `figures`, and `standing`, "the boxes under which it draws its standing pictures thin (the run's
// clock; the keeper's row O2577)"; "Told by the page (src/app/)"; "a scene that is never told draws as before".
// The scene's half is built and held (tests/scenes/level/standing-under-clock.test.ts; the door's form,
// tests/sim/integration/level-scene-covered.test.ts). The app's half: no line of src/app or src/ui names the
// door (the scene's builder's reading of Dec 11, 7:26 AM and 10:51 AM MT on the row; rg on main c8fa7029, 0).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. On the sideways phone, at the field's top of Land 1, the run's
// clock is drawn across the spikes of the upper gate, as it was: the scene is never told the clock's box, so
// it draws the gate as before.
//
// WHAT IS HELD. The page runs in a browser alone; what a test of Node holds of it is its lines, read (as
// tests/app/small-bar-ride.test.ts and tests/app/stilled-view.test.ts read src/app/game.ts):
//   1. CONTROL, which holds today: the scene's contract names the door with its second list, `standing`.
//   2. A file of src/app calls the door (FAILS today).
//   3. One call at least hands the second list, the one the clock's box goes in (FAILS today).
// NOT HELD HERE: which box is handed (the clock's own, in the canvas's device pixels, "while the HUD shows it":
// the app's builder's to lay and to hold); when it is told and taken back; the first list (the damage figures
// under the boss warning's banner, row O893 (iii), whose call is also not made); the look on the page, which
// is the lead's and the look sample's after the call. This file is the failing test alone.
// No number of the game is typed: what is typed is the door's own name and the folders read.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { READS_FILES_MS } from '../ui/fit/patience';

/** The scene's door (src/contracts/level-scene.ts) and the name of its second list. */
const DOOR = 'setCovered';
const SECOND = 'standing';
const CONTRACT = join('src', 'contracts', 'level-scene.ts');
/** The page's folder: the door's own words say who tells ("Told by the page (src/app/)"). */
const PAGE = join('src', 'app');

/** Every file of code under a folder, the folders under it too. */
function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const at = join(dir, entry.name);
    if (entry.isDirectory()) return files(at);
    return /\.(ts|tsx|mts)$/.test(entry.name) ? [at] : [];
  });
}
/** A file's code without its comments: a door named in a comment is no call. */
const code = (source: string): string => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
/**
 * The calls of the door in a file's code, each as what stands between its brackets: `x.setCovered(...)` and
 * `x.setCovered?.(...)` alike. A declaration of the door (its name before a bracket with no dot before it) is no call.
 */
function calls(source: string): string[] {
  const text = code(source);
  const found: string[] = [];
  const begin = new RegExp(`\\.\\s*${DOOR}\\s*(\\?\\.)?\\s*\\(`, 'g');
  for (let hit = begin.exec(text); hit !== null; hit = begin.exec(text)) {
    let depth = 1, at = hit.index + hit[0].length;
    const from = at;
    while (at < text.length && depth > 0) { const c = text[at]!; if ('([{'.includes(c)) depth += 1; else if (')]}'.includes(c)) depth -= 1; at += 1; }
    found.push(text.slice(from, at - 1));
  }
  return found;
}
/** How many things a call hands: its commas at the call's own depth, and one (none for an empty call). */
function handed(args: string): number {
  if (args.trim() === '') return 0;
  let depth = 0, count = 1;
  for (const c of args) { if ('([{'.includes(c)) depth += 1; else if (')]}'.includes(c)) depth -= 1; else if (c === ',' && depth === 0) count += 1; }
  return /,\s*$/.test(args) ? count - 1 : count;
}

describe('the page tells the scene the box of the run\'s clock (row O2577; src/contracts/level-scene.ts `setCovered`)', () => {
  const told = files(PAGE).map((file) => ({ file, calls: calls(readFileSync(file, 'utf8')) })).filter((f) => f.calls.length > 0);

  it('CONTROL: the scene\'s contract names the door and its second list, and the reader finds a call where one is written', () => {
    const contract = code(readFileSync(CONTRACT, 'utf8'));
    expect(contract, `${CONTRACT} names ${DOOR}`).toMatch(new RegExp(`\\b${DOOR}\\?\\(`));
    expect(contract, `${CONTRACT} names the list ${SECOND}`).toMatch(new RegExp(`\\b${SECOND}\\?:`));
    expect(files(PAGE).length, `the files of ${PAGE}`).toBeGreaterThan(0);
    // The reader's own proof, on lines of this file's making: a call with one list, a call with two, a comment.
    expect(calls(`scene.${DOOR}?.(boxes);\n// scene.${DOOR}(a, b)\nview.${DOOR}(null, [clock]);`).map(handed)).toEqual([[DOOR].length, [DOOR, SECOND].length]);
  }, READS_FILES_MS);

  it('a file of the page calls the door', () => {
    expect(told.map((f) => f.file), `the files of ${PAGE} that call ${DOOR}`).not.toEqual([]);
  }, READS_FILES_MS);

  it('one call at least hands the second list, where the clock\'s box goes', () => {
    const two = told.flatMap((f) => f.calls).filter((args) => handed(args) >= [DOOR, SECOND].length);
    expect(two.length, `the calls of ${DOOR} that hand ${SECOND}`).toBeGreaterThan(0);
  }, READS_FILES_MS);
});
