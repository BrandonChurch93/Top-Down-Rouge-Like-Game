// 037:10,12. The paid-choice test follows only the leftmost weapon.
// A longer diagonal can run through a lesson while both endpoints pass.
// Reuse its clock and device stand-ins, not a model of the submitted UI.
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { words } from '../../src/ui/words';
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

const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();

const pair = [FIRST_CARD, CARD_TOOLS];
const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y && a.x + a.width <= b.x + b.width
  && a.y + a.height <= b.y + b.height;
const gap = (a: Rect, b: Rect) => Math.max(a.x - b.x - b.width, b.x - a.x - a.width,
  a.y - b.y - b.height, b.y - a.y - a.height);
const centre = (r: Rect) => [r.x + r.width / 2, r.y + r.height / 2] as const;

function read({ items }: Composed, weapon: string) {
  const ink = items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0 && i.sizePx > 0
    ? [{ name: clean(i.text), box: i.rect }] : []);
  const parts = items.flatMap(i => i.kind !== 'text' && i.alpha > 0 && i.piece
    ? [{ name: i.piece.part, box: i.rect, state: i.piece.state }] : []);
  const slots = parts.filter(p => p.name === 'slot.hud').map(p => p.box);
  const plates = parts.filter(p => p.name === 'plate.lesson');
  const badges = parts.filter(p => p.name.startsWith('pill.') || p.name.startsWith('badge.'));
  const art = items.flatMap(i => i.kind !== 'text' && i.art?.address === itemAddress(weapon) && i.alpha > 0
    ? [{ box: i.rect, alpha: i.alpha, clear: !i.clip || inside(i.rect, i.clip) }] : []);
  const rank = parts.filter(p => p.name === 'pips' && slots[1] && inside(p.box, slots[1])).map(p => p.state);
  return structuredClone({ ink, slots, plates, badges, art, rank });
}

it.each([
  { position: 0, weapon: 'iron_bulwark', detail: false },
  { position: 1, weapon: 'longbow', detail: false },
  { position: 2, weapon: 'spiked_flail', detail: false },
  { position: 2, weapon: 'spiked_flail', detail: true },
])('paid tablet: $weapon flies clear of visible lessons and rims (detail $detail)', async ({ position, weapon, detail }) => {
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
    await saves.retry();
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    expect([c.window().touch, c.window().deviceScale, c.layout().family, c.layout().pxPerUnit,
      c.store.textSizePct(), c.options().reduceMotion, c.flashing(), c.data.number('card_input_delay_s')])
      .toEqual([true, 1, 'ipad', 1, 125, false, 'on', 0.35]);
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
    expect([clock(), hand.handNo, hand.op, hand.level, c.ui().handMoment?.name, c.ui().lesson?.device,
      c.handSubmittedPair(), who(), state.charges.reroll]).toEqual([[621, 642], 1, 1, 2, 'rest', 'touch', true, [], 1]);
    const reach = (g: number) => {
      for (let n = 0; n < handLimit() && state.run.gateTick < g; n++) frame();
      expect(clock()).toEqual([621, g]);
    };
    reach(649);
    const reroll = 'run.card.tool_reroll';
    send(2, reroll);
    frame();
    expect([clock(), actions(), state.charges]).toEqual([[621, 650], [], before.charges]);
    send(2);
    frame();
    const spent = { ...before.charges, reroll: 0 }, paid = [{ type: 'reroll', tick: 650 }];
    const unpicked = () => {
      expect(state.run.overlay).toBe(hand);
      expect([actions(), state.charges, state.build.weapons, state.stats.cards, who(), hand.handNo, hand.op,
        hand.inputFrom, state.xp.handsShown]).toEqual([paid, spent, before.weapons, before.cards, [], 1, 2, 671, 1]);
    };
    const swaps = new Set<string>();
    for (let n = 0; n < handLimit() && c.ui().handMoment?.name !== 'rest'; n++) {
      unpicked();
      swaps.add(c.ui().handMoment!.name);
      frame();
    }
    expect([...swaps]).toEqual(['swap', 'settle']);
    expect([clock(), c.ui().handMoment?.name]).toEqual([[621, 672], 'rest']);
    reach(684);
    unpicked();
    expect(hand.cards.map(k => k.item)).toEqual(['iron_bulwark', 'longbow', 'spiked_flail']);
    const landing = () => read(sink.rendered!, weapon);
    const rest = landing();
    if (detail) {
      send(4, 'card:1');
      reach(708);
      expect(c.ui().handDetail).toEqual({ card: 1 });
      reach(709);
      send(4);
      frame();
      expect(clock()).toEqual([621, 710]);
      expect(c.ui().handDetail ?? null).toBeNull();
      unpicked();
      expect(landing()).toEqual(rest);
    }
    const card = 'card:' + position, target = rest.slots[pos]!;
    expect([pos, rest.slots.length, rest.art.length, rest.plates.length]).toEqual([1, 12, 1, 2]);
    expect(find(card).name).toBe('card ' + weapon);
    const from = rest.art[0]!.box;
    expect(inside(from, find(card).drawn)).toBe(true);
    send(3, card);
    frame();
    unpicked();
    expect(landing()).toEqual(rest);
    const gate = detail ? 711 : 685;
    expect(clock()).toEqual([621, gate]);
    send(3);
    const wait = settingNumber('level_up_choice_fly_from_s');
    const fly = ticksOf(wait), land = ticksOf(wait + settingNumber('level_up_choice_fly_s'));
    const steps = ticksOf(settingNumber('level_up_choice_s')), fall = ticksOf(settingNumber('level_up_choice_fall_s'));
    const path: Rect[] = [], faults: string[] = [];
    let minPlate = Infinity, minInk = Infinity, minBadge = Infinity;
    for (let n = 0; n < steps; n++) {
      frame();
      const m = c.ui().handMoment, page = landing();
      expect(m).toMatchObject({ name: 'choice', chosen: position, by: 'pick', step: n, steps });
      expect(m!.parts.flight).toBe(n >= fly && n < land ? (n - fly) / (land - fly) : null);
      expect(clock()).toEqual([621, gate]);
      unpicked();
      expect(page.slots).toEqual(rest.slots);
      expect(page.rank).toEqual(rest.rank);
      expect(page.plates).toEqual(rest.plates);
      for (const key of pair) {
        const lines = page.ink.filter(i => i.name === clean(words(key)));
        expect(lines).toHaveLength(1);
        expect(page.plates.some(p => inside(lines[0]!.box, p.box))).toBe(true);
      }
      const labels = page.ink.filter(i => i.name === clean(words('run.card.badge_new')));
      expect(labels).toHaveLength(n < fall ? 3 : 1);
      for (const label of labels) expect(page.badges.some(b => inside(label.box, b.box))).toBe(true);
      expect(page.art).toHaveLength(1 + Number(n >= fly && n <= land));
      if (n < fly || n > land) continue;
      const cue = page.art.at(-1)!;
      expect([cue.alpha, cue.clear]).toEqual([1, true]);
      path.push(cue.box);
      const measure = (obstacles: typeof page.ink) => {
        for (const o of obstacles) if (gap(cue.box, o.box) < 2)
          faults.push(n + ': ' + o.name + ' gap ' + gap(cue.box, o.box).toFixed(3));
        return Math.min(...obstacles.map(o => gap(cue.box, o.box)));
      };
      minPlate = Math.min(minPlate, measure(page.plates));
      minInk = Math.min(minInk, measure(page.ink));
      minBadge = Math.min(minBadge, measure(page.badges));
    }
    frame();
    const hud = landing();
    expect([c.screen().id, state.run.overlay, c.ui().handMoment, actions(), who(), state.charges, state.stats.cards])
      .toEqual(['hud', null, null, [...paid, { type: 'pick', position, tick: gate }], pair, spent, before.cards + 1]);
    expect(clock()).toEqual([622, gate + 1]);
    expect(state.build.weapons.slice(0, pos)).toEqual(before.weapons);
    expect(state.build.weapons).toHaveLength(pos + 1);
    expect(state.build.weapons[pos]).toMatchObject({ item: weapon, rank: 1 });
    expect(hud.slots).toEqual(rest.slots);
    expect(hud.art).toHaveLength(1);
    const arrival = hud.art[0]!;
    expect([arrival.clear, arrival.alpha, inside(arrival.box, target), hud.rank])
      .toEqual([true, 1, true, ['diamond filled', ...Array(4).fill('diamond empty')]]);
    expect(path[0]).toEqual(from);
    expect(path.at(-1)).toEqual(arrival.box);
    const to = arrival.box;
    const straight = path.map((_, i) => {
      const t = i / (land - fly), s = t * t * (3 - 2 * t);
      const at = (k: keyof Rect) => from[k] + (to[k] - from[k]) * s;
      return { x: at('x'), y: at('y'), width: at('width'), height: at('height') };
    });
    const unobstructed = straight.every(b => rest.plates.every(p => gap(b, p.box) >= 2));
    for (const [i, box] of path.entries()) {
      for (const key of ['width', 'height', 'x', 'y'] as const) {
        if (unobstructed || key === 'width' || key === 'height')
          expect(box[key]).toBeCloseTo(straight[i]![key], 5);
      }
      if (!i) continue;
      const [x, y] = centre(box), [lastX, lastY] = centre(path[i - 1]!);
      expect(x).toBeLessThan(lastX);
      expect(y).toBeLessThan(lastY);
      // No skipped section of the trip: each chord stays below twice
      // the mean straight-line step, including the turn past the lesson.
      expect(Math.hypot(lastX - x, lastY - y)).toBeLessThan(
        2 * Math.hypot(centre(from)[0] - centre(to)[0], centre(from)[1] - centre(to)[1]) / (land - fly));
    }
    console.log('flight', JSON.stringify({ weapon, detail, gate, steps, fly, land, target, plates: rest.plates,
      badges: rest.badges, path, minPlate, minInk, minBadge, faults }));
    expect(faults).toEqual([]);
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
