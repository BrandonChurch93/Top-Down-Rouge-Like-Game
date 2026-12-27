// 044 §§2,4: a running phase and a lit title do not prove a submitted
// halo. Use 15330's renderer boundary; measure the real pip mesh against
// the three actual rank stars, not the fixed HUD ranks or another show.
import type { Container, Mesh } from 'pixi.js';
import { HAND_DEPTHS } from '../../src/ui/hand-moment';
import { levelUpPip, type Flashing } from '../../src/world/effects/levelup';
import type { Composed } from '../../src/ui/compose';
import { RIDES_REAL_LOOP_MS } from '../app/hand-head';
import { STEER_GRID, stepHz, ticksOf } from '../../src/sim/contract/index';
import { settingNumber } from '../../src/data/index';
import './fit/limit-loop';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Rect } from '../../src/ui/window-rule';
import { handLimit } from '../app/helpers';
// Only render publishes a page; show alone is not a presentation.
const sink = vi.hoisted(() => ({
  renders: 0, shown: null as Composed | null, rendered: null as Composed | null,
  guests: new Map<string, Container>(),
}));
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
      guest(name: string, layer: Container) { sink.guests.set(name, layer); }
      ahead() {}
      move() {}
      show(page: Composed | null) { sink.shown = page; }
      destroy() {}
    },
  };
});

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
  sink.guests.clear();
  vi.unstubAllGlobals();
});
const centre = (r: Rect) => r.x + r.width / 2;

const rack = () => pieces('slot.hud').map(i => [...box(i.rect), i.alpha]);
const breath = ticksOf(settingNumber('level_up_pip_breath_s'));
const lessons = [FIRST_CARD, CARD_TOOLS];

for (const calm of [false, true]) for (const flashing of ['on', 'reduced', 'off'] as const) {
  it('submitted sideways pip halos: motion ' + (calm ? 'reduced' : 'full') + ', Flashing ' + flashing,
    () => ride(calm, flashing), RIDES_REAL_LOOP_MS);
}

async function ride(calm: boolean, flashing: Flashing) {
  const dpr = 3;
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 852, innerHeight: 393, devicePixelRatio: dpr,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: 852 * dpr, height: 393 * dpr, style: {}, clientWidth: 852,
    clientHeight: 393, isConnected: true, hidden: false, checkVisibility: () => true,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: win.innerWidth, height: win.innerHeight }) });
  let next!: FrameRequestCallback, time = 0;
  vi.stubGlobal('window', win);
  vi.stubGlobal('document', doc);
  vi.stubGlobal('getComputedStyle', () => ({ paddingLeft: '0px' }));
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
    next(time += 1000 / stepHz() + 0.000001);
    if (sink.renders === count || !sink.rendered || c.halted()) throw new Error('No live submission');
  };

  let pointer = 1;
  function send(type: 'pointerdown' | 'pointermove' | 'pointerup', [clientX, clientY]: Point) {
    const down = type === 'pointerdown', up = type === 'pointerup';
    if (down) pointer++;
    const event = Object.assign(new Event(type, { cancelable: true }), {
      clientX, clientY, pointerId: pointer, pointerType: 'touch',
      isPrimary: true,
      button: type === 'pointermove' ? -1 : 0, buttons: up ? 0 : 1,
    });
    Object.defineProperty(event, 'timeStamp', { value: time + (up ? 11 : 1) });
    (down ? canvas : win).dispatchEvent(event);
  }
  function point(id: string): Point {
    const hit = page().controls.find(t => t.id === id && t.enabled && !t.unseen)?.hit;
    if (!hit) throw new Error('No submitted target: ' + id);
    return [centre(hit) / dpr, (hit.y + hit.height / 2) / dpr];
  }
  const tap = (id: string) => {
    const p = point(id);
    send('pointerdown', p);
    send('pointerup', p);
  };
  game.setFlashing(flashing);
  c.setReduceMotion(calm ? 'on' : 'off');
  await saves.retry();
  await game.draw();
  frame();
  tap('menu.title.ride');

  const thumb: Point = [117, 310];
  // Hold a neutral steering contact through H1. Follow the nearest
  // gem after equipping Lance. No hand, lesson or award is injected.
  async function earn(n: number) {
    for (let i = 0; i < handLimit(); i++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      const s = c.state();
      if (!s) continue;
      if (s.run.end) break;
      if (n === 1 && s.clock.tick === 20) send('pointerdown', thumb);
      const h = s.run.overlay;
      if (h?.kind === 'hand') {
        if (n === 2) c.steer(0, 0);
        expect([h.handNo, h.op, c.ui().lesson?.device, c.options().reduceMotion, c.store.textSizePct()])
          .toEqual([n, 1, 'touch', calm, 100]);
        expect(s.run.gateTick).toBeLessThan(h.inputFrom);
        return h;
      }
      if (n === 2) {
        const p = s.rider.pos;
        const near = s.field.gems.map(g => ({ x: g.pos.x - p.x, y: g.pos.y - p.y }))
          .map(d => ({ ...d, r: Math.hypot(d.x, d.y) })).filter(d => d.r > 0).sort((a, b) => a.r - b.r)[0];
        if (near) c.steer(Math.round(near.x / near.r * STEER_GRID), Math.round(near.y / near.r * STEER_GRID));
        else c.steer(0, 0);
      }
    }
    throw new Error('Did not earn hand ' + n);
  }

  const first = await earn(1), state = c.state()!;
  const opening = ticksOf(settingNumber(calm ? 'level_up_reduce_motion_input_opens_s' : 'level_up_input_opens_s'));
  const choice = ticksOf(settingNumber('level_up_choice_s'));
  const { lightsArrays } = await import('../../src/app/level-up-show');
  const { behindPip, pip } = HAND_DEPTHS;
  const meshes = sink.guests.get(behindPip)!.children.filter(i => i.label === 'pip');
  expect(meshes).toHaveLength(1);
  const mesh = meshes[0] as Mesh;
  const misses: Record<string, number> = {};
  const controls = () => page().controls.filter(t => t.enabled && !t.unseen)
    .map(t => [t.id, box(t.drawn), box(t.hit)]);
  const picks = () => c.replay()!.inputs.filter(i => i.type === 'pick').map(i => i.position);
  const charges = { ...state.charges };
  expect([first.cards[0].item, c.flashing(), !!game.stick().middle])
    .toEqual(['knight_lance', calm && flashing === 'on' ? 'reduced' : flashing, true]);

  function check(label: string, since: number) {
    const { lights, depths } = game.handShow();
    const phase = calm ? null : (since % breath) / breath;
    expect(c.ui().handMoment!.parts.pipBreath).toBe(phase);
    const departure = label === 'C1' || label === 'C2';
    if (!departure) expect(lights.rays).toBe(true);
    const stars = pieces('pips').filter(i => i.piece?.state === 'star filled' && i.rect.y > canvas.height / 3)
      .sort((a, b) => a.rect.x - b.rect.x);
    if (departure) expect(stars.length).toBeGreaterThan(0);
    else expect(stars).toHaveLength(3);
    expect(mesh.visible).toBe(lights.pip);
    if (calm) { expect(lights.pip).toBe(false); return; }
    if (!lights.pip) { misses[label] = (misses[label] ?? 0) + 1; return; }
    const marks = depths.filter(d => d.name === pip), seats = depths.filter(d => d.name === behindPip);
    expect(marks.map(d => d.rect)).toEqual(stars.map(i => i.rect));
    expect(seats).toHaveLength(1);
    expect([seats[0].at, seats[0].from]).toEqual([marks[0].from, marks.at(-1)!.to]);
    // E already has its own paint. Only the new resting rows and their
    // carried departure follow the submitted alpha of each star.
    checkMesh(label, phase!, stars.map(i => ({ rect: i.rect, alpha: label.startsWith('E') ? 1 : i.alpha })));
  }

  function checkMesh(label: string, phase: number, stars: { rect: Rect; alpha: number }[]) {
    let vertex = 0, index = 0;
    for (const { rect: r, alpha } of stars) {
      const raw = levelUpPip(phase, { x: centre(r), y: r.y + r.height / 2, size: r.width }, flashing)!;
      const part = lightsArrays({ ...raw, strength: raw.strength.map(s => s * alpha) });
      const g = mesh.geometry;
      for (const key of ['positions', 'uvs'] as const)
        expect(part[key].every((v, i) => g[key][2 * vertex + i] === v), label + ' ' + key).toBe(true);
      expect(part.indices.every((v, i) => g.indices[index + i] === vertex + v)).toBe(true);
      vertex += part.positions.length / 2;
      index += part.indices.length;
    }
    expect([mesh.geometry.positions.length, mesh.geometry.indices.length]).toEqual([2 * vertex, index]);
  }

  for (const n of [1, 2]) {
    const hand = n === 1 ? first : await earn(2);
    const tick = state.clock.tick;
    for (let step = 0; step < opening; step++) {
      expect(c.ui().handMoment).toMatchObject({ name: 'entrance', step });
      if (step === opening - 1) check('E' + n, step);
      frame();
    }
    expect(state.run.gateTick).toBeGreaterThanOrEqual(hand.inputFrom);
    const homes = rack();
    expect(homes).toHaveLength(12);
    let active: ReturnType<typeof controls> | undefined;
    for (let step = 0; step <= breath; step++) {
      const held = n === 1 && step < breath / 2;
      if (n === 1 && step === breath / 2) send('pointerup', thumb);
      if (step) frame();
      expect([c.ui().handMoment?.name, !!game.stick().middle, state.clock.tick, state.stats.cards, state.charges])
        .toEqual(['rest', held, tick, n - 1, charges]);
      expect(rack()).toEqual(homes);
      if (held) expect(controls()).toEqual([]);
      else {
        active ??= controls();
        expect(active).toHaveLength(7);
        expect(controls()).toEqual(active);
      }
      check(held ? 'held' : 'H' + n, opening + step);
    }
    tap(n === 1 ? 'card:0' : 'card:2');
    let independent = false;
    for (let step = 0; step < choice; step++) {
      frame();
      expect(c.ui().handMoment).toMatchObject({ name: 'choice', step, by: 'pick', chosen: n === 1 ? 0 : 2 });
      expect([state.stats.cards, state.charges, picks()]).toEqual([n - 1, charges, n === 1 ? [] : [0]]);
      const { depths, lights } = game.handShow();
      const visible = depths.filter(d => d.name === pip && d.to > d.at);
      expect(mesh.visible).toBe(lights.pip);
      if (calm) expect(mesh.visible).toBe(false);
      expect(depths.filter(d => d.name === behindPip).length).toBeLessThanOrEqual(1);
      expect(visible.length).toBeLessThanOrEqual(3);
      if (!calm) {
        const levels = pieces('pips').filter(i => i.piece?.state === 'star filled' && i.rect.y > canvas.height / 3)
          .map(i => i.alpha);
        if (n === 2) {
          // Both neighbours leave together. The chosen star fades with
          // its card; no full-strength light may survive at its old seat.
          const fall = ticksOf(settingNumber('level_up_choice_fall_s'));
          expect(levels).toHaveLength(step < fall ? 3 : 1);
          expect(mesh.visible).toBe(true);
        }
        independent ||= new Set(levels).size > 1;
        check('C' + n, opening + breath + 1 + step);
      }
    }
    if (!calm) expect(independent).toBe(true);
    frame();
    await saves.retry();
    expect([c.screen().id, state.stats.cards, picks(), mesh.visible, state.charges])
      .toEqual(['hud', n, n === 1 ? [0] : [0, 2], false, charges]);
    expect(state.build.weapons[n]).toMatchObject({ item: n === 1 ? 'knight_lance' : 'longbow', rank: 1 });
    expect(saves.account().first_ride.filter(k => lessons.includes(k))).toEqual(lessons.slice(0, n));
  }
  expect(misses, 'submitted stars without halos').toEqual({});
}

it('keeps legacy full light and drops only a zero-light pip from a shared mesh', async () => {
  const { Container } = await import('pixi.js');
  const { levelUpShow, levelUpShown } = await import('../../src/app/level-up-show');
  const layers = { ring: new Container(), behindWords: new Container(), overWords: new Container(), behindPip: new Container() };
  const pip = { x: 32, y: 45, width: 12, height: 12 };
  const frame = { window: { width: 400, height: 200 }, knight: null, words: null, pip,
    flashing: 'on', reduceMotion: false, moment: { stage: { words: null },
      parts: { ring: null, sparks: null, rays: null, pipBreath: 0.25 } } };
  levelUpShow(layers, frame);
  const original = levelUpShown(layers).pip!;
  expect(original).toEqual(levelUpPip(0.25, { x: 38, y: 51, size: 12 }, 'on'));
  const pips = [pip, { ...pip, x: 96 }];
  const show = (pipLight: number[]) => {
    const current = { ...frame, pips, pipLight };
    levelUpShow(layers, current);
    return levelUpShown(layers).pip;
  };
  levelUpShow(layers, { ...frame, pips });
  const full = levelUpShown(layers).pip;
  expect(show([1, 1])).toEqual(full);
  expect(show([0, 0])).toBeNull();
  expect(show([1, 0])).toEqual(original);
  expect(show([0.25, 0])).toEqual({ ...original, strength: original.strength.map(s => s / 4) });
});
