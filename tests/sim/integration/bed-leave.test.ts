// WHAT THE BED'S GUARDS LEAVE, AND WHAT THEY STILL CALL (bed.ts: zeroHealthLeave, farLeave, runnersFault).
// WHY (found Dec 7, 2026 on the fighter's rides of the levels after the fifth, red as `e96a663f`): two
// guards of the bed were written on the first level and called three things the plan rules:
// - "at 0 health, not gone": the Warchief's toppled standard, a boss's part whose bar is its health and
//   which is never removed for it (src/sim/boss/role.ts, PART_FORM; CONTRACT 3, B15;
//   game-plan/boss-cards/LA1-borderland-keep.md l.148, l.149); and a lord while his death plays, victory
//   locked (game-plan/ENEMIES-lords.md l.43);
// - "left far past the screen's edge": a Plunderer who stands off until his clock lets him out by a gate
//   (game-plan/ENEMIES-behaviours.md l.488; game-plan/BALANCE.md l.197).
// A guard made wider must still call what it called: this file is the control of each. The rides
// themselves are level-8-ride, level-9-ride and level-10-ride.
// No ride here and no view: the readers take a fight and a body, made in this file. No number of the game
// is typed: the phases are the data's setting, the roles are the data's own list, the ids are the file's.
import { describe, expect, it } from 'vitest';
import type { State } from '../../../src/sim/index';
import * as bed from './bed';
import { data } from './bed';
import { rideLimit } from './limits';

// The ride's limit by the rule of limits.test.ts: a file that reads the bed, which rides the loop, names it,
// though no test of this file rides.
rideLimit();

type Body = Pick<State['enemies'][number], 'id' | 'owner' | 'form' | 'targetable'>;
type Fight = Pick<NonNullable<State['boss']>, 'enemyId' | 'phases'>;
type Runner = Pick<State['enemies'][number], 'id' | 'body' | 'owner' | 'role' | 'gone'>;
/** The bed's readers of this file, taken by name so that the file runs where the bed has none of them yet. */
const { zeroHealthLeave, farLeave, runnersFault } = bed as unknown as {
  zeroHealthLeave: (fight: Fight | null, enemy: Body) => string | null;
  farLeave: (enemy: { role: string }) => string | null;
  runnersFault: (enemies: readonly Runner[]) => string | null;
};

/** Ids of this file's made bodies: the fight's own body, and two others. No number of the game. */
const OWN = 7;
const OTHER = 8;
const THIRD = 9;

/** A lord's fight: it has phases, the data's count of them. A boss's or a giant's has none. */
const LORDS: Fight = { enemyId: OWN, phases: data.number('lord_phases') };
const BOSSES: Fight = { enemyId: OWN };
/** The plan's word of the role that runs with its loot (game-plan/ENEMIES-behaviours.md l.486). */
const PLUNDERER = 'Plunderer';
/** Every role the data's enemy cards name. */
const ROLES = Object.keys(data.tables.enemyCardsByBehaviour);
/** A body's data id of the test: any text, read by no clause. */
const SOME_BODY = 'a body of the test';

function runner(id: number, more: Partial<Runner> = {}): Runner {
  return { id, body: SOME_BODY, owner: 'enemies', role: PLUNDERER, gone: false, ...more };
}

describe('the bed\'s guards: what they leave by the plan, and what they still call', () => {
  it('a boss\'s part at no health is left: its bar is its health, a target or not, in a boss\'s fight or a lord\'s', () => {
    for (const fight of [BOSSES, LORDS]) for (const targetable of [true, false]) {
      expect(zeroHealthLeave(fight, { id: OTHER, owner: 'boss', form: 'part', targetable })).not.toBeNull();
    }
  });

  it('a lord at no health is left once victory is locked: the fight\'s own body, in a fight with phases, and no target', () => {
    expect(zeroHealthLeave(LORDS, { id: OWN, owner: 'boss', form: 'boss', targetable: false })).not.toBeNull();
  });

  it('a lord at no health who is still a target is called, and so is a body of his fight that is not his own', () => {
    expect(zeroHealthLeave(LORDS, { id: OWN, owner: 'boss', form: 'boss', targetable: true })).toBeNull();
    expect(zeroHealthLeave(LORDS, { id: OTHER, owner: 'boss', form: 'boss', targetable: false })).toBeNull();
    expect(zeroHealthLeave(LORDS, { id: OTHER, owner: 'boss', form: 'helper', targetable: false })).toBeNull();
  });

  it('a boss or a giant at no health is called, a target or not: its fight has no phases', () => {
    for (const form of ['boss', 'giant'] as const) for (const targetable of [true, false]) {
      expect(zeroHealthLeave(BOSSES, { id: OWN, owner: 'boss', form, targetable })).toBeNull();
    }
  });

  it('a helper at no health is called, and a boss\'s body with no fight standing', () => {
    for (const targetable of [true, false]) {
      expect(zeroHealthLeave(BOSSES, { id: OTHER, owner: 'boss', form: 'helper', targetable })).toBeNull();
      expect(zeroHealthLeave(null, { id: OWN, owner: 'boss', form: 'boss', targetable })).toBeNull();
    }
  });

  it('a body of the waves at no health is called whatever its form says, the word of a part too', () => {
    for (const form of ['regular', 'elite', 'namedElite', 'giant', 'event', 'child', 'part'] as const) for (const fight of [null, BOSSES, LORDS]) {
      expect(zeroHealthLeave(fight, { id: OWN, owner: 'enemies', form, targetable: false })).toBeNull();
    }
  });

  it('a Plunderer is left by the far guard, and no other role of the data\'s cards is', () => {
    expect(ROLES).toContain(PLUNDERER);
    expect(ROLES.length).toBeGreaterThan([PLUNDERER].length);
    expect(farLeave({ role: PLUNDERER })).not.toBeNull();
    for (const role of ROLES) if (role !== PLUNDERER) expect(farLeave({ role }), role).toBeNull();
  });

  it('one live Plunderer is no fault, nor none; two live at once are called; a gone one and a boss\'s body of that word are not counted', () => {
    expect(runnersFault([])).toBeNull();
    expect(runnersFault([runner(OWN)])).toBeNull();
    expect(runnersFault([runner(OWN), runner(OTHER)])).not.toBeNull();
    expect(runnersFault([runner(OWN), runner(OTHER, { gone: true })])).toBeNull();
    expect(runnersFault([runner(OWN), runner(OTHER, { owner: 'boss' })])).toBeNull();
    expect(runnersFault([runner(OWN), runner(OTHER, { role: ROLES.find((r) => r !== PLUNDERER)! })])).toBeNull();
    expect(runnersFault([runner(OWN), runner(OTHER, { gone: true }), runner(THIRD)])).not.toBeNull();
  });
});
