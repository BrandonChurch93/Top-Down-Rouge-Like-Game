// Clock host as in ride-last-bar. Unlike a driven draw (which drains pending),
// the page must lay the new Title while the original request is still in flight.
import '../../ui/fit/limit-loop';
import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../../src/app/save/index';
import type { Composed } from '../../../src/ui/compose';
import type { Family } from '../../../src/ui/window-rule';

const sink = vi.hoisted(() => ({ shown: null as Composed | null, titles: [] as number[][], size: [0, 0], rest: 0 }));
vi.mock('../../../src/core/renderer', () => ({
  createStage: async () => ({
    renderer: {
      resize(w: number, h: number) { sink.size = [w, h]; },
      render() {
        const ride = sink.shown?.controls.filter(c => c.id === 'menu.title.ride' && c.enabled && !c.unseen);
        if (ride?.length) sink.titles.push([...sink.size, ride.length]);
      },
      destroy() {},
    },
    context: { lost: () => false, losses: () => 0, onChange() {} },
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
vi.mock('../../../src/ui/paint', async () => {
  const { Container } = await import('pixi.js');
  const { COMMITTED } = await import('../../../src/ui/kit-register');
  return {
    committedKit: () => {
      let whole = false;
      return { register: COMMITTED, ready: Promise.resolve(), stamp: () => 0, face: () => 'Vollkorn',
        whole: () => whole, rest: async () => { sink.rest++; whole = true; },
        texture: () => undefined, faults: () => [] };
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
  vi.unstubAllGlobals();
  sink.shown = null;
  sink.titles.length = sink.rest = 0;
});

function latch() {
  let open!: () => void;
  let fail!: (error: Error) => void;
  const wait = new Promise<void>((resolve, reject) => { open = resolve; fail = reject; });
  return { wait, open, fail };
}

const a = 'ipad', b = 'upright_phone';
const sizes = { ipad: [1024, 768], upright_phone: [390, 844] };

it.each(['Ride', 'tool', 'pending', 'return', 'backoff', 'late failure', 'dispose', 'same family'])(
  'cold clock Title: %s', async mode => {
  vi.stubGlobal('navigator', { userAgent: '', getGamepads: () => [] });
  // SSR eagerly supplies bars. At that I/O boundary only, gate each batch,
  // reading real files and keeping readiness local to this cold page.
  const hud = await import('../../../src/ui/hud-top');
  const { layoutsOf, layoutPath, loadLayoutPath } = await import('../../../src/ui/layouts');
  const held = new Set<string>();
  const requests: { family: Family; pct: number; files: string[]; gate: ReturnType<typeof latch>; done: Promise<void> }[] = [];
  vi.spyOn(hud, 'barsHeld').mockImplementation((family, pct) => held.has(family + pct));
  vi.spyOn(hud, 'holdBars').mockImplementation((family, pct) => {
    const files = layoutsOf(['boss_bar', 'hud'], family, pct)
      .filter(([id, moment]) => id === 'boss_bar' ? moment.startsWith('bar_') : moment === 'hud_wave')
      .map(([id, moment]) => layoutPath(id, moment, family, pct));
    const gate = latch();
    const done = gate.wait.then(async () => {
      await Promise.all(files.map(path => loadLayoutPath(path)));
      held.add(family + pct);
    });
    requests.push({ family, pct, files, gate, done });
    return done;
  });
  const all = latch();
  let complete = false;
  const behind = vi.spyOn(hud, 'holdAllBars').mockImplementation(async () => {
    await all.wait;
    complete = true;
  });
  vi.spyOn(hud, 'allBarsHeld').mockImplementation(() => complete);
  const measure = hud.windowView;
  const view = vi.spyOn(hud, 'windowView').mockImplementation((win, lay, data, pct, kind) => {
    if (!held.has(lay.family + pct)) throw Error('measured combat before the current HUD arrived');
    return measure(win, lay, data, pct, kind);
  });
  const keys = () => requests.map(r => r.family);
  const reply = async (i: number, ok: boolean) => {
    const { gate, done } = requests[i]!;
    if (ok) { gate.open(); await done; }
    else { gate.fail(Error('unavailable')); await expect(done).rejects.toThrow('unavailable'); }
    await Promise.resolve();
  };
  const { createAppGame } = await import('../../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 1024, innerHeight: 768, devicePixelRatio: 1,
    matchMedia: (query: string) => Object.assign(new EventTarget(), { matches: query === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: 1024, height: 768, style: {}, clientWidth: 1024,
    clientHeight: 768, isConnected: true, hidden: false, checkVisibility: () => true,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 1024, height: 768 }) });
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

  let disposed = false;
  try {
    await game.ready;
    const frame = (n = 1) => {
      for (let i = 0; i < n; i++) next(time += 40);
      expect(game.core.halted()).toBe(false);
    };
    const resize = (family: keyof typeof sizes, extra = 0) => {
      const [w, h] = sizes[family];
      win.innerWidth = w + extra;
      win.innerHeight = h;
      win.dispatchEvent(new Event('resize'));
      expect(game.core.layout().family).toBe(family);
      frame();
    };
    const title = async (family: keyof typeof sizes) => {
      // Wait only for Title's own files, never for the pending combat request.
      await vi.waitFor(() => {
        frame();
        expect(sink.titles.at(-1)).toEqual([...sizes[family], 1]);
      }, { interval: 10, timeout: 10000 });
      frame(3);
      expect(behind).toHaveBeenCalledTimes(1);
      expect(game.screen().id).toBe('title');
      expect(game.kitParts()).toMatchObject({ twoParts: true, first: true });
      expect(sink.rest).toBe(1);
      expect(view).not.toHaveBeenCalled();
      expect(game.core.state()).toBeNull();
    };
    frame();
    expect(game.core.layout().family).toBe(a);
    expect(game.core.store.textSizePct()).toBe(100);
    expect(keys()).toEqual([a]);
    expect(new Set(requests[0]!.files).size).toBe(11);
    await title(a);
    expect(held.size).toBe(0);
    if (mode === 'Ride' || mode === 'tool') {
      const rides = saves.rides();
      if (mode === 'Ride') {
        for (const type of ['keydown', 'keyup']) win.dispatchEvent(Object.assign(
          new Event(type, { cancelable: true }), { code: 'Enter', repeat: false, shiftKey: false }));
      } else {
        expect(game.pressControl('menu.title.ride')).toBe(true);
      }
      frame(4);
      expect(behind).toHaveBeenCalledTimes(2);
      expect(game.core.asking()).toBe(true);
      expect(game.core.wantedArt()).toMatchObject({ level: 'LA1.1', firstRun: true,
        loadout: { starter: 'greatsword', mount: 'mount_destrier' } });
      expect(game.core.wantedStart()).toBeNull();
      if (mode === 'Ride') expect(game.taken()?.control).toBe('menu.title.ride');
      expect(game.core.state()).toBeNull();
      expect(saves.rides()).toBe(rides);
      expect(view).not.toHaveBeenCalled();
      await reply(0, true);
      frame(3);
      expect(game.core.state()).toBeNull();
      expect(view).not.toHaveBeenCalled();
      all.open();
      await game.draw();
      frame();
      expect(game.core.asking()).toBe(false);
      expect(saves.rides()).toBe(rides + 1);
      expect(view).toHaveBeenCalled();
      expect(game.core.state()?.meta.start.view).toEqual(view.mock.results[0]!.value);
      expect(game.core.state()?.meta.start.view.hudTop).toBeGreaterThan(0);
      return;
    }
    if (mode === 'same family') {
      resize(a, 1);
      resize(a);
      frame(35);
      expect(keys()).toEqual([a]);
      await title(a);
      await reply(0, true);
      await title(a);
      return;
    }
    if (mode === 'backoff') await reply(0, false);
    resize(b);
    expect(keys()).toEqual([a, b]);
    expect(requests[1]!.pct).toBe(100);
    expect(new Set(requests[1]!.files).size).toBe(11);
    if (mode === 'dispose') {
      game.destroy();
      disposed = true;
      const draws = sink.titles.length;
      await reply(1, true);
      await reply(0, false);
      win.dispatchEvent(new Event('resize'));
      next(time += 40);
      expect(sink.titles).toHaveLength(draws);
      expect(view).not.toHaveBeenCalled();
      expect(keys()).toEqual([a, b]);
      return;
    }
    if (mode === 'return') {
      resize(a);
      await reply(1, true);
      frame(35);
      await title(a);
      expect(keys()).toEqual([a, b]);
      await reply(0, true);
      await title(a);
    } else if (mode === 'backoff') {
      // A's first delay ages even while B is current. B success cannot clear it.
      await reply(1, true);
      resize(a);
      frame(27);
      expect(keys()).toEqual([a, b]);
      frame();
      expect(keys()).toEqual([a, b, a]);
      await reply(2, false);
      frame(59);
      expect(keys()).toEqual([a, b, a]);
      frame();
      expect(keys()).toEqual([a, b, a, a]);
      await reply(3, true);
      await title(a);
    } else if (mode === 'late failure') {
      await reply(1, false);
      frame(20);
      await reply(0, false);
      frame(9);
      expect(keys()).toEqual([a, b]);
      frame();
      expect(keys()).toEqual([a, b, b]);
      await reply(2, true);
      await title(b);
    } else {
      frame(35);
      await title(b);
      expect(keys()).toEqual([a, b]);
      await reply(1, true);
      await title(b);
      await reply(0, true);
      frame(3);
      expect(sink.titles.at(-1)).toEqual([...sizes[b], 1]);
      expect(sink.rest).toBe(1);
      expect(keys()).toEqual([a, b]);
    }
  } finally {
    all.open();
    if (!disposed) game.destroy();
    for (const { gate } of requests) gate.open();
    await Promise.allSettled(requests.map(r => r.done));
  }
});
