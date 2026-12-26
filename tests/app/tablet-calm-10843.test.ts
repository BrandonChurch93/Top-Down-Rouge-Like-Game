// 037:14. A calm choice can promise slotLit yet submit no light at all.
// Drive the same clock and external device boundaries as tablet-flight-10814.
import styles from '../../src/data/ui/styles.json';
import { parsePaint } from '../../src/ui/compose';
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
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

const pair = [FIRST_CARD, CARD_TOOLS];
const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y && a.x + a.width <= b.x + b.width
  && a.y + a.height <= b.y + b.height;

const gold = parsePaint(styles.focus_ring.gold)!;
function read({ items }: Composed, weapon: string) {
  const slots = items.flatMap(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part === 'slot.hud' ? [i.rect] : []);
  const rings = items.flatMap((i, j) => i.kind !== 'text' && !i.piece && i.stroke?.color === gold.color
    && i.alpha * i.stroke.alpha > 0 && i.strokeW > 0
    ? [{ box: i.rect, kind: i.kind, fill: i.fill, stroke: i.stroke, width: i.strokeW, alpha: i.alpha,
      clear: !i.clip && !items.slice(j + 1).some(k => k.alpha > 0 && k.rect.x < i.rect.x + i.rect.width
        && k.rect.x + k.rect.width > i.rect.x && k.rect.y < i.rect.y + i.rect.height && k.rect.y + k.rect.height > i.rect.y) }] : []);
  const art = items.flatMap(i => i.kind !== 'text' && i.art?.address === itemAddress(weapon) && i.alpha > 0
    ? [{ box: i.rect, alpha: i.alpha, clear: !i.clip || inside(i.rect, i.clip) }] : []);
  const rank = items.flatMap(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part === 'pips'
    && slots[1] && inside(i.rect, slots[1]) ? [i.piece.state] : []);
  return structuredClone({ slots, rings, art, rank });
}

it.each(['iron_bulwark', 'longbow', 'spiked_flail', 'skip'])('paid calm tablet: receiving slot feedback for %s', async action => {
  const weapon = action === 'skip' ? 'longbow' : action;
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
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: 'clock', window: { width: 1024, height: 768, deviceScale: 1, touch: true } }, saves);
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
    game.setTextSize(125);
    c.setReduceMotion('on');
    await saves.retry();
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    expect([c.window().touch, c.window().deviceScale, c.layout().family, c.layout().pxPerUnit,
      c.store.textSizePct(), c.options().reduceMotion, c.flashing(), c.data.number('card_input_delay_s')])
      .toEqual([true, 1, 'ipad', 1, 125, true, 'reduced', 0.35]);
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
    const clock = () => [state.clock.tick, state.run.gateTick];
    const before = structuredClone({ charges: state.charges, weapons: state.build.weapons, cards: state.stats.cards });
    const pos = before.weapons.length, start = c.replay()!.inputs.length;
    const actions = () => c.replay()!.inputs.slice(start);
    expect([state.clock.tick, hand.handNo, hand.op, hand.level, c.ui().handMoment?.name, c.ui().lesson?.device,
      c.handSubmittedPair(), who(), state.charges.reroll]).toEqual([621, 1, 1, 2, 'rest', 'touch', true, [], 1]);
    const first = state.run.gateTick;
    const landing = () => read(sink.rendered!, weapon);
    const gear = landing().slots;
    expect([pos, gear.length, landing().rings]).toEqual([1, 12, []]);
    const target = gear[pos]!;
    expect(!!target && inside(target, c.layout().safe)).toBe(true);
    const reroll = 'run.card.tool_reroll';
    send(2, reroll);
    frame();
    expect([actions(), state.charges]).toEqual([[], before.charges]);
    const charge = state.run.gateTick;
    send(2);
    frame();
    const spent = { ...before.charges, reroll: 0 }, paid = [{ type: 'reroll', tick: charge }];
    const unpicked = () => {
      expect(state.run.overlay).toBe(hand);
      expect([actions(), state.charges, state.build.weapons, state.stats.cards, who(), hand.handNo, hand.op,
        state.xp.handsShown]).toEqual([paid, spent, before.weapons, before.cards, [], 1, 2, 1]);
    };
    const swaps = new Set<string>();
    for (let n = 0; n < handLimit() && c.ui().handMoment?.name !== 'rest'; n++) {
      unpicked();
      swaps.add(c.ui().handMoment!.name);
      expect(landing().rings).toEqual([]);
      frame();
    }
    expect([...swaps]).toEqual(['swap', 'settle']);
    expect(c.ui().handMoment?.name).toBe('rest');
    const fresh = state.run.gateTick;
    expect(fresh).toBeGreaterThanOrEqual(hand.inputFrom);
    unpicked();
    const position = hand.cards.findIndex(k => k.item === weapon), card = 'card:' + position;
    expect(hand.cards[position]).toMatchObject({ kind: 'weapon', isNew: true, rank: 1 });
    expect(find(card).name).toBe('card ' + weapon);
    const rest = landing();
    expect(rest.rings).toEqual([]);
    expect(rest.slots).toEqual(gear);
    expect(rest.art).toHaveLength(1);
    expect(inside(rest.art[0]!.box, find(card).drawn)).toBe(true);
    const steps = ticksOf(settingNumber('level_up_choice_s')), fade = ticksOf(settingNumber('level_up_reduce_motion_fade_s'));
    if (action === 'skip') {
      send(3, 'run.card.tool_skip');
      frame();
      unpicked();
      send(3);
      for (let step = 0; step < steps; step++) {
        frame();
        expect(c.ui().handMoment).toMatchObject({ name: 'choice', chosen: null, by: 'skip', step });
        expect(landing().rings).toEqual([]);
        unpicked();
      }
      frame();
      expect(actions().map(a => a.type)).toEqual(['reroll', 'skip']);
      expect(state.build.weapons).toEqual(before.weapons);
      expect(landing().rings).toEqual([]);
      return;
    }
    send(3, card);
    frame();
    unpicked();
    expect(landing().rings).toEqual([]);
    const gate = state.run.gateTick;
    send(3);
    const frames: ReturnType<typeof landing>[] = [];
    for (let step = 0; step < steps; step++) {
      frame();
      const m = c.ui().handMoment;
      expect(m).toMatchObject({ name: 'choice', chosen: position, by: 'pick', step, steps,
        parts: { flight: null, slotLit: true, pipBreath: null, sparks: null } });
      expect(m!.parts.cards.every(k => k.pulse === null && k.fall === 0 && k.rise === 1)).toBe(true);
      expect(clock()).toEqual([621, gate]);
      unpicked();
      frames.push(landing());
    }
    frame();
    const hud = landing();
    expect([c.screen().id, state.run.overlay, c.ui().handMoment, actions(), who(), state.charges, state.stats.cards])
      .toEqual(['hud', null, null, [...paid, { type: 'pick', position, tick: gate }], pair, spent, before.cards + 1]);
    expect(clock()).toEqual([622, gate + 1]);
    expect(state.build.weapons.slice(0, pos)).toEqual(before.weapons);
    expect(state.build.weapons).toHaveLength(pos + 1);
    expect(state.build.weapons[pos]).toMatchObject({ item: weapon, rank: 1 });
    console.log('calm', JSON.stringify({ weapon, first, charge, fresh, gate, steps, fade, target,
      light: frames.map(f => f.rings.length), art: frames.map(f => f.art.map(a => a.alpha)), arrival: hud.art }));
    expect([hud.slots, hud.rings]).toEqual([gear, []]);
    expect(hud.art).toHaveLength(1);
    const arrival = hud.art[0]!;
    expect([arrival.clear, arrival.alpha, inside(arrival.box, target), hud.rank])
      .toEqual([true, 1, true, ['diamond filled', ...Array(4).fill('diamond empty')]]);
    for (const [step, page] of frames.entries()) {
      expect(page.slots).toEqual(gear);
      expect(page.rank).toEqual([]);
      expect(page.art).toHaveLength(step < fade ? 1 : 0);
      if (step < fade) {
        expect(page.art[0]!.box).toEqual(rest.art[0]!.box);
        expect(page.art[0]!.alpha).toBeCloseTo(1 - step / fade);
      }
      expect(page.rings, 'visible receiving strokes at choice step ' + step).toEqual([
        { box: target, kind: 'rect', fill: null, stroke: gold, width: styles.focus_ring.gold_w, alpha: 1, clear: true },
      ]);
    }
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
