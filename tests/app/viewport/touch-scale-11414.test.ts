// Addendum 064 §§2, 5, 7. Same Title → Ride setup and renderer boundaries as turn-thumb-11303.
// Positions sent to the page are CSS px. Submitted circles are in backing px.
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

it.each(['return', 'queued', 'single', 'no move', 'last direction', 'diagonal', 'same scale',
  'up', 'cancel', 'rotate', 'two fits'])('held aim across backing scales: %s', async route => {
  const width = 1024, queued = route === 'queued', rotate = route === 'rotate';
  const released = route === 'up' || route === 'cancel', prior = route === 'last direction';
  const stable = route === 'same scale', diagonal = route === 'diagonal';
  const again = route === 'return' || queued || prior || stable || released || rotate;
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
    send('down', 2, 170, 620);
    frame();
    send('move', 2, 260, 620);
    frame();
    const rider = state.rider, sword = state.build.weapons[0]!;
    const attack = () => sword.own['attackNo'];
    const face = () => [rider.faceTold ?? null, rider.faceToldDir ?? null];
    const steer = () => [rider.steer.x, rider.steer.y];
    expect(steer()).toEqual([1000, 0]);
    send('down', 3, 960, 384);
    if (!queued) {
      frame();
      if (prior) send('move', 3, 930, 384);
      frame();
      expect(face()).toEqual(prior ? [-1, { x: -1, y: 0 }] : [null, null]);
    }
    const armed = attack(), locked = structuredClone(sword.own['faced']);
    const turns = c.turnsLaid(), start = c.replay()!.inputs.length;
    const messages = () => c.replay()!.inputs.slice(start).filter(i => i.type === 'face');
    function resize(w: number, h: number, dpr: number) {
      win.innerWidth = w;
      win.innerHeight = h;
      win.devicePixelRatio = dpr;
      win.dispatchEvent(new Event('resize'));
      expect([canvas.width, canvas.height]).toEqual([w * dpr, h * dpr]);
    }
    async function hold(count: number) {
      const gate = state.run.gateTick, tick = state.clock.tick, hp = rider.hp, pos = { ...rider.pos };
      const original = c.window();
      for (let i = 1; i <= count; i++) {
        frame();
        if (rotate) await game.draw();
        expect([state.run.gateTick, state.clock.tick, state.run.frozen, rider.hp, rider.pos, attack()])
          .toEqual([gate + i, tick, true, hp, pos, armed]);
        expect(c.window()).toBe(original);
      }
    }
    const drawn = (part: 'inside' | 'disc') => game.stick().drawn.filter(d => d.part === part);
    const checkAim = (x: number, y: number, dir: { x: number; y: number } | null) => {
      const scale = win.devicePixelRatio;
      const anchor = drawn('inside')[1]!, finger = drawn('disc')[1]!;
      expect(steer()).toEqual([1000, 0]);
      expect(drawn('disc')).toHaveLength(2);
      expect.soft([anchor.x, anchor.y]).toEqual([960 * scale, 384 * scale]);
      expect.soft(finger.x).toBeCloseTo(x * scale, 6);
      expect.soft(finger.y).toBeCloseTo(y * scale, 6);
      if (dir === null) expect.soft(face()).toEqual([null, null]);
      else {
        expect.soft(rider.faceTold).toBe(-1);
        expect.soft(rider.faceToldDir?.x).toBeCloseTo(dir.x, 3);
        expect.soft(rider.faceToldDir?.y).toBeCloseTo(dir.y, 3);
      }
    };
    resize(stable ? 1008 : 1024, 768, stable ? 1 : 1.125);
    if (!queued) await hold(3);
    if (route !== 'no move') send('move', 3, diagonal ? 936 : 959, diagonal ? 402 : 384);
    if (released) send(route === 'up' ? 'up' : 'cancel', 3, 959, 384);
    if (again) resize(rotate ? 768 : 1000, rotate ? 1024 : 768, 1);
    const tick = state.clock.tick;
    await hold(again ? 12 : 9);
    frame();
    if (rotate) {
      await game.draw();
      expect([c.turnsLaid(), !!state.run.pause, game.stick().middle, drawn('disc').length])
        .toEqual([turns + 1, true, null, 0]);
      return;
    }
    live();
    expect([state.clock.tick, state.run.frozen, c.window().deviceScale, c.turnsLaid()])
      .toEqual([tick + 1, false, win.devicePixelRatio, turns]);
    console.log(route, JSON.stringify({ gate: state.run.gateTick, tick: state.clock.tick, face: face(),
      steer: steer(), marks: drawn('disc').map(d => [d.x, d.y]), attack: attack(), locked, messages: messages() }));
    if (released) {
      send('move', 3, 920, 384);
      frame();
      expect([face(), drawn('disc').length, steer()]).toEqual([[null, null], 1, [1000, 0]]);
      return;
    }
    const left = { x: -1, y: 0 };
    const expected = prior ? left : diagonal ? { x: -0.8, y: 0.6 } : null;
    checkAim(diagonal ? 936 : route === 'no move' ? 960 : 959, diagonal ? 402 : 384, expected);
    if (route === 'two fits') {
      resize(1000, 768, 1);
      await hold(12);
      frame();
      live();
      checkAim(959, 384, null);
    }
    send('move', 3, 958, 384);
    frame();
    checkAim(958, 384, expected);
    if (expected === null) expect.soft(messages()).toEqual([]);
    send('move', 3, 940, 384);
    frame();
    checkAim(940, 384, left);
    if (expected === null) expect.soft(messages()).toHaveLength(1);
    if (route === 'return') {
      expect([sword.item, attack(), sword.own['faced']]).toEqual(['greatsword', armed, locked]);
      expect(locked).toEqual([0, 0]);
      for (let i = 0; i < 180 && attack() === armed; ++i) frame();
      expect(attack()).not.toEqual(armed);
      expect(sword.own['faced']).toEqual([Math.PI]);
    }
    send('up', 3, 940, 384);
    frame();
    expect([face(), steer(), drawn('disc').length]).toEqual([[null, null], [1000, 0], 1]);
    send('up', 2, 260, 620);
    frame();
    expect([steer(), drawn('disc').length]).toEqual([[0, 0], 0]);
  } finally {
    game.destroy();
    sink.shown = sink.held = null;
    vi.unstubAllGlobals();
  }
});
