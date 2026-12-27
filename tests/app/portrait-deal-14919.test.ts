// 037:6–11,14–15. 12720 covers the ordinary 1x stack. At 3x the first
// submitted rest can instead replace the entire deal under a finger.
import showcase from '../../config/showcase.json';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';
import '../ui/fit/limit-loop';
import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { CARD_TOOLS, FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { itemAddress } from '../../src/ui/item-art';
import { DIM_LAYER, type Composed } from '../../src/ui/compose';
import type { Rect } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { handLimit } from './helpers';

// Same external stage, art and browser boundaries as tablet-reroll-rest-12446.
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

const pair = [FIRST_CARD, CARD_TOOLS];
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();
const page = () => sink.rendered!;
const ink = (key: string) => page().items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
  && i.sizePx > 0 && clean((i.told ?? [i.text]).join(' ')) === clean(words(key)) ? [i] : []);
const pieces = (part: string) => page().items.flatMap(i =>
  i.kind !== 'text' && i.alpha > 0 && i.piece?.part === part ? [i] : []);

const box = (r: Rect) => [r.x, r.y, r.width, r.height];
const readings = ['bar.health.track', 'icon.coin', 'icon.boss_skull', 'button.iconbox.pause'];
const rack = () => pieces('slot.hud').map(i => box(i.rect));
const strip = () => readings.map(part => pieces(part).map(i => box(i.rect)));
const sword = () => page().items.flatMap(i => i.kind !== 'text' && i.alpha > 0
  && i.art?.address === itemAddress('greatsword') ? [box(i.rect)] : []);

type Point = [number, number];
let destroy: (() => void) | undefined;
afterEach(() => {
  destroy?.();
  destroy = undefined;
  sink.shown = sink.rendered = null;
  vi.unstubAllGlobals();
});

const dpr = 3;
const ground = () => ({ slots: rack(), readings: strip(), sword: sword() });
const faces = () => page().controls.filter(t => t.id.startsWith('card:') && !t.unseen)
  .map(t => ({ id: t.id, ...t.drawn }));
const labels = (key: string) => ink(key).map(i => box(i.rect));
const anchors = () => ({ lesson: labels(FIRST_CARD), rail: pieces('floor.parchment').map(i => box(i.rect)) });
const at = (id: string): Point => {
  const r = page().controls.find(t => t.id === id && !t.unseen)?.hit;
  if (!r) throw new Error('Missing submitted target ' + id);
  return [(r.x + r.width / 2) / dpr, (r.y + r.height / 2) / dpr];
};

function picture(kills: number) {
  const { items, controls } = page();
  const dim = items.findIndex(i => i.kind === 'rect' && i[DIM_LAYER]);
  const shade = items[dim];
  const under = items.slice(0, dim).flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0 ? [clean(i.text)] : []);
  return { ...anchors(), ...ground(), cards: faces(), title: labels('run.card.title'),
    tools: controls.filter(t => t.id.startsWith('run.card.tool_') && !t.unseen).length,
    tags: ink('run.card.badge_new').length, second: ink(CARD_TOOLS).length,
    clock: under.some(s => /^\d+:\d\d$/.test(s)),
    dim: shade?.kind === 'rect' ? shade.fill?.alpha : undefined,
    layers: dim >= 0 && under.includes(String(kills))
      && readings.every(name => pieces(name).length === 1 && items.indexOf(pieces(name)[0]) < dim)
      && pieces('slot.hud').every(i => i.alpha === 1 && items.indexOf(i) > dim),
  };
}

it.each([false, true])('upright 3x H1 100: entrance lands in the submitted columns (calm: %s)',
  reduced => ride('paint', reduced), RIDES_REAL_LOOP_MS);
it('upright 3x H1 100: last entrance down earns no rest lift; fresh visible Lance tap picks once',
  () => ride('cross', false), RIDES_REAL_LOOP_MS);
it('upright 3x H1 100: a never-visible deal earns neither lesson on close',
  () => ride('hidden', false), RIDES_REAL_LOOP_MS);

async function ride(mode: 'paint' | 'cross' | 'hidden', reduced: boolean) {
  let visible = true, denied = 0;
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 393, innerHeight: 852, devicePixelRatio: dpr,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: 393 * dpr, height: 852 * dpr, style: {}, clientWidth: 393,
    clientHeight: 852, isConnected: true, hidden: false, checkVisibility: () => { if (!visible) denied++; return visible; },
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
  if (reduced) {
    c.setReduceMotion('on');
    await saves.retry();
  }
  game.seedNextRun(showcase.seed);
  await game.draw();
  frame();
  let pointerId = 0;
  function touch(down: boolean, [clientX, clientY]: Point) {
    if (down) pointerId++;
    const event = Object.assign(new Event(down ? 'pointerdown' : 'pointerup', { cancelable: true }), {
      clientX, clientY, pointerId, pointerType: 'touch', isPrimary: true, button: 0, buttons: down ? 1 : 0,
    });
    Object.defineProperty(event, 'timeStamp', { value: time + (down ? 1 : 11) });
    (down ? canvas : win).dispatchEvent(event);
    if (c.halted()) throw new Error('Halted on touch');
  }
  function tap(id: string) {
    const point = at(id);
    touch(true, point);
    touch(false, point);
  }
  const credit = () => [c.ui().lessonsSeen ?? [], saves.account().first_ride].map(a => a.filter(k => pair.includes(k)));
  const picks = () => c.replay()!.inputs.filter(i => i.type === 'pick' || i.type === 'reroll' || i.type === 'skip');
  const cycle = ticksOf(settingNumber(reduced ? 'level_up_reduce_motion_input_opens_s' : 'level_up_input_opens_s'));
  const frames: Array<ReturnType<typeof picture> & { step: number; gate: number; tick: number;
    reveal: boolean; stage: boolean; rises: number[] }> = [];
  let field: ReturnType<typeof ground> | undefined, held: Point | undefined;
  tap('menu.title.ride');
  for (let i = 0; i < handLimit(); i++) {
    if (c.asking() || game.world().entering) await game.draw();
    frame();
    const state = c.state(), m = c.ui().handMoment;
    if (!state) continue;
    if (c.screen().id === 'hud' && !state.run.overlay && state.clock.tick > 0) {
      field = ground();
      if (mode === 'hidden') visible = false;
    }
    const h = state.run.overlay;
    if (h?.kind !== 'hand' || !m) continue;
    if (m.name === 'rest') break;
    if (m.name !== 'entrance' || m.step == null || m.steps !== cycle) throw new Error('Unexpected hand phase');
    const p = picture(state.stats.kills);
    const lit = m.parts.cards.filter(k => k.light > 0 && k.rise > 0).length;
    frames.push({ ...p, step: m.step, gate: state.run.gateTick, tick: state.clock.tick,
      reveal: p.cards.length === lit && p.tags === lit && p.tools === (m.parts.tools ? 4 : 0),
      stage: p.clock === (m.stage.centre > 0) && p.title.length === (m.stage.words ? 1 : 0)
        && p.dim === 1 - m.parts.field,
      rises: m.parts.cards.map(k => k.rise) });
    expect(credit()).toEqual([[], []]);
    if (mode === 'cross' && m.step === cycle - 1) {
      // enabled is a layout flag even before the app opens. Exercise the
      // real dispatch path, not a synthetic core press or a forced lift.
      held = at('card:0');
      touch(true, held);
      expect([c.ui().handMoment?.name, picks()]).toEqual(['entrance', []]);
    }
  }
  const state = c.state()!, h = state.run.overlay;
  if (!field || h?.kind !== 'hand' || c.ui().handMoment?.name !== 'rest') throw new Error('No first rest');
  expect([c.window().touch, c.window().deviceScale, c.layout().family, c.layout().pxPerUnit,
    c.store.textSizePct(), c.ui().lesson?.device, state.meta.seed, h.handNo, h.op, h.level, h.cards.map(k => k.item)])
    .toEqual([true, 3, 'upright_phone', 3, 100, 'touch', showcase.seed, 1, 1, 2,
      ['knight_lance', 'blight_curse', 'relic_trolls_heart']]);
  expect(frames.map(f => f.step)).toEqual(Array.from({ length: cycle }, (_, i) => i));
  expect(frames.every(f => f.tick === state.clock.tick)).toBe(true);
  expect([frames.at(-1)!.gate, state.run.gateTick]).toEqual([h.inputFrom, h.inputFrom + 1]);
  expect([picks(), credit(), state.stats.cards]).toEqual([[], [[], []], 0]);
  const rest = picture(state.stats.kills);
  const last = frames.at(-1)!;
  const layout = (p: typeof rest) => ({ slots: p.slots.length, layers: p.layers, title: p.title,
    lesson: p.lesson, rail: p.rail, cards: p.cards, tags: p.tags, tools: p.tools });
  console.info('Y14919', JSON.stringify({ mode, reduced, tick: state.clock.tick, kills: state.stats.kills,
    step: last.step, gate: last.gate, inputFrom: h.inputFrom, last: layout(last), rest: layout(rest) }));

  if (mode === 'paint') {
    expect([field.slots.length, field.sword.length]).toEqual([12, 1]);
    expect([rest.cards.map(t => t.id), rest.title.length, rest.lesson.length, rest.rail.length, rest.tools, rest.tags])
      .toEqual([['card:0', 'card:1', 'card:2'], 1, 1, 1, 4, 3]);
    expect(rest.cards.every((t, i, a) => t.y === a[0].y && (!i || a[i - 1].x + a[i - 1].width < t.x))).toBe(true);
    const missed = (ok: (f: typeof last) => boolean) => frames.filter(f => !ok(f)).map(f => f.step);
    const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
    const pinned = (p: typeof rest) => p.layers && same(p.slots, field!.slots)
      && same(p.readings, field!.readings) && same(p.sword, field!.sword);
    const home = (p: typeof rest) => p.cards.every((t, i) => {
      const r = rest.cards[i];
      return r && r.id === t.id && t.x === r.x && t.width === r.width && t.height === r.height;
    });
    expect.soft(pinned(rest), 'rest field pins').toBe(true);
    expect.soft(missed(pinned), 'lit rack over dim; readings and kills beneath').toEqual([]);
    expect.soft(missed(f => f.stage && f.reveal && !f.second), 'scheduled title, clock, dim, faces, New and tools').toEqual([]);
    expect.soft(missed(f => same(f.lesson, rest.lesson)), 'first hint home').toEqual([]);
    expect.soft(missed(f => home(f) && f.cards.every((t, i) =>
      Math.abs(t.y - rest.cards[i].y - t.height / 4 * (1 - f.rises[i]) ** 3) < 0.01)), 'rise into rest columns').toEqual([]);
    // The third rise ends at E48. Its last fractional displacement is
    // intentional and checked above, not a jump of the underlying layout.
    const fixed = (p: typeof rest) => ({ title: p.title, rail: p.rail, tools: p.tools, tags: p.tags });
    expect.soft(fixed(last), 'terminal entrance to first rest').toEqual(fixed(rest));
    return;
  }

  if (mode === 'cross') {
    if (!held) throw new Error('No entrance down');
    touch(false, held);
    frame();
    expect([c.ui().handMoment?.name, c.ui().handDetail ?? null, state.stats.cards, picks(), credit()])
      .toEqual(['rest', null, 0, [], [[], []]]);
    expect([rest.slots.length, rest.lesson.length, rest.second]).toEqual([12, 1, 0]);
    tap('card:0');
  } else {
    expect(denied).toBeGreaterThan(0);
    // Settle independently of touch to expose any pending credit. Like
    // hand-nave-route, this is not evidence of a pointer grant.
    expect(c.act('card:0')).toBe('input');
  }
  const choice = ticksOf(settingNumber('level_up_choice_s'));
  for (let i = 0; i <= choice && state.run.overlay; i++) frame();
  expect([c.screen().id, state.stats.cards, state.build.weapons[1]?.item]).toEqual(['hud', 1, 'knight_lance']);
  expect(picks()).toEqual([{ type: 'pick', position: 0, tick: expect.any(Number) }]);
  await saves.retry();
  const earned = mode === 'cross' ? [FIRST_CARD] : [];
  expect(credit()).toEqual([earned, earned]);
}
