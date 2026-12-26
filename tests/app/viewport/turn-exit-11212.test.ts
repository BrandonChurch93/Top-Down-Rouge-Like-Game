// A fresh warning can still be cut off by the page (index.html:28–29).
// Follow the actual submit as in turn-11169, then press the projected ink.
// Neither the window change nor the observer sizes or fits the canvas.
import type { Container, Texture } from 'pixi.js';
import { words } from '../../../src/ui/words';
import '../../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves } from '../../../src/app/save/index';
import type { Composed } from '../../../src/ui/compose';
import { COMMITTED_FAULTS } from '../../../src/ui/kit-register';
import { handLimit, SEED } from '../helpers';
import type { Rect } from '../../../src/ui/window-rule';
import { watchContext } from '../../../src/core/context';
import { lastingStore } from '../save/kit';
import { browser, rules, within } from '../save/web';

const clean = (s: string) => s.replace(/[\s\u2060]/gu, '').toLowerCase();
function page({ controls, items }: Composed) {
  return { controls: controls.filter(t => !t.unseen),
    ink: items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0 && i.sizePx > 0
      ? [{ text: clean(i.text), rect: i.rect }] : []) };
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

const resume = 'run.pause.resume', leave = 'run.pause.leave', offer = 'menu.save.take_over';
const lost = 'run.ctrl.lost_resume', back = 'fault.back_title';

it.each(['controller', 'restore', 'fault', 'Leave to Main'])('turn exit on Pause: %s', async route => {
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
  function check(start: number, label: string, ids: string[], title?: string) {
    const draws = sink.pictures.slice(start);
    expect(draws.length).toBeGreaterThan(0);
    const w = win.innerWidth, h = win.innerHeight;
    const wrong = draws.find(p => p.css[0] || p.css[1] || p.css[2] !== w || p.css[3] !== h
      || p.backing[0] !== w || p.backing[1] !== h);
    // Keep collecting the actual Leave and Main results after a bad fit.
    expect.soft(wrong && [wrong.css, wrong.backing], label + ' CSS and backing vs ' + w + 'x' + h).toBeUndefined();
    const view = last();
    expect(view.layers).toHaveLength(1);
    const layer = view.layers[0]!;
    const boxes: [string, Rect][] = ids.map(id => [id, shown(id).drawn]);
    if (title) {
      const heading = layer.ui.ink.filter(i => i.text === clean(words(title)));
      expect(heading.length, title).toBeGreaterThan(0);
      for (const line of heading) boxes.push([title, project(view, layer, line.rect)]);
    }
    const clipped = boxes.filter(([, r]) => !(r.width > 0 && r.height > 0 && r.x >= 0 && r.y >= 0
      && r.x + r.width <= Math.min(w, canvas.clientWidth) && r.y + r.height <= Math.min(h, canvas.clientHeight)));
    expect.soft(clipped, label + ' cropped ink').toEqual([]);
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
    const state = c.state()!, tick = state.clock.tick, gate = state.run.gateTick, turns = c.turnsLaid();
    const before = sink.pictures.length;
    Object.assign(win, { innerWidth: 768, innerHeight: 1024 });
    win.dispatchEvent(new Event('resize'));
    frame();
    await game.draw(); // drain the cold portrait layouts, not a clock step
    expect(sink.pictures.length).toBeGreaterThan(before);
    expect(last().layers[0]?.borrowed).toBe(true);
    check(before, 'pending Pause', [resume, leave]);
    expect([state.run.frozen, state.run.gateTick, c.turnsLaid()]).toEqual([true, gate + 1, turns]);
    const start = sink.pictures.length;

    if (route === 'fault') {
      const fault = new Error('disconnect failed during the turn');
      const log = vi.spyOn(console, 'error').mockImplementation(() => {});
      try {
        const event = new Event('gamepaddisconnected');
        Object.defineProperty(event, 'gamepad', { get() { throw fault; } });
        win.dispatchEvent(event);
        expect(log.mock.calls).toEqual([[fault]]);
      } finally { log.mockRestore(); }
      expect(c.screen().id).toBe('ride_stopped');
      check(start, 'fault plate', [back], 'menu.fault.head');
      tap(back);
      expect(reload).toHaveBeenCalledTimes(1);
    } else if (route === 'restore') {
      canvas.dispatchEvent(new Event('webglcontextlost', { cancelable: true }));
      canvas.dispatchEvent(new Event('webglcontextrestored'));
      await game.draw();
      frame();
      expect([c.holding(), c.screen().id]).toEqual([true, 'pause']);
      check(start, 'restored Pause', [resume, 'run.pause.settings']);
      tap('run.pause.settings');
      expect([c.holding(), c.screen().id]).toEqual([false, 'settings']);
    } else if (route === 'controller') {
      c.setControllerLost(true);
      frame();
      await game.draw();
      expect(c.screen().id).toBe('controller_lost');
      check(start, 'Controller Lost', [lost], 'run.ctrl.lost_title');
      tap(lost);
      expect(c.screen().id).toBe('pause');
      const after = sink.pictures.length;
      for (let step = 3; step <= 12; step++) {
        frame();
        expect([c.turnsLaid(), state.run.frozen, c.screen().id]).toEqual([turns, true, 'pause']);
      }
      check(after, 'dismissed to Pause', [resume]);
      frame();
      await game.draw();
      expect([c.turnsLaid(), c.screen().id, state.clock.tick]).toEqual([turns + 1, 'pause', tick]);
      return;
    } else {
      const other = createSaves({ door: store.door(), rules, tabs: web.tab().tabs });
      await other.open();
      expect((await within(other.takeOver())).status).toBe('saved');
      frame();
      await game.draw();
      expect([c.saveStands(), c.screen().id, state.run.gateTick, c.turnsLaid()])
        .toEqual(['elsewhere', 'pause', gate + 2, turns]);
      check(start, 'read-only Pause', [offer, leave], 'menu.save.other_tab');
      shown(resume, false);
      shown('run.pause.restart', false);
      const leaving = sink.pictures.length;
      tap(leave);
      frame();
      await game.draw();
      expect([c.screen().id, c.state(), other.status()]).toEqual(['main_menu', null, 'saved']);
      check(leaving, 'first Main', [offer, 'settings'], 'menu.save.other_tab');
      // No more resize event. A departed ride cannot finish its relay.
      const menu = sink.pictures.length;
      for (let i = 0; i < 14; i++) frame();
      check(menu, 'standing Main', [offer, 'settings'], 'menu.save.other_tab');
      expect.soft([c.window().width, c.window().height], 'Main inherited the old window').toEqual([768, 1024]);
      tap('settings');
      expect(c.screen().id).toBe('settings');
    }
    expect([state.clock.tick, c.turnsLaid()]).toEqual([tick, turns]);
  } finally {
    game.destroy();
    sink.shown = null;
    sink.pictures.length = 0;
    vi.unstubAllGlobals();
  }
});
