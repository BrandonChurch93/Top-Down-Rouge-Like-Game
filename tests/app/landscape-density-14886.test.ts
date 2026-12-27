// 037, 038, 056, 057. A real touch uses CSS coordinates. The submitted
// card, pinned rack and first combat art are measured in backing pixels.
import styles from '../../src/data/ui/styles.json';
import { referenceInsets } from '../../src/ui/window-rule';
import '../ui/fit/limit-loop';
import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { itemAddress } from '../../src/ui/item-art';
import { parsePaint, type Composed } from '../../src/ui/compose';
import type { Rect } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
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
const ink = (key: string) => page().items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
  && i.sizePx > 0 && clean(i.text) === clean(words(key)) ? [i] : []);
const pieces = (part: string) => page().items.flatMap(i =>
  i.kind !== 'text' && i.alpha > 0 && i.piece?.part === part ? [i] : []);

const lance = 'knight_lance';
const mid = (b: Rect): Point => [b.x + b.width / 2, b.y + b.height / 2];
function art(item: string) {
  return page().items.flatMap(i => i.kind !== 'text' && i.art?.address === itemAddress(item) && i.alpha > 0
    ? [{ box: { ...i.rect }, alpha: i.alpha, dark: i.art.darken, clear: !i.clip || inside(i.rect, i.clip) }] : []);
}

const offers = [lance, 'blight_curse', 'relic_trolls_heart'];
const gold = parsePaint(styles.focus_ring.gold)!;
const rings = () => page().items.flatMap(i => i.kind !== 'text' && !i.piece && i.stroke?.color === gold.color
  && i.strokeW > 0 && i.alpha * i.stroke.alpha > 0 ? [{ ...i.rect }] : []);
const rack = () => pieces('slot.hud').map(i => ({ ...i.rect }));

// A badge can sit above the rim. Associate by paint group and main item,
// not intersection, number of controls, or the extra copy flying on top.
function faces() {
  const marks = new Set(ink('run.card.badge_new'));
  const groups: { owner: string | null; frame: Rect; count: number }[] = [];
  for (const i of page().items) {
    if (i.alpha <= 0) continue;
    const group = groups.at(-1);
    if (i.kind === 'text') {
      if (group && marks.has(i)) group.count++;
    } else if (i.piece?.part === 'card.frame.gold' || i.piece?.part === 'card.frame.default') {
      groups.push({ owner: null, frame: { ...i.rect }, count: 0 });
    } else if (group && !group.owner && i.art) {
      const address = i.art.address;
      group.owner = offers.find(id => itemAddress(id) === address) ?? null;
    }
  }
  return { groups, total: marks.size };
}

type Point = [number, number];
let destroy: (() => void) | undefined;
afterEach(() => {
  destroy?.();
  destroy = undefined;
  sink.shown = sink.rendered = null;
  vi.unstubAllGlobals();
});

it.each([
  { route: 'flight', calm: false, inset: false },
  { route: 'stationary ring', calm: true, inset: false },
  { route: 'reference inset keeps its own presenter', calm: false, inset: true },
])('earned sideways touch at three pixels per point: $route', async ({ route, calm, inset }) => {
  const dpr = 3;
  const sides = inset ? referenceInsets('sideways_phone') : { left: 0, right: 0, top: 0, bottom: 0 };
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 852, innerHeight: 393, devicePixelRatio: dpr,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: 852 * dpr, height: 393 * dpr, style: {}, clientWidth: 852,
    clientHeight: 393, isConnected: true, hidden: false, checkVisibility: () => true,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: win.innerWidth, height: win.innerHeight }) });
  let next!: FrameRequestCallback, time = 0;
  vi.stubGlobal('window', win);
  vi.stubGlobal('document', doc);
  vi.stubGlobal('getComputedStyle', () => ({
    paddingLeft: String(sides.left), paddingRight: String(sides.right),
    paddingTop: String(sides.top), paddingBottom: String(sides.bottom),
  }));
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
    return [(b.x + b.width / 2) / dpr, (b.y + b.height / 2) / dpr];
  }
  if (calm) {
    c.setReduceMotion('on');
    await saves.retry();
  }
  await game.draw();
  for (let i = 0; i < 3; i++) frame();
  expect([c.layout().family, c.window().touch, c.window().deviceScale, c.store.textSizePct()])
    .toEqual(['sideways_phone', true, dpr, 100]);
  const ride = centre('menu.title.ride');
  send('pointerdown', ride);
  frame();
  send('pointerup', ride);

  let homes: Rect[] = [];
  for (let i = 0; i < handLimit(); i++) {
    if (c.asking() || game.world().entering) await game.draw();
    frame();
    if (c.screen().id === 'hud') homes = rack();
    if (c.ui().handMoment?.name === 'rest' && page().controls.some(t => t.id === 'card:0' && t.enabled && !t.unseen)) break;
  }
  const state = c.state()!, hand = state.run.overlay, lay = c.layout();
  if (hand?.kind !== 'hand') throw new Error('No earned hand');
  expect([state.meta.start.firstRun, hand.handNo, hand.op, hand.level, hand.cards.map(k => k.item),
    c.ui().lesson?.device, c.options().reduceMotion, c.ui().handMoment?.name, state.run.gateTick >= hand.inputFrom])
    .toEqual([true, 1, 1, 2, offers, 'touch', calm, 'rest', true]);
  expect(c.window().insets).toEqual(sides);
  expect([lay.widthPx, lay.heightPx, lay.scale, lay.pxPerUnit]).toEqual([2556, 1179, 1, dpr]);
  expect([lay.safe.x, lay.block.x]).toEqual([inset ? 177 : 48, 177]);
  expect(homes).toHaveLength(12);
  expect(new Set(homes.map(r => mid(r).join(','))).size).toBe(12);
  expect(homes.map(r => mid(r)[1])).toEqual([...Array(6).fill(219), ...Array(6).fill(315)]);
  const w2 = homes[1];
  expect(mid(w2)).toEqual([inset ? 309 : 180, 219]);
  expect(rack()).toEqual(homes);
  const resting = faces();
  expect(resting.groups.map(g => [g.owner, g.count])).toEqual(offers.map(id => [id, 1]));
  expect(resting.total).toBe(3);
  const lanes = resting.groups.map(g => mid(g.frame)[0]);
  expect(new Set(resting.groups.map(g => g.frame.y)).size).toBe(1);
  expect(lanes[0]).toBeLessThan(lanes[1]);
  expect(lanes[1]).toBeLessThan(lanes[2]);
  expect(lanes[1]).toBe(lay.widthPx / 2);
  const point = centre('card:0'), origin = art(lance);
  expect(origin).toHaveLength(1);
  expect(inside(origin[0].box, resting.groups[0].frame)).toBe(true);
  const first = c.replay()!.inputs.length;
  const actions = () => c.replay()!.inputs.slice(first);
  const carried = () => state.build.weapons.map(w => [w.item, w.rank]);
  const before = hand.cards.slice(), count = state.stats.cards;
  send('pointerdown', point);
  frame();
  expect(c.ui().handMoment?.name).toBe('rest');
  expect(rack()).toEqual(homes);
  const gate = state.run.gateTick, tick = state.clock.tick;
  send('pointerup', point);

  const faults: Record<string, number[]> = {};
  const trace: unknown[] = [], flight: Rect[] = [];
  for (let n = 0; n < 24; n++) {
    frame();
    const m = c.ui().handMoment;
    expect(m).toMatchObject({ name: 'choice', by: 'pick', chosen: 0, step: n, steps: 24 });
    expect(before.every((card, i) => m?.before?.[i] === card)).toBe(true);
    expect(state.run.overlay).toBe(hand);
    expect([actions(), carried(), state.stats.cards, state.run.gateTick, state.clock.tick])
      .toEqual([[], [['greatsword', 1]], count, gate, tick]);
    const slots = rack(), { groups, total } = faces(), images = art(lance), ring = rings();
    const check = (key: string, ok: boolean) => { if (!ok) (faults[key] ??= []).push(n); };
    trace.push({ n, total, w2: slots[1], ring, images });
    if (inset) {
      // Reference glass has a distinct fitted rest. It must not inherit
      // the uncropped departure just because the density matches.
      if (n === 0) expect(slots).not.toEqual(homes);
      continue;
    }
    const visible = n < 9 ? 3 : calm ? 0 : 1;
    check('rack', JSON.stringify(slots) === JSON.stringify(homes)
      && pieces('slot.hud').every(i => i.alpha === 1 && inside(i.rect, lay.safe)));
    check('vacant', !pieces('pips').some(i => inside(i.rect, w2) && i.piece?.state === 'diamond filled'));
    check('one New per face', total === visible && groups.length === visible
      && groups.every((g, i) => g.owner === offers[i] && g.count === 1));
    check('submitted lanes', groups.every((g, i) => mid(g.frame)[0] === lanes[i]));
    check('retired', !pieces('plate.lesson').length && !page().controls.some(t => t.enabled && !t.unseen
      && (t.id.startsWith('card:') || t.id.startsWith('run.card.tool_'))));
    const flying = !calm && n >= 8;
    check('W2 ring', calm ? ring.length === 1 && JSON.stringify(ring[0]) === JSON.stringify(w2) : !ring.length);
    check('art count', images.length === Number(visible > 0) + Number(flying));
    if (visible) {
      // During the pulse the parent and child offsets cancel at the art's centre.
      const here = images[0]?.box, from = origin[0].box;
      check('origin', !!here && here.width === from.width && here.height === from.height
        && mid(here)[0] === mid(from)[0] && mid(here)[1] === mid(from)[1]);
    }
    if (flying && images[1]) {
      const cue = images[1];
      check('bright flight', cue.alpha === 1 && cue.dark === 0 && cue.clear && inside(cue.box, lay.safe));
      flight.push(cue.box);
    }
  }
  frame();
  expect([c.screen().id, state.run.overlay, c.ui().handMoment, actions(), state.stats.cards, carried()])
    .toEqual(['hud', null, null, [{ type: 'pick', position: 0, tick: gate }], count + 1, [['greatsword', 1], [lance, 1]]]);
  expect(rack()).toEqual(homes);
  const seated = art(lance);
  expect(seated).toHaveLength(1);
  expect([inside(seated[0].box, w2), seated[0].clear, seated[0].dark, seated[0].alpha]).toEqual([true, true, 0, 1]);
  console.log('landscape-density', JSON.stringify({ route, point, gate, tick, homes, lanes, trace, seated, faults }));
  expect(faults).toEqual({});
  if (!calm && !inset) {
    expect(flight).toHaveLength(16);
    expect(flight[0]).toEqual(origin[0].box);
    expect(flight[15]).toEqual(seated[0].box);
    expect(new Set(flight.map(r => mid(r).join(','))).size).toBe(16);
  }
});
