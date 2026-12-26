// 037:4. The entrance is not a landing. Exercise the actual downs that can
// refresh it before the next paint. Only the event host and external sinks
// stand in, as in hand-blur-2553; inspect individual submitted pages.
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { words } from '../../src/ui/words';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit, SEED } from './helpers';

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

const card = 'card:0', reroll = 'run.card.tool_reroll';
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();

function picture(page: Composed, pair: boolean) {
  const faces = page.controls.filter(t => !t.unseen && t.id.startsWith('card:'));
  const tools = page.controls.filter(t => !t.unseen && t.id.startsWith('run.card.tool_'));
  expect([faces.length, tools.length]).toEqual([3, 4]);
  const fresh = page.items.filter(i => i.kind === 'text' && i.sizePx > 0 && i.alpha * i.color.alpha > 0
    && clean(i.text) === clean(words('run.card.badge_new')));
  const rows = faces.map(({ drawn: b }) => {
    const own = fresh.filter(({ rect: r }) => r.x >= b.x && r.x + r.width <= b.x + b.width);
    const rim = own.filter(i => i.rect.y < b.y && i.rect.y + i.rect.height > b.y
      && !i.clip && i.kind === 'text' && (i.fit ?? 1) >= 1);
    const interior = own.filter(i => i.rect.y >= b.y && i.rect.y < b.y + b.height);
    const pips = page.items.flatMap(i => i.kind !== 'text' && i.piece?.part === 'pips' && i.alpha > 0
      && i.rect.x >= b.x && i.rect.x + i.rect.width <= b.x + b.width
      && i.rect.y >= b.y && i.rect.y + i.rect.height <= b.y + b.height ? [i.piece.state] : []);
    return [rim.length, interior.length, pips.length, pips.filter(s => s?.includes('filled')).length];
  });
  const targets = [...faces, ...tools].map(({ id, name, enabled, drawn, hit }) => ({ id, name, enabled, drawn, hit }));
  const title = page.items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
    && clean(i.text) === clean(words('run.card.title')) ? [i.rect] : []);
  return structuredClone({ rows, total: fresh.length, targets, title, pair });
}

type Early = 'none' | 'both' | 'reverse' | 'primary';
async function ride(early: Early, fresh: typeof card | typeof reroll) {
  expect(COMMITTED_FAULTS).toEqual([]);
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 1024, innerHeight: 768, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: 1024, height: 768, style: {}, clientWidth: 1024,
    clientHeight: 768, isConnected: true, hidden: false, checkVisibility: () => true,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 1024, height: 768 }) });
  let next!: FrameRequestCallback, time = 0;
  vi.stubGlobal('window', win);
  vi.stubGlobal('document', doc);
  vi.stubGlobal('getComputedStyle', () => ({}));
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => { next = f; return 1; });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: 'clock', window: { width: 1024, height: 768, deviceScale: 1, touch: true } }, saves);
  await game.ready;
  const c = game.core;

  const frame = () => {
    const n = sink.renders;
    next(time += 16.667);
    if (c.halted() || sink.renders === n) throw new Error('Lost the live submit');
  };
  const find = (id: string) => {
    const matches = sink.rendered!.controls.filter(t => !t.unseen && t.id === id);
    if (matches.length !== 1 || !matches[0]!.enabled) throw new Error('Missing live target ' + id);
    return matches[0]!;
  };
  const down = new Map<number, { clientX: number; clientY: number; isPrimary: boolean }>();
  function send(pointerId: number, id?: string) {
    if (id) {
      const b = find(id).hit;
      down.set(pointerId, { clientX: (b.x + b.width / 2) * 1024 / canvas.width,
        clientY: (b.y + b.height / 2) * 768 / canvas.height, isPrimary: down.size === 0 });
    }
    const point = down.get(pointerId);
    if (!point) throw new Error('Lift without a down');
    const e = Object.assign(new Event(id ? 'pointerdown' : 'pointerup', { cancelable: true }),
      { pointerId, pointerType: 'touch', button: 0, buttons: id ? 1 : 0, ...point });
    Object.defineProperty(e, 'timeStamp', { value: time + 0.5 });
    (id ? canvas : win).dispatchEvent(e);
    if (!id) down.delete(pointerId);
    expect(c.halted()).toBe(false);
  }
  try {
    game.setTextSize(125);
    await saves.retry();
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    expect([c.window().touch, c.window().deviceScale, c.layout().family, c.layout().pxPerUnit,
      c.store.textSizePct(), c.options().reduceMotion, c.flashing(), c.data.number('card_input_delay_s')])
      .toEqual([true, 1, 'ipad', 1, 125, false, 'on', 0.35]);
    send(1, 'menu.title.ride');
    send(1);
    for (let n = 0; n < handLimit(); n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      const m = c.ui().handMoment;
      if (m?.name === 'entrance' && m.step === 47) break;
      if (m?.name === 'rest') throw new Error('Skipped the last locked frame');
    }
    const state = c.state()!, hand = state.run.overlay;
    if (hand?.kind !== 'hand') throw new Error('No earned deal');
    const moment = c.ui().handMoment!;
    expect([state.clock.tick, state.run.gateTick, hand.inputFrom, hand.handNo, hand.op,
      moment.name, moment.step, moment.steps, c.handSubmittedPair()])
      .toEqual([621, 641, 641, 1, 1, 'entrance', 47, 48, false]);
    expect(hand.cards.map(v => v.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
    const initial = structuredClone({ hand, charges: state.charges, build: state.build });
    const start = c.replay()!.inputs.length;
    const actions = () => c.replay()!.inputs.slice(start);
    const untouched = () => {
      const s = c.state()!, ui = c.ui();
      expect(s.run.overlay).toBe(hand);
      expect({ hand, charges: s.charges, build: s.build }).toEqual(initial);
      expect(actions()).toEqual([]);
      expect([ui.handMode, ui.handDetail ?? null, ui.handFocus ?? null, ui.handOpen ?? null])
        .toEqual(['pick', null, null, null]);
    };
    const shot = () => picture(sink.rendered!, c.handSubmittedPair());
    const locked = shot();
    const rises = moment.parts.cards.map(part => part.rise);
    if (early !== 'none') send(2, card);
    if (early === 'both' || early === 'reverse') send(3, reroll);
    untouched();
    expect(c.handSubmittedPair()).toBe(false);
    frame();
    expect([c.ui().handMoment?.name, c.state()!.run.gateTick]).toEqual(['rest', 642]);
    untouched();
    const held = shot();
    for (const id of early === 'reverse' ? [2, 3] : [3, 2]) {
      if (down.has(id)) send(id);
      untouched();
    }
    frame();
    untouched();
    const released = shot();

    // A new down, on the current submission, can even reuse a lifted ID.
    const pointer = early === 'both' ? 4 : 2;
    send(pointer, fresh);
    frame();
    untouched();
    const gate = c.state()!.run.gateTick;
    send(pointer);
    frame();
    for (let i = 0; i < handLimit() && c.ui().handMoment && c.ui().handMoment?.name !== 'rest'; i++) frame();
    const end = c.state()!;
    if (fresh === card) {
      expect(actions()).toEqual([{ type: 'pick', position: 0, tick: gate }]);
      expect(end.run.overlay).not.toBe(hand);
      expect(end.charges).toEqual(initial.charges);
      expect(end.build.weapons.filter(w => w.item === 'knight_lance')).toHaveLength(1);
    } else {
      expect(actions()).toEqual([{ type: 'reroll', tick: gate }]);
      expect(end.charges).toEqual({ ...initial.charges, reroll: initial.charges.reroll - 1 });
      expect(end.run.overlay).toMatchObject({ kind: 'hand', handNo: 1, op: initial.hand.op + 1 });
      expect(c.ui().handMoment?.name).toBe('rest');
    }
    return { locked, held, released, rises };
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
}

it('keeps the earned tablet deal through locked touches and accepts only fresh taps after rest', async () => {
  const baseline = await ride('none', card);
  expect(baseline.locked.total).toBe(3);
  expect(baseline.locked.title).toHaveLength(1);
  expect(baseline.locked.rows).toEqual([[1, 0, 5, 1], [1, 0, 5, 1], [1, 0, 5, 1]]);
  // The last face can still be easing into place. Project each resting
  // target back by its own scheduled rise (037 H1), without rounding.
  const targets = baseline.held.targets.map((target, i) => {
    if (!target.id.startsWith('card:')) return target;
    const dy = target.drawn.height * (1 - baseline.rises[i]!) ** 3 / 4;
    return { ...target, drawn: { ...target.drawn, y: target.drawn.y + dy },
      hit: { ...target.hit, y: target.hit.y + dy } };
  });
  expect(baseline.held.pair).toBe(true);
  expect(baseline.locked).toEqual({ ...baseline.held, targets, pair: false });
  expect(baseline.released).toEqual(baseline.held);
  const differences: object[] = [];
  for (const early of ['both', 'reverse', 'primary'] as const) {
    const shots = await ride(early, early === 'reverse' ? reroll : card);
    for (const phase of ['locked', 'held', 'released'] as const) {
      const actual = shots[phase], expected = baseline[phase];
      const moved = actual.targets.filter((t, i) => JSON.stringify(t) !== JSON.stringify(expected.targets[i]));
      if (JSON.stringify(actual) !== JSON.stringify(expected)) {
        differences.push({ early, phase, total: actual.total, rows: actual.rows, pair: actual.pair,
          moved: moved.map(t => t.id), titleMoved: JSON.stringify(actual.title) !== JSON.stringify(expected.title) });
      }
    }
  }
  expect(differences, 'Locked downs must preserve the submitted tablet deal').toEqual([]);
});
