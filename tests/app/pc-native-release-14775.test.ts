// Native release from a first, ordinary keys hover. 14731 covers large
// text; the default hand alone must replace a legacy build strip and cue.
// Same external rendering/world boundaries, real core and submitted pages.
import { MOUSE_MODE } from '../../src/app/inputs/mouse';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { itemAddress } from '../../src/ui/item-art';
import { nameOf, words } from '../../src/ui/words';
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

import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { loadedLayout } from '../../src/ui/layouts';
import { pinnedRect, type Rect } from '../../src/ui/window-rule';
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';

const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();
const first = ['knight_lance', 'blight_curse', 'relic_trolls_heart'];
const fresh = clean(words('run.card.badge_new'));
const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const equal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const box = (b: Rect) => [b.x, b.y, b.width, b.height];

const routes = ['pick', 'keyboard', 'secondary', 'cancel', 'slide', 'reroll', 'calm', 'medium', 'steer'] as const;
for (const route of routes)
  it('native release ' + route, () => ride(route), RIDES_REAL_LOOP_MS);

async function ride(route: typeof routes[number]) {
  const pct = route === 'medium' ? 125 : 100, dpr = 1, calm = route === 'calm', steer = route === 'steer';
  const width = 960, height = 540;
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
  function mouse(type: string, [clientX, clientY]: Point, buttons = type === 'pointerdown' ? 1 : 0) {
    const e = Object.assign(new Event(type, { cancelable: true }), {
      clientX, clientY, pointerId: 1, pointerType: 'mouse', isPrimary: true,
      button: type === 'pointermove' ? -1 : route === 'secondary' ? 2 : 0, buttons,
      shiftKey: false, altKey: false, ctrlKey: false, metaKey: false,
    });
    Object.defineProperty(e, 'timeStamp', { value: time + 0.1 });
    (type === 'pointerdown' ? canvas : win).dispatchEvent(e);
  }
  const tap = (code: string) => { key(code); key(code, 'keyup'); frame(); };
  const move = (p: Point) => { mouse('pointermove', p); frame(); };
  const page = () => sink.rendered!;
  const boxOf = (id: string) => page().controls.find(k => !k.unseen && k.id === id)!;
  const centre = (id: string): Point => {
    const { x, y, width, height } = boxOf(id).hit;
    return [(x + width / 2) / dpr, (y + height / 2) / dpr];
  };
  try {
    if (pct !== 100) game.setTextSize(pct);
    if (calm) c.setReduceMotion('on');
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
    const layout = c.layout();
    expect([layout.family, layout.pxPerUnit, layout.scale, c.window().deviceScale, h.handNo, h.cards.map(k => k.item)])
      .toEqual(['computer', 0.5, 0.5, dpr, 1, first]);
    const homes = loadedLayout('hud', 'hud_wave', 'computer', pct)!.elements
      .filter(e => /^(weapon|relic) slot \d+$/.test(e.name)).map(e => {
        const [x, y, width, height] = e.box!;
        return pinnedRect(layout, { x, y, width, height }, 'top_left');
      });
    expect(homes).toHaveLength(12);
    for (let i = 0; i < handLimit() && c.ui().handMoment?.name !== 'rest'; i++) frame();
    for (let i = 0; i < handLimit() && state.run.gateTick < 579; i++) frame();
    expect([state.clock.tick, state.run.gateTick, c.ui().handMoment?.name, c.store.textSizePct()])
      .toEqual([555, 579, 'rest', pct]);
    if (steer) await c.store.setSetting(MOUSE_MODE, 'steer');
    expect(c.store.setting(MOUSE_MODE)).toBe(steer ? 'steer' : 'face');
    expect([canvas.width, canvas.height, c.options().reduceMotion, game.focus(), !!game.ring()])
      .toEqual([960, 540, calm, 'card:0', true]);
    const middle: Point = [480, 309], right = centre('card:2');
    const actual = () => page().controls.filter(k => k.enabled && !k.unseen && k.hit.x <= middle[0]
      && k.hit.y <= middle[1] && middle[0] < k.hit.x + k.hit.width && middle[1] < k.hit.y + k.hit.height).map(k => k.id);
    const original = [0, 1, 2].map(i => box(boxOf('card:' + i).hit));
    if (route === 'keyboard') tap('ArrowRight');
    else move(middle);
    frame(); frame();
    expect([actual(), c.ui().handFocus, c.ui().lesson?.device, state.run.gateTick])
      .toEqual([['card:1'], { card: 1 }, 'keys', 582]);
    if (route === 'pick') expect(game.ring()).toBeNull();
    const mid = boxOf('card:1').hit;
    const charges = structuredClone(state.charges);
    const gear = () => state.build.weapons.map(w => [w.item, w.rank]);
    const before = gear();
    const seen = () => (c.ui().lessonsSeen ?? []).filter(key => key === FIRST_CARD || key === CARD_TOOLS);
    const art = () => page().items.flatMap(k => k.kind !== 'text' && k.alpha > 0 && k.art?.address === itemAddress(first[1])
      ? [{ box: k.rect, clear: k.alpha === 1 && (!k.clip || inside(k.rect, k.clip)) }] : []);
    const faces = () => page().controls.filter(k => !k.unseen && k.id.startsWith('card:'));
    const targets = () => page().controls.filter(k => !k.unseen).map(k => [k.id, k.hit, k.drawn]);
    const prior = structuredClone(targets()), start = art()[0];
    expect(art()).toHaveLength(1);
    expect(start.clear && inside(start.box, mid)).toBe(true);
    const faults = new Map<string, string>(), record: unknown[] = [];
    function sample(tag: string, reading: boolean) {
      const cards = faces(), ink = page().items.flatMap(k => k.kind !== 'text' && k.alpha > 0 ? [k] : []);
      const text = page().items.flatMap(k => k.kind === 'text' && k.alpha * k.color.alpha > 0 ? [k] : []);
      const slots = ink.filter(k => k.piece?.part === 'slot.hud' || k.piece?.part === 'slot.hud.final');
      const plates = ink.filter(k => k.piece?.part === 'plate.lesson');
      const teachers = [FIRST_CARD, CARD_TOOLS].map(key => text.filter(k => clean(k.text) === clean(words(key))
        && plates.some(p => inside(k.rect, p.rect))).length);
      const detail = text.filter(t => clean(t.text) === clean(nameOf(first[1])) && inside(t.rect, mid));
      const news = cards.map(({ drawn: r }) => text.filter(k => {
        const x = k.rect.x + k.rect.width / 2, y = k.rect.y + k.rect.height / 2;
        return x >= r.x && x < r.x + r.width && y < r.y + r.height && clean(k.text) === fresh;
      }).length);
      const check = (why: string, ok: boolean) => { if (!ok && !faults.has(why)) faults.set(why, tag); };
      check('native rack', equal(slots.map(k => box(k.rect)), homes.map(box)) && slots.every(k => k.alpha === 1));
      check('one New on each visible card', news.every(n => n === 1));
      if (reading) {
        check('sole hit', equal(actual(), ['card:1']));
        check('native faces', equal(cards.map(k => box(k.drawn)), original));
        check('stable controls', equal(targets(), prior));
        check('named Blight face', detail.length === 1 && cards[1].name === 'card ' + first[1]);
        check('both plates inside safe area', plates.every(p => inside(p.rect, layout.safe)));
        check('teacher clearance', plates.every(p => page().controls.every(k => k.unseen || [k.hit, k.drawn].every(r =>
          r.x + r.width <= p.rect.x || p.rect.x + p.rect.width <= r.x
          || r.y + r.height <= p.rect.y || p.rect.y + p.rect.height <= r.y))));
        check('both tips before release', equal(teachers, [1, 1]) && plates.length === 2);
        check('stationary portrait', equal(art(), [start]));
      } else {
        check('tips retired', equal(teachers, [0, 0]) && plates.length === 0);
        const fall = ticksOf(settingNumber('level_up_choice_fall_s'));
        // compose numbers visible controls anew. After the fall it is
        // still Blight, even though the left-hand card is no longer drawn.
        const offers = Number(tag.slice(1)) < fall ? first : [first[1]];
        check('visible offers', equal(cards.map(k => k.name), offers.map(id => 'card ' + id)));
      }
      if (tag === 'C0') check('release keeps face', equal(boxOf('card:1').drawn, mid));
      expect([state.stats.cards, c.replay()!.inputs, gear(), state.charges, seen()]).toEqual([0, [], before, charges, []]);
      record.push({ tag, gate: state.run.gateTick, news, teachers, rack: slots.map(k => k.rect.y),
        face: cards[1]?.drawn, art: art().map(k => box(k.box)) });
    }
    if (route === 'reroll') {
      const at = centre('run.card.tool_reroll');
      mouse('pointerdown', at);
      mouse('pointerup', at);
      frame();
      expect([state.charges.reroll, state.stats.cards, gear()]).toEqual([charges.reroll - 1, 0, before]);
      expect(c.replay()!.inputs.map(e => e.type)).not.toContain('pick');
      return;
    }
    const inspect = route === 'pick' || route === 'keyboard';
    if (inspect) sample('hover', true);
    if (route === 'keyboard') key('Digit2');
    else mouse('pointerdown', middle, route === 'secondary' ? 2 : 1);
    for (let i = 0; i < 18; i++) {
      frame();
      expect([state.clock.tick, state.run.gateTick, c.ui().handMoment?.name, state.stats.cards])
        .toEqual([555, 583 + i, 'rest', 0]);
      if (inspect) sample('down' + i, true);
    }
    if (inspect) expect(Object.fromEntries(faults)).toEqual({});
    if (route === 'slide') { mouse('pointermove', right, 1); frame(); }
    const gate = state.run.gateTick;
    if (route === 'keyboard') key('Digit2', 'keyup');
    else mouse(route === 'cancel' ? 'pointercancel' : 'pointerup', route === 'slide' ? right : middle);
    if (route === 'cancel' || route === 'slide' || route === 'secondary') {
      for (let i = 0; i <= 24; i++) {
        frame();
        expect([state.stats.cards, c.replay()!.inputs, c.ui().handMoment?.name, state.charges, gear(), seen()])
          .toEqual([0, [], 'rest', charges, before, []]);
      }
      return;
    }
    const cues: ReturnType<typeof art>[] = [];
    const fly = ticksOf(settingNumber('level_up_choice_fly_from_s'));
    for (let step = 0; step < 24; step++) {
      frame();
      const m = c.ui().handMoment!;
      expect(m).toMatchObject({ name: 'choice', by: 'pick', chosen: 1, step, steps: 24 });
      expect([state.clock.tick, state.run.gateTick, state.stats.cards]).toEqual([555, 600, 0]);
      if (steer) expect(c.store.setting(MOUSE_MODE)).toBe('steer');
      else if (!calm) sample('C' + step, false);
      else expect(m.parts.flight).toBeNull();
      cues.push(art().slice(Number(m.parts.cards[1].light > 0)));
    }
    frame();
    expect([state.clock.tick, state.run.gateTick]).toEqual([556, 601]);
    expect([c.screen().id, state.stats.cards, c.replay()!.inputs])
      .toEqual(['hud', 1, [{ type: 'pick', position: 1, tick: gate }]]);
    expect([gear(), state.build.relics, state.charges]).toEqual([[...before, [first[1], 1]], [], charges]);
    const end = art()[0];
    expect(art()).toHaveLength(1);
    expect(end.clear && inside(end.box, homes[1])).toBe(true);
    console.log('PC14775', JSON.stringify({ route, record, end, seen: seen(), faults: Object.fromEntries(faults) }));
    if (steer) { expect(cues[23]).toEqual([]); return; }
    expect(seen()).toEqual([FIRST_CARD, CARD_TOOLS]);
    if (calm) { expect(cues.flat()).toEqual([]); return; }
    expect.soft(Object.fromEntries(faults)).toEqual({});
    for (const [step, list] of cues.entries()) {
      if (step < fly) { expect(list).toEqual([]); continue; }
      const t = (step - fly) / (23 - fly), share = t * t * (3 - 2 * t);
      const expected = box(start.box).map((v, i) => v + share * (box(end.box)[i] - v));
      expect.soft(list.length === 1 && list[0].clear
        && box(list[0].box).every((v, i) => Math.abs(v - expected[i]) < 1e-7), 'portrait C' + step).toBe(true);
    }
    expect(cues[23]).toEqual([end]);
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
}
