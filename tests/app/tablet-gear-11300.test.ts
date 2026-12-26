// Existing mixed and partners cases return at rest on native Text.
// Observe real submissions through the locked frames and first HUD as well.
import { words } from '../../src/ui/words';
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

function read({ items }: Composed, item: string, pos: number) {
  const slots = items.flatMap(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part === 'slot.hud' ? [i.rect] : []);
  const art = items.flatMap(i => i.kind !== 'text' && i.art?.address === itemAddress(item) && i.alpha > 0
    ? [{ box: i.rect, alpha: i.alpha, clear: !i.clip || inside(i.rect, i.clip) }] : []);
  const rank = items.flatMap(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part === 'pips'
    && slots[pos] && inside(i.rect, slots[pos]) ? [i.piece.state] : []);
  return structuredClone({ slots, art, rank });
}


const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();

const xywh = (r: Rect) => [r.x, r.y, r.width, r.height];

function layout(page: Composed) {
  const { controls, items } = page;
  const pieces = (part: string) => items.flatMap(i =>
    i.kind !== 'text' && i.piece?.part === part && i.alpha > 0 ? [i] : []);
  const ink = (key: string) => items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
    && i.sizePx > 0 && clean(i.text) === clean(words(key)) ? [i] : []);
  const plates = pieces('plate.lesson').filter(i => !i.clip || inside(i.rect, i.clip));
  const lessons = pair.flatMap(key => ink(key).flatMap(i => {
    const under = plates.filter(p => inside(i.rect, p.rect));
    return under.length === 1 && (!i.clip || inside(i.rect, i.clip))
      ? [{ key, panel: xywh(under[0]!.rect), line: xywh(i.rect) }] : [];
  }));
  const text = items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0 && i.sizePx > 0
    ? [{ word: clean(i.text), box: i.rect }] : []);
  const slots = pieces('slot.hud').map(i => i.rect);
  const ranks = slots.map(b => pieces('pips').filter(i => inside(i.rect, b)).map(i => i.piece?.state));
  const sword = read(page, 'greatsword', 0).art.filter(a => slots[0] && inside(a.box, slots[0]));
  const targets = controls.filter(c => !c.unseen && (c.id.startsWith('card:') || c.id.startsWith('run.card.tool_')))
    .map(c => [c.id, c.name, c.enabled, c.hit, c.drawn]);
  return structuredClone({ lessons, slots, text, ranks, sword, targets });
}

const gap = (a: Rect, b: Rect) => Math.max(a.x - b.x - b.width, b.x - a.x - a.width,
  a.y - b.y - b.height, b.y - a.y - a.height);

it.each(['pick', 'turn'])('native tablet submitted gear and lessons: paid %s', async route => {
  const pct = 100, item = 'longbow', position = 0;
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
    await saves.retry();
    game.seedNextRun(20261215);
    await game.draw();
    frame();
    expect([c.window().touch, c.window().deviceScale, c.layout().family, c.layout().pxPerUnit,
      c.store.textSizePct(), c.options().reduceMotion, c.flashing(), c.data.number('card_input_delay_s')])
      .toEqual([true, 1, 'ipad', 1, pct, false, 'on', 0.35]);
    send(1, 'menu.title.ride');
    send(1);
    const history: { phase: string; step: number | null; p: ReturnType<typeof layout> }[] = [];
    const record = (phase?: string) => {
      const m = c.ui().handMoment!;
      const p = layout(sink.rendered!);
      expect(c.handSubmittedPair()).toBe(m.name !== 'entrance');
      expect((c.ui().lessonsSeen ?? []).filter(k => pair.includes(k))).toEqual([]);
      history.push({ phase: phase ?? m.name, step: m.step, p });
    };
    for (let n = 0; n < handLimit(); n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      if (c.ui().handMoment?.name === 'entrance') record();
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
    record('first');
    expect([before.tick, hand.inputFrom, state.run.gateTick]).toEqual([473, 493, 494]);
    expect(first.slots.map(xywh)).toEqual([104, 154].flatMap(y =>
      Array.from({ length: 6 }, (_, i) => [10 + 48 * i, y, 44, 44])));
    expect(first.sword).toEqual([{ box: { x: 14, y: 108, width: 36, height: 36 }, clear: true, alpha: 1 }]);
    expect(first.lessons.map(l => l.key)).toEqual(pair);
    expect(first.lessons.map(l => l.panel)).toEqual([[114, 209, 281, 36], [403, 209, 507, 36]]);
    const reroll = 'run.card.tool_reroll';
    expect(hand.cards.map(k => k.item)).toEqual(['iron_bulwark', 'knight_lance', 'relic_fletching']);
    send(2, reroll);
    frame();
    record('reroll');
    expect(layout(sink.rendered!).targets).toEqual(first.targets);
    expect([actions(), state.charges]).toEqual([[], before.charges]);
    const charge = state.run.gateTick;
    send(2);
    frame();
    for (let n = 0; n < handLimit() && c.ui().handMoment?.name !== 'rest'; n++) {
      record();
      frame();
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
    const pos = 1;
    const page = () => layout(sink.rendered!), art = () => read(sink.rendered!, item, pos);
    const rest = page(), initial = art();
    record('paid');
    const steps = (name: string) => history.filter(e => e.phase === name).map(e => e.step);
    expect(steps('entrance')).toEqual(Array.from({ length: 48 }, (_, i) => i));
    expect(steps('swap')).toEqual(Array.from({ length: 15 }, (_, i) => i));
    expect(steps('settle')).toEqual(Array.from({ length: 18 }, (_, i) => i));
    expect([charge, state.run.gateTick]).toEqual([495, 517]);
    find(reroll, false);
    expect(initial.art).toHaveLength(1);
    expect(inside(initial.art[0]!.box, find(card).drawn)).toBe(true);
    expect(hand.cards.map(k => k.item)).toEqual(['longbow', 'greatsword', 'relic_lodestone']);
    send(4, card);
    frame();
    record('pick');
    expect(page().targets).toEqual(rest.targets);
    unpicked();
    const gate = state.run.gateTick;
    if (route === 'turn') {
      const prior = c.turnsLaid();
      Object.assign(win, { innerWidth: 768, innerHeight: 1024 });
      Object.assign(canvas, { width: 768, height: 1024, clientWidth: 768, clientHeight: 1024 });
      win.dispatchEvent(new Event('resize'));
      for (let i = 0; i < 120 && c.turnsLaid() === prior; i++) {
        frame();
        await game.draw();
      }
      await game.draw();
      send(4);
      frame();
      expect([c.turnsLaid(), !!state.run.pause, actions().map(a => a.type), hand.op, state.charges, state.stats.cards])
        .toEqual([prior + 1, true, ['reroll', 'freeze', 'view', 'thaw', 'pause'], 2, spent, before.cards]);
      return;
    }
    send(4);
    const shots: ReturnType<typeof read>[] = [];
    const fly = ticksOf(settingNumber('level_up_choice_fly_from_s'));
    const faults = new Set<string>();
    for (let step = 0; step < 24; step++) {
      frame();
      expect(c.ui().handMoment).toMatchObject({ name: 'choice', by: 'pick', chosen: position, step, steps: 24 });
      unpicked();
      record();
      const a = art();
      shots.push(a);
      expect(a.art.length).toBe(step >= fly ? 2 : 1);
      expect(a.art[0]?.box).toEqual(initial.art[0]!.box);
      if (step >= fly) {
        const cue = a.art[1];
        if (!cue?.clear || cue.alpha !== 1) faults.add('missing or clipped flight ' + step);
        else {
          const p = page();
          if (gap(cue.box, first.slots[0]!) < 2) faults.add('occupied home ' + step);
          for (const ink of p.text) if (gap(cue.box, ink.box) < 2) faults.add('text: ' + ink.word);
          for (const { panel: [x,y,width,height] } of first.lessons)
            if (gap(cue.box, { x,y,width,height }) < 2) faults.add('panel ' + step);
        }
      }
    }
    frame();
    const hud = art();
    for (const { phase, step, p } of history) {
      expect([p.slots, p.ranks, p.sword], phase + ':' + step).toEqual([first.slots, first.ranks, first.sword]);
      if (phase === 'entrance') {
        if (p.lessons.length !== 1 || p.lessons[0]?.key !== FIRST_CARD) faults.add('early pair or missing Choose');
      } else if (JSON.stringify(p.lessons) !== JSON.stringify(first.lessons)) faults.add(phase + ': lessons');
    }
    expect([gate, state.run.gateTick]).toEqual([518, 519]);
    expect([c.screen().id, state.run.overlay, actions(), state.charges, state.stats.cards])
      .toEqual(['hud', null, [...paid, { type: 'pick', position, tick: gate }], spent, before.cards + 1]);
    expect([who(), hud.slots, hud.rank]).toEqual([pair, first.slots, ['diamond filled', ...Array(4).fill('diamond empty')]]);
    expect(state.build.weapons.map(w => [w.item, w.rank])).toEqual([['greatsword', 1], [item, 1]]);
    expect(hud.art).toEqual([{ box: { x: 62, y: 108, width: 36, height: 36 }, alpha: 1, clear: true }]);
    const moves = shots.slice(fly).map(s => s.art[1]!.box);
    expect(moves[0]).toEqual(initial.art[0]?.box);
    expect(moves.at(-1)).toEqual(hud.art[0]?.box);
    expect(new Set(moves.map(b => b.x)).size).toBe(24 - fly);
    expect([...faults]).toEqual([]);
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
