// THE WORD OF THE BODY TEST. The plan has one measure for "no body uses the danger colour"
// (game-plan/GAME-PLAN-settings.md, Body test: a body passes at no more than a small share of its pixels inside
// the window of the danger colour), and its point (c) says where it is run: "Both the measure and the recolour
// are run on the sprite at its final cut size: a pass at full size does not carry to game size." So the cure is
// the packer's, at the cut, and the measure is the bodies' test on what the packer cut
// (tests/world/bodies/danger.test.ts). Both take a part only where its owner says so, in the part's own
// part.json: the word `"dangerTest": true` at the top level (the bodies' builder, Dec 12, 2026, 2:13 AM MT: "the
// owner of a part says it, not my list"; 2:26 AM: his test takes the word at the top level and as the JSON
// value true alone).
// Every part of this unit is a body and says the word: the plan measures every body at the cut, so none is left
// out for standing under the line the day it was looked at. ONE PART IS NOT HELD HERE: the Fox Plunder-Rider's
// folder is not this painter's to write (the lead's task mail of Dec 3, 2026: read only), so its word is its
// writer's and this file asks nothing of it. The tools that write a part.json (dev/build.py, and a hand-cut
// part's own make-part.py) write the word too, so a part cut again keeps it.
// Nothing here is a number of the game.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(__dirname, '../../../..');
const text = (file: string): string => readFileSync(join(ROOT, file), 'utf8');
const read = <T>(file: string): T => JSON.parse(text(file)) as T;

/** The word, as the bodies' test and the packer read it. */
const WORD = 'dangerTest';
/** The parts of the unit, by the unit's own list. */
const PARTS = Object.keys(read<{ parts: Record<string, unknown> }>('src/world/bodies/big/keys.json').parts);
/** The one part of the unit whose folder this painter does not write. */
const NOT_MINE = 'body-la1-fox-plunder-rider';
const MINE = PARTS.filter((p) => p !== NOT_MINE);
/** Does this part.json say the word: at its top level, and as the JSON value true alone. */
const says = (part: unknown): boolean => typeof part === 'object' && part !== null && !Array.isArray(part) && (part as Record<string, unknown>)[WORD] === true;
const partJson = (part: string): Record<string, unknown> => read<Record<string, unknown>>(`assets-src/${part}/part.json`);

describe('the word of the body test in the big bodies\' parts', () => {
  it('reads the unit\'s list, the part it does not hold among it', () => {
    expect(PARTS.length).toBeGreaterThan(0);
    expect(new Set(PARTS).size).toBe(PARTS.length);
    expect(PARTS).toContain(NOT_MINE);
    expect(MINE).not.toContain(NOT_MINE);
    expect(MINE.length).toBeLessThan(PARTS.length);
    expect(MINE.length).toBeGreaterThan(0);
  });

  it('reads the part.json of the folder it names', () => {
    expect(PARTS.filter((p) => partJson(p)['part'] !== p)).toEqual([]);
  });

  it('finds the word in every part of the unit but the one it does not hold', () => {
    expect(MINE.filter((p) => !says(partJson(p)))).toEqual([]);
  });

  it('CONTROL: reads no word where none stands, and none in another form or another place', () => {
    for (const p of MINE) {
      const whole = partJson(p);
      const { [WORD]: said, ...bare } = whole;
      expect(said, p).toBe(true);
      expect(says(bare), `${p} without the word`).toBe(false);
      expect(says({ ...bare, [WORD]: 'true' }), `${p}, the word as a string`).toBe(false);
      expect(says({ ...bare, [WORD]: false }), `${p}, the word said no`).toBe(false);
      expect(says({ ...bare, size: { ...(bare['size'] as object), [WORD]: true } }), `${p}, the word under its size`).toBe(false);
      expect(says({ ...bare, looks: [{ [WORD]: true }] }), `${p}, the word under a look`).toBe(false);
      expect(says({ ...bare, [WORD]: true }), `${p}, the word set back`).toBe(true);
    }
    expect(says(null)).toBe(false);
    expect(says([{ [WORD]: true }])).toBe(false);
  });

  it('has the word written by the tool that writes each part.json', () => {
    /** The word as a tool of Python writes it into the part it dumps. */
    const written = `'${WORD}': True`;
    const tools = new Set<string>();
    for (const p of MINE) {
      const own = `assets-src/${p}/make-part.py`;
      tools.add(existsSync(join(ROOT, own)) ? own : 'src/world/bodies/big/dev/build.py');
    }
    expect(tools.has('src/world/bodies/big/dev/build.py')).toBe(true);
    expect([...tools].filter((t) => !text(t).includes(written))).toEqual([]);
    // CONTROL: the reading tells a tool without the word from one with it
    expect(''.includes(written)).toBe(false);
    expect(`part = {'part': name, ${written}}`.includes(written)).toBe(true);
  });
});
