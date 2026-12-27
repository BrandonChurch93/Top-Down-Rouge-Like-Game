// Compare live submissions, not the resting card layout. Only the renderer,
// world and DOM boundaries are replaced, as in pc-key-departure.
import styles from '../../src/data/ui/styles.json';
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';
import { MOUSE_MODE } from '../../src/app/inputs/mouse';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { words } from '../../src/ui/words';
import type { Rect } from '../../src/ui/window-rule';
import { views } from '../../src/data/views';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit } from './helpers';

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

const width = 1920, height = 1080, dpr = 1;
const page = () => sink.rendered!;
const ink = () => page().items.flatMap(i => i.kind !== 'text' && i.alpha > 0 ? [i] : []);
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();
const labels = () => page().items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0 && i.sizePx > 0
  ? [{ text: clean(i.text), rect: i.rect }] : []);

const { gold_w, dark_w, offset } = styles.focus_ring;
const ring = gold_w + dark_w + offset;
const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;

const gap = (a: Rect, b: Rect) => Math.max(a.x - b.x - b.width, b.x - a.x - a.width,
  a.y - b.y - b.height, b.y - a.y - a.height);
const expand = (a: Rect, out = ring) => ({ x: a.x - out, y: a.y - out, width: a.width + 2 * out, height: a.height + 2 * out });
const nearest = (a: Rect[], b: Rect[]) => Math.min(...a.flatMap(r => b.map(s => gap(r, s))));

function sample() {
  const plates = ink().filter(i => i.piece?.part === 'plate.lesson').map(i => i.rect).sort((a, b) => a.y - b.y);
  const cards = ink().filter(i => i.piece?.part.startsWith('card.frame.')).map(i => i.rect).sort((a, b) => a.x - b.x);
  const tips = [FIRST_CARD, CARD_TOOLS].map((key, n) =>
    labels().filter(l => l.text === clean(words(key)) && plates[n] && inside(l.rect, plates[n])).length);
  const parts = (re: RegExp) => ink().filter(i => re.test(i.piece?.part ?? '')).map(i => i.rect);
  const rack = parts(/^slot\.hud/), pill = parts(/^(pill\.dark|header\.plate)$/);
  const title = labels().filter(l => l.text === clean(words('run.card.title'))).map(l => l.rect);
  const tools = parts(/^button\.round\./);
  const studs = parts(/^plate\.lesson\.stud$/);
  for (const plate of plates) expect(studs.filter(r => inside(r, plate))).toHaveLength(2);
  const drawn = page().items.filter(i => i.alpha > 0 && (i.kind !== 'text' || i.color.alpha > 0));
  // Compose emits a frame then all its descendants. Include even a child
  // wholly outside the frame, not just the part inside a control's hit box.
  const at = (r: Rect) => drawn.findIndex(i => i.rect === r);
  const row = (r: Rect, next: Rect) => drawn.slice(at(r), at(next));
  // 044 paints the newest pips after all three cards. Attribute those by
  // containment instead of counting every late pip against the last seat.
  const pips = parts(/^pips$/).filter(p => p.y >= plates[0].y + plates[0].height);
  for (const p of pips) expect(cards.filter(r => inside(p, r))).toHaveLength(1);
  const rows = cards.map((r, n) => {
    const items = row(r, cards[n + 1] ?? tools[0] ?? plates[0]);
    expect(items.filter(i => i.kind === 'text' && clean(i.text) === clean(words('run.card.badge_new')))).toHaveLength(1);
    expect(items.some(i => i.kind !== 'text' && i.piece?.part === 'key.square')).toBe(true);
    return [expand(r), ...items.map(i => i.rect).filter(p => !pips.includes(p)), ...pips.filter(p => inside(p, r))];
  });
  const faces = rows.flat(), buttons = tools.flatMap((r, n) => {
    const items = row(r, tools[n + 1] ?? plates[0]);
    expect(items.some(i => i.kind !== 'text' && i.piece?.part.startsWith('badge.count'))).toBe(true);
    expect(items.some(i => i.kind !== 'text' && i.piece?.part.startsWith('key.'))).toBe(true);
    return items.map(i => i.rect);
  });
  const distances = {
    upper: nearest(faces, plates.slice(0, 1)), lower: nearest(faces, plates.slice(1)),
    gold: nearest(cards.map(r => expand(r, offset + gold_w)), plates),
    hud: nearest(faces, rack), pill: nearest(faces, pill), title: nearest(faces, title),
    seats: Math.min(...rows.map((row, n) => nearest(row, rows.slice(n + 1).flat()))),
    tools: nearest(faces, buttons), lessonTools: nearest(plates, buttons),
    safe: height - plates[1].y - plates[1].height,
  };
  return { plates, cards, tips, distances, tools: tools.length };
}

async function entrance(mouse: boolean, calm = false) {
  expect(COMMITTED_FAULTS).toEqual([]);
  vi.stubGlobal('navigator', { userAgent: '', getGamepads: () => [] });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: width, innerHeight: height, devicePixelRatio: dpr,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: fine)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: width * dpr, height: height * dpr, style: {}, clientWidth: width,
    clientHeight: height, isConnected: true, hidden: false, checkVisibility: () => true,
    getBoundingClientRect: () => ({ left: 0, top: 0, width, height }) });
  let next!: FrameRequestCallback, time = 0;
  vi.stubGlobal('window', win);
  vi.stubGlobal('document', doc);
  vi.stubGlobal('getComputedStyle', () => ({}));
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => { next = f; return 1; });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: 'clock' }, saves);
  await game.ready;
  const c = game.core;

  const frame = () => {
    const n = sink.renders;
    next(time += 16.667);
    if (c.halted() || sink.renders === n) throw new Error('Lost the live submit');
  };
  const key = (code: string, type = 'keydown', repeat = false) =>
    win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code, repeat, shiftKey: code === 'ShiftLeft' && type === 'keydown' }));
  const tap = (code: string) => { key(code); key(code, 'keyup'); frame(); };
  try {
    await saves.retry();
    await game.draw();
    frame();
    if (calm) {
      async function press(code: string) {
        key(code); key(code, 'keyup'); await game.draw(); frame();
      }
      async function focus(id: string) {
        for (let n = 0; n < 60; n++) {
          if (game.focus() === id && page().controls.some(k => k.id === id && !k.unseen && k.enabled)) return;
          await press('Tab');
        }
        throw Error('Missing focus ' + id);
      }
      await press('KeyG');
      const target = 'setting:reduce_motion:more';
      for (let n = 0; n < 6 && !page().controls.some(k => k.id === target); n++) await press('KeyE');
      await focus(target);
      await press('Enter');
      await press('Escape');
      await focus('menu.title.ride');
    }
    if (mouse) {
      const ride = page().controls.find(k => k.id === 'menu.title.ride' && k.enabled && !k.unseen)!.hit;
      for (const type of ['pointermove', 'pointerdown', 'pointerup']) {
        const e = Object.assign(new Event(type, { cancelable: true }), {
          clientX: ride.x + ride.width / 2, clientY: ride.y + ride.height / 2,
          pointerId: 1, pointerType: 'mouse', isPrimary: true,
          button: type === 'pointermove' ? -1 : 0, buttons: type === 'pointerdown' ? 1 : 0,
          shiftKey: false, altKey: false, ctrlKey: false, metaKey: false,
        });
        Object.defineProperty(e, 'timeStamp', { value: time + 0.1 });
        (type === 'pointerdown' ? canvas : win).dispatchEvent(e);
        frame();
      }
    } else tap('Enter');
    for (let i = 0; i < handLimit(); i++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      if (c.state()?.run.overlay?.kind === 'hand') break;
    }
    const state = c.state()!, h = state.run.overlay;
    if (h?.kind !== 'hand') throw Error('Missing earned hand');
    expect([c.layout().family, c.layout().scale, c.window().deviceScale, c.window().touch, c.store.textSizePct(),
      c.store.setting(MOUSE_MODE), c.options().reduceMotion, c.flashing(), h.handNo, h.op, h.cards[1].item])
      .toEqual(['computer', 1, 1, false, 100, 'face', calm, calm ? 'reduced' : views.hitFlashMostPerS.order[0], 1, 1, 'blight_curse']);
    const tick = state.clock.tick, frames = [];
    const steps = calm ? ticksOf(settingNumber('level_up_reduce_motion_input_opens_s')) : 48;
    for (let step = 0; step < steps; step++) {
      expect(c.ui().handMoment).toMatchObject({ name: 'entrance', step, steps });
      frames.push(sample());
      const card = frames[step].cards[0];
      if (card && !calm) {
        expect(game.ring()).toEqual(mouse ? null : expand(card, offset - gold_w / 2));
      }
      frame();
    }
    expect(c.ui().handMoment?.name).toBe('rest');
    frames.push(sample());
    expect([state.clock.tick, state.stats.cards, c.replay()!.inputs.length]).toEqual([tick, 0, 0]);
    return frames;
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
}

const homes = [{ x: 752, y: 266, width: 416, height: 53 }, { x: 582.5, y: 824, width: 755, height: 53 }];
const seats = [254.5, 731.5, 1208.5].map(x => ({ x, y: 394, width: 457, height: 421 }));
function residual(step: number, seat: number) {
  const start = settingNumber('level_up_cards_from_s') + seat * settingNumber('level_up_card_gap_s');
  const from = ticksOf(start), to = ticksOf(start + settingNumber('level_up_card_rise_s'));
  return seats[seat].height / 4 * Math.min(1, Math.max(0, (to - step) / (to - from))) ** 3;
}

it('retains stationary lessons and simultaneous cards under Reduce Motion', async () => {
  const frames = await entrance(false, true);
  for (const [step, f] of frames.entries()) {
    expect(f.plates).toEqual(homes);
    expect(f.tips).toEqual([1, 1]);
    expect(f.cards).toEqual(step > ticksOf(settingNumber('level_up_heading_from_s')) ? seats : []);
  }
}, RIDES_REAL_LOOP_MS);

it('leaves both lessons clear of the rising first hand and its focus rim on Enter and mouse Ride', async () => {
  const keys = await entrance(false), mouse = await entrance(true);
  const geometry = (f: typeof keys[number]) => ({ cards: f.cards, plates: f.plates, tips: f.tips });
  expect(mouse.map(geometry)).toEqual(keys.map(geometry));
  for (const [device, frames] of [['keys', keys], ['mouse', mouse]] as const) {
    const rest = frames.at(-1)!;
    expect(rest.cards).toHaveLength(3);
    expect(rest.plates).toHaveLength(2);
    expect(rest.plates).toEqual(homes);
    expect(rest.cards).toEqual(seats);
    for (const key of Object.keys(rest.distances) as (keyof typeof rest.distances)[]) {
      const values = frames.map(f => f.distances[key]), min = Math.min(...values);
      console.log(device, key, min, 'step', values.indexOf(min));
      expect.soft(Number.isFinite(min) && min > 0, key).toBe(true);
    }
    const gaps = frames.flatMap(({ cards, plates, tips, tools }, step) => {
      expect(plates).toEqual([homes[0], { ...homes[1], y: homes[1].y + residual(step, 2) }]);
      if (cards.length) {
        for (const k of ['upper', 'lower', 'hud', 'pill', 'title'] as const)
          expect(Number.isFinite(frames[step].distances[k]), k).toBe(true);
      }
      expect(tools).toBe(step > ticksOf(settingNumber('level_up_tools_from_s')) ? 4 : 0);
      const visible = seats.filter((s, i) => residual(step, i) < s.height / 4);
      expect(cards).toHaveLength(visible.length);
      for (const [i, seat] of visible.entries()) {
        expect(cards[i]).toEqual({ ...seat, y: expect.any(Number) });
        expect(cards[i].y).toBeCloseTo(seat.y + residual(step, i), 8);
      }
      expect(tips).toEqual([1, 1]);
      return cards.map((card, seat) => ({
        step, seat, gap: Math.min(card.y - plates[0].y - plates[0].height,
          plates[1].y - card.y - card.height) - ring,
      }));
    });
    console.log(device, JSON.stringify({ rest, minimum: Math.min(...gaps.map(g => g.gap)), collisions: gaps.filter(g => g.gap <= 0) }));
    expect.soft(gaps.filter(g => g.gap <= 0), device).toEqual([]);
    for (const [seat, home] of rest.cards.entries()) {
      const path = frames.flatMap(f => f.cards[seat] ? [f.cards[seat].y] : []);
      expect(path[0]).toBeGreaterThan(home.y);
      expect(path).toEqual([...path].sort((a, b) => b - a));
    }
  }
}, RIDES_REAL_LOOP_MS);
