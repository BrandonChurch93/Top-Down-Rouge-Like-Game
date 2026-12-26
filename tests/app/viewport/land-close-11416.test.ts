// Clock and I/O boundaries from ride-last-bar. A door may settle after
// disposal. The real press, WorldBoot, core, run counter and save stay live.
import '../../ui/fit/limit-loop';
import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../../src/app/save/index';
import type { Composed } from '../../../src/ui/compose';
import { TRY_AGAIN } from '../../../src/ui/land-refused';
const ride = 'menu.title.ride';
const io = vi.hoisted(() => ({
  events: [] as string[], early: false, missing: false,
  load: (): Promise<boolean> => Promise.resolve(true),
  shorten: (): Promise<void> => Promise.resolve(),
}));
const pictures = vi.hoisted(() => new Set<string>());
const sink = vi.hoisted(() => ({ shown: null as Composed | null, rendered: null as Composed | null }));
vi.mock('../../../src/core/renderer', () => ({
  createStage: async () => ({
    renderer: { resize() {}, render() { sink.rendered = sink.shown; }, destroy() {} },
    context: { lost: () => false, losses: () => 0, onChange() {} },
    gl: { isContextLost: () => false },
  }),
  finish() {},
}));
vi.mock('../../../src/app/world', async load => {
  const real = await load<typeof import('../../../src/app/world')>();
  return { ...real, WorldBoot: class extends real.WorldBoot {
    constructor() {
      super(() => ({ ready: Promise.resolve(true), enter: async (_level, _shown, state) => {
        io.events.push(state ? 'run' : 'ask');
        return state ? true : io.load();
      }, missing: () => io.missing ? ['land'] : [], leave() {}, faults: () => [] }));
    }
  } };
});
vi.mock('../../../src/app/scene', async () => {
  const { Container } = await import('pixi.js');
  return { createLevelScene: () => ({ root: new Container(), setReduceMotion() {}, reset() { io.events.push('reset'); }, tick() {},
    resize() {}, draw() {}, destroy() {} }) };
});
vi.mock('../../../src/ui/paint', async () => {
  const { Container } = await import('pixi.js');
  const { Texture } = await import('pixi.js');
  const { COMMITTED } = await import('../../../src/ui/kit-register');
  return {
    committedKit: () => {
      let whole = false;
      return { register: COMMITTED, ready: Promise.resolve(), stamp: () => 0, face: () => 'Vollkorn',
        whole: () => whole, rest: async () => { whole = !io.early; },
        short: () => { io.events.push('short'); return io.shorten(); },
        ask: (address: string) => pictures.add(address),
        texture: (address: string) => pictures.has(address) ? Texture.EMPTY : undefined, faults: () => [] };
    },
    ScreenPainter: class {
      root = new Container();
      guest() {}
      ahead() {}
      move() {}
      show(page: Composed | null) { sink.shown = page; }
      destroy() {}
    },
  };
});


afterEach(() => {
  vi.restoreAllMocks();
  pictures.clear();
  io.events.length = 0;
  io.missing = false;
  io.load = async () => true;
  io.shorten = async () => {};
  vi.unstubAllGlobals();
  sink.shown = sink.rendered = null;
});

function latch() {
  let open!: () => void;
  let fail!: (error: Error) => void;
  const wait = new Promise<void>((resolve, reject) => { open = resolve; fail = reject; });
  return { wait, open, fail };
}

const drain = () => new Promise<void>(resolve => setImmediate(resolve));

async function title(early = false) {
  io.early = early;
  vi.stubGlobal('navigator', { userAgent: '', getGamepads: () => [] });
  const { WorldBoot } = await import('../../../src/app/world');
  // Observe completion of the real door and the real jobs beside it.
  const asks = vi.spyOn(WorldBoot.prototype, 'ask');
  const begins = vi.spyOn(WorldBoot.prototype, 'begin');
  const { createAppGame } = await import('../../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 1920, innerHeight: 1080, devicePixelRatio: 1,
    matchMedia: (query: string) => Object.assign(new EventTarget(), { matches: query === '(pointer: fine)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: 1920, height: 1080, style: {}, clientWidth: 1920,
    clientHeight: 1080, isConnected: true, hidden: false, checkVisibility: () => true,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 1920, height: 1080 }) });
  let next!: FrameRequestCallback, time = 0;
  vi.stubGlobal('window', win);
  vi.stubGlobal('document', doc);
  vi.stubGlobal('getComputedStyle', () => ({}));
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => { next = f; return 1; });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  const disk = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(disk) });
  await saves.open();
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: 'clock' }, saves);
  await game.ready;
  const c = game.core;
  const frame = () => {
    next(time += 40);
    expect(c.halted()).toBe(false);
  };
  await game.draw();
  frame();
  expect(game.screen().id).toBe('title');
  expect(game.kitParts()).toMatchObject({ first: true, whole: !early });
  const before = saves.rides();
  const count = c.store.runsStarted();
  const press = () => {
    for (const type of ['keydown', 'keyup']) {
      win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code: 'Enter', repeat: false, shiftKey: false }));
    }
    expect(c.asking()).toBe(true);
    frame();
    expect(game.taken()?.control).toBe(ride);
    expect(sink.rendered).not.toBeNull();
    expect(io.events).toEqual([]);
    frame();
  };
  const idle = () => {
    expect({ riding: c.state() !== null, count: c.store.runsStarted(), saved: saves.rides(),
      refused: c.refused(), resets: io.events.filter(e => e === 'reset').length, begins: begins.mock.calls.length })
      .toEqual({ riding: false, count, saved: before, refused: null, resets: 0, begins: 0 });
  };
  const started = () => {
    expect(c.state()).not.toBeNull();
    expect(c.asking()).toBe(false);
    expect(c.refused()).toBeNull();
    expect(c.store.runsStarted()).toBe(count + 1);
    expect(saves.rides()).toBe(before + 1);
    expect(io.events.filter(e => e === 'reset')).toHaveLength(1);
    expect(begins).toHaveBeenCalledTimes(1);
  };
  return { game, c, asks, frame, press, idle, started };
}

it.each(['success', 'missing', 'retry', 'live'])('clock Ride at the land door: %s', async mode => {
  const { game, c, asks, frame, press, idle, started } = await title();
  const gate = latch();
  io.missing = mode === 'missing' || mode === 'retry';
  io.load = async () => { await gate.wait; return !io.missing; };
  try {
    press();
    expect(io.events).toEqual(['ask']);
    expect(asks).toHaveBeenCalledTimes(1);
    await asks.mock.calls[0]![1];
    expect(c.asking()).toBe(true);
    idle();
    const closed = mode === 'success' || mode === 'missing';
    if (closed) game.destroy();
    gate.open();
    await asks.mock.results[0]!.value;
    await drain();
    if (closed) {
      idle();
      expect(io.events).toEqual(io.missing ? ['ask', 'ask'] : ['ask']);
      expect(c.asking()).toBe(true);
      return;
    }
    if (mode === 'retry') {
      expect(c.refused()).not.toBeNull();
      expect(io.events).toEqual(['ask', 'ask']);
      io.missing = false;
      expect(c.act(TRY_AGAIN)).toBe('screen');
      frame(); frame();
      await game.draw();
      expect(asks).toHaveBeenCalledTimes(2);
    }
    started();
  } finally {
    gate.open();
    game.destroy();
  }
});

it('does not open a land door after the closed page’s short kit arrives', async () => {
  const { game, press, idle } = await title(true);
  const kit = latch();
  io.shorten = () => kit.wait;
  try {
    press();
    expect(io.events).toEqual(['short']);
    game.destroy();
    kit.open();
    await drain();
    expect(io.events).toEqual(['short']);
    idle();
  } finally {
    kit.open();
    game.destroy();
  }
});

it.each(['loaded', 'rejected', 'newer press'])('early tool Ride: %s', async mode => {
  const { game, c, idle, started } = await title(true);
  const old = latch(), current = latch();
  io.shorten = () => old.wait;
  try {
    expect(game.pressControl(ride)).toBe(true);
    expect(io.events).toEqual(['short']);
    expect(c.asking()).toBe(true);
    idle();
    if (mode === 'newer press') {
      expect(c.act('back')).toBe('screen');
      io.shorten = () => current.wait;
      expect(game.pressControl(ride)).toBe(true);
      expect(io.events).toEqual(['short', 'short']);
    } else game.destroy();
    if (mode === 'rejected') old.fail(Error('kit unavailable'));
    else old.open();
    await drain();
    idle();
    expect(c.asking()).toBe(true);
    if (mode === 'newer press') {
      current.open();
      await game.draw();
      started();
    } else expect(io.events).toEqual(['short']);
  } finally {
    old.open();
    current.open();
    game.destroy();
  }
});
