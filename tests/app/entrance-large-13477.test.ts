// 037:7,11; W3. PC150 replaces the second banner, not the first.
// A title-dependent search cannot detect a background left on its own.
// Use the same submission boundary as pc-return-large-13355.
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { words } from '../../src/ui/words';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit } from './helpers';
import { views } from '../../src/data/index';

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

const width = 960, height = 540, pct = 150;

function sample(level: number) {
  const { items } = sink.rendered!;
  const text = items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
    ? [{ value: clean(i.text), rect: { ...i.rect }, size: i.sizePx, light: i.alpha * i.color.alpha }] : []);
  const pieces = (part: string) => items.flatMap(i => i.kind !== 'text' && i.piece?.part === part && i.alpha > 0
    ? [{ part, rect: { ...i.rect }, light: i.alpha }] : []);
  const centre = (r: { x: number; width: number }) => r.x + r.width / 2;
  // The HUD seal is at the left; count a lone central seal even without its star.
  const seals = pieces('seal');
  const trim = [...pieces('header.plate'), ...pieces('panel.crest'),
    ...seals.filter(i => Math.abs(centre(i.rect) - width / 2) < width / 6), ...pieces('seal.star.wax')];
  // Independent of title presence, size, or motion. Exclude the wide detail strip.
  const shade = items.flatMap(i => i.kind === 'rect' && !i.piece && i.fill?.color === 0x0c0906
    && i.fill.alpha * i.alpha > 0 && i.rect.width < width / 2 && i.rect.y < height / 3
    ? [{ rect: { ...i.rect }, light: i.fill.alpha * i.alpha }] : []);
  const pill = pieces('pill.dark').filter(i => i.rect.y < height / 3);
  const label = clean(words('run.hud.level', { run_level: level }));
  return { trim, shade, pill, value: text.filter(i => i.value === label && centre(i.rect) > width / 3),
    title: text.filter(i => i.value === clean(words('run.card.title'))),
    clock: text.filter(i => /^\d\d:\d\d$/.test(i.value)), flourishes: pieces('timer.flourish'),
    hud: seals.filter(i => centre(i.rect) < width / 3) };
}

type Shot = ReturnType<typeof sample>;
function audit(hand: number, frames: Shot[]) {
  const full = frames[47]!;
  const first = hand === 1;
  expect(full.trim.map(i => i.part)).toEqual(first
    ? ['header.plate', 'panel.crest', 'panel.crest', 'seal', 'seal.star.wax'] : []);
  expect(full.trim.every(i => i.light === 1)).toBe(true);
  expect([full.shade.length, full.pill.length, full.value.length]).toEqual(first ? [0, 0, 0] : [1, 1, 1]);
  if (!first) {
    const shade = full.shade[0]!, pill = full.pill[0]!;
    expect(shade.light).toBeCloseTo(0.62, 7);
    expect([pill.light, full.value[0]!.light]).toEqual([1, 1]);
    for (const { rect } of [shade, pill]) {
      expect(rect.x + rect.width / 2).toBeCloseTo(width / 2, 6);
      expect(rect.width > 0 && rect.height > 0 && rect.y >= 0).toBe(true);
    }
    expect(pill.rect.y).toBeGreaterThanOrEqual(shade.rect.y + shade.rect.height);
  }
  const clock = frames[0]!.clock;
  expect(clock).toHaveLength(1);
  expect(frames[0]!.flourishes).toHaveLength(2);
  expect(full.hud).toHaveLength(1);
  const faults: Record<string, number[]> = {};
  const trace = frames.map((p, step) => {
    const lit = step >= 5;
    const check = (name: string, pass: boolean) => { if (!pass) (faults[name] ??= []).push(step); };
    for (const field of ['trim', 'shade', 'pill', 'value'] as const)
      check(field, JSON.stringify(p[field]) === JSON.stringify(lit ? full[field] : []));
    expect(p.hud).toEqual(full.hud);
    expect(p.title.map(i => i.light)).toEqual(lit ? [1] : []);
    expect(p.clock.map(i => i.value)).toEqual(lit ? [] : [clock[0]!.value]);
    expect(p.flourishes).toHaveLength(lit ? 0 : 2);
    if (!lit) {
      const share = 1 - step / 5;
      expect(p.clock[0]!.light).toBeCloseTo(clock[0]!.light * share, 7);
      p.flourishes.forEach((i, j) => expect(i.light).toBeCloseTo(frames[0]!.flourishes[j]!.light * share, 7));
    }
    return [step, p.title[0]?.size, p.trim.map(i => i.light), p.shade.map(i => i.light),
      p.pill.map(i => i.light), p.value.map(i => i.light), p.clock[0]?.light, p.flourishes.map(i => i.light)];
  });
  expect(frames[5]!.title[0]!.size).toBeLessThan(full.title[0]!.size);
  console.log('PC13477', JSON.stringify({ hand, full, trace, faults }));
  return faults;
}

it('PC150 keyboard: the carried crest waits for the words; the second shade and pill keep their own entrance', async () => {
  expect(COMMITTED_FAULTS).toEqual([]);
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: width, innerHeight: height, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: fine)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width, height, style: {}, clientWidth: width,
    clientHeight: height, isConnected: true, hidden: false, checkVisibility: () => true,
    getBoundingClientRect: () => ({ left: 0, top: 0, width, height }) });
  let next!: FrameRequestCallback, time = 0;
  vi.stubGlobal('window', win);
  vi.stubGlobal('document', doc);
  vi.stubGlobal('getComputedStyle', () => ({}));
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => { next = f; return 1; });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: 'clock' }, saves);
  await game.ready;
  const c = game.core;

  const frame = () => {
    const n = sink.renders;
    next(time += 16.667);
    if (c.halted() || sink.renders === n) throw new Error('Lost the live submit');
  };
  const key = (code: string, type = 'keydown', repeat = false) =>
    win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code, repeat, shiftKey: false }));
  try {
    await game.draw();
    frame();
    async function tap(code: string) {
      key(code);
      key(code, 'keyup');
      await game.draw();
      frame();
    }
    async function focus(id: string) {
      for (let n = 0; n < 60; n++) {
        if (game.focus() === id && sink.rendered!.controls.some(k => k.id === id && !k.unseen && k.enabled)) return;
        await tap('Tab');
      }
      throw Error('No visible keyboard target ' + id);
    }
    await tap('KeyG');
    const more = 'setting:text_size_pct:more';
    for (let n = 0; n < 6 && !sink.rendered!.controls.some(k => k.id === more); n++) await tap('KeyE');
    for (const size of [125, pct]) {
      await focus(more);
      await tap('Enter');
      expect(c.store.textSizePct()).toBe(size);
    }
    await tap('Escape');
    await focus('menu.title.ride');
    expect([c.screen().id, c.layout().family, c.layout().scale, c.window().touch, c.window().deviceScale,
      c.options().reduceMotion, c.flashing()]).toEqual(['title', 'computer', 0.5, false, 1, false, views.hitFlashMostPerS.order[0]]);
    key('Enter');
    key('Enter', 'keyup');

    const faults = [];
    for (const [no, chosen, item] of [[1, 1, 'blight_curse'], [2, 0, 'thunder_bell']] as const) {
      for (let n = 0; n < handLimit(); n++) {
        if (c.asking() || game.world().entering) await game.draw();
        frame();
        if (c.state()?.run.overlay?.kind === 'hand') break;
      }
      const state = c.state()!, hand = state.run.overlay;
      if (hand?.kind !== 'hand') throw Error('Missing natural hand ' + no);
      expect([hand.handNo, hand.op, hand.cards[chosen]?.item, c.ui().lesson?.device, state.xp.handQueue,
        c.store.textSizePct(), state.stats.cards]).toEqual([no, 1, item, 'keys', [], pct, no - 1]);
      const tick = state.clock.tick, frames: Shot[] = [];
      for (let step = 0; step < 48; step++) {
        if (step) frame();
        expect(c.ui().handMoment).toMatchObject({ name: 'entrance', step, steps: 48 });
        expect([state.clock.tick, state.stats.cards]).toEqual([tick, no - 1]);
        frames.push(sample(state.xp.level));
      }
      faults.push(audit(no, frames));
      frame();
      expect(c.ui().handMoment?.name).toBe('rest');
      expect(state.run.gateTick).toBeGreaterThanOrEqual(hand.inputFrom);
      const code = 'Digit' + (chosen + 1);
      key(code);
      frame();
      const gate = state.run.gateTick;
      key(code, 'keyup');
      for (let step = 0; step < 24; step++) {
        frame();
        expect(c.ui().handMoment).toMatchObject({ name: 'choice', step, chosen, by: 'pick' });
        expect([state.run.gateTick, state.clock.tick, state.stats.cards]).toEqual([gate, tick, no - 1]);
      }
      frame();
      expect([c.screen().id, state.clock.tick, state.run.gateTick, state.stats.cards, state.build.weapons[no]?.item])
        .toEqual(['hud', tick + 1, gate + 1, no, item]);
    }
    expect(faults).toEqual([{}, {}]);
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
