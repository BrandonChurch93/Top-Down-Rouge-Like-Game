// 037:7,11,14; W3. The choice check starts after the drop. A named
// entrance must not submit a decorated blank before the letters arrive.
// Use the renderer boundary of pc-return-default-13327, not a staged hand.
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { words } from '../../src/ui/words';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit } from './helpers';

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

const width = 960, height = 540;
function sample() {
  const items = sink.rendered!.items;
  const title = items.flatMap(i => i.kind === 'text' && clean(i.text) === clean(words('run.card.title'))
    && i.alpha * i.color.alpha > 0 ? [{ alpha: i.alpha * i.color.alpha, size: i.sizePx, box: { ...i.rect } }] : []);
  const pieces = (part: string) => items.flatMap(i => i.kind !== 'text' && i.piece?.part === part && i.alpha > 0
    ? [{ part, box: { ...i.rect }, alpha: i.alpha }] : []);
  return { title, plate: pieces('header.plate'), sprigs: pieces('panel.crest'), stars: pieces('seal.star.wax'),
    seals: pieces('seal'), clock: pieces('timer.flourish') };
}

type Sample = ReturnType<typeof sample>;
function checkEntrance(frames: Sample[], calm: boolean, hand: number) {
  // Use the last entrance submission, not a later presenter or the HUD.
  // Keep looking for the heading seal in that bay even when the star is gone.
  const end = frames[frames.length - 1]!;
  expect([end.title.length, end.plate.length, end.sprigs.length, end.stars.length]).toEqual([1, 1, 2, 1]);
  const { x, y } = end.stars[0]!.box;
  const trim = (p: Sample) => [...p.plate, ...p.sprigs, ...p.seals.filter(({ box: b }) =>
    x >= b.x && x < b.x + b.width && y >= b.y && y < b.y + b.height), ...p.stars];
  const full = trim(end);
  expect(full).toHaveLength(5);
  const late = end.title[0]!;
  expect(late.alpha).toBe(1);
  const blank: number[] = [], wrong: number[] = [];
  const trace = frames.map((p, step) => {
    const light = calm ? Math.min(1, Math.max(0, (step - 5) / 9)) : Number(step >= 5);
    expect(p.title).toHaveLength(Number(light > 0));
    const word = p.title[0];
    if (word) {
      expect(word.alpha).toBeCloseTo(light, 7);
      if (calm) expect([word.box, word.size]).toEqual([late.box, late.size]);
      else if (step === 5) expect(word.size).toBeLessThan(late.size);
    }
    const shown = trim(p);
    if (!word && shown.length) blank.push(step);
    if (word) {
      expect(shown.map(i => [i.part, i.box])).toEqual(full.map(i => [i.part, i.box]));
      if (shown.some((i, j) => Math.abs(i.alpha - full[j]!.alpha * word.alpha) > 1e-7)) wrong.push(step);
    }
    return [step, word?.alpha ?? 0, word?.size ?? 0, shown.map(i => i.alpha), p.clock.map(i => i.alpha)];
  });
  console.log('entrance', JSON.stringify({ hand, calm, full, trace, blank, wrong }));
  return { hand, blank, wrong };
}

it.each([
  { pct: 100, calm: false, span: 48 },
  { pct: 125, calm: true, span: 24 },
])('PC$pct: both earned entrances light the stationary banner with its letters (reduced: $calm)', async ({ pct, calm, span }) => {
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
    if (calm) {
      await tap('KeyG');
      const more = 'setting:reduce_motion:more';
      for (let n = 0; n < 6 && !sink.rendered!.controls.some(k => k.id === more); n++) await tap('KeyE');
      await focus(more);
      await tap('Enter');
      await focus('setting:text_size_pct:more');
      await tap('Enter');
      await tap('Escape');
      await focus('menu.title.ride');
    }
    expect([c.screen().id, c.layout().family, c.store.textSizePct(), c.options().reduceMotion])
      .toEqual(['title', 'computer', pct, calm]);
    key('Enter');
    key('Enter', 'keyup');

    const results = [];
    for (const [no, chosen, item, wait, hold] of [[1, 1, 'blight_curse', 5, 14], [2, 0, 'thunder_bell', 3, 7]] as const) {
      for (let n = 0; n < handLimit(); n++) {
        if (c.asking() || game.world().entering) await game.draw();
        frame();
        if (c.state()?.run.overlay?.kind === 'hand') break;
      }
      const state = c.state()!, hand = state.run.overlay;
      if (hand?.kind !== 'hand') throw Error('Missing earned hand ' + no);
      expect([hand.handNo, hand.cards[chosen]?.item, c.ui().lesson?.device, state.stats.cards])
        .toEqual([no, item, 'keys', no - 1]);
      const tick = state.clock.tick, frames: Sample[] = [];
      for (let step = 0; step < span; step++) {
        if (step) frame();
        const m = c.ui().handMoment!;
        expect(m).toMatchObject({ name: 'entrance', step, steps: span });
        expect(m.stage.centre).toBeCloseTo(Math.max(0, 1 - step / 5), 7);
        expect(state.clock.tick).toBe(tick);
        frames.push(sample());
      }
      results.push(checkEntrance(frames, calm, no));
      for (let i = 0; i <= wait; i++) {
        frame();
        expect(c.ui().handMoment?.name).toBe('rest');
      }
      expect(state.run.gateTick).toBeGreaterThanOrEqual(hand.inputFrom);
      const code = 'Digit' + (chosen + 1);
      key(code);
      for (let i = 0; i < hold; i++) frame();
      key(code, 'keyup');
      for (let step = 0; step < 24; step++) {
        frame();
        expect(c.ui().handMoment).toMatchObject({ name: 'choice', step, chosen, by: 'pick' });
        expect(state.stats.cards).toBe(no - 1);
      }
      frame();
      expect([c.screen().id, state.stats.cards, state.build.weapons[no]?.item, sample().title])
        .toEqual(['hud', no, item, []]);
    }
    expect(results).toEqual([1, 2].map(hand => ({ hand, blank: [], wrong: [] })));
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
