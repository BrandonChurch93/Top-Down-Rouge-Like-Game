// 043.1/7/10. The late turn in turn-cold-result-11312 drains the layout
// before another step. Here the clock outlives a complete rise before the
// actual Defeat file arrives. Inspect page submissions, not refresh calls.
import '../../ui/fit/limit-loop';
import type { Container, Texture } from 'pixi.js';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor, type Saves } from '../../../src/app/save/index';
import { createCore } from '../../../src/app/core';
import { ticksOf } from '../../../src/sim/index';
import { FALL } from '../../../src/ui/binders/revive_prompt';
import { reviveSingle } from '../save/review-codes';
import type { Composed } from '../../../src/ui/compose';
import { handLimit, SEED, toDefeat, windowOf } from '../helpers';
import { DIM_LAYER } from '../../../src/ui/compose';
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
it('cold Defeat starts at zero and settles from its first submit', () => run('ordinary'));
it('cold quiet Defeat starts at zero and fades without moving', () => run('quiet'));
it('warm Defeat answers on its first submit and waits whole on departure', () => run('warm'));

async function clockPage(quiet: boolean, saves: Saves) {
  sink.frames = [];
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 1024, innerHeight: 768, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' || (quiet && q === '(prefers-reduced-motion: reduce)') }) });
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
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: 'clock' }, saves);
  await game.ready;
  const c = game.core;
  function frame() {
    const n = sink.frames.length;
    next(time += 16.667);
    if (c.halted() || n === sink.frames.length) throw Error('Lost the live submit');
    expect(sink.frames.length).toBe(n + 1);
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
  function key(code: string) {
    for (const type of ['keydown', 'keyup'])
      win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code, repeat: false, shiftKey: false }));
  }
  return { game, c, frame, last, layer, tap, resize, key };
}

async function reopenDefeat() {
  const disk = new Map<string, string>();
  const first = createSaves({ door: memoryDoor(disk) });
  await first.open();
  // A replay: the chosen level differs from both the first seal and the next uncleared level.
  expect((await first.changeAccount(a => {
    a.clears.LA1 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    a.clears.LA2 = [1, 2, 3];
  })).saved).toBe(true);
  const ride = createCore({ window: windowOf('wide'), seed: SEED, saves: first, resultLeftOpen: true });
  ride.rideAt('LA2.3');
  ride.step();
  toDefeat(ride);
  await first.retry();
  const paid = first.account();
  expect(Object.keys(paid.receipts)).toHaveLength(1);

  const saves = createSaves({ door: memoryDoor(disk) });
  await saves.open();
  expect(saves.result()?.state.meta.start.level).toBe('LA2.3');
  return { saves, paid, ...await clockPage(false, saves) };
}

it('clock boot reopens a settled Defeat on its own land and accepts Main without paying twice', async () => {
  const { game, c, frame, layer, tap, saves, paid } = await reopenDefeat();
  try {
    await game.draw();
    frame();
    expect(c.screen().id).toBe('defeat');
    expect(game.world()).toMatchObject({ level: 'LA2.3', painted: true, entering: false });
    const settle = ticksOf(c.data.number('results_panel_s'));
    for (let n = 0; n <= settle; n++) frame();
    expect(layer().page.items.find(i => i.kind === 'rect' && i.piece?.part === 'panel.frame')?.alpha).toBe(1);
    tap(main);
    frame();
    expect([c.screen().id, c.state()]).toEqual(['main_menu', null]);
    await game.draw();
    frame();
    await saves.retry();
    expect(saves.result()).toBeNull();
    expect(saves.account().receipts).toEqual(paid.receipts);
    expect(saves.account().gold).toBe(paid.gold);
  } finally {
    game.destroy();
    sink.page = sink.shown = null;
    vi.unstubAllGlobals();
  }
});

it('Back from a reopened Retry focuses the replayed seal so Enter opens that Loadout again', async () => {
  const { game, c, frame, tap, key } = await reopenDefeat();
  async function show() {
    frame();
    await game.draw();
    frame();
  }
  try {
    await game.draw();
    frame();
    const settle = ticksOf(c.data.number('results_panel_s'));
    for (let n = 0; n <= settle; n++) frame();
    tap('run.result.retry');
    await show();
    expect(c.screen().id).toBe('loadout');
    expect(c.view()).toMatchObject({ level: 'LA2.3' });
    key('Escape');
    await show();
    expect(c.screen().id).toBe('land_view');
    expect(c.view()).toMatchObject({ land: 'LA2', level: 3 });
    expect(game.focus()).toBe('seal_3');
    key('Enter');
    await show();
    expect(c.screen().id).toBe('loadout');
    expect(c.view()).toMatchObject({ level: 'LA2.3' });
  } finally {
    game.destroy();
    sink.page = sink.shown = null;
    vi.unstubAllGlobals();
  }
});

async function run(route: 'ordinary' | 'quiet' | 'warm') {
  const quiet = route === 'quiet', cold = route !== 'warm';
  const pct = quiet ? 125 : cold ? 100 : 150;
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  expect((await saves.changeAccount(draft => { draft.purchases.push(reviveSingle()); })).saved).toBe(true);
  const { game, c, frame, last, layer, tap, resize, key } = await clockPage(quiet, saves);
  function read(page: Composed) {
    const panel = page.items.find(i => i.kind === 'rect' && i.piece?.part === 'panel.frame')!;
    const dim = page.items.find(i => i.kind === 'rect' && i[DIM_LAYER])!;
    return { y: panel.rect.y, panel: panel.alpha, dim: dim.alpha };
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
    expect(game.reduceMotion()).toBe(quiet);
    await loadLayout('hud', 'hud_wave', 'sideways_phone', pct);
    const destination = ['defeat', 'defeat_standard', 'sideways_phone', pct] as const;
    const path = layoutPath(...destination);
    const map = (await import('../../../src/ui/layout-maps/map_defeat')).default;
    const name = '.' + path, original = map[name]!;
    // bindEnded borrows both strips. A warm destination needs all three.
    async function strips() {
      await loadLayout('defeat', 'defeat_deed_lines_not_approved', 'sideways_phone', pct);
      await loadLayout('defeat', 'defeat_look_won_not_approved', 'sideways_phone', pct);
    }
    if (!cold) { await loadLayout(...destination); await strips(); }
    const load = vi.spyOn(map, name).mockImplementationOnce(async () => { await blocked; return original(); });
    const gate = state.run.gateTick;
    tap(FALL);
    frame();
    expect([state.run.end?.route, c.screen().id, c.sinceEnd()]).toEqual(['death', 'hud', 0]);
    await game.draw();
    const left = ticksOf(c.data.number('death_moment_s')) - 1;
    for (let i = 0; i < left - 1; i++) frame();
    expect([c.screen().id, c.sinceEnd()]).toEqual(['hud', left - 1]);
    expect(heldLayout(path) === null).toBe(cold);
    resize(852, 393);
    frame();
    expect([c.screen().id, c.sinceEnd()]).toEqual(['defeat', left]);
    const fade = ticksOf(c.data.number('results_reduce_motion_fade_s'));
    const settle = quiet ? fade : ticksOf(c.data.number('results_panel_s'));
    const ground = quiet ? fade : ticksOf(c.data.number('results_dim_s'));
    if (cold) {
      await vi.waitFor(() => expect(load).toHaveBeenCalledTimes(1));
      for (let i = 0; i <= settle + 3; i++) {
        if (i) frame();
        expect([c.screen().id, c.sinceEnd()]).toEqual(['defeat', left + i]);
        expect(heldLayout(path)).toBeNull();
        expect(layer().page.controls.some(b => b.id === 'pause')).toBe(true);
        expect(game.placed('pause')).toBeNull();
        expect(game.placed(main)).toBeNull();
        if (!i) key('Enter');
      }
      release();
      await loadLayout(...destination);
      expect(load).toHaveBeenCalledTimes(1);
      // With just the destination held the first binding asks for both
      // strips. Count this live submission too: still the inert HUD.
      frame();
      expect(layer().page.controls.some(b => b.id === 'pause')).toBe(true);
      expect(game.placed(main)).toBeNull();
      await strips();
      // A lookup may compose before the next RAF. It is not a submit.
      key('ArrowDown');
      frame();
    } else expect(load).not.toHaveBeenCalled();
    const first = c.sinceEnd()!;
    const ease = (n: number, length: number) => 1 - (1 - Math.min(n / length, 1)) ** 3;
    let previous = Infinity;
    for (let n = 0; n <= (cold ? settle + 1 : 0); n++) {
      if (n) frame();
      const { page, matrix } = layer();
      expect(matrix).toEqual(identity);
      expect(c.sinceEnd()).toBe(first + n);
      const control = page.controls.find(b => b.id === main && b.enabled && !b.unseen)!;
      expect(game.placed(main)).toMatchObject(control.drawn);
      if (cold) expect(page.controls.some(b => b.id === game.focus() && b.enabled && !b.unseen)).toBe(true);
      const { panel, dim, y } = read(page);
      expect([panel, dim], 'submit +' + n).toEqual([ease(n, settle), ease(n, ground)]);
      if (n) {
        if (quiet || n > settle) expect(y).toBe(previous);
        else expect(y).toBeLessThanOrEqual(previous);
        if (!quiet && n === 1) expect(y).toBeLessThan(previous);
      }
      previous = y;
    }
    expect(state.run.gateTick).toBe(gate + 1);
    tap(main);
    frame();
    expect([c.screen().id, c.state()]).toEqual(['main_menu', null]);
    if (!cold) {
      // O1928: once shown, a rising result left for a cold menu waits whole.
      for (let n = 0; n < 3; n++) {
        if (n) frame();
        const { panel, dim, y } = read(last().pages[0]!.page);
        expect([panel, dim]).toEqual([1, 1]);
        expect(y).toBeLessThan(previous);
        expect(game.placed(main)).toBeNull();
      }
    }
    await game.draw();
    frame();
    expect([c.screen().id, c.state(), saves.rides()]).toEqual(['main_menu', null, 1]);
  } finally {
    release();
    vi.restoreAllMocks();
    game.destroy();
    sink.page = sink.shown = null;
    vi.unstubAllGlobals();
  }
}
