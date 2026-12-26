// I5 and 065: a held key must not carry through Controller lost, but the
// wait for steering neutral must not eat free mouse aim. A new D still rides.
// Clock and display boundaries from lost-release-live-11812; no pagehide.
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

const cases = ['no loss', 'held through bare', 'held through Resume', 'fresh after bare', 'fresh after Resume'] as const;
it.each(cases)('live Face and D: %s', async route => {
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

  function mouse(kind: 'move'|'down'|'up', x: number, y: number, movementX = 0) {
    const e = Object.assign(new Event('pointer'+kind, {cancelable:true}), {
      pointerId:1, pointerType:'mouse', isPrimary:true, clientX:x, clientY:y,
      movementX, movementY:0, button:kind==='move'?-1:0, buttons:kind==='down'?1:0,
    });
    Object.defineProperty(e,'timeStamp',{value:time+0.5});
    (kind==='down'?canvas:win).dispatchEvent(e);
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
    for (const kind of ['down','up'] as const) mouse(kind,ride.x+ride.width/2,ride.y+ride.height/2);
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
    mouse('move',...B);
    pad.axes[PAD_AXES.rightY]=1;
    frame();
    pad.axes[PAD_AXES.rightY]=0;
    frame();
    frame();
    expect(c.faceLaid()).toBeNull();
    expect(rider.faceTold).toBeUndefined();
    const left = [320, 360] as const;
    const start = c.replay()!.inputs.length;
    const key = (type: 'keydown' | 'keyup') => {
      win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), {
        code: 'KeyD', repeat: false, shiftKey: false,
      }));
      expect(c.halted()).toBe(false);
    };
    const step = (label: string, x: number, waiting: boolean, aiming: boolean) => {
      // Use the view and mount BEFORE the step, not the picture after D moved him.
      const expected = aiming ? project(...left) : null;
      const before = clock.tick, gate = run.gateTick, cursor = c.replay()!.inputs.length;
      const priorX = rider.steer.x;
      const priorFace = c.faceLaid();
      frame();
      const inputs = c.replay()!.inputs.slice(cursor);
      console.log('Y11952', JSON.stringify({ route, label, before, gate, after: clock.tick,
        wait: c.steerWaits(), steer: rider.steer, expected, actual: c.faceLaid(), inputs }));
      expect([clock.tick, run.gateTick]).toEqual([before + 1, gate + 1]);
      expect(LIVE_SCREENS).toContain(c.screen().id);
      expect([run.overlay, run.pause, run.frozen, sink.borrowed]).toEqual([null, null, false, false]);
      expect(c.steerWaits()).toBe(waiting);
      expect(rider.steer).toEqual({ x, y: 0 });
      expect(inputs.filter(e => e.type === 'steer')).toEqual(priorX === x ? [] :
        [{ type: 'steer', x, y: 0, tick: gate }]);
      expect(c.faceLaid()).toEqual(expected);
      if (expected) {
        expect(expected.side).toBe(-1);
        expect(Math.sign(wayForward(state).x)).toBe(expected.side);
        if (!priorFace) expect(inputs.filter(e => e.type === 'face')).toEqual([{ type: 'face', ...expected, tick: gate }]);
      } else {
        expect(rider.faceTold).toBeUndefined();
        expect(inputs.filter(e => e.type === 'face')).toEqual([]);
      }
    };
    const held = route.startsWith('held');
    if (held || route === 'no loss') {
      key('keydown');
      step('ordinary D', STEER_GRID, false, false);
    }
    if (route === 'no loss') {
      mouse('move', ...left, left[0] - B[0]);
      step('free aim while riding', STEER_GRID, false, true);
      key('keyup');
      step('released D', 0, false, true);
      return;
    }

    const frozen = [clock.tick, run.gateTick];
    const cursor = c.replay()!.inputs.length;
    attached = false;
    frame();
    expect(c.screen().id).toBe('controller_lost');
    await game.draw();
    frame();
    const resume = sink.shown?.controls.find(t => t.id === 'run.ctrl.lost_resume' && t.enabled && !t.unseen)?.hit;
    if (!resume) throw Error('No submitted Resume');
    const at = route.endsWith('Resume') ? { x: resume.x + resume.width / 2, y: resume.y + resume.height / 2 }
      : { x: B[0], y: B[1] };
    if (route.endsWith('bare')) expect(sink.shown!.controls.some(t => t.enabled && !t.unseen &&
      at.x >= t.hit.x && at.x < t.hit.x + t.hit.width && at.y >= t.hit.y && at.y < t.hit.y + t.hit.height)).toBe(false);
    expect([clock.tick, run.gateTick]).toEqual(frozen);
    mouse('down', at.x, at.y);
    expect(LIVE_SCREENS).toContain(c.screen().id);
    mouse('up', at.x, at.y);
    expect(c.steerWaits()).toBe(true);
    expect(c.faceLaid()).toBeNull();
    // The DOM release has not stepped the simulation. A previous steer is
    // flushed on the resumed tick, not by teleporting the frozen rider.
    expect([clock.tick, run.gateTick]).toEqual(frozen);
    expect(c.replay()!.inputs.slice(cursor)).toEqual([]);
    expect(Math.hypot(at.x - left[0], at.y - left[1])).toBeGreaterThan(mouseRamp(c.data).deadzoneL * canvas.clientWidth / state.view.w);
    mouse('move', ...left, left[0] - at.x);
    expect(c.steerWaits()).toBe(true);
    expect(c.replay()!.inputs.slice(cursor)).toEqual([]);
    step('travel before first reading', 0, held, true);
    if (held) {
      step('still held', 0, true, true);
      key('keyup');
      expect(c.steerWaits()).toBe(false);
      step('neutral', 0, false, true);
    }
    // In the fresh arm the first reading itself observed all devices neutral.
    expect(c.steerWaits()).toBe(false);
    key('keydown');
    step('new D', STEER_GRID, false, true);
    key('keyup');
    step('released D', 0, false, true);
    console.log('Y11952 history', JSON.stringify({ route, at, frozen, inputs: c.replay()!.inputs.slice(start) }));
  } finally {
    game.destroy();
  }
});
