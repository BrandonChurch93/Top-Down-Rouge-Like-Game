// I5, 065:46–48. The first unheld sample after cancellation may be far
// from the warning press. Only travel from that sample can wake Face.
// Same clock and host boundaries as 12002, without a renderer or hardware.
import { groundOf, mouseRamp } from '../../src/app/inputs/mouse';
import { FACE_MODE, MOUSE_FACE } from '../../src/app/inputs/face';
import { PAD_AXES } from '../../src/app/inputs/gamepad';
import { STEER_GRID, wayForward } from '../../src/sim/index';
import '../ui/fit/limit-loop';
import type { Container } from 'pixi.js';
import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { LIVE_SCREENS } from '../../src/ui/flow';
import type { Composed } from '../../src/ui/compose';
import { handLimit, SEED } from './helpers';

const sink = vi.hoisted(() => ({
  observe: null as (() => void) | null,
  shown: null as Composed | null, submits: 0, resizes: 0, borrowed: false,
}));
vi.mock('../../src/core/renderer', async () => {
  const { Container, Sprite } = await import('pixi.js');
  return { createStage: async (canvas: HTMLCanvasElement) => {
    const pictures = new Set<unknown>();
    const screen = { width: canvas.width, height: canvas.height };
    return {
      renderer: {
        screen, resolution: 1,
        resize(width: number, height: number) {
          sink.resizes++;
          canvas.width = screen.width = width;
          canvas.height = screen.height = height;
        },
        render(input: Container | { container: Container; target?: unknown }) {
          if (!(input instanceof Container) && input.target) { pictures.add(input.target); return; }
          const root = input instanceof Container ? input : input.container;
          sink.borrowed = root.children.some(n => n instanceof Sprite && n.visible && pictures.has(n.texture));
          sink.submits++;
          sink.observe?.();
        },
        destroy() {},
      },
      context: { lost: () => false, losses: () => 0, onChange() {} },
      gl: { isContextLost: () => false },
    };
  }, finish() {} };
});
vi.mock('../../src/app/world', async load => {
  const real = await load<typeof import('../../src/app/world')>();
  return { ...real, WorldBoot: class extends real.WorldBoot {
    constructor() {
      super(() => ({ ready: Promise.resolve(true), enter: async () => true, leave() {}, faults: () => [] }));
    }
  } };
});
vi.mock('../../src/app/scene', async () => {
  const { Container } = await import('pixi.js');
  return { createLevelScene: () => ({ root: new Container({ label: 'field' }), setReduceMotion() {}, reset() {}, tick() {},
    resize() {}, draw() {}, destroy() {} }) };
});
vi.mock('../../src/ui/paint', async () => {
  const { Container } = await import('pixi.js');
  const { COMMITTED } = await import('../../src/ui/kit-register');
  return {
    committedKit: () => ({ register: COMMITTED, ready: Promise.resolve(), stamp: () => 0, face: () => 'Vollkorn',
      texture: () => undefined, faults: () => [] }),
    ScreenPainter: class {
      root = new Container({ label: 'page' });
      guest() {}
      ahead() {}
      move() {}
      show(page: Composed | null) { sink.shown = page; }
      destroy() {}
    },
  };
});

afterEach(() => {
  sink.observe = null;
  sink.shown = null;
  vi.unstubAllGlobals();
});

const cases = [
  'entry only', 'first sample', 'read then first', 'echo', 'below', 'exact',
  'above', 'above split', 'accumulate', 'other mouse', 'second leave',
  'second cancel', 'held', 'touch', 'pen', 'blur', 'earned',
] as const;

it.each(cases)('new free origin after Lost cancel: %s', async route => {
  const pad = { connected: true, id: 'pad', axes: [0,0,0,0], buttons: [] };
  let attached = true;
  let probes = 0;
  const media = (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: fine)' || q === '(resolution: ' + win.devicePixelRatio + 'dppx)' });
  vi.stubGlobal('navigator', { userAgent: '', maxTouchPoints: 0, getGamepads: () => attached ? [pad] : [] });
  vi.stubGlobal('__composed', undefined);
  const { createAppGame } = await import('../../src/app/game');
  const win: EventTarget & { devicePixelRatio: number } = Object.assign(new EventTarget(), {
    innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1, matchMedia: media,
  });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() { probes++; } }, createElement: () => ({ style: {}, remove() {} }) });
  const padding = { paddingLeft: '0', paddingTop: '0' };
  class Canvas extends EventTarget {
    width = 1280; height = 720; style = { width: '', height: '' };
    isConnected = true; hidden = false;
    checkVisibility() { return true; }
    get clientWidth() { return parseFloat(this.style.width) || this.width; }
    get clientHeight() { return parseFloat(this.style.height) || this.height; }
    getBoundingClientRect() { return { left: 0, top: 0, width: this.clientWidth, height: this.clientHeight }; }
  }
  const canvas = new Canvas();
  let next!: FrameRequestCallback, time = 0;
  vi.stubGlobal('window', win);
  vi.stubGlobal('document', doc);
  vi.stubGlobal('getComputedStyle', () => padding);
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => { next = f; return 1; });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement,
    drive: 'clock' }, saves);
  const c = game.core;
  const backing = (scale: number) => {
    expect([canvas.width, canvas.height, canvas.clientWidth, canvas.clientHeight])
      .toEqual([1280 * scale, 720 * scale, 1280, 720]);
  };
  function frame() {
    const n = sink.submits;
    next(time += 16.667);
    if (c.halted() || n === sink.submits) throw Error('Lost the live submit');
  }

  let mouseID = 1, order = 0;
  function point(kind: 'move'|'down'|'up'|'cancel'|'leave'|'enter', x: number, y: number,
    movementX = 0, pointerType: 'mouse'|'pen'|'touch' = 'mouse', held = 0) {
    const boundary = kind === 'leave' || kind === 'enter';
    const e = Object.assign(new Event('pointer' + kind, { cancelable: !boundary && kind !== 'cancel' }), {
      pointerId: mouseID, pointerType, isPrimary: true, clientX: x, clientY: y,
      movementX, movementY: 0, button: kind === 'down' || kind === 'up' ? 0 : -1,
      buttons: kind === 'down' ? 1 : held,
    });
    Object.defineProperty(e, 'timeStamp', { value: time + (++order) / 100 });
    (boundary ? doc.documentElement : kind === 'down' ? canvas : win).dispatchEvent(e);
    expect(c.halted()).toBe(false);
  }
  try {
    await game.ready;
    await saves.retry();
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    const ride = sink.shown?.controls.find(t => t.id==='menu.title.ride' && t.enabled && !t.unseen)?.hit;
    if (!ride) throw Error('No Ride');
    for (const kind of ['down','up'] as const) point(kind,ride.x+ride.width/2,ride.y+ride.height/2);
    for (let n=0;n<handLimit() && (c.state()?.clock.tick??0)<30;n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
    }
    const state = c.state()!;
    const {rider,clock,run} = state;
    expect(clock.tick).toBe(30);
    await game.draw();
    frame();
    backing(1);
    expect(c.window().touch).toBe(false);
    expect(c.layout()).toMatchObject({ family: 'computer', widthPx: 1280, heightPx: 720 });
    expect(c.store.setting(FACE_MODE)).toBe(MOUSE_FACE);
    expect(c.steerWaits()).toBe(false);
    const B = [960,360] as const;
    function project(x:number,y:number) {
      const point = {x:x*canvas.width/canvas.clientWidth,y:y*canvas.height/canvas.clientHeight};
      const target = groundOf(point,canvas,state.view);
      const dx = target.x-rider.pos.x, dy = target.y-rider.pos.y;
      const k = STEER_GRID/Math.hypot(dx,dy);
      return {side:Math.sign(dx),x:Math.round(dx*k)+0,y:Math.round(dy*k)+0};
    }
    point('move',...B);
    pad.axes[PAD_AXES.rightY]=1;
    frame();
    pad.axes[PAD_AXES.rightY]=0;
    frame();
    const earned = route === 'earned';
    const old = [320, 360] as const;
    if (earned) point('move', ...old, old[0] - B[0]);
    frame();
    expect(c.faceLaid()).toEqual(earned ? project(...old) : null);
    const frozen = [clock.tick, run.gateTick];
    const cursor = c.replay()!.inputs.length;
    attached = false;
    frame();
    expect(c.screen().id).toBe('controller_lost');
    await game.draw();
    frame();
    const resume = sink.shown?.controls.find(t => t.id === 'run.ctrl.lost_resume' && t.enabled && !t.unseen)?.hit;
    if (!resume) throw Error('No submitted Resume');
    expect(sink.shown!.controls.some(t => t.enabled && !t.unseen &&
      B[0] >= t.hit.x && B[0] < t.hit.x + t.hit.width && B[1] >= t.hit.y && B[1] < t.hit.y + t.hit.height)).toBe(false);
    expect(frozen).toEqual([34,34]);
    expect([clock.tick, run.gateTick]).toEqual(frozen);
    point('down', ...B);
    expect(LIVE_SCREENS).toContain(c.screen().id);
    point('cancel', ...B);
    expect(c.steerWaits()).toBe(true);
    expect([clock.tick, run.gateTick]).toEqual(frozen);
    expect(c.replay()!.inputs.slice(cursor)).toEqual([]);
    const dead = mouseRamp(c.data).deadzoneL * canvas.clientWidth / state.view.w;
    const A = 64, y = B[1];
    expect(B[0] - A).toBeGreaterThan(dead);
    expect(A + dead - A).toBe(dead);
    function live(label: string, x?: number) {
      const expected = x === undefined ? null : project(x, y);
      const tick = clock.tick, gate = run.gateTick, last = c.faceLaid();
      const start = c.replay()!.inputs.length;
      frame();
      const inputs = c.replay()!.inputs.slice(start);
      console.log('Y12017', JSON.stringify({ route, label, tick, gate, dead, last,
        expected, actual: c.faceLaid(), inputs, wait: c.steerWaits(), steer: rider.steer }));
      expect([clock.tick, run.gateTick]).toEqual([tick + 1, gate + 1]);
      expect(LIVE_SCREENS).toContain(c.screen().id);
      expect([run.overlay, run.pause, run.frozen, sink.borrowed]).toEqual([null, null, false, false]);
      expect(c.steerWaits()).toBe(false);
      expect(rider.steer).toEqual({x:0,y:0});
      expect(c.faceLaid()).toEqual(expected);
      if (expected) {
        expect(Math.sign(wayForward(state).x)).toBe(expected.side);
        expect(inputs.filter(i => i.type === 'steer')).toEqual([]);
        if (x !== old[0] || !earned) expect(inputs).toEqual([{type:'face', ...expected, tick:gate}]);
      } else {
        expect(rider.faceTold).toBeUndefined();
        expect(inputs).toEqual([]);
      }
    }
    point('leave', ...B);
    if (route === 'read then first' || earned) live('cancel outside', earned ? old[0] : undefined);
    point('enter', A, y);
    if (route === 'entry only') return live('entered far away');
    point('move', A, y);
    if (earned) {
      live('old place, not first return', old[0]);
      point('move', A + 1, y, 1);
      return live('already awake: one real pixel', A + 1);
    }
    if (route === 'above split' || route === 'accumulate') live('first free origin');
    if (route === 'accumulate') {
      point('move', A + 20, y, 20);
      live('partial');
      point('move', A + 20, y);
      point('move', A + 36, y, 16);
      return live('net travel', A + 36);
    }
    if (route === 'above' || route === 'above split') {
      point('move', A + 36, y, 36);
      return live('just over', A + 36);
    }
    if (route === 'echo') point('move', A, y);
    if (route === 'below') point('move', A + 35, y, 35);
    if (route === 'exact') point('move', A + dead, y, dead);
    if (route === 'other mouse' || route === 'second leave' || route === 'second cancel' || route === 'held') {
      if (route === 'other mouse') mouseID = 3;
      if (route === 'second leave') { point('leave', A, y); point('enter', ...B); }
      if (route === 'second cancel') point('cancel', A, y);
      if (route === 'held') point('move', 640, y, 576, 'mouse', 1);
      point('move', ...B);
      live('new origin, not a crossing');
      point('move', A, y, A - B[0]);
      return live('fresh leg', A);
    }
    if (route === 'touch' || route === 'pen') {
      mouseID = 2;
      point('down', 640, y, 0, route);
      point('up', 640, y, 0, route);
      mouseID = 1;
      point('move', ...B, B[0] - A);
      live('contact wins');
      live('no deferred wake');
      point('move', A, y, A - B[0]);
      return live('after contact', A);
    }
    if (route === 'blur') {
      win.dispatchEvent(new Event('blur'));
      frame();
      expect(c.screen().id).toBe('pause');
      point('move', ...B, B[0] - A);
      frame();
      expect(c.screen().id).toBe('pause');
      expect(clock.tick).toBe(frozen[0]);
      expect(c.faceLaid()).toBeNull();
      expect(c.replay()!.inputs.slice(cursor).map(i => i.type)).toEqual(['focusLost']);
      expect(rider.steer).toEqual({x:0,y:0});
      return;
    }
    live('unearned');
    live('still');
  } finally {
    game.destroy();
  }
});
