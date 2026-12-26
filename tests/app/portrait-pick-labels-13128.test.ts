// 037:4,12. Rebinding the outgoing cards must not restore a second New.
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';
import '../ui/fit/limit-loop';
import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import type { Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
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

const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();
const page = () => sink.rendered!;
const ink = (key: string) => page().items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
  && i.sizePx > 0 && clean(i.text) === clean(words(key)) ? [i] : []);
let destroy: (() => void) | undefined;
afterEach(() => {
  destroy?.();
  destroy = undefined;
  sink.shown = sink.rendered = null;
  vi.unstubAllGlobals();
});

it('keeps one rim New per lit face until the second portrait pick pays out', async () => {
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
  type Point = readonly [number, number];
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
  function tap(id: string) {
    const r = page().controls.find(t => t.id === id && t.enabled && !t.unseen)!.hit;
    const p: Point = [Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2)];
    send('pointerdown', p);
    send('pointerup', p);
  }
  await game.draw();
  frame();
  tap('menu.title.ride');
  // Reproduce the field stroke in simulation time. Choice pictures don't advance T.
  const turns: Point[] = [[257, 700], [229, 734], [179, 742], [145, 714],
    [137, 664], [165, 630], [215, 622], [249, 650]];
  let picked = false, moves = 0, held = false;
  for (let i = 0; i < handLimit(); i++) {
    if (c.asking() || game.world().entering) await game.draw();
    frame();
    const s = c.state();
    if (!s) continue;
    const h = s.run.overlay;
    if (h?.kind === 'hand' && h.handNo === 2) break;
    if (!picked && h?.kind === 'hand' && c.ui().handMoment?.name === 'rest' && s.run.gateTick >= 652) {
      expect(h.cards[0]?.item).toBe('knight_lance');
      tap('card:0');
      picked = true;
    } else if (picked && !h && !held && s.clock.tick === 622) {
      send('pointerdown', [197, 682]);
      held = true;
    } else if (held && moves < 21 && s.clock.tick === (moves === 0 ? 623 : 624 + 19 * moves)) {
      send('pointermove', turns[moves % turns.length]!);
      moves++;
    }
  }
  const state = c.state()!, hand = state.run.overlay;
  if (hand?.kind !== 'hand' || hand.handNo !== 2 || !held) throw new Error('Missing earned return');
  send('pointerup', turns[(moves - 1) % turns.length]!);
  expect([moves, c.window().touch, c.window().deviceScale, c.layout().family, c.store.textSizePct(),
    c.ui().lesson?.device, hand.op, state.xp.handQueue.length]).toEqual([21, true, 1, 'upright_phone', 100, 'touch', 1, 0]);
  expect(hand.cards).toHaveLength(3);
  expect(hand.cards.every(k => k.item && k.isNew && !k.held)).toBe(true);
  const dealt = hand.cards;
  const ids = dealt.map(k => k.item!);
  expect(ids).toEqual(['censer', 'iron_bulwark', 'longbow']);
  const cycle = ticksOf(settingNumber('level_up_input_opens_s'));
  for (let n = 0; n < cycle + 12; n++) frame();
  expect(c.ui().handMoment?.name).toBe('rest');
  expect(state.run.gateTick).toBeGreaterThanOrEqual(hand.inputFrom);

  // A falling badge can cross a neighbouring row. Group by submitted frame
  // and printed name, then check that the one remaining New is on its pill,
  // not the duplicate rank inside the face. Count stray words globally too.
  const centredIn = (r: Rect, b: Rect) => r.x + r.width / 2 >= b.x && r.x + r.width / 2 < b.x + b.width
    && r.y + r.height / 2 >= b.y && r.y + r.height / 2 < b.y + b.height;
  const trace: unknown[] = [], faults: Record<string, number[]> = {};
  function observe(step: number, expected: number) {
    const { items } = page();
    const frames = items.flatMap((i, n) => i.kind !== 'text' && i.alpha > 0
      && (i.piece?.part === 'card.frame.gold' || i.piece?.part === 'card.frame.default') ? [n] : []);
    const fresh = ink('run.card.badge_new');
    const check = (key: string, ok: boolean) => { if (!ok) (faults[key] ??= []).push(step); };
    check('visible faces', frames.length === expected);
    check('total New', fresh.length === expected);
    const counts = frames.map((at, j) => {
      const face = items[at]!, group = items.slice(at, frames[j + 1] ?? items.length);
      const count = (word: string) => group.filter(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
        && i.sizePx > 0 && clean(i.text) === clean(word)).length;
      const own = fresh.filter(t => group.includes(t));
      const rim = own.filter(t => group.some(i => i.kind !== 'text' && i.alpha > 0
        && i.piece?.part === 'pill.dark.plain' && i.rect.y < face.rect.y
        && i.rect.y + i.rect.height > face.rect.y && centredIn(t.rect, i.rect)));
      check('name ' + j, count(nameOf(ids[j]!)) === 1);
      check('kind ' + j, count(words('run.card.badge_' + dealt[j]!.kind)) === 1);
      check('one New ' + j, own.length === 1);
      check('rim ' + j, rim.length === 1 && !rim[0]!.clip && rim[0]!.alpha === face.alpha);
      return [own.length, rim.length];
    });
    const mutations = ink('run.card.badge_mutation');
    check('Mutation on Longbow', mutations.length === (expected === 3 ? 1 : 0)
      && mutations.every(t => items.indexOf(t) > frames[2]!));
    trace.push([step, fresh.length, counts, mutations.length]);
  }

  observe(-2, 3);
  const target = page().controls.find(t => t.id === 'card:0' && !t.unseen && t.enabled)!.hit;
  const point: Point = [Math.round(target.x + target.width / 2), Math.round(target.y + target.height / 2)];
  send('pointerdown', point);
  frame();
  observe(-1, 3);
  const gate = state.run.gateTick, tick = state.clock.tick, taken = state.stats.cards;
  const weapons = () => state.build.weapons.map(w => [w.item, w.rank]);
  const picks = () => c.replay()!.inputs.filter(i => i.type === 'pick');
  const before = weapons(), prior = picks();
  expect(prior).toHaveLength(1);
  expect(before).toEqual([['greatsword', 1], ['knight_lance', 1]]);
  send('pointerup', point);
  const steps = ticksOf(settingNumber('level_up_choice_s'));
  const fall = ticksOf(settingNumber('level_up_choice_fall_s'));
  for (let n = 0; n < steps; n++) {
    frame();
    expect(c.ui().handMoment).toMatchObject({ name: 'choice', by: 'pick', chosen: 0, step: n, steps });
    expect([state.run.gateTick, state.clock.tick, state.stats.cards, weapons(), picks()])
      .toEqual([gate, tick, taken, before, prior]);
    observe(n, n < fall ? 3 : 1);
  }
  frame();
  console.log(JSON.stringify({ ids, point, gate, tick, fall, steps, trace, faults, picks: picks(), weapons: weapons() }));
  expect([c.screen().id, state.run.overlay, state.stats.cards, weapons(), picks(), ink('run.card.badge_new').length])
    .toEqual(['hud', null, taken + 1, [...before, [ids[0], 1]], [...prior, { type: 'pick', position: 0, tick: gate }], 0]);
  expect(faults).toEqual({});
});
