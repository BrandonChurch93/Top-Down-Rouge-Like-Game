// Quiet, native Text. A paid redraw stays on the earned hand; neither
// a drawn plate nor a remembered submission alone proves continuity.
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
      ? [{ key, alpha: i.alpha, panel: xywh(under[0]!.rect), line: xywh(i.rect) }] : [];
  }));
  const slots = pieces('slot.hud').map(i => i.rect);
  const ranks = slots.map(b => pieces('pips').filter(i => inside(i.rect, b)).map(i => i.piece?.state));
  const sword = items.flatMap(i => i.kind !== 'text' && i.art?.address === itemAddress('greatsword')
    && i.alpha > 0 && slots[0] && inside(i.rect, slots[0])
    ? [{ box: i.rect, alpha: i.alpha, clear: !i.clip || inside(i.rect, i.clip) }] : []);
  const targets = controls.filter(c => !c.unseen && (c.id.startsWith('card:') || c.id.startsWith('run.card.tool_')))
    .map(c => [c.id, c.name, c.enabled, c.hit, c.drawn]);
  return structuredClone({ lessons, slots, ranks, sword, targets });
}

it('keeps the submitted pair and both gear rows through a quiet native paid swap and settle', async () => {
  const pct = 100;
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
    c.setReduceMotion('on');
    await saves.retry();
    game.seedNextRun(20261215);
    await game.draw();
    frame();
    expect([c.window().touch, c.window().deviceScale, c.layout().family, c.layout().pxPerUnit,
      c.store.textSizePct(), c.options().reduceMotion, c.flashing(), c.data.number('card_input_delay_s')])
      .toEqual([true, 1, 'ipad', 1, pct, true, 'reduced', 0.35]);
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
    expect(first.lessons.map(l => [l.key, l.alpha])).toEqual(pair.map(k => [k, 1]));
    expect(first.ranks[0]).toEqual(['diamond filled', ...Array(4).fill('diamond empty')]);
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
      const m = c.ui().handMoment!;
      expect([m.parts.slotLit, m.parts.flight, state.charges.reroll, state.stats.cards])
        .toEqual([false, null, 0, before.cards]);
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
    expect([charge, hand.inputFrom, state.run.gateTick]).toEqual([495, 516, 517]);
    expect(hand.cards.map(k => k.item)).toEqual(['longbow', 'greatsword', 'relic_lodestone']);
    find(reroll, false);
    expect(layout(sink.rendered!).lessons).toEqual(first.lessons);
    const steps = (phase: string, count: number) => Array.from({ length: count }, (_, i) => [phase, i]);
    expect(history.map(s => [s.phase, s.step])).toEqual([
      ...steps('entrance', 24), ['first', null], ['reroll', null], ...steps('swap', 15), ...steps('settle', 18),
    ]);
    const locked = history.filter(s => s.phase === 'swap' || s.phase === 'settle');
    const observed = locked.map(({ phase, step, p }) => [phase, step, p.lessons.length, p.slots.length]);
    console.log('quiet redraw: phase, step, lessons, gear', JSON.stringify(observed));
    for (const { phase, step, p } of locked) {
      const label = phase + ':' + step;
      expect(p.lessons, label).toEqual(first.lessons);
      expect([p.slots, p.ranks, p.sword], label).toEqual([first.slots, first.ranks, first.sword]);
    }
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
