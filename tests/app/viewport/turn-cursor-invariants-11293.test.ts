// LR515(h), addendum 065: input invariants during a refit.
// As in turn-input-11211, replace the display and asset boundaries, not game,
// pointer listeners, clock, window relay, thumbs, pointer voice or rules.
import '../../ui/fit/limit-loop';
import type { Container, Texture } from 'pixi.js';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../../src/app/save/index';
import { MOUSE_MODE, MOUSE_STEER, MOUSE_HOLD } from '../../../src/app/inputs/mouse';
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

it.each(['travel at DPR1', 'travel at DPR2', 'key priority', 'retired card'])(
  'client travel, not canvas travel: %s', async route => {
  const card = route === 'retired card', hold = route === 'key priority';
  const width = card ? 1920 : 1280, d = route === 'travel at DPR2' ? 2 : 1;
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: width, innerHeight: card ? 1080 : 768, devicePixelRatio: d,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: fine)' }) });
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
  // 1 mouse, 2 touch. Moves and releases go
  // to the window just as they do outside the canvas with a held contact.
  function send(kind: 'down' | 'move' | 'up', id: number, x: number, y: number, held = true) {
    const e = Object.assign(new Event('pointer' + kind, { cancelable: true }), {
      pointerId: id, pointerType: id === 1 ? 'mouse' : 'touch', isPrimary: id !== 3,
      clientX: x, clientY: y, button: kind === 'move' ? -1 : 0, buttons: kind === 'up' || !held ? 0 : 1,
    });
    Object.defineProperty(e, 'timeStamp', { value: time + 0.5 });
    (kind === 'down' ? canvas : win).dispatchEvent(e);
    expect(c.halted()).toBe(false);
  }
  try {
    if (hold) {
      c.store.setSetting(MOUSE_MODE, MOUSE_STEER);
      c.store.setSetting(MOUSE_HOLD, 'on');
    }
    if (card) game.setTextSize(150);
    await saves.retry();
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    const ride = sink.shown?.controls.find(t => t.id === 'menu.title.ride' && t.enabled && !t.unseen)!.hit;
    if (!ride) throw Error('No ride on Title');
    for (const kind of ['down', 'up'] as const)
      send(kind, 1, (ride.x + ride.width / 2) / d, (ride.y + ride.height / 2) / d);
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
        .toEqual([true, null, null, 'computer']);
    };
    live();
    const resize = (w: number) => {
      win.innerWidth = w;
      win.dispatchEvent(new Event('resize'));
      expect(c.windowPending()).toBe(true);
    };
    function settle() {
      for (let n = 0; n < 14; n++) frame();
      expect([state.run.frozen, c.windowPending(), state.run.pause]).toEqual([false, false, null]);
    }
    if (card) {
      // Earn the first 150% hand with the actual mouse, not a fabricated
      // pick. A text refit retires its landing; a second, physical fit
      // must not make that very point a fresh hover or the lift a pick.
      for (let i = 0; i < handLimit() && c.ui().handMoment?.name !== 'rest'; i++) frame();
      expect([c.ui().handMoment?.name, c.ui().lesson?.device, c.store.textSizePct()]).toEqual(['rest', 'keys', 150]);
      for (let i = 0; i < 30; i++) frame();
      const target = () => sink.shown!.controls.find(t => t.id === 'card:1' && t.enabled && !t.unseen)!.hit;
      const box = target(), x = box.x + box.width / 2, y = box.y + box.height / 2;
      const picks = () => c.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : []);
      send('move', 1, x, y, false);
      frame();
      expect(c.ui().handFocus).toEqual({ card: 1 });
      send('down', 1, x, y);
      game.setTextSize(125);
      game.setTextSize(150);
      resize(width);
      settle();
      send('up', 1, x, y);
      frame();
      expect([picks(), c.ui().handFocus ?? null]).toEqual([[], null]);
      send('move', 1, x, y, false);
      frame();
      expect(c.ui().handFocus).toEqual({ card: 1 });
      send('down', 1, x, y);
      frame();
      expect(picks()).toEqual([]);
      send('up', 1, x, y);
      // Addendum 037 rule 12: the choice precedes the replay pick.
      const cards = state.stats.cards;
      for (let step = 0; step < 24; step++) {
        frame();
        expect(c.ui().handMoment).toMatchObject({ name: 'choice', by: 'pick', chosen: 1, step, steps: 24 });
        expect([picks(), state.stats.cards]).toEqual([[], cards]);
      }
      frame();
      expect(picks()).toEqual([1]);
      expect(state.stats.cards).toBe(cards + 1);
      return;
    }
    if (hold) {
      const key = (type: string) => win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }),
        { code: 'KeyD', repeat: false, shiftKey: false }));
      key('keydown');
      frame();
      expect(state.rider.steer.x).toBeGreaterThan(0);
      resize(1200);
      // A down on the temporary picture cannot take priority, latch a
      // button, or start steering when the keyboard lets go.
      send('down', 1, 180, 144);
      send('move', 1, 150, 144);
      settle();
      expect(state.rider.steer.x).toBeGreaterThan(0);
      key('keyup');
      frame();
      expect(state.rider.steer).toEqual({ x: 0, y: 0 });
      send('up', 1, 150, 144);
      send('down', 1, 150, 144);
      frame();
      expect(state.rider.steer.x).toBeLessThan(0);
      send('up', 1, 150, 144);
      frame();
      expect(state.rider.steer).toEqual({ x: 0, y: 0 });
      return;
    }
    const move = (delta: number) => send('move', 1, 1080 - delta, 450, false);
    move(0);
    frame();
    send('down', 2, 800, 480);
    send('up', 2, 800, 480);
    frame();
    expect(state.rider.faceTold).toBeUndefined();
    const dead = () => c.data.number('mouse_steer_deadzone_L') * canvas.clientWidth / state.view.w;
    const first = dead() * 0.65;
    move(first);
    frame();
    expect(state.rider.faceTold).toBeUndefined();
    resize(1200);
    settle();
    expect(state.rider.faceTold).toBeUndefined();
    // The two motions are individually too small. Only their combined
    // displacement earns the first telling back, at today's measure.
    expect(dead() * 1.2 - first).toBeLessThan(dead());
    move(dead() * 1.2);
    frame();
    expect(state.rider.faceTold).toBe(1);
  } finally {
    game.destroy();
    sink.shown = sink.held = null;
    vi.unstubAllGlobals();
  }
});
