// A PART'S ITEM SAYS HOW IT STANDS (T51; the lead's ruling of Dec 6, 2026, 12:48 AM MT: "src/contracts/
// world.ts is lent to you for the one word, your pick as written: stand?: { how, since, until? } on the
// WorldItem of a part, the same three words, absent = as today"). The rules' word is Enemy.stand
// (src/sim/contract/types.ts; tests/sim/contract/part-stand.test.ts); this is the picture seam's: the scene
// hands the word on as the state holds it and the part's painter (the giants' painter's finding of Dec 5,
// 11:02 PM MT: the Warchief's standard lay toppled in the rules and stood upright in the picture) reads it.
// Held here: the contract's sentence over `stand` in src/contracts/world.ts, the three words (the rules'
// own list), and that a state's word fits the item's key as it is (held by tsc). The scene's handing and
// the painter's reading are held by their own tests.
// No number of the game is typed: the ticks are counts of this file.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { PART_STANDS } from '../../../src/sim/contract/index';
import type { Enemy, PartStand } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
/** Ticks of this file: when a part came to stand so, and when a lying one stands again. */
const SINCE = 3;
const UNTIL = SINCE + 2;
/** The two sides a lying part can fall to, as `facing` says its sides: to the right, to the left. No number of the game. */
const SIDES = [1, -1] as const;

type ItemStand = NonNullable<WorldItem['stand']>;

/** The item of a part as the scene lists a body: kind enemy, the form `part`. */
const part: WorldItem = {
  kind: 'enemy', id: 1, x: 0, y: 0, x2: 0, y2: 0, size: 1, size2: 0, angle: 0, arc: 0, facing: 1,
  look: 'none', form: 'part', t: 0, value: 1, flags: 0,
};

/** The sentence over `stand` in the contract, as one run of words: the comment's stars and line ends taken out. */
function sentenceOfStand(): string {
  const text = fs.readFileSync(path.join(ROOT, 'src/contracts/world.ts'), 'utf8');
  const at = text.indexOf('  readonly stand?:');
  expect(at, 'the word `stand` in src/contracts/world.ts').toBeGreaterThan(-1);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

describe('WorldItem.stand: the item of a boss\'s part says how the part stands', () => {
  it('the contract says so over `stand`: kind enemy of the form part, the rules\' word handed on as it is, absent as before the word', () => {
    const words = sentenceOfStand();
    expect(words).toMatch(/kind enemy/);
    expect(words).toMatch(/form part/);
    expect(words).toMatch(/Enemy\.stand/);
    for (const how of PART_STANDS) expect(words).toContain(`'${how}'`);
    expect(words).toMatch(/as the state holds it/);
    expect(words).toMatch(/Absent/);
    expect(words).toMatch(/as it did before the word/);
    expect(words).toMatch(/keeps no memory/);
    // A dead part keeps its last word (the scene's builder's no of Dec 6, 2026, 1:08 AM MT to the pick this
    // file first held, "a dead part's item carries no stand": a standard that lay when its boss was killed
    // would else be drawn standing, to tilt and fall a second time).
    expect(words).toMatch(/a dead part's item keeps the word of its last living tick/);
    expect(words).not.toMatch(/carries no stand/);
  });

  it('the three words of the item are the rules\' own list, PART_STANDS, word for word (both ways, held by tsc)', () => {
    const ofItem: Record<ItemStand['how'], true> = { planted: true, held: true, lie: true };
    const ofRules: Record<PartStand['how'], true> = ofItem;
    const back: Record<ItemStand['how'], true> = ofRules;
    expect(Object.keys(back).sort()).toEqual([...PART_STANDS].sort());
  });

  it('a state\'s word fits the item\'s key as it is: the scene hands on what the rules wrote (held by tsc), each of the three words', () => {
    for (const how of PART_STANDS) {
      const ofState: NonNullable<Enemy['stand']> = how === 'lie' ? { how, since: SINCE, until: UNTIL } : { how, since: SINCE };
      const item: WorldItem = { ...part, stand: ofState };
      expect(item.stand).toBe(ofState);
      expect(item.stand?.how).toBe(how);
      expect(item.stand?.since).toBe(SINCE);
    }
  });

  it('a lying part\'s item carries `until` once the rules know it and none before; a planted and a held one carry none', () => {
    const ran: WorldItem = { ...part, stand: { how: 'lie', since: SINCE } };
    const heaved: WorldItem = { ...part, stand: { how: 'lie', since: SINCE, until: UNTIL } };
    expect(ran.stand?.until).toBeUndefined();
    expect(heaved.stand?.until).toBe(UNTIL);
    expect((heaved.stand?.until ?? SINCE) - SINCE).toBeGreaterThan(0);
    const planted: WorldItem = { ...part, stand: { how: 'planted', since: UNTIL } };
    expect('until' in (planted.stand ?? {})).toBe(false);
  });

  it('a dead part\'s item keeps the word it had: a standard that lay when its boss was killed is a dead item that lies, its ticks as they stood', () => {
    const lay: ItemStand = { how: 'lie', since: SINCE, until: UNTIL };
    const living: WorldItem = { ...part, stand: lay };
    const dead: WorldItem = { ...living, deadAt: SINCE + 1 };
    expect(dead.stand).toEqual(lay);
    expect(dead.deadAt).toBeGreaterThan(lay.since);
    // The tick it would have stood again may lie past its death: the word is kept, not mended.
    expect(dead.stand?.until).toBeGreaterThan(dead.deadAt ?? UNTIL);
  });

  // THE SIDE IT FELL TO (the lead's ruling of Dec 6, 2026, 3:05 PM MT: "the word on the item of the world is
  // the contract builder pen and the carrying is the scene builder"; PartStand.fall of the rules, the same key).
  it('a lying part\'s item says the side it fell to, the rules\' key handed on as it is: 1 or -1, optional, never written by a reader (held by tsc)', () => {
    const sides: NonNullable<ItemStand['fall']> extends 1 | -1 ? true : false = true;
    const both: 1 | -1 extends NonNullable<ItemStand['fall']> ? true : false = true;
    const optional: undefined extends ItemStand['fall'] ? true : false = true;
    const sameAsRules: NonNullable<PartStand['fall']> extends NonNullable<ItemStand['fall']> ? true : false = true;
    expect([sides, both, optional, sameAsRules]).toEqual([true, true, true, true]);
    for (const fall of SIDES) {
      const ofState: NonNullable<Enemy['stand']> = { how: 'lie', since: SINCE, until: UNTIL, fall };
      const item: WorldItem = { ...part, stand: ofState };
      expect(item.stand).toBe(ofState);
      expect(item.stand?.fall).toBe(fall);
    }
    const none: WorldItem = { ...part, stand: { how: 'lie', since: SINCE } };
    expect('fall' in (none.stand ?? {})).toBe(false);
    const lay: ItemStand = { how: 'lie', since: SINCE, fall: SIDES[0] };
    // @ts-expect-error the side is the rules': a reader reads it and never writes it
    lay.fall = SIDES[0];
    // A dead part's item keeps the side with the rest of its last word.
    const dead: WorldItem = { ...part, stand: lay, deadAt: SINCE + 1 };
    expect(dead.stand?.fall).toBe(SIDES[0]);
  });

  it('the contract says so over `stand`: the side is a sign of its own and not the item\'s `facing`, on a lying part alone, absent as before the key', () => {
    const words = sentenceOfStand();
    for (const bound of [
      'fall, on a lying part alone',
      'the side it fell to, 1 to the right and -1 to the left',
      'a sign of its own, not the item\'s facing',
      'PartStand.fall',
      'a toppled standard never falls on the rider',
      'Absent on a lying part whose maker names no side',
      'which a painter lays as it did before the key',
      'how, since, until and fall as they stood',
    ]) expect(words, bound).toContain(bound);
  });

  it('an item with no word is the item as before: the key is a may, on a part and on every other thing', () => {
    expect(part.stand).toBeUndefined();
    expect('stand' in part).toBe(false);
    const { stand, ...rest } = { ...part, stand: { how: 'held', since: SINCE } } satisfies WorldItem;
    expect(stand.how).toBe('held');
    expect(rest).toEqual(part);
  });
});
