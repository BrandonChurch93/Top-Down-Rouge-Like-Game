// The binder of the safety window after a revive: the run's own HUD with the health the rise gave, for as
// long as the revive's own safety runs. Every expectation is read from the data, the state or the file.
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
import { atTick, fallen, uiWith } from './run_screens_helpers';
import { WINDOWS, boundBy, everyFile, inWindow, momentsOf, said, wordFaults } from './screens3_helpers';

const SCREEN = screens[0];
const files = everyFile(SCREEN);
function risen(): Sim { const sim = fallen(); sim.step([inputOf(RISE)!]); return sim; }
/** The contract's word for no revive's safety (src/sim/contract/types.ts, rider.reviveSafetyUntil: "0 when none"). */
const NONE = 0;
/** Whether this tree's state holds the contract's field (CONTRACT 3). */
const HELD = 'reviveSafetyUntil' in fallen().state.rider;
function fieldOf(state: State): Tick | undefined { return (state.rider as { reviveSafetyUntil?: Tick }).reviveSafetyUntil; }
/** The state with the contract's field at a tick, as the rider's rule writes it. */
function stated(state: State, until: Tick): State { return { ...state, rider: { ...state.rider, reviveSafetyUntil: until } } as State; }

describe('the binder of the safety window after a revive', () => {
  it('is found by its file; the folder holds its one moment', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
    expect(momentsOf(SCREEN)).toEqual([MOMENT]);
    expect(files.length).toBeGreaterThan(0);
  });

  it('CONTRACT 3 rider.reviveSafetyUntil: the state\'s own tick is read where the state holds the field, none of it is no screen, and the app\'s word is heard only by a tree without the field', () => {
    const { state } = risen();
    const until = state.rider.safetyUntil;
    expect(until).toBeGreaterThan(state.clock.tick);
    // The contract's field, set as the rider's rule sets it at a rise (types.ts: the tick it ends, "0 when none").
    const told = stated(state, until);
    expect(safetyEnds(told, uiWith())).toBe(until);
    expect(safetyEnds(told, uiWith({ reviveSafetyUntil: until + ticksOf(settingNumber(LASTS)) }))).toBe(until);
    expect(momentOf(told, uiWith())).toBe(MOMENT);
    const none = stated(state, NONE);
    expect(safetyEnds(none, uiWith())).toBeNull();
    expect(safetyEnds(none, uiWith({ reviveSafetyUntil: until }))).toBeNull();
    expect(momentOf(none, uiWith({ reviveSafetyUntil: until }))).toBeNull();
    // The state as this tree's rules leave it after a rise.
    if (HELD) {
      expect(safetyEnds(state, uiWith({ reviveSafetyUntil: until }))).toBe(fieldOf(state) || null);
    } else {
      expect(safetyEnds(state, uiWith())).toBeNull();
      expect(momentOf(state, uiWith())).toBeNull();
      expect(safetyEnds(state, uiWith({ reviveSafetyUntil: until }))).toBe(until);
    }
  });

  it('shows over the plain HUD until the tick the revive\'s safety ends', () => {
    const { state: risenState } = risen();
    // With nothing pending and no later hit, the rider's one safety tick is the revive's: revive_safety_s from the rise.
    const until = risenState.rider.safetyUntil;
    expect(until).toBeGreaterThan(risenState.clock.tick);
    expect(until).toBeLessThanOrEqual(risenState.clock.tick + ticksOf(settingNumber(LASTS)));
    // The tick is put where this tree reads it: in the state where the contract holds the field, else in the app's word.
    const state = HELD ? stated(risenState, until) : risenState;
    const ui = HELD ? uiWith() : uiWith({ reviveSafetyUntil: until });
    expect(momentOf(state, ui)).toBe(MOMENT);
    expect(momentOf(atTick(state, until - 1), ui)).toBe(MOMENT);
    expect(momentOf(atTick(state, until), ui)).toBeNull();
    expect(momentOf(state, { ...ui, controllerLost: true })).toBeNull();
    const down = fallen().state;
    expect(momentOf(HELD ? stated(down, until) : down, ui)).toBeNull();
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
