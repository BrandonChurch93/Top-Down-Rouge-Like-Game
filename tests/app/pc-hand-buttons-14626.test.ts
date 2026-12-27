// 037:10. The generic press path must not act on a mouse button that
// can't start a card pick. Use pc-hover's display boundary, not a fake deal.
import { RIDES_REAL_LOOP_MS } from './hand-head';
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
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

const width = 960, height = 540, dpr = 2;
const buttons = [[1, 4], [2, 2], [3, 8], [4, 16]] as const;
type Route = 'pick' | 'hold' | 'banish' | 'confirm' | 'reroll' | 'skip' | 'open hold' | 'open banish';

for (const pair of buttons)
  it('H1 pick ignores button ' + pair[0] + ' before fresh left', () => ride('pick', [pair]), RIDES_REAL_LOOP_MS);
for (const route of ['hold', 'banish', 'confirm', 'reroll', 'skip', 'open hold', 'open banish'] as const)
  it('H1 ignores nonleft mouse: ' + route, () => ride(route, buttons), RIDES_REAL_LOOP_MS);

async function ride(route: Route, pairs: readonly (readonly [number, number])[]) {
  expect(COMMITTED_FAULTS).toEqual([]);
  vi.stubGlobal('navigator', { userAgent: '', getGamepads: () => [] });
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
    if (c.halted() || sink.renders === n) throw new Error('Lost the live submit');
  };
  const key = (code: string, type = 'keydown', repeat = false) =>
    win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code, repeat, shiftKey: code === 'ShiftLeft' && type === 'keydown' }));
  type Point = readonly [number, number];
  function mouse(type: string, [clientX, clientY]: Point, button = 0, buttons = type === 'pointerdown' ? 1 : 0) {
    const e = Object.assign(new Event(type, { cancelable: true }), {
      clientX, clientY, pointerId: 1, pointerType: 'mouse', isPrimary: true,
      button, buttons, shiftKey: false, altKey: false, ctrlKey: false, metaKey: false,
    });
    Object.defineProperty(e, 'timeStamp', { value: time + 0.1 });
    (type === 'pointerdown' ? canvas : win).dispatchEvent(e);
    frame();
  }
  const tap = (code: string) => { key(code); key(code, 'keyup'); frame(); };
  const centre = (id: string): Point => {
    const control = sink.rendered!.controls.find(k => !k.unseen && k.id === id);
    if (!control?.enabled) throw Error('No enabled ' + id);
    const { x, y, width, height } = control.hit;
    return [(x + width / 2) / dpr, (y + height / 2) / dpr];
  };
  try {
    game.setTextSize(125);
    await saves.retry();
    await game.draw();
    frame();
    tap('Enter');
    for (let i = 0; i < handLimit(); i++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      if (c.state()?.run.overlay?.kind === 'hand') break;
    }
    const state = c.state()!, h = state.run.overlay;
    if (h?.kind !== 'hand') throw Error('Missing earned hand');
    expect([c.layout().family, c.window().touch, h.handNo, h.cards[1].item])
      .toEqual(['computer', false, 1, 'blight_curse']);
    for (let n = 0; n < handLimit() && c.ui().handMoment?.name !== 'rest'; n++) frame();
    frame();
    frame();
    expect(c.ui().handMoment?.name).toBe('rest');
    const outcome = () => structuredClone({
      screen: c.screen().id, mode: c.ui().handMode, moment: c.ui().handMoment?.name,
      hand: state.run.overlay, charges: state.charges, inputs: c.replay()!.inputs, awards: state.stats.cards,
    });
    function ignore(id: string) {
      const before = outcome();
      for (const [button, mask] of pairs) {
        const at = centre(id);
        mouse('pointerdown', at, button, mask);
        expect(outcome(), id + ' acted on nonleft down: ' + button).toEqual(before);
        mouse('pointermove', at, -1, mask);
        expect(outcome(), id + ' acted while held: ' + button).toEqual(before);
        mouse('pointerup', at, button);
        expect(outcome(), id + ' acted on nonleft up: ' + button).toEqual(before);
      }
    }
    const initial = { ...state.charges };
    const mode = route === 'confirm' ? 'banish' : route.replace('open ', '');
    if (mode !== 'pick') {
      const tool = 'run.card.tool_' + mode;
      if (route.startsWith('open ') || route === 'reroll' || route === 'skip') ignore(tool);
      const at = centre(tool);
      mouse('pointerdown', at);
      if (route === 'skip') expect(c.ui().handMoment).toMatchObject({ name: 'choice', by: 'skip' });
      else if (route === 'reroll') expect(state.charges.reroll).toBe(initial.reroll - 1);
      else expect(c.ui().handMode).toBe(mode);
      mouse('pointerup', at);
      if (route !== 'hold' && route !== 'banish' && route !== 'confirm') return;
      await game.draw();
      frame();
    }

    if (route !== 'confirm') ignore('card:1');
    const card = centre('card:1'), before = outcome();
    mouse('pointerdown', card);
    expect(outcome(), 'left must wait for release').toEqual(before);
    mouse('pointerup', card);
    if (mode === 'pick') {
      expect(c.ui().handMoment).toMatchObject({ name: 'choice', by: 'pick', chosen: 1 });
      for (let i = 1; i <= 24; i++) frame();
      expect(state.stats.cards).toBe(1);
      expect(c.replay()!.inputs).toEqual([{ type: 'pick', position: 1, tick: expect.any(Number) }]);
    } else if (mode === 'hold') {
      expect([h.cards[1].held, state.charges.hold]).toEqual([true, initial.hold - 1]);
    } else {
      expect([c.screen().id, h.banishAsk, state.charges.banish]).toEqual(['banish_confirm', 1, initial.banish]);
      await game.draw();
      frame();
      ignore('run.card.cancel');
      ignore('run.card.banish_confirm');
      const confirm = centre('run.card.banish_confirm');
      mouse('pointerdown', confirm);
      expect(state.charges.banish).toBe(initial.banish - 1);
      mouse('pointerup', confirm);
    }
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
}
