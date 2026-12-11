// `WeaponsModule.rot` (the keeper's row O2883; the lead's ruling ct76 of Dec 10, 2026, 5:07 PM MT, on
// game-plan/BALANCE-build.md l.124, "Rot can amplify up to the same listed HP cap": Rot's raise on the Powder
// Keg's hit is owed; the rider and field builder's ask of 5:32 PM MT): the door by which a hit that is no
// weapon's learns the Rot that stands on a body. l.90: "All non-scripted damage gains the strongest unexpired
// bonus ... The evolved Flail's larger weapon row replaces the normal bonus, it does not add to it." The
// marks of Rot stand in the weapons' status bag, which no other module reads, and `Enemy.shown` says only
// that Rot stands, not how strong; so the word is the weapons', as `freeze` and `endDots` are. The contract
// holds the word and its sentence; the weapons fill it and the field asks it.
// No number of the game is typed: the bonus the test's own door answers is the data's norm, read by name;
// the id is one no body of the fixture carries.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/settings';
import { hashState, makeFixture, stubModules, stubWeapons } from '../../../src/sim/contract/index';
import type { Ctx, State, WeaponsModule } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
/** The norm of Rot, the data's own: what the test's door answers. */
const NORM = settingNumber('status_rot_damage_taken');
/** The answer for no Rot and for no such body: the door's own word. */
const NONE = 0;

/** An id that no body of the state carries: one past the greatest, or the count of none. */
function idOfNone(state: State): number {
  return state.enemies.reduce((most, e) => Math.max(most, e.id), state.enemies.length) + state.enemies.length;
}

/** The comment over the door in src/sim/contract/modules.ts, as one run of words. */
function sentence(): string {
  const text = fs.readFileSync(path.join(ROOT, 'src/sim/contract/modules.ts'), 'utf8');
  const at = text.indexOf('  rot?(state: State, ctx: Ctx, enemyId: number): number;');
  expect(at, 'the door `rot?(state: State, ctx: Ctx, enemyId: number): number;` in src/sim/contract/modules.ts').toBeGreaterThan(-1);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

describe('WeaponsModule.rot: the Rot that stands on a body, for a hit that is no weapon\'s', () => {
  it('is a word of the weapons\' module that takes the state, the ctx and one body\'s id, and answers a number', () => {
    const asked: number[] = [];
    const weapons: WeaponsModule = { ...stubWeapons, rot: (_state: State, _ctx: Ctx, enemyId: number): number => { asked.push(enemyId); return NORM; } };
    const { state, ctx } = makeFixture();
    const id = idOfNone(state);
    expect(weapons.rot?.(state, ctx, id)).toBe(NORM);
    expect(asked).toEqual([id]);
  });

  it('is optional, and the stub holds none: absent answers nothing, and the asking moves nothing of the state', () => {
    expect('rot' in stubWeapons).toBe(false);
    const { state, ctx } = makeFixture();
    const before = hashState(state);
    expect(stubModules().weapons.rot?.(state, ctx, idOfNone(state))).toBeUndefined();
    expect(hashState(state)).toBe(before);
  });

  it('is reached through the ctx from inside another module\'s call, as the field reaches it', () => {
    const asked: number[] = [];
    const { state, ctx } = makeFixture({ modules: { weapons: { ...stubWeapons, rot: (_s, _c, enemyId) => { asked.push(enemyId); return NONE; } } } });
    const id = idOfNone(state);
    expect(ctx.modules.weapons.rot?.(state, ctx, id)).toBe(NONE);
    expect(asked).toEqual([id]);
  });

  it('the contract says what it answers: the strongest unexpired bonus on the body now, 0 for no Rot and for a body gone or unknown', () => {
    const words = sentence();
    expect(words).toMatch(/the strongest unexpired bonus/);
    expect(words).toMatch(/in the unit of status_rot_damage_taken/);
    expect(words).toMatch(/0 for a body with no Rot, and for a body gone or unknown/);
  });

  it('the contract says it only reads, who asks, and what an absent door means', () => {
    const words = sentence();
    expect(words).toMatch(/It writes nothing of the state, sends no event and draws from no stream/);
    expect(words).toMatch(/asked twice of one body on one tick it answers the same/);
    expect(words).toMatch(/The door lays no bonus and no cap: the asker does/);
    expect(words).toMatch(/WHO ASKS IT: the field, for the Powder Keg's hit alone, today/);
    expect(words).toMatch(/Absent = the asker's own stand-in/);
  });
});
