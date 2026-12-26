// A weapon can prove the paid layout without proving its neighbor's relic
// press, flight or quiet arrival. Exercise both on the live app clock.
import { words } from '../../src/ui/words';
import styles from '../../src/data/ui/styles.json';
import { parsePaint } from '../../src/ui/compose';
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit } from './helpers';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { itemAddress } from '../../src/ui/item-art';
import type { Rect } from '../../src/ui/window-rule';
import { settingNumber, settingNumbers } from '../../src/data/index';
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

const pair = [FIRST_CARD, CARD_TOOLS];
const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y && a.x + a.width <= b.x + b.width
  && a.y + a.height <= b.y + b.height;

const gold = parsePaint(styles.focus_ring.gold)!;
function read({ items }: Composed, item: string) {
  const slots = items.flatMap(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part === 'slot.hud' ? [i.rect] : []);
  const rings = items.flatMap((i, j) => i.kind !== 'text' && !i.piece && i.stroke?.color === gold.color
    && i.alpha * i.stroke.alpha > 0 && i.strokeW > 0
    ? [{ box: i.rect, kind: i.kind, fill: i.fill, stroke: i.stroke, width: i.strokeW, alpha: i.alpha,
      clear: !i.clip && !items.slice(j + 1).some(k => k.alpha > 0 && k.rect.x < i.rect.x + i.rect.width
        && k.rect.x + k.rect.width > i.rect.x && k.rect.y < i.rect.y + i.rect.height && k.rect.y + k.rect.height > i.rect.y) }] : []);
  const art = items.flatMap(i => i.kind !== 'text' && i.art?.address === itemAddress(item) && i.alpha > 0
    ? [{ box: i.rect, alpha: i.alpha, clear: !i.clip || inside(i.rect, i.clip) }] : []);
  const rank = items.flatMap(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part === 'pips'
    && slots[settingNumbers('slot_counts')[0]!] && inside(i.rect, slots[settingNumbers('slot_counts')[0]!]) ? [i.piece.state] : []);
  return structuredClone({ slots, rings, art, rank });
}


const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();

const xywh = (r: Rect) => [r.x, r.y, r.width, r.height];

function layout({ controls, items }: Composed) {
  const pieces = (part: string) => items.flatMap(i =>
    i.kind !== 'text' && i.piece?.part === part && i.alpha > 0 ? [i] : []);
  const ink = (key: string) => items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
    && i.sizePx > 0 && clean(i.text) === clean(words(key)) ? [i] : []);
  const labels = ink('run.card.badge_new');
  const pips = (r: Rect) => pieces('pips').filter(i => inside(i.rect, r)).sort((a, b) => a.rect.x - b.rect.x).map(i => i.piece?.state);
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
    tools, icons, lessons, slots, text, rank: slots[settingNumbers('slot_counts')[0]!] ? pips(slots[settingNumbers('slot_counts')[0]!]) : [] });
}

const gap = (a: Rect, b: Rect) => Math.max(a.x - b.x - b.width, b.x - a.x - a.width,
  a.y - b.y - b.height, b.y - a.y - a.height);

it.each(['hold', 'quick', 'hold calm', 'quick calm', 'upgrade', 'upgrade calm'])('paid tablet relic: %s', async route => {
  const calm = route.endsWith('calm'), mixed = route.startsWith('upgrade');
  const relic = mixed ? 'relic_lodestone' : 'relic_trolls_heart';
  expect(COMMITTED_FAULTS).toEqual([]);
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 1024, innerHeight: 768, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: 1024, height: 768, style: {}, clientWidth: 1024,
    clientHeight: 768, isConnected: true, hidden: false, checkVisibility: () => true,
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
  const find = (id: string) => {
    const matches = sink.rendered!.controls.filter(t => !t.unseen && t.id === id);
    if (matches.length !== 1 || !matches[0]!.enabled) throw new Error('Missing live target ' + id);
    return matches[0]!;
  };
  const down = new Map<number, { clientX: number; clientY: number; isPrimary: boolean }>();
  function send(pointerId: number, id?: string) {
    if (id) {
      const b = find(id).hit;
      down.set(pointerId, { clientX: (b.x + b.width / 2) * win.innerWidth / canvas.width,
        clientY: (b.y + b.height / 2) * win.innerHeight / canvas.height, isPrimary: down.size === 0 });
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
    game.seedNextRun(mixed ? 20261215 : 20261203);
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
    const ready = () => {
      for (let i = 0; i < handLimit() && (state.run.gateTick < hand.inputFrom || c.ui().handMoment?.name !== 'rest'); i++) frame();
      expect(c.ui().handMoment?.name).toBe('rest');
      expect(state.run.gateTick).toBeGreaterThanOrEqual(hand.inputFrom);
    };
    ready();
    const before = structuredClone({ charges: state.charges, weapons: state.build.weapons,
      relics: state.build.relics, cards: state.stats.cards, tick: state.clock.tick });
    const start = c.replay()!.inputs.length, actions = () => c.replay()!.inputs.slice(start);
    expect([hand.handNo, hand.op, before.charges.reroll, who()]).toEqual([1, 1, 1, []]);
    send(2, 'run.card.tool_reroll');
    frame();
    const charge = state.run.gateTick;
    send(2);
    frame();
    ready();
    const paid = [{ type: 'reroll', tick: charge }], spent = { ...before.charges, reroll: 0 };
    const unpicked = () => {
      expect(state.run.overlay).toBe(hand);
      expect([hand.op, actions(), state.charges, state.build.weapons, state.build.relics, state.stats.cards, state.clock.tick, who()])
        .toEqual([2, paid, spent, before.weapons, before.relics, before.cards, before.tick, []]);
    };
    unpicked();
    const position = hand.cards.findIndex(k => k.item === relic), card = 'card:' + position;
    const page = () => layout(sink.rendered!), art = () => read(sink.rendered!, relic);
    const rest = page(), initial = art(), pos = settingNumbers('slot_counts')[0]! + before.relics.length;
    const target = initial.slots[pos]!;
    console.log('rest', JSON.stringify({ route, charge, gate: state.run.gateTick, cards: hand.cards, initial, faces: rest.faces }));
    expect(hand.cards[position]).toMatchObject({ kind: 'relic', rank: 1, isNew: true });
    expect(find(card).name).toBe('card ' + relic);
    if (mixed) expect(hand.cards.some(k => !k.isNew && k.rank === 2)).toBe(true);
    else {
      expect([charge, state.run.gateTick, position, hand.cards.map(k => k.item)])
        .toEqual([693, 715, 2, ['knight_lance', 'longbow', relic]]);
      expect([initial.slots.length, pos, target, initial.rings, initial.art.length])
        .toEqual([12, 6, { x: 10, y: 154, width: 44, height: 44 }, [], 1]);
      expect(inside(initial.art[0]!.box, find(card).drawn)).toBe(true);
      expect([rest.total, rest.lessons.map(l => l.key), rest.faces.length]).toEqual([3, pair, 3]);
      for (const f of rest.faces) expect([f.rim, f.interior, f.pips])
        .toEqual([1, 0, ['star filled', ...Array(4).fill('diamond empty')]]);
    }
    const hits = () => structuredClone(sink.rendered!.controls.filter(t => !t.unseen).map(t => [t.id, t.enabled, t.hit]));
    const base = hits(), faults = new Set<string>();
    const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
    const stable = (why: string) => {
      unpicked();
      const p = page();
      if (!same([p.faces, p.total, p.tools, p.text, p.lessons, hits(), art()],
        [rest.faces, rest.total, rest.tools, rest.text, rest.lessons, base, initial])) faults.add(why);
      console.log(why, JSON.stringify({ gate: state.run.gateTick, labels: p.total, tips: p.lessons.map(l => l.key) }));
    };
    if (route.startsWith('hold')) {
      send(3, card);
      frame();
      stable('down');
      for (let i = 0; i < ticksOf(settingNumber('level_up_long_press_s')); i++) frame();
      expect(c.ui().handDetail).toEqual({ card: position });
      unpicked();
      send(3);
      frame();
      expect(c.ui().handDetail ?? null).toBeNull();
      stable('lift');
    }
    send(4, card);
    if (route.startsWith('hold')) {
      frame();
      stable('new down');
    }
    const gate = state.run.gateTick;
    send(4);
    const shots: ReturnType<typeof read>[] = [];
    const fly = ticksOf(settingNumber('level_up_choice_fly_from_s'));
    const fall = ticksOf(settingNumber('level_up_choice_fall_s'));
    const fade = ticksOf(settingNumber('level_up_reduce_motion_fade_s'));
    for (let step = 0; step < 24; step++) {
      frame();
      expect(c.ui().handMoment).toMatchObject({ name: 'choice', by: 'pick', chosen: position, step, steps: 24 });
      unpicked();
      const p = page(), a = art();
      shots.push(a);
      if (mixed) {
        expect(a.slots).toEqual(initial.slots);
        expect(a.rank).toEqual([]);
        expect(p.lessons.map(l => l.key)).toEqual(pair);
        if (calm) {
          expect(a.rings).toEqual([{ box: target, kind: 'rect', fill: null, stroke: gold,
            width: styles.focus_ring.gold_w, alpha: 1, clear: true }]);
          expect(a.art.map(k => k.box)).toEqual(step < fade ? [initial.art[0]!.box] : []);
        } else {
          expect([a.rings, a.art.length]).toEqual([[], 1 + Number(step >= fly)]);
          if (step === 23) expect(a.art[1]).toEqual({ box: { x: 14, y: 158, width: 36, height: 36 }, alpha: 1, clear: true });
        }
        continue;
      }
      if (!same(a.slots, initial.slots) || a.rank.length) faults.add('early rank or gear movement');
      const count = calm ? (step < fade ? 3 : 0) : step < fall ? 3 : 1;
      if (p.total !== count || (count && (p.faces.length !== count || p.faces.some(f => f.rim !== 1 || f.interior
          || f.pips.length !== 5 || f.pips[0] !== 'star filled')))) faults.add('rim or rank');
      if (!same(p.lessons, rest.lessons)) faults.add('lessons');
      if (calm) {
        if (!same(a.rings, [{ box: target, kind: 'rect', fill: null, stroke: gold,
          width: styles.focus_ring.gold_w, alpha: 1, clear: true }])) faults.add('missing or wrong receiving ring');
        if (a.art.length !== Number(step < fade) || a.art.some(k => !same(k.box, initial.art[0]!.box)))
          faults.add('quiet movement');
      } else {
        if (a.rings.length || a.art.length !== 1 + Number(step >= fly)) faults.add('flight count');
        if (a.art.length === 2) {
          const cue = a.art[1]!;
          if (!cue.clear || cue.alpha !== 1) faults.add('clipped or dim');
          for (const ink of p.text) if (gap(cue.box, ink.box) < 2) faults.add('text: ' + ink.word);
          for (const { key, panel: [x, y, width, height] } of p.lessons)
            if (gap(cue.box, { x, y, width, height }) < 2) faults.add('panel: ' + key);
        }
      }
    }
    frame();
    const hud = art();
    console.log('land', JSON.stringify({ route, gate, counts: shots.map(k => [k.art.length, k.rings.length]),
      arrival: hud.art, rank: hud.rank, actions: actions(), faults: [...faults] }));
    expect([c.screen().id, state.run.overlay, actions(), state.charges, state.build.weapons,
      state.stats.cards, state.build.relics.length, hud.rings])
      .toEqual(['hud', null, [...paid, { type: 'pick', position, tick: gate }], spent,
        before.weapons, before.cards + 1, before.relics.length + 1, []]);
    expect(state.build.relics.at(-1)).toMatchObject({ item: relic, rank: 1 });
    if (!mixed) {
      expect([who(), hud.art, hud.rank, hud.slots]).toEqual([pair,
        [{ box: { x: 14, y: 158, width: 36, height: 36 }, alpha: 1, clear: true }],
        ['diamond filled', ...Array(4).fill('diamond empty')], initial.slots]);
      if (!calm) {
        const moves = shots.slice(fly).map(k => k.art.at(1)?.box);
        expect.soft(moves.at(-1)).toEqual(hud.art[0]!.box);
        expect.soft(new Set(moves.map(k => k?.x)).size).toBe(24 - fly);
      }
    }
    expect([...faults]).toEqual([]);
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
