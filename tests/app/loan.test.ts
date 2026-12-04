// What the account holds reaches the ride begun from a screen (src/app/core.ts, `ride`): the level's loan of a
// found weapon, and what was bought. The faults (work/OWED.md, O341 and O353): no file of src/app named `loan`,
// so no level lent its found weapon in a played ride and the found banner never showed; and the start of a
// ride was a new save's whatever the account had bought (`permanentRanks`, `purchases`, `poolUnlocks`).
// game-plan/GAME-PLAN-exact-rules.md l.13 (A3): "The card pool ... includes the starter, the always-open pool,
// bought card-pool unlocks, available relics and the scheduled loan for this run, if any. Admission is fixed
// at Ride"; l.67 (E1): "If not bought at Ride, add only that level's loan, and at entry show the non-blocking
// banner"; l.75 (E5): "Before purchase, every later Ride on this reveal level lends it again; no other level
// lends it. BUY ... unlocks the item in every new run's pool, ending its entry banner and guaranteed trial".
// The loan is the cards' one function (`loanAt`, src/sim/cards/pool.ts); these tests hold that the app calls it.
// No number of the game is typed here: the schedule, the ids and the charges are the data's.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { knownIds } from '../../src/app/save/account';
import { singleCharge } from '../../src/data/views';
import { REVEAL_SCHEDULE } from '../../src/sim/cards/index';
import { poolOf } from '../../src/sim/cards/hand';
import { firstRideStart } from '../../src/sim/index';
import type { State } from '../../src/sim/index';
import { LANDS_KEPT, emptyKept, levelName } from '../../src/ui/binders/g2/account';
import type { Kept } from '../../src/ui/binders/g2/account';
import { RIDE_OUT } from '../../src/ui/binders/loadout';
import type { LoadoutView } from '../../src/ui/binders/loadout';
import { composed, makeCore, quietField } from './helpers';
/** The screens a ride stands on with nothing over it: the HUD, and the ride's lesson on a page that has not shown it out (src/ui/flow.ts, lessonStands). */
const RIDING = ['hud', 'teach_captions'];


/** The first land's code: the land of the first ride. */
const LAND = LANDS_KEPT[0]!.code;
/** The first level of that land that lends a found weapon, by the reveal schedule. */
const LENT = REVEAL_SCHEDULE.find((row) => String(row.level).startsWith(`${LAND}.`))!;
const LENT_LEVEL = LANDS_KEPT[0]!.levels.map((l) => l.level).find((n) => levelName(LAND, n) === String(LENT.level))!;
/** An account that has won every level of the first land before the lending one, so the Land view opens on it. */
const before = (more: Partial<Kept> = {}): Kept => ({
  ...emptyKept(), ...more,
  clears: { [LAND]: LANDS_KEPT[0]!.levels.map((l) => l.level).filter((n) => n < LENT_LEVEL) },
});

function press(core: Core, id: string): void {
  const control = composed(core).controls.find((c) => c.id === id);
  expect(control, `${core.screen().id}/${core.screen().moment}: the control "${id}"`).toBeDefined();
  expect(control!.enabled, `${core.screen().id}: "${id}" is live`).toBe(true);
  expect(core.act(id), `${core.screen().id}: "${id}" is taken`).toBe('screen');
}
/** The road from the Title of a returning profile to the Loadout of the level to win next, and Ride out. */
function rideNext(account: Kept): Core {
  const core = makeCore('wide', undefined, quietField, account);
  core.openScreen('title', 'returning_main');
  for (const id of ['menu.title.main_menu', 'level_select', 'menu.map.enter', 'menu.land.start']) press(core, id);
  expect(core.screen().id).toBe('loadout');
  press(core, RIDE_OUT);
  return core;
}
/** The first ride of a profile, from the Title. */
function rideFirst(account?: Kept): Core {
  const core = makeCore('wide', undefined, quietField, account);
  expect(core.act('menu.title.ride')).toBe('screen');
  return core;
}

describe('the loan of a found weapon at Ride (exact-rules E1, E5; O341)', () => {
  it('the schedule lends a weapon in a level of the first land past its first', () => {
    expect(LENT).toBeDefined();
    expect(LENT_LEVEL).toBeGreaterThan(LANDS_KEPT[0]!.levels[0]!.level);
    expect(String(firstRideStart().level)).not.toBe(String(LENT.level));
  });

  it('a ride of the lending level, not bought: the start holds the loan, the pool admits it, and the found banner stands at entry', () => {
    const account = before();
    const core = makeCore('wide', undefined, quietField, account);
    core.openScreen('title', 'returning_main');
    for (const id of ['menu.title.main_menu', 'level_select', 'menu.map.enter', 'menu.land.start']) press(core, id);
    expect((core.view() as LoadoutView).level).toBe(String(LENT.level));
    press(core, RIDE_OUT);
    const state = core.state()!;
    expect(String(state.meta.start.level)).toBe(String(LENT.level));
    expect(state.meta.start.loan).toBe(LENT.weapon);
    expect(state.meta.start.poolUnlocks).not.toContain(LENT.weapon);
    expect(poolOf(state)).toContain(LENT.weapon);
    core.step();
    expect(core.screen().id).toBe('found_banner');
  });

  it('a ride of a level that lends none: no loan, and no banner', () => {
    const core = rideFirst();
    expect(core.state()!.meta.start.loan).toBeNull();
    core.step();
    expect(RIDING).toContain(core.screen().id);
  });

  it('once bought, the lending level lends it no more: no loan, no banner, and the weapon is in the pool as an unlock', () => {
    const core = rideNext(before({ unlocks: { ...emptyKept().unlocks, weapons: [LENT.weapon] } }));
    const state = core.state()!;
    expect(String(state.meta.start.level)).toBe(String(LENT.level));
    expect(state.meta.start.loan).toBeNull();
    expect(state.meta.start.poolUnlocks).toContain(LENT.weapon);
    expect(poolOf(state)).toContain(LENT.weapon);
    core.step();
    expect(RIDING).toContain(core.screen().id);
  });

  it('Retry of the lending level lends it again (E5: "every later Ride on this reveal level lends it again")', () => {
    const core = rideNext(before());
    core.step();
    for (const id of ['pause', 'run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn']) { core.act(id); core.step(); }
    expect(core.act('run.result.retry')).toBe('screen');
    expect(core.screen().id).toBe('loadout');
    press(core, RIDE_OUT);
    expect(String(core.state()!.meta.start.level)).toBe(String(LENT.level));
    expect(core.state()!.meta.start.loan).toBe(LENT.weapon);
  });
});

describe('what the account bought reaches the ride (O353)', () => {
  const known = knownIds();
  /** Where the rules keep the charge a single purchase gives, by the setting of its charge (src/sim/contract/state.ts, makeState). */
  const CHARGE: Record<string, (state: State) => number> = {
    revive_charges: (state) => state.rider.reviveLeft,
    extra_reroll_charges: (state) => state.charges.reroll,
    chest_redraw_charges: (state) => state.charges.redraw,
  };

  it('a new save rides with no rank, no single purchase and no unlock', () => {
    const start = rideFirst().state()!.meta.start;
    expect(start.permanentRanks).toEqual({});
    expect(start.purchases).toEqual({ extraReroll: false, chestRedraw: false, revive: false });
    expect(start.poolUnlocks).toEqual([]);
  });

  it('the permanent ranks of the account are the start\'s, by the same ids', () => {
    const ranks = Object.fromEntries([...known.upgrades].map(([id, most]) => [id, most]));
    expect(Object.keys(ranks).length).toBeGreaterThan(0);
    const start = rideFirst({ ...emptyKept(), ranks }).state()!.meta.start;
    expect(start.permanentRanks).toEqual(ranks);
  });

  it('each single purchase alone gives the ride its own charge and no other', () => {
    const fresh = rideFirst().state()!;
    expect(known.singles.size).toBe(Object.keys(CHARGE).length);
    for (const id of known.singles) {
      const setting = singleCharge(id).chargeSetting;
      expect(CHARGE[setting], `${id}: the charge ${setting}`).toBeDefined();
      const core = rideFirst({ ...emptyKept(), purchases: [id] });
      const state = core.state()!;
      for (const [name, read] of Object.entries(CHARGE)) {
        expect(read(state) - read(fresh), `${id}: ${name}`).toBe(name === setting ? core.data.number(setting as Parameters<Core['data']['number']>[0]) : 0);
      }
      expect(Object.values(state.meta.start.purchases).filter(Boolean).length, id).toBe(1);
    }
  });

  it('every single purchase together: the three are on', () => {
    const start = rideFirst({ ...emptyKept(), purchases: [...known.singles] }).state()!.meta.start;
    expect(start.purchases).toEqual({ extraReroll: true, chestRedraw: true, revive: true });
  });
});
