// Resume forces the canvas size and skips the relay. Here the page clips a top-left
// block (index.html); renderer.resize alone owns the backing. Not a GPU pixel test.
import type { Container, Texture } from 'pixi.js';
import { words } from '../../../src/ui/words';
import '../../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../../src/app/save/index';
import type { Composed } from '../../../src/ui/compose';
import { COMMITTED_FAULTS } from '../../../src/ui/kit-register';
import { handLimit, SEED } from '../helpers';
import { FIRST_CARD, CARD_TOOLS } from '../../../src/ui/binders/teach_captions';
import type { Rect } from '../../../src/ui/window-rule';

interface Layer { kind: string; matrix: number[]; size: number[]; page?: ReturnType<typeof layout> }
interface Submit { css: number[]; backing: number[]; layers: Layer[] }
const sink = vi.hoisted(() => ({
  shown: null as Composed | null, rendered: null as Composed | null,
  pictures: [] as Submit[], captures: [] as Texture[], grounds: 0,
}));
vi.mock('../../../src/core/renderer', async () => {
  const { Container, Sprite } = await import('pixi.js');
  return { createStage: async (canvas: HTMLCanvasElement) => {
    const images = new Map<Texture, Layer[]>();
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
            const matrix = [a, b, c, d, tx, ty], size = [screen.width, screen.height];
            if (node instanceof Sprite && images.has(node.texture)) {
              if (node.texture.destroyed || node.anchor.x || node.anchor.y) throw Error('Invalid source');
              for (const layer of images.get(node.texture)!) {
                const [u, v, w, z, x, y] = layer.matrix;
                layers.push({ ...layer, matrix: [a*u+c*v, b*u+d*v, a*w+c*z, b*w+d*z, a*x+c*y+tx, b*x+d*y+ty] });
              }
            } else if (node.label === 'page' && sink.shown) {
              layers.push({ kind: 'ui', matrix, size, page: layout(sink.shown) });
              if (!target) sink.rendered = sink.shown;
            } else if (node.label === 'field') {
              layers.push({ kind: 'world', matrix, size });
            } else if (node.label?.startsWith('floor:')) {
              layers.push({ kind: 'ground', matrix, size: node.label.split(':').slice(1).map(Number) });
            }
            node.children.forEach(walk);
          };
          walk(container);
          if (target) {
            expect([target.width, target.height]).toEqual([screen.width, screen.height]);
            images.set(target, structuredClone(layers));
            sink.captures.push(target);
          } else {
            const box = canvas.getBoundingClientRect();
            sink.pictures.push(structuredClone({ layers, css: [box.left, box.top, box.width, box.height],
              backing: [canvas.width, canvas.height] }));
          }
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
    resize() {}, draw() {}, destroy() {},
    turnGround(w: number, h: number) {
      const root = new Container({ label: 'floor:' + w + ':' + h });
      sink.grounds++;
      return { root, drop() { sink.grounds--; root.destroy(); } };
    } }) };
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

const pair = [FIRST_CARD, CARD_TOOLS];
const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y && a.x + a.width <= b.x + b.width
  && a.y + a.height <= b.y + b.height;

const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();

const xywh = (r: Rect) => [r.x, r.y, r.width, r.height];

function layout({ controls, items }: Composed) {
  const pieces = (part: string) => items.flatMap(i =>
    i.kind !== 'text' && i.piece?.part === part && i.alpha > 0 ? [i] : []);
  const ink = (key: string) => items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
    && i.sizePx > 0 && clean(i.text) === clean(words(key)) ? [i] : []);
  const labels = ink('run.card.badge_new');
  const pips = (r: Rect) => pieces('pips').filter(i => inside(i.rect, r)).map(i => i.piece?.state);
  const faces = controls.filter(c => !c.unseen && c.id.startsWith('card:')).map(({ name, drawn: b }) => {
    const own = labels.filter(({ rect: r }) => r.x >= b.x && r.x + r.width <= b.x + b.width);
    const rim = own.filter(i => i.rect.y < b.y && i.rect.y + i.rect.height > b.y
      && !i.clip && (i.fit ?? 1) >= 1);
    return { name, box: xywh(b), rim: rim.length, interior: own.filter(i => inside(i.rect, b)).length, pips: pips(b) };
  });
  const tools = controls.filter(c => !c.unseen && c.id.startsWith('run.card.tool_'))
    .map(c => [c.id, ...xywh(c.drawn)]);
  const icons = items.flatMap(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part.startsWith('icon.tool.')
    ? [{ name: i.piece.part, box: xywh(i.rect), alpha: i.alpha }] : []);
  const plates = pieces('plate.lesson').filter(i => !i.clip || inside(i.rect, i.clip));
  const lessons = pair.flatMap(key => ink(key).flatMap(i => {
    const under = plates.filter(p => inside(i.rect, p.rect));
    return under.length === 1 && (!i.clip || inside(i.rect, i.clip))
      ? [{ key, panel: xywh(under[0]!.rect), line: xywh(i.rect) }] : [];
  }));
  const text = items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0 && i.sizePx > 0
    ? [{ word: clean(i.text), box: i.rect }] : []);
  const slots = pieces('slot.hud').map(i => i.rect);
  return structuredClone({ faces, total: labels.length, labels: labels.map(i => [...xywh(i.rect), i.alpha]),
    tools, icons, lessons, slots, text, rank: slots[1] ? pips(slots[1]) : [] });
}

it.each(['round trip', 'repeated + inset', 'small'])('submitted tablet during physical resize: %s', async route => {
  sink.pictures.length = sink.captures.length = 0;
  const calm = true;
  expect(COMMITTED_FAULTS).toEqual([]);
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 1024, innerHeight: 768, devicePixelRatio: 1,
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
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: 'clock' }, saves);
  await game.ready;
  const c = game.core;

  const frame = () => {
    const n = sink.pictures.length;
    next(time += 16.667);
    if (c.halted() || sink.pictures.length === n) throw new Error('Lost the live submit');
  };
  const find = (id: string) => {
    const matches = sink.rendered!.controls.filter(t => !t.unseen && t.id === id);
    if (matches.length !== 1 || !matches[0]!.enabled) throw new Error('Missing live target ' + id);
    return matches[0]!;
  };
  const down = new Map<number, { clientX: number; clientY: number; isPrimary: boolean }>();
  function send(pointerId: number, id?: string, locked?: Rect) {
    if (id) {
      const b = locked ?? find(id).hit;
      down.set(pointerId, { clientX: (b.x + b.width / 2) * canvas.clientWidth / canvas.width,
        clientY: (b.y + b.height / 2) * canvas.clientHeight / canvas.height, isPrimary: down.size === 0 });
    }
    const point = down.get(pointerId);
    if (!point) throw new Error('Lift without a down');
    const e = Object.assign(new Event(id ? 'pointerdown' : 'pointerup', { cancelable: true }),
      { pointerId, pointerType: 'touch', button: 0, buttons: id ? 1 : 0, ...point });
    Object.defineProperty(e, 'timeStamp', { value: time + 0.5 });
    (id ? canvas : win).dispatchEvent(e);
    if (!id) down.delete(pointerId);
    expect(c.halted()).toBe(false);
  }
  try {
    game.setTextSize(125);
    if (calm) c.setReduceMotion('on');
    await saves.retry();
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    expect([c.window().touch, c.window().deviceScale, c.layout().family, c.layout().pxPerUnit,
      c.store.textSizePct(), c.options().reduceMotion, c.flashing(), c.data.number('card_input_delay_s')])
      .toEqual([true, 1, 'ipad', 1, 125, calm, calm ? 'reduced' : 'on', 0.35]);
    send(1, 'menu.title.ride');
    send(1);
    for (let n = 0; n < handLimit(); n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      if (c.ui().handMoment?.name === 'rest') break;
    }
    const state = c.state()!, hand = state.run.overlay;
    if (hand?.kind !== 'hand') throw new Error('No earned hand');
    const who = () => (c.ui().lessonsSeen ?? []).filter(k => pair.includes(k));
    const clock = () => [state.clock.tick, state.run.gateTick];
    const before = structuredClone({ charges: state.charges, weapons: state.build.weapons, cards: state.stats.cards });
    const start = c.replay()!.inputs.length;
    const actions = () => c.replay()!.inputs.slice(start).filter(i => i.type === 'reroll' || i.type === 'pick');
    expect([state.clock.tick, hand.handNo, hand.op, hand.level, c.ui().handMoment?.name, c.ui().lesson?.device,
      c.handSubmittedPair(), who(), state.charges.reroll]).toEqual([621, 1, 1, 2, 'rest', 'touch', true, [], 1]);
    expect(state.run.gateTick).toBe(642);
    const reach = (gate: number) => {
      for (let n = 0; n < handLimit() && state.run.gateTick < gate; n++) frame();
      expect(clock()).toEqual([621, gate]);
    };
    reach(649);
    send(2, 'run.card.tool_reroll');
    frame();
    expect([actions(), state.charges]).toEqual([[], before.charges]);
    const charge = state.run.gateTick;
    send(2);
    frame();
    const spent = { ...before.charges, reroll: 0 }, paid = [{ type: 'reroll', tick: charge }];
    const unpicked = () => {
      expect(state.run.overlay).toBe(hand);
      expect([actions(), state.charges, state.build.weapons, state.stats.cards, who(), hand.handNo, hand.op,
        state.xp.handsShown]).toEqual([paid, spent, before.weapons, before.cards, [], 1, 2, 1]);
    };
    expect(charge).toBe(650);
    reach(684);
    unpicked();
    const latest = () => sink.pictures.at(-1)!;
    const page = latest().layers.find(l => l.kind === 'ui')!.page!;
    expect([page.total, page.faces.map(f => f.rim), page.lessons.map(l => l.key), page.slots.length])
      .toEqual([3, [1, 1, 1], pair, 12]);
    const turns = c.turnsLaid(), cards = hand.cards;
    expect(sink.captures).toHaveLength(0);
    const defects = new Map<string, number[]>();
    const check = (why: string, good: boolean) => {
      if (!good) defects.set(why, [...(defects.get(why) ?? []), state.run.gateTick]);
    };
    const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
    async function pending(w: number, h: number, steps: number, source: Submit, left = 0, top = 0) {
      const prior = c.layout(), old = c.window(), startGate = state.run.gateTick;
      const [width, height] = source.backing;
      const k = Math.min(1, (w-left)/width, (h-top)/height);
      const expected = [k, 0, 0, k, (left+w-width*k)/2, (top+h-height*k)/2];
      const original = source.layers.find(l => l.kind === 'ui')!.page!;
      let first = sink.pictures.length;
      Object.assign(win, { innerWidth: w, innerHeight: h });
      Object.assign(padding, { paddingLeft: String(left), paddingTop: String(top) });
      win.dispatchEvent(new Event('resize'));
      for (let step = 1; step <= steps; step++) {
        frame();
        await game.draw();
        expect(clock()).toEqual([621, startGate + step]);
        expect(c.layout()).toBe(prior);
        expect(c.window()).toBe(old);
        unpicked();
        for (const { css, backing, layers } of sink.pictures.slice(first)) {
          check('viewport ' + w, same(css, [0, 0, w, h]) && same(backing, [w, h]));
          const ui = layers.filter(l => l.kind === 'ui');
          check('single original page ' + w, ui.length === 1 && same(ui[0].page, original));
          check('ground ' + w, same(layers.map(l => l.kind), ['ground', 'world', 'ui'])
            && same(layers[0].size, [w, h]) && same(layers[0].matrix, [1, 0, 0, 1, 0, 0]));
          check('whole centered ' + w, layers.filter(l => l.kind !== 'ground').every(l =>
            same(l.size, [width, height]) && l.matrix.every((v, i) => Math.abs(v - expected[i]) < 1e-5)));
        }
        first = sink.pictures.length;
      }
    }
    async function settle(gate: number, count: number, pause: boolean) {
      frame();
      await game.draw();
      expect(clock()).toEqual([621, gate]);
      expect([c.turnsLaid(), !!state.run.pause, c.formRefused(), c.window().width, c.window().height])
        .toEqual([turns + count, pause, null, win.innerWidth, win.innerHeight]);
      expect(latest().backing).toEqual([win.innerWidth, win.innerHeight]);
      if (pause) expect(sink.rendered!.controls.some(t => !t.unseen && t.id === 'run.pause.resume')).toBe(true);
      expect(sink.grounds).toBe(0);
      expect(sink.captures.every(t => t.destroyed)).toBe(true);
      unpicked();
    }
    const source = latest();
    if (route === 'small') {
      await pending(1000, 768, 12, source);
      await settle(697, 0, false);
    } else if (route === 'repeated + inset') {
      await pending(800, 1000, 5, source);
      await pending(768, 1024, 12, source, 24, 16);
      await settle(702, 1, true);
    } else {
      send(3, 'card:0');
      await pending(768, 1024, 12, source);
      await settle(697, 1, true);
      reach(706);
      send(3);
      reach(708);
      unpicked();
      await pending(1024, 768, 12, latest());
      await settle(721, 2, true);
      reach(734);
      send(4, 'run.pause.resume');
      frame();
      send(4);
      for (let n = 0; n < 120 && state.run.pause; n++) frame();
      expect([state.run.pause, hand.inputFrom, state.run.gateTick]).toEqual([null, 755, 735]);
      expect(hand.cards).toBe(cards);
      for (let g = 735; g <= 757; g++) {
        reach(g);
        unpicked();
        const p = latest().layers.find(l => l.kind === 'ui')!.page!;
        expect([p.faces, p.total, p.lessons, p.text, p.tools, p.slots])
          .toEqual([page.faces, page.total, page.lessons, page.text, page.tools, page.slots]);
      }
      expect(find('card:1').name).toBe('card longbow');
      send(5, 'card:1');
      frame();
      send(5);
      for (let step = 0; step < 24; step++) {
        frame();
        expect(c.ui().handMoment).toMatchObject({ name: 'choice', chosen: 1, step });
        unpicked();
      }
      frame();
      expect([actions(), state.stats.cards, who(), state.charges, clock()])
        .toEqual([[...paid, { type: 'pick', position: 1, tick: 758 }], before.cards + 1, pair, spent, [622, 759]]);
      expect(state.build.weapons).toHaveLength(2);
      expect(state.build.weapons[1]).toMatchObject({ item: 'longbow', rank: 1 });
    }
    console.log(route, JSON.stringify(Object.fromEntries(defects)));
    expect.soft([...defects.keys()]).toEqual([]);
    expect(sink.captures).toHaveLength(route === 'round trip' ? 2 : 1);
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
