// 037:4,6,12 and 038. A full reference window is not a half-size
// high-density window. Follow the actual submitted keyboard hover across
// the first mouse press. Same external boundaries as pc-press-feedback.
import { MOUSE_MODE } from '../../src/app/inputs/mouse';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { nameOf, words } from '../../src/ui/words';
import type { Rect } from '../../src/ui/window-rule';
import { views } from '../../src/data/views';
import { itemAddress } from '../../src/ui/item-art';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { PRESSED } from '../../src/ui/press-taken';
import { stateLook } from '../../src/ui/state-look';
import { handLimit } from './helpers';

const sink = vi.hoisted(() => ({ renders: 0, shown: null as Composed | null, rendered: null as Composed | null }));
vi.mock('../../src/core/renderer', () => ({
  createStage: async () => ({
    renderer: { resize() {}, render() { sink.renders++; sink.rendered = sink.shown; }, destroy() {} },
    context: { lost: () => false, losses: () => 0, onChange() {} },
    gl: { isContextLost: () => false },
  }),
  finish() {},
}));
vi.mock('../../src/app/world', async load => {
  const real = await load<typeof import('../../src/app/world')>();
  return { ...real, WorldBoot: class extends real.WorldBoot {
    constructor() {
      super(() => ({ ready: Promise.resolve(true), enter: async () => true, leave() {}, faults: () => [] }));
    }
  } };
});
vi.mock('../../src/app/scene', async () => {
  const { Container } = await import('pixi.js');
  return { createLevelScene: () => ({ root: new Container(), setReduceMotion() {}, reset() {}, tick() {},
    resize() {}, draw() {}, destroy() {} }) };
});
vi.mock('../../src/ui/paint', async () => {
  const { Container } = await import('pixi.js');
  const { COMMITTED } = await import('../../src/ui/kit-register');
  return {
    committedKit: () => ({ register: COMMITTED, ready: Promise.resolve(), stamp: () => 0, face: () => 'Vollkorn',
      texture: () => undefined, faults: () => [] }),
    ScreenPainter: class {
      root = new Container();
      guest() {}
      ahead() {}
      move() {}
      show(page: Composed | null) { sink.shown = page; }
      destroy() {}
    },
  };
});

const width = 1920, height = 1080, dpr = 1;
const page = () => sink.rendered!;
const ink = () => page().items.flatMap(i => i.kind !== 'text' && i.alpha > 0 ? [i] : []);
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();
const labels = () => page().items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0 && i.sizePx > 0
  ? [{ text: clean(i.text), rect: i.rect }] : []);
const parts = (part: string) => ink().filter(i => i.piece?.part === part).map(i => i.rect);
const rack = () => parts('slot.hud');
const art = () => ink().filter(i => i.art?.address === itemAddress('blight_curse'));
const gap = (a: Rect, b: Rect) => Math.max(a.x - b.x - b.width, b.x - a.x - a.width,
  a.y - b.y - b.height, b.y - a.y - a.height);
const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const byKey = (key: string) => labels().filter(k => k.text === clean(words(key)));
const rims = () => ink().filter(i => i.piece?.part.startsWith('card.frame.'));
const held = () => rims().filter(i => i.piece?.state === PRESSED).map(i => i.rect);
const targets = () => page().controls.filter(k => !k.unseen && (k.id.startsWith('card:') || k.id.startsWith('run.card.tool_')))
  .map(k => [k.id, k.hit, k.drawn, k.enabled]);

for (const route of ['pick', 'miss', 'cancel'] as const)
  it('wide first mouse: ' + route, () => ride(route), RIDES_REAL_LOOP_MS);

async function ride(route: 'pick' | 'miss' | 'cancel') {
  expect(stateLook(PRESSED)?.matrix).toBeTruthy();
  expect(COMMITTED_FAULTS).toEqual([]);
  vi.stubGlobal('navigator', { userAgent: '', getGamepads: () => [] });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: width, innerHeight: height, devicePixelRatio: dpr,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: fine)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: width * dpr, height: height * dpr, style: {}, clientWidth: width,
    clientHeight: height, isConnected: true, hidden: false, checkVisibility: () => true,
    getBoundingClientRect: () => ({ left: 0, top: 0, width, height }) });
  let next!: FrameRequestCallback, time = 0;
  vi.stubGlobal('window', win);
  vi.stubGlobal('document', doc);
  vi.stubGlobal('getComputedStyle', () => ({}));
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => { next = f; return 1; });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: 'clock' }, saves);
  await game.ready;
  const c = game.core;

  const frame = () => {
    const n = sink.renders;
    next(time += 16.667);
    if (c.halted() || sink.renders === n) throw new Error('Lost the live submit');
  };
  const key = (code: string, type = 'keydown', repeat = false) =>
    win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code, repeat, shiftKey: code === 'ShiftLeft' && type === 'keydown' }));
  type Point = readonly [number, number];
  function mouse(type: string, [clientX, clientY]: Point, button = 0, buttons = type === 'pointerdown' ? 1 : 0) {
    const e = Object.assign(new Event(type, { cancelable: true }), {
      clientX, clientY, pointerId: 1, pointerType: 'mouse', isPrimary: true,
      button, buttons, shiftKey: false, altKey: false, ctrlKey: false, metaKey: false,
    });
    Object.defineProperty(e, 'timeStamp', { value: time + 0.1 });
    (type === 'pointerdown' ? canvas : win).dispatchEvent(e);
    frame();
  }
  const tap = (code: string) => { key(code); key(code, 'keyup'); frame(); };
  try {
    await saves.retry();
    await game.draw();
    frame();
    tap('Enter');
    for (let i = 0; i < handLimit(); i++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      if (c.state()?.run.overlay?.kind === 'hand') break;
    }
    const state = c.state()!, h = state.run.overlay;
    if (h?.kind !== 'hand') throw Error('Missing earned hand');
    expect([c.layout().family, c.layout().scale, c.window().deviceScale, c.window().touch, c.store.textSizePct(),
      c.store.setting(MOUSE_MODE), c.options().reduceMotion, c.flashing(), h.handNo, h.op, h.cards[1].item])
      .toEqual(['computer', 1, 1, false, 100, 'face', false, views.hitFlashMostPerS.order[0], 1, 1, 'blight_curse']);
    for (let i = 0; i < handLimit() && c.ui().handMoment?.name !== 'rest'; i++) frame();
    frame();
    const middle: Point = [960, 604];
    mouse('pointermove', middle, -1);
    const mid = page().controls.find(t => t.id === 'card:1' && t.enabled && !t.unseen)!.hit;
    expect(inside({ x: middle[0], y: middle[1], width: 1, height: 1 }, mid)).toBe(true);
    const reader = () => {
      const teacher = byKey(CARD_TOOLS)[0];
      return teacher && labels().filter(k => Math.abs(k.rect.y + k.rect.height / 2
        - teacher.rect.y - teacher.rect.height / 2) < teacher.rect.height / 2
        && k.text !== teacher.text);
    };
    const fixed = () => ({ rack: rack(), targets: targets(), title: byKey('run.card.title'), pill: parts('pill.dark'),
      lessons: [byKey(FIRST_CARD), byKey(CARD_TOOLS)], plates: parts('plate.lesson'), portrait: art().map(i => i.rect) });
    const hover = structuredClone(fixed()), detail = structuredClone(reader());
    console.info('hover', JSON.stringify({ hover, detail }));
    expect(hover.rack).toHaveLength(12);
    const { loadedLayout } = await import('../../src/ui/layouts');
    const homes = loadedLayout('hud', 'hud_wave', 'computer', 100)!.elements
      .filter(e => /^(weapon|relic) slot [1-6]$/.test(e.name)).map(e => {
        const [x, y, width, height] = e.box!;
        return { x, y, width, height };
      });
    expect(hover.rack).toEqual(homes);
    expect([...new Set(hover.rack.map(r => r.y))].map(y =>
      new Set(hover.rack.filter(r => r.y === y).map(r => r.x)).size)).toEqual([6, 6]);
    expect(hover.targets).toHaveLength(7);
    expect(hover.pill).toHaveLength(1);
    expect(hover.title).toHaveLength(1);
    expect(hover.lessons.map(k => k.length)).toEqual([1, 1]);
    expect(hover.plates).toHaveLength(2);
    expect(detail).toHaveLength(2);
    expect(detail![0].text).toBe(clean(nameOf('blight_curse')));
    expect(hover.portrait).toHaveLength(1);
    const tick = state.clock.tick, charges = { ...state.charges };
    const gear = () => state.build.weapons.map(w => [w.item, w.rank]);
    const before = gear();
    const lessons = [FIRST_CARD, CARD_TOOLS];
    const seen = () => saves.account().first_ride.filter(k => lessons.includes(k));
    const pending = () => expect([state.clock.tick, state.stats.cards, state.charges, gear(), c.replay()!.inputs, seen()])
      .toEqual([tick, 0, charges, before, [], []]);
    const faults = new Map<string, string>();
    const check = (tag: string, key: string, ok: boolean) => { if (!ok && !faults.has(key)) faults.set(key, tag); };
    const equal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
    const rest = (tag: string, armed: boolean, reading = true) => {
      pending();
      expect(c.ui().handMoment?.name).toBe('rest');
      const p = fixed();
      for (const k of Object.keys(p) as (keyof typeof p)[]) check(tag, k, equal(p[k], hover[k]));
      if (reading) check(tag, 'detail', equal(reader(), detail));
      check(tag, 'pressed rim', equal(held(), armed ? [mid] : []));
      if (tag === 'D0') console.info('down', JSON.stringify({ p, detail: reader(), held: held() }));
    };
    rest('hover', false);
    mouse('pointerdown', middle);
    for (let i = 0; i < 36; i++) {
      if (i) frame();
      rest('D' + i, true);
    }
    if (route !== 'pick') {
      const miss = route === 'miss';
      if (miss) {
        mouse('pointermove', [1580, 604], -1, 1);
        rest('drag', false, false);
      }
      mouse(miss ? 'pointerup' : 'pointercancel', miss ? [1580, 604] : middle);
      rest('lift', false, !miss);
      mouse('pointermove', middle, -1);
      rest('return', false);
      expect(Object.fromEntries(faults)).toEqual({});
      return;
    }
    const gate = state.run.gateTick;
    mouse('pointerup', middle);
    const path: Rect[] = [];
    for (let i = 0; i < 24; i++) {
      if (i) frame();
      const tag = 'C' + i, m = c.ui().handMoment!;
      expect(m).toMatchObject({ name: 'choice', by: 'pick', chosen: 1, step: i, steps: 24 });
      pending();
      expect(held()).toEqual([]);
      const fresh = byKey('run.card.badge_new');
      check(tag, 'active', rims().length === m.parts.cards.filter(k => k.light > 0).length);
      check(tag, 'digit', parts('key.square').some(r => inside(r, mid) &&
        labels().some(k => k.text === '2' && inside(k.rect, r))));
      check(tag, 'kind', labels().some(k => k.text === 'Weapon' && k.rect.x >= mid.x && k.rect.x < mid.x + mid.width));
      check(tag, 'New', fresh.length === rims().length && rims().every(r => fresh.filter(k =>
        k.rect.x >= r.rect.x && k.rect.x + k.rect.width <= r.rect.x + r.rect.width).length === 1));
      const images = art(), moving = i >= 8 ? images.at(-1) : undefined;
      check(tag, 'source', equal(images[0]?.rect, hover.portrait[0]) && !images[0].art?.darken);
      check(tag, 'copies', images.length === 1 + Number(i >= 8));
      const blocks = [...labels().map(t => t.rect), ...ink().filter(k => /^(key\.|pill\.|ribbon\.)/.test(k.piece?.part ?? '')).map(k => k.rect)];
      if (moving) {
        path.push(moving.rect);
        check(tag, 'flight', moving.alpha === 1 && !moving.art?.darken && inside(moving.rect, c.layout().safe)
          && (!moving.clip || inside(moving.rect, moving.clip)));
        check(tag, 'clear', blocks.every(b => gap(moving.rect, b) >= 0));
      }
      console.info(tag, JSON.stringify({ news: fresh.length, frames: rims().length, copies: images.map(k => k.rect),
        hits: moving && blocks.filter(b => gap(moving.rect, b) < 0), slots: rack().length }));
      if (i === 8) console.info('corridor', JSON.stringify(page().items.flatMap(k =>
        k.alpha && k.rect.x >= mid.x && k.rect.x < mid.x + mid.width
          ? [[k.kind === 'text' ? k.text : k.piece?.part, k.rect]] : [])));
    }
    frame();
    expect([c.screen().id, state.stats.cards, c.replay()!.inputs, gear(), state.build.relics, state.charges])
      .toEqual(['hud', 1, [{ type: 'pick', position: 1, tick: gate }], [...before, ['blight_curse', 1]], [], charges]);
    expect(art()).toHaveLength(1);
    expect(inside(art()[0].rect, rack()[1])).toBe(true);
    expect(seen().sort()).toEqual(lessons.sort());
    expect(path).toHaveLength(16);
    const end = art()[0].rect;
    for (const [i, box] of path.entries()) {
      const t = i / 15, share = t * t * (3 - 2 * t);
      const start = hover.portrait[0];
      for (const k of ['x', 'y', 'width', 'height'] as const)
        check('C' + (8 + i), 'trajectory', Math.abs(box[k] - start[k] - share * (end[k] - start[k])) < 1e-7);
    }
    check('C23', 'seat', equal(path.at(-1), end));
    expect(Object.fromEntries(faults)).toEqual({});
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
}
