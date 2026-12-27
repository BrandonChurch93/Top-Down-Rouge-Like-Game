// Compare live submissions, not the resting card layout. Only the renderer,
// world and DOM boundaries are replaced, as in pc-key-departure.
import styles from '../../src/data/ui/styles.json';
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

function sample() {
  const plates = ink().filter(i => i.piece?.part === 'plate.lesson').map(i => i.rect).sort((a, b) => a.y - b.y);
  const cards = ink().filter(i => i.piece?.part.startsWith('card.frame.')).map(i => i.rect).sort((a, b) => a.x - b.x);
  const tips = [FIRST_CARD, CARD_TOOLS].map((key, n) =>
    labels().filter(l => l.text === clean(words(key)) && plates[n] && inside(l.rect, plates[n])).length);
  return { plates, cards, tips };
}

async function entrance(mouse: boolean) {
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
      .toEqual(['computer', 1, 1, false, 100, 'face', false, views.hitFlashMostPerS.order[0], 1, 1, 'blight_curse']);
    const tick = state.clock.tick, frames = [];
    for (let step = 0; step < 48; step++) {
      expect(c.ui().handMoment).toMatchObject({ name: 'entrance', step, steps: 48 });
      frames.push(sample());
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

it('leaves both lessons clear of the rising first hand and its focus rim on Enter and mouse Ride', async () => {
  const keys = await entrance(false), mouse = await entrance(true);
  for (const [device, frames] of [['keys', keys], ['mouse', mouse]] as const) {
    const rest = frames.at(-1)!;
    expect(rest.cards).toHaveLength(3);
    expect(rest.plates).toHaveLength(2);
    const gaps = frames.flatMap(({ cards, plates, tips }, step) => {
      expect(plates).toEqual(rest.plates);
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
  expect(mouse).toEqual(keys);
}, RIDES_REAL_LOOP_MS);
