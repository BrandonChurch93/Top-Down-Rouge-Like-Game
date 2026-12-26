// 037:4,6,12,14. The opening can fit while releasing a quick key swaps
// the HUD for a different rack. Follow the submitted frames, not hit refreshes.
// Same external stage and clock boundary as tablet-paid-first-11637.
import './fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { words } from '../../src/ui/words';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit } from '../app/helpers';
import { loadedLayout } from '../../src/ui/layouts';
import { itemAddress } from '../../src/ui/item-art';
import { pinnedRect, type Rect } from '../../src/ui/window-rule';
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';

import styles from '../../src/data/ui/styles.json';
import { parsePaint } from '../../src/ui/compose';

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

const gold = parsePaint(styles.focus_ring.gold)!;
const xywh = (r: Rect) => [r.x, r.y, r.width, r.height];
const same = (a: Rect, b: Rect) => xywh(a).every((v, i) => v === xywh(b)[i]);
const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const cx = (r: Rect) => r.x + r.width / 2;
const cy = (r: Rect) => r.y + r.height / 2;
const distance = (a: Rect, b: Rect) => Math.hypot(cx(a) - cx(b), cy(a) - cy(b));
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();

function picture({ controls, items }: Composed, safe: Rect, item: string) {
  const lit = items.filter(i => i.alpha > 0);
  const labels = lit.flatMap(i => i.kind === 'text' && i.sizePx > 0 && i.color.alpha > 0
    && clean(i.text) === clean(words('run.card.badge_new')) ? [i.rect] : []);
  const faces = controls.filter(c => !c.unseen && c.id.startsWith('card:')).map(c => ({
    id: c.id, box: c.drawn, tags: labels.filter(r => cx(r) >= c.drawn.x && cx(r) < c.drawn.x + c.drawn.width).length,
  }));
  const ink = lit.flatMap(i => i.kind === 'text' ? [] : [i]);
  const clear = (i: typeof ink[number]) => i.alpha === 1 && inside(i.rect, safe) && (!i.clip || inside(i.rect, i.clip));
  const slots = ink.filter(i => i.piece?.part === 'slot.hud' || i.piece?.part === 'slot.hud.final');
  const rings = ink.filter(i => !i.piece && i.stroke?.color === gold.color && i.stroke.alpha > 0 && i.strokeW > 0);
  const art = (id: string) => ink.filter(i => i.art?.address === itemAddress(id))
    .map(i => ({ box: i.rect, clear: clear(i), alpha: i.alpha }));
  return structuredClone({ faces, labels: labels.length, slots: slots.map(i => i.rect), bright: slots.every(clear),
    rings: rings.filter(clear).map(i => i.rect), art: art(item), sword: art('greatsword') });
}

for (const [width, height] of [[960, 540], [961, 540], [992, 558]] as const) for (const calm of [false, true])
it('first Digit2 lift to W2 ' + width + 'x' + height + (calm ? ' calm' : ' flight'), async () => {
  expect(COMMITTED_FAULTS).toEqual([]);
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: width, innerHeight: height, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: fine)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width, height, style: {}, clientWidth: width,
    clientHeight: height, isConnected: true, hidden: false, checkVisibility: () => true,
    getBoundingClientRect: () => ({ left: 0, top: 0, width, height }) });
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
  const key = (code: string, type = 'keydown', repeat = false) =>
    win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code, repeat, shiftKey: false }));
  try {
    game.setTextSize(100);
    if (calm) c.setReduceMotion('on');
    await saves.retry();
    game.seedNextRun(20261215);
    await game.draw();
    frame();
    key('Enter');
    key('Enter', 'keyup');
    for (let n = 0; n < handLimit(); n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      const h = c.state()?.run.overlay;
      if (h?.kind === 'hand' && c.ui().handMoment?.name === 'rest' && c.state()!.run.gateTick >= h.inputFrom) break;
    }
    const state = c.state()!, hand = state.run.overlay;
    if (hand?.kind !== 'hand') throw Error('No earned hand');
    const layout = c.layout(), deal = hand.cards.map(k => k.item), item = deal[1]!;
    expect(layout).toMatchObject({ family: 'computer', widthPx: width, heightPx: height });
    expect([c.window().touch, c.window().deviceScale, c.store.textSizePct(), c.options().reduceMotion,
      c.ui().lesson?.device, hand.handNo, hand.op, state.xp.handQueue.length, state.stats.cards, item])
      .toEqual([false, 1, 100, calm, 'keys', 1, 1, 0, 0, 'knight_lance']);
    expect(hand.cards.every(k => k.isNew && k.item && !k.held)).toBe(true);
    const wave = loadedLayout('hud', 'hud_wave', 'computer', 100)!;
    const homes = wave.elements.filter(e => /^(weapon|relic) slot \d+$/.test(e.name)).map(e => {
      const [x, y, width, height] = e.box! as [number, number, number, number];
      return pinnedRect(layout, { x, y, width, height }, 'top_left');
    });
    expect(homes).toHaveLength(12);
    const target = homes[1]!;
    const page = () => picture(sink.rendered!, layout.safe, item);
    const start = c.replay()!.inputs.length, inputs = () => c.replay()!.inputs.slice(start);
    const count = () => [state.clock.tick, state.stats.cards, state.charges, state.build.weapons, state.build.relics];
    const before = structuredClone(count());
    const faults = new Map<string, number[]>();
    function check(step: number, ok: boolean, reason: string) {
      if (!ok) faults.set(reason, [...(faults.get(reason) ?? []), step]);
    }
    function audit(step: number, p: ReturnType<typeof page>, visible: number) {
      check(step, p.slots.length === 12 && p.bright && homes.every(h => p.slots.some(s => same(h, s)))
        && p.sword.some(s => s.clear && inside(s.box, homes[0]!)), 'twelve pinned homes with starter');
      check(step, p.faces.length === visible && p.labels <= visible && p.faces.every(f => f.tags <= 1),
        'at most one New per visible face');
    }
    const rest = page();
    audit(-2, rest, 3);
    expect(rest.faces.find(f => f.id === 'card:1')).toBeDefined();
    key('Digit2');
    frame();
    expect([count(), inputs(), c.ui().handMoment?.name]).toEqual([before, [], 'rest']);
    audit(-1, page(), 3);
    key('Digit2', 'keydown', true);
    frame();
    const held = page();
    audit(-1, held, 3);
    expect(held.art).toHaveLength(1);
    expect([count(), inputs(), c.ui().handMoment?.name]).toEqual([before, [], 'rest']);
    const gate = state.run.gateTick;
    key('Digit2', 'keyup');
    const span = ticksOf(settingNumber('level_up_choice_s'));
    const wait = settingNumber('level_up_choice_fly_from_s'), fly = ticksOf(wait);
    const land = ticksOf(wait + settingNumber('level_up_choice_fly_s'));
    const shots: ReturnType<typeof page>[] = [];
    let previous = Infinity;
    for (let step = 0; step < span; step++) {
      frame();
      const m = c.ui().handMoment!, p = page();
      shots.push(p);
      expect(m).toMatchObject({ name: 'choice', by: 'pick', chosen: 1, step, steps: span });
      expect([m.before?.map(k => k.item), state.run.gateTick, count(), inputs()]).toEqual([deal, gate, before, []]);
      const visible = m.parts.cards.filter(k => k.light > 0).length;
      audit(step, p, visible);
      // The fading card keeps its own picture. Only the extra copy is the flight.
      const source = Number(m.parts.cards[1]!.light > 0);
      if (calm) {
        check(step, m.parts.flight === null && m.parts.slotLit && p.art.length === source
          && p.art.every(a => same(a.box, held.art[0]!.box))
          && p.rings.length === 1 && same(p.rings[0]!, target), 'steady W2 ring without flight');
      } else {
        check(step, p.art.length === source + Number(step >= fly) && !p.rings.some(r => same(r, target)),
          'one extra chosen icon through handoff');
        if (step >= fly) {
          const cue = p.art[source], d = cue && distance(cue.box, target);
          check(step, !!cue?.clear && d !== undefined && d < previous, 'continuous approach to W2');
          if (d !== undefined) previous = d;
          if (step === fly) check(step, !!cue && same(cue.box, held.art[0]!.box), 'launch from chosen face');
          if (step >= land) check(step, !!cue?.clear && inside(cue.box, target), 'settled at W2 before combat');
        }
      }
    }
    frame();
    const hud = page();
    const grant = state.build.weapons.map(w => [w.item, w.rank]);
    console.log(JSON.stringify({ width, height, calm, deal, gate, fly, land, target, grant, inputs: inputs(),
      faults: Object.fromEntries(faults), rest, held, shots: shots.map((p, i) => [i, p.labels, p.faces.map(f => f.tags),
        p.slots.length, p.slots[1], p.art, p.rings]), hud }));
    expect([c.screen().id, state.run.overlay, c.ui().handMoment, inputs(), state.clock.tick,
      state.run.gateTick, state.stats.cards, state.charges, grant, state.build.relics])
      .toEqual(['hud', null, null, [{ type: 'pick', position: 1, tick: gate }], Number(before[0]) + 1,
        gate + 1, 1, before[2], [['greatsword', 1], [item, 1]], []]);
    expect(hud.slots).toEqual(homes);
    expect(hud.art).toHaveLength(1);
    expect(hud.art[0]!.clear && inside(hud.art[0]!.box, target)).toBe(true);
    if (!calm) {
      const last = shots[span - 1]!.art.at(1), near = shots[span - 2]!.art.at(1);
      check(span - 2, !!near?.clear && distance(near.box, target) < target.width / 2, 'last moving icon near W2');
      check(span - 1, !!last?.clear && xywh(last.box).every((v, i) =>
        Math.abs(v - xywh(hud.art[0]!.box)[i]!) < 1e-8), 'no gap or snap at landing');
    }
    expect(Object.fromEntries(faults)).toEqual({});
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
