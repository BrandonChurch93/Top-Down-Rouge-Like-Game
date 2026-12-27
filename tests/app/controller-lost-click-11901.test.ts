// I5 and addendum 065, rules 2–5. Exercise the page's listeners, controller polling and whole
// steerAll → tellFace on a real ride. No rendering or browser here. As in card-told.test.ts, execute
// the page's own words: a mirror of pointMouse would still pass if the page stopped using it.
import '../ui/fit/limit-loop';
import { readFileSync } from 'node:fs';
import { transformSync } from 'rolldown/utils';
import { expect, it } from 'vitest';
import { BACK, type Core } from '../../src/app/core';
import { boxPressed, pasteKeys } from '../../src/app/code-hand';
import { handPressKey } from '../../src/app/hand-baton';
import { clerestoryRoute } from '../../src/app/hand-clerestory-route';
import { marginalia } from '../../src/app/hand-marginalia';
import { handPointer } from '../../src/app/hand-pointer';
import { cancelDeparture } from '../../src/app/hand-porch';
import { handSconce } from '../../src/app/hand-sconce';
import { tabletTouch as tabletDown, tabletRoute, tabletThumbs } from '../../src/app/hand-terrace';
import * as face from '../../src/app/inputs/face';
import * as gamepad from '../../src/app/inputs/gamepad';
import * as intents from '../../src/app/inputs/intents';
import * as keyboard from '../../src/app/inputs/keyboard';
import * as lists from '../../src/app/inputs/lists';
import * as mouse from '../../src/app/inputs/mouse';
import { plinthTurn, withBrowsersKey } from '../../src/app/inputs/plinth-turn';
import { reachTold } from '../../src/app/inputs/pointer-column';
import { PointerVoice } from '../../src/app/inputs/pointer-voice';
import { TapWatch } from '../../src/app/inputs/tap';
import { Thumbs } from '../../src/app/inputs/touch';
import { LiftChoice } from '../../src/app/lift-choice';
import { reasonPress } from '../../src/app/paused-reason';
import * as steering from '../../src/app/steer-rest';
import { stickRest } from '../../src/app/stick-look';
import { ThumbWire } from '../../src/app/thumb-wire';
import { STEER_GRID, wayForward } from '../../src/sim/index';
import { SKIP as REVEAL_SKIP } from '../../src/ui/binders/fusion';
import { RIDE } from '../../src/ui/binders/title';
import { onBar } from '../../src/ui/compose';
import { LIVE_SCREENS } from '../../src/ui/flow';
import { flagWords } from '../../src/ui/settings-rows';
import { composed, makeCore } from './helpers';

// Take uninterrupted blocks through the end of the named declaration, including the state
// closed over by the listeners. Compile once, then give each ride fresh instances of everything.
const file = 'src/app/game.ts';
const source = readFileSync(file, 'utf8');
function through(start: string, last: string, end = '\n'): string {
  const a = source.indexOf('\n' + start);
  const b = source.indexOf('\n' + last, a);
  const c = source.indexOf(end, b + last.length + 1);
  if (a < 0 || b < 0 || c < 0) throw new Error(`Missing page input: ${start} … ${last}`);
  return source.slice(a, c + end.length);
}
const blocks = [
  through('const LIVE =', 'const LIVE ='),
  through('const HAND =', 'const cardOf ='),
  through('  let composed:', '  let tabletTouch:'),
  through('  const HAND_SCREEN =', '  const thumbWire =', '\n  });'),
  through('  const controlsNow =', '  const pressedOn =', '\n  };'),
  through('  let drag:', '  let keysThere ='),
  // The move listener checks for a submitted hand even on a ride without a painter.
  through('  let fittedFor:', '  function sizeCanvas(', '\n  }'),
  // The page now delegates hit testing to handPointer. Keep the live ownership
  // and interruption paths too, even when the only control in play is Resume.
  through('  function ownsGalleryPad(', '  const { controlAt,'),
  through('  function scrollUnder(', '  function keptUnder(', '\n  }'),
  through('  function ground()', '  function previewMove(', '\n  }'),
  through('  const caught = <', '  const onPointerUp =', '\n  });'),
];
const compiled = transformSync(file, blocks.join('\n'));
if (compiled.errors.length) throw compiled.errors[0];
const imports = {
  ...face, ...gamepad, ...intents, ...keyboard, ...lists, ...mouse, ...steering,
  BACK, LIVE_SCREENS, REVEAL_SKIP, boxPressed, pasteKeys, plinthTurn, withBrowsersKey,
  handPressKey, clerestoryRoute, marginalia, handPointer, cancelDeparture, handSconce,
  tabletDown, tabletRoute, tabletThumbs,
  reachTold, PointerVoice, TapWatch, Thumbs, LiftChoice, reasonPress, stickRest, ThumbWire, flagWords, onBar,
};
type Point = { x: number; y: number };
type Listener = (event: object) => void;
interface Input {
  sizeCanvas(win: ReturnType<Core['window']>): void;
  toCanvas(event: { clientX: number; clientY: number }): Point;
  steerAll(): void;
  tellingUsed(): void;
  controlAt(point: Point): { id: string } | null;
  onPointerMove: Listener;
  onPointerDown: Listener;
  onPointerUp: Listener;
  onKeyDown: Listener;
  onKeyUp: Listener;
}
// Only the host changes: a canvas initially at 1:1, a supplied pad, immediate layout from the carried
// forms instead of paint, no audio and no error plate (throw straight through to the test).
const input = new Function(...Object.keys(imports), 'core', 'canvas', 'navigator', 'lay', `
  "use strict";
  const driven = false, dead = false, stage = null, followsPage = true;
  let laidAs = '';
  const stale = false, taken = null, refresh = () => {
    composed = lay(core);
    laidAs = core.screen().id + '/' + (core.screen().moment ?? core.screen().id);
    handInput.installed(composed, false);
  };
  const soundDoor = { tap() {} }, guarded = run => run();
  ${compiled.code}
  return { steerAll, tellingUsed, controlAt, onPointerMove, onPointerDown, onPointerUp, onKeyDown, onKeyUp, toCanvas, sizeCanvas };
`) as (...args: unknown[]) => Input;

const buttons = [
  { name: 'left', button: 0, mask: 1 }, { name: 'middle', button: 1, mask: 4 }, { name: 'right', button: 2, mask: 2 },
];

function ride(awake: boolean | null = true, desktop = false) {
  const core = makeCore();
  if (desktop) core.setWindow({ ...core.window(), width: 1280, height: 720, deviceScale: 1 });
  core.act(RIDE);
  for (let i = 0; i < 30; i++) core.step();
  const { widthPx: width, heightPx: height } = core.layout();
  const rect = { left: 0, top: 0, width, height };
  const canvas = { width, height, style: {}, getBoundingClientRect: () => ({ ...rect }) };
  const left = { x: width / 4, y: height / 2 }, right = { x: 3 * width / 4, y: height / 2 };
  const pad = { connected: true, id: 'pad', axes: [0, 0, 0, 0], buttons: [] };
  let attached = true;
  const page = input(...Object.values(imports), core, canvas, { getGamepads: () => attached ? [pad] : [] }, composed);
  core.onStep = page.tellingUsed;
  function point(type: string, p: Point, button: number, held: number) {
    return { type, pointerId: 1, pointerType: 'mouse', clientX: p.x, clientY: p.y, button, buttons: held, preventDefault() {} };
  }
  const move = (p: Point, held = 0) => page.onPointerMove(point('pointermove', p, -1, held));
  const down = (p: Point, b: typeof buttons[number]) => page.onPointerDown(point('pointerdown', p, b.button, b.mask));
  const up = (p: Point, b: typeof buttons[number]) => page.onPointerUp(point('pointerup', p, b.button, 0));
  function escape() {
    const key = { code: 'Escape', preventDefault() {} };
    page.onKeyDown(key);
    page.onKeyUp(key);
  }
  function bearing(p: Point) {
    const { view, rider } = core.state()!;
    const target = mouse.groundOf(p, canvas, view);
    const dx = target.x - rider.pos.x, dy = target.y - rider.pos.y;
    const grid = STEER_GRID / Math.hypot(dx, dy);
    return { side: Math.sign(dx), x: Math.round(dx * grid) + 0, y: Math.round(dy * grid) + 0 };
  }
  function live(p: Point | null) {
    const expected = p && bearing(p);
    const tick = core.state()!.clock.tick;
    page.steerAll();
    expect(core.step()).toBe(true);
    const state = core.state()!;
    expect(state.clock.tick).toBe(tick + 1);
    expect(state.rider.steer).toEqual({ x: 0, y: 0 });
    expect(core.faceLaid(), 'bearing taken by this step').toEqual(expected);
    if (expected) expect(Math.sign(wayForward(state).x)).toBe(expected.side);
    else expect(state.rider.faceTold).toBeUndefined();
  }
  // Use the right stick, then let it rest. No lean of the riding stick, no movement or coasting.
  if (awake !== null) move(right); // null: no mouse event before the dismissal.
  pad.axes[gamepad.PAD_AXES.rightY] = 1;
  live(null);
  pad.axes[gamepad.PAD_AXES.rightY] = 0;
  live(null);
  if (awake) move(left);
  live(awake ? left : null);
  const previous = core.screen();
  const frozen = core.state()!.clock.tick;
  function waiting() {
    expect(core.screen().id).toBe('controller_lost');
    expect(core.step()).toBe(false);
    expect(core.state()!.clock.tick).toBe(frozen);
  }
  function loss() {
    attached = false;
    page.steerAll();
    waiting();
  }
  function resumed() {
    expect(core.screen()).toEqual(previous);
    expect(core.state()!.clock.tick).toBe(frozen);
  }
  function resumeButton() {
    const { hit } = composed(core).controls.find(c => c.enabled && c.id === 'run.ctrl.lost_resume')!;
    return { x: hit.x + hit.width / 2, y: hit.y + hit.height / 2 };
  }
  return { core, canvas, rect, left, right, page, live, move, down, up, escape, loss, waiting, resumed, resumeButton, bearing, reconnect: () => { attached = true; } };
}

// 11901. Same listeners and ride as controller-lost-early-11843. Escape goes
// through takeIntent, but a dismissing click need not. The drag/echo tests
// read the field before a silent mouse makes its first free move.
for (const place of ['bare field', 'Resume'] as const) {
  for (const order of ['read first', 'travel first'] as const) {
    it('silent mouse after left click on ' + place + ': ' + order, () => {
      const r = ride(false, true);
      const { core, canvas, left } = r, state = core.state()!;
      const tick = state.clock.tick, start = core.replay()!.inputs.length;
      expect([canvas.width, canvas.height]).toEqual([1280, 720]);
      expect(core.faceLaid()).toBeNull();
      r.loss();
      const at = place === 'Resume' ? r.resumeButton() : r.right;
      if (place === 'Resume') expect(r.page.controlAt(at)?.id).toBe('run.ctrl.lost_resume');
      r.down(at, buttons[0]!);
      r.resumed();
      r.up(at, buttons[0]!);
      expect(core.ui().controllerLost).toBe(false);
      expect(LIVE_SCREENS).toContain(core.screen().id);
      expect([state.run.pause, state.run.overlay, state.run.frozen, state.clock.tick]).toEqual([null, null, false, tick]);
      expect(core.faceLaid()).toBeNull();
      expect(state.rider.steer).toEqual({ x: 0, y: 0 });
      if (order === 'read first') r.live(null);

      const deadL = mouse.mouseRamp(core.data).deadzoneL;
      const deadPx = deadL * canvas.width / state.view.w;
      const travel = Math.hypot(at.x - left.x, at.y - left.y);
      expect(deadPx).toBeGreaterThan(0);
      expect(travel).toBeGreaterThan(deadPx);
      const ground = mouse.groundOf(left, canvas, state.view);
      expect(Math.hypot(ground.x - state.rider.pos.x, ground.y - state.rider.pos.y)).toBeGreaterThan(deadL);
      const before = state.clock.tick, expected = r.bearing(left);
      expect(before).toBe(tick + (order === 'read first' ? 1 : 0));
      r.move(left);
      try {
        r.live(left);
      } finally {
        console.log('Y11901', JSON.stringify({ place, order, at, left, tick, before, after: state.clock.tick,
          screen: core.screen().id, deadL, deadPx, travel, expected, actual: core.faceLaid(),
          steer: state.rider.steer, inputs: core.replay()!.inputs.slice(start) }));
      }
    });
  }
}
