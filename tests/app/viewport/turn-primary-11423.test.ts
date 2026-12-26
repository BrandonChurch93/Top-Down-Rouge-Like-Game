// A move during LR515(h) belongs to the glass, not the borrowed picture.
// Same page boundaries as turn-thumb-11303. Observe the submitted Pixi fill paths,
// not the rider’s acceleration or a predicted graphic.
import { STEER_GRID } from '../../../src/sim/contract/index';
import '../../ui/fit/limit-loop';
import type { Container, Texture } from 'pixi.js';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../../src/app/save/index';
import { LIVE_SCREENS } from '../../../src/ui/flow';
import type { Composed } from '../../../src/ui/compose';
import { handLimit, SEED } from '../helpers';

const sink = vi.hoisted(() => ({
  fills: [] as number[][], shown: null as Composed | null, held: null as Texture | null, submits: 0, presenting: false,
}));
vi.mock('../../../src/core/renderer', async () => {
  const { Container, Sprite, Graphics } = await import('pixi.js');
  return { createStage: async (canvas: HTMLCanvasElement) => {
    const screen = { width: canvas.width, height: canvas.height };
    return {
      renderer: {
        screen, resolution: 1,
        resize(width: number, height: number) {
          canvas.width = screen.width = width;
          canvas.height = screen.height = height;
        },
        render(input: Container | { container: Container; target?: Texture }) {
          const { container, target } = input instanceof Container ? { container: input, target: undefined } : input;
          if (target) { sink.held = target; return; }
          sink.submits++;
          sink.fills = container.children.flatMap(n => n instanceof Graphics && n.visible
            ? n.context.instructions.flatMap(i => i.action === 'fill'
              ? i.data.path.instructions.filter(p => p.action === 'circle').map(p => p.data.slice(0, 3)) : [])
            : []);
          sink.presenting = container.children.some(n => n instanceof Sprite && n.visible && n.texture === sink.held);
        },
        destroy() {},
      },
      context: { lost: () => false, losses: () => 0, onChange() {} },
      gl: { isContextLost: () => false },
    };
  }, finish() {} };
});
vi.mock('../../../src/app/world', async load => {
  const real = await load<typeof import('../../../src/app/world')>();
  return { ...real, WorldBoot: class extends real.WorldBoot {
    constructor() {
      super(() => ({ ready: Promise.resolve(true), enter: async () => true, leave() {}, faults: () => [] }));
    }
  } };
});
vi.mock('../../../src/app/scene', async () => {
  const { Container } = await import('pixi.js');
  return { createLevelScene: () => ({ root: new Container({ label: 'field' }), setReduceMotion() {}, reset() {}, tick() {},
    resize() {}, draw() {}, destroy() {} }) };
});
vi.mock('../../../src/ui/paint', async () => {
  const { Container } = await import('pixi.js');
  const { COMMITTED } = await import('../../../src/ui/kit-register');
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

it.each(['round trip', 'unsettled', 'fixed', 'no chase', 'chase', 'up', 'cancel', 'DPR alone', 'DPR move', 'single fit', 'DPR pause'])(
  'primary contact on the first fitted submission: %s', async route => {
  const width = 1024;
  const fixed = route === 'fixed', queued = route === 'unsettled';
  const released = route === 'up' || route === 'cancel';
  const stationary = route === 'DPR alone', pause = route === 'DPR pause';
  const changed = stationary || route === 'DPR move' || pause;
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: width, innerHeight: 768, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const padding = { paddingLeft: '0', paddingTop: '0' };
  class Canvas extends EventTarget {
    width = win.innerWidth; height = win.innerHeight; style = { width: '', height: '' };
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
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: 'clock' }, saves);
  await game.ready;
  const c = game.core;
  function frame() {
    const n = sink.submits;
    next(time += 16.667);
    if (c.halted() || n === sink.submits) throw Error('Lost the live submit');
  }
  // Moves and releases go
  // to the window just as they do outside the canvas with a held contact.
  function send(kind: 'down' | 'move' | 'up' | 'cancel', id: number, x: number, y: number) {
    const e = Object.assign(new Event('pointer' + kind, { cancelable: true }), {
      pointerId: id, pointerType: 'touch', isPrimary: id !== 3,
      clientX: x, clientY: y, button: kind === 'move' ? -1 : 0, buttons: kind === 'up' || kind === 'cancel' ? 0 : 1,
    });
    Object.defineProperty(e, 'timeStamp', { value: time + 0.5 });
    (kind === 'down' ? canvas : win).dispatchEvent(e);
    expect(c.halted()).toBe(false);
  }
  try {
    await saves.retry();
    if (fixed) c.store.setSetting('touch_stick_mode', 'fixed');
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    const ride = sink.shown?.controls.find(t => t.id === 'menu.title.ride' && t.enabled && !t.unseen)!.hit;
    if (!ride) throw Error('No ride on Title');
    for (const kind of ['down', 'up'] as const)
      send(kind, 2, ride.x + ride.width / 2, ride.y + ride.height / 2);
    for (let n = 0; n < handLimit() && (c.state()?.clock.tick ?? 0) < 30; n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
    }
    const state = c.state()!;
    expect(state.clock.tick).toBe(30);
    await game.draw();
    frame();
    const live = () => {
      expect([LIVE_SCREENS.includes(c.screen().id), state.run.pause, state.run.overlay, c.layout().family])
        .toEqual([true, null, null, 'ipad']);
    };
    live();
    const reach = game.stick().reachPx;
    const [x, y] = fixed ? sink.fills[0] : [170, 620];
    expect(c.store.setting('touch_stick_mode')).toBe(fixed ? 'fixed' : 'floating');
    expect(12).toBeGreaterThan(reach * Number(c.store.setting('touch_stick_deadzone')));
    send('down', 2, x, y);
    if (!queued) {
      frame();
      expect(game.stick().middle).toEqual({ x, y });
      expect(state.rider.steer).toEqual({ x: 0, y: 0 });
      expect(sink.fills.map(f => f.slice(0, 2))).toEqual([[x, y], [x, y]]);
    }
    if (stationary) {
      send('move', 2, 248, y);
      frame();
      expect(state.rider.steer.x).toBe(STEER_GRID);
    }
    const tick = state.clock.tick, gate = state.run.gateTick, turns = c.turnsLaid();
    const start = c.replay()!.inputs.length;
    const resize = (w: number, dpr: number) => {
      win.innerWidth = w;
      win.devicePixelRatio = dpr;
      win.dispatchEvent(new Event('resize'));
      expect([canvas.width, canvas.height, canvas.clientWidth]).toEqual([w * dpr, 768 * dpr, w]);
    };
    // A first steer can retire the lesson screen. The protected interval
    // is a freeze of the world, with or without a reusable screen texture.
    const position = { ...state.rider.pos }, hp = state.rider.hp, layout = c.layout();
    let frozen = 0;
    const hold = () => {
      frame();
      expect([state.run.gateTick, state.clock.tick, state.run.frozen, c.window().width])
        .toEqual([gate + ++frozen, tick, true, width]);
      expect(c.layout()).toBe(layout);
      expect([state.rider.pos, state.rider.hp, state.run.pause, state.run.overlay])
        .toEqual([position, hp, null, null]);
    };
    resize(stationary || route === 'DPR move' ? width : 1072, changed ? 1.125 : 1);
    if (!queued) hold();
    // At DPR 1 the intermediate picture has a 24px margin. Treating that
    // as travel reverses +12, spuriously chases at −90 and misses part of +130.
    if (route === 'no chase') send('move', 2, x - 90, y);
    if (route === 'chase') send('move', 2, x + 130, y);
    if (!stationary) send('move', 2, x + 12, y);
    if (released) send(route === 'up' ? 'up' : 'cancel', 2, x + 12, y);
    const roundTrip = !changed && route !== 'single fit';
    if (roundTrip) resize(width, 1);
    const endWidth = win.innerWidth, d = win.devicePixelRatio;
    for (let n = roundTrip ? 0 : frozen; n < 12; n++) hold();
    // LR515(h) measures fitted pixel sides. 1072 × 1.125 crosses
    // the pause boundary; 1024 × 1.125 stays on the live side.
    if (pause) {
      frame();
      await game.draw();
      const retired = () => {
        expect([c.window().width, c.turnsLaid(), state.run.pause?.stage, game.stick().middle,
          game.stick().steer, sink.fills.length]).toEqual([1206, turns + 1, 'menu', null, { x: 0, y: 0 }, 0]);
      };
      retired();
      for (const kind of ['move', 'up'] as const) {
        send(kind, 2, 248, y);
        frame();
        retired();
      }
      return;
    }

    // BALANCE-feel 270–273. Only the actual long move chases. DPR alone
    // changes both px endpoints and reach, not their ratio in CSS points.
    const origin = route === 'chase' ? x + 130 - 1.35 * reach : x;
    const finger = stationary ? 248 : x + 12;
    const dx = finger - origin;
    const want = released ? 0 : Math.round(Math.min(1, dx / reach) * STEER_GRID);
    const disc = origin + Math.min(reach, dx);
    for (let i = 1; i <= 3; i++) {
      frame();
      live();
      expect([state.run.gateTick, state.clock.tick, state.run.frozen, c.turnsLaid(), sink.presenting,
        c.window().width, c.window().deviceScale]).toEqual([gate + frozen + i, tick + i, false, turns, false, endWidth * d, d]);
      const stick = game.stick();
      console.log(route, i, state.run.gateTick, state.clock.tick, JSON.stringify(sink.fills), stick.steer.x, state.rider.steer.x, want);
      expect.soft(stick.steer).toEqual({ x: want, y: 0 });
      expect.soft(state.rider.steer).toEqual({ x: want, y: 0 });
      expect(state.rider.faceTold ?? null).toBeNull();
      if (released) {
        expect([stick.middle, sink.fills]).toEqual([null, []]);
      } else {
        expect(sink.fills).toHaveLength(2);
        expect.soft(sink.fills[0][0]).toBeCloseTo(origin * d, 6);
        expect.soft(sink.fills[0][1]).toBeCloseTo(y * d, 6);
        expect.soft(sink.fills[0][2]).toBeCloseTo(reach * d, 6);
        expect.soft(sink.fills[1][0]).toBeCloseTo(disc * d, 6);
        expect.soft(sink.fills[1][1]).toBeCloseTo(y * d, 6);
      }
    }
    if (!released) send('up', 2, finger, y);
    frame();
    expect([game.stick().middle, state.rider.steer.x, state.rider.steer.y, sink.fills.length])
      .toEqual([null, 0, 0, fixed ? 2 : 0]);
    expect(c.replay()!.inputs.slice(start).map(i => i.type).filter(t => !['face', 'steer', 'view'].includes(t)))
      .toEqual(['freeze', 'thaw']);
  } finally {
    game.destroy();
    sink.shown = sink.held = null;
    vi.unstubAllGlobals();
  }
});
