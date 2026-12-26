// 037:6–7,10–11. Capture every submission, including frames with no visible cards.
import { HAND_DEPTHS } from '../../src/ui/hand-moment';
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
  && i.sizePx > 0 && clean(i.text) === clean(words(key)) ? [i] : []);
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

it.each([false, true])('portrait first entrance keeps field pins and lands at rest (reduced: %s)', async reduced => {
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
  const frame = (ticks = 1) => {
    const count = sink.renders;
    next(time += ticks * 16.667);
    if (sink.renders === count || !sink.rendered || c.halted()) throw new Error('No live submission');
  };
  if (reduced) {
    c.setReduceMotion('on');
    await saves.retry();
  }
  game.seedNextRun(20261202);
  await game.draw();
  frame();
  const ride = page().controls.find(t => t.id === 'menu.title.ride' && t.enabled && !t.unseen)!.hit;
  const point: Point = [ride.x + ride.width / 2, ride.y + ride.height / 2];
  for (const type of ['pointerdown', 'pointerup']) {
    const down = type === 'pointerdown';
    const event = Object.assign(new Event(type, { cancelable: true }), {
      clientX: point[0], clientY: point[1], pointerId: 1, pointerType: 'touch', isPrimary: true,
      button: 0, buttons: down ? 1 : 0,
    });
    Object.defineProperty(event, 'timeStamp', { value: time + (down ? 1 : 11) });
    (down ? canvas : win).dispatchEvent(event);
  }

  const anchors = () => ({
    panel: pieces('panel.frame').map(i => box(i.rect)),
    heading: page().depths?.filter(d => d.name === HAND_DEPTHS.rest).map(d => box(d.rect)),
    lesson: pieces('plate.lesson').map(i => box(i.rect)),
    tip: ink(FIRST_CARD).map(i => box(i.rect)),
  });
  const cards = () => page().controls.filter(t => t.id.startsWith('card:') && !t.unseen).map(t => box(t.drawn));
  const ground = () => ({ slots: rack(), readings: strip(), sword: sword() });
  let field: ReturnType<typeof ground> | undefined;
  const cycle = ticksOf(settingNumber(reduced ? 'level_up_reduce_motion_input_opens_s' : 'level_up_input_opens_s'));
  const frames: Array<{ step: number | null; anchor: ReturnType<typeof anchors>; cards: number[][];
    ground: ReturnType<typeof ground>; tick: number; gate: number; layers: boolean; clock: boolean;
    reveal: boolean; quiet: boolean }> = [];
  for (let i = 0; i < handLimit(); i++) {
    if (c.asking() || game.world().entering) await game.draw();
    frame();
    const s = c.state(), m = c.ui().handMoment;
    if (s && c.screen().id === 'hud' && !s.run.overlay && s.clock.tick > 0) field = ground();
    if (!s || s.run.overlay?.kind !== 'hand' || !m) continue;
    if (m.name === 'rest') break;
    const { items, controls, depths } = page();
    const dim = items.findIndex(i => i.kind === 'rect' && i[DIM_LAYER]);
    const shade = items[dim];
    const labels = items.slice(0, dim).flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0 ? [clean(i.text)] : []);
    const tips = [c.ui().lessonsSeen ?? [], saves.account().first_ride].flatMap(a => a.filter(k => pair.includes(k)));
    const visible = m.parts.cards.filter(a => a.light > 0 && a.rise > 0).length;
    frames.push({
      step: m.step, anchor: anchors(), cards: cards(), ground: ground(), tick: s.clock.tick, gate: s.run.gateTick,
      layers: dim >= 0 && shade?.kind === 'rect' && shade.fill?.alpha === 1 - m.parts.field
        && pieces('slot.hud').every(i => items.indexOf(i) > dim && i.alpha === 1)
        && readings.every(part => pieces(part).length === 1 && items.indexOf(pieces(part)[0]!) < dim)
        && labels.includes(String(s.stats.kills)),
      clock: items.some(i => i.kind === 'text' && i.alpha > 0 && /^\d+:\d\d$/.test(clean(i.text))) === (m.stage.centre > 0),
      reveal: m.name === 'entrance' && m.steps === cycle && visible === cards().length
        && ink('run.card.badge_new').length === visible && (depths ?? []).filter(d => d.name === HAND_DEPTHS.pip).length === visible
        && controls.filter(t => t.id.startsWith('run.card.tool_') && !t.unseen).length === (m.parts.tools ? 4 : 0),
      quiet: !controls.some(t => t.role === 'pause' && t.enabled) && !tips.length && !ink(CARD_TOOLS).length,
    });
    // Even when the rules guard expires, the app has not opened. Exercise
    // both the finger landing and the card action on the submitted target.
    if (m.step === cycle - 1) {
      const lance = controls.find(t => t.id === 'card:0' && t.enabled && !t.unseen)!;
      expect(c.handRest(lance)).toBe(false);
      expect(c.act(lance.id)).toBe('none');
    }
  }
  const s = c.state()!, h = s.run.overlay, rest = anchors();
  if (!field || h?.kind !== 'hand' || c.ui().handMoment?.name !== 'rest') throw new Error('Missing field or rest');
  expect([c.window().touch, c.window().deviceScale, c.store.textSizePct(), c.ui().lesson?.device,
    h.handNo, h.op, h.level, h.cards.map(k => k.item)]).toEqual([true, 1, 100, 'touch', 1, 1, 2,
    ['knight_lance', 'blight_curse', 'relic_trolls_heart']]);
  expect(field.slots).toHaveLength(12);
  expect(field.sword).toHaveLength(1);
  expect(ground()).toEqual(field);
  expect([rest.panel.length, rest.heading?.length, rest.lesson.length, rest.tip.length, cards().length])
    .toEqual([1, 1, 1, 1, 3]);
  expect(frames.map(f => f.step)).toEqual(Array.from({ length: cycle }, (_, n) => n));
  console.log(JSON.stringify({ reduced, field, first: frames[0], last: frames.at(-1), rest, cards: cards(), unlock: h.inputFrom }));
  const missed = (check: (f: typeof frames[number]) => boolean) => frames.filter(f => !check(f)).map(f => f.step);
  expect.soft(missed(f => JSON.stringify(f.ground) === JSON.stringify(field)), 'field pins').toEqual([]);
  expect.soft(missed(f => f.layers), 'gear above dim, readings and kills below').toEqual([]);
  expect.soft(missed(f => f.clock), 'centre fade').toEqual([]);
  expect.soft(missed(f => f.reveal), 'card, pip, badge and tool masks').toEqual([]);
  const guard = ticksOf(settingNumber('card_input_delay_s'));
  const start = frames[0]!.gate;
  expect(frames.map(f => f.gate)).toEqual(frames.map((_, n) => start + Math.max(0, n - (cycle - guard))));
  expect([frames.at(-1)!.gate, s.run.gateTick]).toEqual([h.inputFrom, h.inputFrom + 1]);
  expect.soft(missed(f => f.quiet && f.tick === s.clock.tick), 'input guard and credit').toEqual([]);
  expect.soft(missed(f => JSON.stringify(f.anchor) === JSON.stringify(rest)), 'stationary frame, heading home and tip').toEqual([]);
  // P18: round both endpoints separately. H1: the remaining quarter-height
  // offset falls cubically. Keep even the third row's last fraction of a pixel.
  const homes = cards();
  const from = settingNumber('level_up_cards_from_s'), gap = settingNumber('level_up_card_gap_s');
  const rise = settingNumber('level_up_card_rise_s');
  expect.soft(missed(f => f.cards.every((rect, i) => {
    const home = homes[i]!, wait = from + i * gap, begin = ticksOf(wait), end = ticksOf(wait + rise);
    const remaining = reduced ? 0 : Math.max(0, end - f.step!) / (end - begin);
    const y = home[1]! + home[3]! / 4 * remaining ** 3;
    return rect[0] === home[0] && rect[2] === home[2] && rect[3] === home[3]
      && (remaining === 0 ? rect[1] === y : Math.abs(rect[1]! - y) <= 4 * Number.EPSILON * y);
  })), 'scheduled rise into fixed homes').toEqual([]);
  expect(c.replay()!.inputs.filter(i => i.type === 'pick' || i.type === 'reroll')).toEqual([]);
  expect(c.handRest(page().controls.find(t => t.id === 'card:0')!)).toBe(true);
  c.handCancel();
});
