// 037:12, 038, 057. A stable pick and correct flight can still hide a
// collision: the fading tools remain painted as the other two cards drop.
import '../ui/fit/limit-loop';
import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';
import { itemAddress } from '../../src/ui/item-art';
import type { Composed, Item } from '../../src/ui/compose';
import type { Rect } from '../../src/ui/window-rule';
import { COMMITTED, floorOf, lay } from '../../src/ui/kit-register';
import { wholeBox } from '../../src/ui/whole-px';
import { handLimit } from './helpers';

// Same external stage, art and browser boundaries as tablet-key-seats-12363.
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

const offers = ['knight_lance', 'blight_curse', 'relic_trolls_heart'];
const box = (r: Rect) => [r.x, r.y, r.width, r.height];
const right = (r: Rect) => r.x + r.width;
const end = (r: Rect) => r.y + r.height;
const covers = (r: Rect, x: number, y: number) => x >= r.x && x < right(r) && y >= r.y && y < end(r);
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;
const lit = (x: Item) => x.alpha > 0 && (x.kind !== 'text' || (x.color.alpha > 0 && x.sizePx > 0));
type Part = Exclude<Item, { kind: 'text' }>;
const parts = (pattern: RegExp) => page().items.flatMap(i =>
  i.kind !== 'text' && i.piece && lit(i) && pattern.test(i.piece.part) ? [i] : []);

// ScreenPainter.boxDrawn snaps sliced rims and the wide XP plate only.
// The round kit pictures use contain; the tiled card floor uses the
// unsnapped item. These are projected surfaces, not a pixel readback.
function surface(i: Part): Rect {
  const first = lay(COMMITTED, i.piece, i.rect);
  const rounded = first.kind === 'slices' ? lay(COMMITTED, i.piece, wholeBox(i.rect)) : null;
  const shape = rounded?.kind === 'slices' ? rounded : first;
  if (shape.kind !== 'whole' && shape.kind !== 'slices') throw new Error('Missing kit ' + i.piece?.part);
  const k = shape.kind === 'slices' ? shape.scale : 1;
  return { x: shape.x, y: shape.y, width: shape.width * k, height: shape.height * k };
}

function faces() {
  return parts(/^card\.frame\.(default|gold)$/).map(i => {
    const floor = floorOf(COMMITTED, i.piece, i.rect);
    if (!floor) throw new Error('No card floor');
    return { i, rim: surface(i), floor: floor.rect };
  });
}

function bank() {
  const { items } = page();
  const buttons = parts(/^button\.round\.(gold|iron|lit)$/);
  const marks = parts(/^badge\.count(\.wide)?$/);
  const digits = marks.map(mark => {
    const found = items.flatMap(i => i.kind === 'text' && lit(i) && clean(i.text)
      && items.indexOf(i) > items.indexOf(mark) && inside(i.rect, mark.rect) ? [i] : []);
    if (found.length !== 1) throw new Error('Missing or duplicate tool count');
    return found[0];
  });
  return [...buttons, ...marks, ...digits].map(i => ({
    i, rect: i.kind === 'text' ? i.rect : surface(i),
    name: i.kind === 'text' ? clean(i.text) : i.piece!.part,
    alpha: i.alpha * (i.kind === 'text' ? i.color.alpha : 1),
  }));
}

type Point = [number, number];
let destroy: (() => void) | undefined;
afterEach(() => {
  destroy?.();
  destroy = undefined;
  sink.shown = sink.rendered = null;
  vi.unstubAllGlobals();
});

it('keeps the moving sideways rejects clear of the fading count plates and buttons on a Lance tap', async () => {
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 852, innerHeight: 393, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: 852, height: 393, style: {}, clientWidth: 852,
    clientHeight: 393, isConnected: true, hidden: false, checkVisibility: () => true,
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
    next(time += 16.667);
    if (sink.renders === count || !sink.rendered || c.halted()) throw new Error('No live submission');
  };
  let pointer = 1;
  function send(type: 'pointerdown' | 'pointermove' | 'pointerup' | 'pointercancel', [clientX, clientY]: Point) {
    const down = type === 'pointerdown', move = type === 'pointermove';
    if (down) pointer++;
    const event = Object.assign(new Event(type, { cancelable: type !== 'pointercancel' }), {
      clientX, clientY, pointerId: pointer, pointerType: 'touch', isPrimary: true,
      button: down || type === 'pointerup' ? 0 : -1, buttons: down || move ? 1 : 0,
    });
    Object.defineProperty(event, 'timeStamp', { value: time + (down || move ? 1 : 11) });
    (down ? canvas : win).dispatchEvent(event);
    if (c.halted()) throw new Error('Halted on ' + type);
  }
  function centre(id: string): Point {
    const targets = page().controls.filter(t => t.id === id && !t.unseen && t.enabled);
    if (targets.length !== 1) throw new Error('No unique enabled ' + id);
    const b = targets[0]!.hit;
    return [b.x + b.width / 2, b.y + b.height / 2];
  }
  await game.draw();
  for (let i = 0; i < 3; i++) frame();
  expect([c.layout().family, c.window().touch, c.window().deviceScale, c.store.textSizePct()])
    .toEqual(['sideways_phone', true, 1, 100]);
  const ride = centre('menu.title.ride');
  send('pointerdown', ride);
  frame();
  send('pointerup', ride);

  for (let i = 0; i < handLimit(); i++) {
    if (c.asking() || game.world().entering) await game.draw();
    frame();
    if (c.ui().handMoment?.name === 'rest' && page().controls.some(t => t.id === 'card:0' && !t.unseen && t.enabled)) break;
  }
  const state = c.state()!, hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('Missing first deal');
  expect([state.meta.start.level, hand.handNo, hand.op, hand.level, hand.cards.map(k => k.item),
    hand.cards.every(k => k.isNew && k.rank === 1), c.ui().lesson?.device, c.options().reduceMotion,
    c.ui().handMoment?.name, state.run.gateTick >= hand.inputFrom])
    .toEqual(['LA1.1', 1, 1, 2, offers, true, 'touch', false, 'rest', true]);
  const point = centre('card:0');
  const safe = c.layout().safe, home = faces().map(f => ({ ...f.i.rect }));
  const pictures = offers.map(id => {
    const items = page().items.filter(i => i.kind !== 'text' && lit(i) && i.art?.address === itemAddress(id));
    expect(items).toHaveLength(1);
    return { ...items[0].rect };
  });
  const tools = bank().map(t => ({ name: t.name, rect: box(t.rect), alpha: t.alpha }));
  expect(home).toHaveLength(3);
  expect(home.every((r, j) => r.y === home[0].y && (!j || r.x > right(home[j - 1])))).toBe(true);
  expect(tools).toHaveLength(12);
  expect(tools.slice(0, 8).map(t => t.name)).toEqual(['button.round.gold', 'button.round.gold',
    'button.round.gold', 'button.round.iron', 'badge.count', 'badge.count', 'badge.count', 'badge.count.wide']);
  const steps = ticksOf(settingNumber('level_up_choice_s')), fall = ticksOf(settingNumber('level_up_choice_fall_s'));
  const faults: Record<string, number[]> = {}, contacts: unknown[] = [];
  const drops: number[][] = [[], [], []];
  const clear = (i: Item, r: Rect) => inside(r, safe) && (!i.clip || inside(r, i.clip))
    && !i.fade && !i.ends && !i.turn;
  function inspect(n: number) {
    const cards = faces(), row = bank(), t = Math.max(n, 0) / fall;
    const check = (key: string, ok: boolean) => { if (!ok) (faults[key] ??= []).push(n); };
    expect(cards, 'live frames at ' + n).toHaveLength(n < fall ? 3 : 1);
    expect(row, 'live tools at ' + n).toHaveLength(n < fall ? tools.length : 0);
    if (n >= fall) return;
    for (const [j, tool] of row.entries()) {
      const rest = tools[j];
      check('tool ' + j + ' fixed, whole and fading', tool.name === rest.name && clear(tool.i, tool.rect)
        && box(tool.rect).every((v, k) => near(v, rest.rect[k])) && near(tool.alpha, rest.alpha * (1 - t)));
    }
    for (const [j, card] of cards.entries()) {
      const { i, rim, floor } = card, id = offers[j], origin = home[j];
      const art = page().items.flatMap(p => p.kind !== 'text' && lit(p) && p.art?.address === itemAddress(id)
        && inside(p.rect, i.rect) ? [p] : []);
      // The selected card and flight cue can both carry Lance at step 8.
      check(id + ' visible', (j ? art.length === 1 : art.length >= 1) && clear(i, rim) && clear(i, floor));
      if (j) {
        const dy = i.rect.y - origin.y;
        const image = art[0], start = pictures[j];
        check(id + ' art falls with frame', !!image && clear(image, image.rect) && near(image.alpha, i.alpha)
          && near(image.rect.x, start.x) && near(image.rect.y, start.y + dy));
        check(id + ' lane and fade', near(i.rect.x, origin.x) && near(i.rect.width, origin.width)
          && near(i.rect.height, origin.height) && near(i.alpha, 1 - t ** 3));
        if (n >= 0) drops[j].push(dy);
      }
      for (const [k, tool] of row.entries()) {
        // Clipping a card or badge to hide a collision is a separate fault.
        // No contact is inferred from invisible or clipped-off paint.
        const b = tool.rect;
        if (!clear(i, rim) || !clear(tool.i, b) || !lit(i) || !lit(tool.i)) continue;
        const left = Math.max(rim.x, b.x), stop = Math.min(right(rim), right(b));
        if (stop <= left) continue;
        const gap = b.y - end(rim);
        const tag = id + ' vs ' + k + ' ' + tool.name;
        check(tag + ' 2pt clearance', gap >= 2 - 1e-6);
        if (gap >= 0 || end(b) <= rim.y) continue;
        // A round corner can share a bounding box without touching ink.
        // A count centre inside the floor is a stronger witness than a rim.
        const cx = b.x + b.width / 2, cy = b.y + b.height / 2;
        const central = covers(floor, cx, cy);
        // The wide plate has a straight middle and two round ends.
        // Test the inner band of a round surface, not just its corners.
        const radius = Math.min(b.width, b.height) / 2;
        const dx = Math.max(floor.x - (right(b) - radius), b.x + radius - right(floor), 0);
        const dy = Math.max(floor.y - cy, cy - end(floor), 0);
        const onFloor = tool.i.kind !== 'text' && dx * dx + dy * dy < radius * radius;
        const over = page().items.indexOf(tool.i) > page().items.indexOf(i);
        contacts.push({ n, id, tool: tool.name, over, gap, central, onFloor,
          cardBottom: end(rim), floorBottom: end(floor), b, cardAlpha: i.alpha, toolAlpha: tool.alpha });
        check(tag + ' projected bounds overlap', false);
        if (onFloor) check(tag + ' round surface on floor', false);
        if (central) check(tag + ' centre inside floor', false);
      }
    }
  }

  inspect(-1);
  send('pointerdown', point);
  for (let i = 0; i < 3; i++) {
    frame();
    expect(c.ui().handMoment?.name).toBe('rest');
    inspect(-1);
  }
  const gate = state.run.gateTick, tick = state.clock.tick, start = c.replay()!.inputs.length;
  const taken = state.stats.cards;
  send('pointerup', point);
  for (let n = 0; n < steps; n++) {
    frame();
    expect(c.ui().handMoment).toMatchObject({ name: 'choice', by: 'pick', chosen: 0, step: n, steps });
    expect([state.run.gateTick, state.clock.tick, state.stats.cards, c.replay()!.inputs.length])
      .toEqual([gate, tick, taken, start]);
    inspect(n);
  }
  // Fit the amplitude from the last lit step. A fixed y-clamp would
  // plateau early; an invisible subpixel drift is not a fall either.
  for (const dy of drops.slice(1)) {
    expect(dy).toHaveLength(fall);
    const last = dy[fall - 1];
    expect(last).toBeGreaterThanOrEqual(1);
    expect(dy.every((d, n) => (!n || d > dy[n - 1]) && near(d, last * (n / (fall - 1)) ** 3))).toBe(true);
  }
  frame();
  expect([c.screen().id, state.run.overlay, state.stats.cards, state.build.weapons.map(w => w.item),
    c.replay()!.inputs.slice(start)]).toEqual(['hud', null, taken + 1, ['greatsword', 'knight_lance'],
    [{ type: 'pick', position: 0, tick: gate }]]);
  expect({ faults, contacts }).toEqual({ faults: {}, contacts: [] });
});
