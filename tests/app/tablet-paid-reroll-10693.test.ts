// 037:4/10 and exact rules B4/B5/C2. The first paid redraw is still
// the same hand. 10643 checks that Reroll spent once, not the new faces.
// Exercise the clock and listeners, standing in only for external sinks.
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { capsOf, SLOT_PART } from '../../src/ui/strip-words';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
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

const reroll = 'run.card.tool_reroll';
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();

function picture(page: Composed) {
  const ink = (key: string) => page.items.flatMap(i => i.kind === 'text' && i.sizePx > 0
    && i.alpha * i.color.alpha > 0 && clean(i.text) === clean(words(key)) ? [i] : []);
  const faces = page.controls.filter(t => !t.unseen && t.id.startsWith('card:'));
  const tools = page.controls.filter(t => !t.unseen && t.id.startsWith('run.card.tool_'));
  const fresh = ink('run.card.badge_new');
  const rows = faces.map(({ drawn: b }) => {
    const own = fresh.filter(({ rect: r }) => r.x >= b.x && r.x + r.width <= b.x + b.width);
    const rim = own.filter(i => i.rect.y < b.y && i.rect.y + i.rect.height > b.y
      && !i.clip && !i.fade && !i.ends && (i.fit ?? 1) >= 1);
    const inside = own.filter(i => i.rect.y >= b.y && i.rect.y < b.y + b.height);
    const pips = page.items.flatMap(i => i.kind !== 'text' && i.piece?.part === 'pips' && i.alpha > 0
      && i.rect.x >= b.x && i.rect.x + i.rect.width <= b.x + b.width
      && i.rect.y >= b.y && i.rect.y + i.rect.height <= b.y + b.height ? [i.piece.state] : []);
    return [rim.length, inside.length, pips.length, pips.filter(s => s?.includes('filled')).length];
  });
  const slots = page.items.flatMap(i => i.kind !== 'text' && i.piece?.part === SLOT_PART && i.alpha > 0 ? [i.rect] : []);
  const targets = [...faces, ...tools].map(({ id, drawn, hit }) => ({ id, drawn, hit }));
  const title = ink('run.card.title'), word = title[0];
  const caps = word && capsOf(word.sizePx, word.weight);
  const top = caps ? word.rect.y + (word.rect.height - caps) / 2 : null;
  const bottom = 768 - Math.max(...tools.map(t => t.drawn.y + t.drawn.height));
  const lessons = [FIRST_CARD, CARD_TOOLS].map(key => ink(key).map(i => i.rect));
  const enabled = tools.map(t => t.enabled);
  const count = tools.find(t => t.id === reroll)?.drawn;
  const badge = count && page.items.find(i => i.kind !== 'text' && i.piece?.part === 'badge.count' && i.alpha > 0
    && i.rect.x < count.x + count.width && count.x < i.rect.x + i.rect.width
    && i.rect.y < count.y + count.height && count.y < i.rect.y + i.rect.height)?.rect;
  const charges = badge && page.items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
    && i.rect.x >= badge.x && i.rect.x + i.rect.width <= badge.x + badge.width
    && i.rect.y >= badge.y && i.rect.y + i.rect.height <= badge.y + badge.height ? [clean(i.text)] : []);
  return structuredClone({ total: fresh.length, rows, targets, slots, title: title.map(i => i.rect),
    lessons, enabled, charges, top, bottom });
}

async function ride(early: boolean, inspectHold: boolean) {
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
  const find = (id: string, enabled: boolean) => {
    const matches = sink.rendered!.controls.filter(t => !t.unseen && t.id === id);
    if (matches.length !== 1 || matches[0]!.enabled !== enabled) throw new Error('Wrong live target ' + id);
    return matches[0]!;
  };
  const down = new Map<number, { clientX: number; clientY: number; isPrimary: boolean }>();
  function send(pointerId: number, id?: string, enabled = true) {
    if (id) {
      const b = find(id, enabled).hit;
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
      if (m?.name === 'entrance' && m.step === 45) break;
      if (m?.name === 'rest') throw new Error('Skipped the locked press');
    }
    const state = c.state()!, hand = state.run.overlay;
    if (hand?.kind !== 'hand') throw new Error('No earned hand');
    const start = c.replay()!.inputs.length;
    const actions = () => c.replay()!.inputs.slice(start);
    const initial = structuredClone({ hand, charges: state.charges, build: state.build, seen: c.ui().lessonsSeen });
    const still = () => {
      expect(state.run.overlay).toBe(hand);
      expect({ hand, charges: state.charges, build: state.build, seen: c.ui().lessonsSeen }).toEqual(initial);
      expect(actions()).toEqual([]);
    };
    const reach = (gate: number) => {
      for (let n = 0; n < handLimit() && state.run.gateTick < gate; n++) frame();
      expect([state.clock.tick, state.run.gateTick]).toEqual([621, gate]);
    };
    const shot = () => picture(sink.rendered!);
    expect([c.ui().handMoment?.step, hand.op, hand.inputFrom, state.charges.reroll]).toEqual([45, 1, 641, 1]);
    expect(shot().lessons.map(l => l.length)).toEqual([1, 0]);
    expect(c.handSubmittedPair()).toBe(false);
    if (early) send(2, reroll);
    reach(642);
    expect(c.ui().handMoment?.name).toBe('rest');
    still();
    const held = shot();
    if (early) send(2);
    reach(649);
    still();
    const first = shot();
    expect(first).toEqual(held);
    expect(c.handSubmittedPair()).toBe(true);
    send(3, reroll);
    frame();
    still();
    expect(state.run.gateTick).toBe(650);
    send(3);
    frame();
    const paid = () => {
      expect(c.ui().handFocus ?? null).toBeNull();
      expect(actions()).toEqual([{ type: 'reroll', tick: 650 }]);
      expect(state.charges).toEqual({ ...initial.charges, reroll: 0 });
      expect(state.build).toEqual(initial.build);
      expect(c.ui().lessonsSeen).toEqual(initial.seen);
      expect([hand.handNo, hand.op, hand.inputFrom, state.xp.handsShown]).toEqual([1, 2, 671, 1]);
      expect(state.run.overlay).toBe(hand);
    };
    paid();
    const items = hand.cards.map(v => v.item);
    expect(items).not.toEqual(initial.hand.cards.map(v => v.item));
    expect(hand.cards.every(v => v.isNew && v.rank === 1 && !v.held)).toBe(true);
    // Check every submit, not just the two ends. Group failures so the
    // outgoing half and the first touch frame survive a later recovery.
    const errors = new Map<string, number[]>();
    const observe = (phase: string) => {
      paid();
      const page = sink.rendered!, view = shot();
      const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
      const missing: string[] = [];
      const wordsOnPage = page.items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
        && i.sizePx > 0 && i.text.trim() ? [i] : []);
      const level = clean(words('run.hud.level', { run_level: state.xp.level }));
      const pills = page.items.filter(i => i.kind !== 'text' && i.piece?.part === 'pill.dark' && i.alpha > 0
        && wordsOnPage.some(t => clean(t.text) === level && t.rect.x >= i.rect.x && t.rect.y >= i.rect.y
          && t.rect.x + t.rect.width <= i.rect.x + i.rect.width && t.rect.y + t.rect.height <= i.rect.y + i.rect.height));
      if (!same(view.title, first.title) || !pills.length) missing.push('heading');
      if (!same(view.slots, first.slots)) missing.push('gear');
      if (!same(view.lessons, first.lessons)) missing.push('lessons ' + view.lessons.map(l => l.length).join('/'));
      if (!same(view.targets.slice(-4), first.targets.slice(-4))) missing.push('tools ' + view.targets.at(-4)?.drawn.x);
      // The swap's dark midpoint alone has no faces.
      const dark = c.ui().handMoment!.parts.swap === 0.5;
      if (view.total !== (dark ? 0 : 3) || !same(view.rows, dark ? [] : first.rows)) missing.push('New ' + view.total);
      if (!dark && !same(view.targets.slice(0, 3), first.targets.slice(0, 3))) missing.push('cards');
      for (const key of [FIRST_CARD, CARD_TOOLS]) {
        const lesson = wordsOnPage.find(i => clean(i.text) === clean(words(key)));
        if (!lesson) continue;
        const a = lesson.rect;
        const meets = (b: typeof a) => a.x < b.x + b.width && b.x < a.x + a.width
          && a.y < b.y + b.height && b.y < a.y + a.height;
        if (lesson.clip || lesson.fade || lesson.ends || (lesson.fit ?? 1) < 1
            || wordsOnPage.some(i => i !== lesson && meets(i.rect))
            || view.targets.some(t => meets(t.drawn) || meets(t.hit))) missing.push('covered ' + key);
      }
      if (missing.length) {
        const label = phase + ': ' + missing.join(', ');
        if (!errors.has(label)) errors.set(label, []);
        errors.get(label)!.push(c.ui().handMoment!.step ?? state.run.gateTick);
      }
    };
    const transition = new Map<string, { gate: number; labels: number; tools: number[] }>();
    for (let n = 0; n < handLimit() && c.ui().handMoment?.name !== 'rest'; n++) {
      const phase = c.ui().handMoment!.name;
      observe(phase);
      const view = shot();
      expect(view.targets.filter(t => t.id.startsWith('run.card.tool_')).map(t => t.drawn))
        .toEqual(first.targets.slice(3).map(t => t.drawn));
      expect(view.total).toBeLessThanOrEqual(3);
      if (!transition.has(phase)) {
        transition.set(phase, { gate: state.run.gateTick, labels: view.total,
          tools: view.targets.filter(t => t.id.startsWith('run.card.tool_')).map(t => t.drawn.x) });
      }
      frame();
    }
    expect([...transition.keys()]).toEqual(['swap', 'settle']);
    expect([c.ui().handMoment?.name, state.run.gateTick]).toEqual(['rest', 672]);
    paid();
    const opened = shot();
    for (let n = 0; n < handLimit() && state.run.gateTick < 683; n++) { observe('open'); frame(); }
    reach(683);
    paid();
    const settled = shot();
    observe('rest');
    const wraps = sink.rendered!.items.flatMap(i => i.kind === 'text' && i.lines > 1 && i.alpha * i.color.alpha > 0
      ? [{ text: i.text, lines: i.lines, told: i.told, width: i.rect.width, size: i.sizePx }] : []);
    // A spent circle remains readable. The long press must hit the drawn
    // target without moving it or borrowing the opening hand's charge.
    // A passive hit-list refresh is not a render and cannot consume the
    // previous submission or displace a disabled finger read.
    const inspect = () => {
      if (!inspectHold) return;
      const controls = game.controls();
      game.focus();
      for (const control of controls) game.placed(control.id);
      game.fades();
    };
    inspect();
    send(4, reroll, false);
    inspect();
    const text = () => sink.rendered!.items.flatMap(i => i.kind === 'text' && i.sizePx > 0
      && i.alpha * i.color.alpha > 0 ? [clean(i.text)] : []);
    const reason = clean(words('run.card.tool_dim_used'));
    const wait = Math.ceil(c.data.number('level_up_long_press_s') * 60) + 2;
    for (let n = 0; n < wait; n++) {
      frame();
      observe(n ? 'hold' : 'down');
      inspect();
    }
    expect(text()).toContain(reason);
    expect(text()).toContain(clean(words('run.card.help_reroll')));
    expect(text().filter(s => s === reason)).toHaveLength(1);
    paid();
    send(4);
    frame();
    paid();
    expect(text()).not.toContain(reason);
    expect(text()).not.toContain(clean(words('run.card.help_reroll')));
    expect(shot()).toEqual(settled);
    expect.soft([...errors], JSON.stringify({ early, inspectHold, wraps, errors: [...errors] })).toEqual([]);
    return { first, opened, settled, items, transition: [...transition], pair: c.handSubmittedPair() };
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
}

it.each([false, true])('keeps the first paid redraw with or without an ignored touch (inspect hold: %s)', async inspectHold => {
  const cleanRide = await ride(false, inspectHold);
  const interrupted = await ride(true, inspectHold);
  expect(interrupted).toEqual(cleanRide);
  const { first } = cleanRide;
  expect(first.slots).toHaveLength(12);
  expect(first.title).toHaveLength(1);
  expect(first.lessons.map(list => list.length)).toEqual([1, 1]);
  expect(first.targets).toHaveLength(7);
  expect(first.enabled).toEqual([true, true, true, true]);
  expect(first.rows).toEqual([[1, 0, 5, 1], [1, 0, 5, 1], [1, 0, 5, 1]]);
  const differences: object[] = [];
  for (const [early, run] of [cleanRide, interrupted].entries()) {
    for (const phase of ['opened', 'settled'] as const) {
      const now = run[phase];
      const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
      const moved = first.targets.filter((t, i) => !same(t, now.targets[i])).map(t => t.id);
      if (now.total !== 3 || !same(now.rows, first.rows) || moved.length || now.targets.length !== 7
          || !same(now.slots, first.slots) || !same(now.title, first.title) || !same(now.lessons, first.lessons)
          || !same(now.enabled, [false, true, true, true]) || !same(now.charges, ['0']) || !run.pair
          || now.top === null || Math.abs(now.top - now.bottom) > 1) {
        differences.push({ early, phase, moved, total: now.total, rows: now.rows, pair: run.pair,
          gear: same(now.slots, first.slots), title: same(now.title, first.title), lessons: now.lessons.map(v => v.length),
          margins: [now.top, now.bottom], enabled: now.enabled, charges: now.charges,
          tools: now.targets.slice(3).map(t => [t.drawn.x, t.drawn.y]) });
      }
    }
  }
  expect(differences, JSON.stringify({ items: cleanRide.items, motion: cleanRide.transition,
    first: first.targets.slice(3).map(t => [t.drawn.x, t.drawn.y]), differences })).toEqual([]);
});
