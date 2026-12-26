// A real paid redraw can point back at gear already shown in the HUD.
// Neither an empty-slot flight nor the stationary sword proves that pick.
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

const gap = (a: Rect, b: Rect) => Math.max(a.x - b.x - b.width, b.x - a.x - a.width,
  a.y - b.y - b.height, b.y - a.y - a.height);

const items = ['longbow', 'greatsword', 'relic_lodestone'];
const cases = items.flatMap((item, position) => [false, true].map(calm => ({ item, position, calm, pct: 125, turn: false })));
for (const pct of [100, 125, 150]) cases.push({ item: 'greatsword', position: 1, calm: false, pct, turn: pct === 125 });
it.each(cases)('paid redraw $item quiet=$calm text=$pct turn=$turn', async ({ item, position, calm, pct, turn }) => {
  const owned = position === 1;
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
    const first = layout(sink.rendered!);
    const sharedBoxes = [[19, 309.5, 324, 296.5], [357, 309.5, 324, 296.5], [695, 309.5, 310, 296.5]];
    const steady = (p: ReturnType<typeof layout>) => {
      expect(p.faces.map(f => f.box)).toEqual(sharedBoxes);
      expect([p.tools, p.lessons]).toEqual([first.tools, first.lessons]);
    };
    const reroll = 'run.card.tool_reroll';
    expect(hand.cards.map(k => k.item)).toEqual(['iron_bulwark', 'knight_lance', 'relic_fletching']);
    if (pct === 125) {
      expect(first.faces.map(f => f.box)).toEqual(sharedBoxes);
      expect([first.total, first.lessons.map(l => l.key), first.faces.map(f => [f.rim, f.interior])])
        .toEqual([3, pair, [[1, 0], [1, 0], [1, 0]]]);
      const bay = find('card:2').drawn;
      const mates = ['longbow', 'rune_stones'].map(id => read(sink.rendered!, id, 1).art);
      for (const [mate, ...extra] of mates) {
        expect(extra).toEqual([]);
        expect(mate?.clear && mate.alpha === 1 && inside(mate.box, bay)).toBe(true);
      }
      expect(gap(mates[0]![0]!.box, mates[1]![0]!.box)).toBeGreaterThanOrEqual(2);
    }
    if (turn) {
      send(8, reroll);
      frame();
      const prior = c.turnsLaid();
      Object.assign(win, { innerWidth: 768, innerHeight: 1024 });
      Object.assign(canvas, { width: 768, height: 1024, clientWidth: 768, clientHeight: 1024 });
      win.dispatchEvent(new Event('resize'));
      for (let i = 0; i < 120 && c.turnsLaid() === prior; i++) {
        frame();
        await game.draw();
      }
      await game.draw();
      send(8);
      frame();
      expect([c.turnsLaid(), !!state.run.pause, actions().map(a => a.type), hand.op, state.charges, state.stats.cards])
        .toEqual([prior + 1, true, ['freeze', 'view', 'thaw', 'pause'], 1, before.charges, before.cards]);
      return;
    }
    const pressed = structuredClone(find(reroll).hit);
    send(2, reroll);
    frame();
    if (pct === 125) expect([layout(sink.rendered!).tools, find(reroll).hit]).toEqual([first.tools, pressed]);
    if (pct === 125) steady(layout(sink.rendered!));
    const charge = state.run.gateTick;
    send(2);
    frame();
    const locked: number[] = [];
    const snaps = [];
    for (let n = 0; n < handLimit() && c.ui().handMoment?.name !== 'rest'; n++) {
      const m = c.ui().handMoment!;
      const phase = m.name !== 'swap' ? m.name : m.parts.swap! < .5 ? 'old' : 'new';
      const drawn = layout(sink.rendered!);
      const lights = sink.rendered!.items.flatMap(i => i.kind === 'text' && i.alpha > 0
        && pair.some(k => clean(words(k)) === clean(i.text)) ? [i.alpha] : []);
      const heading = sink.rendered!.items.flatMap(i => i.kind === 'text' && i.alpha > 0
        && clean(i.text) === 'LEVEL UP' ? [i.alpha] : []);
      snaps.push({ phase, step: m.step, drawn, lights, heading });
      if (pct === 125 && owned && state.run.gateTick === hand.inputFrom - 2) {
        send(7, 'card:' + position);
        send(7);
        locked.push(state.run.gateTick);
      }
      frame();
    }
    if (pct === 125) {
      expect(snaps).toHaveLength(33);
      expect(state.run.gateTick).toBeGreaterThanOrEqual(hand.inputFrom);
      steady(layout(sink.rendered!));
    }
    ready();
    const paid = [{ type: 'reroll', tick: charge }], spent = { ...before.charges, reroll: 0 };
    const unpicked = () => {
      expect(state.run.overlay).toBe(hand);
      expect([hand.op, actions(), state.charges, state.build.weapons, state.build.relics, state.stats.cards, state.clock.tick, who()])
        .toEqual([2, paid, spent, before.weapons, before.relics, before.cards, before.tick, []]);
    };
    unpicked();
    const card = 'card:' + position;
    const pos = [1, 0, 6][position]!;
    const page = () => layout(sink.rendered!), art = () => read(sink.rendered!, item, pos);
    const rest = page(), initial = art();
    if (pct !== 125) {
      console.log('profile', pct, JSON.stringify(rest.faces));
      expect(hand.cards.map(k => k.item)).toEqual(items);
      expect(rest.faces[1]?.pips).toEqual(['diamond filled', 'diamond filled', ...Array(3).fill('diamond empty')]);
      expect(rest.faces.length).toBe(pct === 100 ? 3 : 4);
      return;
    }
    expect([rest.tools, rest.lessons]).toEqual([first.tools, first.lessons]);
    expect(rest.faces.map(f => f.box)).toEqual(sharedBoxes);
    console.log('transition', JSON.stringify(snaps.map(({ phase, step, drawn: p, lights }) =>
      [phase, step, p.total, lights, p.icons.map(i => i.alpha), p.tools[0]?.[1], p.lessons[0]?.panel[0]])));
    expect([...new Set(snaps.map(s => s.phase))]).toEqual(['old', 'new', 'settle']);
    const change = snaps.findIndex(s => s.phase === 'new');
    expect(change).toBe(8);
    for (const [i, { phase, drawn: p, lights, heading }] of snaps.entries()) {
      const ref = phase === 'old' ? first : rest;
      expect(p.faces.map(f => f.box)).toEqual(sharedBoxes);
      expect(p.tools).toEqual(ref.tools);
      expect(p.lessons).toEqual(ref.lessons);
      expect(p.icons.length).toBe(4);
      expect([p.faces, p.total, p.slots, p.ranks]).toEqual([ref.faces, ref.total, ref.slots, ref.ranks]);
      expect([p.tools, p.lessons, p.faces.map(f => f.box)])
        .toEqual([first.tools, first.lessons, first.faces.map(f => f.box)]);
      expect([heading, lights, p.icons.map(icon => icon.alpha)]).toEqual([[1], [1, 1], [0.5, 1, 1, 1]]);
      expect(phase === 'old').toBe(i < change);
    }
    const target = initial.slots[pos]!;
    const faceArt = initial.art.filter(a => inside(a.box, find(card).drawn));
    console.log('rest', JSON.stringify({ item, charge, gate: state.run.gateTick, faces: rest.faces,
      ink: rest.text.map(t => t.word), locked, art: initial.art }));
    expect([charge, hand.inputFrom, state.run.gateTick, hand.cards.map(k => [k.item, k.rank, k.isNew])])
      .toEqual([495, 516, 517, items.map((id, i) => [id, i === 1 ? 2 : 1, i !== 1])]);
    expect(find(card).name).toBe('card ' + item);
    expect(faceArt.length).toBe(1);
    expect(initial.art.length).toBe(owned ? 2 : 1);
    if (owned) expect(initial.art[0]).toEqual({ box: { x: 14, y: 108, width: 36, height: 36 }, alpha: 1, clear: true });
    expect(sink.rendered!.controls.find(t => t.id === reroll)?.enabled).toBe(false);
    expect([rest.slots.length, target, rest.tools.length, rest.icons.length])
      .toEqual([12, { x: [58, 10, 10][position], y: pos === 6 ? 154 : 104, width: 44, height: 44 }, 4, 4]);
    expect(initial.rank).toEqual(owned ? ['diamond filled', ...Array(4).fill('diamond empty')] : []);
    expect(rest.text.filter(t => t.word === 'Damage +33%').map(t => inside(t.box, find('card:1').drawn))).toEqual([true]);
    expect(rest.text.filter(t => t.word === 'EVO')).toHaveLength(3);
    expect(locked).toEqual(owned ? [hand.inputFrom - 2] : []);
    expect.soft([rest.total, rest.lessons.map(l => l.key), rest.faces.length]).toEqual([2, pair, 3]);
    for (const [i, f] of rest.faces.entries()) expect.soft([f.rim, f.interior, f.pips])
      .toEqual([Number(i !== 1), 0, [...(i === 1 ? ['diamond filled'] : []), 'star filled',
        ...Array(i === 1 ? 3 : 4).fill('diamond empty')]]);
    const hits = () => structuredClone(sink.rendered!.controls.filter(t => !t.unseen).map(t => [t.id, t.enabled, t.hit]));
    const base = hits(), faults = new Set<string>();
    const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
    const stable = (why: string) => {
      unpicked();
      const p = page();
      if (!same([p, hits(), art()], [rest, base, initial])) faults.add(why);
      console.log(why, JSON.stringify({ gate: state.run.gateTick, labels: p.total, tips: p.lessons.map(l => l.key) }));
    };
    if (position === 0) {
      send(5, reroll, false, false);
      for (let i = 0; i < ticksOf(settingNumber('level_up_long_press_s')) + 2; i++) frame();
      const help = page();
      expect(help.text.map(t => t.word)).toEqual(expect.arrayContaining([
        clean(words('run.card.tool_dim_used')), clean(words('run.card.help_reroll'))]));
      expect([help.lessons, help.tools, help.slots]).toEqual([rest.lessons, rest.tools, rest.slots]);
      unpicked();
      send(5);
      frame();
      stable('spent lift');
    }
    if (position === 2) {
      send(6, 'card:1');
      send(6, undefined, true);
      frame();
      stable('cancel');
    }
    {
      send(3, card);
      frame();
      stable('down');
      for (let i = 0; i < ticksOf(settingNumber('level_up_long_press_s')); i++) frame();
      expect(c.ui().handDetail).toEqual({ card: position });
      unpicked();
      const detail = page();
      const lines = detail.text.map(t => t.word);
      expect([detail.lessons, detail.slots, detail.ranks, detail.tools]).toEqual([rest.lessons, rest.slots, rest.ranks, rest.tools]);
      expect(lines).toEqual(expect.arrayContaining(['Evolves with Fletching', 'Evolves with Whetstone', 'Evolves Rime Glaive']));
      const sheet = [
        ['Longbow', 'New', 'Frost', 'Shoots the nearest foe and pierces one. Chills.', 'Stage 1 of 3',
          'Frost Breath', 'Now and then your mount breathes a short cold cone that Chills.', 'Evolves with Fletching'],
        ['Greatsword', 'Rank 1 to 2', 'Steel', 'Damage +33%', 'Evolves with Whetstone'],
        ['Lodestone', 'New', 'Gems and gold come to you from farther away.', 'Pickup range +20%', 'Evolves Rime Glaive'],
      ][position]!;
      expect(lines.slice(-sheet.length)).toEqual(sheet);
      send(3);
      frame();
      expect(c.ui().handDetail ?? null).toBeNull();
      stable('lift');
    }
    send(4, card);
    frame();
    stable('new down');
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
      if (owned && !same(a.art[0], initial.art[0])) faults.add('moved equipment');
      if (!same([a.slots, p.ranks], [initial.slots, rest.ranks])) faults.add('early rank or gear movement');
      const count = calm ? (step < fade ? 2 : 0) : step < fall ? 2 : Number(!owned);
      if (p.total !== count) faults.add('incorrect badge count');
      if (!same(p.lessons, rest.lessons)) faults.add('lessons');
      if (calm) {
        if (!same(a.rings, [{ box: target, kind: 'rect', fill: null, stroke: gold,
          width: styles.focus_ring.gold_w, alpha: 1, clear: true }])) faults.add('missing or wrong receiving ring');
        if (a.art.length !== Number(step < fade) + Number(owned) || a.art.some(k => !initial.art.some(b => same(k.box, b.box))))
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
    expect(hud.rank).toEqual([...Array(owned ? 2 : 1).fill('diamond filled'), ...Array(owned ? 3 : 4).fill('diamond empty')]);
    console.log('land', JSON.stringify({ item, calm, gate, counts: shots.map(k => [k.art.length, k.rings.length]),
      arrival: hud.art, rank: hud.rank, actions: actions(), faults: [...faults] }));
    expect([c.screen().id, state.run.overlay, actions(), state.charges, state.stats.cards])
      .toEqual(['hud', null, [...paid, { type: 'pick', position, tick: gate }], spent, before.cards + 1]);
    expect([state.build.weapons.length, state.build.relics.length]).toEqual([position === 0 ? 2 : 1, position === 2 ? 1 : 0]);
    expect([...state.build.weapons, ...state.build.relics].map(k => [k.item, k.rank]))
      .toEqual(owned ? [[item, 2]] : [['greatsword', 1], [item, 1]]);
    expect.soft([who(), hud.art, hud.rings, hud.slots]).toEqual([pair,
      [{ box: { x: target.x + 4, y: target.y + 4, width: 36, height: 36 }, alpha: 1, clear: true }], [], initial.slots]);
    if (!calm) {
      const moves = shots.slice(fly).map(k => k.art[initial.art.length]?.box);
      expect(moves[0]).toEqual(faceArt[0]!.box);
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
