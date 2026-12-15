// THE TICK A BOSS'S FLINCH BEGAN on the picture's seam (the lead's ruling of Dec 9, 2026, 12:24 PM MT, his
// order sc42 to the scene builder; src/contracts/world.ts lent by name for this ONE word; the scene
// builder's sentence of 1:04 PM MT, word for word; asked for by the bodies builder at 1:16 PM MT, whose
// reader is lordMomentOf of src/world/bodies/lord.ts): `WorldItem.flinchAt`, on a body of the form `boss`
// the tick of the hit that began its flinch in course. The plan: game-plan/ENEMIES-bosses.md l.228 (the
// flinch and its length, `boss_flinch_s`, which "never restarts"). Held here: the word's form (by tsc too),
// its place among the moments' fields, its sentence, and that the setting the sentence names is one the
// data holds.
// THE PLACE OF THE LINE, MY READING (the scene builder's word: one field after `hitAt`; the bodies builder's:
// beside `hitAt`): behind `hitAt` in the same run of fields, and behind `sweepAt`, whose own test
// (world-sweep-at.test.ts) holds it as the line right after `hitAt`. The order of an interface's fields says
// nothing to a reader. To undo: move the line.
// WHO WRITES IT is the scene (src/scenes/level/kinds.ts, DrawItem.flinchAt) and is held by the scene's own
// tests; who reads it, by the painters'. No number of the game is typed.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { WorldItem } from '../../../src/contracts/world';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const FILE = 'src/contracts/world.ts';
/** The word, the word it stands behind, and the setting its sentence names. */
const WORD = 'flinchAt';
const BEFORE = 'hitAt';
const SETTING = 'boss_flinch_s';
const NONE = 0;

/** The line of a moment's field, as the file writes it, and the form of every such line. */
const fieldLine = (word: string): string => `  readonly ${word}?: number | undefined;`;
const FIELD = /^ {2}readonly [A-Za-z]+\?: (?:number|1 \| -1) \| undefined;$/;

/** A body's item as the scene lists it, never hit: no moment of a hit on it. */
const body: WorldItem = {
  kind: 'enemy', id: 1, x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1,
  look: '', form: 'boss', t: 1, value: 0, flags: 0,
};

const lines = fs.readFileSync(path.join(ROOT, FILE), 'utf8').split('\n');

/** The comment over a line of the file, as one run of words: the comment's stars and line ends taken out. */
function sentenceOver(line: string): string {
  const text = lines.join('\n');
  const at = text.indexOf(line);
  expect(at, `${line} in ${FILE}`).toBeGreaterThan(-1);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

describe('WorldItem.flinchAt: the tick of the hit that began a boss\'s flinch in course', () => {
  it('it is optional: a body never hit has none', () => {
    expect(WORD in body).toBe(false);
    expect(body.flinchAt).toBeUndefined();
  });

  it('it is a tick as hitAt is, it may be absent, and a reader never writes it (held by tsc)', () => {
    const optional: undefined extends WorldItem['flinchAt'] ? true : false = true;
    const tick: NonNullable<WorldItem['flinchAt']> extends number ? true : false = true;
    const asHitAt: WorldItem['flinchAt'] extends WorldItem['hitAt'] ? (WorldItem['hitAt'] extends WorldItem['flinchAt'] ? true : false) : false = true;
    expect([optional, tick, asHitAt]).toEqual([true, true, true]);
    const tickOf = body.t;
    const item: WorldItem = { ...body, hitAt: tickOf, flinchAt: tickOf };
    // @ts-expect-error the moment is the scene's: a reader reads it and never writes it
    item.flinchAt = NONE;
    expect(item.hitAt).toBe(tickOf);
  });

  it('its line stands once, behind the line of hitAt in the same run of the moments\' fields', () => {
    const at = lines.indexOf(fieldLine(WORD));
    const before = lines.indexOf(fieldLine(BEFORE));
    expect(lines.filter((l) => l === fieldLine(WORD))).toEqual([fieldLine(WORD)]);
    expect(before).toBeGreaterThan(-1);
    expect(at).toBeGreaterThan(before);
    // The lines between the two are fields of the same form and nothing else: one run, no comment between.
    expect(lines.slice(before, at).filter((l) => !FIELD.test(l))).toEqual([]);
  });

  it('the sentence of the body\'s moments says it in the scene builder\'s words, behind the sentence of hitAt', () => {
    const said = sentenceOver(fieldLine('speed'));
    const bounds = [
      'flinchAt: on a body of the form boss (a boss and a lord), the tick of the hit that began its flinch in course, a tick as hitAt is',
      `a flinch is in course on the ticks of ${SETTING} from that tick, that tick the first`,
      'a hit on one of them moves hitAt and not flinchAt',
      'the first hit after them begins the next',
      'once the flinch has run out it stays that tick until then',
      'Absent where the body was never hit and on every other form',
      'A dead body\'s item keeps it as it keeps hitAt',
    ];
    for (const bound of bounds) expect(said, bound).toContain(bound);
    const places = bounds.map((bound) => said.indexOf(bound));
    expect(places).toEqual([...places].sort((p, q) => p - q));
    expect(said.indexOf('hitAt: the tick of its last hit')).toBeGreaterThan(-1);
    expect(said.indexOf('hitAt: the tick of its last hit')).toBeLessThan(places[0]!);
  });

  it('the setting the sentence names is one the data holds, and a flinch of it lasts', () => {
    expect(settingNumber(SETTING)).toBeGreaterThan(NONE);
  });
});
