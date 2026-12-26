// 037:4,6,7 and 056. The settled and departing deal do not exercise the
// intervening presentation with a detail sheet over the third card.
import { nameOf, words } from '../../src/ui/words';
import { CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';
import '../ui/fit/limit-loop';
import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { itemAddress } from '../../src/ui/item-art';
import { DIM_LAYER, type Composed } from '../../src/ui/compose';
import type { Rect } from '../../src/ui/window-rule';
import { handLimit } from './helpers';
// Only render publishes a page; show alone is not a presentation.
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
const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const page = () => sink.rendered!;
const pieces = (part: string) => page().items.flatMap(i =>
  i.kind !== 'text' && i.alpha > 0 && i.piece?.part === part ? [i] : []);

const box = (r: Rect) => [r.x, r.y, r.width, r.height];
const readings = ['bar.health.track', 'icon.coin', 'icon.boss_skull', 'button.iconbox.pause'];
const rack = () => pieces('slot.hud').map(i => box(i.rect));
const strip = () => readings.map(part => pieces(part).map(i => box(i.rect)));

type Point = [number, number];
let destroy: (() => void) | undefined;
afterEach(() => {
  destroy?.();
  destroy = undefined;
  sink.shown = sink.rendered = null;
  vi.unstubAllGlobals();
});

const meets = (a: Rect, b: Rect) => a.x < b.x + b.width && b.x < a.x + a.width
  && a.y < b.y + b.height && b.y < a.y + a.height;
const ink = (text: string) => page().items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
  && i.sizePx > 0 && clean(i.text) === clean(text) && (!i.clip || inside(i.rect, i.clip)) ? [i] : []);
const worn = ['greatsword', 'knight_lance'];
const equipment = () => worn.map(id => page().items.flatMap(i => i.kind !== 'text' && i.alpha > 0
  && i.art?.address === itemAddress(id) ? [i] : []));
const pins = () => ({ rack: rack(), strip: strip(), art: equipment().map(group => group.map(i => box(i.rect))) });

it('keeps the earned portrait HUD and one exposed Censer tag while reading Longbow, then accepts a new tap', async () => {
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 393, innerHeight: 852, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: 393, height: 852, style: {}, clientWidth: 393,
    clientHeight: 852, isConnected: true, hidden: false, checkVisibility: () => true,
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
  destroy = () => game.destroy();
  await game.ready;
  const c = game.core;
  const frame = () => {
    const count = sink.renders;
    next(time += 1000 / 59.99);
    if (sink.renders === count || !sink.rendered || c.halted()) throw new Error('No live submission');
  };

  let pointer = 0;
  function send(type: 'pointerdown' | 'pointerup', [clientX, clientY]: Point) {
    const down = type === 'pointerdown', up = type === 'pointerup';
    if (down) pointer++;
    const event = Object.assign(new Event(type, { cancelable: true }), {
      clientX, clientY, pointerId: pointer, pointerType: 'touch', isPrimary: true,
      button: 0, buttons: up ? 0 : 1,
    });
    Object.defineProperty(event, 'timeStamp', { value: time + (up ? 11 : 1) });
    (down ? canvas : win).dispatchEvent(event);
  }

  function point(id: string): Point {
    const r = page().controls.find(t => t.id === id && t.enabled && !t.unseen)!.hit;
    return [r.x + r.width / 2, r.y + r.height / 2];
  }
  function tap(id: string) {
    const p = point(id);
    send('pointerdown', p);
    send('pointerup', p);
  }
  await game.draw();
  frame();
  tap('menu.title.ride');
  // Both field legs are idle. Observe the last HUD the game actually
  // submits, rather than reconstructing its slot positions from layout.
  function settle() {
    for (let i = 0; i < handLimit(); i++) {
      const state = c.state(), hand = state?.run.overlay;
      if (state && hand?.kind === 'hand' && c.ui().handMoment?.name === 'rest'
        && state.run.gateTick >= hand.inputFrom) {
        for (let n = 0; n < 12; n++) frame();
        return;
      }
      frame();
    }
    throw new Error('Missing open hand');
  }
  for (let i = 0; i < handLimit() && c.state()?.run.overlay?.kind !== 'hand'; i++) {
    if (c.asking() || game.world().entering) await game.draw();
    frame();
  }
  settle();
  const state = c.state()!, first = state.run.overlay;
  if (first?.kind !== 'hand' || first.handNo !== 1) throw new Error('Missing first deal');
  expect(first.cards[0]?.item).toBe('knight_lance');
  const lanceGate = state.run.gateTick;
  tap('card:0');
  const steps = ticksOf(settingNumber('level_up_choice_s'));
  for (let i = 0; i <= steps; i++) frame();
  expect([c.screen().id, state.stats.cards, state.build.weapons[1]?.item]).toEqual(['hud', 1, 'knight_lance']);
  let home = pins();
  for (let i = 0; i < handLimit() && !state.run.overlay && !state.run.end; i++) {
    frame();
    if (c.screen().id === 'hud') home = pins();
  }
  const hand = c.state()!.run.overlay;
  if (hand?.kind !== 'hand' || hand.handNo !== 2) throw new Error('Missing earned return');
  expect([c.window().touch, c.window().deviceScale, c.layout().family, c.store.textSizePct(),
    c.ui().lesson?.device, hand.op, state.xp.handQueue.length]).toEqual([true, 1, 'upright_phone', 100, 'touch', 1, 0]);
  expect(hand.cards).toHaveLength(3);
  expect(hand.cards.every(k => k.item && k.isNew && !k.held)).toBe(true);
  settle();
  expect([c.options().reduceMotion, hand.level, c.ui().handOpen, c.ui().handChain])
    .toEqual([false, 3, null, { from: 1, to: 1 }]);
  expect(Object.values(c.window().insets).every(v => v === 0)).toBe(true);
  const ids = hand.cards.map(k => k.item!);
  expect(ids).toEqual(['censer', 'iron_bulwark', 'longbow']);
  expect(home.rack).toHaveLength(12);
  expect(new Set(home.rack.map(b => b.join(','))).size).toBe(12);
  expect(home.rack.slice(0, 6).map(b => b[1])).toEqual(Array(6).fill(home.rack[0][1]));
  expect(home.rack.slice(6).map(b => b[1])).toEqual(Array(6).fill(home.rack[6][1]));
  expect(home.rack[0][1]).toBeLessThan(home.rack[6][1]);
  expect(home.strip.map(a => a.length)).toEqual([1, 1, 1, 1]);
  expect(home.art.map(a => a.length)).toEqual([1, 1]);

  const tick = state.clock.tick, kills = state.stats.kills, safe = c.layout().safe;
  const weapons = () => state.build.weapons.map(w => [w.item, w.rank]);
  expect(weapons()).toEqual(worn.map(id => [id, 1]));
  expect(state.stats.cards).toBe(1);
  expect(c.replay()!.inputs.filter(i => i.type === 'pick')).toEqual([{ type: 'pick', position: 0, tick: lanceGate }]);
  const unchanged = () => [state.clock.tick, state.stats.cards, state.stats.kills, state.build.weapons,
    state.build.relics, state.charges, c.replay()!.inputs];
  const before = structuredClone(unchanged()), actions = c.replay()!.inputs.length;
  const counter = () => {
    const skull = pieces('icon.boss_skull')[0]?.rect;
    return ink(String(kills)).filter(t => skull && t.rect.x + t.rect.width / 2 > skull.x + skull.width
      && t.rect.y < skull.y + skull.height && t.rect.y + t.rect.height > skull.y);
  };
  expect(counter()).toHaveLength(1);
  const killBox = box(counter()[0].rect);
  const frost = 'card.mutation.mutation_frost_frost_breath.';
  const fresh = words('run.card.badge_new');
  const faults: Record<string, string[]> = {};
  function observe(phase: string, reading: boolean) {
    const { items, controls } = page();
    const check = (key: string, ok: boolean) => { if (!ok) (faults[key] ??= []).push(phase); };
    const live = state.run.overlay;
    if (live?.kind !== 'hand' || live.handNo !== 2 || state.run.gateTick < live.inputFrom)
      throw new Error('Lost the open second hand: ' + phase);
    expect([c.ui().handMoment?.name, c.ui().handMode, c.ui().handDetail ?? null, live.op,
      live.cards.map(k => k.item), unchanged()]).toEqual(['rest', 'pick', reading ? { card: 2 } : null, 1, ids, before]);
    const dim = items.findIndex(i => i.kind === 'rect' && i[DIM_LAYER]);
    const same = (x: unknown, y: unknown) => JSON.stringify(x) === JSON.stringify(y);
    const slots = pieces('slot.hud'), current = pins();
    check('dim and pause', dim >= 0 && !controls.some(t => t.role === 'pause' && t.enabled));
    check('rack origin ' + current.rack[0]?.slice(0, 2) + ' vs ' + home.rack[0].slice(0, 2),
      same(current.rack, home.rack) && slots.every(i => i.alpha === 1 && items.indexOf(i) > dim
      && inside(i.rect, safe) && (!i.clip || inside(i.rect, i.clip))));
    check('owned art', same(current.art, home.art) && equipment().every((a, j) => a.length === 1 && !!slots[j]
      && a[0].alpha === 1 && items.indexOf(a[0]) > dim && inside(a[0].rect, slots[j].rect)));
    check('field under shade', same(current.strip, home.strip) && readings.every(k => items.indexOf(pieces(k)[0]) < dim));
    const count = counter();
    check('skull and kill count ' + kills, count.length === 1 && items.indexOf(count[0]) < dim
      && same(box(count[0].rect), killBox));
    for (const key of ['reroll', 'hold', 'banish'] as const) {
      const tool = controls.find(t => !t.unseen && t.id === 'run.card.tool_' + key);
      const marks = pieces('badge.count').filter(i => tool && meets(i.rect, tool.drawn));
      check(key + ' charges', marks.length === 1
        && ink(String(state.charges[key])).filter(t => inside(t.rect, marks[0].rect)).length === 1);
    }

    // The sheet itself uses a card frame and repeats Longbow's rank.
    // Bound the face by painter order, not by an all-page tally of New.
    const at = items.flatMap((i, j) => i.kind !== 'text' && i.alpha > 0
      && /^card\.frame\.(default|gold)$/.test(i.piece?.part ?? '') ? [j] : []);
    expect(at, phase).toHaveLength(reading ? 4 : 3);
    const group = (j: number, text: string) => ink(text).filter(t =>
      items.indexOf(t) > at[j] && items.indexOf(t) < (at[j + 1] ?? items.length));
    const sheet = reading ? items[at[3]].rect : null;
    if (sheet) {
      const panel = items[at[3]];
      expect(inside(sheet, safe) && panel.alpha === 1 && (!panel.clip || inside(sheet, panel.clip))).toBe(true);
      const tools = controls.filter(t => !t.unseen && t.id.startsWith('run.card.tool_'));
      expect(tools.map(t => t.id).sort()).toEqual(['banish', 'hold', 'reroll', 'skip'].map(k => 'run.card.tool_' + k));
      const areas = tools.flatMap(t => [t.hit, t.drawn, ...t.over.filter(i => i.alpha > 0).map(i => i.rect)]);
      check('sheet clear of tools', areas.every(r => !meets(r, sheet))
        && [...pieces('badge.count'), ...pieces('badge.count.wide')].every(i => !meets(i.rect, sheet)));
      check('sheet clear of gear', slots.every(i => !meets(i.rect, sheet)));
      for (const text of [nameOf('longbow'), words(frost + 'name'), words(frost + 'line'), words('run.card.rank_new')]) {
        const copy = group(3, text);
        expect(copy, text).toHaveLength(1);
        expect(inside(copy[0].rect, sheet) && !copy[0].ends && !copy[0].fade).toBe(true);
        expect(clean((copy[0].told ?? [copy[0].text]).join(' '))).toBe(clean(text));
      }
    } else {
      expect(ink(words(frost + 'name'))).toHaveLength(0);
      const copy = ink(words(CARD_TOOLS)), plates = pieces('plate.lesson');
      expect(copy).toHaveLength(1);
      expect(plates).toHaveLength(1);
      expect(inside(plates[0].rect, safe) && inside(copy[0].rect, plates[0].rect)
        && !copy[0].ends && !copy[0].fade && !controls.some(t => !t.unseen
          && /^(card:|run\.card\.tool_)/.test(t.id) && meets(t.hit, plates[0].rect))).toBe(true);
    }
    for (const [j, id] of ids.entries()) {
      const face = items[at[j]].rect;
      const row = controls.find(t => t.id === 'card:' + j && !t.unseen);
      expect(row).toMatchObject({ name: 'card ' + id, drawn: face });
      const title = group(j, nameOf(id));
      expect(title, id).toHaveLength(1);
      expect(inside(title[0].rect, face)).toBe(true);
      // The middle offer can be wholly masked. Never discard a partial
      // word or tag as if it were hidden, or count the covered rank.
      const own = group(j, fresh);
      if (sheet) {
        const covered = inside(face, sheet);
        const labels = items.slice(at[j] + 1, at[j + 1]).flatMap(i =>
          i.kind === 'text' && i.alpha * i.color.alpha > 0 && i.sizePx > 0 && clean(i.text)
            && (meets(i.rect, face) || row!.over.includes(i)) ? [i.rect] : []);
        const areas = [face, ...labels, ...own.map(t => t.rect), ...row!.over.filter(i => i.alpha > 0).map(i => i.rect)];
        check(id + ' whole under or clear of sheet', areas.every(b => covered ? inside(b, sheet) : !meets(b, sheet)));
        if (id === 'censer') check('Censer exposed', !covered);
        if (id === 'longbow') check('Longbow covered', covered);
        if (covered) continue;
      }
      const rim = own.filter(t => pieces('pill.dark.plain').some(p => items.indexOf(p) > at[j]
        && items.indexOf(p) < items.indexOf(t) && p.rect.y < face.y && p.rect.y + p.rect.height > face.y
        && inside(t.rect, safe) && meets(t.rect, p.rect)));
      check(id + ' one New (saw ' + own.length + ')', own.length === 1);
      check(id + ' rim New', rim.length === 1);
    }
  }

  observe('ready', false);
  const bow = point('card:2');
  send('pointerdown', bow);
  const hold = ticksOf(settingNumber('level_up_long_press_s'));
  for (let n = 1; n <= hold + 1; n++) {
    frame();
    const reading = !!c.ui().handDetail;
    // Pointer timestamps land 1 ms after a frame. The step and page
    // clocks can cross the hold threshold on adjacent submissions.
    if (n < hold) expect(reading).toBe(false);
    if (n >= hold + 1) expect(reading).toBe(true);
    observe('down ' + n, reading);
    if (reading) break;
  }
  const lift = state.run.gateTick;
  send('pointerup', bow);
  for (let n = 1; n <= 12; n++) {
    frame();
    expect(state.run.gateTick).toBe(lift + n);
    observe('release ' + n, false);
  }
  const gate = state.run.gateTick;
  tap('card:0');
  let lastFlight: number[][] = [];
  for (let step = 0; step < steps; step++) {
    frame();
    expect(c.ui().handMoment).toMatchObject({ name: 'choice', by: 'pick', chosen: 0, step, steps });
    expect([state.run.gateTick, unchanged()]).toEqual([gate, before]);
    if (step === steps - 1) lastFlight = page().items.flatMap(i => i.kind !== 'text' && i.alpha === 1
      && i.art?.address === itemAddress('censer') && i.art.darken === 0 && (!i.clip || inside(i.rect, i.clip))
      && inside(i.rect, pieces('slot.hud')[2].rect) ? [box(i.rect)] : []);
  }
  frame();
  expect([c.screen().id, state.run.overlay, state.clock.tick, state.stats.cards, weapons(),
    state.build.relics, c.replay()!.inputs.slice(actions)]).toEqual(['hud', null, tick + 1, 2,
    [['greatsword', 1], ['knight_lance', 1], ['censer', 1]], [], [{ type: 'pick', position: 0, tick: gate }]]);
  expect(rack()).toEqual(home.rack);
  const seated = page().items.filter(i => i.kind !== 'text' && i.alpha === 1 && i.art?.address === itemAddress('censer'));
  expect(seated).toHaveLength(1);
  expect(inside(seated[0].rect, pieces('slot.hud')[2].rect)).toBe(true);
  expect(lastFlight).toEqual([box(seated[0].rect)]);
  expect(faults).toEqual({});
});
