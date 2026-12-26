// A correct inventory does not prove that the outgoing fitted card flew
// into that same HUD. Start from the submitted second tap, not a layout.
import styles from '../../src/data/ui/styles.json';
import { words } from '../../src/ui/words';
import { ticksOf } from '../../src/sim/contract/index';
import { settingNumber } from '../../src/data/index';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { parsePaint } from '../../src/ui/compose';
import '../ui/fit/limit-loop';
import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { itemAddress } from '../../src/ui/item-art';
import { type Composed } from '../../src/ui/compose';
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

const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const page = () => sink.rendered!;
const pieces = (part: string) => page().items.flatMap(i =>
  i.kind !== 'text' && i.alpha > 0 && i.piece?.part === part ? [i] : []);

const box = (r: Rect) => [r.x, r.y, r.width, r.height];
type Point = [number, number];
let destroy: (() => void) | undefined;
afterEach(() => {
  destroy?.();
  destroy = undefined;
  sink.shown = sink.rendered = null;
  vi.unstubAllGlobals();
});

function images(id: string) {
  return page().items.flatMap((i, z) => i.kind === 'rect' && i.art?.address === itemAddress(id) && i.alpha > 0
    ? [{ z, rect: { ...i.rect }, alpha: i.alpha, dark: i.art.darken, fit: i.art.fit,
      clear: !i.turn && (!i.clip || inside(i.rect, i.clip)) }] : []);
}


const gold = parsePaint(styles.focus_ring.gold)!;
const rings = () => page().items.flatMap(i => i.kind !== 'text' && !i.piece &&
  i.stroke?.color === gold.color && i.strokeW > 0 && i.alpha * i.stroke.alpha > 0
  ? [[...box(i.rect), i.alpha * i.stroke.alpha, i.strokeW]] : []);
const gap = (a: Rect, b: Rect) => Math.max(a.x - b.x - b.width, b.x - a.x - a.width,
  a.y - b.y - b.height, b.y - a.y - a.height);


const counts = () => [...pieces('badge.count'), ...pieces('badge.count.wide')].map(mark => ({
  box: box(mark.rect), alpha: mark.alpha,
  ink: page().items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0 && inside(i.rect, mark.rect)
    ? [{ text: i.text, rect: box(i.rect), light: i.alpha * i.color.alpha }] : []),
}));
const tips = (key: typeof FIRST_CARD | typeof CARD_TOOLS = CARD_TOOLS) => page().items.filter(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
  && (i.told ?? [i.text]).join(' ').replace(/\s+/gu, ' ').trim() === words(key).replace(/\s+/gu, ' ').trim()).length;
const center = (a: Rect) => [a.x + a.width / 2, a.y + a.height / 2];
const distance = (a: Rect, b: Rect) => Math.hypot(...center(a).map((v, j) => v - center(b)[j]));

// Follow the centered backing separately, so an orphaned panel cannot
// pass just because its lettering has already disappeared.
function heading(mid: number) {
  const centered = (r: Rect) => Math.abs(center(r)[0] - mid) < 1e-5;
  const title = page().items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
    && (i.told ?? [i.text]).join(' ').trim() === words('run.card.title')
    ? [[...box(i.rect), i.alpha * i.color.alpha]] : []);
  const shade = page().items.flatMap(i => i.kind === 'rect' && i.alpha > 0 && !i.piece && i.radius
    && i.fill && i.fill.alpha > 0 && centered(i.rect) ? [[...box(i.rect), i.alpha * i.fill.alpha]] : []);
  const pill = pieces('pill.dark').filter(i => centered(i.rect)).map(i => [...box(i.rect), i.alpha]);
  return [title, shade, pill];
}

it.each([
  { mode: 'open right', position: 2, pct: 150, calm: false },
  { mode: 'quiet right', position: 2, pct: 150, calm: true },
  { mode: 'open middle', position: 1, pct: 150, calm: false },
  { mode: 'smaller right', position: 2, pct: 125, calm: false },
] as const)('large landscape earned second pick: $mode', async ({ mode, position, pct, calm }) => {
  const width = 852, height = 393;
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: width, innerHeight: height, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width, height, style: {}, clientWidth: width,
    clientHeight: height, isConnected: true, hidden: false, checkVisibility: () => true,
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
  const frame = (ticks = 1) => {
    const count = sink.renders;
    next(time += ticks * 16.667);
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
    const hit = page().controls.find(t => t.id === id && t.name !== 'card pane' && t.enabled && !t.unseen)?.hit;
    if (!hit) throw new Error('No submitted target: ' + id);
    return [Math.round(hit.x + hit.width / 2), Math.round(hit.y + hit.height / 2)];
  }
  const tap = (id: string) => {
    const p = point(id);
    send('pointerdown', p);
    send('pointerup', p);
  };
  if (calm) c.setReduceMotion('on');
  game.setTextSize(pct);
  await saves.retry();
  await game.draw();
  frame();
  tap('menu.title.ride');
  async function earn(n: number) {
    for (let i = 0; i < handLimit(); i++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      const s = c.state(), h = s?.run.overlay;
      if (h?.kind === 'hand' && h.handNo === n) return h;
      if (s?.run.end) break;
    }
    throw new Error('Missing idle hand ' + n + ' at T=' + c.state()?.clock.tick);
  }

  const rack = () => pieces('slot.hud').map(i => box(i.rect));
  for (const [index, deal] of [
    ['knight_lance', 'blight_curse', 'relic_trolls_heart'],
    ['censer', 'iron_bulwark', 'longbow'],
  ].entries()) {
    const hand = await earn(index + 1), state = c.state()!, pick = index ? position : 0;
    const id = deal[pick], target = 'card:' + pick;
    expect(hand.cards.map(k => k.item)).toEqual(deal);
    expect(hand.cards.every(k => k.isNew && !k.held && k.rank === 1)).toBe(true);
    for (let i = 0; i < handLimit() && (c.ui().handMoment?.name !== 'rest'
      || state.run.gateTick < hand.inputFrom); i++) frame();
    for (let n = 0; n < 12; n++) frame();
    expect(c.ui().handMoment?.name).toBe('rest');
    expect([c.window().touch, c.window().deviceScale, c.layout().family, c.store.textSizePct(),
      c.options().reduceMotion, c.ui().lesson?.device]).toEqual(
      [true, 1, 'sideways_phone', pct, calm, 'touch']);
    const owned = ['greatsword', 'knight_lance'].slice(0, index + 1);
    const inventory = () => [state.stats.cards, state.build.weapons.map(w => [w.item, w.rank]), state.build.relics];
    const actions = c.replay()!.inputs.length;
    const before = structuredClone(inventory());
    expect(before).toEqual([index, owned.map(k => [k, 1]), []]);
    const open = c.ui().handOpen, initial = point(target);
    if (index) {
      expect(open).not.toBe(pick);
      tap(target);
      frame();
      expect([c.ui().handOpen, c.ui().handMoment?.name, inventory(), c.replay()!.inputs.length])
        .toEqual([pick, 'rest', before, actions]);
    }
    const gate = state.run.gateTick, tick = state.clock.tick, ready = rack(), source = images(id), p = point(target);
    const worn = () => owned.map(k => images(k).map(a => [a.rect, a.alpha, a.dark, a.clear]));
    const prior = worn();
    const targetRide = pct === 150 && index === 1 && !calm && pick === 2;
    const marks = counts(), trace: Rect[] = [], faults: Record<string, number[]> = {};
    const head = heading(width / 2), fade = ticksOf(settingNumber('level_up_choice_lift_from_s'));
    const room = pieces('slot.hud')[index + 1]?.rect;
    if (targetRide) {
      expect([ready.length, source.length, c.ui().handOpen, tips(), pieces('plate.lesson').length]).toEqual([12, 1, pick, 1, 1]);
      expect(marks).toHaveLength(4);
      expect(head.map(g => g.length)).toEqual([1, 1, 1]);
      expect(marks.every(t => t.ink.length === 1)).toBe(true);
      expect(prior.every(a => a.length === 1 && a[0][1] === 1 && !a[0][2] && a[0][3])).toBe(true);
      expect(inside(source[0].rect, pieces('card.frame.gold')[0].rect)).toBe(true);
      expect(pieces('pips').some(k => inside(k.rect, room) && k.piece?.state === 'diamond filled')).toBe(false);
    }
    console.log('large rest', JSON.stringify({ mode, id, initial, open, p, gate, tick, ready, prior, source, marks, head, first: tips(FIRST_CARD), lesson: tips() }));
    const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
    tap(target);
    for (let n = 0; n < 24; n++) {
      frame();
      const m = c.ui().handMoment!;
      expect(m).toMatchObject({ name: 'choice', step: n, steps: 24, chosen: pick, by: 'pick' });
      expect([state.run.gateTick, state.clock.tick, inventory(), c.replay()!.inputs.length])
        .toEqual([gate, tick, before, actions]);
      const art = images(id), slots = rack(), gear = worn(), tools = counts(), ring = rings();
      const now = heading(width / 2);
      const cue = art.length > 1 ? art.at(-1) : undefined;
      const rooms = page().items.flatMap(i => i.kind === 'text'
        ? i.alpha * i.color.alpha > 0 && i.sizePx > 0 ? [{ tag: i.text, r: i.rect }] : []
        : i.alpha > 0 && i.piece && /^(pill|badge|plate\.lesson|ribbon)\b/.test(i.piece.part)
          ? [{ tag: i.piece.part, r: i.rect }] : []);
      const occupied = pieces('slot.hud').slice(0, owned.length);
      const partners = page().items.flatMap(i => i.kind === 'rect' && i.art && i.alpha > 0
        && i.art.address !== itemAddress(id) ? [{ tag: i.art.address, r: i.rect }] : []);
      const gaps = cue ? [...rooms, ...partners, ...occupied.map(i => ({ tag: 'occupied', r: i.rect }))]
        .map(k => ({ tag: k.tag, gap: gap(cue.rect, k.r) })) : [];
      const near = gaps.filter(k => k.gap < 2);
      const check = (key: string, ok: boolean) => { if (!ok) (faults[key] ??= []).push(n); };
      if (calm) {
        expect(m.parts.slotLit).toBe(true);
        expect(m.parts.flight).toBeNull();
        expect(ring).toHaveLength(1);
        expect(ring[0].slice(0, 4)).toEqual(slots[index + 1]);
        expect(art.length).toBeLessThanOrEqual(1);
      }
      if (targetRide) {
        const light = Math.max(0, 1 - n / fade);
        check('heading', now.every((g, j) => !light ? !g.length : g.length === 1
          && same(g[0].slice(0, 4), head[j][0].slice(0, 4))
          && Math.abs(g[0][4] - head[j][0][4] * light) < 1e-5));
        check('rack', same(ready, slots));
        check('previous weapons', same(prior, gear));
        check('vacant', !pieces('pips').some(i => inside(i.rect, room) && i.piece?.state === 'diamond filled'));
        check('tools lesson retired', !tips() && !pieces('plate.lesson').length);
        check('counts', tools.length === (n < 9 ? marks.length : 0) && tools.every((t, j) => {
          const old = marks[j], ink = t.ink[0];
          return !!old && same(t.box, old.box) && t.ink.length === 1 && old.ink[0].text === ink.text
            && same(ink.rect, old.ink[0].rect) && Math.abs(ink.light - old.ink[0].light * (1 - n / 9)) < 1e-5;
        }));
        check('copy count', art.length === (n < 8 ? 1 : 2));
        check('origin', !!art[0] && box(art[0].rect).every((v, j) => Math.abs(v - box(source[0].rect)[j]) < 1e-5)
          && Math.abs(art[0].alpha - m.parts.cards[pick].light) < 1e-5);
        check('room', near.length === 0);
        if (cue) {
          check('visible', cue.clear && cue.alpha === 1 && cue.dark === 0 && inside(cue.rect, c.layout().safe));
          trace.push(cue.rect);
        }
      }
      console.log('large step', JSON.stringify({ mode, id, n, art, ring, slots, gear, tools, head: now, first: tips(FIRST_CARD), lesson: tips(),
        share: m.parts.flight, near, min: gaps.length ? Math.min(...gaps.map(k => k.gap)) : null }));
    }
    frame();
    const seated = images(id), slots = pieces('slot.hud');
    console.log('large hud', JSON.stringify({ mode, id, tick: state.clock.tick, seated, rack: rack(),
      inventory: inventory(), inputs: c.replay()!.inputs.slice(actions) }));
    expect([c.screen().id, state.run.overlay, state.clock.tick, inventory(), c.replay()!.inputs.slice(actions)])
      .toEqual(['hud', null, tick + 1, [index + 1, [...owned, id].map(k => [k, 1]), []],
        [{ type: 'pick', position: pick, tick: gate }]]);
    expect(slots).toHaveLength(12);
    expect(seated).toHaveLength(1);
    expect(seated[0]).toMatchObject({ alpha: 1, dark: 0, clear: true });
    const slot = slots[index + 1].rect;
    expect(inside(seated[0].rect, slot)).toBe(true);
    expect(pieces('pips').filter(i => inside(i.rect, slot) && i.piece?.state === 'diamond filled')).toHaveLength(1);
    if (targetRide) {
      const start = source[0].rect, end = seated[0].rect, mean = distance(start, end) / 15;
      const strides = trace.slice(1).map((a, j) => distance(a, trace[j]));
      console.log('large flight', JSON.stringify({ faults, trace, strides, mean,
        gapToHud: trace.length ? distance(trace.at(-1)!, end) : null }));
      expect.soft(faults).toEqual({});
      expect.soft(rack()).toEqual(ready);
      expect.soft(trace).toHaveLength(16);
      expect.soft(trace[0]).toEqual(start);
      expect.soft(trace.at(-1)).toEqual(end);
      expect.soft(strides.every(s => s > 0 && s <= 1.5 * mean + 1e-5)).toBe(true);
      expect.soft(strides[0] < strides[1] && strides.at(-1)! < strides.at(-2)!
        && Math.max(strides[0], strides.at(-1)!) <= mean / 2).toBe(true);
    }
  }
});
