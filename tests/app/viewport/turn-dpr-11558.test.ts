// LR515(h), addendum 064. Unlike touch-scale-11414 the page need not get a resize.
// Same renderer and artwork boundaries. The game owns its listeners, steps and projection.
import '../../ui/fit/limit-loop';
import type { Container } from 'pixi.js';
import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../../src/app/save/index';
import { LIVE_SCREENS } from '../../../src/ui/flow';
import type { Composed } from '../../../src/ui/compose';
import { handLimit, SEED } from '../helpers';

const sink = vi.hoisted(() => ({
  shown: null as Composed | null, submits: 0, resizes: 0,
}));
vi.mock('../../../src/core/renderer', async () => {
  const { Container } = await import('pixi.js');
  return { createStage: async (canvas: HTMLCanvasElement) => {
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
          if (input instanceof Container || !input.target) sink.submits++;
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

afterEach(() => {
  sink.shown = null;
  vi.unstubAllGlobals();
});

it.each(['modern', 'legacy', 'silent', 'without media', 'draw', 'advance', 'fixed', 'explicit',
  'both orders', 'round trip', 'pending return', 'large'])('DPR with fixed CSS size: %s', async route => {
  const driven = ['draw', 'advance', 'fixed', 'explicit'].includes(route);
  const fixed = { width: 1024, height: 768, touch: true };
  const listeners = new Map<() => void, string>();
  let queries = 0, probes = 0;
  function media(q: string) {
    if (!q.includes('resolution')) return Object.assign(new EventTarget(), { matches: false });
    queries++;
    const addListener = (fn: () => void) => listeners.set(fn, q);
    const removeListener = (fn: () => void) => listeners.delete(fn);
    const matches = q === '(resolution: ' + win.devicePixelRatio + 'dppx)';
    return route === 'legacy' ? { matches, addListener, removeListener } : {
      matches,
      addEventListener: (type: string, fn: () => void) => { if (type === 'change') addListener(fn); },
      removeEventListener: (type: string, fn: () => void) => { if (type === 'change') removeListener(fn); },
    };
  }
  const notify = () => { for (const fn of [...listeners.keys()]) fn(); };
  vi.stubGlobal('navigator', { userAgent: '', maxTouchPoints: 2 });
  vi.stubGlobal('__composed', undefined);
  const { createAppGame } = await import('../../../src/app/game');
  const win: EventTarget & { devicePixelRatio: number } = Object.assign(new EventTarget(), {
    innerWidth: 1024, innerHeight: 768, devicePixelRatio: 1, matchMedia: route === 'without media' ? undefined : media,
  });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() { probes++; } }, createElement: () => ({ style: {}, remove() {} }) });
  const padding = { paddingLeft: '0', paddingTop: '0' };
  class Canvas extends EventTarget {
    width = 1024; height = 768; style = { width: '', height: '' };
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
    drive: driven ? 'driven' : 'clock', window: route === 'fixed' ? fixed : undefined }, saves);
  const c = game.core;
  const backing = (scale: number) => {
    expect([canvas.width, canvas.height, canvas.clientWidth, canvas.clientHeight])
      .toEqual([1024 * scale, 768 * scale, 1024, 768]);
  };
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
    await game.ready;
    const first = [...listeners.keys()];
    const counts = () => [queries, probes, sink.resizes];
    const start = counts();
    if (route === 'fixed' || route === 'explicit') {
      if (route === 'explicit') game.setWindow(fixed);
      const layout = c.layout();
      win.devicePixelRatio = 1.125;
      first.forEach(fn => fn());
      win.dispatchEvent(new Event('resize'));
      await game.draw();
      expect(listeners.size).toBe(0);
      expect(c.layout()).toBe(layout);
      backing(1);
      return;
    }
    if (driven) {
      win.devicePixelRatio = 1.125;
      if (route === 'draw') await game.draw();
      else game.advance(1);
      backing(1.125);
      expect(c.window().deviceScale).toBe(1.125);
      return;
    }
    if (['modern', 'legacy', 'silent', 'without media', 'both orders'].includes(route)) {
      frame();
      expect(counts()).toEqual(start);
      const both = route === 'both orders';
      win.devicePixelRatio = 1.125;
      if (both) win.dispatchEvent(new Event('resize'));
      else if (route === 'silent' || route === 'without media') frame();
      else notify();
      backing(1.125);
      if (route !== 'without media') expect([...listeners.values()]).toEqual(['(resolution: 1.125dppx)']);
      const stable = counts();
      first.forEach(fn => fn());
      frame();
      expect(counts()).toEqual(stable);
      win.devicePixelRatio = 1;
      if (route === 'without media') frame();
      else notify();
      backing(1);
      const fitted = sink.resizes;
      if (both) win.dispatchEvent(new Event('resize'));
      frame();
      expect(sink.resizes).toBe(fitted);
      const late = [...listeners.keys()];
      game.destroy();
      expect(listeners.size).toBe(0);
      win.devicePixelRatio = 2;
      late.forEach(fn => fn());
      expect([listeners.size, sink.resizes]).toEqual([0, fitted]);
      return;
    }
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
    send('down', 2, 170, 620);
    frame();
    send('move', 2, 248, 620);
    frame();
    send('down', 3, 960, 384);
    frame();
    const { rider, run, clock } = state, sword = state.build.weapons[0]!;
    const armed = sword.own['attackNo'], locked = structuredClone(sword.own['faced']);
    const startInputs = c.replay()!.inputs.length;
    const turns = c.turnsLaid();
    const settle = (d: number, returning = false) => {
      const tick = clock.tick, pos = { ...rider.pos }, gate = run.gateTick;
      win.devicePixelRatio = d;
      if (!returning) notify();
      for (let i = 1; i <= 12; i++) {
        frame();
        backing(d);
        expect([run.gateTick, clock.tick, run.frozen, rider.pos]).toEqual([gate + i, tick, true, pos]);
        if (i === 3 && !returning) send('move', 3, 959, 384);
        if (i === 3 && route === 'pending return' && !returning) return;
        if (i === 5 && route === 'round trip') win.dispatchEvent(new Event('resize'));
      }
      frame();
      expect(c.window().deviceScale).toBe(d);
      if (route === 'large') return;
      live();
      expect([clock.tick, run.frozen, c.turnsLaid(), rider.steer, rider.faceToldDir])
        .toEqual([tick + 1, false, turns, { x: 1000, y: 0 }, undefined]);
      const discs = game.stick().drawn.filter(p => p.part === 'disc');
      expect(discs).toHaveLength(2);
      expect(discs[1]!.x).toBeCloseTo(959 * d, 6);
      expect(discs[1]!.y).toBeCloseTo(384 * d, 6);
    };
    settle(route === 'large' ? 1.25 : 1.125);
    if (route === 'large') {
      await game.draw();
      expect([run.pause?.stage, c.turnsLaid(), game.stick().middle]).toEqual(['menu', turns + 1, null]);
      return;
    }
    // No media notification on the return leg. Even when the previous
    // change has not settled, compare to the destination, not the old layout.
    settle(1, true);
    const inputs = c.replay()!.inputs.slice(startInputs).map(i => i.type);
    expect(inputs.filter(t => t === 'freeze' || t === 'thaw' || t === 'face')).toEqual(
      route === 'pending return' ? ['freeze', 'thaw'] : ['freeze', 'thaw', 'freeze', 'thaw']);
    send('move', 3, 940, 384);
    frame();
    expect([rider.faceToldDir, sword.own['faced']]).toEqual([{ x: -1, y: 0 }, locked]);
    for (let i = 0; i < 180 && sword.own['attackNo'] === armed; i++) frame();
    expect(sword.own['attackNo']).not.toBe(armed);
    expect(sword.own['faced']).toEqual([Math.PI]);
    send('up', 3, 940, 384);
    frame();
    expect([rider.faceToldDir, rider.steer.x]).toEqual([undefined, 1000]);
    send('up', 2, 248, 620);
    frame();
    expect(rider.steer).toEqual({ x: 0, y: 0 });
  } finally {
    game.destroy();
  }
});
