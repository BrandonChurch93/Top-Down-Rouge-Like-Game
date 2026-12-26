// 043.1/7 and O1928. A layout requested by a key between frames is not
// a submitted result. Keep the result-rise-11420 host, including its
// purchased charge and lethal hit. Only input and asset timing vary.
import '../../ui/fit/limit-loop';
import type { Container, Texture } from 'pixi.js';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../../src/app/save/index';
import { ticksOf } from '../../../src/sim/index';
import { FALL } from '../../../src/ui/binders/revive_prompt';
import { reviveSingle } from '../save/review-codes';
import type { Composed } from '../../../src/ui/compose';
import { handLimit, SEED } from '../helpers';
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
it('a second turn before the first Defeat submit keeps the HUD and the full rise', () => run('ordinary'));
it('before the first submit the same turn preserves the quiet fade', () => run('quiet'));
it('after an actual warm submit the turn waits whole and never rewinds', () => run('warm'));

async function run(route: 'ordinary' | 'quiet' | 'warm') {
  const quiet = route === 'quiet', cold = route !== 'warm';
  const pct = quiet ? 125 : cold ? 100 : 150;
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
    const start = sink.frames.length;
    const results = () => sink.frames.slice(start).filter(f => f.pages.some(
      l => l.page.controls.some(b => b.id === main)));
    tap(FALL);
    frame();
    expect([state.run.end?.route, c.screen().id, c.sinceEnd()]).toEqual(['death', 'hud', 0]);
    await game.draw();
    const left = ticksOf(c.data.number('death_moment_s')) - 1;
    for (let i = 0; i < left - 1; i++) frame();
    expect([c.screen().id, c.sinceEnd()]).toEqual(['hud', left - 1]);
    expect(heldLayout(path) === null).toBe(cold);
    const hud = layer().page;
    const upright = ['defeat', 'defeat_standard', 'upright_phone', pct] as const;
    const pending = layoutPath(...upright);
    expect(heldLayout(pending)).toBeNull();
    resize(852, 393);
    frame();
    expect([c.screen().id, c.sinceEnd()]).toEqual(['defeat', left]);
    const fade = ticksOf(c.data.number('results_reduce_motion_fade_s'));
    const settle = quiet ? fade : ticksOf(c.data.number('results_panel_s'));
    const ground = quiet ? fade : ticksOf(c.data.number('results_dim_s'));
    if (cold) {
      await vi.waitFor(() => expect(load).toHaveBeenCalledTimes(1));
      expect(layer().page).toBe(hud);
      release();
      await loadLayout(...destination);
      frame(); // binding still needs the strips
      expect(layer().page).toBe(hud);
      await strips();
      expect(results()).toHaveLength(0);
      const count = sink.frames.length;
      // Unlike placed(), laid() and drawn() only read. Only the arrow
      // requests the new layout, with no draw or RAF in between.
      expect(game.laid()).toBe('hud/hud_wave');
      key('ArrowDown');
      expect(game.laid()).toBe('defeat/defeat_standard');
      expect(game.drawn('panel.frame').some(p => p.alpha === 0)).toBe(true);
      expect(sink.frames.length).toBe(count);
      expect(results()).toHaveLength(0);
    } else {
      expect(load).not.toHaveBeenCalled();
      expect(results()).toHaveLength(1);
      expect(read(layer().page)).toMatchObject({ panel: 0, dim: 0 });
    }

    const prior = c.sinceEnd()!;
    resize(393, 852);
    expect([c.layout().family, c.windowPending(), results().length])
      .toEqual(['upright_phone', false, cold ? 0 : 1]);
    frame();
    expect(c.sinceEnd()).toBe(prior + 1);
    expect(heldLayout(pending)).toBeNull();
    const waiting = layer();
    const interim = waiting.page === hud ? 'HUD' : read(waiting.page);
    console.log(route, 'second turn, waiting', interim, 'result submits', results().length);
    if (cold) {
      expect.soft(waiting.page === hud).toBe(true);
      expect.soft(results().length).toBe(0);
      // Still fit the initial tablet HUD, not the intervening lookup.
      const k = 393 / 1024;
      expect.soft(waiting.matrix).toEqual([k, 0, 0, k, 0, (852 - 768*k)/2]);
    } else expect(interim).toMatchObject({ panel: 1, dim: 1 });
    expect(game.placed(main)).toBeNull();
    expect(game.placed('pause')).toBeNull();
    await loadLayout(...upright);
    frame(); // ask for this family's strips too
    if (cold) expect.soft(layer().page === hud).toBe(true);
    await loadLayout('defeat', 'defeat_deed_lines_not_approved', 'upright_phone', pct);
    await loadLayout('defeat', 'defeat_look_won_not_approved', 'upright_phone', pct);
    frame();
    console.log(route, 'first native upright', read(layer().page), 'result submits', results().length);
    if (cold) expect.soft(results().length).toBe(1);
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
      const shares = cold ? [ease(n, settle), ease(n, ground)] : [1, 1];
      expect([panel, dim], 'first native upright +' + n).toEqual(shares);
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
