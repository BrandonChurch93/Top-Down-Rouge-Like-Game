// 064 rules 2, 3, 5, 7. Same renderer/asset boundaries as turn-input-11211.
// Title → Ride, real pointer listeners, real clock relay, real rider and painted circles.
import '../../ui/fit/limit-loop';
import type { Container, Texture } from 'pixi.js';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../../src/app/save/index';
import { LIVE_SCREENS } from '../../../src/ui/flow';
import type { Composed } from '../../../src/ui/compose';
import { handLimit, SEED } from '../helpers';

const sink = vi.hoisted(() => ({
  shown: null as Composed | null, held: null as Texture | null, submits: 0, presenting: false,
}));
vi.mock('../../../src/core/renderer', async () => {
  const { Container, Sprite } = await import('pixi.js');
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


it.each(['withdraw', 'mirror', 'letterbox', 'never aimed', 'inside again', 'up', 'cancel', 'ride up', 'rotate', 'lost capture'])(
  'the resting second thumb through a fit: %s', async route => {
  const rotate = route === 'rotate', mirror = route === 'mirror', bar = route === 'letterbox';
  const width = 1024, end = rotate ? 768 : mirror || bar ? 1072 : 1000;
  const anchor = mirror || bar ? 64 : 960;
  const neutral = route === 'never aimed', back = route === 'inside again';
  const x = mirror ? 75 : bar ? 10 : neutral ? 960 : back ? 958 : 949;
  const y = bar ? 414 : 384;
  const released = route === 'cancel' || route === 'up';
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
  // 2 riding thumb (or tap), 3 aim thumb. Moves and releases go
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
    if (route === 'withdraw') {
      for (let n = 0; n < 336 && state.run.gateTick < 336; n++) frame();
      expect(state.run.gateTick).toBe(336);
    }
    send('down', 2, 170, 620);
    frame();
    send('move', 2, 248, 620);
    send('down', 3, anchor, 384);
    frame();
    if (!neutral) send('move', 3, anchor + (mirror || back ? -30 : 30), 384);
    frame();
    const rider = state.rider;
    const steering = () => [game.stick().middle, game.stick().steer, rider.steer];
    const before = structuredClone(steering());
    expect(rider.steer.x).toBeGreaterThan(0);
    expect(rider.steer.y).toBe(0);
    expect(rider.faceTold ?? null).toBe(neutral ? null : mirror || back ? -1 : 1);
    if (route === 'lost capture') {
      const lost = (pointerId: number) => win.dispatchEvent(Object.assign(new Event('lostpointercapture'), {
        pointerId, pointerType: 'touch', isPrimary: pointerId === 2, buttons: 1,
      }));
      lost(3);
      frame();
      expect(rider.faceTold ?? null).toBeNull();
      expect(steering()).toEqual(before);
      send('down', 3, anchor, 384);
      frame();
      send('move', 3, anchor - 40, 384);
      frame();
      expect(rider.faceTold).toBe(-1);
      send('cancel', 3, anchor - 40, 384);
      lost(3);
      frame();
      expect(rider.faceTold ?? null).toBeNull();
      expect(steering()).toEqual(before);
      send('down', 3, anchor, 384);
      frame();
      send('move', 3, anchor - 40, 384);
      frame();
      lost(2);
      frame();
      expect([game.stick().middle, rider.steer.x, rider.steer.y]).toEqual([null, 0, 0]);
      expect(rider.faceTold).toBe(-1);
      send('move', 3, anchor + 40, 384);
      frame();
      expect(rider.faceTold).toBe(1);
      return;
    }
    const tick = state.clock.tick, gate = state.run.gateTick, turns = c.turnsLaid();
    const start = c.replay()!.inputs.length;
    win.innerWidth = end;
    if (rotate) win.innerHeight = 1024;
    win.dispatchEvent(new Event('resize'));
    const picture = sink.held;
    if (!picture) throw Error('Missing held picture');
    for (let i = 1; i <= 12; i++) {
      frame();
      if (rotate) await game.draw();
      expect([state.run.gateTick, state.clock.tick, state.run.frozen, c.window().width, canvas.width,
        sink.presenting, picture.destroyed]).toEqual([gate + i, tick, true, width, end, true, false]);
      if (i === 3) {
        send('move', 3, x, y);
        if (route === 'ride up') send('up', 2, 248, 620);
        if (released) send(route === 'up' ? 'up' : 'cancel', 3, x, y);
      }
    }
    const discs = () => game.stick().drawn.filter(d => d.part === 'disc');
    if (rotate) {
      frame();
      await game.draw();
      expect([c.turnsLaid(), !!state.run.pause, game.stick().middle, discs().length])
        .toEqual([turns + 1, true, null, 0]);
      send('move', 3, 400, 320);
      send('up', 3, 400, 320);
      frame();
      expect([!!state.run.pause, game.stick().middle, discs().length]).toEqual([true, null, 0]);
      return;
    }
    const expected = released || neutral ? null : mirror ? 1 : -1;
    for (let i = 1; i <= 3; ++i) {
      frame();
      live();
      expect([state.run.gateTick, state.clock.tick, state.run.frozen, c.window().width,
        c.turnsLaid(), sink.presenting, picture.destroyed]).toEqual([gate + 12 + i, tick + i, false, end, turns, false, true]);
      const riding = route !== 'ride up';
      if (riding) expect(steering()).toEqual(before);
      else expect([game.stick().middle, rider.steer.x, rider.steer.y]).toEqual([null, 0, 0]);
      expect(discs().length).toBe(Number(riding) + Number(!released));
      const disc = discs()[Number(riding)], dir = rider.faceToldDir;
      console.log(route, state.run.gateTick, state.clock.tick, disc?.x, disc?.y, rider.faceTold, dir);
      expect.soft(rider.faceTold ?? null).toBe(expected);
      if (expected === null) expect.soft(dir ?? null).toBeNull();
      else {
        const len = Math.hypot(x - anchor, y - 384);
        expect.soft(dir?.x).toBeCloseTo((x - anchor) / len, 3);
        expect.soft(dir?.y).toBeCloseTo((y - 384) / len, 3);
      }
      if (disc) {
        const ring = game.stick().drawn.filter(d => d.part === 'inside')[Number(riding)]!;
        expect([ring.x, ring.y]).toEqual([anchor, 384]);
        // The rim stays inside the glass when the contact is in the left bar.
        if (bar) {
          expect(disc.x).toBeGreaterThanOrEqual(disc.r - 1e-6);
          expect.soft((disc.y - 384) / (disc.x - anchor)).toBeCloseTo((y - 384) / (x - anchor), 5);
        } else {
          expect.soft(disc.x).toBeCloseTo(x, 6);
          expect.soft(disc.y).toBeCloseTo(y, 6);
        }
      }
    }
    if (route === 'withdraw') {
      send('move', 3, 950, 384);
      frame();
      console.log('one pixel right', rider.faceTold, discs()[1]?.x);
      expect(discs()[1]?.x).toBeCloseTo(950, 6);
      expect(rider.faceTold).toBe(-1);
    }
    if (!released) send('up', 3, x, y);
    if (route !== 'ride up') send('up', 2, 248, 620);
    frame();
    expect([rider.faceTold ?? null, rider.steer.x, game.stick().middle, discs().length]).toEqual([null, 0, null, 0]);
    expect(c.replay()!.inputs.slice(start).map(i => i.type).filter(t => !['face', 'steer', 'view'].includes(t)))
      .toEqual(['freeze', 'thaw']);
  } finally {
    game.destroy();
    sink.shown = sink.held = null;
    vi.unstubAllGlobals();
  }
});
