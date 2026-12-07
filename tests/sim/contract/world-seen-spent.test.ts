// A STRIKE SEEN AND HURTING NO MORE, ON THE ITEM: the one word the marks painter asked for (his mail of
// Dec 6, 2026, 4:08 PM MT, on the lead's order of 3:30 PM MT and the lords builder's finding). The rules
// say it on the hazard (`Hazard.seen`, src/sim/contract/types.ts; seenSpent of src/sim/contract/seen.ts);
// the scene copies it to the item; the marks painter reads it and lays the strike as one that hurts no
// more. `WorldItem.seen`: 'spent' alone, from the tick the hazard says it to the end of its strike; absent,
// a hazard that hurts or can hurt still, as before the word. Held here: the word's form (by tsc too), its
// one value against the rules' own word, and its sentence. What the scene writes and what the painter lays
// are held by their own tests. No number of the game is typed.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { HAZARD_SEENS } from '../../../src/sim/contract/index';
import type { HazardSeen } from '../../../src/sim/contract/index';
import type { WorldItem } from '../../../src/contracts/world';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const BODY = settingNumber('rider_body_radius_L');
/** The word, the line that types it, and the one value an item carries. */
const SEEN = 'seen';
const SPENT = 'spent';
const LINE = `  readonly ${SEEN}?: '${SPENT}' | undefined;`;

/** A hazard's item as the scene lists it, with no word: one that hurts or can hurt still. */
const bare: WorldItem = {
  kind: 'hazard', id: 1, x: 0, y: 0, x2: BODY, y2: 0, size: BODY, size2: 0, angle: 0, arc: 0, facing: 1,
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

describe('WorldItem.seen: a strike seen and hurting no more, on the item', () => {
  it('the seam types it once, the one value that may be absent', () => {
    const typed = seam().filter((line) => line.trimStart().startsWith(`readonly ${SEEN}?:`));
    expect(typed).toEqual([LINE]);
  });

  it('its one value is a word of the rules\' own list, and the hurting word is not on the item (held by tsc)', () => {
    const optional: undefined extends WorldItem['seen'] ? true : false = true;
    const ofTheRules: NonNullable<WorldItem['seen']> extends HazardSeen ? true : false = true;
    const spentAlone: HazardSeen extends NonNullable<WorldItem['seen']> ? true : false = false;
    expect([optional, ofTheRules, spentAlone]).toEqual([true, true, false]);
    expect((HAZARD_SEENS as readonly string[]).includes(SPENT)).toBe(true);
    expect(SEEN in bare).toBe(false);
    expect(bare.seen).toBe(undefined);
    const item: WorldItem = { ...bare, seen: SPENT };
    expect(item.seen).toBe(SPENT);
    // @ts-expect-error an item that hurts says no word: the hurting word is the hazard's alone
    const hurting: WorldItem = { ...bare, seen: 'hurting' };
    expect(hurting.kind).toBe(bare.kind);
    // @ts-expect-error the word is the scene's: a reader reads it and never writes it
    item.seen = undefined;
  });

  it('the sentence: spent from the tick the hazard says it to the end of its strike, the scene the writer, absent as before the word', () => {
    const said = sentenceOver(LINE);
    for (const bound of [
      'On an item of the row warning or hazard that the scene lists for a hazard of the state',
      '\'spent\' from the tick the hazard\'s own seen says \'spent\'',
      'seenSpent of src/sim/contract/seen.ts',
      'to the end of its strike',
      'the strike is shown still and hurts no more',
      'Written by the scene; a reader reads it and never writes it',
      'Absent: a hazard that hurts or can hurt still, as before the word, and every other kind',
      'A painter that does not read it lays the strike as one that hurts: more is warned of, never less',
    ]) expect(said, bound).toContain(bound);
  });
});
