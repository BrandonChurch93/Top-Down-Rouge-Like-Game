// LR515(h), addenda 064/065: live input through a small physical resize.
// As in turn-11169, replace the display and asset boundaries, not game,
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

it.each(['mouse aim', 'touch silences mouse', 'held mouse up', 'thumb aim', 'rider up', 'aim up'])(
  'live auto-thaw: %s', async route => {
  const tablet = ['thumb aim', 'rider up', 'aim up'].includes(route);
  const width = tablet ? 1024 : 1280, end = tablet ? 1000 : 1200;
  const hold = route === 'held mouse up';
  const family = tablet ? 'ipad' : 'computer';
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: width, innerHeight: 768, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === (tablet ? '(pointer: coarse)' : '(pointer: fine)') }) });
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
  // 1 mouse, 2 riding thumb (or tap), 3 aim thumb. Moves and releases go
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
    await saves.retry();
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    const ride = sink.shown?.controls.find(t => t.id === 'menu.title.ride' && t.enabled && !t.unseen)!.hit;
    if (!ride) throw Error('No ride on Title');
    for (const kind of ['down', 'up'] as const)
      send(kind, tablet ? 2 : 1, ride.x + ride.width / 2, ride.y + ride.height / 2);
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
        .toEqual([true, null, null, family]);
    };
    live();
    if (tablet) {
      send('down', 2, 200, 620);
      frame();
      send('move', 2, 270, 620);
      send('down', 3, 770, 480);
      frame();
      send('move', 3, 865, 480);
    } else if (hold) {
      send('down', 1, 1080, 450);
    } else {
      send('move', 1, 620, 450, false);
      frame();
      send('move', 1, 1080, 450, false);
    }
    frame();
    const sample = () => [state.rider.faceTold ?? null, Math.sign(state.rider.faceToldDir?.x ?? 0),
      Math.sign(state.rider.steer.x), game.stick().middle !== null];
    const before = sample();
    expect(before).toEqual([hold ? null : 1, hold ? 0 : 1, tablet || hold ? 1 : 0, tablet]);
    const tick = state.clock.tick, start = c.replay()!.inputs.length, turns = c.turnsLaid();
    win.innerWidth = end;
    win.dispatchEvent(new Event('resize'));
    const picture = sink.held;
    if (!picture) throw Error('No capture on physical resize');
    const frozen = () => {
      live();
      expect([state.clock.tick, state.run.frozen, c.window().width, canvas.width, canvas.clientWidth,
        sink.presenting, sink.held === picture, picture.destroyed]).toEqual([tick, true, width, end, end, true, true, false]);
    };
    frame();
    frozen();
    if (tablet) {
      send('move', 3, 675, 480);
      if (route === 'rider up') send('up', 2, 270, 620);
      if (route === 'aim up') send('up', 3, 675, 480);
    } else if (hold) send('up', 1, 1080, 450);
    else if (route === 'touch silences mouse') {
      send('down', 2, 800, 480);
      send('up', 2, 800, 480);
    } else send('move', 1, 120, 450, false);
    for (let i = 1; i < 12; ++i) { frame(); frozen(); }
    // No movement or press at or after thaw. Check actual rules, not just the stick drawing.
    const after = [];
    for (let i = 1; i <= 3; ++i) {
      frame();
      live();
      expect([state.clock.tick, state.run.frozen, c.window().width, canvas.width, c.turnsLaid(),
        sink.presenting, picture.destroyed]).toEqual([tick + i, false, end, end, turns, false, true]);
      after.push(sample());
    }
    const face = ['mouse aim', 'thumb aim', 'rider up'].includes(route) ? -1 : null;
    const rides = tablet && route !== 'rider up';
    const wanted = [face, face ?? 0, rides ? 1 : 0, rides];
    console.log(route, JSON.stringify({ tick, before, after, wanted }));
    expect.soft(after).toEqual([wanted, wanted, wanted]);
    if (tablet) {
      if (route !== 'aim up') send('up', 3, 675, 480);
      if (rides) send('up', 2, 270, 620);
      frame();
      expect(sample()).toEqual([null, 0, 0, false]);
    }
    const inputs = c.replay()!.inputs.slice(start).map(i => i.type);
    expect(inputs.filter(t => !['face', 'steer', 'view'].includes(t))).toEqual(['freeze', 'thaw']);
  } finally {
    game.destroy();
    sink.shown = sink.held = null;
    vi.unstubAllGlobals();
  }
});
