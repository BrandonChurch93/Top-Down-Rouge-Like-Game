// THE DOOR `WeaponsModule.rot` (the contract builder's mail of Dec 10, 2026, 5:49 PM MT, "the door
// `WeaponsModule.rot?` (the lead's yes ...) your rotOn is its reading"; the field's row O2883).
// The plan: game-plan/BALANCE-build.md l.90 ("All non-scripted damage gains the strongest unexpired bonus ...
// The evolved Flail's larger weapon row replaces the normal bonus, it does not add to it") and l.124 (the
// Powder Keg: "Rot can amplify up to the same listed HP cap").
// The contract: src/sim/contract/modules.ts, WeaponsModule.rot ("the strongest unexpired bonus of Rot on this
// body now ... a share of extra damage taken, in the unit of `status_rot_damage_taken`; 0 for a body with no
// Rot, and for a body gone or unknown ... It writes nothing of the state, sends no event and draws from no
// stream; asked twice of one body on one tick it answers the same. The door lays no bonus and no cap").
// THE ANSWER: src/sim/weapons/index.ts, `rot`, by `rotOn` of src/sim/weapons/frame.ts (the marks of Rot stand
// in the weapons' status bag).
//
// RED FIRST on the module with no door (`weapons.rot` undefined).
//
// The marks are laid by the frame's own hand (`addRot`), as a weapon lays them, and once by a weapon's own
// hit. The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW); no test here reads the
// view. Every loop is a count. No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { hashState } from '../../../src/sim/contract/index';
import type { Enemy } from '../../../src/sim/contract/index';
import { addRot } from '../../../src/sim/weapons/frame';
import type { Fire } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { checkRows, forward, rowSetting, run, still, weaponFixture } from './helper';
import type { WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads the data's files; none stands on vitest's own 5,000). No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const SOURCE = 'greatsword';
const row = checkRows(SOURCE)[0]!;
const norm = settingNumber('status_rot_damage_taken');
const larger = settingNumber('w_flail_rot_bonus_evolved');
const life = settingNumber('status_rot_s');

/** A bed with no weapon firing: the marks are laid by the test's hand. */
function bed(): WeaponFixture {
  const fx = weaponFixture(SOURCE, row.rank, row.form);
  fx.state.build.weapons = [];
  return fx;
}

const body = (fx: WeaponFixture, form: Enemy['form'] = 'regular'): Enemy => still(fx, Math.min(fx.state.view.w, fx.state.view.h) / 4, 0, form);

/** A firing of a source by its name, as a weapon's own (the name is who laid the mark). */
function fireOf(fx: WeaponFixture, id: string): Fire {
  return { state: fx.state, ctx: fx.ctx, slot: fx.slot, own: {}, id, key: id, prefix: 'w', now: fx.state.clock.tick, d: fx.state.build.derived, evolved: false };
}

/** The door, asked as the field asks it. It is there: a module with no door fails here by name. */
function ask(fx: WeaponFixture, id: number): number {
  expect(typeof weapons.rot, 'the door WeaponsModule.rot').toBe('function');
  return weapons.rot!(fx.state, fx.ctx, id);
}

describe('the door WeaponsModule.rot: the strongest unexpired bonus of Rot on a body now (BALANCE-build.md l.90)', () => {
  it('a body with no Rot answers 0', () => {
    const fx = bed();
    const e = body(fx);
    expect(ask(fx, e.id)).toBe(0);
  });

  it('a body under the normal Rot answers `status_rot_damage_taken`, on the tick it is laid and on the tick after', () => {
    const fx = bed();
    const e = body(fx);
    addRot(fireOf(fx, 'blight_curse'), e, life);
    expect(ask(fx, e.id)).toBe(norm);
    run(fx, 1);
    expect(ask(fx, e.id)).toBe(norm);
  });

  it.each(['the normal mark first', 'the larger mark first'])('under the normal Rot and the larger row `w_flail_rot_bonus_evolved` at once it answers the larger, not the sum (%s)', (order) => {
    expect(larger).toBeGreaterThan(norm);
    const fx = bed();
    const e = body(fx);
    const lays = [() => addRot(fireOf(fx, 'blight_curse'), e, life), () => addRot(fireOf(fx, 'spiked_flail'), e, life, larger)];
    if (order === 'the larger mark first') lays.reverse();
    for (const lay of lays) lay();
    expect(ask(fx, e.id)).toBe(larger);
  });

  it('a mark answers to the last tick before its end and no longer; when the larger has ended the normal one that still stands is the answer', () => {
    const fx = bed();
    const e = body(fx);
    const from = fx.state.clock.tick;
    // The larger mark lives half the life of the normal one.
    const short = fx.ctx.ticks(life / 2);
    const long = fx.ctx.ticks(life);
    expect(short).toBeGreaterThan(1);
    expect(long).toBeGreaterThan(short);
    addRot(fireOf(fx, 'spiked_flail'), e, life / 2, larger);
    addRot(fireOf(fx, 'blight_curse'), e, life);
    run(fx, short - 1);
    expect(fx.state.clock.tick).toBe(from + short - 1);
    expect(ask(fx, e.id)).toBe(larger);
    run(fx, 1);
    expect(ask(fx, e.id)).toBe(norm);
    run(fx, long - short - 1);
    expect(fx.state.clock.tick).toBe(from + long - 1);
    expect(ask(fx, e.id)).toBe(norm);
    run(fx, 1);
    expect(ask(fx, e.id)).toBe(0);
  });

  it('a body that is gone answers 0 though its mark stands, and an id of no body answers 0', () => {
    const fx = bed();
    const e = body(fx);
    addRot(fireOf(fx, 'blight_curse'), e, life);
    expect(ask(fx, e.id)).toBe(norm);
    e.gone = true;
    expect(ask(fx, e.id)).toBe(0);
    const none = fx.state.enemies.reduce((most, b) => Math.max(most, b.id), 0) + 1;
    expect(fx.state.enemies.some((b) => b.id === none)).toBe(false);
    expect(ask(fx, none)).toBe(0);
  });

  it('it answers for the body asked of and no other', () => {
    const fx = bed();
    const far = Math.min(fx.state.view.w, fx.state.view.h) / 4;
    const marked = body(fx);
    const bare = still(fx, far, far);
    addRot(fireOf(fx, 'blight_curse'), marked, life);
    expect(ask(fx, marked.id)).toBe(norm);
    expect(ask(fx, bare.id)).toBe(0);
  });

  it('asked twice on one tick it answers the same, and the asking writes nothing: the state\'s hash, the events and the streams stand as they stood', () => {
    const fx = bed();
    const e = body(fx);
    addRot(fireOf(fx, 'spiked_flail'), e, life, larger);
    const hash = hashState(fx.state);
    const events = fx.ctx.events.length;
    const streams = JSON.stringify(fx.state.rng);
    const first = ask(fx, e.id);
    const second = ask(fx, e.id);
    expect(second).toBe(first);
    expect(first).toBe(larger);
    expect(hashState(fx.state)).toBe(hash);
    expect(fx.ctx.events.length).toBe(events);
    expect(JSON.stringify(fx.state.rng)).toBe(streams);
  });
});

describe('the door WeaponsModule.rot after a weapon\'s own hit', () => {
  for (const r of checkRows('spiked_flail')) {
    it(`spiked_flail.ts, ${r.label}: a body it has hit answers the row's own bonus of Rot`, () => {
      const fx = weaponFixture('spiked_flail', r.rank, r.form);
      // The body stands on the path of the balls: the chain's length off the knight, on his way forward.
      const way = forward(fx);
      const chain = rowSetting('w_flail_chain_L', r);
      const e = still(fx, way.x * chain, way.y * chain);
      expect(ask(fx, e.id)).toBe(0);
      // Ridden until its first hit lands, and no longer than one turn of the balls and a tick.
      const most = fx.ctx.ticks(rowSetting('w_flail_period_s', r)) + 1;
      let n = 0;
      while (fx.hits.length === 0 && n < most) {
        run(fx, 1);
        n += 1;
      }
      expect(fx.hits.some((h) => h.enemyId === e.id)).toBe(true);
      expect(ask(fx, e.id)).toBe(r.form === 'evolved' ? larger : norm);
    });
  }
});
