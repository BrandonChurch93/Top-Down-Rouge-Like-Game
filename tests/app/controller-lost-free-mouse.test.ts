// I5 and addendum 065, rules 2–5. Exercise the page's listeners, controller polling and whole
// steerAll → tellFace on a real ride. No rendering or browser here. As in card-told.test.ts, execute
// the page's own words: a mirror of pointMouse would still pass if the page stopped using it.
import '../ui/fit/limit-loop';
import { readFileSync } from 'node:fs';
import { transformSync } from 'rolldown/utils';
import { describe, expect, it } from 'vitest';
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
const pixel = (p: Point): Point => ({ x: p.x, y: p.y + 1 });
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

// I5, O4519. A release belongs to the client position, not the projection that
// happened to be in force when the button came up. Use the page's own projection.
function released(paused: boolean, awake = true) {
  const r = ride(awake, true);
  const { core, page, right } = r;
  expect(r.left).toEqual({ x: 320, y: 360 });
  expect(right).toEqual({ x: 960, y: 360 });
  if (paused) {
    r.escape();
    page.steerAll();
    core.step();
    expect(core.screen().id).toBe('pause');
  }
  const before = core.screen();
  r.loss();
  expect(page.controlAt(right)).toBeNull();
  r.down(right, buttons[0]!);
  r.up(right, buttons[0]!);
  expect(core.screen()).toEqual(before);
  return r;
}

describe('Controller lost: consumed dismissal across a fixed CSS density change', () => {
  function fitted(paused: boolean, awake: boolean | null, echoes: number, secondary: boolean, held = false) {
    const r = ride(awake, true);
    const { core, page, left, right, rect, canvas } = r;
    const project = (p: Point) => page.toCanvas({ clientX: p.x, clientY: p.y });
    expect([left, right]).toEqual([{ x: 320, y: 360 }, { x: 960, y: 360 }]);
    expect([project(left), project(right)]).toEqual([left, right]);
    if (paused) { r.escape(); page.steerAll(); core.step(); expect(core.screen().id).toBe('pause'); }
    const before = core.screen();
    r.loss();
    expect(page.controlAt(right)).toBeNull();
    const b = buttons[secondary ? 2 : 0]!;
    r.down(right, b);
    if (!held) r.up(right, b);
    expect(core.screen()).toEqual(before);
    const d = 1.125;
    core.setWindow({ ...core.window(), width: rect.width * d, height: rect.height * d, deviceScale: d });
    for (let i = 0; i < core.data.stepHz && core.windowPending(); i++) {
      page.steerAll();
      core.step();
    }
    expect(core.windowPending()).toBe(false);
    // The host supplies the renderer's fitted backing store. The page owns both projections.
    canvas.width = core.window().width;
    canvas.height = core.window().height;
    page.sizeCanvas(core.window());
    expect(canvas.style).toEqual({ width: '1280px', height: '720px' });
    expect([canvas.width, canvas.height, rect.width, rect.height]).toEqual([1440, 810, 1280, 720]);
    expect([project(left), project(right)]).toEqual([{ x: 360, y: 405 }, { x: 1080, y: 405 }]);
    for (let i = 0; i < echoes; i++) r.move(right);
    if (core.screen().id === 'pause') { r.escape(); page.steerAll(); core.step(); }
    expect(core.state()!.run.pause).toBeNull();
    return { ...r, project };
  }

  for (const paused of [false, true]) for (const echoes of [0, 2]) for (const secondary of [true, false]) {
    it(`retains the original client point: paused=${paused} echoes=${echoes} secondary=${secondary}`, () => {
      const r = fitted(paused, true, echoes, secondary);
      const { core, page, left, right, project } = r;
      const wanted = r.bearing(project(left)), stale = r.bearing(left), spent = r.bearing(project(right));
      expect(wanted).not.toEqual(stale);
      const tick = core.state()!.clock.tick;
      page.steerAll();
      expect(core.step()).toBe(true);
      const actual = core.faceLaid();
      expect(actual).not.toEqual(spent);
      expect(core.state()!.clock.tick).toBe(tick + 1);
      expect(core.state()!.rider.steer).toEqual({ x: 0, y: 0 });
      expect(actual).toEqual(wanted);
    });
  }
  it('a fresh CSS pixel after two echoes aims at the newly projected point', () => {
    const r = fitted(false, true, 2, true);
    const next = pixel(r.right);
    r.move(next);
    r.live(r.project(next));
  });
  it('a silent mouse stays silent through refit and two echoes until real travel', () => {
    const r = fitted(false, false, 2, true);
    r.live(null);
    r.move(pixel(r.right));
    r.live(null);
    r.move(r.left);
    r.live(r.project(r.left));
  });
  it('a dismissal that is the first mouse event supplies no aim after refit', () => {
    const r = fitted(false, null, 2, false);
    r.live(null);
    r.move(r.left);
    r.live(r.project(r.left));
  });
  it('a held dismissal across refit spends the drag, lift and echo but not the next move', () => {
    const r = fitted(false, true, 0, true, true);
    const b = buttons[2]!;
    r.live(r.project(r.left));
    r.move({ x: r.right.x, y: r.right.y / 2 }, b.mask);
    r.live(r.project(r.left));
    r.up(r.right, b);
    r.move(r.right);
    r.live(r.project(r.left));
    r.move(pixel(r.right));
    r.live(r.project(pixel(r.right)));
  });
});

describe('Controller lost: client travel and a changed canvas', () => {
  for (const echoes of [0, 1, 2]) {
    it(`keeps the pre-loss bearing through Pause and a refit with ${echoes} release echoes`, () => {
      const r = released(true);
      const { core, page, rect, canvas, right } = r;
      const tick = core.state()!.clock.tick;
      const client = { clientX: right.x, clientY: right.y };
      expect(page.toCanvas(client)).toEqual(right);
      core.setWindow({ ...core.window(), width: 1365 });
      for (let i = 0; i < core.data.stepHz && core.window().width !== 1365; i++) {
        page.steerAll();
        core.step();
        expect(core.state()!.clock.tick).toBe(tick);
      }
      expect(core.screen().id).toBe('pause');
      expect(core.window().width).toBe(1365);
      rect.width = canvas.width = core.window().width;
      expect(page.toCanvas(client)).toEqual({ x: 960.0000000000001, y: 360 });
      for (let i = 0; i < echoes; i++) r.move(right);
      r.escape();
      page.steerAll();
      core.step(); // Pause's resume clears old input. Inspect the next live telling.
      expect(core.state()!.run.pause).toBeNull();
      expect(core.faceLaid()).toBeNull();
      r.live(r.left);
    });
  }

  for (const dx of [1, 0.25]) {
    it(`accepts a fresh ${dx} CSS pixel move even when the projection is identical`, () => {
      const r = released(false);
      r.live(r.left);
      r.rect.left = dx;
      const next = { x: r.right.x + dx, y: r.right.y };
      expect(r.page.toCanvas({ clientX: next.x, clientY: next.y })).toEqual(r.right);
      r.move(next);
      r.live(r.right);
    });
  }

  it('a shifted origin and repeated echoes cannot wake a silent mouse after a live dismissal', () => {
    const r = released(false, false);
    r.live(null);
    r.rect.left = 160;
    r.move(r.right);
    r.move(r.right);
    r.live(null);
    r.move(pixel(r.right));
    r.live(null);
    r.move({ x: r.left.x + r.rect.left, y: r.left.y });
    r.live(r.left);
  });
});

describe('Controller lost: only the dismissing contact is consumed', () => {
  it('reconnecting and a held button do not dismiss; Escape without travel keeps the bearing', () => {
    const r = ride();
    r.down(r.left, buttons[0]!);
    r.loss();
    r.reconnect();
    r.move(r.left, 1);
    r.page.steerAll();
    r.up(r.left, buttons[0]!);
    r.waiting();
    r.escape();
    r.resumed();
    r.live(r.left);
  });
  it('travel under the warning cannot wake a silent mouse, even without another reading before Escape', () => {
    const r = ride(false);
    r.loss();
    r.move(r.left);
    r.escape();
    r.resumed();
    r.live(null);
    r.move(pixel(r.left));
    r.live(null);
    r.move(r.right);
    r.live(r.right);
  });
  for (const place of ['Resume', 'bare field']) for (const b of buttons) {
    it(`${b.name} down on ${place} clears once; drag, lift at a new point and its echo are spent`, () => {
      const r = ride();
      r.loss();
      const p = place === 'Resume' ? r.resumeButton() : r.right;
      expect(r.page.controlAt(p)?.id ?? null).toBe(place === 'Resume' ? 'run.ctrl.lost_resume' : null);
      r.move(p);
      r.down(p, b);
      r.resumed();
      r.live(r.left);
      r.move({ x: r.right.x, y: r.right.y / 2 }, b.mask);
      r.live(r.left);
      r.up(r.right, b);
      r.move(r.right);
      r.live(r.left);
      r.move(pixel(r.right));
      r.live(pixel(r.right));
    });
  }
  it('a silent mouse does not count any part of the dismissing press, including its last unreported move', () => {
    const r = ride(false);
    r.loss();
    r.down(r.right, buttons[0]!);
    r.up(r.left, buttons[0]!);
    r.move(r.left);
    r.resumed();
    r.live(null);
    r.move(pixel(r.left));
    r.live(null);
    r.move(r.right);
    r.live(r.right);
  });
  for (const read of [false, true]) for (const one of [false, true]) {
    it(`Escape after ${one ? 'one pixel' : 'crossing the rider'} aims there on the first step (${read ? 'with' : 'without'} an intervening reading)`, () => {
      const r = ride();
      r.loss();
      const to = one ? pixel(r.left) : r.right;
      expect(r.bearing(to)).not.toEqual(r.bearing(r.left));
      r.move(to);
      if (read) r.page.steerAll();
      r.escape();
      r.resumed();
      r.live(to);
      r.live(to);
    });
  }
});
