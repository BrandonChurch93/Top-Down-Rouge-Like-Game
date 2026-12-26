// 037:6,12. Start on the real first deal; compare the last two choice
// submissions to the first granted HUD. Only external stage seams from
// tablet-bay-cue-11306; no constructed hand, input landing or layout.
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
const cases = [100, 125, 150].flatMap(pct => [0, 2, -1].map(n => {
  const position = Math.max(n, 0);
  return { pct, position, item: deal[position]!, stale: n < 0 };
}));
const xywh = (r: Rect) => [r.x, r.y, r.width, r.height];

function read({ items }: Composed, id: string) {
  const slots = items.flatMap(i => i.kind !== 'text' && i.piece?.part === 'slot.hud' && i.alpha > 0
    ? [{ box: xywh(i.rect), alpha: i.alpha, clear: !i.clip || inside(i.rect, i.clip),
        rank: items.flatMap(p => p.kind !== 'text' && p.alpha > 0 && p.piece?.part === 'pips'
          && inside(p.rect, i.rect) ? [p.piece.state] : []) }] : []);
  const art = (name: string) => items.flatMap(i => i.kind !== 'text' && i.art?.address === itemAddress(name) && i.alpha > 0
    ? [{ box: xywh(i.rect), alpha: i.alpha, darken: i.art.darken, fit: i.art.fit, clear: !i.clip || inside(i.rect, i.clip) }] : []);
  return structuredClone({ slots, art: art(id), sword: art('greatsword') });
}

it.each(cases)('cold fit $pct% $item stale=$stale', async ({ pct, position, item, stale }) => {
  expect(COMMITTED_FAULTS).toEqual([]);
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 1000, innerHeight: 750, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: 1000, height: 750, style: {}, clientWidth: 1000,
    clientHeight: 750, isConnected: true, hidden: false, checkVisibility: () => true,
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
    await saves.retry();
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    expect([c.window().touch, c.window().deviceScale, c.layout().family, c.layout().pxPerUnit,
      c.store.textSizePct(), c.options().reduceMotion, c.flashing(), c.data.number('card_input_delay_s')])
      .toEqual([true, 1, 'ipad', 125 / 128, pct, false, 'on', 0.35]);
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
    const shot = () => read(sink.rendered!, item);
    for (let i = 0; i < 3; i++) frame();
    const selector = 'card:' + position;
    const picks = () => c.replay()!.inputs.filter(i => i.type === 'pick' || i.type === 'reroll');
    const pending = () => {
      expect([hand.op, state.charges.reroll, picks(), state.stats.cards, state.build.weapons.length,
        state.build.relics.length]).toEqual([1, 1, [], 0, 1, 0]);
    };
    if (pct === 150 && c.ui().handOpen !== position) {
      send(2, selector); frame(); send(2); frame();
      expect(c.ui().handOpen).toBe(position);
    }
    const initial = shot();
    console.log('initial', JSON.stringify({ pct, item, stale, initial }));
    pending();
    send(3, selector);
    frame();
    pending();
    if (stale) {
      Object.assign(win, { innerWidth: 1024, innerHeight: 768 });
      Object.assign(canvas, { width: 1024, height: 768, clientWidth: 1024, clientHeight: 768 });
      win.dispatchEvent(new Event('resize'));
      send(3);
      for (let i = 0; i < 30; i++) {
        frame();
        if (c.asking()) await game.draw();
        pending();
      }
      expect([c.layout().widthPx, c.ui().handMoment?.name]).toEqual([1024, 'rest']);
      expect(shot().art).toHaveLength(initial.art.length);
      return;
    }
    const gate = state.run.gateTick;
    send(3);
    const shots: ReturnType<typeof read>[] = [];
    for (let step = 0; step < 24; step++) {
      frame();
      expect(c.ui().handMoment).toMatchObject({ name: 'choice', step, steps: 24, by: 'pick', chosen: position });
      pending();
      shots.push(shot());
    }
    frame();
    const hud = shot();
    const rack = (p: typeof hud) => p.slots.map(({ rank: _rank, ...s }) => s);
    const bright = (p: typeof hud) => p.art.filter(i => i.alpha === 1);
    console.log('cold', JSON.stringify({ pct, item, steps: shots.map(p => p.art.length),
      at22: shots[22], at23: shots[23], hud, picks: picks() }));
    expect([c.screen().id, picks(), state.stats.cards, state.charges.reroll, [...state.build.weapons, ...state.build.relics]
      .map(s => [s.item, s.rank])]).toEqual(['hud', [{ type: 'pick', position, tick: gate }], 1, 1,
        [['greatsword', 1], [item, 1]]]);
    expect(hud.slots).toHaveLength(12);
    expect(hud.art).toHaveLength(1);
    expect(hud.art[0]).toMatchObject({ clear: true, alpha: 1, darken: 0, fit: 'contain' });
    expect.soft([initial, ...shots].every(p => JSON.stringify(rack(p)) === JSON.stringify(rack(hud))), 'stable rack').toBe(true);
    expect.soft(shots.map(p => p.art.length)).toEqual(shots.map((_, i) => initial.art.length + Number(i >= 8)));
    expect.soft(bright(shots[22]!)).toHaveLength(1);
    expect.soft(bright(shots[22]!)).not.toEqual(hud.art);
    expect.soft(bright(shots[23]!)).toEqual(hud.art);
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
