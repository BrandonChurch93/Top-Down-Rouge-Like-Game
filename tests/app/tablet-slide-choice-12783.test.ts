// Y12740: a slipped Reroll followed by a fresh selector tap. As in
// tablet-early-cancel-12530 the host captures only submitted pictures.
import { itemAddress } from '../../src/ui/item-art';
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/ticks';
import '../ui/fit/limit-loop';
import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { PANE } from '../../src/ui/binders/hand-detail';
import { CARD_TOOLS, FIRST_CARD } from '../../src/ui/binders/teach_captions';
import type { Composed } from '../../src/ui/compose';
import type { Rect } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { handLimit } from './helpers';

// Same external stage, art and browser boundaries as tablet-key-seats-12363.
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

const reroll = 'run.card.tool_reroll';
const help = 'run.card.help_reroll';
const pair = [FIRST_CARD, CARD_TOOLS];
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();
const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const page = () => sink.rendered!;
const ink = (key: string) => page().items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
  && i.sizePx > 0 && clean(i.text) === clean(words(key)) ? [i] : []);
const pieces = (part: string) => page().items.flatMap(i =>
  i.kind !== 'text' && i.alpha > 0 && i.piece?.part === part ? [i] : []);

type Point = [number, number];
let destroy: (() => void) | undefined;
afterEach(() => {
  destroy?.();
  destroy = undefined;
  sink.shown = sink.rendered = null;
  vi.unstubAllGlobals();
});

it.each([false, true])('one New per tablet face through the post-slide Lance choice (caps: %s)', async readCaps => {
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 1024, innerHeight: 768, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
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
  const frame = (ticks = 1, ms = ticks * 16.667) => {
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
  const ready = (number: number) => {
    const state = c.state(), h = state?.run.overlay;
    return state && h?.kind === 'hand' && h.handNo === number && c.ui().handMoment?.name === 'rest'
      && state.run.gateTick >= h.inputFrom;
  };
  // Approach the first earned hand on the live clock. Sample the same
  // 50 ms triplets as the tablet, including repeated and skipped steps.
  while ((c.state()?.run.gateTick ?? 0) < 620 && time < handLimit() * 17) {
    if (c.asking() || game.world().entering) await game.draw();
    frame();
  }
  const state = c.state()!;
  expect(state.run.gateTick).toBe(620);
  const before = structuredClone(state.charges);
  const actions = () => c.replay()!.inputs.filter(i => i.type === 'pick' || i.type === 'reroll');
  const launch = ticksOf(settingNumber('level_up_choice_fly_from_s'));
  const fall = ticksOf(settingNumber('level_up_choice_fall_s'));
  const lance = itemAddress('knight_lance');
  const art = () => page().items.flatMap(i => i.kind !== 'text' && i.alpha > 0 && i.art?.address === lance ? [i] : []);
  const trace: number[] = [], frames: number[][] = [];
  const faults: string[] = [];
  let picture = 0, reads = 0;
  function submit() {
    const count = sink.renders;
    const index = picture++;
    frame(1, index === 0 ? 16.667 : [17, 17, 16][index % 3]!);
    expect(sink.renders).toBe(count + 1);
    const m = c.ui().handMoment;
    if (!m) return;
    const gate = state.run.gateTick;
    const labels = ink('run.card.badge_new');
    const badges = pieces('ribbon.card');
    const rims = labels.filter(i => badges.some(b => inside(i.rect, b.rect)));
    const slots = pieces('slot.hud');
    if (m.name === 'rest') {
      trace.push(gate);
      expect([ink(FIRST_CARD).length, ink(CARD_TOOLS).length, ink(help).length, labels.length]).toEqual([1, 0, 0, 4]);
    }
    if (m.name === 'choice') {
      const step = m.step!;
      const faces = step < fall ? 4 : 2;
      const pips = pieces('pips').filter(p => !slots.some(s => inside(p.rect, s.rect)));
      const icons = art();
      frames.push([step, labels.length, rims.length, pips.length, icons.length]);
      if (labels.length !== faces || rims.length !== faces) faults.push(step + ': ' + labels.length + ' New, ' + rims.length + ' on rims');
      expect([m.by, m.chosen, gate, state.clock.tick, slots.length, actions()]).toEqual(['pick', 0, 658, 621, 12, []]);
      expect(pips.length).toBe(faces * settingNumber('rank_cap'));
      expect(icons.length).toBe(2 + Number(step >= launch));
      if (step === m.steps! - 1) expect(icons.some(i => i.alpha === 1 && inside(i.rect, slots[1]!.rect))).toBe(true);
    }
    // Exactly one lookup after the submitted hand, never on a pointer event.
    if (readCaps) {
      expect(game.capsShown()).toEqual([]);
      reads++;
      expect(sink.renders).toBe(count + 1);
    }
  }
  for (let i = 0; i < handLimit() && !ready(1); i++) submit();
  const h = state.run.overlay;
  if (h?.kind !== 'hand') throw new Error('First deal not reached');
  expect([state.meta.seed, state.clock.tick, state.stats.kills, h.level, h.op, h.cards.map(x => x.item)])
    .toEqual([20261202, 621, 18, 2, 1, ['knight_lance', 'blight_curse', 'relic_trolls_heart']]);
  const hit = ([x, y]: Point) => page().controls.filter(t => !t.unseen && t.enabled && x >= t.hit.x
    && y >= t.hit.y && x < t.hit.x + t.hit.width && y < t.hit.y + t.hit.height).map(t => t.id);
  const tool: Point = [386, 697], off: Point = [386, 592], pick: Point = [264, 347];
  const pictures = (n: number) => { for (let i = 0; i < n; i++) submit(); };
  pictures(3);
  expect(hit(tool)).toEqual([reroll]);
  const start = time;
  send('pointerdown', tool, start);
  pictures(4);
  expect(hit(off)).not.toContain(reroll);
  send('pointermove', off, start + 67);
  pictures(3);
  send('pointerup', off, start + 117);
  pictures(5);
  expect([state.charges, actions(), hit(pick), c.ui().handDetail ?? null]).toEqual([before, [], ['card:0'], null]);
  const fresh = time;
  send('pointerdown', pick, fresh);
  submit();
  send('pointerup', pick, fresh + 17);
  for (let i = 0; i < handLimit() && c.screen().id !== 'hud'; i++) submit();
  await saves.retry();
  const slot = pieces('slot.hud')[1]!.rect;
  const credit = saves.account().first_ride.filter(k => pair.includes(k));
  console.log('slide choice', JSON.stringify({ readCaps, reads, trace, frames, credit, actions: actions(), faults }));
  expect(trace).toEqual([642, 643, 643, 645, 646, 646, 648, 649, 649, 651, 652, 652, 654, 655, 655, 657, 658, 658]);
  expect(frames.map(f => f[0])).toEqual([1, 2, 2, 4, 5, 5, 7, 8, 8, 10, 11, 11, 13, 14, 14, 16, 17, 17, 19, 20, 20, 22, 23, 23]);
  expect([c.screen().id, state.stats.cards, state.charges, actions(), credit, state.build.weapons.map(w => [w.item, w.rank])])
    .toEqual(['hud', 1, before, [{ type: 'pick', position: 0, tick: 658 }], [FIRST_CARD], [['greatsword', 1], ['knight_lance', 1]]]);
  expect(art()).toHaveLength(1);
  expect(inside(art()[0]!.rect, slot)).toBe(true);
  expect(faults).toEqual([]);
});
