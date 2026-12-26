// 037:6–7 and 056:1–2. Compare the first settled hand with the field
// submitted by the same touch ride, not a layout fixture or its own slots.
import '../ui/fit/limit-loop';
import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { PANE } from '../../src/ui/binders/hand-detail';
import { CARD_TOOLS, FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { itemAddress } from '../../src/ui/item-art';
import { DIM_LAYER, type Composed } from '../../src/ui/compose';
import type { Rect } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { handLimit } from './helpers';

// Same external stage, art and browser boundaries as tablet-reroll-rest-12446.
// Only render publishes a page; show alone is not a presentation.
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

const pair = [FIRST_CARD, CARD_TOOLS];
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();
const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const page = () => sink.rendered!;
const ink = (key: string) => page().items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
  && i.sizePx > 0 && clean(i.text) === clean(words(key)) ? [i] : []);
const pieces = (part: string) => page().items.flatMap(i =>
  i.kind !== 'text' && i.alpha > 0 && i.piece?.part === part ? [i] : []);

const box = (r: Rect) => [r.x, r.y, r.width, r.height];
const overlaps = (a: Rect, b: Rect) => a.x < b.x + b.width && a.x + a.width > b.x
  && a.y < b.y + b.height && a.y + a.height > b.y;
const readings = ['bar.health.track', 'icon.coin', 'icon.boss_skull', 'button.iconbox.pause'];
const rack = () => pieces('slot.hud').map(i => box(i.rect));
const strip = () => readings.map(part => pieces(part).map(i => box(i.rect)));
const sword = () => page().items.flatMap(i => i.kind !== 'text' && i.alpha > 0
  && i.art?.address === itemAddress('greatsword') ? [box(i.rect)] : []);

type Point = [number, number];
let destroy: (() => void) | undefined;
afterEach(() => {
  destroy?.();
  destroy = undefined;
  sink.shown = sink.rendered = null;
  vi.unstubAllGlobals();
});

it.each([100, 125, 150])('portrait %i percent: settled first touch hand keeps the field gear above the dim', async pct => {
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 393, innerHeight: 852, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: 393, height: 852, style: {}, clientWidth: 393,
    clientHeight: 852, isConnected: true, hidden: false, checkVisibility: () => true,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: win.innerWidth, height: win.innerHeight }) });
  let next!: FrameRequestCallback, time = 0;
  vi.stubGlobal('window', win);
  vi.stubGlobal('document', doc);
  vi.stubGlobal('getComputedStyle', () => ({}));
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => { next = f; return 1; });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: 'clock' }, saves);
  destroy = () => game.destroy();
  await game.ready;
  const c = game.core;
  const frame = (ticks = 1) => {
    const count = sink.renders;
    next(time += ticks * 16.667);
    if (sink.renders === count || !sink.rendered || c.halted()) throw new Error('No live submission');
  };
  if (pct !== 100) {
    game.setTextSize(pct);
    await saves.retry();
  }
  game.seedNextRun(20261202);
  await game.draw();
  frame();
  const ride = page().controls.find(t => t.id === 'menu.title.ride' && t.enabled && !t.unseen)!.hit;
  const point: Point = [ride.x + ride.width / 2, ride.y + ride.height / 2];
  for (const type of ['pointerdown', 'pointerup']) {
    const down = type === 'pointerdown';
    const event = Object.assign(new Event(type, { cancelable: true }), {
      clientX: point[0], clientY: point[1], pointerId: 1, pointerType: 'touch', isPrimary: true,
      button: 0, buttons: down ? 1 : 0,
    });
    Object.defineProperty(event, 'timeStamp', { value: time + (down ? 1 : 11) });
    (down ? canvas : win).dispatchEvent(event);
  }

  const atRest = () => {
    const s = c.state(), h = s?.run.overlay;
    return s && h?.kind === 'hand' && h.handNo === 1 && c.ui().handMoment?.name === 'rest'
      && s.run.gateTick >= h.inputFrom;
  };
  let field: { slots: number[][]; readings: number[][][]; sword: number[][]; tick: number } | undefined;
  for (let i = 0; i < handLimit() && !atRest(); i++) {
    if (c.asking() || game.world().entering) await game.draw();
    frame();
    const s = c.state();
    if (s && c.screen().id === 'hud' && !s.run.overlay && s.clock.tick > 0)
      field = { slots: rack(), readings: strip(), sword: sword(), tick: s.clock.tick };
  }
  if (!field || !atRest()) throw new Error('No live field followed by a settled first hand');
  const state = c.state()!, h = state.run.overlay;
  if (h?.kind !== 'hand') throw new Error('Lost the first hand');
  const { safe } = c.layout();
  const { controls, items } = page();
  const visible = controls.filter(t => !t.unseen && t.name !== PANE);
  const cards = visible.filter(t => t.id.startsWith('card:'));
  const tools = visible.filter(t => t.id.startsWith('run.card.tool_'));
  const fresh = ink('run.card.badge_new');
  const plates = pieces('plate.lesson');
  const slots = pieces('slot.hud');
  const dim = items.findIndex(i => i.kind === 'rect' && i[DIM_LAYER] && i.alpha * (i.fill?.alpha ?? 0) > 0);
  const credit = [c.ui().lessonsSeen ?? [], saves.account().first_ride].map(a => a.filter(k => pair.includes(k)));
  console.log('portrait rest', JSON.stringify({
    pct, safe, T: state.clock.tick, G: state.run.gateTick, unlock: h.inputFrom, field, dim,
    cards: h.cards.map(k => k.item), open: c.ui().handOpen, slots: rack(), strip: strip(), sword: sword(),
    tips: pair.map(k => [k, ink(k).length]), credit, pairSubmitted: c.handSubmittedPair(),
    controls: visible.map(t => [t.id, t.name, t.enabled, box(t.drawn), box(t.hit)]),
    paint: items.flatMap((i, n) => i.alpha > 0 && (i.kind === 'text' || i.piece || i.art)
      ? [[n, i.kind === 'text' ? clean(i.text) : i.piece?.part ?? i.art?.address,
        box(i.rect), i.alpha, i.clip && box(i.clip)]] : []),
  }));
  expect([c.window().touch, c.window().deviceScale, c.layout().family, c.store.textSizePct(),
    state.meta.seed, state.meta.start.level, c.ui().lesson?.device, h.handNo, h.op, h.level])
    .toEqual([true, 1, 'upright_phone', pct, 20261202, 'LA1.1', 'touch', 1, 1, 2]);
  expect(h.cards.map(k => k.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
  expect(field.slots).toHaveLength(12);
  expect(new Set(field.slots.map(r => r.join(','))).size).toBe(12);
  expect(field.sword).toHaveLength(1);
  expect.soft(slots, '6 weapon + 6 relic slots').toHaveLength(12);
  expect.soft(rack(), 'unchanged live gear geometry').toEqual(field.slots);
  expect.soft(sword(), 'Greatsword in its live seat').toEqual(field.sword);
  expect.soft(dim).toBeGreaterThanOrEqual(0);
  expect.soft(slots.every(i => items.indexOf(i) > dim && i.alpha === 1 && inside(i.rect, safe)
    && (!i.clip || inside(i.rect, i.clip)) && !plates.some(p => overlaps(p.rect, i.rect))
    && ![...cards, ...tools].some(t => overlaps(t.drawn, i.rect))), 'lit and clear of hand').toBe(true);
  expect.soft(strip(), 'field readouts stay put').toEqual(field.readings);
  for (const part of readings) {
    const marks = pieces(part);
    expect.soft(marks.length === 1 && items.indexOf(marks[0]) < dim, part + ' behind shade').toBe(true);
  }
  const under = items.slice(0, dim).flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0 ? [clean(i.text)] : []);
  expect.soft(under, 'kill count').toContain(String(state.stats.kills));
  expect.soft(items.some(i => i.kind === 'text' && i.alpha * i.color.alpha > 0 && /^\d+:\d\d$/.test(clean(i.text))),
    'centre clock removed').toBe(false);

  expect.soft(cards.map(t => t.id).sort()).toEqual(['card:0', 'card:1', 'card:2']);
  expect.soft(tools.map(t => t.id).sort()).toEqual(['banish', 'hold', 'reroll', 'skip'].map(k => 'run.card.tool_' + k));
  for (const card of cards) {
    expect.soft(fresh.filter(i => overlaps(i.rect, card.drawn)).length, card.name + ': New').toBe(1);
  }
  // LR493(7), LR497: 100 and 150 defer Tools. Even the 125 native
  // one-open fit can defer it (lay-nave125); neither tip is earned yet.
  expect.soft(ink(FIRST_CARD)).toHaveLength(1);
  expect.soft(ink(CARD_TOOLS).length).toBeLessThanOrEqual(pct === 125 ? 1 : 0);
  for (const key of pair) for (const t of ink(key)) {
    expect.soft(inside(t.rect, safe) && (!t.clip || inside(t.rect, t.clip))
      && plates.filter(p => inside(t.rect, p.rect) && inside(p.rect, safe)
        && ![...cards, ...tools].some(a => overlaps(p.rect, a.hit))).length === 1, key).toBe(true);
  }
  expect.soft(credit).toEqual([[], []]);
  expect.soft(c.replay()!.inputs.filter(i => i.type === 'pick' || i.type === 'reroll')).toEqual([]);
});
