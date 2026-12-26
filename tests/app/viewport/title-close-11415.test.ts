// Unlike title-bars-11302 the clock cannot fall through an already whole kit.
import '../../ui/fit/limit-loop';
import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../../src/app/save/index';
import type { Composed } from '../../../src/ui/compose';

const sink = vi.hoisted(() => ({
  page: null as Composed | null, renders: 0, titles: 0, stops: 0, destroys: 0,
  fault: null as Error | null, pictures: Promise.resolve(), rest: 0,
}));
vi.mock('../../../src/core/renderer', () => ({
  createStage: async () => ({
    renderer: {
      resize() {},
      render() {
        if (sink.fault) throw sink.fault;
        sink.renders++;
        if (sink.page?.controls.some(c => c.id === 'menu.title.ride' && c.enabled && !c.unseen)) sink.titles++;
      },
      destroy() { sink.destroys++; },
    },
    context: { lost: () => false, losses: () => 0, onChange() {}, stop() { sink.stops++; } },
    gl: { isContextLost: () => false },
  }),
  finish() {},
}));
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
  return { createLevelScene: () => ({ root: new Container(), setReduceMotion() {}, reset() {}, tick() {},
    resize() {}, draw() {}, destroy() {} }) };
});
vi.mock('../../../src/ui/paint', async load => {
  const real = await load<typeof import('../../../src/ui/paint')>();
  const { Container } = await import('pixi.js');
  const { COMMITTED } = await import('../../../src/ui/kit-register');
  return { ...real,
    committedKit(...args: Parameters<typeof real.committedKit>) {
      const [family, behind, atHand, land, page] = args;
      // Real two-part readiness, but no GPU: the recording painter needs no
      // textures and the background fetches stay in flight through Title.
      const kit = real.kitOf(COMMITTED, {
        async load() { await sink.pictures; throw Error('offline'); }, async unload() {},
      }, undefined, family, behind, atHand, land, page);
      return { ...kit, rest() { sink.rest++; return kit.rest!(); } };
    },
    asksOf: () => [],
    ScreenPainter: class {
      root = new Container();
      guest() {}
      ahead() {}
      move() {}
      show(page: Composed | null) { sink.page = page; }
      destroy() {}
    },
  };
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  sink.page = sink.fault = null;
  sink.renders = sink.titles = sink.stops = sink.destroys = sink.rest = 0;
});

// Drain promise reactions without depending on a timeout to detect a stranded ready.
const drain = () => new Promise<void>(resolve => setImmediate(resolve));

it.each(['late success', 'late failure', 'live Title', 'before stage', 'failed submission'])(
  'clock ready at first Title: %s', async mode => {
  vi.stubGlobal('navigator', { userAgent: '', getGamepads: () => [] });
  const hud = await import('../../../src/ui/hud-top');
  const { createAppGame } = await import('../../../src/app/game');
  let release!: () => void, fail!: (error: Error) => void, held = false;
  const bars = new Promise<void>((resolve, reject) => {
    release = () => { held = true; resolve(); };
    fail = reject;
  });
  // SSR has the layouts eagerly. Delay the cold page's single batch at its I/O boundary.
  vi.spyOn(hud, 'barsHeld').mockImplementation(() => held);
  const request = vi.spyOn(hud, 'holdBars').mockReturnValue(bars);
  const behind = vi.spyOn(hud, 'holdAllBars');
  let finish!: () => void;
  sink.pictures = new Promise<void>(resolve => { finish = resolve; });
  const win = Object.assign(new EventTarget(), { innerWidth: 1024, innerHeight: 768, devicePixelRatio: 1,
    matchMedia: (query: string) => Object.assign(new EventTarget(), { matches: query === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: 1024, height: 768, style: {}, clientWidth: 1024,
    clientHeight: 768, isConnected: true, hidden: false, checkVisibility: () => true,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 1024, height: 768 }) });
  const frames = new Map<number, FrameRequestCallback>();
  let id = 0, time = 0;
  vi.stubGlobal('window', win);
  vi.stubGlobal('document', doc);
  vi.stubGlobal('getComputedStyle', () => ({}));
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => { frames.set(++id, f); return id; });
  vi.stubGlobal('cancelAnimationFrame', (key: number) => frames.delete(key));
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  if (mode === 'failed submission') sink.fault = Error('first render');
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: 'clock' }, saves);
  const answers: unknown[] = [];
  void game.ready.then(() => answers.push('fulfilled'), error => answers.push(error));
  try {
    if (mode === 'before stage') game.destroy();
    await drain();
    if (mode === 'before stage' || mode === 'failed submission') {
      expect(answers).toEqual([sink.fault ?? 'fulfilled']);
      expect([sink.stops, sink.destroys, sink.renders, frames.size]).toEqual([1, 1, 0, 0]);
      return;
    }
    expect(request).toHaveBeenCalledTimes(1);
    expect(game.kitParts()).toMatchObject({ twoParts: true, first: false, whole: false });
    expect([sink.rest, sink.titles, frames.size]).toEqual([0, 0, 1]);
    expect(answers).toEqual([]);
    if (mode === 'live Title') {
      release();
      await drain();
      expect(answers).toEqual([]);
      // Only the ordinary layout and word-width imports need real I/O turns.
      await vi.waitFor(() => {
        const frame = frames.get(id)!;
        frames.delete(id);
        frame(time += 40);
        expect(sink.titles).toBeGreaterThan(0);
      }, { interval: 10, timeout: 10000 });
      await drain();
      expect(game.kitParts()).toMatchObject({ first: true, whole: false });
      expect(sink.rest).toBe(1);
      expect(answers).toEqual(['fulfilled']);
      return;
    }
    const stale = frames.get(id)!;
    const rendered = sink.renders;
    game.destroy();
    await drain();
    const atClose = answers.slice();
    if (mode === 'late success') release();
    else fail(Error('late bars'));
    await drain();
    stale(40);
    await drain();
    expect([frames.size, sink.renders, sink.titles, sink.rest]).toEqual([0, rendered, 0, 0]);
    expect([sink.stops, sink.destroys]).toEqual([1, 1]);
    expect(game.kitParts()).toMatchObject({ first: false, whole: false });
    expect(behind).not.toHaveBeenCalled();
    expect({ atClose, afterBars: answers }).toEqual({ atClose: ['fulfilled'], afterBars: ['fulfilled'] });
  } finally {
    game.destroy();
    release();
    finish();
    await drain();
  }
});
