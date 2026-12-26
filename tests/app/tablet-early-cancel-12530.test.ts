// Y12509: preserve the first armed lesson across a zero-step pressed
// submission, one later pressed submission and a browser cancellation.
// Same host boundaries as tablet-reroll-rest-12446; no DOM trust claim.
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
  const word = ink(FIRST_CARD)[0]!;
  return { lane, tip: { ...tip }, title: { ...title }, text: { ...word.rect },
    lines: word.told ?? [word.text], size: word.sizePx };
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

async function firstRest(readCaps: boolean, slide = false) {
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
  function send(type: 'pointerdown' | 'pointermove' | 'pointerup' | 'pointercancel', [clientX, clientY]: Point, stamp?: number) {
    const down = type === 'pointerdown', move = type === 'pointermove';
    if (down) pointer++;
    const event = Object.assign(new Event(type, { cancelable: type !== 'pointercancel' }), {
      clientX, clientY, pointerId: pointer, pointerType: 'touch', isPrimary: true,
      button: down || type === 'pointerup' ? 0 : -1, buttons: down || move ? 1 : 0,
    });
    Object.defineProperty(event, 'timeStamp', { value: stamp ?? time + (down || move ? 1 : 11) });
    (down ? canvas : win).dispatchEvent(event);
    if (stamp !== undefined) {
      const notify = (name: string) => {
        const notice = Object.assign(new Event(name), name === 'lostpointercapture'
          ? { pointerId: pointer, pointerType: 'touch', isPrimary: true, clientX, clientY }
          : { changedTouches: [{ clientX, clientY, identifier: pointer }] });
        Object.defineProperty(notice, 'timeStamp', { value: stamp });
        canvas.dispatchEvent(notice);
      };
      if (down) notify('touchstart');
      else if (type === 'pointercancel') { notify('lostpointercapture'); notify('touchcancel'); }
      console.log('contact', JSON.stringify({ type, pointer, clientX, clientY, stamp, buttons: event.buttons }));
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
    console.log('tap', id, p);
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
  // The witness counted consecutive submissions, not distinct gate ticks.
  // Phase the RAF samples around a tick boundary: +0.9,+1,+1.1 ticks
  // consume three ticks in three pictures. This reproduces duplicate and
  // double-step frames without advancing or writing either game clock.
  for (let i = 0; i < handLimit() && !ready(1) && (c.state()?.run.gateTick ?? 0) < 620; i++) {
    if (c.asking() || game.world().entering) await game.draw();
    frame();
  }
  // The page read capsShown last in every sample, even in the
  // non-advancing sample immediately following touchCancel. It calls
  // refresh, so keep actual submissions separate from these lookups.
  const sample = () => {
    if (!readCaps) return;
    const n = sink.renders;
    game.state();
    c.ui();
    game.screen();
    game.laid();
    game.layout();
    c.store.textSizePct();
    game.shownTexts();
    if (slide) game.drawn('plate.lesson');
    const caps = game.capsShown();
    if (n !== sink.renders || caps.length) throw new Error('Unexpected presentation or key caps');
  };
  let picture = 689;
  const submit = () => {
    const n = sink.renders;
    picture++;
    // Keep the ride cadence through G621. Then use the page's 50 ms
    // triplets, phased so the first move picture duplicates the last down.
    if (slide) frame(1, picture === 690 ? 16.667 : [17, 17, 16][picture % 3]!);
    else frame([.9, 1, 1.1][picture % 3]!);
    if (sink.renders !== n + 1) throw new Error('Expected one frame from the live loop');
    sample();
    return picture;
  };
  while (!ready(1) && picture < 760) submit();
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
  return { submit, sample, picture, send, centre, c, state, ready, clocks, record, saves, credit, now: () => time };
}

async function earlyCancel(readCaps: boolean) {
  const { submit, sample, picture, send, centre, c, state, ready, clocks, record } = await firstRest(readCaps);
  const safe = c.layout().safe;
  const slots = () => pieces('slot.hud').map(({ rect }) => ({ ...rect }));
  const observe = (p: number) => {
    if (!ready(1)) throw new Error('Left the armed rest');
    const items = page().items.map(i => JSON.stringify([i.kind, i.rect,
      i.kind === 'text' ? i.text : i.piece?.part]));
    const pane = page().controls.filter(t => t.name === PANE && !t.unseen).map(t => t.drawn);
    return { p, ...clocks(), lesson: firstLane(safe), items,
      offer: structuredClone({ record: record(), rows: offered(), pane, slots: slots(), device: c.ui().lesson?.device,
        help: ink(help).length, tools: ink(CARD_TOOLS).length, detail: c.ui().handDetail ?? null,
        badges: ink('run.card.badge_new').length }) };
  };
  const first = observe(picture);
  const before = observe(submit());
  const at = centre(reroll);
  const { rows, pane, badges, record: prior } = before.offer;
  console.log('armed', JSON.stringify({ readCaps, first: [first.p, first.G, first.T], p: before.p, ...clocks(), at,
    lesson: before.lesson, rows, pane, badges, items: before.items.length, charges: prior.charges,
    hp: state.rider.hp, cards: prior.cards.map(card => card.item) }));
  send('pointerdown', at, 40532.199999999255);
  const held = [observe(submit()), observe(submit())];
  const count = sink.renders;
  send('pointercancel', at, 41138.199999999255);
  sample();
  expect(sink.renders).toBe(count);
  const after = Array.from({ length: 40 }, () => observe(submit()));
  const trace = [first, before, ...held, ...after];
  const shifted = (f: typeof before) => f.lesson.lane !== before.lesson.lane;
  const changed = (f: typeof before) => f.items.flatMap((item, i) => before.items[i] === item ? [] : [i]);
  const divergence = [...held, ...after].find(shifted);
  const movement = { pressed: held.filter(shifted).length, after: after.filter(shifted).length };
  console.log('cancel', JSON.stringify({ readCaps, movement, beats: trace.map(f => [f.p, f.G, f.T]),
    changedHeld: held.map(changed), firstAfter: after[0]!.lesson, last: after[39]!.lesson,
    divergence: divergence && { p: divergence.p, G: divergence.G, delta: changed(divergence).map(i =>
      [i, before.items[i], divergence.items[i]]) } }));
  expect(trace.slice(0, 5).map(f => [f.p, f.G])).toEqual([[739, 642], [740, 644], [741, 644], [742, 645], [743, 647]]);
  expect(after[39]!.G).toBe(686);
  expect(first.lesson.lane).toBe(before.lesson.lane);
  expect(rows.map(f => f.badges)).toEqual(prior.cards.map(card => Number(card.isNew)));
  expect([rows.length, pane.length, badges, before.offer.slots.length]).toEqual([3, 1, 4, 12]);
  expect([before.offer.help, before.offer.tools, before.offer.detail]).toEqual([0, 0, null]);
  for (const f of trace) {
    expect(f.T).toBe(621);
    expect(f.offer).toEqual(before.offer);
  }
  expect(movement).toEqual({ pressed: 0, after: 0 });
}

it('early pure-touch Reroll cancellation keeps the armed lesson without intervening lookups',
  () => earlyCancel(false));
it('early pure-touch Reroll cancellation keeps the armed lesson across cap lookups between submissions',
  () => earlyCancel(true));

// Y12664: a move retires the tap, not the finger. The very next picture
// takes no step. Neither that picture nor lifting outside is a cancel.
it.each([false, true])('150% Reroll slide keeps the first lesson through a fresh Lance press (caps: %s)', async readCaps => {
  const { submit, send, c, state, ready, clocks, record, saves, credit, now } = await firstRest(readCaps, true);
  const safe = c.layout().safe, prior = record(), rows = offered();
  const start = firstLane(safe);
  const positions = [start];
  expect([state.meta.seed, start.lane, start.lines.length, rows[0]?.name]).toEqual([20261202, 'beside title', 2, 'card knight_lance']);
  const trace = [clocks().G], moved: number[] = [];
  function pictures(count: number) {
    for (let i = 0; i < count; i++) {
      submit();
      trace.push(clocks().G);
      const tip = firstLane(safe);
      positions.push(tip);
      if (tip.lane !== start.lane || tip.lines.length !== start.lines.length) moved.push(clocks().G);
      expect([ready(1), clocks().T, ink(CARD_TOOLS).length, ink(help).length, c.ui().handDetail ?? null])
        .toEqual([true, 621, 0, 0, null]);
      expect([record(), offered()]).toEqual([prior, rows]);
    }
  }
  const hit = ([x, y]: Point) => page().controls.filter(t => !t.unseen && t.enabled && x >= t.hit.x
    && y >= t.hit.y && x < t.hit.x + t.hit.width && y < t.hit.y + t.hit.height).map(t => t.id);
  const tool: Point = [386, 697], off: Point = [386, 592], lance: Point = [264, 348];
  pictures(3);
  expect(hit(tool)).toEqual([reroll]);
  const down = now();
  send('pointerdown', tool, down);
  pictures(4);
  expect(hit(off)).not.toContain(reroll);
  send('pointermove', off, down + 67);
  pictures(3);
  send('pointerup', off, down + 117);
  pictures(4);
  expect(hit(lance)).toEqual(['card:0']);
  const fresh = now();
  send('pointerdown', lance, fresh);
  pictures(3);
  send('pointerup', lance, fresh + 50);
  for (let n = 0; n < handLimit() && c.screen().id !== 'hud'; n++) submit();
  await saves.retry();
  const grant = [c.screen().id, state.run.overlay, state.stats.cards, state.charges, credit(),
    state.build.weapons.map(w => [w.item, w.rank]), c.replay()!.inputs.filter(i => i.type === 'pick' || i.type === 'reroll')];
  console.log('slide', JSON.stringify({ readCaps, trace, moved, positions, charges: prior.charges, grant }));
  expect(trace).toEqual([642, 643, 643, 645, 646, 646, 648, 649, 649, 651, 652, 652, 654, 655, 655, 657, 658, 658]);
  expect(grant)
    .toEqual(['hud', null, prior.awards + 1, prior.charges, [[FIRST_CARD], [FIRST_CARD]],
      [['greatsword', 1], ['knight_lance', 1]], [{ type: 'pick', position: 0, tick: 658 }]]);
  expect(moved).toEqual([]);
});
