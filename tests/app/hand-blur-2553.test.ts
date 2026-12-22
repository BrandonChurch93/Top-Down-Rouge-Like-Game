// I6: a down whose release was lost must not silence the next keyboard reading.
// Real clock-drive host, listeners, Core, save, forms, composition and submission.
// Node supplies the event targets, RAF timestamps and a non-GPU paint sink.
import '../ui/fit/limit-loop';
import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { nameOf } from '../../src/ui/words';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit } from './helpers';

const sink = vi.hoisted(() => ({ shown: null as Composed | null, rendered: null as Composed | null }));
vi.mock('../../src/core/renderer', () => ({
  createStage: async () => ({
    renderer: { resize() {}, render() { sink.rendered = sink.shown; }, destroy() {} },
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

afterEach(() => {
  vi.unstubAllGlobals();
  sink.shown = sink.rendered = null;
});

async function ride() {
  expect(COMMITTED_FAULTS).toEqual([]);
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 1920, innerHeight: 1080, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: fine)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: 1920, height: 1080, style: {}, clientWidth: 1920,
    clientHeight: 1080, isConnected: true, hidden: false, checkVisibility: () => true,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 1920, height: 1080 }) });
  let next!: FrameRequestCallback, time = 0;
  vi.stubGlobal('window', win);
  vi.stubGlobal('document', doc);
  vi.stubGlobal('getComputedStyle', () => ({}));
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => { next = f; return 1; });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  const disk = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(disk) });
  await saves.open();
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: 'clock' }, saves);
  await game.ready;
  const c = game.core;
  const frame = () => {
    next(time += 40);
    if (c.halted()) throw Error('page halted');
  };
  const key = (code: string, type = 'keydown', repeat = false) =>
    win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code, repeat, shiftKey: false }));
  const press = (code: string) => { key(code); key(code, 'keyup'); frame(); frame(); };
  await game.draw();
  frame();
  expect(game.screen().id).toBe('title');
  press('Enter');
  expect(c.asking() || c.state() !== null).toBe(true);
  frame();
  frame();
  await game.draw();
  for (let i = 0; i < handLimit() && c.ui().handMoment?.name !== 'rest'; i++) {
    if (c.asking() || game.world().entering) await game.draw();
    frame();
  }
  frame();
  await saves.retry();
  await game.draw();
  frame();
  expect(c.window()).toMatchObject({ name: null, width: 1920, height: 1080, touch: false });
  expect(c.store.textSizePct()).toBe(100);
  expect(c.ui().handMoment?.name).toBe('rest');
  const hand = c.state()!.run.overlay;
  if (hand?.kind !== 'hand') throw Error('no earned hand');
  expect(hand).toMatchObject({ handNo: 1, op: 1, level: 2 });
  expect(c.handSubmittedPair()).toBe(true);
  const names = hand.cards.map(card => nameOf(card.item!));
  const focused = () => {
    const f = c.ui().handFocus;
    if (!f || !('card' in f)) throw Error('no focused card');
    return f.card;
  };
  const reading = () => {
    const edge = sink.rendered!.controls.find(control => control.id === 'card:' + focused())!.drawn;
    return sink.rendered!.items.flatMap(i => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0
      && i.rect.y >= edge.y + edge.height && names.includes(i.text) ? [i.text] : []);
  };
  const pointer = (where: 'outside' | 'canvas', type = 'pointerdown') => {
    const event = Object.assign(new Event(type, { cancelable: true }), { pointerId: 1, pointerType: 'mouse',
      button: 0, buttons: type === 'pointerdown' ? 1 : 0, isPrimary: true, clientX: 8, clientY: 8 });
    (where === 'canvas' && type === 'pointerdown' ? canvas : win).dispatchEvent(event);
  };
  const visibility = (hidden: boolean) => {
    doc.hidden = hidden;
    doc.visibilityState = hidden ? 'hidden' : 'visible';
    doc.dispatchEvent(new Event('visibilitychange'));
  };
  return { game, frame, key, press, pointer, visibility, win, doc, c, hand, reading, names, saves, disk };
}

for (const where of ['outside', 'canvas'] as const) for (const loss of ['blur', 'hidden']) {
  it('PC100 earned first hand: fresh keyboard reading after ' + where + ' down without up and ' + loss, async () => {
    const { game, frame, key, press, pointer, visibility, win, doc, c, hand, reading, names, saves, disk } = await ride();
    try {
      press('ArrowRight');
      expect(c.ui().handFocus).toEqual({ card: 1 });
      expect(reading()).toEqual([names[1]]);
      const before = structuredClone(hand);
      const pos = { ...c.state()!.rider.pos };
      const charges = structuredClone(c.state()!.charges);
      const start = c.replay()!.inputs.length;
      pointer(where);
      // Neither leaving the window nor a same-size refit ends a real hold.
      doc.documentElement.dispatchEvent(Object.assign(new Event('pointerleave'), { pointerType: 'mouse' }));
      press('ArrowLeft');
      expect(c.ui().handFocus).toEqual({ card: 0 });
      expect(reading()).toEqual([]);
      win.dispatchEvent(new Event('resize'));
      frame();
      expect(reading()).toEqual([]);
      // A pending number-key pick must be discarded, not committed by a late lift.
      key('Digit2');
      if (loss === 'blur') win.dispatchEvent(new Event('blur'));
      else {
        visibility(true);
        await saves.retry();
        const saved = await createSaves({ door: memoryDoor(new Map(disk)) }).open();
        if (saved.run.kind !== 'ready') throw Error('no checkpoint');
        expect(saved.run.why).toBe('background');
        expect(saved.run.state.run.overlay).toEqual(before);
        visibility(false);
      }
      win.dispatchEvent(new Event('focus'));
      frame();
      expect(game.screen().id).toBe('pause');
      await game.draw();
      press('Escape');
      expect(game.screen().id).toBe('level_up');
      expect(hand.inputFrom).toBeGreaterThan(before.inputFrom);
      expect(c.state()!.run.gateTick).toBeLessThan(hand.inputFrom);
      press('Digit1');
      for (let n = 0; n < handLimit() && c.state()!.run.gateTick < hand.inputFrom; n++) frame();
      expect(c.state()!.run.gateTick).toBeGreaterThanOrEqual(hand.inputFrom);
      frame();
      const focus = c.ui().handFocus;
      key('Digit2', 'keydown', true);
      key('Digit2', 'keyup');
      frame();
      expect(c.ui().handFocus).toEqual(focus);
      press('ArrowRight');
      frame();
      expect(c.ui().handFocus).toEqual({ card: 1 });
      const restored = reading();
      // Causal control: only after sampling the failure, let the missing up
      // arrive. On the canvas path no matching up ever arrives.
      if (where === 'outside') {
        pointer(where, 'pointerup');
        frame();
        expect(reading()).toEqual([names[1]]);
      }
      expect(c.ui().handFocus).toEqual({ card: 1 });
      expect(c.state()!.rider.pos).toEqual(pos);
      expect(c.state()!.charges).toEqual(charges);
      expect(c.state()!.run.overlay).toEqual({ ...before, inputFrom: hand.inputFrom });
      const picks = () => c.replay()!.inputs.flatMap(e => e.type === 'pick' ? [e.position] : []);
      expect(picks()).toEqual([]);
      expect(c.ui().handMoment?.name).toBe('rest');
      press('Digit2');
      for (let n = 0; n < handLimit() && c.state()!.run.overlay === hand; n++) frame();
      expect(picks()).toEqual([1]);
      expect(c.replay()!.inputs.slice(start).filter(e => e.type === 'steer' && (e.x || e.y))).toEqual([]);
      expect(restored).toEqual([names[1]]);
    } finally { game.destroy(); }
  });
}
