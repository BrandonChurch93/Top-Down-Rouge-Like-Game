// The run's own screens on the road (game-plan/SCREENS-run.md: the FALLEN prompt, the banner of a found weapon):
// the screen that stands is the binder's own answer (src/ui/flow.ts calls each `momentOf`), its layout is a
// carried file of this window's family, and a press of its control is the rules' input. The three whose fact
// the app does not hold yet (the fusion's reveal, the safety after a revive, the notice of a land's rule) are
// asked and answer null: they never stand in for the HUD.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { settingNumber } from '../../src/data/index';
import { firstRideStart, stepHz } from '../../src/sim/index';
import { FADES, MOMENT as BANNER, STAYS } from '../../src/ui/binders/found_banner';
import { FALL, MOMENT as PROMPT, RISE } from '../../src/ui/binders/revive_prompt';
import { LIVE_SCREENS } from '../../src/ui/flow';
import { layoutMoments } from '../../src/ui/layouts';
import showcase from '../../config/showcase.json';
import { fallingModules } from '../ui/binders/run_screens_helpers';
import { SEED, WINDOW_NAMES, composed, makeCore, pastDeathMoment } from './helpers';
/** The screens a ride stands on with nothing over it: the HUD, and the ride's lesson on a page that has not shown it out (src/ui/flow.ts, lessonStands). */
const RIDING = ['hud', 'teach_captions'];


const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const REVIVE = { extraReroll: false, chestRedraw: false, revive: true };

describe('the FALLEN prompt', () => {
  for (const window of WINDOWS) {
    it(`${window}: it stands while the rules' prompt does; RISE and FALL are the rules' input; Back does nothing`, () => {
      for (const answer of [RISE, FALL]) {
        const core = makeCore(window, SEED, fallingModules);
        core.startRun({ ...firstRideStart(), purchases: REVIVE }, SEED, core.capRow());
        expect(LIVE_SCREENS).toContain(core.screen().id);
        while (core.state()!.run.overlay === null && core.state()!.run.end === null) core.step();
        expect(core.state()!.run.overlay?.kind).toBe('revive');
        expect(core.screen()).toEqual({ id: 'revive_prompt', moment: PROMPT });
        expect(layoutMoments(core.layout().family)).toContain(`revive_prompt/${PROMPT}`);
        // No press before the rules take one (card_input_delay_s); then each control of the composed prompt is live.
        expect(core.act(answer)).toBe('none');
        while (core.state()!.run.gateTick < core.state()!.run.overlay!.inputFrom) core.step();
        const controls = composed(core).controls;
        for (const id of [RISE, FALL]) expect(controls.find((c) => c.id === id)?.enabled, `${id} is live`).toBe(true);
        const focus = new Focus();
        expect(takeIntent(core, focus, controls, { kind: 'back' })).toBe('none');
        expect(core.screen().id).toBe('revive_prompt');
        expect(core.act(answer)).toBe('input');
        core.step();
        if (answer === RISE) {
          expect(core.state()!.run.overlay).toBeNull();
          expect(core.state()!.run.end).toBeNull();
          expect(LIVE_SCREENS).toContain(core.screen().id);
        } else {
          expect(core.state()!.run.end).not.toBeNull();
          // The death moment stands first (kit/addenda/012 rule 4), the HUD as it stood; Defeat opens when it ends.
          expect(LIVE_SCREENS).toContain(core.screen().id);
          expect(pastDeathMoment(core)).toBeGreaterThan(0);
          expect(core.screen().id).toBe('defeat');
        }
      }
    });
  }
});

describe('the banner of the weapon found', () => {
  for (const window of WINDOWS) {
    it(`${window}: a level with a loan opens on it, it stays its setting's time over live play, and Pause is taken on it`, () => {
      const core = makeCore(window);
      const start = firstRideStart();
      core.startRun({ ...start, loan: start.loadout.starter }, SEED, core.capRow());
      expect(core.screen()).toEqual({ id: 'found_banner', moment: BANNER });
      expect(layoutMoments(core.layout().family)).toContain(`found_banner/${BANNER}`);
      expect(LIVE_SCREENS).toContain('found_banner');
      const controls = composed(core).controls;
      expect(controls.find((c) => c.id === 'pause')?.enabled).toBe(true);
      // Pause from it and back: the banner's time is the world's, which does not run under Pause.
      expect(takeIntent(core, new Focus(), controls, { kind: 'pause' })).toBe('input');
      core.step();
      expect(core.screen().id).toBe('pause');
      expect(core.act('run.pause.resume')).toBe('input');
      // The banner stays and then fades (game-plan/SCREENS-run.md l.927): the screen holds it through both.
      const stays = Math.round(settingNumber(STAYS) * stepHz()) + Math.round(settingNumber(FADES) * stepHz());
      let steps = 0;
      while (!RIDING.includes(core.screen().id) && steps < stays + stays) { core.step(); steps += 1; if (!RIDING.includes(core.screen().id) && core.screen().id !== 'pause') expect(core.screen().id).toBe('found_banner'); }
      // The banner gone, the ride stands with nothing over it but the ride's lesson, where its time has not run (src/ui/flow.ts).
      expect(RIDING).toContain(core.screen().id);
      expect(core.state()!.clock.tick).toBe(stays);
    });
    it(`${window}: a level with no loan opens on the HUD`, () => {
      const core = makeCore(window);
      core.startRun(firstRideStart(), SEED, core.capRow());
      expect(RIDING).toContain(core.screen().id);
    });
  }
});
