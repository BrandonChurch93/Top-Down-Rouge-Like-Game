// The binder of the safety window after a revive: the run's own HUD with the health the rise gave, for as
// long as the revive's own safety runs. Every expectation is read from the data, the state or the file.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/index';
import type { State, Tick } from '../../../src/sim/contract/index';
import type { Sim } from '../../../src/sim/index';
import { byKey, count, healthVars, named, share } from '../../../src/ui/bind';
import { LASTS, MOMENT, bind, momentOf, safetyEnds, screens } from '../../../src/ui/binders/post_revive';
import { RISE, inputOf } from '../../../src/ui/binders/revive_prompt';
import { BINDERS } from '../../../src/ui/bound';
import { words } from '../../../src/ui/words';
import { atTick, fallen, fallingModules, rideOn, uiWith } from './run_screens_helpers';
import { WINDOWS, boundBy, everyFile, inWindow, momentsOf, said, wordFaults } from './screens3_helpers';

const SCREEN = screens[0];
const files = everyFile(SCREEN);
function risen(): Sim { const sim = fallen(); sim.step([inputOf(RISE)!]); return sim; }
/** The contract's word for no revive's safety (src/sim/contract/types.ts, rider.reviveSafetyUntil: "0 when none"). */
const NONE = 0;
/** The state with the contract's field at a tick, as the rider's rule writes it at a rise. */
function stated(state: State, until: Tick): State { return { ...state, rider: { ...state.rider, reviveSafetyUntil: until } }; }

describe('the binder of the safety window after a revive', () => {
  it('is found by its file; the folder holds its one moment', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
    expect(momentsOf(SCREEN)).toEqual([MOMENT]);
    expect(files.length).toBeGreaterThan(0);
  });

  it('CONTRACT 3 rider.reviveSafetyUntil: the state\'s own tick is read, and none of it is no screen', () => {
    const { state } = risen();
    const until = state.rider.safetyUntil;
    expect(until).toBeGreaterThan(state.clock.tick);
    const told = stated(state, until);
    expect(safetyEnds(told)).toBe(until);
    expect(momentOf(told, uiWith())).toBe(MOMENT);
    const none = stated(state, NONE);
    expect(safetyEnds(none)).toBeNull();
    expect(momentOf(none, uiWith())).toBeNull();
    // The state as the rules leave it after a rise: the screen shows what the rider wrote, whatever it is.
    expect(safetyEnds(state)).toBe(state.rider.reviveSafetyUntil || null);
  });

  it('shows over the plain HUD until the tick the revive\'s safety ends', () => {
    const { state: risenState } = risen();
    // With nothing pending and no later hit, the rider's one safety tick is the revive's: revive_safety_s from the rise.
    const until = risenState.rider.safetyUntil;
    expect(until).toBeGreaterThan(risenState.clock.tick);
    expect(until).toBeLessThanOrEqual(risenState.clock.tick + ticksOf(settingNumber(LASTS)));
    const state = stated(risenState, until);
    const ui = uiWith();
    // ROW O4156 (the keeper's; sweep sheet 039, a lack): the title's "over the plain HUD". What a ride of the rules
    // holds where the HUD is not plain, beside the lost controller and the prompt over a fall below: a Pause; the
    // end of a fall with no Revive and its phase (stepped at most as many ticks as the safety lasts).
    const paused = rideOn();
    paused.step([{ type: 'pause' }]);
    expect(paused.state.run.pause).not.toBeNull();
    const fell = rideOn({}, fallingModules());
    for (let step = 0; step < ticksOf(settingNumber(LASTS)) && fell.state.run.end === null; step += 1) fell.step([]);
    expect(momentOf(state, ui)).toBe(MOMENT);
    expect(momentOf(atTick(state, until - 1), ui)).toBe(MOMENT);
    expect(momentOf(atTick(state, until), ui)).toBeNull();
    expect(momentOf(state, { ...ui, controllerLost: true })).toBeNull();
    expect(momentOf(stated(fallen().state, until), ui)).toBeNull();
    // ROW O4156: the risen ride inside its safety, with ONE word of its run turned to that.
    expect(momentOf({ ...state, run: { ...state.run, pause: paused.state.run.pause } }, ui)).toBeNull();
    expect(momentOf({ ...state, run: { ...state.run, end: fell.state.run.end } }, ui)).toBeNull();
    expect(momentOf({ ...state, run: { ...state.run, phase: fell.state.run.phase } }, ui)).toBeNull();
  });

  it('shows the health the rise gave and the run\'s own values, in every file', () => {
    const { state } = risen();
    expect(state.rider.hp).toBe(state.rider.maxHp * settingNumber('revive_health'));
    for (const { file } of files) {
      const before = JSON.stringify(file);
      const elements = boundBy(bind, SCREEN, file, state);
      expect(JSON.stringify(file)).toBe(before);
      expect(byKey(elements, 'run.hud.health').map(said)).toEqual([words('run.hud.health', healthVars(state.rider))]);
      expect(named(elements, 'health bar fill')!.amount).toBe(share(state.rider.hp, state.rider.maxHp));
      expect(byKey(elements, 'run.hud.level').map(said)).toEqual([words('run.hud.level', { run_level: state.xp.level })]);
      expect(byKey(elements, 'run.hud.gold').map(said)).toEqual([words('run.hud.gold', { gold: count(state.gold.collected) })]);
      expect(byKey(elements, 'run.hud.kills').map(said)).toEqual([words('run.hud.kills', { kills: count(state.stats.kills) })]);
      expect(wordFaults(elements)).toEqual([]);
      expect(boundBy(bind, SCREEN, file)).toEqual(file.elements);
    }
  });

  it('is composed in the four windows', () => {
    const { state } = risen();
    for (const window of WINDOWS) {
      const made = inWindow(bind, SCREEN, MOMENT, window, state);
      expect(made).not.toBeNull();
      expect(made!.items.length).toBeGreaterThan(0);
    }
  });
});
