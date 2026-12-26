// 037: the first Reroll replaces the deal, not the lit HUD under it.
// Reuse 11637's renderer boundary and real clock-driven touch route. Only
// submitted pages count: a hit refresh alone cannot prove a landing.
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { words } from '../../src/ui/words';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit, SEED } from './helpers';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { itemAddress } from '../../src/ui/item-art';
import type { Rect } from '../../src/ui/window-rule';
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';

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

const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();

const pair = [FIRST_CARD, CARD_TOOLS], lance = 'knight_lance';
const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y && a.x + a.width <= b.x + b.width
  && a.y + a.height <= b.y + b.height;
const xywh = (r: Rect) => [r.x, r.y, r.width, r.height];
import styles from '../../src/data/ui/styles.json';
import { parsePaint } from '../../src/ui/compose';

const gold = parsePaint(styles.focus_ring.gold)!;
function picture({ controls, items }: Composed, chosen: string) {
  const pieces = (part: string) => items.flatMap(i =>
    i.kind !== 'text' && i.piece?.part === part && i.alpha > 0 ? [i] : []);
  const ink = (key: string) => items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
    && i.sizePx > 0 && clean(i.text) === clean(words(key)) ? [i] : []);
  const labels = ink('run.card.badge_new');
  const pips = (r: Rect) => pieces('pips').filter(i => inside(i.rect, r)).map(i => i.piece?.state);
  const faces = controls.filter(c => !c.unseen && c.id.startsWith('card:')).map(({ id, name, drawn: b }) => {
    const own = labels.filter(({ rect: r }) => r.x >= b.x && r.x + r.width <= b.x + b.width);
    const rim = own.filter(i => i.rect.y < b.y && i.rect.y + i.rect.height > b.y
      && !i.clip && (i.fit ?? 1) >= 1);
    return { id, name, box: xywh(b), rim: rim.length, interior: own.filter(i => inside(i.rect, b)).length, pips: pips(b) };
  });
  const plates = pieces('plate.lesson').filter(i => !i.clip || inside(i.rect, i.clip));
  const lessons = pair.flatMap(key => ink(key).flatMap(i => {
    const under = plates.filter(p => inside(i.rect, p.rect));
    return under.length === 1 && (!i.clip || inside(i.rect, i.clip))
      ? [{ key, panel: xywh(under[0]!.rect), line: xywh(i.rect) }] : [];
  }));
  const art = (id: string) => items.flatMap(i => i.kind !== 'text' && i.alpha > 0 && i.art?.address === itemAddress(id)
    ? [{ box: i.rect, alpha: i.alpha, clear: !i.clip || inside(i.rect, i.clip) }] : []);
  const slots = pieces('slot.hud').map(i => ({ box: i.rect, alpha: i.alpha, clear: !i.clip || inside(i.rect, i.clip),
    rank: pips(i.rect) }));
  const rings = items.flatMap(i => i.kind !== 'text' && !i.piece && i.stroke?.color === gold.color
    && i.alpha * i.stroke.alpha > 0 && i.strokeW > 0 ? [{ box: i.rect, alpha: i.alpha, clip: !!i.clip }] : []);
  return structuredClone({ labels: labels.length, faces, slots, lessons, rings, art: art(chosen), sword: art('greatsword') });
}

const deal = [lance, 'blight_curse', 'relic_trolls_heart'];
const homes = [104, 154].flatMap(y => Array.from({ length: 6 }, (_, i) =>
  ({ x: 10 + 48 * i, y, width: 44, height: 44 })));
const rank = ['diamond filled', ...Array(4).fill('diamond empty')];
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const paidItems = ['iron_bulwark', 'longbow', 'spiked_flail'];
it.each(paidItems)('iPad 100 paid reroll to %s: live homes through the first combat frame', async item => {
  expect(SEED).toBe(20261202);
  expect(COMMITTED_FAULTS).toEqual([]);
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 1024, innerHeight: 768, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: 1024, height: 768, style: {}, clientWidth: 1024,
    clientHeight: 768, isConnected: true, hidden: false, checkVisibility: () => true,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 1024, height: 768 }) });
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
  const find = (id: string) => {
    const matches = sink.rendered!.controls.filter(t => !t.unseen && t.id === id);
    if (matches.length !== 1 || !matches[0]!.enabled) throw new Error('Missing live target ' + id);
    return matches[0]!;
  };
  const down = new Map<number, { clientX: number; clientY: number; isPrimary: boolean }>();
  function send(pointerId: number, id?: string) {
    if (id) {
      const b = find(id).hit;
      down.set(pointerId, { clientX: (b.x + b.width / 2) * 1024 / canvas.width,
        clientY: (b.y + b.height / 2) * 768 / canvas.height, isPrimary: down.size === 0 });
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
    await saves.retry();
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    expect([c.window().touch, c.window().deviceScale, c.layout().family, c.layout().pxPerUnit,
      c.store.textSizePct(), c.options().reduceMotion, c.flashing(), c.data.number('card_input_delay_s')])
      .toEqual([true, 1, 'ipad', 1, 100, false, 'on', 0.35]);
    send(1, 'menu.title.ride');
    send(1);
    for (let n = 0; n < handLimit(); n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      const m = c.ui().handMoment;
      if (m?.name === 'rest') break;
    }
    const state = c.state()!, hand = state.run.overlay;
    if (hand?.kind !== 'hand') throw new Error('No earned hand');

    const start = c.replay()!.inputs.length;
    const actions = () => c.replay()!.inputs.slice(start);
    const credit = () => (c.ui().lessonsSeen ?? []).filter(k => pair.includes(k));
    const build = () => [state.clock.tick, state.stats.cards, state.build.weapons, state.build.relics];
    const before = structuredClone(build()), charges = structuredClone(state.charges);
    const weapons = structuredClone(state.build.weapons), received = homes[1]!;
    const read = () => picture(sink.rendered!, item);
    const first = read();
    expect([hand.handNo, hand.level, hand.op, hand.cards.map(k => k.item), charges.reroll, weapons.length,
      c.ui().handMoment?.name, c.handSubmittedPair(), credit()]).toEqual([1, 2, 1, deal, 1, 1, 'rest', true, []]);
    expect(first.slots.map(s => s.box)).toEqual(homes);
    expect(first.slots.every(s => s.alpha === 1 && s.clear)).toBe(true);
    expect(first.slots[1]!.rank).toEqual([]);
    const faults = new Map<string, string[]>(), trace: unknown[] = [];
    const note = (at: string, ok: boolean, why: string) => {
      if (!ok) faults.set(why, [...(faults.get(why) ?? []), at]);
    };
    function watch(at: string, visible: (string | null)[] | null) {
      const p = read();
      trace.push([at, state.clock.tick, state.run.gateTick, p.slots.length, p.slots[0]?.box,
        p.slots[1], p.labels, p.faces.map(f => [f.name, f.rim, f.interior]), p.art]);
      note(at, same(p.slots, first.slots) && same(p.sword, first.sword), 'original twelve lit homes and Greatsword');
      if (visible) {
        note(at, same(p.faces.map(f => f.name), visible.map(id => 'card ' + id)), 'exposed faces');
        note(at, p.labels === visible.length && p.faces.every(f => f.rim === 1 && f.interior === 0),
          'one New on each exposed rim');
      }
      return p;
    }
    watch('opening', deal);
    send(2, 'run.card.tool_reroll');
    frame();
    watch('tool-down', deal);
    expect([actions(), state.charges, build(), credit(), hand.op]).toEqual([[], charges, before, [], 1]);
    const charge = state.run.gateTick;
    send(2);
    const spent = { ...charges, reroll: 0 }, paid = [{ type: 'reroll', tick: charge }];
    const pending = () => {
      expect(state.run.overlay).toBe(hand);
      expect([actions(), state.charges, build(), credit(), hand.handNo, hand.op])
        .toEqual([paid, spent, before, [], 1, 2]);
    };
    const swap = ticksOf(settingNumber('level_up_chain_swap_s'));
    const settle = ticksOf(settingNumber('level_up_chain_input_opens_s'));
    expect([swap, settle]).toEqual([15, 18]);
    for (let n = 0; n < swap + settle; n++) {
      frame();
      pending();
      const m = c.ui().handMoment!;
      expect([m.name, m.step]).toEqual(n < swap ? ['swap', n] : ['settle', n - swap]);
      if (n < swap) expect(m.parts.swap! < .5).toBe(n < 8);
      watch(m.name + ':' + m.step, n < 8 ? deal : hand.cards.map(k => k.item));
    }
    frame();
    pending();
    expect(c.ui().handMoment?.name).toBe('rest');
    const offers = hand.cards.map(k => k.item);
    expect([...offers].sort()).toEqual([...paidItems].sort());
    expect(hand.cards.every(k => k.kind === 'weapon' && k.rank === 1 && k.isNew && !k.held)).toBe(true);
    const position = offers.indexOf(item), card = 'card:' + position;
    const rest = watch('rest', offers);
    const hit = structuredClone(find(card).hit);
    send(3, card);
    frame();
    pending();
    watch('read-down', offers);
    for (let n = 0; n < ticksOf(settingNumber('level_up_long_press_s')); n++) {
      frame();
      pending();
      // The detail sheet can itself contain a separate New.
      watch('hold:' + n, c.ui().handDetail ? null : offers);
    }
    expect(c.ui().handDetail).toEqual({ card: position });
    send(3);
    frame();
    pending();
    expect([c.ui().handDetail ?? null, find(card).hit, watch('lift', offers).faces]).toEqual([null, hit, rest.faces]);
    send(4, card);
    frame();
    pending();
    watch('pick-down', offers);
    const gate = state.run.gateTick;
    send(4);
    const wait = settingNumber('level_up_choice_fly_from_s'), fly = ticksOf(wait);
    const land = ticksOf(wait + settingNumber('level_up_choice_fly_s'));
    const span = ticksOf(settingNumber('level_up_choice_s')), fall = ticksOf(settingNumber('level_up_choice_fall_s'));
    expect(span).toBe(24);
    const atHome = (p: ReturnType<typeof read>) => p.art.filter(a => a.clear && a.alpha === 1 && inside(a.box, received));
    const arrivals = [];
    for (let step = 0; step < span; step++) {
      frame();
      pending();
      expect(state.run.gateTick).toBe(gate);
      expect(c.ui().handMoment).toMatchObject({ name: 'choice', by: 'pick', chosen: position, step, steps: span });
      const at = 'pick:' + step, p = watch(at, step < fall ? offers : [item]);
      if (step >= fly && step < land) {
        const cue = p.art.at(-1);
        note(at, p.art.length === 2 && !!cue?.clear && cue.alpha === 1, 'single visible flight beside face art');
      }
      if (step >= land) arrivals.push({ at, art: atHome(p) });
    }
    frame();
    const hud = read();
    expect([c.screen().id, state.run.overlay, c.ui().handMoment, actions(), credit(), state.clock.tick,
      state.run.gateTick, state.stats.cards, state.charges, state.build.relics])
      .toEqual(['hud', null, null, [...paid, { type: 'pick', position, tick: gate }], pair,
        Number(before[0]) + 1, gate + 1, Number(before[1]) + 1, spent, before[3]]);
    expect(state.build.weapons.slice(0, 1)).toEqual(weapons);
    expect(state.build.weapons).toHaveLength(2);
    expect(state.build.weapons[1]).toMatchObject({ item, rank: 1 });
    expect(hud.slots.map(s => s.box)).toEqual(homes);
    expect(hud.slots[1]!.rank).toEqual(rank);
    const actual = atHome(hud);
    expect(actual).toHaveLength(1);
    for (const a of arrivals) note(a.at, same(a.art, actual), 'no gap at receiving home before combat');
    console.log('paid-route', JSON.stringify({ item, offers, position, charge, gate, fly, land, actions: actions(),
      trace, actual, faults: Object.fromEntries(faults) }));
    expect(Object.fromEntries(faults)).toEqual({});
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
