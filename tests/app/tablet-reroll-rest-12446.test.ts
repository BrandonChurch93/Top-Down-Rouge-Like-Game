// Y12455: unlike an entirely between-draw cancellation, the finger stays
// through a submitted rest and a later step. Neither submission has a caption.
// Use the same host boundaries as Y12446; observe the app, not DOM trust.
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

function readable(key: string, safe: Rect) {
  const lines = ink(key);
  expect(lines, key).toHaveLength(1);
  const line = lines[0]!;
  expect(clean(line.told?.join(' ') ?? line.text)).toBe(clean(words(key)));
  expect(inside(line.rect, safe) && (!line.clip || inside(line.rect, line.clip))).toBe(true);
  return line.rect;
}

function lesson(key: string, safe: Rect) {
  const text = readable(key, safe);
  const plates = pieces('plate.lesson').filter(p => inside(text, p.rect));
  expect(plates).toHaveLength(1);
  const plate = plates[0]!;
  expect(inside(plate.rect, safe) && (!plate.clip || inside(plate.rect, plate.clip))).toBe(true);
  return plate.rect;
}

function firstLane(safe: Rect) {
  const tip = lesson(FIRST_CARD, safe);
  const title = readable('run.card.title', safe);
  // The plate can be resized without changing its reading lane.
  const lane = tip.x >= title.x + title.width ? 'beside title'
    : tip.y >= title.y + title.height ? 'below title' : 'other';
  return { lane, tip: { ...tip }, title: { ...title } };
}

function offered() {
  const faces = page().controls.filter(t => !t.unseen && t.id.startsWith('card:') && t.name !== PANE);
  const labels = ink('run.card.badge_new');
  return faces.map(({ id, name, drawn: b }) => ({
    id, name, box: { ...b },
    // The duplicate in the open pane is not a fourth offer.
    badges: labels.filter(({ rect: r }) => r.x >= b.x && r.x + r.width <= b.x + b.width
      && r.y < b.y && r.y + r.height > b.y).length,
  }));
}

type Point = [number, number];
let destroy: (() => void) | undefined;
afterEach(() => {
  destroy?.();
  destroy = undefined;
  sink.shown = sink.rendered = null;
  vi.unstubAllGlobals();
});

async function firstRest() {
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
  const frame = (ticks = 1) => {
    const count = sink.renders;
    next(time += ticks * 16.667);
    if (sink.renders === count || !sink.rendered || c.halted()) throw new Error('No live submission');
  };
  let pointer = 1;
  function send(type: 'pointerdown' | 'pointermove' | 'pointerup' | 'pointercancel', [clientX, clientY]: Point) {
    const down = type === 'pointerdown', move = type === 'pointermove';
    if (down) pointer++;
    const event = Object.assign(new Event(type, { cancelable: type !== 'pointercancel' }), {
      clientX, clientY, pointerId: pointer, pointerType: 'touch', isPrimary: true,
      button: down || type === 'pointerup' ? 0 : -1, buttons: down || move ? 1 : 0,
    });
    Object.defineProperty(event, 'timeStamp', { value: time + (down || move ? 1 : 11) });
    (down ? canvas : win).dispatchEvent(event);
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
  send('pointerdown', [420, 630]);
  for (let i = 1; i <= 8; i++) {
    frame();
    send('pointermove', [420, 630 - i * 45]);
  }
  frame();
  send('pointerup', [420, 270]);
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
  for (let i = 0; i < handLimit() && !ready(1); i++) {
    if (c.asking() || game.world().entering) await game.draw();
    frame();
  }
  const state = c.state()!;
  if (!ready(1)) throw new Error('First eligible hand not reached');
  const clocks = () => ({ G: state.run.gateTick, T: state.clock.tick });
  const credit = () => [
    (c.ui().lessonsSeen ?? []).filter(k => pair.includes(k)),
    saves.account().first_ride.filter(k => pair.includes(k)),
  ];
  const record = () => {
    const hand = state.run.overlay;
    if (hand?.kind !== 'hand') throw new Error('Hand left');
    return structuredClone({
      hand: hand.handNo, op: hand.op, cards: hand.cards, open: c.ui().handOpen,
      weapons: state.build.weapons, relics: state.build.relics, awards: state.stats.cards,
      charges: state.charges, tick: state.clock.tick, credit: credit(),
      actions: c.replay()!.inputs.filter(i => i.type === 'pick' || i.type === 'reroll'),
    });
  };
  expect([c.ui().lesson?.device, credit(), record().actions]).toEqual(['touch', [[], []], []]);
  expect(record().charges.reroll).toBeGreaterThan(0);
  return { frame, send, centre, tap, game, c, saves, state, ready, clocks, credit, record };
}

it('150% touch: the lesson keeps its lane during a short Reroll press and after cancellation', async () => {
  const { frame, send, centre, c, ready, clocks, record, state } = await firstRest();
  const safe = c.layout().safe;
  const initial = firstLane(safe);
  // Replay the observed press on a settled hand. The timestamp selects
  // the input, not the expected lesson position or an animation duration.
  for (let i = 0; i < handLimit() && clocks().G < 674; i++) frame();
  const before = firstLane(safe), prior = record(), cards = offered();
  expect(before.lane).toBe(initial.lane);
  expect(cards.map(f => f.badges)).toEqual(prior.cards.map(card => Number(card.isNew)));
  const gear = () => pieces('slot.hud').map(({ rect }) => ({
    slot: { ...rect },
    art: page().items.flatMap(i => i.kind !== 'text' && i.alpha > 0 && i.art && inside(i.rect, rect)
      ? [i.art.address] : []),
    rank: pieces('pips').filter(i => inside(i.rect, rect)).map(i => i.piece?.state),
  }));
  const slots = gear();
  expect(slots).toHaveLength(12);
  expect(slots.flatMap(s => s.art)).toHaveLength(prior.weapons.length + prior.relics.length);
  expect(ink(CARD_TOOLS)).toHaveLength(0);
  expect(ink(help)).toHaveLength(0);
  const at = centre(reroll);
  const hand = state.run.overlay;
  if (hand?.kind !== 'hand' || !ready(1)) throw new Error('Reroll not ready');
  console.log('before press', JSON.stringify({ ...clocks(), inputFrom: hand.inputFrom, at, before }));
  const sample = (ticks = 1) => {
    frame(ticks);
    expect(ready(1)).toBe(true);
    expect(c.ui().handDetail ?? null).toBeNull();
    expect(ink(help)).toHaveLength(0);
    expect(ink(CARD_TOOLS)).toHaveLength(0);
    expect([record(), offered(), gear()]).toEqual([prior, cards, slots]);
    return { ...clocks(), ...firstLane(safe) };
  };
  send('pointerdown', at);
  const pressed = [sample(.9), sample(1.2)];
  const submitted = sink.renders;
  send('pointercancel', at);
  expect(sink.renders).toBe(submitted);
  const after = Array.from({ length: 40 }, () => sample());
  const moved = (frames: typeof pressed) => frames.filter(f => f.lane !== before.lane).length;
  console.log('short press', JSON.stringify({ pressed, first: after[0], last: after[after.length - 1],
    shiftedWhileDown: moved(pressed), shiftedAfter: moved(after) }));
  expect({ pressed: moved(pressed), after: moved(after) }).toEqual({ pressed: 0, after: 0 });
});
