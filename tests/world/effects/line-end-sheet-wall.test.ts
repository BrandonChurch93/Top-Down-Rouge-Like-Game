// THE KNIFE SHEET'S SCRIPT SAYS WHAT THE RULES GIVE OF THE WALL, AND CALLS IT UNKNOWN NO MORE
// (the keeper's row O3894, Dec 14, 2026; assets-src/fx-knife/line_end_sheet.py, its words under NOT SHOWN and in its own head).
// WHY: the sheets of the Runner's knife held at its line's end said that whether a wall cuts one of the knife's lines short is
// UNKNOWN from the search. It is not unknown: the rules lay every knife's line to the first wall, the ring's or the map's
// (src/sim/boss/runner.ts hands the knife's line the length that `toFirstWall` of src/sim/boss/role.ts gives it), and on the iPad
// all three lines of the flick are seen to end at the ring wall. So no line is cut short of a length it would else have: the wall
// IS its end. The script reads no wall; it says what the rules give, as STATED, and says what a sheet of one knife cannot show:
// a line that ends at a wall other than the one that ends the followed knife's line.
//
// WHAT THIS FILE PROVES AND WHAT NOT: the script is python and makes pictures; no test of the quick list runs it. So the clauses
// read THE SCRIPT'S OWN TEXT, as tests/world/effects/line-end-sheet-window.test.ts does, and THE RULES' OWN TEXT the words rest on,
// which this file reads and never turns. They do NOT prove a drawn sheet; the three sheets already made keep the words they were
// made with and are not made again. A clause that finds its landmark no more, or more than once, fails: the text moved and the
// words are read anew.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

const SCRIPT = 'assets-src/fx-knife/line_end_sheet.py';
const RUNNER = 'src/sim/boss/runner.ts';
const ROLE = 'src/sim/boss/role.ts';
const text = readFileSync(SCRIPT, 'utf8');
const runner = readFileSync(RUNNER, 'utf8');
const role = readFileSync(ROLE, 'utf8');

// The landmarks, each word for word as it stands in its text.
/** What the script's page says under NOT SHOWN of the wall. */
const WALL_SAID = "a line that ends at a wall other than the one that ends the followed knife\\'s line (STATED by the rules, not read by this script: every knife\\'s line ends at the first wall, the ring\\'s or the map\\'s, by toFirstWall of src/sim/boss/role.ts);";
/** The line of the page that holds it opens so. */
const NOT_SHOWN = "            'NOT SHOWN: any window but this one; any other flick or knife; ";
/** What the script's own head says of the wall, to the one who runs it. */
const HEAD_SAID = "By the rules every knife's line ends at the first wall, the ring's or the map's (`toFirstWall`, src/sim/boss/role.ts); which wall, the script does not read.)";
/** The old words, in the two shapes they stood in: neither stands any more. */
const OLD_PAGE = 'a wall cuts short';
const OLD_HEAD = 'UNKNOWN from the search';
/** The rules' text the words rest on: where the Runner's knives are laid, the one call that gives a knife's line its length, and what makes the line of it. */
const KNIVES = '    const knives: Line[] = [];';
const CALL = '      const length = toFirstWall(state.field.bounds ?? null, ring, from, a);';
const LINE = '      knives.push({ x0: from.x + 0, y0: from.y + 0, x1: from.x + d.x * length + 0, y1: from.y + d.y * length + 0, length });';
/** The rule itself, where it is written. */
const RULE = 'export function toFirstWall(bounds: Bounds | null, ring: Ring, from: Vec, aim: number): number {';

/** Where a landmark stands in a text; it stands once, or the clause fails. */
function once(mark: string, where: string, name: string): number {
  const at = where.indexOf(mark);
  expect(at, `${name}'s text holds no "${mark}"`).toBeGreaterThanOrEqual(0);
  expect(where.indexOf(mark, at + 1), `${name}'s text holds "${mark}" more than once`).toBe(-1);
  return at;
}

/** The line of a text a place stands on, whole. */
function lineAt(where: string, at: number): string {
  const from = where.lastIndexOf('\n', at) + 1;
  const to = where.indexOf('\n', at);
  return where.slice(from, to < 0 ? where.length : to);
}

describe('the knife sheet\'s script: of the wall it says what the rules give, and calls nothing UNKNOWN that the rules settle', () => {
  it('the page says under NOT SHOWN that a line ending at another wall is not shown, and that the rules end every line at the first wall', () => {
    const at = once(WALL_SAID, text, 'the script');
    expect(lineAt(text, at).startsWith(NOT_SHOWN), 'the words of the wall do not stand on the page\'s line NOT SHOWN').toBe(true);
    once(NOT_SHOWN, text, 'the script');
  });

  it('the script\'s own head says the same to the one who runs it', () => {
    once(HEAD_SAID, text, 'the script');
  });

  it('the old words stand nowhere in the script: no wall is said to cut a line short, and nothing of the wall is UNKNOWN from the search', () => {
    expect(text.includes(OLD_PAGE), `the script still says "${OLD_PAGE}"`).toBe(false);
    expect(text.includes(OLD_HEAD), `the script still says "${OLD_HEAD}"`).toBe(false);
  });

  it('the words rest on the rules\' own text: the Runner gives a knife\'s line the length to the first wall, by that call, and makes the line of it', () => {
    const order = [KNIVES, CALL, LINE].map((mark) => once(mark, runner, 'the Runner'));
    for (let i = 1; i < order.length; i++) expect(order[i - 1], `the landmark ${i} of the Runner's text stands after the landmark ${i + 1}`).toBeLessThan(order[i]);
    once(RULE, role, 'the rule');
  });
});
