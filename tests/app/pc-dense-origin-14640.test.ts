// Like pc-dense-key-14039, change devices after a successful release.
// PC100 has a sample strip, not the native PC125 rack. Check provenance
// against independent non-key rides instead of inferring it from Shift.
import { PAD } from '../../src/app/inputs/gamepad';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit } from './helpers';
import { itemAddress } from '../../src/ui/item-art';
import type { Rect } from '../../src/ui/window-rule';
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';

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

const cx = (r: Rect) => r.x + r.width / 2;
const cy = (r: Rect) => r.y + r.height / 2;
const coords = (r: Rect) => [r.x, r.y, r.width, r.height];
const matches = (a: Rect, b: Rect) => coords(a).every((v, i) => Math.abs(v - coords(b)[i]) < 1e-6);
type Source = 'keys' | 'mouse' | 'pad';
it('dense PC100: the keyboard departure survives a blank click', async () => {
  const { trace, end } = await ride(2, 'keys', true);
  expect(trace).toHaveLength(16);
  expect(trace.at(-1)).toEqual([end]);
}, RIDES_REAL_LOOP_MS);
for (const source of ['mouse', 'pad'] as const)
  it('dense PC100: late Shift cannot lend the keyboard departure to ' + source, async () => {
    const steady = await ride(2, source, false);
    expect(await ride(2, source, true)).toEqual(steady);
  }, RIDES_REAL_LOOP_MS);
it('PC100 fractional scale keeps its own delivery through a device change', async () => {
  const steady = await ride(1.5, 'keys', false);
  expect(await ride(1.5, 'keys', true)).toEqual(steady);
}, RIDES_REAL_LOOP_MS);

async function ride(dpr: number, source: Source, change: boolean) {
  const width = 1920 / dpr, height = 1080 / dpr;
  let button = -1;
  vi.stubGlobal('navigator', { userAgent: '', getGamepads: () => source !== 'pad' ? [] :
    [{ connected: true, id: 'Xbox Wireless Controller', mapping: 'standard', index: 0,
      axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, (_, i) =>
        ({ pressed: i === button, touched: i === button, value: Number(i === button) })) }] });
  expect(COMMITTED_FAULTS).toEqual([]);
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: width, innerHeight: height, devicePixelRatio: dpr,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: fine)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: width * dpr, height: height * dpr, style: {}, clientWidth: width,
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
    if (c.halted() || sink.renders !== n + 1 || !sink.rendered) throw new Error('Lost the live submit');
  };
  const key = (code: string, type = 'keydown', repeat = false) =>
    win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code, repeat, shiftKey: code === 'ShiftLeft' && type === 'keydown' }));
  function pointer(type: 'pointerdown' | 'pointermove' | 'pointerup' | 'click', clientX = 2, clientY = 2) {
    const move = type === 'pointermove', down = type === 'pointerdown';
    const event = Object.assign(new Event(type, { cancelable: true }), {
      clientX, clientY, pointerId: 1, pointerType: 'mouse',
      isPrimary: true, button: move ? -1 : 0, buttons: down ? 1 : 0,
      shiftKey: false, altKey: false, ctrlKey: false, metaKey: false,
    });
    Object.defineProperty(event, 'timeStamp', { value: time + 0.1 });
    (down || type === 'click' ? canvas : win).dispatchEvent(event);
  }
  try {
    game.setTextSize(100);
    await saves.retry();
    await game.draw();
    frame();
    if (source === 'pad') { button = PAD.a; frame(); button = -1; }
    else { key('Enter'); key('Enter', 'keyup'); }
    const layout = c.layout();
    expect(layout).toMatchObject({ family: 'computer', widthPx: width * dpr, heightPx: height * dpr });
    const choice = ticksOf(settingNumber('level_up_choice_s'));
    const flyFrom = settingNumber('level_up_choice_fly_from_s');
    const fly = ticksOf(flyFrom), land = ticksOf(flyFrom + settingNumber('level_up_choice_fly_s'));
    const picks = () => c.replay()!.inputs.filter(i => i.type === 'pick');
    for (let i = 0; i < handLimit() && c.ui().handMoment?.name !== 'rest'; i++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
    }
    const state = c.state()!, hand = state.run.overlay;
    if (hand?.kind !== 'hand' || hand.handNo !== 1) throw Error('No H1');
    const item = hand.cards[1].item!;
    const art = () => sink.rendered!.items.flatMap(i => i.kind !== 'text' && i.alpha > 0
      && i.art?.address === itemAddress(item) ? [i.rect] : []);
    for (let i = 0; i < 5; i++) frame();
    const card = sink.rendered!.controls.find(k => k.id === 'card:1' && k.enabled && !k.unseen)!.drawn;
    const x = cx(card) / dpr, y = cy(card) / dpr;
    if (source === 'mouse') pointer('pointerdown', x, y);
    else if (source === 'pad') {
      for (let i = 0; i < 8 && game.focus() !== 'card:1'; i++) {
        button = PAD.right; frame(); button = -1; frame();
      }
      expect(game.focus()).toBe('card:1');
      button = PAD.a;
    } else key('Digit2');
    frame();
    const gate = state.run.gateTick;
    const start = art()[0];
    expect(start).toBeDefined();
    if (source === 'mouse') pointer('pointerup', x, y);
    else if (source === 'pad') button = -1;
    else key('Digit2', 'keyup');
    const trace: Rect[][] = [];
    for (let step = 0; step < choice; step++) {
      if (change && source === 'keys' && step === 12) { pointer('pointermove'); pointer('pointerdown'); }
      if (change && source === 'keys' && step === 13) { pointer('pointerup'); pointer('click'); }
      if (change && source !== 'keys' && step === 17) key('ShiftLeft');
      frame();
      const m = c.ui().handMoment!;
      expect(m).toMatchObject({ name: 'choice', step, by: 'pick', chosen: 1 });
      expect([state.run.gateTick, state.stats.cards, picks()]).toEqual([gate, 0, []]);
      if (step >= fly) trace.push(art().slice(Number(m.parts.cards[1].light > 0)));
    }
    frame();
    const end = art()[0];
    expect([c.screen().id, state.stats.cards, picks()]).toEqual(['hud', 1, [{ type: 'pick', position: 1, tick: gate }]]);
    if (source === 'keys' && dpr === 2) for (let i = fly; i <= land; i++) {
      const t = (i - fly) / (land - fly), share = t * t * (3 - 2 * t);
      const expected = coords(start).map((v, k) => v + share * (coords(end)[k] - v));
      const cue = trace[i - fly];
      expect.soft(cue.length === 1 && matches(cue[0], { x: expected[0], y: expected[1],
        width: expected[2], height: expected[3] }), 'actual W2 inset path C' + i).toBe(true);
    }
    return { trace, end };
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
}
