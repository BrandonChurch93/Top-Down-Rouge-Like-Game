// 037:6,12,14. A quiet portrait pick must fade in place over the real
// rack, not revert to the unadjusted hand. Same stage and app clock
// seams as tablet-pick-handoff-11721; inspect only submitted pages.
import styles from '../../src/data/ui/styles.json';
import { parsePaint } from '../../src/ui/compose';
import { words, nameOf } from '../../src/ui/words';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { PANE } from '../../src/ui/binders/hand-detail';
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit, SEED } from './helpers';
import { itemAddress } from '../../src/ui/item-art';
import type { Rect } from '../../src/ui/window-rule';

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

const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y && a.x + a.width <= b.x + b.width
  && a.y + a.height <= b.y + b.height;

const deal = ['knight_lance', 'blight_curse', 'relic_trolls_heart'];
const tips = [FIRST_CARD, CARD_TOOLS];
const gold = parsePaint(styles.focus_ring.gold)!;
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();
const xywh = (r: Rect) => [r.x, r.y, r.width, r.height];
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

// A tag can straddle a frame. Read the card's paint group by its printed
// name, including both rim and interior copies, never by a y threshold.
function read({ items }: Composed) {
  const frames = items.flatMap((i, n) => i.kind !== 'text' && i.alpha > 0 &&
    /^card\.frame\.(default|gold)$/.test(i.piece?.part ?? '') ? [n] : []);
  const ink = (s: string, from = 0, to = items.length) => items.slice(from, to).flatMap(i =>
    i.kind === 'text' && i.alpha * i.color.alpha > 0 && i.sizePx > 0 && clean(i.text) === clean(s) ? [i] : []);
  const label = words('run.card.badge_new');
  const cards = frames.map((n, j) => {
    const end = frames[j + 1] ?? items.length;
    const names = deal.filter(id => ink(nameOf(id), n, end).length > 0);
    const tags = ink(label, n, end).map(i => xywh(i.rect));
    return { names, frame: xywh(items[n]!.rect), tags };
  });
  const slots = items.flatMap(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part === 'slot.hud'
    && (!i.clip || inside(i.rect, i.clip)) ? [i.rect] : []);
  const rings = items.flatMap(i => i.kind !== 'text' && !i.piece && i.stroke?.color === gold.color
    && i.alpha * i.stroke.alpha > 0 && i.strokeW > 0 && (!i.clip || inside(i.rect, i.clip))
    ? [{ box: i.rect, alpha: i.alpha * i.stroke.alpha, width: i.strokeW }] : []);
  const heart = items.flatMap(i => i.kind !== 'text' && i.alpha > 0 && i.art?.address === itemAddress(deal[2]!)
    ? [{ box: i.rect, alpha: i.alpha }] : []);
  const rank = items.flatMap(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part === 'pips'
    && slots[6] && inside(i.rect, slots[6]) ? [i.piece.state] : []);
  const lessons = tips.filter(k => ink(words(k)).length > 0);
  return structuredClone({ cards, total: ink(label).length, slots, rings, heart, rank, lessons });
}

it('earned portrait 150 calm Heart fades once over its lit relic slot', async () => {
  expect(COMMITTED_FAULTS).toEqual([]);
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
  await game.ready;
  const c = game.core;

  const frame = () => {
    const n = sink.renders;
    next(time += 16.667);
    if (c.halted() || sink.renders === n) throw new Error('Lost the live submit');
  };
  const find = (id: string, enabled = true) => {
    const matches = sink.rendered!.controls.filter(t => !t.unseen && t.id === id && t.name !== PANE);
    if (matches.length !== 1 || matches[0]!.enabled !== enabled) throw new Error('Missing live target ' + id);
    return matches[0]!;
  };
  const down = new Map<number, { clientX: number; clientY: number; isPrimary: boolean }>();
  function send(pointerId: number, id?: string, cancel = false, enabled = true) {
    if (id) {
      const b = find(id, enabled).hit;
      down.set(pointerId, { clientX: (b.x + b.width / 2) * win.innerWidth / canvas.width,
        clientY: (b.y + b.height / 2) * win.innerHeight / canvas.height, isPrimary: down.size === 0 });
    }
    const point = down.get(pointerId);
    if (!point) throw new Error('Lift without a down');
    const e = Object.assign(new Event(id ? 'pointerdown' : cancel ? 'pointercancel' : 'pointerup', { cancelable: true }),
      { pointerId, pointerType: 'touch', button: cancel ? -1 : 0, buttons: id ? 1 : 0, ...point });
    Object.defineProperty(e, 'timeStamp', { value: time + 0.5 });
    (id ? canvas : win).dispatchEvent(e);
    if (!id) down.delete(pointerId);
    expect(c.halted()).toBe(false);
  }
  try {
    game.setTextSize(150);
    c.setReduceMotion('on');
    await saves.retry();
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    expect([c.window().touch, c.layout().family, c.store.textSizePct(), c.options().reduceMotion])
      .toEqual([true, 'upright_phone', 150, true]);
    send(1, 'menu.title.ride');
    send(1);
    for (let n = 0; n < handLimit(); n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      if (c.ui().handMoment?.name === 'rest') break;
    }
    const state = c.state()!, hand = state.run.overlay;
    if (hand?.kind !== 'hand') throw new Error('No earned hand');
    expect([hand.handNo, hand.op, hand.level, hand.cards.map(k => k.item), state.charges.reroll])
      .toEqual([1, 1, 2, deal, 1]);
    expect(hand.cards.every(k => k.isNew && !k.held && k.rank === 1)).toBe(true);
    const shot = () => read(sink.rendered!);
    const credit = () => [(c.ui().lessonsSeen ?? []).filter(k => tips.includes(k)),
      saves.account().first_ride.filter(k => tips.includes(k))];
    const actions = () => c.replay()!.inputs.slice(start);
    const start = c.replay()!.inputs.length;
    const hp = () => [state.rider.hp, state.rider.maxHp];
    const pending = () => [state.charges, state.build.weapons, state.build.relics, state.stats.cards,
      hp(), state.clock.tick, actions(), credit()];
    const before = structuredClone(pending()), charges = structuredClone(state.charges);
    const tick = state.clock.tick, count = state.stats.cards;
    for (let n = 0; n < 3; n++) frame();
    const rest = shot();
    expect([c.ui().handOpen, credit(), state.build.relics, state.run.gateTick >= hand.inputFrom])
      .toEqual([0, [[], []], [], true]);
    send(2, 'card:2');
    send(2);
    for (let n = 0; n < 9; n++) frame();
    expect([c.ui().handOpen, c.ui().handMoment?.name, pending()]).toEqual([2, 'rest', before]);
    const open = shot(), gate = state.run.gateTick;
    send(3, 'card:2');
    send(3);
    const pages: ReturnType<typeof read>[] = [];
    for (let step = 0; step < 24; step++) {
      frame();
      const moment = c.ui().handMoment;
      expect(moment).toMatchObject({ name: 'choice', step, steps: 24, chosen: 2, by: 'pick',
        parts: { flight: null, slotLit: true, pipBreath: null, sparks: null } });
      expect([pending(), state.run.gateTick]).toEqual([before, gate]);
      pages.push(shot());
    }
    frame();
    const hud = shot(), target = hud.slots[6]!;
    const granted = [c.screen().id, state.run.overlay, c.ui().handMoment, actions(),
      [...state.build.weapons, ...state.build.relics].map(k => [k.item, k.rank]), state.stats.cards, state.clock.tick];
    const faults = new Map<string, number[]>();
    const earned = new Set<string>();
    for (const [step, p] of [rest, open, ...pages].entries()) {
      const n = step - 2, visible = n < 9;
      const fail = (s: string) => faults.set(s, [...(faults.get(s) ?? []), n]);
      p.lessons.forEach(k => earned.add(k));
      if (!same(p.slots, hud.slots) || p.rank.length) fail('empty receiving rack');
      if (n < 0 ? p.rings.length : p.rings.length !== 1 || !same(p.rings[0]?.box, target)
        || p.rings[0]?.alpha !== gold.alpha || p.rings[0]?.width !== styles.focus_ring.gold_w) fail('steady stroke');
      if (visible) {
        if (p.total !== 3 || p.cards.length !== 3 || deal.some(id =>
          p.cards.filter(a => same(a.names, [id]) && a.tags.length === 1).length !== 1)) fail('one New per offer');
        if (n >= 0 && !same(p.cards.map(a => a.frame), open.cards.map(a => a.frame))) fail('card jump');
        if (n >= 0 && !same(p.cards.map(a => a.tags), open.cards.map(a => a.tags))) fail('tag drift or copy');
        if (n >= 0 && (!same(p.heart.map(a => a.box), open.heart.map(a => a.box))
          || p.heart.some(a => Math.abs(a.alpha - (1 - n / 9)) > 1e-6))) fail('stationary Heart fade');
      } else if (p.total || p.cards.length || p.heart.length) fail('after fade');
    }
    console.log('portrait calm', JSON.stringify({ gate, rest, open, zero: pages[0], hud, granted,
      hp: hp(), credit: credit(), counts: pages.map(p => [p.total, p.slots.length, p.rings.length]), faults: [...faults] }));
    expect(granted).toEqual(['hud', null, null, [{ type: 'pick', position: 2, tick: gate }],
      [['greatsword', 1], [deal[2], 1]], count + 1, tick + 1]);
    expect(state.charges).toEqual(charges);
    expect(credit()).toEqual([[...earned], [...earned]]);
    expect(before[4]).toEqual([45, 100]);
    expect([Math.floor(state.rider.hp), state.rider.maxHp]).toEqual([55, 100 * (1 + 0.10)]);
    expect(new Set(hud.slots.map(r => JSON.stringify(r))).size).toBe(12);
    expect([hud.slots.length, hud.rings, hud.heart.length, hud.rank]).toEqual([12, [], 1,
      ['diamond filled', ...Array(4).fill('diamond empty')]]);
    expect([hud.heart[0]!.alpha, inside(hud.heart[0]!.box, target)]).toEqual([1, true]);
    expect(open.heart.length).toBeGreaterThan(0);
    expect([...faults]).toEqual([]);
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
