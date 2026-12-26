// LR515(h), addendum 065: a still cursor is not a still canvas point.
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

it.each(['shrink', 'grow', 'before', 'after', 'twice', 'DPR and inset', 'vertical', 'dead zone',
  'silent', 'hold', 'release', 'off'])('stationary client: %s', async route => {
  const width = 1280, end = route === 'grow' ? 1360 : 1200;
  const d = route === 'DPR and inset' ? 2 : 1;
  const hold = route === 'hold' || route === 'release';
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: width, innerHeight: 768, devicePixelRatio: d,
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
    if (route === 'off') c.store.setSetting(MOUSE_MODE, 'off');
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
    const move = (x: number, y = 144) => send('move', 1, x, y, hold);
    const sample = () => [state.rider.faceTold ?? null, Math.sign(state.rider.faceToldDir?.x ?? 0),
      Math.sign(state.rider.faceToldDir?.y ?? 0), Math.sign(state.rider.steer.x), Math.sign(state.rider.steer.y)];
    const quiet = [null, 0, 0, 0, 0];
    const bearing = (side: number) => [side, side, -1, 0, 0];
    if (hold) send('down', 1, 1080, 450);
    else {
      move(620, 450);
      frame();
      move(1080, 450);
    }
    frame();
    expect(sample()).toEqual(hold ? [null, 0, 0, 1, 1] : route === 'off' ? quiet : [1, 1, 1, 0, 0]);
    if (route === 'before') { move(620); frame(); expect(sample()).toEqual(bearing(-1)); }
    if (route === 'silent') {
      send('down', 2, 800, 480);
      send('up', 2, 800, 480);
      frame();
      expect(sample()).toEqual(quiet);
    }
    const tick = state.clock.tick, start = c.replay()!.inputs.length, turns = c.turnsLaid();
    function resize(w: number) {
      win.innerWidth = w;
      win.dispatchEvent(new Event('resize'));
    }
    if (d === 2) padding.paddingLeft = '48';
    if (route === 'twice') {
      resize(1240);
      frame();
      move(580);
      frame();
      expect(state.run.frozen).toBe(true);
    }
    resize(end);
    const picture = sink.held;
    if (!picture) throw Error('No capture on physical resize');
    for (let i = 0; i < 12; ++i) {
      frame();
      live();
      expect([state.clock.tick, state.run.frozen, c.window().width, canvas.width, canvas.clientWidth,
        sink.presenting, sink.held === picture, picture.destroyed]).toEqual([tick, true, width * d, end * d, end, true, true, false]);
      if (i !== 0) continue;
      if (route === 'dead zone') move(600, 384);
      else if (route === 'vertical') move(600);
      else if (route === 'grow') move(700);
      else if (d === 2) move(610);
      else if (!['before', 'after', 'twice', 'silent'].includes(route)) move(580);
      if (route === 'release') send('up', 1, 580, 144);
    }
    // The head of the thaw still reads the held picture. The next two
    // read the fitted window. No synthetic move separates the two.
    const after = [];
    for (let i = 1; i <= 3; ++i) {
      if (i === 2 && route === 'after') move(580);
      frame();
      live();
      expect([state.clock.tick, state.run.frozen, c.window().width, canvas.width, c.turnsLaid(),
        sink.presenting, picture.destroyed]).toEqual([tick + i, false, end * d, end * d, turns, false, true]);
      after.push(sample());
    }
    const resting = ['off', 'silent', 'release'].includes(route);
    const held = resting ? quiet : hold ? [null, 0, 0, -1, -1]
      : route === 'vertical' ? [1, 0, -1, 0, 0]
      : ['dead zone', 'after'].includes(route) ? [1, 1, 1, 0, 0]
      : bearing(['grow', 'before'].includes(route) ? 1 : -1);
    const fitted = route === 'after' ? bearing(-1) : d === 2 ? bearing(1) : held;
    console.log(route, JSON.stringify({ tick, after, held, fitted }));
    expect(after).toEqual([held, fitted, fitted]);
    if (route === 'vertical') expect(state.rider.faceToldDir).toEqual({ x: 0, y: -1 });
    if (route === 'silent') {
      move(1081, 450);
      frame();
      expect(sample()).toEqual(quiet);
      move(580);
      frame();
      expect(sample()).toEqual(bearing(-1));
    }
    if (route === 'hold') {
      send('up', 1, 580, 144);
      frame();
      expect(sample()).toEqual(quiet);
    }
    const inputs = c.replay()!.inputs.slice(start).map(i => i.type);
    expect(inputs.filter(t => !['face', 'steer', 'view'].includes(t))).toEqual(['freeze', 'thaw']);
  } finally {
    game.destroy();
    sink.shown = sink.held = null;
    vi.unstubAllGlobals();
  }
});
