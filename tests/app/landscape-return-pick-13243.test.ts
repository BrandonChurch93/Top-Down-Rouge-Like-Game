// 037, 056, 057: the second sideways offer owns its departure, not the sample rail.
import '../ui/fit/limit-loop';
import { nameOf, words } from '../../src/ui/words';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';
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


const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const art = (id: string) => page().items.flatMap(i =>
  i.kind !== 'text' && i.alpha > 0 && i.art?.address === itemAddress(id)
    ? [{ rect: { ...i.rect }, alpha: i.alpha, dark: i.art.darken, clear: !i.clip || inside(i.rect, i.clip) }] : []);
const frames = () => page().items.flatMap(i => i.kind !== 'text' && i.alpha > 0 &&
  /^card\.frame\.(default|gold)$/.test(i.piece?.part ?? '') ? [{ ...i.rect }] : []);
const bright = (a: ReturnType<typeof art>[number]) => a.alpha === 1 && a.clear && a.dark === 0;

const ink = (value: string) => page().items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
  && i.sizePx > 0 && clean((i.told ?? [i.text]).join(' ')) === clean(value) ? [i] : []);
const centre = (r: Rect) => r.x + r.width / 2;
const close = (a: number, b: number) => Math.abs(a - b) < 1e-5;
const heading = () => {
  const title = ink(words('run.card.title'));
  const plates = page().items.flatMap(i => i.kind === 'rect' && i.alpha > 0 && !i.piece
    && i.fill && i.fill.alpha > 0 && i.radius && i.rect.y < 60 && close(centre(i.rect), 426)
    ? [[...box(i.rect), i.alpha * i.fill.alpha]] : []);
  const pills = pieces('pill.dark').filter(i => close(centre(i.rect), 426) && i.rect.y < 90);
  return [title.map(i => [...box(i.rect), i.alpha * i.color.alpha]), plates, pills.map(i => [...box(i.rect), i.alpha])];
};

it('carries the second earned sideways Censer from the submitted row to its combat slot', async () => {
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
    const hit = page().controls.find(t => t.id === id && t.enabled && !t.unseen)?.hit;
    if (!hit) throw new Error('No submitted target: ' + id);
    return [Math.round(centre(hit)), Math.round(hit.y + hit.height / 2)];
  }
  const tap = (id: string) => {
    const p = point(id);
    send('pointerdown', p);
    send('pointerup', p);
  };
  await game.draw();
  frame();
  tap('menu.title.ride');
  // No steering, held pointer, reroll, direct actions or injected XP. The
  // first hand is transport only: its departure cannot fail this test.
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
  const first = await earn(1);
  expect(first.cards[0]?.item).toBe('knight_lance');
  for (let i = 0; i < handLimit() && (c.ui().handMoment?.name !== 'rest'
    || c.state()!.run.gateTick < first.inputFrom); i++) frame();
  expect(c.ui().handMoment?.name).toBe('rest');
  const wait = ticksOf(settingNumber('level_up_choice_lift_from_s'));
  for (let i = 0; i < wait; i++) frame();
  tap('card:0');

  const hand = await earn(2), state = c.state()!;
  const ids = hand.cards.map(k => k.item!);
  const weapons = () => state.build.weapons.map(w => [w.item, w.rank]);
  const picks = () => c.replay()!.inputs.filter(i => i.type === 'pick');
  expect(ids).toEqual(['censer', 'iron_bulwark', 'longbow']);
  expect(hand.cards.every(k => k.isNew && !k.held && k.rank === 1)).toBe(true);
  expect(weapons()).toEqual([['greatsword', 1], ['knight_lance', 1]]);
  expect(picks().map(p => p.position)).toEqual([0]);
  expect([c.window().touch, c.window().deviceScale, c.layout().family, c.store.textSizePct(),
    c.ui().lesson?.device, hand.op, state.xp.handQueue.length, c.options().reduceMotion, hand.level,
    state.xp.handsShown]).toEqual([true, 1, 'sideways_phone', 100, 'touch', 1, 0, false, 3, 2]);
  expect(Object.values(c.window().insets).every(v => v === 0)).toBe(true);
  const entry = [state.run.gateTick, state.clock.tick], rise: number[] = [];
  const faults: Record<string, number[]> = {}, trace: unknown[] = [];
  function check(key: string, n: number, ok: boolean) {
    if (!ok) (faults[key] ??= []).push(n);
  }
  function labels(n: number, count: number) {
    const { items } = page();
    const faces = frames(), fresh = ink(words('run.card.badge_new'));
    check('faces', n, faces.length === count);
    check('New total', n, fresh.length === count);
    const counts = faces.map((face, j) => {
      const own = fresh.filter(t => centre(t.rect) >= face.x && centre(t.rect) < face.x + face.width
        && t.rect.y + t.rect.height >= face.y && t.rect.y < face.y + face.height);
      const tag = pieces('pill.dark.plain').filter(i => i.rect.y < face.y && i.rect.y + i.rect.height > face.y
        && own.some(t => !t.clip && inside(t.rect, i.rect)));
      check('one rim New ' + j, n, own.length === 1 && tag.length === 1);
      if (ids[j]) {
        check('name ' + j, n, ink(nameOf(ids[j])).filter(t => inside(t.rect, face)).length === 1);
        check('kind ' + j, n, ink(words('run.card.badge_' + hand.cards[j].kind))
          .filter(t => inside(t.rect, face)).length === 1);
      }
      return own.length;
    });
    const mutation = ink(words('run.card.badge_mutation'));
    check('Longbow mutation', n, mutation.length === Number(count === 3)
      && mutation.every(t => !!faces[2] && centre(t.rect) >= faces[2].x && centre(t.rect) < faces[2].x + faces[2].width));
    return { total: fresh.length, counts, mutation: mutation.length, drawn: items.length };
  }

  const duration = ticksOf(settingNumber('level_up_input_opens_s'));
  expect(duration).toBe(48);
  for (let i = 0; i < duration; i++) {
    expect(c.ui().handMoment).toMatchObject({ name: 'entrance', step: i, steps: duration });
    const fresh = ink(words('run.card.badge_new')).length;
    rise.push(fresh);
    check('entrance New', i, fresh === frames().length);
    frame();
  }
  expect(c.ui().handMoment?.name).toBe('rest');
  expect(state.run.gateTick).toBeGreaterThanOrEqual(hand.inputFrom);
  expect(wait).toBe(12);
  for (let i = 0; i < wait; i++) {
    frame();
    expect(c.ui().handMoment?.name).toBe('rest');
  }
  expect([c.ui().handOpen, c.ui().handChain]).toEqual([null, { from: 1, to: 1 }]);
  const ready = rack(), field = strip(), row = frames(), head = heading();
  const worn = () => state.build.weapons.map(w => art(w.item));
  const kept = worn(), prior = ids.map(id => art(id));
  const tips = () => [pieces('plate.lesson').length, ink(words(FIRST_CARD)).length, ink(words(CARD_TOOLS)).length];
  const kills = String(state.stats.kills);
  console.log(JSON.stringify({ entry, rise, ids, ready, row, head, field, kept, prior, tips: tips(), kills }));
  expect(tips()).toEqual([1, 0, 1]);
  expect(row).toHaveLength(3);
  expect(row.every((b, j) => b.y === row[0].y && b.height === row[0].height
    && (!j || b.x > row[j - 1].x + row[j - 1].width))).toBe(true);
  expect(close(centre(row[1]), 426) && close(row[0].x + row[2].x + row[2].width, 852)).toBe(true);
  expect(ready).toHaveLength(12);
  expect(ready.every(([x, y], j) => x === ready[j % 6][0] && y === ready[j < 6 ? 0 : 6][1]
    && (j % 6 === 0 || x > ready[j - 1][0])) && ready[6][1] > ready[0][1]).toBe(true);
  expect(field.every(a => a.length === 1)).toBe(true);
  expect(kept.every(a => a.length === 1 && bright(a[0]))).toBe(true);
  expect(prior.every((a, j) => a.length === 1 && inside(a[0].rect, row[j]))).toBe(true);
  check('heading at rest', -2, head.every(group => group.length === 1));
  trace.push(labels(-2, 3));
  expect(page().controls.find(t => t.id === 'card:0' && t.enabled && !t.unseen)?.name).toBe('card censer');
  const p = point('card:0'), start = prior[0][0].rect;
  const changes = () => [state.build.weapons, state.build.relics, state.charges, state.stats.cards, c.replay()!.inputs];
  const before = structuredClone(changes()), actions = c.replay()!.inputs.length;
  send('pointerdown', p);
  frame();
  expect(c.ui().handMoment?.name).toBe('rest');
  expect(changes()).toEqual(before);
  trace.push(labels(-1, 3));
  const gate = state.run.gateTick, tick = state.clock.tick, taken = state.stats.cards;
  const steps = ticksOf(settingNumber('level_up_choice_s')), fall = ticksOf(settingNumber('level_up_choice_fall_s'));
  const fly = ticksOf(settingNumber('level_up_choice_fly_from_s'));
  expect([steps, fly]).toEqual([24, 8]);
  const path = new Map<number, Rect>();
  const land = ticksOf(settingNumber('level_up_choice_fly_from_s') + settingNumber('level_up_choice_fly_s'));
  expect([fly, fall, land, steps]).toEqual([8, 9, 23, 24]);
  const face = row[0];
  const readRoom = (key: string) => {
    const matches = ink(key).filter(i => centre(i.rect) >= face.x
      && centre(i.rect) < face.x + face.width && i.rect.y + i.rect.height >= face.y
      && i.rect.y < face.y + face.height);
    expect(matches).toHaveLength(1);
    const i = matches[0];
    return { rect: { ...i.rect }, size: i.sizePx, alpha: i.alpha * i.color.alpha };
  };
  const tags = [words('run.card.badge_weapon'), nameOf(ids[0]), words('run.card.badge_new')];
  const rooms = tags.map(readRoom), kind = rooms[0].rect;
  const name = rooms[1].rect;
  expect(name.y - (kind.y + kind.height)).toBe(52);
  expect(kind.x + kind.width + 2).toBeLessThanOrEqual(start.x);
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
    check('type and lesson clearance', n, gap >= 2);
  }
  send('pointerup', p);
  for (let n = 0; n < steps; n++) {
    frame();
    const m = c.ui().handMoment!;
    expect(m).toMatchObject({ name: 'choice', step: n, steps, chosen: 0, by: 'pick' });
    expect([state.run.gateTick, state.clock.tick, changes()]).toEqual([gate, tick, before]);
    const { items, controls } = page();
    const dim = items.findIndex(i => i.kind === 'rect' && i[DIM_LAYER]);
    const shade = items[dim];
    const under = items.slice(0, dim).flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0 ? [clean(i.text)] : []);
    check('dim', n, dim >= 0 && shade?.kind === 'rect' && shade.fill?.alpha === 1 - m.parts.field);
    check('kills', n, under.includes(kills));
    check('field', n, same(field, strip()) && readings.every(k => items.indexOf(pieces(k)[0]) < dim));
    check('pause', n, !controls.some(t => t.role === 'pause' && t.enabled));
    check('rack', n, same(ready, rack()) && same(worn(), kept) && pieces('slot.hud').every(i =>
      i.alpha === 1 && items.indexOf(i) > dim && (!i.clip || inside(i.rect, i.clip))));
    check('retire tips', n, same(tips(), [0, 0, 0]));
    const current = heading(), light = Math.max(0, 1 - n / wait);
    current.forEach((group, j) => {
      const base = head[j][0], a = group[0];
      check(['heading', 'plate', 'pill'][j], n, !light ? !group.length : group.length === 1 && !!base
        && base.slice(0, 4).every((v, k) => close(v, a[k])) && close(a[4], base[4] * light));
    });
    const faces = frames(), images = art(ids[0]), active = faces[0];
    const text = labels(n, n < fall ? 3 : 1);
    check('chosen column', n, !!active && close(centre(active), centre(row[0]))
      && close(active.y + active.height / 2, row[0].y + row[0].height / 2)
      && (m.parts.cards[0].pulse ? active.width > row[0].width : same(box(active), box(row[0]))));
    check('stationary art', n, !!images[0] && box(start).every((v, j) => close(v, box(images[0].rect)[j]))
      && close(images[0].alpha, m.parts.cards[0].light));
    for (let j = 1; j < row.length; j++) {
      const b = faces[j], a = art(ids[j]), old = prior[j][0];
      check('fall ' + j, n, n >= fall ? !b && !a.length : !!b && b.x === row[j].x && b.width === row[j].width
        && a.length === 1 && a[0].rect.x === old.rect.x && (!n ? same(box(b), box(row[j]))
          : b.y > row[j].y && a[0].rect.y > old.rect.y && a[0].alpha < old.alpha));
    }
    check('cue count', n, images.length === (n >= fly ? 2 : 1));
    if (n >= fly && images.length === 2) {
      const cue = images[1];
      check('bright cue', n, bright(cue) && inside(cue.rect, c.layout().safe));
      path.set(n, cue.rect);
      measureFlight(n, cue.rect, m.parts.cards[0].light);
    }
    if ([0, 1, 8, 11, 12, 20, 22, 23].includes(n)) trace.push({ n, faces, text, current, images,
      ...(n === 1 || n === 23 ? { slots: rack(), under, field: strip() } : {}) });
  }
  frame();
  const seated = art(ids[0]), slot = pieces('slot.hud')[2].rect;
  expect([c.screen().id, state.run.overlay, state.clock.tick, state.stats.cards, c.replay()!.inputs.slice(actions),
    weapons(), state.build.relics]).toEqual(['hud', null, tick + 1, taken + 1, [{ type: 'pick', position: 0, tick: gate }],
    [['greatsword', 1], ['knight_lance', 1], ['censer', 1]], []]);
  expect(seated).toHaveLength(1);
  const to = seated[0].rect;
  expect(bright(seated[0]) && inside(to, slot) && to.width < slot.width).toBe(true);
  expect(pieces('pips').filter(i => inside(i.rect, slot) && i.piece?.state === 'diamond filled')).toHaveLength(1);
  check('combat rack', steps, same(rack(), ready));
  // Independent endpoint: the first combat submission, not a sample slot
  // or a coordinate from the implementation that chooses the flight.
  expect([...path.keys()]).toEqual(Array.from({ length: land - fly + 1 }, (_, j) => fly + j));
  expect(path.get(fly)).toEqual(start);
  expect(path.get(land)).toEqual(to);
  let exited = false, turned = false, above = false, longest = 0;
  for (let n = fly; n <= land; n++) {
    const b = path.get(n)!, t = (n - fly) / (land - fly), share = t * t * (3 - 2 * t);
    const ordinary = start.width + (to.width - start.width) * share;
    const guard = (why: string, ok: boolean) => check(why, n, ok);
    guard('square', b.width === b.height && b.width > 0);
    guard('bounded shrink', b.width >= to.width && b.width <= ordinary && b.width >= ordinary - 9);
    if (n > fly) {
      const last = path.get(n - 1)!;
      const distance = Math.hypot(b.x - last.x + (b.width - last.width) / 2, b.y - last.y + (b.height - last.height) / 2);
      longest = Math.max(longest, distance);
      guard('continuous travel', distance > 0 && distance <= start.width / 2 && b.width <= last.width);
    }
    const right = b.x + b.width, bottom = b.y + b.height;
    const left = right <= kind.x - 2;
    if (!left && b.x < kind.x + kind.width + 2) {
      guard('inside sleeve', !turned && b.y >= kind.y + kind.height + 2 && bottom <= name.y - 2 && b.width <= 48);
      if (centre(b) >= kind.x && centre(b) <= kind.x + kind.width) exited = true;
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
  console.log('clearance', JSON.stringify({ kind, name, clearance, longest }));
  check('landing', steps - 1, !!path.get(steps - 1) && same(box(path.get(steps - 1)!), box(to)));
  console.log(JSON.stringify({ gate, tick, p, fall, trace, path: [...path], slot, to, picks: picks(), weapons: weapons(), faults }));
  expect(faults).toEqual({});
});
