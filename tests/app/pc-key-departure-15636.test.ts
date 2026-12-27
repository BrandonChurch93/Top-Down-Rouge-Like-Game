// 037 §§4, 6, 12. Unlike the wide mouse tests, no pointer ever arrives.
// Same external renderer, world and event boundaries as pc-wide-press.
import { MOUSE_MODE } from '../../src/app/inputs/mouse';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { words } from '../../src/ui/words';
import type { Rect } from '../../src/ui/window-rule';
import { views } from '../../src/data/views';
import { itemAddress } from '../../src/ui/item-art';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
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
const rack = () => ink().filter(i => i.piece?.part === 'slot.hud' || i.piece?.part === 'slot.hud.final').map(i => i.rect);
const art = () => ink().filter(i => i.art?.address === itemAddress('blight_curse'));
const gap = (a: Rect, b: Rect) => Math.max(a.x - b.x - b.width, b.x - a.x - a.width,
  a.y - b.y - b.height, b.y - a.y - a.height);
const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const byKey = (key: string) => labels().filter(k => k.text === clean(words(key)));
const rims = () => ink().filter(i => i.piece?.part.startsWith('card.frame.'));

it('keeps the wave rack and seats Blight Curse on a native wide keyboard release', async () => {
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
    expect(c.ui().lesson?.device).toBe('keys');
    expect(h.cards.map(k => k.isNew)).toEqual([true, true, true]);
    const { loadedLayout } = await import('../../src/ui/layouts');
    const homes = loadedLayout('hud', 'hud_wave', 'computer', 100)!.elements
      .filter(e => /^(weapon|relic) slot [1-6]$/.test(e.name)).map(e => {
        const [x, y, width, height] = e.box!;
        return { x, y, width, height };
      });
    expect(rack()).toEqual(homes);
    expect([...new Set(homes.map(r => r.y))].map(y => homes.filter(r => r.y === y).length)).toEqual([6, 6]);
    tap('ArrowRight');
    expect([game.focus(), c.ui().handFocus]).toEqual(['card:1', { card: 1 }]);
    const start = art()[0].rect;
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
    const down = time;
    const press = Object.assign(new Event('keydown', { cancelable: true }), { code: 'Digit2', repeat: false, shiftKey: false });
    Object.defineProperty(press, 'timeStamp', { value: down });
    win.dispatchEvent(press);
    for (let i = 0; i < 51; i++) {
      frame();
      pending();
      expect(c.ui().handMoment?.name).toBe('rest');
      expect(rack()).toEqual(homes);
      expect(art().map(k => k.rect)).toEqual([start]);
    }
    const gate = state.run.gateTick;
    // Release between the last two clock submissions, 863 ms after down.
    const release = down + 863;
    expect(time).toBeLessThan(release);
    expect(time + 16.667).toBeGreaterThan(release);
    const up = Object.assign(new Event('keyup', { cancelable: true }), { code: 'Digit2', repeat: false, shiftKey: false });
    Object.defineProperty(up, 'timeStamp', { value: release });
    win.dispatchEvent(up);
    const path: Rect[] = [];
    for (let i = 0; i < 24; i++) {
      frame();
      const tag = 'C' + i, m = c.ui().handMoment!;
      expect(m).toMatchObject({ name: 'choice', by: 'pick', chosen: 1, step: i, steps: 24 });
      pending();
      expect(state.run.gateTick).toBe(gate);
      check(tag, 'rack', equal(rack(), homes));
      const fresh = byKey('run.card.badge_new');
      check(tag, 'active', rims().length === m.parts.cards.filter(k => k.light > 0).length);
      check(tag, 'New', fresh.length === rims().length && rims().every(r => fresh.filter(k =>
        k.rect.x >= r.rect.x && k.rect.x + k.rect.width <= r.rect.x + r.rect.width).length === 1));
      const images = art(), moving = i >= 8 ? images.at(-1) : undefined;
      check(tag, 'source', equal(images[0]?.rect, start) && !images[0].art?.darken);
      check(tag, 'copies', images.length === 1 + Number(i >= 8));
      const blocks = [...labels().map(t => t.rect), ...ink().filter(k => /^(key\.|pill\.|ribbon\.)/.test(k.piece?.part ?? '')).map(k => k.rect)];
      if (moving) {
        path.push(moving.rect);
        check(tag, 'flight', moving.alpha === 1 && !moving.art?.darken && inside(moving.rect, c.layout().safe)
          && (!moving.clip || inside(moving.rect, moving.clip)));
        check(tag, 'clear', blocks.every(b => gap(moving.rect, b) >= 0));
      }
      if ([5, 11, 17, 23].includes(i)) console.info(tag, JSON.stringify({
        rack: rack(), news: fresh.length, frames: rims().length, copies: images.map(k => k.rect),
      }));
    }
    frame();
    expect([c.screen().id, state.stats.cards, c.replay()!.inputs, gear(), state.build.relics, state.charges])
      .toEqual(['hud', 1, [{ type: 'pick', position: 1, tick: gate }], [...before, ['blight_curse', 1]], [], charges]);
    expect(art()).toHaveLength(1);
    expect(inside(art()[0].rect, rack()[1])).toBe(true);
    expect(seen().sort()).toEqual(lessons.sort());
    expect(rack()).toEqual(homes);
    console.info('HUD', JSON.stringify({ rack: rack(), seat: art()[0].rect, gear: gear(), inputs: c.replay()!.inputs }));
    check('C23', 'copies through seat', path.length === 16);
    const end = art()[0].rect;
    for (const [i, box] of path.entries()) {
      const t = i / 15, share = t * t * (3 - 2 * t);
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
}, RIDES_REAL_LOOP_MS);
