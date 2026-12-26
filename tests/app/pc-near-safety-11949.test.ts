// 037: near the native HUD, check the actual key release as well as
// refusal outside the fit. Same external stage as pc-first-labels-11835.
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { handLimit, SEED } from './helpers';
import { bound } from '../../src/ui/bound';
import { firstArcadePick } from '../../src/ui/binders/g2/hand-arcade-wide';
import { HAND_STANDARD } from '../../src/ui/flow';
import { itemAddress } from '../../src/ui/item-art';
import { loadedLayout } from '../../src/ui/layouts';
import type { RunUiFacts } from '../../src/ui/run-moments';
import { pinnedRect, type Rect } from '../../src/ui/window-rule';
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

const inside = (r: Rect, b: Rect) => r.x >= b.x && r.y >= b.y
  && r.x + r.width <= b.x + b.width && r.y + r.height <= b.y + b.height;
for (const [width, height, pct, fits] of [
  [962, 540, 125, true], [960, 542, 150, true], [993, 558, 150, true],
  [963, 540, 125, false], [960, 543, 150, false],
  // Actual centre rounds to one, but the unrounded offset exceeds one.
  [964, 541, 125, false],
] as const) it('native fit and W2 boundary ' + width + 'x' + height + ' PC' + pct, async () => {
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: width, innerHeight: height, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: fine)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width, height, style: {}, clientWidth: width,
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
    win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code, repeat, shiftKey: false }));
  try {
    game.setTextSize(pct);
    await saves.retry();
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    key('Enter');
    key('Enter', 'keyup');
    for (let n = 0; n < handLimit(); n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      const h = c.state()?.run.overlay;
      if (h?.kind !== 'hand') continue;
      if (c.ui().handMoment?.name === 'rest' && c.state()!.run.gateTick >= h.inputFrom) break;
    }
    const state = c.state()!, layout = c.layout(), ui = c.ui() as RunUiFacts;
    expect([ui.handMoment?.name, ui.lesson?.device]).toEqual(['rest', 'keys']);
    const { id, moment } = HAND_STANDARD;
    const get = (m: string) => loadedLayout(id, m, 'computer', pct);
    const source = get(moment)!;
    const base = bound(id, source, state, ui, true, get, c.view(), c.flashing(), 'presenter', false);
    const project = (file = base, host = source) => firstArcadePick(file, layout, state, ui, host, pct);
    if (!fits) {
      expect(project()).toBeNull();
      return;
    }
    const fitted = project()!;
    const stock = structuredClone(base);
    for (const row of stock.elements.filter(e => e.role === 'row')) {
      const rank = row.children!.find(e => e.text_key === 'run.card.rank_new' && !e.hidden)!;
      rank.hidden = true;
    }
    expect(fitted).toEqual(stock);
    expect(project(base, structuredClone(source))).toBeNull();
    const moved = structuredClone(base);
    moved.elements.find(e => e.name === 'weapon slot 2')!.box![0] += 1;
    expect(project(moved)).toBeNull();
    const collision = structuredClone(base);
    const face = collision.elements.find(e => e.role === 'row')!;
    face.box![1] = collision.elements.find(e => e.name === 'relic slot 1')!.box![1];
    expect(project(collision)).toBeNull();

    const art = () => sink.rendered!.items.flatMap(i => i.kind !== 'text' && i.alpha > 0
      && i.art?.address === itemAddress('knight_lance') ? [i.rect] : []);
    const [x, y, w, h] = base.elements.find(e => e.name === 'weapon slot 2')!.box!;
    const home = pinnedRect(layout, { x, y, width: w, height: h }, 'top_left');
    key('Digit1');
    frame();
    const origin = art()[0]!;
    key('Digit1', 'keyup');
    for (let step = 0; step < 24; step++) {
      frame();
      expect(c.ui().handMoment).toMatchObject({ name: 'choice', step, chosen: 0 });
      expect(state.stats.cards).toBe(0);
      const cue = art().at(-1)!;
      if (step === 8) {
        expect(art()).toHaveLength(2);
        expect(cue.x).toBeCloseTo(origin.x, 9);
        expect(cue.y).toBeCloseTo(origin.y, 9);
      }
      if (step === 23) expect(inside(cue, home)).toBe(true);
    }
    const settled = art().at(-1)!;
    frame();
    expect(art()).toEqual([settled]);
    expect([state.stats.cards, state.build.weapons.map(k => k.item)]).toEqual([1, ['greatsword', 'knight_lance']]);
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
