// The binder of the revive prompt: the rules' own overlay, the health a rise gives and the revives left, the
// two buttons as inputs of the rules, over the run's own HUD. Every expectation is read from the data, the
// state or the file as carried.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { byKey, count, healthVars } from '../../../src/ui/bind';
import { FALL, KEY_SUBLINE, MOMENT, RISE, bind, inputOf, momentOf, screens, sublineVars } from '../../../src/ui/binders/revive_prompt';
import { BINDERS } from '../../../src/ui/bound';
import { words } from '../../../src/ui/words';
import { fallen, rideOn, uiWith } from './run_screens_helpers';
import { ROAD_BACK, WINDOWS, boundBy, everyFile, inWindow, momentsOf, said, wordFaults } from './screens3_helpers';
import { ruled } from './g3-rules';

const SCREEN = screens[0];
const files = everyFile(SCREEN);
const CHARGES = settingNumber('revive_charges');
const PERCENT = 100; // a share shown as a percent, not a number of the game

describe('the binder of the revive prompt', () => {
  it('is found by its file; the folder holds its one moment', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
    expect(momentsOf(SCREEN)).toEqual([MOMENT]);
    expect(files.length).toBeGreaterThan(0);
  });

  it('shows while the rules\' prompt stands, and at no other time', () => {
    expect(momentOf(rideOn().state, uiWith())).toBeNull();
    const sim = fallen();
    expect(momentOf(sim.state, uiWith())).toBe(MOMENT);
    expect(momentOf(sim.state, { ...uiWith(), controllerLost: true })).toBeNull();
    sim.step([inputOf(RISE)!]);
    expect(sim.state.run.overlay).toBeNull();
    expect(momentOf(sim.state, uiWith())).toBeNull();
    // ROW O4163 (the keeper's; sweep sheet 044, a lack): "at no other time", at a run that has ended
    // (game-plan/SCREENS-run.md l.1140, l.1142: the prompt stays until an answer, and FALL ends the run). The
    // made state, which no play makes (the rules take their prompt off as they end the run): the prompt
    // standing with the one word of the run's end set to the end of a ride that answered FALL.
    const fell = fallen();
    fell.step([inputOf(FALL)!]);
    expect(fell.state.run.end).not.toBeNull();
    const stood = fallen().state;
    expect(momentOf({ ...stood, run: { ...stood.run, end: fell.state.run.end } }, uiWith())).toBeNull();
  });

  it('its two controls are the rules\' two answers: RISE AGAIN spends the charge and rides on, FALL ends the run; Back is no answer', () => {
    expect(inputOf(RISE)).toEqual({ type: 'prompt', prompt: 'revive', rise: true });
    expect(inputOf(FALL)).toEqual({ type: 'prompt', prompt: 'revive', rise: false });
    expect(inputOf(ROAD_BACK)).toBeNull();
    const risen = fallen();
    expect(risen.state.rider.reviveLeft).toBe(CHARGES);
    risen.step([inputOf(RISE)!]);
    expect(risen.state.rider.reviveLeft).toBe(CHARGES - 1);
    expect(risen.state.run.end).toBeNull();
    const fell = fallen();
    fell.step([inputOf(FALL)!]);
    expect(fell.state.run.end?.route).toBe('death');
    for (const window of WINDOWS) {
      const made = inWindow(bind, SCREEN, MOMENT, window, fallen().state);
      expect(made).not.toBeNull();
      // The prompt's two buttons, once each and live; nothing else of the window is live under it (Pause is dimmed as composed).
      expect(made!.controls.filter((k) => k.enabled).map((k) => k.id).sort()).toEqual([FALL, RISE].sort());
    }
  });

  it('says the health a rise gives and the revives left, and the HUD says the run\'s own values, in every file', () => {
    const { state } = fallen();
    const vars = sublineVars(state);
    expect(vars).toEqual({ pct: Math.round(settingNumber('revive_health') * PERCENT), n: CHARGES });
    for (const { file } of files) {
      const before = JSON.stringify(file);
      const elements = boundBy(bind, SCREEN, file, state);
      expect(JSON.stringify(file)).toBe(before);
      expect(byKey(elements, KEY_SUBLINE).map(said)).toEqual([words(KEY_SUBLINE, vars)]);
      expect(byKey(elements, 'run.hud.health').map(said)).toEqual([words('run.hud.health', healthVars(state.rider))]);
      expect(byKey(elements, 'run.hud.level').map(said)).toEqual([words('run.hud.level', { run_level: state.xp.level })]);
      expect(byKey(elements, 'run.hud.gold').map(said)).toEqual([words('run.hud.gold', { gold: count(state.gold.collected) })]);
      expect(byKey(elements, 'run.hud.kills').map(said)).toEqual([words('run.hud.kills', { kills: count(state.stats.kills) })]);
      expect(wordFaults(elements)).toEqual([]);
      expect(boundBy(bind, SCREEN, file)).toEqual(ruled(file.elements));
    }
  });
});
