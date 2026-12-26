// 037:6–7, 038, 056. The second deal must preserve even the newly occupied slot.
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';
import '../ui/fit/limit-loop';
import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { itemAddress } from '../../src/ui/item-art';
import { DIM_LAYER, type Composed } from '../../src/ui/compose';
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
const overlaps = (a: Rect, b: Rect) => a.x < b.x + b.width && a.x + a.width > b.x
  && a.y < b.y + b.height && a.y + a.height > b.y;
const readings = ['bar.health.track', 'icon.coin', 'icon.boss_skull', 'button.iconbox.pause'];
const rack = () => pieces('slot.hud').map(i => box(i.rect));
const strip = () => readings.map(part => pieces(part).map(i => box(i.rect)));

type Point = [number, number];
let destroy: (() => void) | undefined;
afterEach(() => {
  destroy?.();
  destroy = undefined;
  sink.shown = sink.rendered = null;
  vi.unstubAllGlobals();
});

it('keeps the earned portrait rack through second entrance and rest', async () => {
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

  let pointer = 0;
  function send(type: 'pointerdown' | 'pointermove' | 'pointerup', [clientX, clientY]: Point) {
    const down = type === 'pointerdown', up = type === 'pointerup';
    if (down) pointer++;
    const event = Object.assign(new Event(type, { cancelable: true }), {
      clientX, clientY, pointerId: pointer, pointerType: 'touch', isPrimary: true,
      button: down || up ? 0 : -1, buttons: up ? 0 : 1,
    });
    Object.defineProperty(event, 'timeStamp', { value: time + (up ? 11 : 1) });
    (down ? canvas : win).dispatchEvent(event);
  }
  async function reach(gate: number) {
    for (let i = 0; i < handLimit(); i++) {
      const s = c.state();
      if (s && s.run.gateTick >= gate) {
        expect(s.run.gateTick).toBe(gate);
        return;
      }
      if (c.asking() || game.world().entering) await game.draw();
      frame();
    }
    throw new Error('Did not reach gate ' + gate);
  }

  await game.draw();
  frame();
  send('pointerdown', [197, 746]);
  send('pointerup', [197, 746]);
  await reach(652);
  const s = c.state()!;
  expect([c.layout().family, c.window().touch, c.window().deviceScale, c.store.textSizePct(),
    s.clock.tick, c.ui().handMoment?.name]).toEqual(['upright_phone', true, 1, 100, 619, 'rest']);
  send('pointerdown', [197, 335]);
  send('pointerup', [197, 335]);
  const choice = ticksOf(settingNumber('level_up_choice_s'));
  for (let i = 0; i < choice; i++) {
    frame();
    expect(c.ui().handMoment).toMatchObject({ name: 'choice', step: i, chosen: 0 });
    expect([s.run.gateTick, s.clock.tick]).toEqual([652, 619]);
  }
  await reach(655);
  expect(s.build.weapons.map(w => [w.item, w.rank])).toEqual([['greatsword', 1], ['knight_lance', 1]]);
  send('pointerdown', [197, 682]);
  const orbit: Point[] = [[257, 700], [229, 734], [179, 742], [145, 714],
    [137, 664], [165, 630], [215, 622], [249, 650]];
  for (let i = 0; i < 21; i++) {
    await reach(i ? 676 + (i - 1) * 19 : 656);
    send('pointermove', orbit[i % orbit.length]!);
  }
  const equipment = () => ['greatsword', 'knight_lance'].map(key => page().items.flatMap(i =>
    i.kind !== 'text' && i.alpha > 0 && i.art?.address === itemAddress(key) ? [[...box(i.rect), i.alpha]] : []));
  const pins = () => ({ slots: rack(), strip: strip(), equipment: equipment() });
  await reach(1040);
  expect(c.screen().id).toBe('hud');
  const field = pins();
  expect(field.slots).toHaveLength(12);
  expect(new Set(field.slots.map(b => b.join(','))).size).toBe(12);
  expect(field.equipment.map(a => a.length)).toEqual([1, 1]);

  const cycle = ticksOf(settingNumber('level_up_input_opens_s'));
  const faults: Record<string, number[]> = {};
  const trace: unknown[] = [];
  for (let n = 0; n <= cycle + 12; n++) {
    frame();
    if (n === 0) send('pointerup', orbit[20 % orbit.length]!);
    const h = s.run.overlay, m = c.ui().handMoment;
    if (h?.kind !== 'hand' || !m) throw new Error('Lost the second deal at ' + n);
    expect([h.handNo, h.op, h.level, s.clock.tick]).toEqual([2, 1, 3, 1008]);
    if (n < cycle) expect(m).toMatchObject({ name: 'entrance', step: n, steps: cycle });
    else expect(m.name).toBe('rest');
    const { items, controls } = page();
    const dim = items.findIndex(i => i.kind === 'rect' && i[DIM_LAYER]);
    const shade = items[dim], now = pins();
    const under = items.slice(0, dim).flatMap(i =>
      i.kind === 'text' && i.alpha * i.color.alpha > 0 ? [clean(i.text)] : []);
    const check = (key: string, ok: boolean) => { if (!ok) (faults[key] ??= []).push(n); };
    check('positions', JSON.stringify(now) === JSON.stringify(field));
    check('dim', dim >= 0 && shade?.kind === 'rect' && shade.fill?.alpha === 1 - m.parts.field);
    check('lit slots', pieces('slot.hud').every(i => i.alpha === 1 && items.indexOf(i) > dim
      && inside(i.rect, c.layout().safe) && (!i.clip || inside(i.rect, i.clip))
      && !controls.some(t => !t.unseen && t.id.startsWith('card:') && overlaps(t.drawn, i.rect))));
    check('lit equipment', now.equipment.every((a, j) => a.length === 1 && items.some((i, k) =>
      k > dim && i.kind !== 'text' && i.alpha === 1 && i.art?.address === itemAddress(j ? 'knight_lance' : 'greatsword')
      && inside(i.rect, pieces('slot.hud')[j]!.rect))));
    check('readouts', readings.every(part => pieces(part).length === 1 && items.indexOf(pieces(part)[0]!) < dim));
    check('kills', under.includes(String(s.stats.kills)));
    check('pause', !controls.some(t => t.role === 'pause' && t.enabled));
    if ([0, cycle - 1, cycle, cycle + 12].includes(n)) trace.push({
      n, G: s.run.gateTick, unlock: h.inputFrom, names: h.cards.map(k => k.item), now, under, kills: s.stats.kills,
      chain: c.ui().handChain, open: c.ui().handOpen, lesson: c.ui().lesson?.device, focus: c.ui().handFocus,
      panel: pieces('panel.frame').map(i => box(i.rect)), cards: controls.filter(t =>
        !t.unseen && t.id.startsWith('card:')).map(t => box(t.drawn)),
    });
  }
  console.log(JSON.stringify({ field, trace, faults }));
  expect(c.replay()!.inputs.filter(i => i.type === 'pick')).toEqual([{ type: 'pick', position: 0, tick: 652 }]);
  expect(faults).toEqual({});
});
