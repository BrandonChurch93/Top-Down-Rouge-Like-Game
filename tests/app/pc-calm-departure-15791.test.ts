// 037 §§6,14: unlike the full-motion shortcut, a calm release has no flyer.
// Observe the submitted pages through the same external boundaries as 15636.
import styles from '../../src/data/ui/styles.json';
import { parsePaint } from '../../src/ui/compose';
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';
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
const gold = parsePaint(styles.focus_ring.gold)!;
const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const byKey = (key: string) => labels().filter(k => k.text === clean(words(key)));
const rims = () => ink().filter(i => i.piece?.part.startsWith('card.frame.'));

it('keeps the wave rack, one badge per face and steady W2 through the first calm keyboard pick', async () => {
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
  try {
    await saves.retry();
    await game.draw();
    frame();
    // No seeded run, saved preference, settings setter or direct act. Tab
    // brings a row that is initially below the scroll window into view.
    async function tap(code: string) {
      key(code);
      key(code, 'keyup');
      await game.draw();
      frame();
    }
    async function focus(id: string) {
      for (let n = 0; n < 60; n++) {
        if (game.focus() === id && sink.rendered!.controls.some(k => k.id === id && !k.unseen && k.enabled)) return;
        await tap('Tab');
      }
      throw Error('No visible keyboard target ' + id + ' on ' + c.screen().moment);
    }
    expect([c.screen().id, c.store.textSizePct(), c.options().reduceMotion]).toEqual(['title', 100, false]);
    await tap('KeyG');
    const more = 'setting:reduce_motion:more';
    for (let n = 0; n < 6 && !sink.rendered!.controls.some(k => k.id === more); n++) await tap('KeyE');
    expect(c.screen().id).toBe('settings');
    await focus(more);
    await tap('Enter');
    expect([c.store.setting('reduce_motion'), c.options().reduceMotion, c.flashing()]).toEqual(['on', true, 'reduced']);
    await tap('Escape');
    expect(c.screen().id).toBe('title');
    await focus('menu.title.ride');
    key('Enter');
    key('Enter', 'keyup');
    for (let i = 0; i < handLimit(); i++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      if (c.state()?.run.overlay?.kind === 'hand') break;
    }
    const state = c.state()!, h = state.run.overlay;
    if (h?.kind !== 'hand') throw Error('Missing earned hand');
    expect([c.layout().family, c.layout().scale, c.window().deviceScale, c.window().touch, c.store.textSizePct(),
      c.store.setting(MOUSE_MODE), c.options().reduceMotion, c.flashing(), h.handNo, h.op, h.cards[1].item])
      .toEqual(['computer', 1, 1, false, 100, 'face', true, views.hitFlashMostPerS.order[1], 1, 1, 'blight_curse']);
    expect(c.ui().lesson?.device).toBe('keys');
    expect(h.cards.map(k => k.isNew)).toEqual([true, true, true]);
    const { loadedLayout } = await import('../../src/ui/layouts');
    const homes = loadedLayout('hud', 'hud_wave', 'computer', 100)!.elements
      .filter(e => /^(weapon|relic) slot [1-6]$/.test(e.name)).map(e => {
        const [x, y, width, height] = e.box!;
        return { x, y, width, height };
      });
    const faults = new Map<string, string>();
    const check = (tag: string, key: string, ok: boolean) => { if (!ok && !faults.has(key)) faults.set(key, tag); };
    const equal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
    const fade = ticksOf(settingNumber('level_up_reduce_motion_fade_s'));
    const span = ticksOf(settingNumber('level_up_reduce_motion_input_opens_s'));
    const title = () => byKey('run.card.title').map(t => t.rect);
    const badges = () => byKey('run.card.badge_new').map(t => t.rect);
    const audit = (tag: string) => {
      const all = ink();
      check(tag, 'wave', equal(rack(), homes) && all.filter(k => k.piece?.part.startsWith('slot.hud')).every(k => k.alpha === 1));
      const sword = all.filter(k => k.art?.address === itemAddress('greatsword'));
      check(tag, 'W1', sword.length === 1 && sword[0].alpha === 1 && inside(sword[0].rect, homes[0]));
      const cards = rims(), fresh = byKey('run.card.badge_new');
      check(tag, 'one New', fresh.length === cards.length && cards.every(r => fresh.filter(k =>
        k.rect.x >= r.rect.x && k.rect.x + k.rect.width <= r.rect.x + r.rect.width).length === 1));
      for (const [i, r] of cards.entries()) {
        const item = h.cards[i].item;
        if (!item) throw Error('Missing first-hand item');
        const portraits = all.filter(k => k.art?.address === itemAddress(item) && inside(k.rect, r.rect));
        check(tag, 'order', portraits.length === 1);
        check(tag, 'pips', all.filter(k => k.piece?.part === 'pips' && inside(k.rect, r.rect)).length === 5);
      }
    };
    expect(c.store.setting(views.hitFlashMostPerS.ofSetting)).toBe(views.hitFlashMostPerS.order[0]);
    let entrance: Rect[] = [];
    for (let i = 0; i < span; i++) {
      expect(c.ui().handMoment).toMatchObject({ name: 'entrance', step: i });
      audit('E' + i);
      if (title().length) {
        if (!entrance.length) entrance = title();
        check('E' + i, 'steady title', equal(title(), entrance));
      }
      frame();
    }
    expect(entrance).toHaveLength(1);
    audit('rest');
    frame();
    audit('rest+1');
    expect([...new Set(homes.map(r => r.y))].map(y => homes.filter(r => r.y === y).length)).toEqual([6, 6]);
    await tap('ArrowRight');
    expect([game.focus(), c.ui().handFocus]).toEqual(['card:1', { card: 1 }]);
    const start = art()[0].rect;
    const tick = state.clock.tick, charges = { ...state.charges };
    const gear = () => state.build.weapons.map(w => [w.item, w.rank]);
    const before = gear();
    const lessons = [FIRST_CARD, CARD_TOOLS];
    const seen = () => saves.account().first_ride.filter(k => lessons.includes(k));
    const pending = () => expect([state.clock.tick, state.stats.cards, state.charges, gear(), c.replay()!.inputs, seen()])
      .toEqual([tick, 0, charges, before, [], []]);
    const down = time;
    const press = Object.assign(new Event('keydown', { cancelable: true }), { code: 'Digit2', repeat: false, shiftKey: false });
    Object.defineProperty(press, 'timeStamp', { value: down });
    win.dispatchEvent(press);
    for (let i = 0; i < 51; i++) {
      frame();
      pending();
      expect(c.ui().handMoment?.name).toBe('rest');
      audit('held' + i);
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
    const seats = rims().map(r => r.rect);
    const tags = badges();
    const heading = title();
    check('held', 'entry heading', equal(heading, entrance));
    expect(heading).toHaveLength(1);
    expect(seats).toHaveLength(3);
    for (let i = 0; i < 24; i++) {
      frame();
      const tag = 'C' + i, m = c.ui().handMoment!;
      expect(m).toMatchObject({ name: 'choice', by: 'pick', chosen: 1, step: i, steps: 24 });
      pending();
      expect(state.run.gateTick).toBe(gate);
      audit(tag);
      const light = Math.max(0, 1 - i / fade);
      check(tag, 'fade', equal(rims().map(r => r.rect), light ? seats : [])
        && rims().every(r => Math.abs(r.alpha - light) < 1e-6));
      check(tag, 'heading', equal(title(), m.stage.words?.light ? heading : []));
      check(tag, 'badge seats', equal(badges(), light ? tags : []));
      check(tag, 'stale focus', game.ring() === null);
      check(tag, 'no flight', m.parts.slotLit && m.parts.flight === null
        && equal(art().map(k => k.rect), light ? [start] : []));
      const rings = page().items.flatMap(k => k.kind === 'rect' && !k.piece && k.stroke?.color === gold.color
        && k.strokeW > 0 && k.alpha * k.stroke.alpha > 0 ? [k] : []);
      check(tag, 'W2', rings.length === 1 && equal(rings[0].rect, homes[1]) && rings[0].alpha === 1
        && !rings[0].clip && rings[0].fill === null && rings[0].strokeW === styles.focus_ring.gold_w);
      if (i % 6 === 5) console.info(tag, JSON.stringify({ W2: rack()[1], news: byKey('run.card.badge_new').length,
        frames: rims().length, copies: art().length, rings: rings.map(r => r.rect), title: title() }));
    }
    frame();
    expect([state.clock.tick, state.run.gateTick]).toEqual([tick + 1, gate + 1]);
    expect([c.screen().id, state.stats.cards, c.replay()!.inputs, gear(), state.build.relics, state.charges])
      .toEqual(['hud', 1, [{ type: 'pick', position: 1, tick: gate }], [...before, ['blight_curse', 1]], [], charges]);
    expect(art()).toHaveLength(1);
    expect(inside(art()[0].rect, rack()[1])).toBe(true);
    expect(seen().sort()).toEqual(lessons.sort());
    expect(rack()).toEqual(homes);
    console.info('HUD', JSON.stringify({ rack: rack(), seat: art()[0].rect, gear: gear(), inputs: c.replay()!.inputs }));
    expect(Object.fromEntries(faults)).toEqual({});
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
}, RIDES_REAL_LOOP_MS);
