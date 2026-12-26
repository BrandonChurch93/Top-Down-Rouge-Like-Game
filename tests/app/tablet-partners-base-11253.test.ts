// Native 100% still repeats the rim badge inside the face. Follow the
// actual earned deal and paid replacement, not a synthesized overlay.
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

const pair = [FIRST_CARD, CARD_TOOLS];
const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y && a.x + a.width <= b.x + b.width
  && a.y + a.height <= b.y + b.height;

const gold = parsePaint(styles.focus_ring.gold)!;
function read({ items }: Composed, item: string, pos: number) {
  const slots = items.flatMap(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part === 'slot.hud' ? [i.rect] : []);
  const rings = items.flatMap((i, j) => i.kind !== 'text' && !i.piece && i.stroke?.color === gold.color
    && i.alpha * i.stroke.alpha > 0 && i.strokeW > 0
    ? [{ box: i.rect, kind: i.kind, fill: i.fill, stroke: i.stroke, width: i.strokeW, alpha: i.alpha,
      clear: !i.clip && !items.slice(j + 1).some(k => k.alpha > 0 && k.rect.x < i.rect.x + i.rect.width
        && k.rect.x + k.rect.width > i.rect.x && k.rect.y < i.rect.y + i.rect.height && k.rect.y + k.rect.height > i.rect.y) }] : []);
  const art = items.flatMap(i => i.kind !== 'text' && i.art?.address === itemAddress(item) && i.alpha > 0
    ? [{ box: i.rect, alpha: i.alpha, clear: !i.clip || inside(i.rect, i.clip) }] : []);
  const rank = items.flatMap(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part === 'pips'
    && slots[pos] && inside(i.rect, slots[pos]) ? [i.piece.state] : []);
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
  return structuredClone({ faces, total: labels.length, tools, icons, lessons, slots, text, ranks: slots.map(pips) });
}

const items = ['iron_bulwark', 'knight_lance', 'relic_fletching'];
const cases = [100, 125, 150].flatMap(pct => [false, true].map(calm => ({ pct, calm })));
it.each(cases)('earned pair through paid redraw quiet=$calm text=$pct', async ({ calm, pct }) => {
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
  const kept = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(kept) });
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
    const matches = sink.rendered!.controls.filter(t => !t.unseen && t.id === id);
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
    game.setTextSize(pct);
    if (calm) c.setReduceMotion('on');
    await saves.retry();
    game.seedNextRun(20261215);
    await game.draw();
    frame();
    expect([c.window().touch, c.window().deviceScale, c.layout().family, c.layout().pxPerUnit,
      c.store.textSizePct(), c.options().reduceMotion, c.flashing(), c.data.number('card_input_delay_s')])
      .toEqual([true, 1, 'ipad', 1, pct, calm, calm ? 'reduced' : 'on', 0.35]);
    send(1, 'menu.title.ride');
    send(1);
    const entry = [];
    for (let n = 0; n < handLimit(); n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      const m = c.ui().handMoment;
      if (m?.name === 'rest') break;
      if (m?.name === 'entrance') {
        const p = layout(sink.rendered!);
        entry.push({ step: m.step, faces: p.faces, total: p.total, lessons: p.lessons.map(l => l.key), pair: c.handSubmittedPair() });
      }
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
    const mixed = ['longbow', 'greatsword', 'relic_lodestone'];
    const page = () => layout(sink.rendered!);
    const first = page();
    const gear = (p: typeof first) => {
      const sword = read(sink.rendered!, 'greatsword', 0).art.filter(a => p.slots[0] && inside(a.box, p.slots[0]));
      return { slots: p.slots, ranks: p.ranks, sword };
    };
    const openingGear = pct !== 125 ? gear(first) : null;
    const boxes = pct === 100 ? [24, 354, 684].map(x => [x, 313.5, 316, 285])
      : pct === 125 ? [[19, 309.5, 324, 296.5], [357, 309.5, 324, 296.5], [695, 309.5, 310, 296.5]]
        : [[24, 293, 481, 108], [24, 421, 481, 116], [24, 557, 481, 108], [519, 293, 481, 372]];
    const check = (p: typeof first, redraw: boolean) => {
      const ids = redraw ? mixed : items;
      expect(hand.cards.map(k => [k.item, k.rank, k.isNew])).toEqual(ids.map((id, i) =>
        [id, redraw && i === 1 ? 2 : 1, !redraw || i !== 1]));
      expect.soft(p.faces.slice(0, 3).map(f => f.name)).toEqual(ids.map(id => 'card ' + id));
      expect.soft(p.faces.map(f => f.box)).toEqual(boxes);
      expect(p.lessons.map(l => l.key)).toEqual(pct === 150 ? [FIRST_CARD] : pair);
      if (pct === 150) {
        // The pane repeats the open choice, not a fourth offer.
        expect.soft(p.faces[3]).toMatchObject({ name: 'card pane', rim: 1, interior: 0 });
        expect.soft(p.total).toBe(redraw ? 3 : 4);
      }
      if (pct !== 125) {
        expect(p.tools.map(t => t.slice(1))).toEqual([358, 442, 526, 610].map(x => [x, pct === 100 ? 617.5 : 665, 56, 60.5]));
        if (redraw) expect(p.text.map(t => t.word)).toContain('Rank 1 to 2');
      }
      const badges = p.faces.slice(0, 3).map(f => [f.rim, f.interior]);
      expect.soft(badges, redraw ? 'replacement labels' : 'opening labels')
        .toEqual(ids.map((_, i) => [Number(!redraw || i !== 1), 0]));
      if (pct !== 150) expect.soft(p.total).toBe(redraw ? 2 : 3);
      for (const [i, f] of p.faces.slice(0, 3).entries()) {
        const up = redraw && i === 1;
        expect.soft(f.pips).toEqual([...(up ? ['diamond filled'] : []),
          pct === 125 ? 'star filled' : 'diamond filled', ...Array(up ? 3 : 4).fill('diamond empty')]);
      }
      if (pct !== 150) expect.soft(p.tools).toHaveLength(4);
      console.log('rest', JSON.stringify({ pct, calm, redraw, gate: state.run.gateTick, input: hand.inputFrom,
        pair: c.handSubmittedPair(), faces: p.faces, total: p.total, lessons: p.lessons, tools: p.tools,
        icons: p.icons, slots: p.slots.map(xywh), text: p.text.map(t => t.word) }));
    };
    check(first, false);
    const portraits = ['longbow', 'rune_stones'].map(id =>
      read(sink.rendered!, id, 6).art.filter(a => a.clear && inside(a.box, find('card:2').drawn)));
    console.log('entrance', JSON.stringify({ pct, calm, portraits, counts: entry.map(e => e.total), last: entry.at(-1) }));
    if (pct !== 150) {
      expect.soft(portraits.map(p => p.length)).toEqual([1, 1]);
      expect.soft(Math.max(...entry.map(e => e.total))).toBeLessThanOrEqual(3);
    }
    const reroll = 'run.card.tool_reroll';
    const hit = structuredClone(find(reroll).hit);
    send(2, reroll);
    frame();
    expect.soft(find(reroll).hit).toEqual(hit);
    const charge = state.run.gateTick;
    send(2);
    frame();
    const snaps = [];
    const holdPair = pct === 100;
    for (let i = 0; i < handLimit() && c.ui().handMoment?.name !== 'rest'; i++) {
      const m = c.ui().handMoment!;
      const phase = m.name !== 'swap' ? m.name : m.parts.swap! < .5 ? 'old' : 'new';
      const p = page();
      if (pct !== 125) expect(who(), phase + ':' + m.step).toEqual([]);
      snaps.push({ phase, step: m.step, total: p.total, faces: p.faces, tools: p.tools, slots: p.slots,
        gear: pct !== 125 ? gear(p) : null,
        lessons: p.lessons, icons: p.icons, pair: c.handSubmittedPair() });
      frame();
    }
    ready();
    const rest = page();
    check(rest, true);
    expect(snaps).toHaveLength(33);
    if (holdPair) {
      expect(first.lessons.map(l => l.key)).toEqual(pair);
      expect(first.lessons.map(l => l.panel)).toEqual([[114, 209, 281, 36], [403, 209, 507, 36]]);
      expect(rest.lessons).toEqual(first.lessons);
    }
    if (pct !== 125) {
      if (!holdPair) {
        expect(rest.lessons).toEqual([{ key: FIRST_CARD, panel: [306.5, 209, 411, 48], line: [336.5, 209, 351, 48] }]);
      }
      expect(first.slots.map(xywh)).toEqual([104, 154].flatMap(y =>
        Array.from({ length: 6 }, (_, i) => [10 + 48 * i, y, 44, 44])));
      expect(openingGear?.sword).toEqual([{ box: { x: 14, y: 108, width: 36, height: 36 }, clear: true, alpha: 1 }]);
      const incorrect = snaps.filter((s, i) => {
        const old = i < 8, ref = old ? first : rest;
        expect([s.phase, s.step, s.faces.map(f => f.name)]).toEqual([
          old ? 'old' : i < 15 ? 'new' : 'settle', i < 15 ? i : i - 15, ref.faces.map(f => f.name)]);
        expect(s.phase === 'old').toBe(old);
        if (holdPair) expect(s.lessons, s.phase + ':' + s.step).toEqual(first.lessons);
        else expect(s.lessons, s.phase + ':' + s.step).toEqual(rest.lessons);
        expect(s.gear, s.phase + ':' + s.step).toEqual(openingGear);
        expect(s.tools).toEqual(first.tools);
        expect(s.faces.map(f => f.box)).toEqual(boxes);
        expect(s.faces.map(f => f.pips)).toEqual(ref.faces.map(f => f.pips));
        return s.total !== (old ? 3 : 2) + Number(pct === 150)
          || s.faces.some((f, j) => f.interior !== 0 || f.rim !== Number(old || j !== 1));
      });
      expect.soft(incorrect.map(s => [s.phase, s.step, s.total])).toEqual([]);
      expect(gear(rest)).toEqual(openingGear);
    }
    const unique = [...new Set(snaps.map(s => JSON.stringify([s.phase, s.total, s.faces.map(f => f.box),
      s.tools, s.slots.length, s.lessons.map(l => l.key), s.icons.map(k => k.alpha), s.pair])))];
    console.log('paid', JSON.stringify({ pct, calm, charge, counts: snaps.map(s => s.total), unique: unique.map(v => JSON.parse(v)) }));
    expect(state.run.overlay).toBe(hand);
    expect([hand.op, actions(), state.charges, state.build.weapons, state.build.relics, state.stats.cards, state.clock.tick, who()])
      .toEqual([2, [{ type: 'reroll', tick: charge }], { ...before.charges, reroll: 0 },
        before.weapons, before.relics, before.cards, before.tick, []]);
    expect([charge, hand.inputFrom, state.run.gateTick]).toEqual([495, 516, 517]);
    find(reroll, false);
    if (pct !== 150) {
      expect.soft(rest.tools).toEqual(first.tools);
      expect.soft(rest.faces.map(f => f.box)).toEqual(boxes);
      expect.soft(snaps.filter(s => s.total > (s.phase === 'old' ? 3 : 2)).map(s => s.step)).toEqual([]);
    }
    if (pct === 125) {
      expect(first.lessons.map(l => l.key)).toEqual(pair);
      expect(first.slots).toHaveLength(12);
      expect(rest.lessons).toEqual(first.lessons);
      expect(snaps).toHaveLength(33);
      for (const [i, s] of snaps.entries()) {
        expect(s.phase === 'old').toBe(i < 8);
        expect([s.faces, s.tools, s.slots, s.lessons]).toEqual([i < 8 ? first.faces : rest.faces,
          first.tools, first.slots, first.lessons]);
      }
      return;
    }

    // Follow the paid offer through a dropped drag and a real upgrade.
    // The pane shares an id with its row. A lone survivor can be card:0.
    const target = (name: string) => {
      const hits = sink.rendered!.controls.filter(k => !k.unseen && k.enabled && k.name === name);
      expect(hits).toHaveLength(1);
      return hits[0]!;
    };
    const touch = (pointerId: number, kind: string, b: Rect, ms: number) => {
      const start = kind === 'pointerdown', move = kind === 'pointermove';
      const e = Object.assign(new Event(kind, { cancelable: true }), { pointerId, pointerType: 'touch',
        isPrimary: true, button: move || kind === 'pointercancel' ? -1 : 0, buttons: start || move ? 1 : 0,
        clientX: b.x + b.width / 2, clientY: b.y + b.height / 2 });
      Object.defineProperty(e, 'timeStamp', { value: time + ms });
      (start ? canvas : win).dispatchEvent(e);
    };
    const tap = (pointer: number, b: Rect) => {
      touch(pointer, 'pointerdown', b, 1);
      touch(pointer, 'pointerup', b, 12);
    };
    const paid = [{ type: 'reroll', tick: charge }], spent = { ...before.charges, reroll: 0 };
    const unpicked = () => {
      expect(state.run.overlay).toBe(hand);
      expect([actions(), state.charges, state.stats.cards, state.build.weapons, state.build.relics,
        state.clock.tick, hand.op, hand.inputFrom, who()]).toEqual([paid, spent, before.cards,
        before.weapons, before.relics, before.tick, 2, 516, []]);
    };
    const stable = (gate: number) => {
      unpicked();
      const p = page();
      expect([state.run.gateTick, c.ui().handMoment?.name, c.ui().handDetail ?? null, c.ui().handOpen ?? null,
        p.faces, p.total, p.tools, p.lessons]).toEqual([gate, 'rest', null, pct === 150 ? 0 : null,
        rest.faces, rest.total, rest.tools, rest.lessons]);
      expect(target('card greatsword').id).toBe('card:1');
      find(reroll, false);
    };
    expect(before.weapons.map(w => [w.item, w.rank])).toEqual([['greatsword', 1]]);
    frame();
    stable(518);
    const origin = target('card greatsword').hit, away = target('card relic_lodestone').hit;
    touch(3, 'pointerdown', origin, 1);
    touch(3, 'pointermove', away, 4);
    touch(3, 'pointermove', origin, 8);
    touch(3, 'pointerup', origin, 12);
    frame();
    stable(519);
    tap(4, target('card greatsword').hit);
    const rank = ['diamond filled', 'diamond filled', ...Array(3).fill('diamond empty')];
    if (pct === 150) {
      frame();
      unpicked();
      const pane = target('card pane'), p = page();
      expect([state.run.gateTick, c.ui().handMoment?.name, c.ui().handOpen, pane.id, xywh(pane.drawn),
        p.total, p.faces.slice(0, 3)]).toEqual([520, 'rest', 1, 'card:1', boxes[3], 2, rest.faces.slice(0, 3)]);
      expect(p.faces[3]).toMatchObject({ name: 'card pane', rim: 0, interior: 0, pips: rank });
      expect(p.text.filter(t => inside(t.box, pane.drawn)).map(t => t.word)).toContain('Rank 1 to 2');
      expect(read(sink.rendered!, 'greatsword', 0).art.filter(a => a.clear && inside(a.box, pane.drawn))).toHaveLength(1);
      tap(5, pane.hit);
    }
    const gate = pct === 100 ? 519 : 520;
    const fade = ticksOf(settingNumber(calm ? 'level_up_reduce_motion_fade_s' : 'level_up_choice_fall_s'));
    const span = ticksOf(settingNumber('level_up_choice_s'));
    expect([fade, span]).toEqual([9, 24]);
    const faults: unknown[] = [], counts = [];
    for (let step = 0; step < span; step++) {
      frame();
      const m = c.ui().handMoment!, p = page();
      expect(m).toMatchObject({ name: 'choice', by: 'pick', chosen: 1, step, steps: span });
      expect([state.run.gateTick, m.before?.map(k => k.item), m.parts.slotLit]).toEqual([gate, mixed, calm]);
      unpicked();
      // Invalid taps while locked must not queue another action or interrupt the fade.
      if (step === 1) tap(6, away);
      const standing = step < fade ? mixed : calm ? [] : ['greatsword'];
      const names = standing.map(id => 'card ' + id);
      if (pct === 150 && standing.length) names.push('card pane');
      expect(p.faces.map(f => f.name)).toEqual(names);
      counts.push(p.total);
      for (const f of p.faces) {
        const pane = f.name === 'card pane';
        const card = pane ? m.before![1]! : m.before!.find(k => 'card ' + k.item === f.name)!;
        const face = sink.rendered!.controls.find(k => !k.unseen && k.name === f.name)!;
        if (pane) {
          const b = face.drawn;
          expect(face.id).toBe('card:1');
          expect(b.x + b.width / 2).toBeCloseTo(759.5);
          expect(b.y + b.height / 2).toBeCloseTo(479);
        }
        expect(p.text.filter(t => inside(t.box, face.drawn)).map(t => t.word))
          .toContain(card.item === 'greatsword' ? 'Greatsword' : card.item === 'longbow' ? 'Longbow' : 'Lodestone');
        expect(f.pips).toEqual(card.isNew ? ['diamond filled', ...Array(4).fill('diamond empty')] : rank);
        if (f.rim !== Number(card.isNew) || f.interior) faults.push([step, f.name, f.rim, f.interior]);
      }
    }
    frame();
    expect([c.screen().id, state.run.overlay, c.ui().handMoment, state.run.gateTick, state.clock.tick,
      actions(), who(), state.charges, state.stats.cards, state.build.relics, page().total])
      .toEqual(['hud', null, null, gate + 1, before.tick + 1, [...paid, { type: 'pick', position: 1, tick: gate }],
        pct === 100 ? pair : [FIRST_CARD], spent, before.cards + 1, before.relics, 0]);
    expect(state.build.weapons.map(w => [w.item, w.rank])).toEqual([['greatsword', 2]]);
    console.log('departure', JSON.stringify({ pct, calm, gate, counts, faults, actions: actions(), credit: who() }));
    expect.soft(faults, 'displayed offer, rim and interior').toEqual([]);
    expect(counts).toEqual(Array.from({ length: span }, (_, i) => i < fade ? 2 : 0));
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
