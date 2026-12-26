// A resize can be delivered while createStage is waiting for Pixi's browser extension.
// Compare the very first Title with the same viewport reached through a later resize.
// As in turn-11169, observe render submissions, not GPU pixels or physical timing.
import '../../ui/fit/limit-loop';
import { afterEach, expect, it, vi } from 'vitest';
import type { Container } from 'pixi.js';
import type { Composed } from '../../../src/ui/compose';
import { createSaves, memoryDoor } from '../../../src/app/save/index';

type Picture = { backing: number[]; css: number[]; ride: number[][] };
const sink = vi.hoisted(() => ({
  page: null as Composed | null, layer: null as Container | null, pictures: [] as Picture[],
  sizes: [] as number[][], closed: 0,
  waitKit: null as (() => Promise<void>) | null,
}));

// Leave createStage, the context watch and Pixi's actual init/extension await in place.
// Replace the GPU systems and drawing at the boundary, not the page sizing code.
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
      sink.sizes.push([width, height]);
      Object.assign(this.canvas, { width, height });
    }
    override destroy() { sink.closed++; super.destroy(); }
    override render(input: Container | { container: Container; target?: unknown }) {
      if ('target' in input && input.target) return;
      const root = input instanceof pixi.Container ? input : input.container;
      const visible = (node: Container): boolean => node.visible && node.renderable && node.alpha > 0
        && (node === sink.layer || node.children.some(visible));
      const ride = visible(root) ? (sink.page?.controls ?? []).flatMap(c => {
        if (c.id !== 'menu.title.ride' || !c.enabled || c.unseen) return [];
        const { x, y, width, height } = c.hit;
        return [[x, y, width, height]];
      }) : [];
      const { width, height, clientWidth, clientHeight } = this.canvas;
      sink.pictures.push({ backing: [width, height], css: [clientWidth, clientHeight], ride });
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
    resize() {}, draw() {}, destroy() {} }) };
});
vi.mock('../../../src/ui/paint', async () => {
  const { Container } = await import('pixi.js');
  const { COMMITTED } = await import('../../../src/ui/kit-register');
  return {
    committedKit: () => ({ register: COMMITTED, get ready() { return sink.waitKit?.() ?? Promise.resolve(); },
      stamp: () => 0, face: () => 'Vollkorn',
      texture: () => undefined, faults: () => [] }),
    ScreenPainter: class {
      root = sink.layer = new Container();
      guest() {}
      ahead() {}
      move() {}
      show(page: Composed | null) { sink.page = page; }
      destroy() {}
    },
  };
});

class Canvas extends EventTarget {
  width = 300; height = 150; style = { width: '', height: '' };
  isConnected = true; hidden = false;
  checkVisibility() { return true; }
  get clientWidth() { return parseFloat(this.style.width) || this.width; }
  get clientHeight() { return parseFloat(this.style.height) || this.height; }
  getBoundingClientRect() { return { left: 0, top: 0, width: this.clientWidth, height: this.clientHeight }; }
}

function signal() {
  let send!: () => void;
  const wait = new Promise<void>(resolve => { send = resolve; });
  return { send, wait };
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  sink.layer = sink.page = null;
  sink.waitKit = null;
  sink.pictures.length = 0;
  sink.sizes.length = sink.closed = 0;
});

it.each(['explicit window', 'follow page', 'inset only', 'unchanged', 'disposed', 'driven kit wait'])(
  'Title after a turn during stage init: %s', async mode => {
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../../src/app/game');
  const { browserExt } = await import('pixi.js');
  const a = [1024, 768] as const;
  const inset = mode === 'inset only' ? 48 : 0;
  const b = inset || mode === 'unchanged' ? a : [768, 1024] as const;
  const win = Object.assign(new EventTarget(), { innerWidth: a[0] as number, innerHeight: a[1] as number,
    devicePixelRatio: 1, matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = new Canvas();
  const added = vi.spyOn(win, 'addEventListener'), removed = vi.spyOn(win, 'removeEventListener');
  const registrations = () => added.mock.calls.filter(([type]) => type === 'resize').map(([, callback]) => callback);
  const padding = { paddingLeft: '0' };
  let next!: FrameRequestCallback, time = 0;
  vi.stubGlobal('window', win);
  vi.stubGlobal('document', doc);
  vi.stubGlobal('getComputedStyle', () => padding);
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => { next = f; return 1; });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  vi.stubGlobal('WebGL2RenderingContext', class {
    isContextLost() { return false; }
    finish() {}
    readPixels() {}
  });
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const entered = signal(), release = signal(), load = browserExt.load;
  vi.spyOn(browserExt, 'load').mockImplementationOnce(async () => {
    entered.send();
    await release.wait;
    await load();
  });
  const resize = ([w, h]: readonly number[], left = 0) => {
    padding.paddingLeft = String(left);
    win.innerWidth = w;
    win.innerHeight = h;
    win.dispatchEvent(new Event('resize'));
  };
  const fixed = mode === 'explicit window';
  const driven = mode === 'driven kit wait';
  const kitAsked = signal(), kitHeld = signal();
  if (driven) {
    vi.stubGlobal('__composed', undefined);
    sink.waitKit = () => { kitAsked.send(); return kitHeld.wait; };
  }
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: driven ? 'driven' : 'clock',
    ...(fixed ? { window: { width: a[0], height: a[1], touch: true } } : {}) }, saves);
  const dimensions = () => [game.core.window().width, game.core.window().height];
  const sample = () => {
    const picture = sink.pictures.at(-1)!;
    expect(game.core.halted()).toBe(false);
    expect(game.screen().id).toBe('title');
    expect(picture.ride).toHaveLength(1);
    return { ...picture, core: dimensions(), layout: [game.layout().widthPx, game.layout().heightPx],
      left: game.core.layout().insetsPx.left, safe: game.core.layout().safe.x };
  };
  let disposed = false;
  try {
    await Promise.race([entered.wait, game.ready.then(() => { throw Error('Stage bypassed the loader'); })]);
    expect(dimensions()).toEqual(a);
    expect(sink.pictures).toHaveLength(0);
    const original = game.core.layout();
    if (driven) {
      release.send();
      await Promise.race([kitAsked.wait, game.ready.then(() => { throw Error('No kit wait'); })]);
      expect(sink.sizes).toEqual([a]);
      expect(sink.pictures).toHaveLength(0);
    }
    if (mode !== 'unchanged') resize(b, inset);
    if (mode === 'disposed') {
      game.destroy();
      disposed = true;
      release.send();
      await game.ready;
      resize(a);
      expect([registrations(), sink.sizes, sink.pictures, sink.closed]).toEqual([[], [], [], 1]);
      return;
    }
    release.send();
    kitHeld.send();
    await game.ready;
    // Drain the real bar, title and text requests; keep any earlier submissions too.
    await game.draw();
    const first = sink.pictures[0]!;
    const title = sink.pictures.find(p => p.ride.length)!;
    const ready = sample();
    expect(registrations()).toHaveLength(1);
    const startup = driven ? [a, b] : [fixed ? a : b];
    expect(sink.sizes).toEqual(startup);
    if (fixed || mode === 'unchanged') expect(game.core.layout()).toBe(original);
    expect(ready.left).toBe(inset);
    if (inset) expect(ready.safe).toBeGreaterThanOrEqual(inset);
    const settled: ReturnType<typeof sample>[] = [];
    for (let i = 0; !driven && i < 30; i++) {
      const before = sink.pictures.length;
      next(time += 16.667);
      expect(sink.pictures.length).toBeGreaterThan(before);
      settled.push(sample());
    }
    // The comparison turn is only after all no-further-event observations are frozen.
    resize(a);
    await game.draw();
    const landscape = sample();
    resize(b, inset);
    await game.draw();
    const portrait = sample();
    expect(sink.sizes).toEqual(fixed ? [a] : [...startup, a, b]);
    console.log(mode, JSON.stringify({ first, title, ready, after30: settled.at(-1), landscape, portrait,
      unchangedFrames: settled.filter(p => JSON.stringify(p) === JSON.stringify(ready)).length }));
    expect(landscape.backing).toEqual(a);
    expect(portrait.core).toEqual(fixed ? a : b);
    expect(portrait.layout).toEqual(portrait.core);
    expect(portrait.backing).toEqual(portrait.core);
    expect(portrait.css).toEqual(fixed ? [768, 576] : b);
    if (fixed || mode === 'unchanged') expect(portrait.ride).toEqual(landscape.ride);
    else expect(portrait.ride).not.toEqual(landscape.ride);
    expect({ first: [first.backing, first.css], title, ready, mismatchedFrames:
      settled.filter(p => JSON.stringify(p) !== JSON.stringify(portrait)).length }).toEqual({
      first: [portrait.backing, portrait.css],
      title: { backing: portrait.backing, css: portrait.css, ride: portrait.ride },
      ready: portrait, mismatchedFrames: 0,
    });
    const last = game.core.layout(), sizes = sink.sizes.length;
    game.destroy();
    disposed = true;
    resize([900, 700]);
    expect(removed.mock.calls.filter(([type]) => type === 'resize').map(([, callback]) => callback)).toEqual(registrations());
    expect(game.core.layout()).toBe(last);
    expect([sink.sizes.length, sink.closed]).toEqual([sizes, 1]);
  } finally {
    release.send();
    kitHeld.send();
    if (!disposed) game.destroy();
  }
});
