// 037:4,6–7,12; 038; 056; 057. A fitted sideways touch release must not
// substitute the old stacked rail. Compare submitted ink, not just the award.
import '../ui/fit/limit-loop';
import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';
import { itemAddress } from '../../src/ui/item-art';
import { DIM_LAYER, type Composed } from '../../src/ui/compose';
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
const readings = ['bar.xp.track', 'bar.health.track', 'plate.level', 'icon.coin', 'icon.boss_skull', 'button.iconbox.pause'];
const box = (r: Rect) => [r.x, r.y, r.width, r.height];
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
function pins() {
  return {
    slots: pieces('slot.hud').map(i => box(i.rect)),
    sword: art('greatsword'),
    strip: readings.map(part => pieces(part).map(i => box(i.rect))),
  };
}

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

it('keeps the earned sideways touch deal and flies Lance to its first HUD seat at 100%', async () => {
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

  let field: ReturnType<typeof pins> | undefined;
  for (let i = 0; i < handLimit(); i++) {
    if (c.asking() || game.world().entering) await game.draw();
    frame();
    if (c.screen().id === 'hud') field = pins();
    if (c.ui().handMoment?.name === 'rest' && page().controls.some(t => t.id === 'card:0' && !t.unseen && t.enabled)) break;
  }
  const state = c.state()!, hand = state.run.overlay;
  if (!field || hand?.kind !== 'hand') throw new Error('Missing field or earned first hand');
  expect([state.meta.start.level, hand.handNo, hand.op, hand.level, hand.cards.map(k => k.item),
    hand.cards.every(k => k.isNew && k.rank === 1), c.ui().lesson?.device, c.options().reduceMotion,
    c.ui().handMoment?.name, state.run.gateTick >= hand.inputFrom])
    .toEqual(['LA1.1', 1, 1, 2, offers, true, 'touch', false, 'rest', true]);
  const homes = field;
  expect(homes.slots).toHaveLength(12);
  expect(new Set(homes.slots.map(b => b.join(','))).size).toBe(12);
  expect(homes.sword).toHaveLength(1);
  expect(homes.strip.map(a => a.length)).toEqual(readings.map(() => 1));
  const before = hand.cards.slice(), start = c.replay()!.inputs.length;
  const actions = () => c.replay()!.inputs.slice(start);
  const clock = () => [state.run.gateTick, state.clock.tick];
  const owned = () => structuredClone({ weapons: state.build.weapons, relics: state.build.relics,
    charges: state.charges, cards: state.stats.cards, banished: state.build.banished, tick: state.clock.tick });
  const prior = owned();
  expect(prior.weapons.map(w => w.item)).toEqual(['greatsword']);
  const resting = faces().groups.map(g => g.frame);
  const point = centre('card:0');
  const origin = art(lance);
  expect(origin).toHaveLength(1);
  const from = origin[0]!.box;
  const faults: Record<string, string[]> = {}, trace: unknown[] = [];
  const check = (reason: string, ok: boolean, when: string) => {
    if (!ok) (faults[reason] ??= []).push(when);
  };
  const middle = (r: Rect) => mid(r).map(n => Math.round(n * 2) / 2);
  check('centred trio', resting.length === 3 && resting.every((r, i) =>
    mid(r)[1] === mid(resting[0])[1] && (!i || r.x > resting[i - 1].x + resting[i - 1].width))
    && mid(resting[1])[0] === win.innerWidth / 2 && inside(from, resting[0]), 'rest');

  const wait = settingNumber('level_up_choice_fly_from_s'), fly = ticksOf(wait);
  const land = ticksOf(wait + settingNumber('level_up_choice_fly_s'));
  const steps = ticksOf(settingNumber('level_up_choice_s')), fall = ticksOf(settingNumber('level_up_choice_fall_s'));
  const path = new Map<number, Rect>();
  expect([fly, fall, land, steps]).toEqual([8, 9, 23, 24]);
  const face = resting[0];
  const readRoom = (key: string) => {
    const matches = ink(key).filter(i => mid(i.rect)[0] >= face.x
      && mid(i.rect)[0] < face.x + face.width && i.rect.y + i.rect.height >= face.y
      && i.rect.y < face.y + face.height);
    expect(matches).toHaveLength(1);
    const i = matches[0];
    return { rect: { ...i.rect }, size: i.sizePx, alpha: i.alpha * i.color.alpha };
  };
  const tags = ['run.card.badge_weapon', 'run.card.badge_new'];
  const rooms = tags.map(readRoom), kind = rooms[0].rect;
  expect(kind.y + kind.height + 2).toBeLessThanOrEqual(from.y);
  // Protect whole submitted rooms and lesson plates, not only visible glyph pixels.
  const clearance: number[] = [];
  function measureFlight(n: number, cue: Rect, light: number) {
    tags.map(readRoom).forEach((current, j) => {
      expect([current.size, current.alpha]).toEqual([rooms[j].size, light]);
      box(current.rect).forEach((v, k) => expect(v).toBeCloseTo(box(rooms[j].rect)[k], 5));
    });
    const text = page().items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0 && i.sizePx > 0
      ? [i.rect] : []);
    const obstacles = [...text, ...pieces('plate.lesson').map(i => i.rect)];
    const gap = Math.min(...obstacles.map(r => Math.max(cue.x - r.x - r.width, r.x - cue.x - cue.width,
      cue.y - r.y - r.height, r.y - cue.y - cue.height)));
    clearance.push(gap);
    check('type and lesson clearance', gap >= 2, 'choice ' + n);
  }
  function observe(when: string, n: number) {
    const { items, controls } = page(), m = c.ui().handMoment!;
    const dim = items.findIndex(i => i.kind === 'rect' && i[DIM_LAYER]), shade = items[dim];
    const { groups, total } = faces(), now = pins(), images = art(lance);
    const count = n < fall ? 3 : 1;
    check('one New per visible face', groups.length === count && total === count
      && groups.every((g, i) => g.owner === offers[i] && g.count === 1), when);
    check('same card lanes', groups.length === count && groups.every((g, i) => !!resting[i]
      && mid(g.frame)[0] === mid(resting[i])[0] && (i || same(middle(g.frame), middle(resting[i])))
      && (n > 0 || same(box(g.frame), box(resting[i])))), when);
    check('gear homes', same(now.slots, homes.slots) && same(now.sword, homes.sword), when);
    check('field dim', dim >= 0 && shade?.kind === 'rect' && shade.fill?.alpha === 1 - m.parts.field, when);
    check('bright gear', pieces('slot.hud').length === 12 && pieces('slot.hud').every(i =>
      items.indexOf(i) > dim && i.alpha === 1 && inside(i.rect, c.layout().safe) && (!i.clip || inside(i.rect, i.clip)))
      && items.some((i, k) => k > dim && i.kind !== 'text' && i.alpha === 1 && i.art?.address === itemAddress('greatsword')), when);
    check('readouts under dim', same(now.strip, homes.strip) && readings.every(part =>
      pieces(part).length === 1 && items.indexOf(pieces(part)[0]) < dim)
      && items.slice(0, dim).some(i => i.kind === 'text' && i.alpha * i.color.alpha > 0 && clean(i.text) === String(state.stats.kills))
      && !controls.some(t => t.role === 'pause' && t.enabled), when);
    check('no early award', state.run.overlay === hand && same(owned(), prior) && actions().length === 0, when);
    check('face art home', !!images[0] && same(box(images[0].box), box(from)), when);
    if (n >= fly) {
      const cue = images[1];
      check('one separate bright Lance', images.length === 2 && !!cue && cue.alpha === 1
        && cue.dark === 0 && cue.clear && inside(cue.box, c.layout().safe), when);
      if (cue) path.set(n, cue.box);
      if (cue) measureFlight(n, cue.box, m.parts.cards[0].light);
    } else check('no premature flight', images.length === 1, when);
    if (n <= 0 || [fly, fall, 20, land - 1, land, steps - 1].includes(n))
      trace.push({ when, render: sink.renders, clock: clock(), groups, total, slot2: now.slots[1],
        strip: now.strip, images, flight: m.parts.flight });
  }

  observe('rest', -1);
  send('pointerdown', point);
  for (let i = 0; i < 3; i++) {
    frame();
    expect(c.ui().handMoment?.name).toBe('rest');
    observe('held ' + i, -1);
  }
  const gate = clock(), held = sink.renders;
  send('pointerup', point);
  expect(sink.renders).toBe(held);
  for (let n = 0; n < steps; n++) {
    frame();
    const m = c.ui().handMoment;
    expect(m).toMatchObject({ name: 'choice', by: 'pick', chosen: 0, step: n, steps });
    expect(m?.before?.length === before.length && before.every((card, i) => m?.before?.[i] === card)).toBe(true);
    expect(clock()).toEqual(gate);
    observe('choice ' + n, n);
  }
  frame();
  const seated = art(lance), slot = pieces('slot.hud')[1];
  expect([c.screen().id, state.run.overlay, c.ui().handMoment, actions(), state.stats.cards, state.charges,
    state.build.banished, state.build.relics, clock()]).toEqual(['hud', null, null,
    [{ type: 'pick', position: 0, tick: gate[0] }], prior.cards + 1, prior.charges, prior.banished, prior.relics,
    [gate[0] + 1, gate[1] + 1]]);
  expect(state.build.weapons.map(w => [w.item, w.rank])).toEqual([['greatsword', 1], [lance, 1]]);
  expect(pins()).toEqual(homes);
  expect(seated).toHaveLength(1);
  const arrival = seated[0], to = arrival.box;
  expect([inside(to, slot.rect), arrival.alpha, arrival.dark, arrival.clear]).toEqual([true, 1, 0, true]);
  expect(pieces('pips').filter(i => inside(i.rect, slot.rect)).map(i => i.piece?.state))
    .toEqual(['diamond filled', ...Array(4).fill('diamond empty')]);

  // Compare against the observed native ART, not the larger vacancy.
  expect([...path.keys()]).toEqual(Array.from({ length: land - fly + 1 }, (_, j) => fly + j));
  expect(path.get(fly)).toEqual(from);
  expect(path.get(land)).toEqual(to);
  let exited = false, turned = false, above = false, longest = 0;
  for (let n = fly; n <= land; n++) {
    const b = path.get(n)!, t = (n - fly) / (land - fly), share = t * t * (3 - 2 * t);
    const ordinary = from.width + (to.width - from.width) * share;
    const guard = (why: string, ok: boolean) => check(why, ok, 'choice ' + n);
    guard('square', b.width === b.height && b.width > 0);
    guard('native size curve', Math.abs(b.width - ordinary) < 1e-5
      && Math.abs(b.height - (from.height + (to.height - from.height) * share)) < 1e-5);
    if (n > fly) {
      const last = path.get(n - 1)!;
      const distance = Math.hypot(b.x - last.x + (b.width - last.width) / 2, b.y - last.y + (b.height - last.height) / 2);
      longest = Math.max(longest, distance);
      guard('continuous travel', distance > 0 && distance <= from.width / 2 && b.width <= last.width);
    }
    const right = b.x + b.width, bottom = b.y + b.height;
    const left = right <= kind.x - 2;
    if (!left && b.x < kind.x + kind.width + 2) {
      guard('below kind', !turned && b.y >= kind.y + kind.height + 2);
      if (b.x < from.x && right > kind.x) exited = true;
    }
    if (left && b.y < kind.y + kind.height && bottom > kind.y) {
      guard('turn after exit', exited && !above);
      turned = true;
    }
    if (bottom <= kind.y - 2) {
      guard('rise outside type', turned && left);
      above = true;
    }
    if (turned) guard('stay left', left);
  }
  expect([exited, turned, above, clearance.length]).toEqual([true, true, true, land - fly + 1]);
  console.log('clearance', JSON.stringify({ kind, clearance, longest }));
  console.log('landscape', JSON.stringify({ ride, point, homes, gate, from, fly, land, steps, trace,
    path: [...path], hud: clock(), to, actions: actions(), faults }));
  expect(faults).toEqual({});
});
