// A restart can adopt a cold family before the next resize. Unlike turn-restart-11292,
// the second event comes AFTER one clock callback, while a single file is still coming.
// Keep its clock host and measure the actual submitted controls, not a forced redraw.
import { heldLayout, layoutPath } from '../../../src/ui/layouts';
import { rideForms, roomForms } from '../../../src/app/forms';
import type { Container, Texture } from 'pixi.js';
import '../../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves } from '../../../src/app/save/index';
import type { Composed } from '../../../src/ui/compose';
import { COMMITTED_FAULTS } from '../../../src/ui/kit-register';
import { handLimit, SEED, windowOf } from '../helpers';
import type { Rect } from '../../../src/ui/window-rule';
import { watchContext } from '../../../src/core/context';
import { lastingStore } from '../save/kit';
import { browser, rules } from '../save/web';

function page({ controls }: Composed) {
  return { controls: controls.filter(t => !t.unseen) };
}
interface Layer { matrix: number[]; ui: ReturnType<typeof page>; borrowed: boolean }
interface Submit { css: number[]; backing: number[]; layers: Layer[] }
const sink = vi.hoisted(() => ({ shown: null as Composed | null, pictures: [] as Submit[] }));
vi.mock('../../../src/core/renderer', async () => {
  const { Container, Sprite } = await import('pixi.js');
  return { createStage: async (canvas: HTMLCanvasElement) => {
    const images = new Map<Texture, Layer[]>();
    const context = watchContext(canvas);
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
          const layers: Layer[] = [];
          const walk = (node: Container) => {
            if (!node.visible || !node.renderable || !node.alpha) return;
            const { a, b, c, d, tx, ty } = node.getGlobalTransform();
            const matrix = [a, b, c, d, tx, ty];
            if (node instanceof Sprite && images.has(node.texture)) {
              if (node.texture.destroyed || node.anchor.x || node.anchor.y) throw Error('Invalid source');
              for (const layer of images.get(node.texture)!) {
                const [u, v, w, z, x, y] = layer.matrix;
                layers.push({ ...layer, borrowed: true, matrix: [a*u+c*v, b*u+d*v, a*w+c*z, b*w+d*z, a*x+c*y+tx, b*x+d*y+ty] });
              }
            } else if (node.label === 'page' && sink.shown) {
              layers.push({ matrix, ui: page(sink.shown), borrowed: false });
            }
            node.children.forEach(walk);
          };
          walk(container);
          if (target) {
            images.set(target, structuredClone(layers));
          } else {
            const box = canvas.getBoundingClientRect();
            sink.pictures.push(structuredClone({ layers, css: [box.left, box.top, box.width, box.height],
              backing: [canvas.width, canvas.height] }));
          }
        },
        destroy() { context.stop(); },
      },
      context, gl: { isContextLost: context.lost },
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
    resize() {}, draw() {}, destroy() {},
  }) };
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

function project({ css, backing }: Submit, { matrix }: Layer, r: Rect): Rect {
  const [a, b, c, d, x, y] = matrix;
  if (a <= 0 || d <= 0 || b || c) throw Error('Not an upright page');
  const [left, top, width, height] = css;
  const sx = width / backing[0], sy = height / backing[1];
  return { x: left + (a * r.x + x) * sx, y: top + (d * r.y + y) * sy,
    width: a * r.width * sx, height: d * r.height * sy };
}

it('settles the warm return after Restart without waiting for the abandoned family', () => rideTurn('return'));
it('keeps Restart playable when a layout fails without turning back, then retries on the same ride', () => rideTurn('offline'));
it('retries Title Resume after turning to an unavailable layout during the land request', () => rideTurn('resume'));

async function rideTurn(route: 'return' | 'offline' | 'resume') {
  // Distinct sizes keep the destination file cold for each ride.
  const pct = route === 'resume' ? 100 : route === 'return' ? 125 : 150;
  expect(COMMITTED_FAULTS).toEqual([]);
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../../src/app/game');
  const reload = vi.fn();
  const win = Object.assign(new EventTarget(), { location: { reload }, innerWidth: 1024, innerHeight: 768, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const padding = { paddingLeft: '0', paddingTop: '0' };
  class Canvas extends EventTarget {
    width = 1024; height = 768; style = { width: '', height: '' };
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
  const store = lastingStore(), web = browser();
  const saves = createSaves({ door: store.door(), rules, tabs: web.tab().tabs });
  await saves.open();
  if (route === 'resume') {
    const { createCore } = await import('../../../src/app/core');
    const first = createCore({ window: windowOf('ipad'), saves, seed: SEED });
    first.act('menu.title.ride');
    for (let i = 0; i < 60; i++) first.step();
    const checkpoint = first.away()!;
    expect((await saves.leave(checkpoint.state, checkpoint.why)).saved).toBe(true);
  }
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: 'clock' }, saves);
  await game.ready;
  const c = game.core;

  const frame = () => {
    const n = sink.pictures.length;
    next(time += 16.667);
    if (c.halted() || sink.pictures.length === n) throw new Error('Lost the live submit');
  };
  const last = () => sink.pictures.at(-1)!;
  function shown(id: string, enabled = true) {
    const picture = last();
    expect(picture.layers).toHaveLength(1);
    const layer = picture.layers[0]!;
    expect(layer.ui.controls.filter(t => t.id === id).map(t => t.enabled), id).toEqual([enabled]);
    const control = layer.ui.controls.find(t => t.id === id)!;
    return { drawn: project(picture, layer, control.drawn), hit: project(picture, layer, control.hit) };
  }
  let pointerId = 0;
  function tap(id: string) {
    const { drawn, hit } = shown(id);
    // Never send an event from clipped coordinates. On a broken page a
    // remaining sliver can still be tapped, but the full-box check fails.
    const left = Math.max(0, drawn.x, hit.x), top = Math.max(0, drawn.y, hit.y);
    const right = Math.min(win.innerWidth, canvas.clientWidth, drawn.x + drawn.width, hit.x + hit.width);
    const bottom = Math.min(win.innerHeight, canvas.clientHeight, drawn.y + drawn.height, hit.y + hit.height);
    expect(right > left && bottom > top, 'no visible touch target for ' + id).toBe(true);
    pointerId++;
    for (const down of [true, false]) {
      const event = Object.assign(new Event(down ? 'pointerdown' : 'pointerup', { cancelable: true }),
        { pointerId, pointerType: 'touch', isPrimary: true, button: 0, buttons: down ? 1 : 0,
          clientX: (left + right) / 2, clientY: (top + bottom) / 2 });
      Object.defineProperty(event, 'timeStamp', { value: time + (down ? 0.25 : 0.75) });
      (down ? canvas : win).dispatchEvent(event);
    }
  }
  function resize(innerWidth: number, innerHeight: number) {
    Object.assign(win, { innerWidth, innerHeight });
    win.dispatchEvent(new Event('resize'));
  }
  let release!: () => void;
  const blocked = new Promise<void>(resolve => { release = resolve; });
  try {
    game.setTextSize(pct);
    await saves.retry();
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    if (route === 'resume') {
      const parked = saves.run();
      if (parked.kind !== 'ready') throw Error(parked.kind);
      const { WorldBoot } = await import('../../../src/app/world');
      const ask = WorldBoot.prototype.ask;
      const land = vi.spyOn(WorldBoot.prototype, 'ask').mockImplementationOnce(function (this: InstanceType<typeof WorldBoot>, level, beside) {
        return ask.call(this, level, Promise.all([beside, blocked]));
      });
      const path = layoutPath('settings', 'group_display', 'upright_phone', pct);
      const map = (await import('../../../src/ui/layout-maps/map_settings')).default;
      const key = '.' + path, original = map[key]!;
      expect(heldLayout(path)).toBeNull();
      let offline = true;
      const load = vi.spyOn(map, key).mockImplementation(async () => {
        if (offline) throw new Error('offline');
        return original();
      });
      tap('menu.title.resume');
      for (let i = 0; i < 8 && !land.mock.calls.length; i++) frame();
      expect(land).toHaveBeenCalledTimes(1);
      resize(393, 852);
      frame();
      expect(c.layout().family).toBe('upright_phone');
      release();
      await game.draw();
      for (let i = 0; i < 40; i++) frame();
      expect(load).toHaveBeenCalled();
      expect(c.screen().id).toBe('land_refused');
      expect(c.state()).toBeNull();
      expect(saves.canResume()).toBe(true);
      offline = false;
      tap('land.try_again');
      for (let i = 0; i < 8; i++) frame();
      await game.draw();
      for (let i = 0; i < 40; i++) frame();
      expect(c.state()!.clock.wave).toBe(parked.state.clock.wave);
      tap('run.pause.resume');
      for (let i = 0; i < 60; i++) frame();
      expect(c.state()!.clock.wave).toBeGreaterThan(parked.state.clock.wave);
      expect(c.state()!.meta.seed).toBe(parked.state.meta.seed);
      await saves.retry();
      expect(saves.run()).toMatchObject({ kind: 'ready', runId: parked.runId });
      expect(saves.rides()).toBe(1);
      expect(saves.account().receipts).toEqual({});
      return;
    }
    tap('menu.title.ride');
    for (let i = 0; i < handLimit(); i++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      if (c.screen().id === 'hud' && (c.state()?.clock.tick ?? 0) >= 8) break;
    }
    expect([c.screen().id, c.layout().family, c.window().touch, c.store.textSizePct()])
      .toEqual(['hud', 'ipad', true, pct]);
    tap('pause');
    frame();
    await game.draw();
    frame();
    expect(c.screen().id).toBe('pause');
    tap('run.pause.restart');
    frame();
    await game.draw();
    frame();
    expect(c.screen().id).toBe('restart_confirm');
    const old = c.state()!, tick = old.clock.tick, turns = c.turnsLaid();
    const rides = saves.rides();
    expect(rides).toBe(1);
    const confirm = 'run.pause.restart_btn';
    shown(confirm);
    const path = layoutPath('settings', 'group_display', 'upright_phone', pct);
    const map = (await import('../../../src/ui/layout-maps/map_settings')).default;
    const key = '.' + path, original = map[key]!;
    expect(heldLayout(path)).toBeNull();
    let offline = route === 'offline';
    const load = vi.spyOn(map, key).mockImplementation(async () => {
      if (offline) throw new Error('offline');
      if (route === 'return') await blocked;
      return original();
    });
    tap(confirm);
    resize(393, 852);
    expect(c.windowPending()).toBe(true);
    frame();
    const ride = c.state()!;
    expect(ride).not.toBe(old);
    expect([old.run.end?.route, old.clock.tick, c.layout().family, c.windowPending(), ride.clock.tick,
      ride.run.gateTick, c.screen().id]).toEqual(['restart', tick, 'upright_phone', false, 0, 0, 'hud']);
    const cap = ride.meta.capRow.name;
    expect(cap).not.toBe(old.meta.capRow.name);
    if (route === 'offline') {
      await game.draw();
      for (let i = 0; i < 40; i++) frame();
      expect(heldLayout(path)).toBeNull();
      expect([c.screen().id, ride.clock.tick]).toEqual(['pause', 0]);
      tap('run.pause.resume');
      for (let i = 0; i < 60 && !ride.clock.tick; i++) frame();
      expect(ride.clock.tick).toBeGreaterThan(0);
      offline = false;
      for (let i = 0; i < 240 && !heldLayout(path); i++) { frame(); await Promise.resolve(); }
      await game.draw();
      for (let i = 0; i < 40; i++) frame();
      expect(heldLayout(path)).not.toBeNull();
      expect(c.layout().family).toBe('upright_phone');
      tap('run.pause.resume');
      for (let i = 0; i < 40; i++) frame();
      shown('pause');
      expect(c.state()).toBe(ride);
      await saves.retry();
      expect(saves.rides()).toBe(rides + 1);
      expect(Object.values(saves.account().receipts).map(r => r.route)).toEqual(['restart']);
      return;
    }
    resize(1024, 768);
    expect(c.windowPending()).toBe(true);

    // Let the ordinary imports settle without waiting on the page's entire pending set.
    const other = [
      ...rideForms('upright_phone', 125).map(([id, moment]) => layoutPath(id, moment, 'upright_phone', 125)),
      ...roomForms('upright_phone', 125).map(([id, moment]) => layoutPath(id, moment, 'upright_phone', 100)),
    ].filter(p => p !== path);
    await vi.waitFor(() => {
      expect(load).toHaveBeenCalledTimes(1);
      expect(other.filter(p => !heldLayout(p))).toEqual([]);
      expect(game.world().entering).toBe(false);
    }, { timeout: 5000 });
    const read = () => [c.windowPending(), c.window().width, c.window().height, c.layout().family,
      c.screen().id, !!ride.run.pause, ride.run.frozen, c.turnsLaid() - turns, ride.clock.tick,
      last().backing, last().css, last().layers.map(l => [l.borrowed, ...l.matrix]),
      last().layers.some(l => l.ui.controls.some(t => t.id === 'run.pause.resume'))];
    const settled = [false, 1024, 768, 'ipad', 'pause', true, false, 1, 0,
      [1024, 768], [0, 0, 1024, 768], [[false, 1, 0, 0, 1, 0, 0]], true];
    const gates: number[] = [];
    for (let i = 0; i < 40; i++) {
      frame();
      gates.push(ride.run.gateTick);
      expect(ride.clock.tick).toBe(0);
      if (i < 12) expect(c.windowPending()).toBe(true);
      if (ride.run.gateTick > 0 && ride.run.gateTick <= 12)
        expect([ride.run.frozen, c.windowPending(), c.screen().id]).toEqual([true, true, 'hud']);
    }
    expect(heldLayout(path)).toBeNull();
    const before = read();
    expect.soft(before, 'warm destination while the unused file is still in flight').toEqual(settled);
    expect.soft(gates.filter(n => n > 0 && n <= 12)).toEqual(Array.from({ length: 12 }, (_, i) => i + 1));

    // Release control: a late file neither causes nor supersedes the settled turn.
    release();
    await game.draw();
    expect(heldLayout(path)).not.toBeNull();
    for (let i = 0; i < 48; i++) frame();
    console.log(JSON.stringify({ before, gates, released: read() }));
    expect(read()).toEqual(settled);
    expect(load).toHaveBeenCalledTimes(1);
    tap('run.pause.resume');
    for (let i = 0; i < 160 && !ride.clock.tick; i++) frame();
    expect(ride.clock.tick).toBeGreaterThan(0);
    expect(c.state()).toBe(ride);
    expect([c.screen().id, c.windowPending(), ride.meta.capRow.name, saves.rides()])
      .toEqual(['hud', false, cap, rides + 1]);
    shown('pause');
  } finally {
    release();
    game.destroy();
    sink.shown = null;
    sink.pictures.length = 0;
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  }
}
