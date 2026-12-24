// Independent LR515(h) probe. Run as tests/app/escape-at-window-settle.test.ts.
// Real core and keyboard intent, no forced state or direct simulator inputs.
// A step here is a gate step, not an animation frame or a wall-clock delay.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { Focus, listens, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { windowRestS, windowSideChangeShare } from '../../src/app/open';
import { changeAsksPause, layoutWindow } from '../../src/ui/window-rule';
import { composed, makeCore, stepTo, windowOf } from './helpers';

function pausedTurn(large: boolean) {
  const core = makeCore('wide');
  core.setAttached({ keyboard: true, controller: false });
  expect(core.act('menu.title.ride')).toBe('screen');
  // On a new profile, wait through the initial teaching screen.
  stepTo(core, 'hud');
  expect(core.screen().id).toBe('hud');
  expect(core.act('pause')).toBe('input');
  core.step();
  expect(core.screen().id).toBe('pause');
  const focus = new Focus();
  const old = core.layout();
  const wide = windowOf('wide');
  const next = large ? windowOf('phoneUpright') : { ...wide, width: wide.width - 1 };
  const layout = layoutWindow(next);
  expect(changeAsksPause(old, layout, windowSideChangeShare())).toBe(large);
  const turns = core.turnsLaid();
  const tick = core.state()!.clock.tick;
  const rest = Math.round(windowRestS() * core.data.stepHz);
  expect(rest).toBeGreaterThan(1);
  const gate = core.state()!.run.gateTick;
  const inputs = () => core.replay()!.inputs.filter(i => i.tick >= gate)
    .map(i => [i.tick - gate, i.type]);
  function escape() {
    expect(core.screen().id).toBe('pause');
    expect(core.pressed()).toBe(true);
    core.setRideDevice('keys');
    const controls = composed(core).controls;
    focus.on(core.screen(), controls);
    const intent = keyIntent('Escape', listens(core) ? 'listen' : 'page', false, core.bindings());
    expect(intent).toEqual({ kind: 'back' });
    expect(takeIntent(core, focus, controls, intent!)).toBe('input');
  }
  function check(screen: 'hud' | 'pause', advanced: boolean) {
    const state = core.state()!;
    expect({ screen: core.screen().id, frozen: state.run.frozen, tick: state.clock.tick,
      pause: state.run.pause?.stage ?? null }, JSON.stringify(inputs())).toEqual({
      screen, frozen: false, tick: tick + Number(advanced), pause: screen === 'pause' ? 'menu' : null,
    });
  }
  core.setWindow(next);
  // N decrements. The new layout is not applied until step N+1.
  function wait(early = false) {
    for (let n = 0; n < rest; n++) {
      if (early && n === rest - 1) escape();
      core.step();
      expect(core.state()!.run.frozen).toBe(true);
      expect(core.state()!.clock.tick).toBe(tick);
      expect(core.turnsLaid()).toBe(turns);
      expect(core.layout()).toEqual(old);
    }
    expect(core.state()!.run.gateTick).toBe(gate + rest);
    expect(inputs()).toContainEqual([0, 'freeze']);
  }
  function settle() {
    core.step();
    expect(core.layout()).toEqual(layout);
    expect(core.turnsLaid()).toBe(turns + Number(large));
    expect(inputs()).toContainEqual([rest, 'view']);
    expect(inputs()).toContainEqual([rest, 'thaw']);
  }
  function resumeFresh() {
    check('pause', false);
    core.step();
    check('pause', false);
    escape();
    core.step();
    check('hud', true);
  }
  return { wait, escape, settle, resumeFresh, check };
}

describe('LR515(h): an open Pause as the window settles', () => {
  it('requires a new press after a large turn with no key held', () => {
    const page = pausedTurn(true);
    page.wait();
    page.settle();
    page.resumeFresh();
  });
  it('stays paused when Escape came one gate before a large turn settled', () => {
    const page = pausedTurn(true);
    page.wait(true);
    page.settle();
    page.resumeFresh();
  });
  it('accepts Escape on settlement of a one-pixel change', () => {
    const page = pausedTurn(false);
    page.wait();
    page.escape();
    page.settle();
    page.check('hud', true);
  });
  it('does not resume from an Escape queued on the very gate a large turn settles', () => {
    const page = pausedTurn(true);
    page.wait();
    page.escape();
    page.settle();
    page.resumeFresh();
  });
});

it('plays back the original same-gate Resume before the view and thaw', () => {
  // Measured on c6893eef, the live wide-to-upright Escape above. These are recorded
  // events, not a new press on the old menu: playback must still ride on at gate 313.
  const first = makeCore('wide');
  first.setAttached({ keyboard: true, controller: false });
  expect(first.act('menu.title.ride')).toBe('screen');
  stepTo(first, 'hud');
  const file = first.replay()!;
  const inputs: typeof file.inputs = [
    { type: 'pause', tick: 300 },
    { type: 'freeze', tick: 301 },
    { type: 'resume', tick: 313 },
    { type: 'view', w: 12225, h: 26503, hudTop: 5957, hudOver: [
      { part: 'weapons', x: 498, y: 3515, w: 4790, h: 902 },
      { part: 'relics', x: 498, y: 4479, w: 4790, h: 747 },
    ], tick: 313 },
    { type: 'thaw', tick: 313 },
  ];
  const core = makeCore('wide');
  core.setPlayback(true);
  core.startRun(file.start, file.seed, file.capRow);
  core.queueInputs(inputs);
  for (let gate = 0; gate < 313; gate++) expect(core.step()).toBe(true);
  expect(core.state()!.run).toMatchObject({ gateTick: 313, frozen: true, pause: { stage: 'menu' } });
  expect(core.state()!.clock.tick).toBe(300);
  expect(core.step()).toBe(true);
  expect(core.state()!.run).toMatchObject({ gateTick: 314, frozen: false, pause: null });
  expect(core.state()!.clock.tick).toBe(301);
  expect(core.screen().id).toBe('hud');
  expect(core.replay()!.inputs).toEqual(inputs);
});
