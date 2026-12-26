// Addendum 037:6/12/14. Same external stage seams as tablet-mixed-11145.
// Drive createAppGame through an earned hand; read only submitted compositions.
import { PANE } from '../../src/ui/binders/hand-detail';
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


const opening = ['iron_bulwark', 'knight_lance', 'relic_fletching'];
const mixed = ['longbow', 'greatsword', 'relic_lodestone'];
const cases = [false, true].flatMap(calm => [opening, mixed].flatMap(deal =>
  deal.map((item, position) => ({ calm, item, position, paid: deal === mixed, pct: 150, turn: false }))));
for (const pct of [100, 125, 150]) cases.push({ calm: false, item: mixed[0], position: 0, paid: true, pct, turn: pct === 150 });

it.each(cases)('selector $item paid=$paid quiet=$calm text=$pct turn=$turn', async ({ item, position, calm, paid, pct, turn }) => {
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
    expect(hand.cards.map(k => k.item)).toEqual(opening);
    if (paid) {
      send(2, 'run.card.tool_reroll');
      frame();
      send(2);
      frame();
      ready();
    }
    const selector = 'card:' + position;
    const owned = paid && position === 1;
    const pos = position === 2 ? 6 : owned ? 0 : 1;
    const shot = () => read(sink.rendered!, item, pos);
    const spent = { ...before.charges, reroll: Number(!paid) };
    const pending = () => {
      expect([hand.op, state.charges, state.build.weapons, state.build.relics, state.stats.cards, state.clock.tick, who()])
        .toEqual([paid ? 2 : 1, spent, before.weapons, before.relics, before.cards, before.tick, []]);
    };
    expect(hand.cards.map(k => k.item)).toEqual(paid ? mixed : opening);
    pending();
    // A closed row opens first. Neither that tap nor a cancelled press equips it.
    if (pct === 150 && c.ui().handOpen !== position) {
      send(3, selector);
      frame();
      send(3);
      frame();
      expect(c.ui().handOpen).toBe(position);
      pending();
    }
    if (pct === 150) {
      send(4, selector);
      frame();
      send(4, undefined, true);
      frame();
      expect(c.ui().handMoment?.name).toBe('rest');
      expect(shot().rings).toEqual([]);
      pending();
    }
    const initial = shot();
    const face = initial.art.filter(p => inside(p.box, find(selector).drawn));
    expect(face).toHaveLength(1);
    const target = initial.slots[pos];
    console.log('ready', JSON.stringify({ item, pct, calm, target, face, art: initial.art, ranks: initial.rank }));
    send(5, selector);
    frame();
    pending();
    expect(shot()).toEqual(initial);
    if (turn) {
      const prior = c.turnsLaid();
      Object.assign(win, { innerWidth: 768, innerHeight: 1024 });
      Object.assign(canvas, { width: 768, height: 1024, clientWidth: 768, clientHeight: 1024 });
      win.dispatchEvent(new Event('resize'));
      for (let i = 0; i < 120 && c.turnsLaid() === prior; i++) {
        frame();
        await game.draw();
      }
      await game.draw();
      send(5);
      frame();
      expect([c.turnsLaid(), !!state.run.pause, actions().map(a => a.type)])
        .toEqual([prior + 1, true, ['reroll', 'freeze', 'view', 'thaw', 'pause']]);
      pending();
      return;
    }
    const gate = state.run.gateTick;
    send(5);
    const steps = ticksOf(settingNumber('level_up_choice_s'));
    const fly = ticksOf(settingNumber('level_up_choice_fly_from_s'));
    const end = ticksOf(settingNumber('level_up_choice_fly_from_s') + settingNumber('level_up_choice_fly_s'));
    const fade = ticksOf(settingNumber('level_up_reduce_motion_fade_s'));
    const shots = [];
    for (let step = 0; step < steps; step++) {
      frame();
      expect(c.ui().handMoment).toMatchObject({ name: 'choice', by: 'pick', chosen: position, step, steps });
      pending();
      shots.push(shot());
    }
    frame();
    const hud = shot();
    expect([c.screen().id, state.run.overlay, state.charges, state.stats.cards, actions().map(a => a.type), actions().at(-1)])
      .toEqual(['hud', null, spent, before.cards + 1, paid ? ['reroll', 'pick'] : ['pick'], { type: 'pick', position, tick: gate }]);
    expect([...state.build.weapons, ...state.build.relics].map(k => [k.item, k.rank]))
      .toEqual(owned ? [[item, 2]] : [['greatsword', 1], [item, 1]]);
    expect(hud.art).toHaveLength(1);
    expect(hud.rings).toEqual([]);
    if (pct === 150) expect(who()).toEqual([FIRST_CARD]);
    expect(hud.rank.filter(k => k === 'diamond filled')).toHaveLength(owned ? 2 : 1);
    console.log('land', JSON.stringify({ item, calm, pct, gate, hud: hud.art, counts: shots.map(a => [a.art.length, a.rings.length]), last: shots.at(-1)?.art }));
    // At 100 the covered strip is a separate owner. Do not freeze its missing flight in a test.
    if (pct === 100) return;
    expect(initial.slots).toHaveLength(12);
    expect(hud.slots).toEqual(initial.slots);
    expect(inside(hud.art[0].box, target)).toBe(true);
    for (const [step, a] of shots.entries()) {
      expect([a.slots, a.rank]).toEqual([initial.slots, initial.rank]);
      if (owned) expect(a.art[0]).toEqual(initial.art[0]);
      if (calm) {
        expect(a.rings, 'stationary light ' + step).toEqual([{ box: target, kind: 'rect', fill: null, stroke: gold,
          width: styles.focus_ring.gold_w, alpha: 1, clear: true }]);
        expect(a.art.map(p => p.box)).toEqual((step < fade ? initial.art : initial.art.slice(0, Number(owned))).map(p => p.box));
      } else {
        expect(a.rings).toEqual([]);
        expect(a.art, 'single cue ' + step).toHaveLength(initial.art.length + Number(step >= fly));
        if (step < fly) continue;
        const cue = a.art.at(-1)!;
        expect([cue.alpha, cue.clear]).toEqual([1, true]);
        const t = Math.min(1, (step - fly) / (end - fly)), s = t * t * (3 - 2 * t);
        for (const axis of ['x', 'y', 'width', 'height'] as const) {
          const start = face[0].box[axis], finish = hud.art[0].box[axis];
          expect(cue.box[axis], axis + ' step ' + step).toBeCloseTo(start + (finish - start) * s, 5);
        }
      }
    }
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
