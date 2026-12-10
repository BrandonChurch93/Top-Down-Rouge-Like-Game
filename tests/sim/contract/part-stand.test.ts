// `Enemy.stand`: A BOSS'S PART SAYS HOW IT STANDS (T51; the giants' painter's finding of Dec 5, 2026, 11:02
// PM MT in work/reports/giants_painter.md: the rules hold the Warchief's standard toppled for the whole of
// his heave and the picture stands upright, "for no word says how the part stands"; the lead's taking of
// 10:55 PM MT, "a boss's part says how it stands and dies with its boss", and its ruling of Dec 6, 12:27 AM
// MT on the boss builder's lines: "the word of how it stands is the CONTRACT's to name"; the boss builder's
// pick of its shape, which stands: `stand?: { how: 'planted' | 'held' | 'lie'; since: Tick; until?: Tick }`).
// The plan: game-plan/boss-cards/LA1-borderland-keep.md l.133 ("the standard (its own layer, planted or
// carried)"), l.148 ("the planted standard is a target"), l.149 ("it topples ... the Warchief breaks off
// what it was doing to run and raise it").
// The word, its guard and its place in the hash are held here; the role that makes the part writes it
// (src/sim/boss/), the scene hands it on and the part's painter reads it, each in its own rev.
// No number of the game is typed: the ticks are counts from the state's own tick.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { PART_STANDS, hashState, makeFixture, partStandStrays } from '../../../src/sim/contract/index';
import type { Enemy, PartStand, State } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const FULL = settingNumber('revive_health');
/** A tick the bed's state stands at, with ticks behind it to have stood since. */
const NOW = 3;
/** The two sides a lying part can fall to, as `facing` says its sides: to the right, to the left. No number of the game. */
const SIDES = [1, -1] as const;
/** Numbers that are no side: nought, one past a side, a share between the two, and no number. No number of the game. */
const NO_SIDES = [0, 2, 0.5, Number.NaN];

/** A state at the tick NOW with a boss and its part, as the contract's stubs spawn them. */
function bed(): { state: State; boss: Enemy; part: Enemy } {
  const { state, ctx, modules } = makeFixture({});
  state.clock.tick = NOW;
  const boss = modules.enemies.spawn(state, ctx, { body: 'none', form: 'boss', pos: state.rider.pos, hpMult: FULL, hp: null, slot: -1 });
  const part = modules.enemies.spawn(state, ctx, { body: 'none', form: 'part', pos: state.rider.pos, hpMult: FULL, hp: null, slot: -1 });
  part.parent = boss.id;
  return { state, boss, part };
}

describe('Enemy.stand: how a part stands', () => {
  it('the words are three, the plan\'s planted, the held of a carried standard, and the lying of a toppled one', () => {
    expect([...PART_STANDS]).toEqual(['planted', 'held', 'lie']);
    const each: PartStand['how'] extends (typeof PART_STANDS)[number] ? true : false = true;
    expect(each).toBe(true);
    // @ts-expect-error a word that is none of the three
    const wrong: PartStand = { how: 'toppled', since: 0 };
    expect(PART_STANDS).not.toContain(wrong.how);
  });

  it('it is optional: a part whose maker says nothing and a body that is no part carry none, and stray by nothing', () => {
    const { state, boss, part } = bed();
    expect('stand' in part).toBe(false);
    expect('stand' in boss).toBe(false);
    expect(part.stand).toBeUndefined();
    expect(partStandStrays(state)).toBe(false);
  });

  it('planted, held and lying since a tick at or behind the state\'s: no stray; since a tick ahead, or no tick: a stray', () => {
    const { state, part } = bed();
    for (const how of PART_STANDS) {
      for (const since of [0, NOW - 1, NOW]) {
        part.stand = { how, since };
        expect([how, since, partStandStrays(state)]).toEqual([how, since, false]);
      }
      for (const since of [NOW + 1, -1, NOW - 1 / 2, Number.NaN]) {
        part.stand = { how, since };
        expect([how, since, partStandStrays(state)]).toEqual([how, since, true]);
      }
    }
    part.stand = { how: 'no word of the three' as PartStand['how'], since: NOW };
    expect(partStandStrays(state)).toBe(true);
  });

  it('`until` is the lying part\'s alone, the tick it stands again: ahead of the state\'s tick; absent while its boss runs to it', () => {
    const { state, part } = bed();
    // He runs to it: it lies, and nothing says yet when it stands again.
    part.stand = { how: 'lie', since: NOW };
    expect(partStandStrays(state)).toBe(false);
    // He heaves: the tick it stands again is known, and lies ahead.
    for (const until of [NOW + 1, NOW + NOW]) {
      part.stand = { how: 'lie', since: NOW - 1, until };
      expect([until, partStandStrays(state)]).toEqual([until, false]);
    }
    // The state of the tick `until` is the first that holds it planted: one that holds it lying still strays.
    for (const until of [NOW, NOW - 1, NOW + 1 / 2, Number.NaN]) {
      part.stand = { how: 'lie', since: NOW - 1, until };
      expect([until, partStandStrays(state)]).toEqual([until, true]);
    }
    // A planted or a held part says no `until`.
    for (const how of PART_STANDS) {
      if (how === 'lie') continue;
      part.stand = { how, since: NOW, until: NOW + 1 };
      expect([how, partStandStrays(state)]).toEqual([how, true]);
    }
    // It stands again at the tick it said: planted since that tick.
    state.clock.tick = NOW + 1;
    part.stand = { how: 'planted', since: NOW + 1 };
    expect(partStandStrays(state)).toBe(false);
  });

  it('the word is a part\'s: on a body of another form it strays', () => {
    const { state, boss, part } = bed();
    part.stand = { how: 'planted', since: NOW };
    expect(partStandStrays(state)).toBe(false);
    boss.stand = { how: 'planted', since: NOW };
    expect(partStandStrays(state)).toBe(true);
  });

  it('the hash: a part with no word hashes as before the word; a word given moves it, and each of how, since and until its own way', () => {
    const { state, part } = bed();
    const rest = hashState(state);
    const seen = new Set([rest]);
    const stands: PartStand[] = [
      ...PART_STANDS.map((how): PartStand => ({ how, since: NOW })),
      { how: 'planted', since: NOW - 1 },
      { how: 'lie', since: NOW, until: NOW + 1 },
      { how: 'lie', since: NOW, until: NOW + NOW },
    ];
    for (const stand of stands) {
      part.stand = stand;
      const hash = hashState(state);
      expect([stand, seen.has(hash)]).toEqual([stand, false]);
      seen.add(hash);
    }
    delete part.stand;
    expect(hashState(state)).toBe(rest);
  });

  it('the sentence beside the key says the plan\'s lines, each word, who writes it and when, and what `until` is', () => {
    const text = fs.readFileSync(path.join(ROOT, 'src/sim/contract/types.ts'), 'utf8');
    const at = text.indexOf('  stand?: PartStand;');
    expect(at, 'the line of stand in src/sim/contract/types.ts').toBeGreaterThan(-1);
    const said = text.slice(text.lastIndexOf('/**', at), at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/\s+/g, ' ').trim();
    for (const bound of [
      'game-plan/boss-cards/LA1-borderland-keep.md l.133',
      'l.148',
      'l.149',
      '\'planted\'',
      '\'held\'',
      '\'lie\'',
      'Absent on every body that is no part',
      'Written by the part\'s maker alone',
      'on the tick the part comes to stand so',
      'the state of the tick `until` is the first that holds it \'planted\'',
      'Absent while its boss runs to it',
      'Hashed where given',
    ]) expect(said, bound).toContain(bound);
  });

  // THE SIDE A LYING PART FELL TO (the lead's ruling of Dec 6, 2026, 3:05 PM MT to the second boss roles'
  // builder: "the side the standard falls to is A SIGN OF ITS OWN written by the rules on the topple tick,
  // NOT the facing of the part"; his proposal of 3:13 PM MT by his clock, taken as it stands; the plan,
  // LA1-borderland-keep.md, Never: "a toppled standard never falls on the rider").
  it('PartStand.fall: 1 or -1, the two sides of `facing`; optional; a lying part with a side and one with none stray by nothing', () => {
    const sides: NonNullable<PartStand['fall']> extends 1 | -1 ? true : false = true;
    const both: 1 | -1 extends NonNullable<PartStand['fall']> ? true : false = true;
    const optional: undefined extends PartStand['fall'] ? true : false = true;
    expect([sides, both, optional]).toEqual([true, true, true]);
    const { state, part } = bed();
    part.stand = { how: 'lie', since: NOW };
    expect('fall' in part.stand).toBe(false);
    expect(partStandStrays(state)).toBe(false);
    for (const fall of SIDES) {
      part.stand = { how: 'lie', since: NOW, fall };
      expect([fall, partStandStrays(state)]).toEqual([fall, false]);
      // Through the heave too: the side is kept while it lies.
      part.stand = { how: 'lie', since: NOW, until: NOW + 1, fall };
      expect([fall, 'heave', partStandStrays(state)]).toEqual([fall, 'heave', false]);
    }
  });

  it('the side is a lying part\'s alone: on a planted or a held part it strays, and so does a side that is neither 1 nor -1', () => {
    const { state, part } = bed();
    for (const how of PART_STANDS.filter((word) => word !== 'lie')) {
      for (const fall of SIDES) {
        part.stand = { how, since: NOW, fall };
        expect([how, fall, partStandStrays(state)]).toEqual([how, fall, true]);
      }
    }
    for (const wrong of NO_SIDES) {
      part.stand = { how: 'lie', since: NOW, fall: wrong as 1 };
      expect([wrong, partStandStrays(state)]).toEqual([wrong, true]);
    }
    part.stand = { how: 'lie', since: NOW, fall: SIDES[0] };
    expect(partStandStrays(state)).toBe(false);
  });

  it('the hash: a lying part with no side hashes as before the key; a side given moves it, each side its own way', () => {
    const { state, part } = bed();
    part.stand = { how: 'lie', since: NOW };
    const rest = hashState(state);
    const seen = new Set([rest]);
    for (const fall of SIDES) {
      part.stand = { how: 'lie', since: NOW, fall };
      const hash = hashState(state);
      expect([fall, seen.has(hash)]).toEqual([fall, false]);
      seen.add(hash);
    }
    part.stand = { how: 'lie', since: NOW };
    expect(hashState(state)).toBe(rest);
  });

  it('the sentence beside `fall` says the plan\'s line, the two sides, who writes it and when, how long it is kept, and what absent means', () => {
    const text = fs.readFileSync(path.join(ROOT, 'src/sim/contract/types.ts'), 'utf8');
    const at = text.indexOf('  fall?: 1 | -1;');
    expect(at, 'the line of fall in src/sim/contract/types.ts').toBeGreaterThan(-1);
    const said = text.slice(text.lastIndexOf('/**', at), at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
    const plan = fs.readFileSync(path.join(ROOT, 'game-plan/boss-cards/LA1-borderland-keep.md'), 'utf8').split('\n');
    const line = plan.findIndex((words) => words.includes('a toppled standard never falls on the rider')) + 1;
    expect(line, 'the plan\'s Never of the standard').toBeGreaterThan(0);
    for (const bound of [
      `game-plan/boss-cards/LA1-borderland-keep.md l.${line}`,
      'a toppled standard never falls on the rider',
      'On a lying part alone',
      'the side it fell to',
      '1 to the right and -1 to the left on the state\'s ground',
      'A SIGN OF ITS OWN',
      'not the part\'s facing',
      'Written by the part\'s maker on the tick how becomes \'lie\'',
      'kept as it is as long as how is \'lie\'',
      'Absent on a part that stands or is held, and on a lying part whose maker names no side',
      'a reader then shows it as it did before the key',
      'Hashed where given',
      'partStandStrays',
    ]) expect(said, bound).toContain(bound);
  });

  it('the plan\'s lines say what the words say', () => {
    const plan = fs.readFileSync(path.join(ROOT, 'game-plan/boss-cards/LA1-borderland-keep.md'), 'utf8').split('\n');
    const at = (words: string): number => plan.findIndex((line) => line.includes(words)) + 1;
    const said = fs.readFileSync(path.join(ROOT, 'src/sim/contract/types.ts'), 'utf8');
    for (const words of ['the standard (its own layer, planted or carried)', 'the planted standard is a target', 'it topples.']) {
      expect(at(words), words).toBeGreaterThan(0);
      expect(said, `l.${at(words)} named beside the key`).toContain(`l.${at(words)}`);
    }
  });
});
