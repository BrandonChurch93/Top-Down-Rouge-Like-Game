// UNDER THE CONTROLLER LOST PROMPT THE RIDE STANDS STILL (the lead's row of Dec 6, 2026, 3:15 AM MT, after the
// scene builder's probe: with the prompt up, 60 more steps took the world's tick from 60 to 120: "A player whose
// pad drops is hit behind the prompt").
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.193, I5: "A controller disconnect during a live ride or an
// in-run overlay freezes play and shows Controller lost. Reconnect alone does not resume. A fresh keyboard,
// mouse, touch or connected controller action, including an explicit Resume tap, clears the interruption and
// restores the exact previous screen. Consume that action, flush steering and require neutral then a fresh
// movement when live; no accidental card choice, chest Collect, or movement. If already Paused or resolving a
// reward, go back to that overlay, not live combat."; l.195, I6: "When visibility goes to background, save and
// pause live play every time"; l.189, the Back table: "The first fresh available Back input only clears this
// interruption; it is not forwarded".
// WHAT IS HELD: under the prompt, live and over a hand, a chest, Pause and a prompt of Pause, no step asked of
// the app moves the rules (the state's hash stands, and with it every clock of the run), by `step` and by the
// frames of the clock alike; a controller that comes back resumes nothing; the press that clears the prompt is
// taken by the prompt alone and the very screen that stood before stands again; the ride then goes on; the
// steering held at the loss is not the steering after it; and a page that goes out of sight under the prompt
// still pauses the ride and gives its checkpoint (I6).
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { makeCore, toHand } from './helpers';

/** Steps asked of the app under the prompt: the size of this test (the probe's own), not a number of the game. */
const UNDER = 60;
/** A frame of the clock asked under the prompt, in seconds: long enough for many steps (a size of this test). */
const FRAME_S = 0.25;
const RESUME = 'run.ctrl.lost_resume';
const LIVE = 'ctrl_lost_live';
const OVER = 'ctrl_lost_over_overlay';

const riding = (): Core => {
  const core = makeCore();
  core.act('menu.title.ride');
  for (let i = 0; i < UNDER; i++) core.step();
  return core;
};
const paused = (): Core => {
  const core = riding();
  core.act('pause');
  core.step();
  return core;
};
/** The stubs drop no chest: its overlay is laid on the state as the chests module lays it (tests/app/flow.test.ts, `withChest`). */
const atChest = (): Core => {
  const core = riding();
  const state = core.state()!;
  state.run.overlay = {
    kind: 'chest', chestId: 0, stage: 'summary', count: 1, choices: [],
    places: [{ kind: 'gold', item: null, rank: 0, gold: state.gold.collected }], redraws: 0, inputFrom: state.run.gateTick,
  };
  return core;
};
const atHand = (): Core => { const core = makeCore(); toHand(core); return core; };
const atLeave = (): Core => { const core = paused(); core.act('run.pause.leave'); core.step(); return core; };

const CASES: { name: string; make: () => Core; before: string; moment: string }[] = [
  { name: 'a live ride', make: riding, before: '', moment: LIVE },
  { name: 'a Level Up hand', make: atHand, before: 'level_up', moment: OVER },
  { name: 'a chest', make: atChest, before: 'chest', moment: OVER },
  { name: 'Pause', make: paused, before: 'pause', moment: OVER },
  { name: 'the leave prompt of Pause', make: atLeave, before: 'leave_prompt', moment: OVER },
];

describe('under the Controller lost prompt (exact-rules l.193, I5)', () => {
  for (const { name, make, before, moment } of CASES) {
    it(`over ${name}: no step moves the rules, by step or by the clock's frames; the press that clears it brings the same screen back and the ride goes on`, () => {
      const core = make();
      const stood = core.screen();
      if (before !== '') expect(stood.id).toBe(before);
      core.setControllerLost(true);
      expect(core.screen()).toEqual({ id: 'controller_lost', moment });
      const hash = core.stateHash();
      const tick = core.state()!.clock.tick;
      const gate = core.state()!.run.gateTick;
      let stepped = 0;
      for (let i = 0; i < UNDER; i++) if (core.step()) stepped += 1;
      for (let i = 0; i < UNDER; i++) core.frame(FRAME_S);
      expect({ stepped, tick: core.state()!.clock.tick, gate: core.state()!.run.gateTick, same: core.stateHash() === hash }).toEqual({ stepped: 0, tick, gate, same: true });
      // "Reconnect alone does not resume": the page tells the controller back by no word of its own; the prompt stands.
      expect(core.screen().id).toBe('controller_lost');
      // Nothing but the prompt's own press is taken while it stands: no card, no Collect, no Pause.
      for (const control of ['pause', 'run.pause.resume', 'run.chest.collect', 'run.pause.leave_end_btn']) expect(core.act(control), control).toBe('none');
      expect(core.stateHash()).toBe(hash);
      expect(core.act(RESUME)).toBe('screen');
      // The press is consumed: the very screen that stood, and the rules not yet moved by it.
      expect(core.screen()).toEqual(stood);
      expect(core.stateHash()).toBe(hash);
      expect(core.step()).toBe(true);
      expect(core.state()!.run.gateTick).toBe(gate + 1);
    });
  }

  it('the steering held when the controller went is not the steering after the prompt (I5: "flush steering")', () => {
    const core = riding();
    core.steer(1, 0);
    core.step();
    core.setControllerLost(true);
    core.act(RESUME);
    core.step();
    const steers = core.replay()!.inputs.filter((input) => input.type === 'steer');
    expect(steers.length).toBeGreaterThan(0);
    const last = steers[steers.length - 1]!;
    expect({ x: 'x' in last ? last.x : null, y: 'y' in last ? last.y : null }).toEqual({ x: 0, y: 0 });
  });

  it('a page that goes out of sight under the prompt still pauses the ride (l.195, I6); the prompt clears to Pause, not to live play', () => {
    const core = riding();
    core.setControllerLost(true);
    expect(core.state()!.run.pause).toBeNull();
    core.away();
    expect(core.state()!.run.pause).not.toBeNull();
    expect(core.screen()).toEqual({ id: 'controller_lost', moment: OVER });
    core.act(RESUME);
    expect(core.screen().id).toBe('pause');
  });
});
