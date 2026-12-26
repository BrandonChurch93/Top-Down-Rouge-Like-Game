// A paid redraw can be readable while the opening hand still duplicates
// New. Exercise both evolution portraits and the original three choices.
import { words } from '../../src/ui/words';
import { lineMeasure } from '../../src/ui/own-words';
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

const gap = (a: Rect, b: Rect) => Math.max(a.x - b.x - b.width, b.x - a.x - a.width,
  a.y - b.y - b.height, b.y - a.y - a.height);

const items = ['iron_bulwark', 'knight_lance', 'relic_fletching'];
const cases = items.flatMap((item, position) => [false, true].map(calm => ({ item, position, calm, pct: 125 })));
for (const pct of [100, 150]) for (const calm of [false, true]) cases.push({ item: items[2]!, position: 2, calm, pct });
it.each(cases)('first pair $item quiet=$calm text=$pct', async ({ item, position, calm, pct }) => {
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
    const card = 'card:' + position, pos = position === 2 ? 6 : 1;
    const page = () => layout(sink.rendered!), art = () => read(sink.rendered!, item, pos);
    const rest = page(), initial = art(), target = initial.slots[pos]!;
    expect(hand.cards.map(k => k.item)).toEqual(items);
    console.log('opening', JSON.stringify({ pct, calm, item, tick: before.tick, gate: state.run.gateTick, inputFrom: hand.inputFrom,
      faces: rest.faces, entry: entry.at(-1), tips: rest.lessons, words: rest.text.map(t => t.word) }));
    if (pct !== 125) {
      expect(rest.faces.map(f => f.box)).toEqual(pct === 100
        ? [24, 354, 684].map(x => [x, 313.5, 316, 285])
        : [[24, 293, 481, 108], [24, 421, 481, 116], [24, 557, 481, 108], [519, 293, 481, 372]]);
      for (const f of rest.faces) expect([f.rim, f.interior, f.pips]).toEqual([1, Number(pct === 100),
        ['diamond filled', ...Array(4).fill('diamond empty')]]);
      expect(rest.faces[2]?.name).toBe('card relic_fletching');
      return;
    }
    const stored = new Map(kept);
    expect(stored.size).toBeGreaterThan(0);
    expect([before.tick, hand.inputFrom, state.run.gateTick]).toEqual([473, 493, 494]);
    expect(entry).toHaveLength(calm ? 24 : 48);
    for (const e of entry) {
      expect(e.pair).toBe(false);
      expect(e.total).toBeLessThanOrEqual(3);
      if (calm && e.total) expect(e.faces).toEqual(rest.faces);
    }
    expect(entry.at(-1)).toMatchObject({ step: calm ? 23 : 47, total: 3, lessons: [FIRST_CARD], pair: false });
    const clearInk = () => {
      const ink = sink.rendered!.items.flatMap(k => k.kind === 'text' && k.alpha * k.color.alpha > 0
        && k.sizePx > 0 && k.rect.y > 290 && k.rect.y < 609 ? [k] : []);
      for (const [index, k] of ink.entries()) {
        expect(k.fade || k.ends || (k.clip && !inside(k.rect, k.clip)), k.text).toBeFalsy();
        expect(k.fit ?? 1, k.text).toBe(1);
        for (const b of ink.slice(index + 1)) expect(gap(k.rect, b.rect), k.text + ' vs ' + b.text).toBeGreaterThanOrEqual(0);
      }
      return ink;
    };
    const iron = clearInk().filter(k => clean(k.text) === clean(words('card.weapon.iron_bulwark.desc')));
    expect(iron).toHaveLength(1);
    const desc = iron[0]!, lines = desc.told ?? [desc.text];
    expect([desc.sizePx, desc.weight, lines.length, desc.rect.width]).toEqual([22.5, 700, 2, 304]);
    expect(clean(lines.join(' '))).toBe(clean(desc.text));
    for (const line of lines) expect(lineMeasure('ink_text')!(line, desc.sizePx)).toBeLessThanOrEqual(desc.rect.width);
    const unpicked = () => {
      expect(state.run.overlay).toBe(hand);
      expect([hand.op, actions(), state.charges, state.build.weapons, state.build.relics, state.stats.cards, state.clock.tick, who()])
        .toEqual([1, [], before.charges, before.weapons, before.relics, before.cards, before.tick, []]);
    };
    const faceArt = initial.art.filter(a => inside(a.box, find(card).drawn));
    expect(faceArt.length).toBe(1);
    expect([rest.slots.length, rest.tools.length, rest.lessons.map(l => l.key), initial.rank, c.handSubmittedPair()])
      .toEqual([12, 4, pair, [], true]);
    expect.soft([rest.total, rest.faces.map(f => [f.rim, f.interior, f.pips])])
      .toEqual([3, items.map(() => [1, 0, ['star filled', ...Array(4).fill('diamond empty')]])]);
    const relic = find('card:2').drawn;
    const portraits = ['longbow', 'rune_stones'].flatMap(id => read(sink.rendered!, id, pos).art);
    console.log('partners', JSON.stringify(portraits));
    expect.soft(portraits.filter(a => inside(a.box, relic) && a.clear && a.alpha === 1)).toHaveLength(2);
    const marks = rest.text.filter(t => t.word === 'EVO' && inside(t.box, relic));
    expect(marks).toHaveLength(1);
    expect(portraits.map(a => [a.box.width, a.box.height])).toEqual([[22, 22], [22, 22]]);
    expect(gap(portraits[0]!.box, portraits[1]!.box)).toBeGreaterThanOrEqual(2);
    for (const a of portraits) for (const line of rest.text) expect(gap(a.box, line.box)).toBeGreaterThanOrEqual(2);
    const hits = () => structuredClone(sink.rendered!.controls.filter(t => !t.unseen).map(t => [t.id, t.enabled, t.hit]));
    const base = hits(), faults = new Set<string>();
    const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
    const stable = (why: string) => {
      unpicked();
      const p = page();
      if (!same([p, hits(), art()], [rest, base, initial])) faults.add(why);
      console.log(why, JSON.stringify({ gate: state.run.gateTick, labels: p.total, tips: p.lessons.map(l => l.key) }));
    };
    {
      send(3, card);
      frame();
      stable('down');
      for (let i = 0; i < ticksOf(settingNumber('level_up_long_press_s')); i++) {
        frame();
        if (!c.ui().handDetail && !same(page(), rest)) faults.add('pressed drift');
      }
      expect(c.ui().handDetail).toEqual({ card: position });
      unpicked();
      const detail = page();
      clearInk();
      const lines = detail.text.map(t => t.word);
      expect([detail.lessons, detail.slots, detail.ranks, detail.tools]).toEqual([rest.lessons, rest.slots, rest.ranks, rest.tools]);
      console.log('sheet', JSON.stringify(lines));
      const selected = [['Iron Bulwark', 'New', 'Steel', 'Blocks one hit, then sends out a shockwave that pushes.', 'Evolves with Barding'],
        ["Knight's Lance", 'New', 'Holy', 'Jabs ahead. Ride straight to couch it and pierce a line.', 'Stage 1 of 3', 'Halo',
          'Each kill heals you a little.', 'Evolves with Gilded Spurs'],
        ['Fletching', 'New', 'Projectiles fly faster and pass through more foes.', 'Projectile speed +12%', 'Pierce +1',
          'Evolves Longbow or Rune Stones']][position]!;
      expect(lines.slice(-selected.length)).toEqual(selected);
      expect.soft(lines).toEqual(expect.arrayContaining(['Evolves with Barding', 'Evolves with Gilded Spurs',
        'Evolves Longbow or Rune Stones', 'Projectile speed +12%', 'Pierce +1']));
      send(3);
      frame();
      expect(c.ui().handDetail ?? null).toBeNull();
      stable('lift');
      expect(kept).toEqual(stored);
    }
    send(4, card);
    frame();
    stable('new down');
    const gate = state.run.gateTick;
    expect(gate).toBe(521);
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
      if (!same([...kept], [...stored])) faults.add('premature save');
      shots.push(a);
      if (!same([a.slots, p.ranks], [initial.slots, rest.ranks])) faults.add('early rank or gear movement');
      const count = calm ? (step < fade ? 3 : 0) : step < fall ? 3 : 1;
      if (p.total !== count) faults.add('incorrect badge count');
      if (!same(p.lessons, rest.lessons)) faults.add('lessons');
      if (calm) {
        if (!same(a.rings, [{ box: target, kind: 'rect', fill: null, stroke: gold,
          width: styles.focus_ring.gold_w, alpha: 1, clear: true }])) faults.add('missing or wrong receiving ring');
        if (a.art.length !== Number(step < fade) || a.art.some(k => !initial.art.some(b => same(k.box, b.box))))
          faults.add('quiet movement');
      } else {
        if (a.rings.length || a.art.length !== initial.art.length + Number(step >= fly)) faults.add('flight count');
        if (a.art.length > initial.art.length) {
          const cue = a.art.at(-1)!;
          if (!cue.clear || cue.alpha !== 1) faults.add('clipped or dim');
          for (const ink of p.text) if (gap(cue.box, ink.box) < 2) faults.add('text: ' + ink.word);
          for (const { key, panel: [x, y, width, height] } of p.lessons)
            if (gap(cue.box, { x, y, width, height }) < 2) faults.add('panel: ' + key);
        }
      }
    }
    frame();
    const hud = art();
    expect(hud.rank).toEqual(['diamond filled', ...Array(4).fill('diamond empty')]);
    console.log('land', JSON.stringify({ item, calm, gate, counts: shots.map(k => [k.art.length, k.rings.length]),
      arrival: hud.art, rank: hud.rank, actions: actions(), faults: [...faults] }));
    expect([c.screen().id, state.run.overlay, actions(), state.charges, state.stats.cards])
      .toEqual(['hud', null, [{ type: 'pick', position, tick: gate }], before.charges, before.cards + 1]);
    expect([state.build.weapons.length, state.build.relics.length]).toEqual([position === 2 ? 1 : 2, position === 2 ? 1 : 0]);
    expect([...state.build.weapons, ...state.build.relics].map(k => [k.item, k.rank]))
      .toEqual([['greatsword', 1], [item, 1]]);
    expect.soft([who(), hud.art, hud.rings, hud.slots]).toEqual([pair,
      [{ box: { x: target.x + 4, y: target.y + 4, width: 36, height: 36 }, alpha: 1, clear: true }], [], initial.slots]);
    if (!calm) {
      const moves = shots.slice(fly).map(k => k.art[initial.art.length]?.box);
      expect.soft(moves[0]).toEqual(faceArt[0]!.box);
      expect.soft(moves.at(-1)).toEqual(hud.art[0]!.box);
      expect.soft(new Set(moves.map(k => k?.x)).size).toBe(24 - fly);
    }
    expect([...faults]).toEqual([]);
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
