// Observe the *screen* tree before a single promise can settle. The earlier
// result proof checks the stage transform, not the page inside it. As in
// turn-exit-11212 the renderer records targets separately from screen submits.
import '../../ui/fit/limit-loop';
import type { Container, Texture } from 'pixi.js';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../../src/app/save/index';
import { ticksOf } from '../../../src/sim/index';
import { FALL, RISE } from '../../../src/ui/binders/revive_prompt';
import { reviveSingle } from '../save/review-codes';
import type { Composed } from '../../../src/ui/compose';
import { handLimit, SEED } from '../helpers';
import { FIRST_WAIT } from '../../../src/app/forms';
import { heldLayout, layoutPath, loadLayout } from '../../../src/ui/layouts';

interface Layer { page: Composed; matrix: number[] }
interface Submit { pages: Layer[]; fields: number[][]; borrowed: boolean }
const sink = vi.hoisted(() => ({
  shown: null as Composed | null, frames: [] as Submit[], page: null as Container | null,
}));
vi.mock('../../../src/core/renderer', async () => {
  const { Container, Sprite } = await import('pixi.js');
  return { createStage: async (canvas: HTMLCanvasElement) => {
    const targets = new WeakSet<Texture>();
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
          if (target) { targets.add(target); return; }
          const view: Submit = { pages: [], fields: [], borrowed: false };
          function walk(node: Container) {
            if (!node.visible || !node.renderable || !node.alpha) return;
            const { a, b, c, d, tx, ty } = node.getGlobalTransform();
            const matrix = [a, b, c, d, tx, ty];
            if (node instanceof Sprite && targets.has(node.texture)) view.borrowed = true;
            if (node.label === 'field') view.fields.push(matrix);
            if (node.label === 'page' && sink.shown) {
              view.pages.push({ page: sink.shown, matrix });
              sink.page = node;
            }
            node.children.forEach(walk);
          }
          walk(container);
          sink.frames.push(view);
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

const identity = [1, 0, 0, 1, 0, 0];
const main = 'run.result.main_menu';
it('cold HUD retains the whole inert prompt at the death gate', () => run('cold'));
it('a newer inset window refits the original while its file is pending', () => run('newer'));
it('a failed file and its delayed retry keep the original fitted until release', () => run('retry'));
it('a warm HUD replaces the prompt immediately at native size', () => run('warm'));
it('without a turn the first death frame stays native', () => run('still'));
it('a turn on the last death frame fits the waiting HUD until Defeat loads', () => run('late'));

async function run(route: 'cold' | 'newer' | 'retry' | 'warm' | 'still' | 'late') {
  // The three cold HUD cases use separate files. The late Defeat case
  // uses a fourth family/size pair, with its HUD explicitly warmed.
  const pct = route === 'newer' ? 125 : route === 'retry' ? 150 : 100;
  const early = route !== 'still' && route !== 'late';
  const cold = early && route !== 'warm';
  sink.frames = [];
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 1024, innerHeight: 768, devicePixelRatio: 1,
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
  expect((await saves.changeAccount(draft => { draft.purchases.push(reviveSingle()); })).saved).toBe(true);
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: 'clock' }, saves);
  await game.ready;
  const c = game.core;
  function frame() {
    const n = sink.frames.length;
    next(time += 16.667);
    if (c.halted() || n === sink.frames.length) throw Error('Lost the live submit');
  }
  let pointerId = 0;
  const last = () => sink.frames.at(-1)!;
  function layer() {
    const view = last();
    expect(view.borrowed).toBe(false);
    expect(view.fields).toEqual([identity]);
    expect(view.pages).toHaveLength(1);
    expect([canvas.width, canvas.height, canvas.clientWidth, canvas.clientHeight])
      .toEqual([win.innerWidth, win.innerHeight, win.innerWidth, win.innerHeight]);
    const root = sink.page!;
    expect([root.scale.x, root.scale.y, root.x, root.y]).toEqual([1, 1, 0, 0]);
    return view.pages[0]!;
  }
  function tap(id: string) {
    const box = last().pages[0]?.page.controls.find(t => t.id === id && t.enabled && !t.unseen);
    if (!box) throw Error('Missing live control: ' + id);
    const { hit, drawn } = box;
    const [a, , , d, tx, ty] = last().pages[0]!.matrix;
    const clientX = (drawn.x + drawn.width / 2) * a + tx;
    const clientY = (drawn.y + drawn.height / 2) * d + ty;
    expect(clientX >= 0 && clientX < win.innerWidth && clientX >= hit.x*a+tx && clientX < (hit.x+hit.width)*a+tx).toBe(true);
    expect(clientY >= 0 && clientY < win.innerHeight && clientY >= hit.y*d+ty && clientY < (hit.y+hit.height)*d+ty).toBe(true);
    pointerId++;
    for (const down of [true, false]) {
      const e = Object.assign(new Event(down ? 'pointerdown' : 'pointerup', { cancelable: true }), {
        pointerId, pointerType: 'touch', isPrimary: true, button: 0, buttons: down ? 1 : 0, clientX, clientY,
      });
      Object.defineProperty(e, 'timeStamp', { value: time + (down ? 0.25 : 0.75) });
      (down ? canvas : win).dispatchEvent(e);
    }
  }
  function resize(innerWidth: number, innerHeight: number) {
    Object.assign(win, { innerWidth, innerHeight });
    win.dispatchEvent(new Event('resize'));
  }
  function held(previous: Composed, label: string) {
    const { page, matrix } = layer();
    expect(page.controls.map(t => [t.id, t.drawn])).toEqual(previous.controls.map(t => [t.id, t.drawn]));
    const { left, right, top, bottom } = c.window().insets;
    const w = win.innerWidth - left - right, h = win.innerHeight - top - bottom;
    // Source is the initial tablet, never the preceding physical bridge.
    const k = Math.min(1, w / 1024, h / 768);
    const expected = [k, 0, 0, k, left + (w - 1024*k)/2, top + (h - 768*k)/2];
    console.log(label, matrix, expected);
    expect.soft(matrix, label).toEqual(expected);
    for (const id of route === 'late' ? ['pause'] : [FALL, RISE]) {
      const r = page.controls.find(t => t.id === id && !t.unseen)!.drawn;
      const x = matrix[4] + matrix[0]*r.x, y = matrix[5] + matrix[3]*r.y;
      expect.soft(x >= left && y >= top && x + matrix[0]*r.width <= left+w && y + matrix[3]*r.height <= top+h, id).toBe(true);
      expect(game.placed(id)).toBeNull();
    }
  }
  function native(id: string) {
    const { page, matrix } = layer();
    expect(matrix).toEqual(identity);
    const ids = page.controls.filter(t => !t.unseen).map(t => t.id);
    expect(ids).not.toContain(FALL);
    expect(ids).not.toContain(RISE);
    expect(ids.filter(i => i === id)).toHaveLength(1);
  }
  let release!: () => void;
  const blocked = new Promise<void>(resolve => { release = resolve; });
  try {
    game.setTextSize(pct);
    await saves.retry();
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    tap('menu.title.ride');
    for (let i = 0; i < handLimit() && (c.state()?.clock.tick ?? 0) < 8; i++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
    }
    const state = c.state()!;
    expect(state.clock.tick).toBeGreaterThan(0);
    expect(state.meta.start.purchases.revive).toBe(true);
    // As in revive-guard-look, supply only the lethal loss of HP. The
    // purchased charge, prompt, guard, answer and end are the game's.
    state.rider.hp = 0;
    for (let i = 0; !state.run.overlay && i < handLimit(); i++) frame();
    expect(c.screen().id).toBe('revive_prompt');
    const prompt = state.run.overlay!;
    expect(prompt.kind).toBe('revive');
    for (let i = 0; state.run.gateTick < prompt.inputFrom && i < handLimit(); i++) frame();
    expect(state.run.gateTick).toBeGreaterThanOrEqual(prompt.inputFrom);
    await game.draw();
    frame();
    const path = layoutPath('hud', 'hud_wave', 'upright_phone', pct);
    if (cold) expect(heldLayout(path)).toBeNull();
    if (route === 'warm') await loadLayout('hud', 'hud_wave', 'upright_phone', pct);
    if (route === 'late') await loadLayout('hud', 'hud_wave', 'sideways_phone', pct);
    // Only the actual file request fails, as in turn-retry-11220.
    const map = (await import('../../../src/ui/layout-maps/map_hud')).default;
    const key = '.' + path, original = map[key]!;
    const load = route === 'retry' ? vi.spyOn(map, key).mockRejectedValueOnce(Error('unavailable'))
      .mockImplementationOnce(async () => { await blocked; return original(); }) : null;
    const originalPage = layer().page;
    const gate = state.run.gateTick;
    tap(FALL);
    if (early) resize(393, 852);
    frame();
    expect(c.state()).toBe(state);
    expect([state.run.end?.route, c.screen().id, c.sinceEnd(), c.windowPending()]).toEqual(['death', 'hud', 0, false]);
    if (cold) held(originalPage, 'before await');
    else native('pause');
    if (route === 'newer') {
      Object.assign(padding, { paddingLeft: '6', paddingRight: '10', paddingTop: '30', paddingBottom: '18' });
      resize(420, 900);
      frame();
      expect(c.window().insets).toEqual({ left: 6, right: 10, top: 30, bottom: 18 });
      held(originalPage, 'newer');
    }
    if (load) {
      await game.draw();
      expect(load).toHaveBeenCalledTimes(1);
      held(originalPage, 'failed');
      for (let i = 0; i < FIRST_WAIT + 5 && load.mock.calls.length < 2; i++) {
        frame();
        await Promise.resolve();
      }
      expect(load).toHaveBeenCalledTimes(2);
      expect(heldLayout(path)).toBeNull();
      held(originalPage, 'in flight');
      release();
    }
    await game.draw();
    native('pause');
    const left = ticksOf(c.data.number('death_moment_s')) - 1;
    for (let i = c.sinceEnd()!; i < left - 1; i++) {
      frame();
      expect(c.screen().id).toBe('hud');
      native('pause');
    }
    expect(c.sinceEnd()).toBe(left - 1);
    const hud = layer().page;
    if (route === 'late') {
      expect(heldLayout(layoutPath('defeat', 'defeat_standard', 'sideways_phone', pct))).toBeNull();
      resize(852, 393);
    }
    frame();
    expect([c.screen().id, c.sinceEnd()]).toEqual(['defeat', left]);
    if (route === 'late') held(hud, 'waiting for Defeat');
    await game.draw();
    native(main);
    expect(state.run.gateTick).toBe(gate + 1);
    for (let i = 0; i < handLimit() && c.ui().resultsRise; i++) {
      frame();
      native(main);
    }
    tap(main);
    frame();
    await game.draw();
    expect(c.screen().id).toBe('main_menu');
    expect(last().pages[0]!.matrix).toEqual(identity);
  } finally {
    release();
    vi.restoreAllMocks();
    game.destroy();
    sink.page = sink.shown = null;
    vi.unstubAllGlobals();
  }
}
