// O1392 / LR515(h). A retry belongs to the window that asked for it, not
// necessarily the one the player now holds. Exercise the page's own retry
// clock and resize listener together; the core alone never asks again.
import '../../ui/fit/limit-loop';
import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../../src/app/save/index';
import { heldLayout, layoutPath } from '../../../src/ui/layouts';

// Clock host as in turn-11169: no GPU, but the renderer owns the backing.
vi.mock('../../../src/core/renderer', () => ({
  createStage: async (canvas: HTMLCanvasElement) => ({
    renderer: {
      screen: canvas, resolution: 1,
      resize(w: number, h: number) { canvas.width = w; canvas.height = h; },
      render() {}, destroy() {},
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
    committedKit: () => ({ register: COMMITTED, ready: Promise.resolve(), stamp: () => 0, face: () => 'Vollkorn',
      texture: () => undefined, faults: () => [] }),
    ScreenPainter: class {
      root = new Container();
      guest() {}
      ahead() {}
      move() {}
      show() {}
      destroy() {}
    },
  };
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

async function retry(turnBack: boolean) {
  vi.stubGlobal('navigator', { userAgent: '', getGamepads: () => [] });
  const { createAppGame } = await import('../../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 852, innerHeight: 393, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  class Canvas extends EventTarget {
    width = 852; height = 393; style = { width: '', height: '' };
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
  vi.stubGlobal('getComputedStyle', () => ({}));
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => { next = f; return 1; });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: 'clock' }, saves);
  const c = game.core;
  const frame = () => {
    next(time += 16.667);
    if (c.halted()) throw Error('Page halted');
  };
  const rotate = (innerWidth: number, innerHeight: number) => {
    Object.assign(win, { innerWidth, innerHeight });
    win.dispatchEvent(new Event('resize'));
  };
  let release!: () => void;
  const blocked = new Promise<void>(resolve => { release = resolve; });
  try {
    await game.ready;
    // Separate real files so neither case can inherit the other's warm cache.
    const pct = turnBack ? 125 : 100;
    game.setTextSize(pct);
    await saves.retry();
    await game.draw();
    frame();
    expect(game.screen().id).toBe('title');
    for (const type of ['keydown', 'keyup']) {
      win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code: 'Enter', repeat: false, shiftKey: false }));
    }
    for (let n = 0; n < 60 && !c.state()?.run.gateTick; n++) {
      frame();
      if (c.asking() || game.world().entering) await game.draw();
    }
    expect(c.state()?.run.gateTick).toBeGreaterThan(0);
    expect(c.layout().family).toBe('sideways_phone');
    expect(c.store.textSizePct()).toBe(pct);

    // Only the file request fails. Let layouts.ts evict the failed promise,
    // forms.ts pace the retry, and the real map deliver the file on release.
    const path = layoutPath('settings', 'group_display', 'upright_phone', pct);
    const map = (await import('../../../src/ui/layout-maps/map_settings')).default;
    const key = '.' + path;
    const original = map[key]!;
    expect(heldLayout(path)).toBeNull();
    const load = vi.spyOn(map, key).mockRejectedValueOnce(Error('layout unavailable'))
      .mockImplementationOnce(async () => { await blocked; return original(); });
    rotate(393, 852);
    await game.draw();
    expect(load).toHaveBeenCalledTimes(1);
    for (let n = 0; n < 90 && load.mock.calls.length < 2; n++) {
      frame();
      await Promise.resolve();
    }
    expect(load).toHaveBeenCalledTimes(2);
    expect(heldLayout(path)).toBeNull();
    const fallback = c.layout();
    expect([c.window().width, c.window().height, fallback.family, game.screen().id])
      .toEqual([393, 852, 'sideways_phone', 'pause']);
    const gate = c.state()!.run.gateTick;
    if (turnBack) rotate(852, 393);
    release();
    await game.draw();
    expect(heldLayout(path)).not.toBeNull();
    expect(c.layout()).toBe(fallback);
    const view = () => [c.window().width, c.window().height, c.layout().family, canvas.width, canvas.height];
    const expected = turnBack ? [852, 393, 'sideways_phone', 852, 393] : [393, 852, 'upright_phone', 393, 852];
    // The old family stands for the full 200 ms. Also look past another
    // rest: a delayed stale turn must not displace the settled window.
    for (let n = 0; n < 12; n++) { frame(); expect(c.layout()).toBe(fallback); }
    frame();
    expect(c.state()!.run.gateTick).toBe(gate + 13);
    const settled = view();
    for (let n = 0; n < 15; n++) frame();
    expect(game.screen().id).toBe('pause');
    expect(c.state()!.run.frozen).toBeFalsy();
    const later = view();
    console.log({ turnBack, gate, settled, later });
    expect({ settled, later }).toEqual({ settled: expected, later: expected });
  } finally {
    release();
    game.destroy();
  }
}

it('restores the upright family when its retry arrives without a newer turn', () => retry(false));
it('keeps the newer sideways destination when the upright retry arrives during its rest', () => retry(true));
