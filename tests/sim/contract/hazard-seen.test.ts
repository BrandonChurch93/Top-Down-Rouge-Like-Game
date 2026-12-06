// SEEN AND HURTING NO MORE (the lead's order of Dec 6, 2026, 3:30 PM MT: "The word says that a hazard has
// spent its hurt and is still shown to the end of its strike ... Your pick of the name and the guard, red
// first"; the lords builder's finding of 3:28 PM MT and his line of 3:30 PM MT: the rider spends a `once`
// hazard at its landed hit and a spent hazard leaves the lists, so the fan of V1 Gate Sweep and the beam of
// F1 left the floor bare for the rest of their strike).
// `Hazard.seen`, optional, a word of HAZARD_SEENS: 'hurting', written by the maker that wants the hazard
// seen to the end of its strike; 'spent', written by the rider's rule in the place of the phase 'spent' when
// its hit lands. Additive: a hazard that says none is spent and taken out as before.
// Held here: the words, the ONE reading seenSpent, the guard seenStrays, the key's place in the hash, the
// sentence over the key with the plan's lines, and that the bed asks the guard of every ride. The rule (the
// rider's), the strikes that go on writing (the lords') and the look (the marks painter's) are held by
// their own tests.
// No number of the game is typed: the sizes and the time are settings of the plan.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import * as contract from '../../../src/sim/contract/index';
import { addHazard, hashState, makeFixture, shapeBox } from '../../../src/sim/contract/index';
import type { Fixture, Hazard, HazardSeen } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const BODY = settingNumber('rider_body_radius_L');
const A_WHILE_S = settingNumber('victory_settle_s');
const ROOT = path.resolve(__dirname, '../../..');
/** The two words as this file expects them: hurting still, and its hurt spent. */
const WORDS = ['hurting', 'spent'] as const;

/** A hazard with the key, as the contract says it. */
type Seen = Hazard;
/** The list, the reading and the guard this file is about, taken by name for the same reason. */
const HAZARD_SEENS = (contract as unknown as { HAZARD_SEENS: readonly string[] }).HAZARD_SEENS;
const seenSpent = (contract as unknown as { seenSpent: (hazard: Hazard) => boolean }).seenSpent;
const seenStrays = (contract as unknown as { seenStrays: (hazards: readonly Hazard[]) => string[] }).seenStrays;

/** A mark on the ground from the rider's place, spent by its first landed hit (`once`) or staying. */
function mark(f: Fixture, once: boolean, phase: Hazard['phase']): Seen {
  const at = f.state.rider.pos;
  return addHazard(f.state, {
    ownerId: -1, owner: 'boss', attack: 'sweep', class: 'Hit', phase,
    shape: shapeBox(at.x, at.y, at.x + BODY, at.y, BODY), liveAt: f.state.clock.tick + f.ctx.ticks(A_WHILE_S), endAt: f.state.clock.tick + f.ctx.ticks(A_WHILE_S) + f.ctx.ticks(A_WHILE_S),
    once, own: {},
  });
}

/** The sentence over `seen` in the contract's Hazard, as one run of words: the comment's stars and line ends taken out. */
function sentenceOfSeen(): string {
  const text = fs.readFileSync(path.join(ROOT, 'src/sim/contract/types.ts'), 'utf8');
  const at = text.indexOf('  seen?: HazardSeen;');
  expect(at, 'the line of seen in src/sim/contract/types.ts').toBeGreaterThan(-1);
  return text.slice(text.lastIndexOf('/**', at), at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

describe('Hazard.seen: a hazard that is seen and hurts no more', () => {
  it('the words are two, hurting and spent, and the key\'s type is the list\'s (both ways, held by tsc)', () => {
    expect([...HAZARD_SEENS]).toEqual([...WORDS]);
    const ofList: Record<(typeof WORDS)[number], true> = { hurting: true, spent: true };
    const ofKey: Record<HazardSeen, true> = ofList;
    const back: Record<(typeof WORDS)[number], true> = ofKey;
    const optional: undefined extends Hazard['seen'] ? true : false = true;
    expect([Object.keys(back).length, optional]).toEqual([WORDS.length, true]);
  });

  it('the key is a may: a hazard that says none is what it was, its hurt is not read as spent, and the guard finds nothing', () => {
    const f = makeFixture({});
    const plain = mark(f, true, 'live');
    expect('seen' in plain).toBe(false);
    expect(seenSpent(plain)).toBe(false);
    expect(seenStrays(f.state.hazards)).toEqual([]);
    expect(seenStrays([])).toEqual([]);
  });

  it('the ONE reading: seenSpent is true of the word spent alone, in the tell and live; a hazard that is to be seen hurts as any other until then', () => {
    for (const phase of ['tell', 'live'] as const) {
      const f = makeFixture({});
      const h: Hazard = mark(f, true, phase);
      h.seen = 'hurting';
      expect([phase, seenSpent(h), seenStrays(f.state.hazards)]).toEqual([phase, false, []]);
      // Its hit landed, or its group's (a mark laid under a spent group is spent from its first tick, in its tell too).
      h.seen = 'spent';
      expect([phase, seenSpent(h), seenStrays(f.state.hazards)]).toEqual([phase, true, []]);
      // It keeps its phase, its id and its place in the list: nothing but the word moved.
      expect(h.phase).toBe(phase);
      expect(f.state.hazards).toEqual([h]);
    }
  });

  it('the guard names the hazard: a word that is none of the two, and either word on a hazard that stays (no hit spends one)', () => {
    const f = makeFixture({});
    const once = mark(f, true, 'live');
    const stays = mark(f, false, 'live');
    // A word that is none of the two: both run together (a cast: the key's type lets no such word by).
    (once as { seen?: string }).seen = WORDS.join('');
    const none = seenStrays(f.state.hazards);
    expect(none.length).toBeGreaterThan(0);
    for (const fault of none) expect(fault).toContain(`hazard ${once.id}`);
    delete once.seen;
    for (const word of WORDS) {
      stays.seen = word;
      const faults = seenStrays(f.state.hazards);
      expect(faults.length, word).toBeGreaterThan(0);
      for (const fault of faults) expect(fault, word).toContain(`hazard ${stays.id}`);
    }
    delete stays.seen;
    expect(seenStrays(f.state.hazards)).toEqual([]);
  });

  it('the hash: a hazard with no word hashes as before the key; each word moves it its own way', () => {
    const f = makeFixture({});
    const h = mark(f, true, 'live');
    const rest = hashState(f.state);
    const seen = new Set([rest]);
    for (const word of WORDS) {
      h.seen = word;
      const hash = hashState(f.state);
      expect([word, seen.has(hash)]).toEqual([word, false]);
      seen.add(hash);
    }
    delete h.seen;
    expect(hashState(f.state)).toBe(rest);
  });

  it('the sentence over the key says the plan\'s lines by their numbers and in their words', () => {
    const said = sentenceOfSeen();
    const plan = fs.readFileSync(path.join(ROOT, 'game-plan/ENEMIES-lords.md'), 'utf8').split('\n');
    for (const words of [
      'One damage event per card, even if more than one patch overlaps the rider or the rider re-enters',
      'sweeps the marked angle at steady pace; only the beam hurts',
    ]) {
      const line = plan.findIndex((row) => row.includes(words)) + 1;
      expect(line, words).toBeGreaterThan(0);
      expect(said, words).toContain(words);
      expect(said, words).toContain(`l.${line}`);
    }
    expect(said).toContain('game-plan/ENEMIES-lords.md');
  });

  it('the sentence says who writes each word, what stays of the hazard, who reads it how, and what absent means', () => {
    const said = sentenceOfSeen();
    for (const bound of [
      'A word of HAZARD_SEENS, on a once hazard alone',
      '\'hurting\': written by its maker when it lays the hazard',
      'it is to be seen to the end of its strike',
      '\'spent\': written by the rider\'s rule, and by no other hand, in the place of the phase \'spent\'',
      'on the tick its hit lands or its group is spent',
      'it is seen and hurts no more',
      'Its phase stays what it was',
      'it keeps its id, its mark and its place in the list',
      'its maker goes on writing its shape',
      'it ends as it ended before the key',
      'The word never goes back to \'hurting\'',
      'reads \'spent\' as a hazard that is spent, by seenSpent of seen.ts, the ONE reading',
      'the scene and the painters read it as ground that is live still',
      'sweepStrays, frontStrays and every other guard go on being asked of it',
      'Absent = as before: a once hazard is spent by its landed hit and leaves the lists',
      'Hashed where given',
      'seenStrays',
    ]) expect(said, bound).toContain(bound);
  });

  it('the bed asks seenStrays of the hazards of every ride', () => {
    const bed = fs.readFileSync(path.join(ROOT, 'tests/sim/integration/bed.ts'), 'utf8');
    expect(bed).toMatch(/seenStrays\(state\.hazards\)/);
  });
});
