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
import type { Composed } from '../../src/ui/compose';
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
function labels(id: string, mutation: boolean) {
  const [face] = frames();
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

it('clears the visible type and badges of both earned sideways picks through the HUD handoff', async () => {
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

  const hits: unknown[] = [];
  const steps = ticksOf(settingNumber('level_up_choice_s'));
  const fly = ticksOf(settingNumber('level_up_choice_fly_from_s'));
  expect([steps, fly]).toEqual([24, 8]);
  const rack = () => pieces('slot.hud').map(i => box(i.rect));
  for (const [index, deal] of [
    ['knight_lance', 'blight_curse', 'relic_trolls_heart'],
    ['censer', 'iron_bulwark', 'longbow'],
  ].entries()) {
    const hand = await earn(index + 1), state = c.state()!, id = deal[0];
    expect(hand.cards.map(k => k.item)).toEqual(deal);
    expect([hand.cards[0].isNew, hand.op, c.layout().family, c.window().touch, c.store.textSizePct(),
      c.options().reduceMotion]).toEqual([true, 1, 'sideways_phone', true, 100, false]);
    expect(Object.values(c.window().insets).every(v => v === 0)).toBe(true);
    for (let i = 0; i < handLimit() && (c.ui().handMoment?.name !== 'rest'
      || state.run.gateTick < hand.inputFrom); i++) frame();
    expect(c.ui().handMoment?.name).toBe('rest');
    for (let i = 0; i < ticksOf(settingNumber('level_up_choice_lift_from_s')); i++) frame();
    expect(ink(words(index ? CARD_TOOLS : FIRST_CARD))).toHaveLength(1);
    const from = images(id), homes = rack(), resting = labels(id, index === 0);
    expect(from).toHaveLength(1);
    expect(homes).toHaveLength(12);
    const p = point('card:0'), trace: Rect[] = [];
    send('pointerdown', p);
    for (let i = 0; i < (index ? 1 : 3); i++) frame();
    expect(c.ui().handMoment?.name).toBe('rest');
    const gate = state.run.gateTick, tick = state.clock.tick, actions = c.replay()!.inputs.length;
    send('pointerup', p);
    for (let n = 0; n < steps; n++) {
      frame();
      const m = c.ui().handMoment!;
      expect(m).toMatchObject({ name: 'choice', step: n, steps, chosen: 0, by: 'pick' });
      expect([state.run.gateTick, state.clock.tick, c.replay()!.inputs.length]).toEqual([gate, tick, actions]);
      expect(rack()).toEqual(homes);
      const art = images(id);
      expect(art).toHaveLength(n < fly ? 1 : 2);
      expect(art[0].rect).toEqual(from[0].rect);
      if (n < fly) continue;
      const cue = art[1];
      expect(cue).toMatchObject({ alpha: 1, dark: 0, fit: 'contain', clear: true });
      expect(inside(cue.rect, c.layout().safe)).toBe(true);
      const previous = trace.at(-1);
      if (previous) {
        expect(cue.rect.width).toBeLessThanOrEqual(previous.width);
        expect(cue.rect.height).toBeLessThanOrEqual(previous.height);
        expect(cue.rect).not.toEqual(previous);
      } else expect(cue.rect).toEqual(from[0].rect);
      trace.push(cue.rect);
      const current = labels(id, index === 0);
      current.forEach((label, j) => {
        const old = resting[j];
        expect([label.tag, label.size, label.weight, label.alpha]).toEqual([old.tag, old.size, old.weight, m.parts.cards[0].light]);
        for (const key of ['rect', 'text'] as const)
          box(label[key]).forEach((v, axis) => expect(v).toBeCloseTo(box(old[key])[axis], 5));
        const crossing = overlap(cue.rect, label.rect);
        if (crossing) hits.push({ id, n, tag: label.tag, crossing });
      });
    }
    frame();
    expect([c.screen().id, state.run.overlay, state.clock.tick, c.replay()!.inputs.slice(actions),
      state.build.weapons[index + 1].item]).toEqual(['hud', null, tick + 1, [{ type: 'pick', position: 0, tick: gate }], id]);
    const to = images(id);
    expect(to).toHaveLength(1);
    expect(inside(to[0].rect, pieces('slot.hud')[index + 1].rect)).toBe(true);
    expect(trace.at(-1)).toEqual(to[0].rect);
    expect(rack()).toEqual(homes);
    console.log(JSON.stringify({ id, gate, tick, from, resting, trace, to }));
  }
  expect(hits).toEqual([]);
});
