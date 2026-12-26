// A page can be retired after the first fit, while its driven drawing is
// draining, or because its first submission failed. Keep the canvas alive:
// another page using it must not wake the old renderer on context return.
import '../../ui/fit/limit-loop';
import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../../src/app/save/index';
import { heldLayout, layoutPath } from '../../../src/ui/layouts';
import { PLATE_FORM } from '../../../src/ui/land-refused';

const sink = vi.hoisted(() => ({
  events: [] as string[], fault: null as Error | null, kit: null as (() => Promise<void>) | null,
}));

// As in first-fit-11227, leave createStage and the real watch on the canvas.
// Probe loss *inside* destroy as well: detaching after release is too late.
vi.mock('pixi.js', async load => {
  const pixi = await load<typeof import('pixi.js')>();
  class Headless extends pixi.WebGLRenderer {
    constructor() {
      super();
      this.config = { ...this.config, systems: [], renderPipes: [], renderPipeAdaptors: [] };
      Object.defineProperty(this, 'gl', { value: new WebGL2RenderingContext() });
    }
    override get canvas() { return this._initOptions.canvas as HTMLCanvasElement; }
    override resize(width: number, height: number) {
      sink.events.push('fit');
      Object.assign(this.canvas, { width, height });
    }
    override render() {
      sink.events.push('render');
      if (sink.fault) throw sink.fault;
    }
    override resetState() { sink.events.push('reset'); }
    override destroy() {
      const loss = new Event('webglcontextlost', { cancelable: true });
      this.canvas.dispatchEvent(loss);
      sink.events.push(loss.defaultPrevented ? 'closed while watched' : 'closed');
      // Do not leave a lost context masking a paint after disposal.
      this.canvas.dispatchEvent(new Event('webglcontextrestored'));
      super.destroy();
    }
  }
  return { ...pixi, WebGLRenderer: Headless };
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
  return { createLevelScene: () => ({ root: new Container(), setReduceMotion() {}, reset() {}, tick() {},
    resize() {}, draw() {}, destroy() { sink.events.push('scene'); } }) };
});
vi.mock('../../../src/ui/paint', async () => {
  const { Container } = await import('pixi.js');
  const { COMMITTED } = await import('../../../src/ui/kit-register');
  return {
    committedKit: () => ({ register: COMMITTED, get ready() { return sink.kit?.() ?? Promise.resolve(); },
      stamp: () => 0, face: () => 'Vollkorn', texture: () => undefined, faults: () => [] }),
    ScreenPainter: class {
      root = new Container();
      guest() {}
      ahead() {}
      move() {}
      show() {}
      destroy() { sink.events.push('painter'); }
    },
  };
});

function signal() {
  let send!: () => void;
  const wait = new Promise<void>(resolve => { send = resolve; });
  return { send, wait };
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  sink.events.length = 0;
  sink.fault = sink.kit = null;
});

it.each(['layout drain', 'kit wait', 'clock', 'failed submission'])(
  'retires the fitted page once: %s', async mode => {
    vi.stubGlobal('navigator', { userAgent: '' });
    const { createAppGame } = await import('../../../src/app/game');
    const win = Object.assign(new EventTarget(), { innerWidth: 1024, innerHeight: 768, devicePixelRatio: 1,
      matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
    const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
      documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
    const canvas = Object.assign(new EventTarget(), { width: 300, height: 150, style: {}, isConnected: true,
      clientWidth: 1024, clientHeight: 768, getBoundingClientRect: () => ({ left: 0, top: 0, width: 1024, height: 768 }) });
    const frames = new Set<FrameRequestCallback>();
    vi.stubGlobal('window', win);
    vi.stubGlobal('document', doc);
    vi.stubGlobal('getComputedStyle', () => ({}));
    vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => { frames.add(f); return 1; });
    vi.stubGlobal('cancelAnimationFrame', () => frames.clear());
    vi.stubGlobal('WebGL2RenderingContext', class { isContextLost() { return false; } });
    vi.stubGlobal('__composed', undefined);
    const saves = createSaves({ door: memoryDoor(new Map()) });
    await saves.open();
    const asked = signal(), release = signal();
    const drain = mode === 'layout drain', waiting = mode === 'kit wait';
    if (drain) {
      // This request starts in tendForms at paint(0), not in initial refresh.
      const path = layoutPath(PLATE_FORM.id, PLATE_FORM.moment, 'ipad', 100);
      expect(heldLayout(path)).toBeNull();
      const map = (await import('../../../src/ui/layout-maps/map_save_notices')).default;
      const key = '.' + path, original = map[key]!;
      vi.spyOn(map, key).mockImplementationOnce(async () => {
        asked.send();
        await release.wait;
        return original();
      });
    }
    if (waiting) sink.kit = () => { asked.send(); return release.wait; };
    if (mode === 'failed submission') sink.fault = new Error('first renderer submission failed');
    const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement,
      drive: drain || waiting ? 'driven' : 'clock' }, saves);
    const onLost = vi.spyOn(game.core, 'contextLost');
    try {
      if (drain || waiting) {
        await Promise.race([asked.wait, game.ready.then(() => { throw Error('missed startup wait'); })]);
        expect(sink.events).toEqual(drain ? ['fit', 'render'] : ['fit']);
        game.destroy();
        release.send();
        await game.ready;
      } else if (sink.fault) {
        await expect(game.ready).rejects.toBe(sink.fault);
      } else {
        await game.ready;
        expect(frames.size).toBe(1);
        game.destroy();
      }
      const before = game.core.layout();
      win.innerWidth = 768;
      win.innerHeight = 1024;
      win.dispatchEvent(new Event('resize'));
      canvas.dispatchEvent(new Event('webglcontextrestored'));
      const loss = new Event('webglcontextlost', { cancelable: true });
      canvas.dispatchEvent(loss);
      canvas.dispatchEvent(new Event('webglcontextrestored'));
      expect.soft(game.core.layout()).toBe(before);
      expect.soft([loss.defaultPrevented, onLost.mock.calls.length, frames.size]).toEqual([false, 0, 0]);
      const expected = ['fit', ...(waiting ? [] : ['render']), 'scene', 'painter', 'closed'];
      expect.soft(sink.events).toEqual(expected);
      game.destroy();
      expect(sink.events).toEqual(expected);
    } finally {
      release.send();
    }
  });
