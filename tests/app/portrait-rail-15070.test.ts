// The deal tests pin card motion and the terminal rail. They do not check the
// parchment under each moving effect or mount line before and after a pick.
import showcase from '../../config/showcase.json';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';
import '../ui/fit/limit-loop';
import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import type { Composed } from '../../src/ui/compose';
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

const page = () => sink.rendered!;
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();
type Point = [number, number];
let destroy: (() => void) | undefined;
afterEach(() => {
  destroy?.();
  destroy = undefined;
  sink.shown = sink.rendered = null;
  vi.unstubAllGlobals();
});

const dpr = 3;
const at = (id: string): Point => {
  const r = page().controls.find(t => t.id === id && !t.unseen)?.hit;
  if (!r) throw new Error('Missing submitted target ' + id);
  return [(r.x + r.width / 2) / dpr, (r.y + r.height / 2) / dpr];
};

const bottom = (r: Rect) => r.y + r.height;
type Shot = { id: string; page: Composed; visible: boolean[] };

const picks: [number, boolean][] = [[0, false], [1, false], [2, false], [0, true]];
it.each(picks)(
  'portrait rail backs every lit line through entrance and pick %i (calm: %s)', ride, RIDES_REAL_LOOP_MS);

async function ride(position: number, reduced: boolean) {
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 393, innerHeight: 852, devicePixelRatio: dpr,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: 393 * dpr, height: 852 * dpr, style: {}, clientWidth: 393,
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
  const shots: Shot[] = [];
  const entrance = ticksOf(settingNumber(reduced ? 'level_up_reduce_motion_input_opens_s' : 'level_up_input_opens_s'));
  const choice = ticksOf(settingNumber('level_up_choice_s'));
  function record(id: string) {
    const m = c.ui().handMoment!;
    shots.push({ id, page: page(), visible: m.parts.cards.map(k => k.light > 0 && k.rise > 0 && k.fall < 1) });
  }
  tap('menu.title.ride');
  for (let i = 0; i < handLimit(); i++) {
    if (c.asking() || game.world().entering) await game.draw();
    frame();
    const m = c.ui().handMoment;
    if (m?.name === 'rest') break;
    if (m?.name === 'entrance') record('E' + m.step);
  }
  expect(shots.map(s => s.id)).toEqual(Array.from({ length: entrance }, (_, i) => 'E' + i));
  const state = c.state()!, offers = captureHandFaces(state);
  expect([c.layout().family, c.layout().pxPerUnit, c.store.textSizePct(), c.ui().handMoment?.name, offers.length])
    .toEqual(['upright_phone', dpr, 100, 'rest', 3]);
  const readings = offers.map(o => [o.effect, ...(o.mount ? [o.mount.gains] : [])]
    .map(l => clean(words(l.key, l.vars))));
  expect(readings.map(a => a.length)).toEqual([2, 2, 1]);
  record('rest');
  tap('card:' + position);
  for (let i = 0; i < choice; i++) {
    frame();
    expect(c.ui().handMoment).toMatchObject({ name: 'choice', step: i, chosen: position, by: 'pick' });
    record('C' + i);
  }
  frame();
  expect([c.screen().id, state.stats.cards]).toEqual(['hud', 1]);
  expect(c.replay()!.inputs.filter(i => i.type === 'pick')).toEqual([{ type: 'pick', position, tick: expect.any(Number) }]);

  const rails = (p: Composed) => p.items.flatMap(i =>
    i.kind !== 'text' && i.piece?.part === 'floor.parchment' && i.alpha > 0 ? [i] : []);
  const home = rails(shots[entrance].page)[0].rect;
  const misses: string[] = [];
  let clearance = Infinity, least = Infinity;
  for (const { id, page: p, visible } of shots) {
    const paper = rails(p);
    expect(paper.length, id).toBe(visible.some(Boolean) ? 1 : 0);
    const rail = paper[0];
    if (rail) {
      expect(rail.clip, id).toBeUndefined();
      expect(rail.rect, id).toMatchObject({ x: home.x, width: home.width, y: home.y });
      for (const item of p.items) if (item.kind === 'rect' && item.alpha > 0 &&
          (item.piece?.part.startsWith('badge.count') || item.piece?.part.startsWith('button.round.')))
        clearance = Math.min(clearance, item.rect.y - bottom(rail.rect));
      if (reduced || id === 'C0' || id === 'E' + (entrance - 1)) expect(rail.rect, id).toEqual(home);
    }
    for (const [i, lines] of readings.entries()) for (const line of lines) {
      const ink = p.items.flatMap(v => v.kind === 'text' && v.alpha * v.color.alpha > 0
        && clean((v.told ?? [v.text]).join(' ')) === line ? [v] : []);
      expect(ink.length, id + ' ' + line).toBe(visible[i] ? 1 : 0);
      for (const v of ink) {
        expect(p.items.indexOf(v), id).toBeGreaterThan(p.items.indexOf(rail));
        expect(v.clip, id).toBeUndefined();
        expect([v.sizePx, v.fit ?? 1, v.ends, v.fade], id).toEqual([12 * dpr, 1, undefined, undefined]);
        const r = v.rect, b = rail.rect;
        least = Math.min(least, bottom(b) - bottom(r));
        if (r.x < b.x || r.x + r.width > b.x + b.width || r.y < b.y || bottom(r) > bottom(b))
          misses.push(id + ' ' + line + ' bottom delta px ' + (bottom(r) - bottom(b)).toFixed(2));
      }
    }
  }
  console.info('portrait rail px', { position, reduced, home, least, clearance });
  expect(clearance).toBeGreaterThan(0);
  expect(misses).toEqual([]);
}
