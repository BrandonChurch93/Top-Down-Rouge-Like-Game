// Unlike restart-begins, confirm before the window rest can finish. Observe
// the real page submissions and tap projected ink as in turn-exit-11212.
import { createCore } from '../../../src/app/core';
import type { Container, Texture } from 'pixi.js';
import '../../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves } from '../../../src/app/save/index';
import type { Composed } from '../../../src/ui/compose';
import { COMMITTED_FAULTS } from '../../../src/ui/kit-register';
import { handLimit, SEED } from '../helpers';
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

it.each(['tap', 'keys', 'turn again', 'cancel', 'no resize'])('Restart at a window change: %s', async route => {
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
    expect([c.windowPending(), c.window().width, c.window().height]).toEqual([true, 1024, 768]);
  }
  function key(code: string) {
    for (const type of ['keydown', 'keyup'])
      win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code, repeat: false, shiftKey: false }));
  }
  try {
    game.setTextSize(125);
    await saves.retry();
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    tap('menu.title.ride');
    for (let i = 0; i < handLimit(); i++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      if (c.screen().id === 'hud' && (c.state()?.clock.tick ?? 0) >= 8) break;
    }
    expect([c.screen().id, c.layout().family, c.window().touch, c.store.textSizePct()])
      .toEqual(['hud', 'ipad', true, 125]);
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
    if (route === 'keys' || route === 'cancel') {
      resize(393, 852);
      for (let i = 0; i < 4; i++) frame();
      expect([old.run.frozen, old.clock.tick, c.windowPending()]).toEqual([true, tick, true]);
      if (route === 'cancel') {
        key('Enter'); // opening focus is Cancel; do not shortcut the ordinary rest
        frame();
        await game.draw();
        for (let i = 5; i < 12; i++) frame();
        expect([c.screen().id, old.run.end, old.run.frozen, c.windowPending(), saves.rides()])
          .toEqual(['pause', null, true, true, rides]);
        frame();
        expect(c.state()).toBe(old);
        expect([old.run.frozen, c.windowPending(), c.window().width, c.turnsLaid(), saves.rides()])
          .toEqual([false, false, 393, turns + 1, rides]);
        return;
      }
      key('ArrowDown');
      expect(game.focus()).toBe(confirm);
      key('Enter');
    } else {
      tap(confirm);
      if (route !== 'no resize') resize(393, 852);
      if (route === 'turn again') resize(852, 393);
    }
    expect(c.state()).toBe(old);
    frame();
    expect([old.run.end?.route, old.clock.tick]).toEqual(['restart', tick]);
    const nextRide = c.state()!;
    expect(nextRide).not.toBe(old);
    expect(nextRide.meta.seed).not.toBe(old.meta.seed);
    const width = win.innerWidth, height = win.innerHeight;
    const fresh = createCore({ window: { ...c.window(), width, height }, seed: SEED });
    fresh.setTextSize(125);
    expect(fresh.act('menu.title.ride')).toBe('screen');
    fresh.step();
    const wanted = fresh.state()!;
    if (route !== 'no resize') {
      expect(wanted.meta.start.view).not.toEqual(old.meta.start.view);
      expect(wanted.meta.capRow.name).not.toBe(old.meta.capRow.name);
    }
    expect.soft(nextRide.meta.start).toEqual({ ...old.meta.start, firstRun: false, view: wanted.meta.start.view });
    expect.soft(nextRide.meta.capRow).toEqual(wanted.meta.capRow);
    expect.soft(nextRide.view.base).toEqual(wanted.view.base);
    await game.draw();
    frame();
    expect(c.screen().id).toBe('hud');
    const read = () => [c.window().width, c.window().height, c.layout().family, c.capRow(),
      c.windowPending(), last().backing, last().css, last().layers.map(l => [l.borrowed, ...l.matrix])];
    const target = [width, height, fresh.layout().family, fresh.capRow(), false,
      [width, height], [0, 0, width, height], [[false, 1, 0, 0, 1, 0, 0]]];
    const first = read();
    expect.soft(first).toEqual(target);
    // Let a full further rest pass unassisted. No stale turn, press, or second admission.
    for (let i = 0; i < 22; i++) frame();
    expect(c.state()).toBe(nextRide);
    expect(nextRide.clock.tick).toBeGreaterThanOrEqual(15);
    expect([c.screen().id, c.turnsLaid(), saves.rides(), nextRide.charges, nextRide.rider.reviveLeft,
      nextRide.build.weapons.map(s => s.item), nextRide.build.relics.map(s => s.item)])
      .toEqual(['hud', turns, rides + 1, wanted.charges, wanted.rider.reviveLeft,
        wanted.build.weapons.map(s => s.item), wanted.build.relics.map(s => s.item)]);
    expect.soft(read()).toEqual(target);
    expect.soft(nextRide.view.base).toEqual(wanted.view.base);
    const actions = () => c.replay()!.inputs.map(i => i.type).filter(t => !['face', 'steer', 'options'].includes(t));
    expect(actions()).toEqual([]);
    tap('pause');
    frame();
    await game.draw();
    await saves.retry();
    const saved = saves.run();
    console.log(route, JSON.stringify({ first, target, tap: c.screen().id, actions: actions(), rides: saves.rides() }));
    expect.soft([c.screen().id, actions()]).toEqual(['pause', ['pause']]);
    expect(Object.values(saves.account().receipts).map(r => r.route)).toEqual(['restart']);
    expect.soft(saved.kind === 'ready' && [saved.state.meta.seed, saved.state.meta.capRow.name, saved.state.run.pause?.stage])
      .toEqual([nextRide.meta.seed, fresh.capRow(), 'menu']);
  } finally {
    game.destroy();
    sink.shown = null;
    sink.pictures.length = 0;
    vi.unstubAllGlobals();
  }
});
