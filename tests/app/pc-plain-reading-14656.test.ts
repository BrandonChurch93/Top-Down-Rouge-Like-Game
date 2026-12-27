// 037:4,6,10–12. 14649 records but never enforces the default-size
// boundary: a bound build strip and an old flight must retire together.
// Same app-clock and external paint/world boundary as that measurement.
import { bodyLines } from '../../src/ui/card-lines';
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

const routes = ['pick', 'seen', 'again', 'cancel', 'gap', 'other', 'resized', 'steer', 'fractional',
  'below', 'into', 'out', 'right', 'reroll', 'banish'] as const;
type Route = typeof routes[number];
for (const route of routes)
  it('PC100 ordinary Face ' + route, () => ride(route), RIDES_REAL_LOOP_MS);

async function ride(route: Route) {
  const pct = 100, dpr = route === 'fractional' ? 1.5 : 2;
  let width = 1920 / dpr;
  const height = 1080 / dpr;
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
  if (route === 'seen') await saves.changeAccount(draft => { draft.first_ride.push(FIRST_CARD, CARD_TOOLS); });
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
      button: type === 'pointermove' ? -1 : route === 'right' ? 2 : 0,
      buttons: route === 'right' && buttons === 1 ? 2 : buttons, shiftKey: false, altKey: false, ctrlKey: false, metaKey: false,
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
    game.setTextSize(pct);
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
      .toEqual(['computer', 1, 1 / dpr, dpr, 1, first]);
    const homes = loadedLayout('hud', 'hud_wave', 'computer', pct)!.elements
      .filter(e => /^(weapon|relic) slot \d+$/.test(e.name)).map(e => {
        const [x, y, width, height] = e.box!;
        return pinnedRect(layout, { x, y, width, height }, 'top_left');
      });
    expect(homes).toHaveLength(12);
    for (let i = 0; i < handLimit() && c.ui().handMoment?.name !== 'rest'; i++) frame();
    frame(); frame();
    if (route === 'steer') await c.store.setSetting(MOUSE_MODE, 'steer');
    expect(c.store.setting(MOUSE_MODE)).toBe(route === 'steer' ? 'steer' : 'face');
    const middle = centre('card:1'), right = centre('card:2');
    move(middle);
    const mid = boxOf('card:1').hit;
    const gap: Point = [(mid.x + mid.width + boxOf('card:2').hit.x) / (2 * dpr), middle[1]];
    const initial = structuredClone(state.charges);
    if (route === 'reroll' || route === 'banish') {
      const at = centre('run.card.tool_' + route);
      move(at);
      const paid = [{ ...initial, reroll: initial.reroll - 1 }, [{ type: 'reroll', tick: 580 }]];
      expect(state.run.gateTick).toBe(580);
      mouse('pointerdown', at);
      frame();
      expect(state.run.gateTick).toBe(581);
      if (route === 'reroll') expect([state.charges, c.replay()!.inputs]).toEqual(paid);
      mouse('pointerup', at);
      frame();
      expect(state.stats.cards).toBe(0);
      if (route === 'banish')
        expect([c.ui().handMode, state.charges, c.replay()!.inputs]).toEqual(['banish', initial, []]);
      else expect([state.charges, c.replay()!.inputs]).toEqual(paid);
      return;
    }
    if (route === 'again') {
      mouse('pointerdown', middle);
      frame();
      mouse('pointercancel', middle);
      frame();
      expect([state.stats.cards, c.replay()!.inputs, state.charges]).toEqual([0, [], initial]);
      move(middle);
    }
    // A press below the last drawn hit must not buy an enlarged fallback.
    if (route === 'below' || route === 'into' || route === 'out') {
      const below: Point = [middle[0], (mid.y + mid.height + 32) / dpr];
      expect(page().controls.some(k => !k.unseen && k.hit.x <= below[0] * dpr && k.hit.y <= below[1] * dpr
        && k.hit.x + k.hit.width > below[0] * dpr && k.hit.y + k.hit.height > below[1] * dpr)).toBe(false);
      mouse('pointerdown', route === 'out' ? middle : below);
      frame();
      expect.soft(boxOf('card:1').hit).toEqual(mid);
      mouse('pointerup', route === 'into' ? middle : below);
      for (let i = 0; i <= 24; i++) {
        frame();
        if (i === 0) expect.soft(c.ui().handMoment?.name).toBe('rest');
      }
      expect([state.stats.cards, c.replay()!.inputs, state.charges]).toEqual([0, [], initial]);
      return;
    }
    const effects = h.cards.map(k => {
      const line = bodyLines(k.kind, k.item, k.rank, state.meta.level.land)[0];
      return clean(words(line.key, line.vars));
    });
    const seen = () => (c.ui().lessonsSeen ?? []).filter(key => key === FIRST_CARD || key === CARD_TOOLS);
    const credits = [FIRST_CARD, CARD_TOOLS];
    const earned = route === 'seen' ? credits : [];
    const art = () => page().items.flatMap(k => k.kind !== 'text' && k.alpha > 0 && k.art?.address === itemAddress(first[1])
      ? [{ box: k.rect, clear: k.alpha === 1 && (!k.clip || inside(k.rect, k.clip)) }] : []);
    const faces = () => page().controls.filter(k => !k.unseen && k.id.startsWith('card:'));
    const targets = () => page().controls.filter(k => !k.unseen).map(k => [k.id, k.hit, k.drawn]);
    const prior = targets(), start = art()[0];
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
      const bottom = Math.max(...cards.map(f => f.drawn.y + f.drawn.height));
      const detail = text.filter(t => t.rect.y >= bottom && clean(t.text) === clean(nameOf(first[1])));
      const news = cards.map(({ drawn: r }) => text.filter(k => {
        const x = k.rect.x + k.rect.width / 2, y = k.rect.y + k.rect.height / 2;
        return x >= r.x && x < r.x + r.width && y < r.y + r.height && clean(k.text) === fresh;
      }).length);
      const check = (why: string, ok: boolean) => { if (!ok && !faults.has(why)) faults.set(why, tag); };
      check('native rack', equal(slots.map(k => box(k.rect)), homes.map(box)) && slots.every(k => k.alpha === 1));
      check('one New on each visible card', news.every(n => n === 1));
      if (reading) {
        check('stable controls', equal(targets(), prior));
        check('one named Blight reading', detail.length === 1 && (detail[0].fit ?? 1) === 1
          && inside(detail[0].rect, layout.safe));
        const frames = ink.filter(k => k.piece?.part.startsWith('card.frame.'));
        if (tag === 'park' || tag === 'down0') console.log('PC100-boundary', route, tag, JSON.stringify({
          hit: mid, now: cards[1]?.hit, drawn: cards[1]?.drawn, borders: frames.map(k => box(k.rect)),
          words: text.map(t => [clean(t.text), box(t.rect)]),
        }));
        check('borders', equal(frames.map(k => box(k.rect)), cards.map(k => box(k.drawn))));
        check('effects', cards.length === 3 && cards.every((f, i) =>
          text.filter(t => inside(t.rect, f.drawn) && clean(t.text) === effects[i]).length === 1));
        check('tips', equal(teachers, earned.length ? [0, 0] : [1, 1]));
        check('teacher clearance', plates.every(p => page().controls.every(k => k.unseen || [k.hit, k.drawn].every(r =>
          r.x + r.width <= p.rect.x || p.rect.x + p.rect.width <= r.x
          || r.y + r.height <= p.rect.y || p.rect.y + p.rect.height <= r.y))));
        check('portrait', equal(art(), [start]));
      }
      if (tag === 'C0') check('release keeps face', equal(boxOf('card:1').drawn, mid));
      expect([state.stats.cards, seen(), c.replay()!.inputs]).toEqual([0, earned, []]);
      record.push({ tag, gate: state.run.gateTick, news, teachers, detail: detail.length, slots: slots.length,
        face: cards[1]?.drawn, art: art().map(k => box(k.box)) });
    }
    const watch = route === 'pick' || route === 'seen' || route === 'again';
    if (watch) sample('park', true);
    mouse('pointerdown', middle);
    if (route === 'right') {
      // 14626 owns rejection. Even without it, a secondary button
      // cannot authenticate a compact flight or exchange the panel.
      for (let i = 0; i < 24; i++) {
        if (i === 8) mouse('pointerup', middle);
        frame();
        const m = c.ui().handMoment;
        if (m?.name === 'choice') {
          const slots = page().items.flatMap(k => k.kind !== 'text' && k.alpha > 0
            && (k.piece?.part === 'slot.hud' || k.piece?.part === 'slot.hud.final') ? [box(k.rect)] : []);
          expect(slots).not.toEqual(homes.map(box));
          expect(art().some(p => inside(p.box, homes[1]))).toBe(false);
        } else expect([m?.name, state.stats.cards, c.replay()!.inputs]).toEqual(['rest', 0, []]);
        expect(state.charges).toEqual(initial);
      }
      return;
    }
    for (let i = 0; i < 8; i++) {
      frame();
      expect(c.ui().handMoment?.name).toBe('rest');
      if (watch) sample('down' + i, true);
    }
    const charges = structuredClone(state.charges);
    let events = '[]';
    if (route === 'resized') {
      width += 20;
      Object.assign(win, { innerWidth: width });
      Object.assign(canvas, { width: width * dpr, clientWidth: width });
      win.dispatchEvent(new Event('resize'));
      for (let i = 0; i < 120 && (c.layout().widthPx !== width * dpr || state.run.frozen); i++) {
        await game.draw(); frame();
      }
      expect(c.layout().widthPx).toBe(width * dpr);
      const inputs = c.replay()!.inputs;
      expect(inputs.map(e => [e.type, e.tick])).toEqual([['freeze', 587], ['view', 599], ['thaw', 599]]);
      expect([state.stats.cards, state.charges, c.ui().handMoment?.name]).toEqual([0, charges, 'rest']);
      events = JSON.stringify(inputs);
    }
    const gate = state.run.gateTick;
    mouse(route === 'cancel' ? 'pointercancel' : 'pointerup', route === 'gap' ? gap : route === 'other' ? right : middle);
    if (route === 'cancel' || route === 'other' || route === 'gap' || route === 'resized') {
      for (let i = 0; i <= 24; i++) {
        frame();
        expect([state.stats.cards, JSON.stringify(c.replay()!.inputs), c.ui().handMoment?.name, state.charges])
          .toEqual([0, events, 'rest', charges]);
        expect(art().length).toBeLessThanOrEqual(1);
      }
      return;
    }
    const cues: ReturnType<typeof art>[] = [];
    const fly = ticksOf(settingNumber('level_up_choice_fly_from_s'));
    for (let step = 0; step < 24; step++) {
      frame();
      const m = c.ui().handMoment!;
      expect(m).toMatchObject({ name: 'choice', chosen: 1, step });
      if (watch) sample('C' + step, false);
      cues.push(art().slice(Number(m.parts.cards[1].light > 0)));
    }
    frame();
    expect([c.screen().id, state.stats.cards, c.replay()!.inputs])
      .toEqual(['hud', 1, [{ type: 'pick', position: 1, tick: gate }]]);
    if (!watch) {
      expect(cues[23]).toEqual([]);
      expect(state.charges).toEqual(initial);
      return;
    }
    const end = art()[0];
    expect(art()).toHaveLength(1);
    expect(end.clear && inside(end.box, homes[1])).toBe(true);
    console.log('PC14656', JSON.stringify({ pct, record, end, seen: seen(), faults: Object.fromEntries(faults) }));
    expect.soft(seen()).toEqual(credits);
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
