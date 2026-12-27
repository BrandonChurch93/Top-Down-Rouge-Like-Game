// 044 §1: a correct turn in the schedule does not mean the title still
// owns rays after the entrance. Use 15000's app-loop boundaries and read
// the actual meshes handed to the screen painter, not a second show.
import type { Container, Mesh } from 'pixi.js';
import { HAND_DEPTHS } from '../../src/ui/hand-moment';
import { levelUpRays, levelUpSweep, type Flashing, type Lights } from '../../src/world/effects/levelup';
import type { Composed } from '../../src/ui/compose';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import { ticksOf } from '../../src/sim/contract/index';
import { settingNumber } from '../../src/data/index';
import { words } from '../../src/ui/words';
import '../ui/fit/limit-loop';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Rect } from '../../src/ui/window-rule';
import { handLimit } from './helpers';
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
const period = ticksOf(settingNumber('level_up_rays_turn_s'));

for (const [steering, flashing] of [[false, 'on'], [true, 'on'], [false, 'reduced'], [true, 'off']] as const) {
  it('turning rays: ' + (steering ? 'steering' : 'standing') + ', Flashing ' + flashing,
    () => ride(steering, flashing), RIDES_REAL_LOOP_MS);
}

async function ride(steering: boolean, flashing: Flashing) {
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
  const frame = (ticks = 1) => {
    const count = sink.renders;
    next(time += ticks * (1000 / 60 + 0.000001));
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
  c.setReduceMotion('off');
  game.setFlashing(flashing);
  await saves.retry();
  await game.draw();
  frame();
  tap('menu.title.ride');

  const moves = [[10, 269, 311], [172, 117, 376], [220, 149, 226], [229, 93, 313], [345, 250, 274]];
  let cursor = 0, last: Point = [178, 311], homes: number[][] = [];
  for (let i = 0; i < handLimit(); i++) {
    if (c.asking() || game.world().entering) await game.draw();
    frame();
    const s = c.state();
    if (!s) continue;
    if (s.run.overlay?.kind === 'hand' || s.run.end) break;
    const t = s.clock.tick;
    // The steering lesson is already a live ride. Only the rack sample needs HUD.
    if (c.screen().id === 'hud') homes = rack();
    if (!steering) continue;
    if (t === 8 && !game.stick().middle) send('pointerdown', last);
    const move = moves[cursor];
    if (move && t === move[0]) {
      last = [move[1], move[2]];
      send('pointermove', last);
      cursor++;
    }
  }
  const state = c.state()!, hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('Missing earned H1 at T' + state.clock.tick);
  const picks = () => c.replay()!.inputs.filter(x => x.type === 'pick' || x.type === 'skip' || x.type === 'reroll');
  const pair = [FIRST_CARD, CARD_TOOLS];
  const seen = () => [c.ui().lessonsSeen ?? [], saves.account().first_ride].map(a => a.filter(k => pair.includes(k)));
  const tick = state.clock.tick, charges = { ...state.charges };
  expect([hand.handNo, hand.op, hand.cards[0].item, homes.length, c.options().reduceMotion, c.flashing()])
    .toEqual([1, 1, 'knight_lance', 12, false, flashing]);
  expect([cursor, !!game.stick().middle]).toEqual([steering ? moves.length : 0, steering]);
  console.info('Earned H1', tick, flashing, cursor);

  const { lightsArrays } = await import('../../src/app/level-up-show');
  const { behindWords, words: title, overWords } = HAND_DEPTHS;
  const mesh = (depth: string, name: string) => sink.guests.get(depth)!.children.find(i => i.label === name) as Mesh;
  const rays = mesh(behindWords, 'rays'), sweep = mesh(overWords, 'sweep');
  function checkMesh(label: string, actual: Mesh, lights: Lights | null) {
    expect(actual.visible, label).toBe(lights !== null);
    if (!lights) return;
    const expected = lightsArrays(lights);
    for (const key of ['positions', 'uvs', 'indices'] as const) {
      const values = actual.geometry[key];
      expect(values.length === expected[key].length && values.every((v, i) => v === expected[key][i]),
        label + ': ' + key).toBe(true);
    }
  }

  let home: number[] | undefined;
  function settled(label: string, since: number) {
    const m = c.ui().handMoment!, stage = m.stage.words;
    const { lights, depths } = game.handShow();
    const letters = page().items.filter(i => i.kind === 'text' && i.alpha > 0 && i.text === words('run.card.title'));
    expect(letters, label).toHaveLength(stage ? 1 : 0);
    expect([lights.sparks, lights.ring], label).toEqual([false, false]);
    if (!stage) {
      expect([m.parts.rays, m.parts.raysTurn, lights.rays, rays.visible, lights.sweep, sweep.visible], label)
        .toEqual([null, null, false, false, false, false]);
      return;
    }
    const turn = (since % period) / period;
    expect([m.parts.rays, m.parts.raysTurn, stage.scale, stage.fall], label).toEqual(['turning', turn, 1, 1]);
    expect(letters[0].alpha, label).toBeCloseTo(stage.light);
    expect(lights.rays, label + ': lit words require turning rays').toBe(true);
    const one = (name: string) => {
      const marks = depths.filter(d => d.name === name);
      expect(marks, label).toHaveLength(1);
      return marks[0];
    };
    const under = one(behindWords), own = one(title), above = one(overWords);
    expect([under.at, above.at, under.to - under.from, above.to - above.from], label)
      .toEqual([own.from, own.to, 0, 0]);
    expect(page().items.slice(own.from, own.to), label).toEqual(letters);
    home ??= box(own.rect);
    expect(box(own.rect), label).toEqual(home);
    const [x, y, w, h] = home;
    checkMesh(label + ' fan', rays, levelUpRays('turning', turn, stage.light, { x, y, w, h }));
    // Never replay the entrance sweep. Reduced and off keep the steady
    // highlight instead; it fades on the same letters as the turning fan.
    checkMesh(label + ' letters', sweep, levelUpSweep(null, stage.light, { x, y, w, h }, flashing));
  }

  let since = 0;
  for (; since < 48; since++) {
    const m = c.ui().handMoment!;
    expect(m).toMatchObject({ name: 'entrance', step: since });
    expect(rays.visible).toBe((m.stage.words?.fall ?? 0) > 0);
    if (since === 47) settled('E47', since);
    frame();
  }
  expect(home).toBeDefined();
  for (let step = 0; step < 32; step++, since++) {
    expect([c.ui().handMoment?.name, !!game.stick().middle, state.clock.tick, state.stats.cards, seen(), picks()])
      .toEqual(['rest', steering, tick, 0, [[], []], []]);
    expect(rack()).toEqual(homes);
    expect(pieces('bar.xp.track')).toHaveLength(1);
    expect(c.ui().handMoment?.stage.words?.light).toBe(1);
    settled('R' + step, since);
    frame();
  }
  if (steering) {
    send('pointerup', last);
    frame();
    expect(game.stick().middle).toBeNull();
    settled('released', ++since);
  }
  tap('card:0');
  frame();
  for (let step = 0; step < 24; step++) {
    const m = c.ui().handMoment!;
    expect(m).toMatchObject({ name: 'choice', step, chosen: 0, by: 'pick', parts: { slotLit: false } });
    expect(m.stage.words?.light ?? 0).toBeCloseTo(Math.max(0, 1 - step / 12));
    expect([state.stats.cards, picks(), state.charges]).toEqual([0, [], charges]);
    settled('C' + step, ++since);
    frame();
  }
  expect([c.screen().id, state.stats.cards, state.build.weapons[1]?.item, game.handShow().lights.rays])
    .toEqual(['hud', 1, 'knight_lance', false]);
  expect(picks()).toEqual([{ type: 'pick', position: 0, tick: expect.any(Number) }]);
  await saves.retry();
  expect(seen()).toEqual([[FIRST_CARD], [FIRST_CARD]]);
}
