// Follow tablet-slide-choice-12783 through the first earned pick. The clock
// and input are external; only a renderer submission may supply the picture.
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/ticks';
import '../ui/fit/limit-loop';
import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { PANE } from '../../src/ui/binders/hand-detail';
import type { Composed } from '../../src/ui/compose';
import { words } from '../../src/ui/words';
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

const page = () => sink.rendered!;
// The HUD owns another seal. Identify the heading's seal by its rest
// position so a stranded seal still counts even if its star disappears.
const visible = (part: string) => page().items.filter(i =>
  i.kind !== 'text' && i.alpha > 0 && i.piece?.part === part);
const title = () => page().items.flatMap(i => i.kind === 'text' && i.text === words('run.card.title')
  && i.alpha * i.color.alpha > 0 ? [i.alpha * i.color.alpha] : []);

type Point = [number, number];
let destroy: (() => void) | undefined;
afterEach(() => {
  destroy?.();
  destroy = undefined;
  sink.shown = sink.rendered = null;
  vi.unstubAllGlobals();
});

it.each([
  { cadence: true, calm: false },
  { cadence: false, calm: false },
  { cadence: false, calm: true },
])('the final heading leaves together (17/17/16: $cadence, reduced: $calm)', async ({ cadence, calm }) => {
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 1024, innerHeight: 768, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)'
      || (calm && q === '(prefers-reduced-motion: reduce)') }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: 1024, height: 768, style: {}, clientWidth: 1024,
    clientHeight: 768, isConnected: true, hidden: false, checkVisibility: () => true,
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
  const frame = (ms = 16.667) => {
    const count = sink.renders;
    next(time += ms);
    if (sink.renders === count || !sink.rendered || c.halted()) throw new Error('No live submission');
  };
  let pointer = 1;
  function send(type: 'pointerdown' | 'pointermove' | 'pointerup', [clientX, clientY]: Point, stamp?: number) {
    const down = type === 'pointerdown', move = type === 'pointermove';
    if (down) pointer++;
    const event = Object.assign(new Event(type, { cancelable: true }), {
      clientX, clientY, pointerId: pointer, pointerType: 'touch', isPrimary: true,
      button: down || type === 'pointerup' ? 0 : -1, buttons: down || move ? 1 : 0,
    });
    Object.defineProperty(event, 'timeStamp', { value: stamp ?? time + (down || move ? 1 : 11) });
    (down ? canvas : win).dispatchEvent(event);
    if (stamp !== undefined) {
      const kind = down ? 'touchstart' : move ? 'touchmove' : 'touchend';
      const touch = Object.assign(new Event(kind), { changedTouches: [{ clientX, clientY, identifier: pointer }] });
      Object.defineProperty(touch, 'timeStamp', { value: stamp });
      canvas.dispatchEvent(touch);
    }
    if (c.halted()) throw new Error('Halted on ' + type);
  }
  function centre(id: string): Point {
    const targets = page().controls.filter(t => t.id === id && t.name !== PANE && !t.unseen && t.enabled);
    if (targets.length !== 1) throw new Error('No unique enabled ' + id);
    const b = targets[0]!.hit;
    return [b.x + b.width / 2, b.y + b.height / 2];
  }
  function tap(id: string) {
    const p = centre(id);
    send('pointerdown', p);
    send('pointerup', p);
  }
  async function menu() {
    await game.draw();
    for (let n = 0; n < 3; n++) frame();
  }
  await menu();
  tap('settings');
  await menu();
  tap('menu.settings.group_display');
  await menu();
  // Drag the label gutter, not a slider. All subsequent targets are live hits.
  send('pointerdown', [398, 656]);
  for (let i = 1; i <= 8; i++) {
    frame();
    send('pointermove', [398, 656 - i * 45]);
  }
  frame();
  send('pointerup', [398, 296]);
  await menu();
  for (const pct of [125, 150]) {
    tap('setting:text_size_pct:more');
    await menu();
    expect(c.store.textSizePct()).toBe(pct);
  }
  tap('back');
  await menu();
  expect([c.layout().family, c.window().touch, c.window().deviceScale, c.store.textSizePct()])
    .toEqual(['ipad', true, 1, 150]);
  tap('menu.title.ride');
  const limit = handLimit();
  let index = 0;
  function submit() {
    const count = sink.renders;
    const i = index++;
    frame(cadence && i > 0 ? [17, 17, 16][i % 3]! : 16.667);
    expect(sink.renders).toBe(count + 1);
  }
  for (let n = 0; n < limit; n++) {
    if (c.asking() || game.world().entering) await game.draw();
    if ((c.state()?.run.gateTick ?? 0) < 620) frame();
    else submit();
    const state = c.state(), hand = state?.run.overlay;
    if (state && hand?.kind === 'hand' && state.run.gateTick >= hand.inputFrom
        && c.ui().handMoment?.name === 'rest') break;
  }
  const state = c.state()!, hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('No earned hand');
  expect([state.meta.seed, hand.handNo, hand.cards[0]?.item, c.options().reduceMotion])
    .toEqual([20261202, 1, 'knight_lance', calm]);
  const advance = (n: number) => { for (let i = 0; i < n; i++) submit(); };
  advance(3);
  const start = time;
  send('pointerdown', [386, 697], start);
  advance(4);
  send('pointermove', [386, 592], start + 67);
  advance(3);
  send('pointerup', [386, 592], start + 117);
  advance(5);
  expect([hand.op, state.charges.reroll, title()]).toEqual([1, 1, [1]]);
  const star = visible('seal.star.wax');
  expect(star).toHaveLength(1);
  const { x, y } = star[0]!.rect;
  const seals = () => visible('seal').filter(({ rect: r }) =>
    x >= r.x && x < r.x + r.width && y >= r.y && y < r.y + r.height);
  const trim = () => [...visible('header.plate'), ...visible('panel.crest'), ...seals(), ...visible('seal.star.wax')];
  expect([visible('header.plate').length, visible('panel.crest').length, seals().length]).toEqual([1, 2, 1]);
  const original = trim().map(i => i.alpha);
  const fresh = time;
  send('pointerdown', [264, 347], fresh);
  submit();
  send('pointerup', [264, 347], fresh + 17);

  // The triplet clock submits one more rest at the release gate before
  // advancing the pick. That picture must still carry the complete heading.
  if (cadence) {
    submit();
    expect([c.ui().handMoment?.name, state.run.gateTick, state.clock.tick, state.stats.cards])
      .toEqual(['rest', 658, 621, 0]);
    expect(title()).toEqual([1]);
    expect(trim().map(i => i.alpha)).toEqual(original);
  }

  const lift = ticksOf(settingNumber('level_up_choice_lift_from_s'));
  const steps = ticksOf(settingNumber('level_up_choice_s'));
  const seen: number[] = [], empty: number[] = [], wrong: number[] = [];
  for (let n = 0; n <= steps; n++) {
    submit();
    const m = c.ui().handMoment;
    if (!m) break;
    if (m.name !== 'choice' || m.step === null || m.chosen !== 0) throw new Error('Expected the Lance choice');
    const light = Math.max(0, 1 - m.step / lift);
    seen.push(m.step);
    expect(title()).toEqual(light ? [light] : []);
    expect(state.stats.cards).toBe(0);
    const alpha = trim().map(i => i.alpha);
    if (!light && alpha.length) empty.push(m.step);
    if (light && (alpha.length !== original.length || alpha.some((a, i) => Math.abs(a - original[i]! * light) > 1e-8)))
      wrong.push(m.step);
  }
  console.log('heading', JSON.stringify({ cadence, calm, seen, empty, wrong }));
  expect(seen).toEqual(cadence ? [1, 2, 2, 4, 5, 5, 7, 8, 8, 10, 11, 11, 13, 14, 14, 16, 17, 17, 19, 20, 20, 22, 23, 23]
    : Array.from({ length: steps }, (_, i) => i));
  expect([c.screen().id, title(), trim().length, state.stats.cards, state.build.weapons[1]?.item])
    .toEqual(['hud', [], 0, 1, 'knight_lance']);
  expect({ empty, wrong }).toEqual({ empty: [], wrong: [] });
});
