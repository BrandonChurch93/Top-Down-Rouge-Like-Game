// The H1 ray tests end at the first HUD. H2 has its own layout and needs
// an actually submitted entrance before the app will offer its fitted rest.
// Use 15181's external boundaries; keep the real clock, hand and light meshes.
import type { Container, Mesh } from 'pixi.js';
import { HAND_DEPTHS } from '../../src/ui/hand-moment';
import { levelUpRays } from '../../src/world/effects/levelup';
import type { Composed } from '../../src/ui/compose';
import { RIDES_REAL_LOOP_MS } from '../app/hand-head';
import { STEER_GRID, stepHz, ticksOf } from '../../src/sim/contract/index';
import { settingNumber } from '../../src/data/index';
import { words } from '../../src/ui/words';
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
const turn = ticksOf(settingNumber('level_up_rays_turn_s'));
const breath = ticksOf(settingNumber('level_up_pip_breath_s'));
const strike = ticksOf(settingNumber('level_up_sparks_from_s'));
const lessons = [FIRST_CARD, CARD_TOOLS];

for (const calm of [false, true]) {
  it('second sideways offer keeps ' + (calm ? 'still' : 'turning') + ' rays behind its title',
    () => ride(calm), RIDES_REAL_LOOP_MS);
}

async function ride(calm: boolean) {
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
  c.setReduceMotion(calm ? 'on' : 'off');
  await saves.retry();
  await game.draw();
  frame();
  tap('menu.title.ride');

  // Follow hand-transept-second: stand for H1, steer towards the nearest
  // gem after equipping Lance. No hand, lesson or award is injected.
  async function earn(n: number) {
    for (let i = 0; i < handLimit(); i++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      const s = c.state();
      if (!s) continue;
      if (s.run.end) break;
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
  const picks = () => c.replay()!.inputs.filter(i => i.type === 'pick').map(i => i.position);
  const seen = () => [c.ui().lessonsSeen ?? [], saves.account().first_ride].map(a => a.filter(k => lessons.includes(k)));
  const weapons = () => state.build.weapons.map(w => [w.item, w.rank]);
  const opening = ticksOf(settingNumber(calm ? 'level_up_reduce_motion_input_opens_s' : 'level_up_input_opens_s'));
  const choice = ticksOf(settingNumber('level_up_choice_s'));
  expect(first.cards[0].item).toBe('knight_lance');
  for (let i = 0; i < opening; i++) frame();
  expect([c.ui().handMoment?.name, game.handShow().lights.rays]).toEqual(['rest', true]);
  tap('card:0');
  for (let i = 0; i <= choice; i++) frame();
  await saves.retry();
  expect([c.screen().id, picks(), seen(), weapons()]).toEqual(['hud', [0], [[FIRST_CARD], [FIRST_CARD]],
    [['greatsword', 1], ['knight_lance', 1]]]);

  const second = await earn(2);
  const tick = state.clock.tick, charges = { ...state.charges };
  expect(second.cards.map(o => o.item)).toEqual(['censer', 'iron_bulwark', 'longbow']);
  const { lightsArrays } = await import('../../src/app/level-up-show');
  const { behindWords, words: title, overWords } = HAND_DEPTHS;
  const rays = sink.guests.get(behindWords)!.children.find(i => i.label === 'rays') as Mesh;
  let struck = false;
  for (let step = 0; step < opening; step++) {
    const m = c.ui().handMoment!;
    expect([m.name, m.step, state.clock.tick]).toEqual(['entrance', step, tick]);
    if (calm) expect([m.parts.sparks, game.handShow().lights.sparks]).toEqual([null, false]);
    else if (step === strike) expect(m.parts.sparks?.share).toBe(0);
    struck ||= game.handShow().lights.sparks;
    if (step === opening - 1) expect([game.handShow().lights.rays, rays.visible]).toEqual([true, true]);
    frame();
  }
  expect(struck).toBe(!calm);
  expect(state.run.gateTick).toBeGreaterThanOrEqual(second.inputFrom);

  const controls = () => page().controls.filter(t => t.enabled && !t.unseen)
    .map(t => ({ id: t.id, drawn: box(t.drawn), hit: box(t.hit) }));
  const targets = controls(), homes = rack();
  expect(targets.map(t => t.id).sort()).toEqual(['card:0', 'card:1', 'card:2',
    'run.card.tool_banish', 'run.card.tool_hold', 'run.card.tool_reroll', 'run.card.tool_skip']);
  expect(homes).toHaveLength(12);
  const read = () => page().items.flatMap(i => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0
    ? [(i.told ?? [i.text]).join(' ').replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim()] : []);
  const missing: number[] = [];
  for (let step = 0; step <= breath; step++) {
    if (step) frame();
    const m = c.ui().handMoment!, since = opening + step;
    expect([m.name, m.parts.rays, m.parts.raysTurn, m.parts.pipBreath]).toEqual(['rest',
      calm ? 'still' : 'turning', calm ? null : (since % turn) / turn, calm ? null : (since % breath) / breath]);
    expect([state.clock.tick, state.stats.cards, state.charges, picks(), seen()])
      .toEqual([tick, 1, charges, [0], [[FIRST_CARD], [FIRST_CARD]]]);
    expect(controls()).toEqual(targets);
    expect(rack()).toEqual(homes);
    expect(pieces('bar.xp.track')).toHaveLength(1);
    const ink = read();
    expect(lessons.map(k => ink.filter(s => s === words(k)).length)).toEqual([0, 1]);
    const letters = page().items.filter(i => i.kind === 'text' && i.alpha === 1 && i.text === words('run.card.title'));
    expect(letters).toHaveLength(1);
    const { lights, depths } = game.handShow();
    expect([lights.sparks, lights.ring]).toEqual([false, false]);
    // Finish the ride even on the old layout so a lost click or a changed
    // grant cannot masquerade as the missing rear layer.
    if (!lights.rays || !rays.visible) { missing.push(step); continue; }
    const marks = depths.filter(d => d.name === behindWords || d.name === title || d.name === overWords);
    expect(marks.map(d => d.name)).toEqual([behindWords, title, overWords]);
    const [rear, own, front] = marks;
    expect([rear.at, front.at, rear.to - rear.from, front.to - front.from]).toEqual([own.from, own.to, 0, 0]);
    expect(page().items.slice(own.from, own.to)).toEqual(letters);
    const { x, y, width: w, height: h } = own.rect;
    const expected = lightsArrays(levelUpRays(m.parts.rays, m.parts.raysTurn ?? null, 1, { x, y, w, h })!);
    for (const key of ['positions', 'uvs', 'indices'] as const) {
      const values = rays.geometry[key];
      expect(values.length === expected[key].length && values.every((v, i) => v === expected[key][i]), key).toBe(true);
    }
  }

  const target = point('card:2');
  send('pointerdown', target);
  frame();
  expect([c.ui().handMoment?.name, picks()]).toEqual(['rest', [0]]);
  send('pointerup', target);
  for (let step = 0; step < choice; step++) {
    frame();
    expect(c.ui().handMoment).toMatchObject({ name: 'choice', step, by: 'pick', chosen: 2 });
    expect([state.stats.cards, picks(), state.charges]).toEqual([1, [0], charges]);
    if (!step) { send('pointerdown', target); send('pointerup', target); }
  }
  frame();
  await saves.retry();
  expect([c.screen().id, state.stats.cards, picks(), seen(), game.handShow().lights.rays, rays.visible])
    .toEqual(['hud', 2, [0, 2], [lessons, lessons], false, false]);
  expect(weapons()).toEqual([['greatsword', 1], ['knight_lance', 1], ['longbow', 1]]);
  expect(missing, 'H2 rests with lit title but no submitted fan').toEqual([]);
}
