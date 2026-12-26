// 037:4. A later earned deal must not shed a second New when the rows settle.
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';
import '../ui/fit/limit-loop';
import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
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

it('keeps one New per appearing face through the second upright deal and its rest', async () => {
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
  const overlaps = (a: Rect, b: Rect) => a.x < b.x + b.width && b.x < a.x + a.width
    && a.y < b.y + b.height && b.y < a.y + a.height;
  const cycle = ticksOf(settingNumber('level_up_input_opens_s'));
  const counts: number[][] = [];
  for (let n = 0; n <= cycle; n++) {
    if (n) frame();
    const m = c.ui().handMoment!;
    if (n < cycle) expect([m.name, m.step]).toEqual(['entrance', n]);
    else expect(m.name).toBe('rest');
    const faces = page().controls.filter(t => t.id.startsWith('card:') && !t.unseen);
    const labels = ink('run.card.badge_new');
    const visible = hand.cards.filter((_, i) => n > ticksOf(settingNumber('level_up_cards_from_s')
      + i * settingNumber('level_up_card_gap_s'))).length;
    expect(faces, 'appearing cards at ' + n).toHaveLength(visible);
    const row = faces.map(t => labels.filter(k => overlaps(k.rect, t.drawn)).length);
    expect(row.reduce((sum, count) => sum + count, 0)).toBe(labels.length);
    counts.push(row);
  }
  console.log('return labels', hand.cards.map(k => k.item), JSON.stringify(counts));
  expect(counts.at(-1)).toEqual([1, 1, 1]);
  expect(counts).toEqual(counts.map(row => row.map(() => 1)));
});
