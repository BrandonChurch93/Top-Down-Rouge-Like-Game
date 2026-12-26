// Y12433: at 150% a cancelled Reroll reflowed the same instruction without a
// caption ever being submitted. The mixed 125% case and the paid swap don't
// compare those lanes. Model the browser's pointer order; Node events are not
// trusted DOM input. Check submissions, not an intermediate compose or pixels.
import '../ui/fit/limit-loop';
import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';
import { firstHandLesson } from '../../src/ui/binders/first-hand-lesson';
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
const apart = (a: Rect, b: Rect) => a.x + a.width <= b.x || b.x + b.width <= a.x
  || a.y + a.height <= b.y || b.y + b.height <= a.y;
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
  const frame = () => {
    const count = sink.renders;
    next(time += 16.667);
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

it('150% touch: cancelling Reroll between draws keeps the resting lesson in its lane', async () => {
  const { frame, send, centre, c, ready, clocks, record, state } = await firstRest();
  const safe = c.layout().safe;
  const initial = firstLane(safe);
  // Sample an already settled hand, then the very next submission and its
  // successors. No fixed tick, absolute plate coordinate or animation speed.
  for (let i = 0; i < 3; i++) frame();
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
  const at = centre(reroll), clock = clocks(), renders = sink.renders;
  const hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('No eligible Reroll');
  console.log('before cancel', JSON.stringify({ ...clock, inputFrom: hand.inputFrom, at, before,
    deal: hand.cards.map(c => c.item), badges: cards.map(f => f.badges), charges: prior.charges }));
  send('pointerdown', at);
  send('pointercancel', at);
  expect([clocks(), sink.renders, record()]).toEqual([clock, renders, prior]);
  const lanes: string[] = [];
  for (let i = 0; i < 5; i++) {
    frame();
    const now = firstLane(safe);
    if (!i) console.log('first after cancel', JSON.stringify({ ...clocks(), ...now }));
    expect(ready(1)).toBe(true);
    expect(c.ui().handDetail ?? null).toBeNull();
    expect(ink(help)).toHaveLength(0);
    expect(ink(CARD_TOOLS)).toHaveLength(0);
    expect([record(), offered(), gear()]).toEqual([prior, cards, slots]);
    lanes.push(now.lane);
  }
  expect(lanes).toEqual(lanes.map(() => before.lane));
});

it('150% touch: a held Reroll can share the page with the lesson without spending', async () => {
  const { frame, send, centre, c, record, ready } = await firstRest();
  const at = centre(reroll), prior = record(), safe = c.layout().safe;
  send('pointerdown', at);
  for (let i = 0; i < ticksOf(settingNumber('level_up_long_press_s')) + 2; i++) frame();
  // A real caption can legitimately displace the instruction. Both must fit.
  const caption = readable(help, safe);
  const instruction = lesson(FIRST_CARD, safe);
  expect(apart(caption, instruction)).toBe(true);
  expect(record()).toEqual(prior);
  send('pointerup', at);
  frame();
  expect(ready(1)).toBe(true);
  expect(ink(help)).toHaveLength(0);
  lesson(FIRST_CARD, safe);
  expect(record()).toEqual(prior);
});

it('150% touch: the unprinted charges lesson waits for the next earned hand', async () => {
  const { c, game, frame, tap, send, credit, saves, state, ready } = await firstRest();
  lesson(FIRST_CARD, c.layout().safe);
  expect(ink(CARD_TOOLS)).toHaveLength(0);
  tap('card:0');
  for (let i = 0; i < handLimit() && c.screen().id !== 'hud'; i++) frame();
  await saves.retry();
  expect([c.screen().id, state.stats.cards, credit()]).toEqual(['hud', 1, [[FIRST_CARD], [FIRST_CARD]]]);
  // As in 11995, ride towards the nearest real gem with the floating stick.
  // No placed pickups, queued hands or written lesson flags.
  let at: Point = [256, 600];
  send('pointerdown', at);
  frame();
  const { middle, reachPx } = game.stick();
  if (!middle) throw new Error('No floating stick');
  for (let n = 0; n < handLimit() && !state.run.overlay && !state.run.end && !state.run.pause; n++) {
    let best = Infinity;
    at = [middle.x, middle.y];
    for (const gem of state.field.gems) {
      const dx = gem.pos.x - state.rider.pos.x, dy = gem.pos.y - state.rider.pos.y;
      const distance = Math.hypot(dx, dy);
      if (distance && distance < best) {
        best = distance;
        at = [middle.x + reachPx * dx / best, middle.y + reachPx * dy / best];
      }
    }
    send('pointermove', at);
    frame();
  }
  send('pointerup', at);
  for (let i = 0; i < handLimit() && !ready(2) && !state.run.end && !state.run.pause; i++) frame();
  expect(ready(2)).toBe(true);
  expect(firstHandLesson(state, c.ui())?.keys).toEqual([CARD_TOOLS]);
  expect(ink(FIRST_CARD)).toHaveLength(0);
  lesson(CARD_TOOLS, c.layout().safe);
  expect(credit()).toEqual([[FIRST_CARD], [FIRST_CARD]]);
});
