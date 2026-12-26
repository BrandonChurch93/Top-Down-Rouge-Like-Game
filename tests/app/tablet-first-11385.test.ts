// The paid replacement is still hand one. Check the submitted ink, not
// the submitted-pair latch (which stays false at this size).
import { words } from '../../src/ui/words';
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit } from './helpers';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import type { Rect } from '../../src/ui/window-rule';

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

const pair = [FIRST_CARD, CARD_TOOLS];
const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y && a.x + a.width <= b.x + b.width
  && a.y + a.height <= b.y + b.height;
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();

const xywh = (r: Rect) => [r.x, r.y, r.width, r.height];

function layout({ controls, items }: Composed) {
  const pieces = (part: string) => items.flatMap(i =>
    i.kind !== 'text' && i.piece?.part === part && i.alpha > 0 ? [i] : []);
  const ink = (key: string) => items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
    && i.sizePx > 0 && clean(i.text) === clean(words(key)) ? [i] : []);
  const plates = pieces('plate.lesson');
  return {
    plates: plates.map(i => (!i.clip || inside(i.rect, i.clip)) && xywh(i.rect)),
    first: ink(FIRST_CARD).map(i => (!i.clip || inside(i.rect, i.clip)) && (i.fit ?? 1) === 1
      && (i.told?.length ?? 1) <= i.lines && clean(i.told?.join(' ') ?? i.text) === clean(words(FIRST_CARD))
      && plates.filter(p => inside(i.rect, p.rect)).length === 1 && xywh(i.rect)),
    toolsLesson: ink(CARD_TOOLS).length,
    faces: controls.filter(c => !c.unseen && c.id.startsWith('card:')).map(c => [c.name, ...xywh(c.drawn)]),
    tools: controls.filter(c => !c.unseen && c.id.startsWith('run.card.tool_')).map(c => [c.id, ...xywh(c.drawn)]),
    slots: pieces('slot.hud').map(i => xywh(i.rect)),
  };
}

it.each([false, true])('150% first card stays on paid outgoing rows; quiet=%s', async calm => {
  const pct = 150;
  expect(COMMITTED_FAULTS).toEqual([]);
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
  const kept = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(kept) });
  await saves.open();
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: 'clock' }, saves);
  await game.ready;
  const c = game.core;

  const frame = () => {
    const n = sink.renders;
    next(time += 16.667);
    if (c.halted() || sink.renders === n) throw new Error('Lost the live submit');
  };
  const find = (id: string, enabled = true) => {
    const matches = sink.rendered!.controls.filter(t => !t.unseen && t.id === id);
    if (matches.length !== 1 || matches[0]!.enabled !== enabled) throw new Error('Missing live target ' + id);
    return matches[0]!;
  };
  const down = new Map<number, { clientX: number; clientY: number; isPrimary: boolean }>();
  function send(pointerId: number, id?: string, cancel = false, enabled = true) {
    if (id) {
      const b = find(id, enabled).hit;
      down.set(pointerId, { clientX: (b.x + b.width / 2) * win.innerWidth / canvas.width,
        clientY: (b.y + b.height / 2) * win.innerHeight / canvas.height, isPrimary: down.size === 0 });
    }
    const point = down.get(pointerId);
    if (!point) throw new Error('Lift without a down');
    const e = Object.assign(new Event(id ? 'pointerdown' : cancel ? 'pointercancel' : 'pointerup', { cancelable: true }),
      { pointerId, pointerType: 'touch', button: cancel ? -1 : 0, buttons: id ? 1 : 0, ...point });
    Object.defineProperty(e, 'timeStamp', { value: time + 0.5 });
    (id ? canvas : win).dispatchEvent(e);
    if (!id) down.delete(pointerId);
    expect(c.halted()).toBe(false);
  }
  try {
    game.setTextSize(pct);
    if (calm) c.setReduceMotion('on');
    await saves.retry();
    game.seedNextRun(20261215);
    await game.draw();
    frame();
    expect([c.window().touch, c.window().deviceScale, c.layout().family, c.layout().pxPerUnit,
      c.store.textSizePct(), c.options().reduceMotion, c.flashing(), c.data.number('card_input_delay_s')])
      .toEqual([true, 1, 'ipad', 1, pct, calm, calm ? 'reduced' : 'on', 0.35]);
    send(1, 'menu.title.ride');
    send(1);
    for (let n = 0; n < handLimit(); n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      const m = c.ui().handMoment;
      if (m?.name === 'rest') break;
    }
    const state = c.state()!, hand = state.run.overlay;
    if (hand?.kind !== 'hand') throw new Error('No earned hand');
    const who = () => (c.ui().lessonsSeen ?? []).filter(k => pair.includes(k));
    const ready = () => {
      for (let i = 0; i < handLimit() && (state.run.gateTick < hand.inputFrom || c.ui().handMoment?.name !== 'rest'); i++) frame();
      expect(c.ui().handMoment?.name).toBe('rest');
      expect(state.run.gateTick).toBeGreaterThanOrEqual(hand.inputFrom);
    };
    ready();
    const before = structuredClone({ charges: state.charges, weapons: state.build.weapons,
      relics: state.build.relics, cards: state.stats.cards, tick: state.clock.tick });
    const start = c.replay()!.inputs.length, actions = () => c.replay()!.inputs.slice(start);
    expect([hand.handNo, hand.op, before.charges.reroll, who()]).toEqual([1, 1, 1, []]);
    const page = () => layout(sink.rendered!);
    const first = page();
    // Opening bay and paid standard layout are distinct, but each has
    // exactly one plate; outgoing rows already belong to the paid op.
    expect(first).toMatchObject({ plates: [[690, 117.25, 286, 108]], first: [[720, 137.75, 226, 72]], toolsLesson: 0 });
    expect(first.slots).toEqual([104, 154].flatMap(y => [10, 58, 106, 154, 202, 250].map(x => [x, y, 44, 44])));
    expect(first.tools.map(t => t.slice(1))).toEqual([358, 442, 526, 610].map(x => [x, 665, 56, 60.5]));
    expect(first.faces.map(f => f.slice(1))).toEqual([
      [24, 293, 481, 108], [24, 421, 481, 116], [24, 557, 481, 108], [519, 293, 481, 372]]);
    expect(first.faces.map(f => f[0])).toEqual(['card iron_bulwark', 'card knight_lance', 'card relic_fletching', 'card pane']);
    const reroll = 'run.card.tool_reroll';
    const hit = structuredClone(find(reroll).hit);
    send(2, reroll);
    frame();
    expect.soft(find(reroll).hit).toEqual(hit);
    const charge = state.run.gateTick;
    send(2);
    frame();
    const submitted = [];
    for (let i = 0; i < 33; i++) {
      const m = c.ui().handMoment!, p = page();
      expect([m.name, m.step]).toEqual(i < 15 ? ['swap', i] : ['settle', i - 15]);
      if (i < 15) expect(m.parts.swap! < .5).toBe(i < 8);
      const names = ['card longbow', 'card greatsword', 'card relic_lodestone', 'card pane'];
      expect(p.faces).toEqual(i < 8 ? first.faces : first.faces.map((f, j) => [names[j], ...f.slice(1)]));
      expect([p.tools, p.slots, who(), c.handSubmittedPair()]).toEqual([first.tools, first.slots, [], false]);
      submitted.push([m.name, m.step, p.plates, p.first, p.toolsLesson]);
      frame();
    }
    expect(c.ui().handMoment?.name).toBe('rest');
    const paid = page();
    expect(paid).toMatchObject({ plates: [[306.5, 209, 411, 48]], first: [[336.5, 209, 351, 48]], toolsLesson: 0 });
    expect(state.run.overlay).toBe(hand);
    expect([hand.op, actions(), state.charges, state.build.weapons, state.build.relics, state.stats.cards, state.clock.tick, who()])
      .toEqual([2, [{ type: 'reroll', tick: charge }], { ...before.charges, reroll: 0 },
        before.weapons, before.relics, before.cards, before.tick, []]);
    expect([charge, hand.inputFrom, state.run.gateTick]).toEqual([495, 516, 517]);
    find(reroll, false);
    expect.soft(submitted).toEqual(submitted.map(([name, step]) => [name, step, paid.plates, paid.first, 0]));

    const target = (name: string) => {
      const hits = sink.rendered!.controls.filter(k => !k.unseen && k.enabled && k.name === name);
      expect(hits).toHaveLength(1);
      return hits[0]!;
    };
    const touch = (pointerId: number, kind: string, b: Rect, ms: number) => {
      const start = kind === 'pointerdown', move = kind === 'pointermove';
      const e = Object.assign(new Event(kind, { cancelable: true }), { pointerId, pointerType: 'touch',
        isPrimary: true, button: move || kind === 'pointercancel' ? -1 : 0, buttons: start || move ? 1 : 0,
        clientX: b.x + b.width / 2, clientY: b.y + b.height / 2 });
      Object.defineProperty(e, 'timeStamp', { value: time + ms });
      (start ? canvas : win).dispatchEvent(e);
    };
    const tap = (pointer: number, b: Rect) => {
      touch(pointer, 'pointerdown', b, 1);
      touch(pointer, 'pointerup', b, 12);
    };
    tap(3, target('card greatsword').hit);
    frame();
    expect(c.ui().handOpen).toBe(1);
    expect(page().toolsLesson).toBe(0);
    const gate = state.run.gateTick;
    tap(4, target('card pane').hit);
    for (let step = 0; step < 24; step++) {
      frame();
      expect(c.ui().handMoment).toMatchObject({ name: 'choice', by: 'pick', chosen: 1, step });
      expect([who(), page().toolsLesson]).toEqual([[], 0]);
    }
    frame();
    expect([c.screen().id, actions(), who()]).toEqual(['hud',
      [{ type: 'reroll', tick: charge }, { type: 'pick', position: 1, tick: gate }], [FIRST_CARD]]);
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
