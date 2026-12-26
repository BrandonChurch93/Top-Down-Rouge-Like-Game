// 037, 038 and 057. A correct grant and an exact landing do not guarantee
// that the moving picture spared the outgoing card's still readable type.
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
type Point = [number, number];
let destroy: (() => void) | undefined;
afterEach(() => {
  destroy?.();
  destroy = undefined;
  sink.shown = sink.rendered = null;
  vi.unstubAllGlobals();
});

const frames = () => page().items.flatMap(i => i.kind !== 'text' && i.alpha > 0 &&
  /^card\.frame\.(default|gold)$/.test(i.piece?.part ?? '') ? [{ ...i.rect }] : []);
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

function overlap(a: Rect, b: Rect) {
  const x = Math.max(a.x, b.x), y = Math.max(a.y, b.y);
  const width = Math.min(a.x + a.width, b.x + b.width) - x;
  const height = Math.min(a.y + a.height, b.y + b.height) - y;
  return width > 0 && height > 0 ? { x, y, width, height } : null;
}

function images(id: string) {
  return page().items.flatMap((i, z) => i.kind === 'rect' && i.art?.address === itemAddress(id) && i.alpha > 0
    ? [{ z, rect: { ...i.rect }, alpha: i.alpha, dark: i.art.darken, fit: i.art.fit,
      clear: !i.turn && (!i.clip || inside(i.rect, i.clip)) }] : []);
}

// Deliberately protect the entire ordinary text room and each badge,
// including its backing. No assumption about browser rasterisation,
// the weapon silhouette, a particular route or which glyph was crossed.
function labels(id: string, mutation: boolean, face: Rect) {
  const tags = [words('run.card.badge_weapon'), nameOf(id), words('run.card.partner_evo'),
    words('run.card.badge_new'), ...(mutation ? [words('run.card.badge_mutation')] : [])];
  return tags.map((tag, j) => {
    const found = ink(tag).filter(i => centre(i.rect) >= face.x && centre(i.rect) < face.x + face.width
      && i.rect.y + i.rect.height >= face.y && i.rect.y < face.y + face.height);
    expect(found, id + ' ' + tag).toHaveLength(1);
    const t = found[0];
    expect(!t.turn && (!t.clip || inside(t.rect, t.clip))).toBe(true);
    const pills = pieces('pill.dark.plain').filter(k => inside(t.rect, k.rect));
    if (j >= 3) expect(pills).toHaveLength(1);
    return { tag, rect: { ...(pills[0] ?? t).rect }, text: { ...t.rect }, size: t.sizePx, weight: t.weight,
      alpha: t.alpha * t.color.alpha };
  });
}

it('measures the earned rightmost Longbow flight and checks its visible rooms and first W3 grant after Lance', async () => {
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

  const hits: unknown[] = [], near: unknown[] = [];
  const tips = () => [pieces('plate.lesson').length, ink(words(FIRST_CARD)).length, ink(words(CARD_TOOLS)).length];
  const fall = ticksOf(settingNumber('level_up_choice_fall_s'));
  const land = ticksOf(settingNumber('level_up_choice_fly_from_s') + settingNumber('level_up_choice_fly_s'));
  const gap = (a: Rect, b: Rect) => Math.max(a.x - b.x - b.width, b.x - a.x - a.width,
    a.y - b.y - b.height, b.y - a.y - a.height);
  const steps = ticksOf(settingNumber('level_up_choice_s'));
  const fly = ticksOf(settingNumber('level_up_choice_fly_from_s'));
  expect([fly, fall, land, steps]).toEqual([8, 9, 23, 24]);
  const rack = () => pieces('slot.hud').map(i => box(i.rect));
  for (const [index, deal] of [
    ['knight_lance', 'blight_curse', 'relic_trolls_heart'],
    ['censer', 'iron_bulwark', 'longbow'],
  ].entries()) {
    const hand = await earn(index + 1), state = c.state()!, pick = index ? 2 : 0, id = deal[pick];
    expect(hand.cards.map(k => k.item)).toEqual(deal);
    expect(hand.cards.every(k => k.isNew && !k.held && k.rank === 1)).toBe(true);
    expect([c.window().deviceScale, c.ui().lesson?.device, state.xp.handQueue.length]).toEqual([1, 'touch', 0]);
    expect([hand.cards[pick].isNew, hand.op, c.layout().family, c.window().touch, c.store.textSizePct(),
      c.options().reduceMotion]).toEqual([true, 1, 'sideways_phone', true, 100, false]);
    expect(Object.values(c.window().insets).every(v => v === 0)).toBe(true);
    for (let i = 0; i < handLimit() && (c.ui().handMoment?.name !== 'rest'
      || state.run.gateTick < hand.inputFrom); i++) frame();
    expect(c.ui().handMoment?.name).toBe('rest');
    for (let i = 0; i < ticksOf(settingNumber('level_up_choice_lift_from_s')); i++) frame();
    expect(ink(words(index ? CARD_TOOLS : FIRST_CARD))).toHaveLength(1);
    const row = frames();
    expect(row).toHaveLength(3);
    const face = row[pick], atRest = tips(), head = heading();
    expect(centre(row[1])).toBe(426);
    expect(row.every((b, i) => b.y === row[0].y && b.height === row[0].height
      && (!i || b.x > row[i - 1].x + row[i - 1].width))).toBe(true);
    expect(head.map(group => group.length)).toEqual([1, 1, 1]);
    const fade = ticksOf(settingNumber('level_up_choice_lift_from_s'));
    const headings: unknown[] = [];
    expect(atRest).toEqual(index ? [1, 0, 1] : [1, 1, 0]);
    const from = images(id), homes = rack(), resting = labels(id, true, face);
    const weapons = () => state.build.weapons.map(w => [w.item, w.rank]);
    const owned = ['greatsword', 'knight_lance'].slice(0, index + 1);
    expect(weapons()).toEqual(owned.map(k => [k, 1]));
    const before = structuredClone([state.build.weapons, state.build.relics, state.charges, state.stats.cards]);
    const taken = state.stats.cards;
    const strides: number[] = [], stepsSeen: number[] = [], readings: unknown[] = [], lessons: number[][] = [];
    expect(from).toHaveLength(1);
    expect(homes).toHaveLength(12);
    const occupied = () => owned.map((item, j) => images(item).filter(a => inside(a.rect, pieces('slot.hud')[j].rect))
      .map(({ rect, alpha, dark, clear }) => ({ rect, alpha, dark, clear })));
    const equipped = occupied();
    expect(equipped.every(a => a.length === 1 && a[0].alpha === 1 && a[0].dark === 0 && a[0].clear)).toBe(true);
    expect(homes.every(([x, y], j) => x === homes[j % 6][0] && y === homes[j < 6 ? 0 : 6][1]
      && (j % 6 === 0 || x > homes[j - 1][0])) && homes[6][1] > homes[0][1]).toBe(true);
    const target = 'card:' + pick, p = point(target), trace: Rect[] = [];
    expect(page().controls.find(t => t.id === target && t.enabled && !t.unseen)?.name).toBe('card ' + id);
    expect(inside(from[0].rect, face)).toBe(true);
    console.log('rest', JSON.stringify({ id, pick, deal, p, row, from, resting, homes, equipped, atRest, head }));
    const gate = state.run.gateTick, tick = state.clock.tick, actions = c.replay()!.inputs.length;
    tap(target);
    for (let n = 0; n < steps; n++) {
      frame();
      const m = c.ui().handMoment!;
      expect(m).toMatchObject({ name: 'choice', step: n, steps, chosen: pick, by: 'pick' });
      expect([state.run.gateTick, state.clock.tick, c.replay()!.inputs.length]).toEqual([gate, tick, actions]);
      expect.soft(rack()).toEqual(homes);
      expect.soft(occupied()).toEqual(equipped);
      const { items } = page(), dim = items.findIndex(i => i.kind === 'rect' && i[DIM_LAYER]);
      expect.soft(dim >= 0 && pieces('slot.hud').every(i => items.indexOf(i) > dim && i.alpha === 1
        && (!i.clip || inside(i.rect, i.clip)))).toBe(true);
      const now = heading(), light = Math.max(0, 1 - n / fade);
      headings.push(now.map(group => group.map(a => a[4])));
      now.forEach((group, j) => {
        const base = head[j][0];
        expect.soft(!light ? !group.length : group.length === 1 && base.slice(0, 4).every((v, k) => close(v, group[0][k]))
          && close(group[0][4], base[4] * light), 'heading ' + j + ' at ' + n).toBe(true);
      });
      expect([state.build.weapons, state.build.relics, state.charges, state.stats.cards]).toEqual(before);
      lessons.push(tips());
      expect.soft(lessons[n]).toEqual([0, 0, 0]);
      const art = images(id);
      expect(art).toHaveLength(n < fly ? 1 : 2);
      expect(art[0].rect).toEqual(from[0].rect);
      expect.soft(art[0].alpha).toBeCloseTo(m.parts.cards[pick].light, 5);
      const visible = frames();
      expect.soft(visible).toHaveLength(n < fall ? 3 : 1);
      for (const [j, b] of visible.entries()) {
        const owner = n < fall ? j : pick;
        expect.soft(centre(b)).toBeCloseTo(centre(row[owner]), 5);
        expect.soft(ink(nameOf(deal[owner])).filter(t => inside(t.rect, b))).toHaveLength(1);
        expect.soft(ink(words('run.card.badge_' + hand.cards[owner].kind)).filter(t => inside(t.rect, b))).toHaveLength(1);
        expect.soft(ink(words('run.card.badge_new')).filter(t => centre(t.rect) >= b.x && centre(t.rect) < b.x + b.width
          && t.rect.y + t.rect.height >= b.y && t.rect.y < b.y + b.height)).toHaveLength(1);
      }
      if (n < fly) continue;
      const cue = art[1];
      expect(cue).toMatchObject({ alpha: 1, dark: 0, fit: 'contain', clear: true });
      expect(inside(cue.rect, c.layout().safe)).toBe(true);
      const previous = trace.at(-1);
      if (previous) {
        const dx = centre(cue.rect) - centre(previous);
        const dy = cue.rect.y - previous.y + (cue.rect.height - previous.height) / 2;
        const stride = Math.hypot(dx, dy);
        strides.push(stride);
        expect(cue.rect.width).toBeLessThanOrEqual(previous.width);
        expect(cue.rect.height).toBeLessThanOrEqual(previous.height);
        expect(cue.rect).not.toEqual(previous);
      } else expect(cue.rect).toEqual(from[0].rect);
      trace.push(cue.rect);
      stepsSeen.push(n);
      const count = n < fall ? 3 : 1;
      expect(frames()).toHaveLength(count);
      expect(ink(words('run.card.badge_new'))).toHaveLength(count);
      const active = frames().filter(f => Math.abs(centre(f) - centre(face)) < 1e-5);
      expect(active).toHaveLength(1);
      const current = labels(id, true, active[0]);
      const occupiedSlots = pieces('slot.hud').slice(0, owned.length).map(i => i.rect);
      const rooms = page().items.flatMap((i, z) => i.kind === 'text' && i.alpha * i.color.alpha > 0 && i.sizePx > 0
        ? [{ z, tag: clean((i.told ?? [i.text]).join(' ')), rect: { ...i.rect }, alpha: i.alpha * i.color.alpha }]
        : i.kind !== 'text' && i.alpha > 0 && i.piece && (i.piece.part === 'plate.lesson'
          || /^(pill|badge)\./.test(i.piece.part) || (i.piece.part === 'slot.hud'
            && occupiedSlots.some(b => inside(i.rect, b))))
          ? [{ z, tag: i.piece.part, rect: { ...i.rect }, alpha: i.alpha }] : []);
      const measures = rooms.map(r => ({ ...r, gap: gap(cue.rect, r.rect), overlap: overlap(cue.rect, r.rect) }));
      for (const r of measures) if (r.gap < 2) near.push({ id, n, ...r });
      const reading = { n, cue, source: art[0], tips: lessons[n], current,
        minimum: Math.min(...measures.map(r => r.gap)),
        slotGap: Math.min(...occupiedSlots.map(r => gap(cue.rect, r))),
        textGap: Math.min(...measures.filter(r => !/^(pill|badge|slot|plate)\./.test(r.tag)).map(r => r.gap)),
        badgeGap: Math.min(...measures.filter(r => /^(pill|badge)\./.test(r.tag)).map(r => r.gap)),
        contacts: measures.filter(r => r.gap < 2) };
      readings.push(reading);
      console.log('flight', JSON.stringify({ id, ...reading }));
      current.forEach((label, j) => {
        const old = resting[j];
        expect([label.tag, label.size, label.weight, label.alpha]).toEqual([old.tag, old.size, old.weight, m.parts.cards[pick].light]);
        for (const key of ['rect', 'text'] as const)
          box(label[key]).forEach((v, axis) => expect(v).toBeCloseTo(box(old[key])[axis], 5));
        const crossing = overlap(cue.rect, label.rect);
        if (crossing) hits.push({ id, n, tag: label.tag, crossing });
      });
    }
    expect(stepsSeen).toEqual(Array.from({ length: 16 }, (_, j) => j + 8));
    frame();
    expect([c.screen().id, state.run.overlay, state.clock.tick, c.replay()!.inputs.slice(actions),
      state.build.weapons[index + 1].item]).toEqual(['hud', null, tick + 1, [{ type: 'pick', position: pick, tick: gate }], id]);
    const to = images(id);
    expect(to).toHaveLength(1);
    expect(inside(to[0].rect, pieces('slot.hud')[index + 1].rect)).toBe(true);
    expect(trace.at(-1)).toEqual(to[0].rect);
    const first = trace[0], last = to[0].rect;
    const direct = Math.hypot(centre(last) - centre(first), last.y - first.y + (last.height - first.height) / 2);
    expect(strides).toHaveLength(land - fly);
    console.log('travel', JSON.stringify({ id, direct, lower: direct / strides.length,
      total: strides.reduce((s, v) => s + v, 0), strides, peakRatio: Math.max(...strides) * strides.length / direct }));
    if (index) {
      // A fixed half-icon stride is impossible from the far column. Use
      // the peak slope of cubic smoothstep on the direct trip as a budget;
      // measuring against the detour itself would reward unnecessary bends.
      const mean = direct / strides.length;
      const vectors = trace.slice(1).map((b, j) => {
        const a = trace[j], t = (j + 1) / strides.length;
        const ordinary = first.width + (last.width - first.width) * t ** 2 * (3 - 2 * t);
        const step = 'right flight to ' + stepsSeen[j + 1];
        expect.soft(strides[j], step).toBeGreaterThan(0);
        expect.soft(strides[j], step).toBeLessThanOrEqual(1.5 * mean);
        expect.soft(b.height).toBe(b.width);
        expect.soft(a.width - b.width, step).toBeLessThanOrEqual(8);
        expect.soft(b.width).toBeGreaterThanOrEqual(Math.max(last.width, ordinary - 13));
        expect.soft(b.width).toBeLessThanOrEqual(ordinary + 1e-5);
        return { x: centre(b) - centre(a), y: b.y - a.y + (b.height - a.height) / 2 };
      });
      // A speed cap alone admits a sharp elbow. Require at least two
      // intervals for a quarter turn and bound the vector change as well.
      vectors.slice(1).forEach(({ x, y }, j) => {
        const a = vectors[j], step = 'right turn to ' + stepsSeen[j + 2];
        expect.soft(x * a.x + y * a.y, step).toBeGreaterThanOrEqual(Math.SQRT1_2 * strides[j] * strides[j + 1]);
        expect.soft(Math.hypot(x - a.x, y - a.y), step).toBeLessThanOrEqual(mean);
      });
      expect.soft(strides[0] < strides[1] && strides[1] < strides[2], 'accelerate out').toBe(true);
      expect.soft(strides.at(-1)! < strides.at(-2)! && strides.at(-2)! < strides.at(-3)!, 'brake in').toBe(true);
      expect.soft(Math.max(strides[0], strides.at(-1)!)).toBeLessThanOrEqual(mean / 2);
    }
    expect.soft(occupied()).toEqual(equipped);
    expect(rack()).toEqual(homes);
    const slot = pieces('slot.hud')[index + 1].rect;
    expect(to[0]).toMatchObject({ alpha: 1, dark: 0, clear: true });
    expect(to[0].rect.width).toBeLessThan(slot.width);
    expect(pieces('pips').filter(i => inside(i.rect, slot) && i.piece?.state === 'diamond filled')).toHaveLength(1);
    expect([state.stats.cards, weapons(), state.build.relics]).toEqual([taken + 1, [...owned, id].map(k => [k, 1]), []]);
    const picks = c.replay()!.inputs.filter(i => i.type === 'pick');
    expect(picks.map(i => i.position)).toEqual(index ? [0, 2] : [0]);
    console.log('seated', JSON.stringify({ id, gate, tick, picks, lessons, headings, trace, slot, to, readings: readings.length,
      weapons: weapons(), cards: state.stats.cards, hud: state.clock.tick, touch: c.window().touch }));
  }
  console.log('aggregate', JSON.stringify({ hits, near }));
  expect.soft(hits).toEqual([]);
  expect(near).toEqual([]);
});
