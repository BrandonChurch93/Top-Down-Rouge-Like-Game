// A GEM THAT FLIES TO THE KNIGHT FROM THE TICK IT IS LAID: the one word the bosses' builder asked for (his
// mail of Dec 11, 2026, 12:04 AM MT, for the keeper's row O2979, ruled his by the lead's bb62 of Dec 10,
// 2026, 11:56 PM MT; game-plan/BALANCE.md l.369: a middle boss pays "as one shower of gems that all fly to
// him"). The word is `flies?: true` on the gem of GroundThing (src/sim/contract/modules.ts), additive (the
// lead's ct77: an additive word is my pick before his word).
// Held here: the word's form (by tsc too): on the gem alone, absent or true, never false; that the stub's
// field takes such a gem as it takes any; and its sentence. That the field pulls it and credits it on
// arrival is held by the field's own tests, and that a middle boss lays such gems by the bosses' own.
// No number of the game is typed: the gem's experience is a setting's, read from the data.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { GroundThing } from '../../../src/sim/contract/modules';
import { stubField } from '../../../src/sim/contract/stubs';
import { makeFixture } from '../../../src/sim/contract/fixture';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const XP = settingNumber('rider_body_radius_L');
/** The gem's line of the type, with the word. */
const LINE = "  | { kind: 'gem'; pos: Vec; xp: number; flies?: true }";
type GemThing = Extract<GroundThing, { kind: 'gem' }>;
type CoinThing = Extract<GroundThing, { kind: 'coin' }>;
type PickupThing = Extract<GroundThing, { kind: 'pickup' }>;

/** The contract's lines, and the sentence over one of them as one run of words: the comment's stars and line ends taken out. */
const lines = (): string[] => fs.readFileSync(path.join(ROOT, 'src/sim/contract/modules.ts'), 'utf8').split('\n');
function sentenceOver(line: string): string {
  const text = lines().join('\n');
  const at = text.indexOf(line);
  expect(at, `${line} in src/sim/contract/modules.ts`).toBeGreaterThan(-1);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

describe('GroundThing, the gem\'s word `flies`', () => {
  it('the contract types it once, on the gem\'s line, with only its own sentence between it and the type\'s name', () => {
    const all = lines();
    expect(all.filter((line) => line.includes('flies?:'))).toEqual([LINE]);
    const at = all.indexOf(LINE);
    const from = all.lastIndexOf('export type GroundThing =', at);
    expect(from, 'the type\'s name over the gem\'s line').toBeGreaterThan(-1);
    const between = all.slice(from + 1, at).map((line) => line.trim());
    expect(between.every((line) => line.startsWith('/**') || line.startsWith('*')), 'only its own sentence stands between').toBe(true);
  });

  it('it may be absent, it is true and has no false, and only a gem says it (held by tsc)', () => {
    const optional: undefined extends GemThing['flies'] ? true : false = true;
    const onlyTrue: NonNullable<GemThing['flies']> extends true ? true : false = true;
    const noCoin: 'flies' extends keyof CoinThing ? false : true = true;
    const noPickup: 'flies' extends keyof PickupThing ? false : true = true;
    expect([optional, onlyTrue, noCoin, noPickup]).toEqual([true, true, true, true]);
    const lies: GroundThing = { kind: 'gem', pos: { x: 0, y: 0 }, xp: XP };
    const flies: GroundThing = { kind: 'gem', pos: { x: 0, y: 0 }, xp: XP, flies: true };
    expect('flies' in lies).toBe(false);
    expect(flies).toEqual({ ...lies, flies: true });
    // @ts-expect-error there is no false: a gem that lies says no word
    const never: GroundThing = { kind: 'gem', pos: { x: 0, y: 0 }, xp: XP, flies: false };
    expect(never.kind).toBe(lies.kind);
  });

  it('the stub\'s field takes a gem that flies as it takes any gem', () => {
    const { state, ctx } = makeFixture();
    const before = JSON.stringify(state);
    expect(() => stubField.place(state, ctx, { kind: 'gem', pos: { x: 0, y: 0 }, xp: XP, flies: true })).not.toThrow();
    expect(JSON.stringify(state)).toBe(before);
  });

  it('the sentence: what true asks of the field, when the gem is credited, who writes it, and what absent means', () => {
    const said = sentenceOver(LINE);
    for (const bound of [
      'the keeper\'s row O2979',
      'game-plan/BALANCE.md l.369',
      'paid as one shower of gems that all fly to him',
      'flies true: the field pulls the gem to the rider from the tick it is laid, wherever it lies',
      'as the Rallying Horn pulls a gem in view (game-plan/BALANCE-build.md l.123',
      'Pick them up as ordinary XP on arrival',
      'credited on arrival as any gem, at step 9, through cards.gainXp',
      'game-plan/GAME-PLAN-exact-rules.md, B1',
      'Apply XP when collected',
      'never on the tick it is laid by the word alone',
      'Absent: the gem lies where it is laid, as every gem before the word',
      'Never false',
      'Written by whoever places the gem',
      'Honoured by the field',
      'A field that does not read the word lays the gem as any gem',
      'How the field remembers which gems fly is its own',
      'the state\'s Gem gains no word by this',
      'Only a gem says it',
      'To undo: the key and the clause',
    ]) expect(said, bound).toContain(bound);
  });
});
