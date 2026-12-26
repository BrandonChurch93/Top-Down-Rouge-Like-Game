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
const cases = [1024, 1000].flatMap(width => [100, 125, 150].flatMap(pct =>
  [0, 2].map(position => ({ width, pct, position, item: deal[position]! }))));
const xywh = (r: Rect) => [r.x, r.y, r.width, r.height];
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

function read({ items }: Composed, id: string) {
  const slots = items.flatMap(i => i.kind !== 'text' && i.piece?.part === 'slot.hud' && i.alpha > 0
    ? [{ box: xywh(i.rect), alpha: i.alpha, clear: !i.clip || inside(i.rect, i.clip),
        rank: items.flatMap(p => p.kind !== 'text' && p.alpha > 0 && p.piece?.part === 'pips'
          && inside(p.rect, i.rect) ? [p.piece.state] : []) }] : []);
  const art = (name: string) => items.flatMap(i => i.kind !== 'text' && i.art?.address === itemAddress(name) && i.alpha > 0
    ? [{ box: xywh(i.rect), alpha: i.alpha, darken: i.art.darken, fit: i.art.fit, clear: !i.clip || inside(i.rect, i.clip) }] : []);
  return structuredClone({ slots, art: art(id), sword: art('greatsword') });
}

it.each(cases)('earned $width at $pct%: $item handoff', async ({ width, pct, position, item }) => {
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
    await saves.retry();
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    expect([c.window().touch, c.window().deviceScale, c.layout().family, c.layout().pxPerUnit,
      c.store.textSizePct(), c.options().reduceMotion, c.flashing(), c.data.number('card_input_delay_s')])
      .toEqual([true, 1, 'ipad', 1, pct, false, 'on', 0.35]);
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
    const native = shot();
    const height = width * 3 / 4, scale = width / 1024;
    if (width !== 1024) {
      Object.assign(win, { innerWidth: width, innerHeight: height });
      Object.assign(canvas, { width, height, clientWidth: width, clientHeight: height });
      win.dispatchEvent(new Event('resize'));
      for (let i = 0; i < 120; i++) {
        frame();
        if (c.layout().widthPx === width && !state.run.frozen && !c.asking()) break;
        await game.draw();
      }
    }
    for (let i = 0; i < 3; i++) frame();
    const layout = c.layout(), selector = 'card:' + position;
    expect([layout.family, layout.widthPx, layout.heightPx, layout.pxPerUnit, state.run.pause, state.run.frozen,
      c.ui().handMoment?.name, state.run.gateTick >= hand.inputFrom]).toEqual(['ipad', width, height, scale, null, false, 'rest', true]);
    const before = structuredClone([state.charges, state.build.weapons, state.build.relics, state.stats.cards, state.clock.tick]);
    const picks = () => c.replay()!.inputs.filter(i => i.type === 'pick' || i.type === 'reroll');
    const pending = () => {
      expect([state.charges, state.build.weapons, state.build.relics, state.stats.cards, state.clock.tick]).toEqual(before);
      expect([hand.op, picks()]).toEqual([1, []]);
    };
    const settled = shot();
    console.log('rest', JSON.stringify({ width, pct, item, nativeSlots: native.slots.length, settled,
      controls: sink.rendered!.controls.filter(k => k.id === selector).map(k => [k.name, k.enabled, k.hit]) }));
    pending();
    if (pct === 150 && c.ui().handOpen !== position) {
      send(2, selector);
      frame();
      send(2);
      frame();
      pending();
      expect(c.ui().handOpen).toBe(position);
    }
    const initial = shot();
    const row = find(selector);
    expect(row.name).toBe('card ' + item);
    const face = initial.art.filter(({ box: [x, y, w, h] }) =>
      inside({ x: x!, y: y!, width: w!, height: h! }, row.drawn));
    send(3, selector);
    frame();
    const pressed = shot();
    pending();
    const gate = state.run.gateTick;
    send(3);
    const shots: ReturnType<typeof read>[] = [];
    for (let step = 0; step < 24; step++) {
      frame();
      const m = c.ui().handMoment;
      if (m?.name !== 'choice') console.log('selection', JSON.stringify({ step, gate, current: m?.name, picks: picks(), page: shot() }));
      expect(m).toMatchObject({ name: 'choice', step, steps: 24, chosen: position, by: 'pick' });
      pending();
      shots.push(shot());
    }
    frame();
    const hud = shot(), target = position === 0 ? 1 : 6;
    const kit = () => [...state.build.weapons, ...state.build.relics].map(k => [k.item, k.rank]);
    const granted = [c.screen().id, state.run.overlay, c.ui().handMoment, picks(), kit(), state.stats.cards, state.clock.tick];
    const pages = [settled, initial, pressed, ...shots];
    const rack = (p: typeof hud) => p.slots.map(({ box, alpha, clear }) => ({ box, alpha, clear }));
    const missing = pages.flatMap((p, n) => same(rack(p), rack(hud)) && same(p.sword, hud.sword) ? [] : [n - 3]);
    const premature = pages.flatMap((p, n) => p.slots[target]?.rank.length ? [n - 3] : []);
    // One fading portrait, or row + open detail at 150. At the last
    // two steps neither is full strength. Keep all copies for diagnosis.
    const late = shots.slice(22).map(p => p.art.filter(a => a.alpha === 1));
    const counts = shots.map(p => p.art.length);
    console.log('handoff', JSON.stringify({ width, pct, item, face, initial, counts, missing, premature,
      rackCounts: pages.map(p => p.slots.length), penultimate: shots[22], last: shots[23], hud, granted }));
    expect(granted).toEqual(['hud', null, null, [{ type: 'pick', position, tick: gate }],
      [['greatsword', 1], [item, 1]], Number(before[3]) + 1, Number(before[4]) + 1]);
    expect(state.charges).toEqual(before[0]);
    const [x, y, w, h] = hud.slots[target]!.box;
    expect(hud.slots).toHaveLength(12);
    expect(hud.art).toEqual([{ box: [x! + 4 * scale, y! + 4 * scale, w! - 8 * scale, h! - 8 * scale],
      alpha: 1, darken: 0, clear: true, fit: 'contain' }]);
    expect(hud.slots[target]!.rank).toEqual(['diamond filled', ...Array(4).fill('diamond empty')]);
    expect.soft(missing, 'rack or sword discontinuity (-3 rest, -2 opened, -1 press)').toEqual([]);
    expect.soft(premature, 'rank before combat').toEqual([]);
    expect.soft(face).toHaveLength(1);
    expect.soft(initial.art).toHaveLength(pct === 150 ? 2 : 1);
    expect.soft(counts, 'one extra gear picture during travel and settlement')
      .toEqual(shots.map((_, n) => initial.art.length + Number(n >= 8)));
    expect.soft(late[1], '23 must match the first HUD exactly').toEqual(hud.art);
    expect.soft(late[0], 'one bright travelling picture at 22').toEqual([
      { alpha: 1, darken: 0, clear: true, fit: 'contain', box: expect.any(Array) }]);
    if (late[0]?.length === 1) {
      const at = late[0][0]!.box, home = hud.art[0]!.box;
      const distance = Math.hypot(...at.map((v, i) => v - home[i]!));
      expect.soft(distance, '22 still moving').toBeGreaterThan(0);
      // Smoothstep has 43/3375 of the route left. Allow the full width
      // plus height of this viewport for the routed 100% flight.
      expect.soft(distance, '22 approaching the receiving inset').toBeLessThan((width + height) * 43 / 3375);
      if (pct === 100) expect.soft(at.slice(2)).toEqual(home.slice(2));
      else if (face.length === 1) home.forEach((v, i) =>
        expect.soft(at[i]!, '22 XYWH axis ' + i).toBeCloseTo(v + (face[0]!.box[i]! - v) * 43 / 3375, 6));
    }
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
