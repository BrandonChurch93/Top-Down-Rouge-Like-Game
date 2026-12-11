// `BossModule.committed` and the contract's reader `committedNow` (the lead's ruling ct77 (3) of Dec 10, 2026,
// 5:43 PM MT, on the integration's finding of 5:37 PM MT: "YES, A WINDUP IS COMMITTED ... a fight says it is
// committed from the first step of a windup to the end of its strike; where a fight sets no word the weapons
// read the hazards as today"). game-plan/BALANCE-build.md l.96, LR67: "A giant, boss or lord may hard-freeze
// only in a move, rest or recovery without a committed hostile tell or strike. A Freeze attempt during a
// committed tell or strike instead applies the hard-body slow below for the resisted Freeze duration; do not
// slide known tells, cancel attacks or move script phase gates."
// FOUND on the real loop (LA1.5, the Bombardier): a Freeze of a weapon that fell in the windup before Keg Lob,
// where no hazard of the boss stands yet, was laid as a hard Freeze, since the weapons read "committed" from
// the hazards alone (the lead's ruling of Dec 2, 2026, made before the fights had a windup of their own),
// while the fight counts its windup as attacking and holds nothing: the boss threw while shown frozen.
// The contract holds the word, its sentence and the one way to ask; the boss module fills it for its fights,
// the weapons ask it through the reader. No number of the game is typed: the lengths are settings of the
// plan, the ids are ones no body of the fixture carries.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { addHazard, committedNow, hashState, makeFixture, stubBoss, stubModules } from '../../../src/sim/contract/index';
import type { BossModule, Ctx, Fixture, Hazard, State } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
/** A length and a while for this file's hazards: settings of the plan, no figure of the rule. */
const BODY = settingNumber('rider_body_radius_L');
const A_WHILE_S = settingNumber('victory_settle_s');
const PHASES: readonly Hazard['phase'][] = ['tell', 'live', 'spent'];

/** An id that no body of the state carries: one past the greatest, or the count of none. */
function idOfNone(state: State): number {
  return state.enemies.reduce((most, e) => Math.max(most, e.id), state.enemies.length) + state.enemies.length;
}

/** A hazard of the body `ownerId`, the boss module's, in the phase asked. */
function hazardOf(f: Fixture, ownerId: number, phase: Hazard['phase'], owner: Hazard['owner'] = 'boss'): Hazard {
  const at = f.state.rider.pos;
  return addHazard(f.state, {
    ownerId, owner, attack: 'lob', class: 'Hit', phase, shape: { kind: 'circle', x: at.x, y: at.y, r: BODY },
    liveAt: f.state.clock.tick + f.ctx.ticks(A_WHILE_S), endAt: f.state.clock.tick + f.ctx.ticks(A_WHILE_S) + f.ctx.ticks(A_WHILE_S), once: false, own: {},
  });
}

/** A fixture whose boss module says `word` of every body (a door that answers nothing where `word` is undefined), or holds no door at all. */
function fixtureThatSays(word: boolean | undefined, door = true): Fixture {
  const boss: BossModule = door ? { ...stubBoss, committed: (): boolean | undefined => word } : stubBoss;
  return makeFixture({ modules: { boss } });
}

/** The comment over the door in src/sim/contract/modules.ts, as one run of words. */
function sentence(): string {
  const text = fs.readFileSync(path.join(ROOT, 'src/sim/contract/modules.ts'), 'utf8');
  const at = text.indexOf('  committed?(state: State, ctx: Ctx, enemyId: number): boolean | undefined;');
  expect(at, 'the door `committed?(state: State, ctx: Ctx, enemyId: number): boolean | undefined;` in src/sim/contract/modules.ts').toBeGreaterThan(-1);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

describe('BossModule.committed: a fight says whether a hard body of its own is committed to a tell or a strike', () => {
  it('is a word of the boss module that takes the state, the ctx and one body\'s id, and answers yes, no or nothing', () => {
    const asked: number[] = [];
    const says: (boolean | undefined)[] = [true, false, undefined];
    // The test's door answers its three words in turn: the answer of the nth asking is the nth word.
    const boss: BossModule = { ...stubBoss, committed: (_state: State, _ctx: Ctx, enemyId: number): boolean | undefined => { const word = says[asked.length]; asked.push(enemyId); return word; } };
    const { state, ctx } = makeFixture();
    const id = idOfNone(state);
    expect(says.map(() => boss.committed?.(state, ctx, id))).toEqual(says);
    expect(asked).toEqual(says.map(() => id));
  });

  it('is optional, and the stub holds none: absent answers nothing, and the asking moves nothing of the state', () => {
    expect('committed' in stubBoss).toBe(false);
    const { state, ctx } = makeFixture();
    const before = hashState(state);
    expect(stubModules().boss.committed?.(state, ctx, idOfNone(state))).toBeUndefined();
    expect(hashState(state)).toBe(before);
  });

  it('the contract says what the word is: yes from the first step of a windup to the end of its strike, no in a move, a rest or a recovery, nothing where the fight says nothing', () => {
    const words = sentence();
    expect(words).toMatch(/true from the first step of a windup to the end of its strike/);
    expect(words).toMatch(/false while the fight says the body walks, rests or recovers/);
    expect(words).toMatch(/undefined where the fight of this body says nothing, and for a body that is not the module's, gone or unknown/);
  });

  it('the contract says it only reads, who asks, and what an absent door means', () => {
    const words = sentence();
    expect(words).toMatch(/It writes nothing of the state, sends no event and draws from no stream/);
    expect(words).toMatch(/asked twice of one body on one tick it answers the same/);
    expect(words).toMatch(/WHO ASKS IT: no module by this word/);
    expect(words).toMatch(/committedNow\(state, ctx, enemy\) of state\.ts, the one way to it/);
    expect(words).toMatch(/Absent = the fight says nothing/);
    expect(words).toMatch(/THE WORD ADDS AND NEVER TAKES AWAY/);
    expect(words).toMatch(/a false of the fight does not lift a standing hazard/);
  });
});

describe('committedNow: the one way to ask, which reads the fight\'s word and the hazards of the body\'s own, either of which commits it', () => {
  it('where the fight says yes the body is committed, with no hazard of its own on the field: a windup lays none', () => {
    const f = fixtureThatSays(true);
    const id = idOfNone(f.state);
    expect(f.state.hazards.some((h) => h.ownerId === id)).toBe(false);
    expect(committedNow(f.state, f.ctx, { id, owner: 'boss' })).toBe(true);
  });

  it('the word adds and never takes away (the lead\'s ruling ct81): where the fight says no, a hazard of the body\'s own in its tell or live commits it all the same; with none, or with a spent one, it is not committed', () => {
    for (const phase of PHASES) {
      const f = fixtureThatSays(false);
      const id = idOfNone(f.state);
      expect(committedNow(f.state, f.ctx, { id, owner: 'boss' }), 'the fight says no, no hazard').toBe(false);
      hazardOf(f, id, phase);
      expect(committedNow(f.state, f.ctx, { id, owner: 'boss' }), `the fight says no, a hazard of its own in ${phase}`).toBe(phase !== 'spent');
    }
  });

  it('where the fight says yes, no hazard takes it away: with a spent hazard of its own the body is committed', () => {
    const f = fixtureThatSays(true);
    const id = idOfNone(f.state);
    hazardOf(f, id, 'spent');
    expect(committedNow(f.state, f.ctx, { id, owner: 'boss' })).toBe(true);
  });

  it('where the fight says nothing, or the module holds no door, the hazards are read as before the word: a hazard of its own in its tell or live', () => {
    for (const door of [true, false]) {
      for (const phase of PHASES) {
        const f = fixtureThatSays(undefined, door);
        const id = idOfNone(f.state);
        expect(committedNow(f.state, f.ctx, { id, owner: 'boss' }), 'no hazard').toBe(false);
        hazardOf(f, id, phase);
        expect(committedNow(f.state, f.ctx, { id, owner: 'boss' }), `a hazard of its own in ${phase}, the door ${door ? 'answering nothing' : 'absent'}`).toBe(phase !== 'spent');
      }
    }
  });

  it('a hazard of another body, or of another module\'s body of the same id, commits no one', () => {
    const f = fixtureThatSays(undefined);
    const id = idOfNone(f.state);
    const other = id + PHASES.length;
    hazardOf(f, other, 'tell');
    hazardOf(f, id, 'live', 'enemies');
    expect(committedNow(f.state, f.ctx, { id, owner: 'boss' })).toBe(false);
    expect(committedNow(f.state, f.ctx, { id: other, owner: 'boss' })).toBe(true);
    expect(committedNow(f.state, f.ctx, { id, owner: 'enemies' })).toBe(true);
  });

  it('the asking writes nothing: the state hashes the same after as before', () => {
    const f = fixtureThatSays(undefined);
    const id = idOfNone(f.state);
    hazardOf(f, id, 'tell');
    const before = hashState(f.state);
    committedNow(f.state, f.ctx, { id, owner: 'boss' });
    expect(hashState(f.state)).toBe(before);
  });
});
