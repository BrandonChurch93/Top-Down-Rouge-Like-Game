// WHOSE MISSILE A SHOT IS, ON ITS ITEM: the one word the effects' painter asked for (his fx88 of Dec 10,
// 2026, 9:36 PM MT, by the lead's ct86 of 10:04 PM MT: "Yours to answer him directly: yes with the words name
// and its values, or another road that holds the same; additive, a failing test first"; the painter's word of
// 10:10 PM MT: "on kind `shot` the item says which missile it is", his pick "the look of the body that loosed
// it"). READ before the word: the scene writes `look` on a shot as on a hazard (src/scenes/level/model.ts,
// `it.look = hazardLook(shape, h.class)`; tests/world/effects/shots.test.ts builds one with it), so `look` is
// not free on the kind and the word is a key of its own, `by`.
// Held here: the word's form (by tsc too), that it may be absent and is never written by a reader, and its
// sentence. What the scene writes and what the painter lays are held by their own tests.
// No number of the game is typed: the body's id is read from the catalogue.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { catalogue, settingNumber } from '../../../src/data/index';
import type { WorldItem } from '../../../src/contracts/world';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const BODY = settingNumber('rider_body_radius_L');
/** The word, and the line that types it. */
const WORD = 'by';
const LINE = `  readonly ${WORD}?: string | undefined;`;
/** The line it stands beside: the last word of a shot's flight. */
const FLOWN = '  readonly flown?: number | undefined;';
/** The ids of the bodies of the data: the catalogue's, as an enemy's item says one in `look`. */
const BODIES = Object.values(catalogue).flatMap((group) => group.order).filter((id) => id.startsWith('enemy_'));

/** A shot's item with no word: a missile the rules tell no shooter of. */
const bare: WorldItem = {
  kind: 'shot', id: 1, x: 0, y: 0, x2: 0, y2: 0, size: BODY, size2: 0, angle: 0, arc: 0, facing: 1,
  look: '', form: 'live', t: 0, value: 0, flags: 0,
};

/** The seam's lines, and the sentence over one of them as one run of words: the comment's stars and line ends taken out. */
const seam = (): string[] => fs.readFileSync(path.join(ROOT, 'src/contracts/world.ts'), 'utf8').split('\n');
function sentenceOver(line: string): string {
  const text = seam().join('\n');
  const at = text.indexOf(line);
  expect(at, `${line} in src/contracts/world.ts`).toBeGreaterThan(-1);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

describe('WorldItem.by: the body that loosed a shot', () => {
  it('the data names bodies to say (the stage of this file)', () => {
    expect(BODIES.length).toBeGreaterThan(0);
    expect(new Set(BODIES).size).toBe(BODIES.length);
  });

  it('the seam types it once, a word that may be absent, beside `flown`', () => {
    const lines = seam();
    const typed = lines.filter((line) => line.trimStart().startsWith(`readonly ${WORD}?:`));
    expect(typed).toEqual([LINE]);
    // Beside `flown`: nothing but its own sentence stands between the two lines.
    const at = lines.indexOf(LINE);
    const from = lines.lastIndexOf(FLOWN, at);
    expect(from, `${FLOWN} over ${LINE}`).toBeGreaterThan(-1);
    const between = lines.slice(from + 1, at).map((line) => line.trim());
    expect(between.every((line) => line.startsWith('/**') || line.startsWith('*')), 'only its own sentence stands between').toBe(true);
  });

  it('it may be absent, it is a word, and a reader never writes it (held by tsc)', () => {
    const optional: undefined extends WorldItem['by'] ? true : false = true;
    const aWord: NonNullable<WorldItem['by']> extends string ? true : false = true;
    expect([optional, aWord]).toEqual([true, true]);
    expect(WORD in bare).toBe(false);
    expect(bare.by).toBe(undefined);
    for (const id of BODIES) {
      const loosed: WorldItem = { ...bare, by: id };
      expect(loosed.by).toBe(id);
      // The word stands beside the kind's own: it takes the place of none of them.
      expect([loosed.kind, loosed.look, loosed.form]).toEqual([bare.kind, bare.look, bare.form]);
    }
    const back: WorldItem = { ...bare, by: BODIES[0]! };
    // @ts-expect-error the word is the scene's: a reader reads it and never writes it
    back.by = undefined;
    // @ts-expect-error a body's id of the data is a word, not the number of the body in the state
    const numbered: WorldItem = { ...bare, by: bare.id };
    expect(numbered.kind).toBe(bare.kind);
  });

  it('the sentence: on which item, what the word is, who writes it and from what, and what absent means', () => {
    const said = sentenceOver(LINE);
    for (const bound of [
      'kind shot',
      'the lead\'s ct86 of Dec 10, 2026, 10:04 PM MT',
      'the effects\' painter\'s ask fx88',
      'the id of the data of the body that loosed the missile',
      'the word that body\'s own item of the kind enemy says in look',
      'src/sim/contract/types.ts, Enemy.body',
      'makerOf(hazard) (src/sim/contract/maker.ts)',
      'whichever module owns the missile',
      'The same word on every tick of the flight',
      'The body may be gone from the state while its missile flies: the scene keeps the word from the tick it first lists the missile',
      'Absent, never \'\'',
      'where makerOf reads null (the rules tell no shooter)',
      'where the scene has seen no body of that id',
      'and on every other kind',
      'Two missiles of one body are told apart by card',
      'look and form on a shot stay what the scene wrote before the word',
      'A painter that does not read it lays the missile as before the word',
      'Written by the scene from the rev that fills it; before it no shot says one',
      'A reader reads it and never writes it',
      'To undo: the key and the clause',
    ]) expect(said, bound).toContain(bound);
  });

  it('the sentence names a body of the data as its example', () => {
    const said = sentenceOver(LINE);
    const named = BODIES.filter((id) => said.includes(id));
    expect(named.length, 'one body of the catalogue is named').toBe(1);
  });
});
