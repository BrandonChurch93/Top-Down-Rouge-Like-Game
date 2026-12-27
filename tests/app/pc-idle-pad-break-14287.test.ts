// Interrupt the silent-pad mouse picture, never the accepted ordinary pick.
// Use the same external seams as the sealed PC125 comparison.
import { RIDES_REAL_LOOP_MS } from './hand-head';
import '../ui/fit/limit-loop';
import styles from '../../src/data/ui/styles.json';
import { parsePaint } from '../../src/ui/compose';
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


type Change = 'active' | 'touched' | 'swap' | 'loss' | 'replug' | 'second' | 'Shift' | 'prior' | 'arrival';
const bell = itemAddress('thunder_bell'), gold = parsePaint(styles.focus_ring.gold)!;
const width = 960, height = 540, dpr = 2, x = 183, y = 327;
const choice = ticksOf(settingNumber('level_up_choice_s'));
const fly = ticksOf(settingNumber('level_up_choice_fly_from_s'));
const id = 'Xbox Wireless Controller';

async function ride(change: Change, held: boolean, calm: boolean) {
  let pulse = false, reads = 0, attached = change !== 'arrival';
  const beforePress = change === 'prior' || change === 'arrival';
  vi.stubGlobal('navigator', { userAgent: '', getGamepads: () => {
    if (!attached) return [];
    const event = pulse ? change : null;
    if (event) reads++;
    const pad = { connected: true, id: event === 'swap' ? id + ' II' : id, mapping: 'standard', index: 0,
      axes: [event === 'prior' ? 0.01 : 0, 0, event === 'active' ? 1 : 0, 0], buttons: Array.from({ length: 17 }, (_, i) =>
        ({ pressed: false, touched: event === 'touched' && i === 0, value: 0 })) };
    return event === 'loss' ? [] : event === 'second' ? [pad, { ...pad, index: 1 }] : [pad];
  } });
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
  function mouse(down: boolean) {
    const e = Object.assign(new Event(down ? 'pointerdown' : 'pointerup', { cancelable: true }), {
      clientX: x, clientY: y, pointerId: 1, pointerType: 'mouse', isPrimary: true,
      button: 0, buttons: down ? 1 : 0, shiftKey: false, altKey: false, ctrlKey: false, metaKey: false,
    });
    Object.defineProperty(e, 'timeStamp', { value: time + 0.1 });
    (down ? canvas : win).dispatchEvent(e);
  }

  try {
    if (calm) c.setReduceMotion('on');
    game.setTextSize(125);
    await saves.retry();
    await game.draw();
    frame();
    key('Enter');
    key('Enter', 'keyup');
    async function reach(no: number) {
      for (let i = 0; i < handLimit(); i++) {
        if (c.asking() || game.world().entering) await game.draw();
        frame();
        const hand = c.state()?.run.overlay;
        if (hand?.kind !== 'hand') continue;
        expect(hand.handNo).toBe(no);
        for (let j = 0; j < handLimit() && c.ui().handMoment?.name !== 'rest'; j++) frame();
        expect(c.ui().handMoment?.name).toBe('rest');
        return hand;
      }
      throw Error('Missing hand ' + no);
    }
    await reach(1);
    key('Digit2');
    frame();
    key('Digit2', 'keyup');
    for (let i = 0; i <= choice; i++) frame();
    expect((await reach(2)).cards[0].item).toBe('thunder_bell');
    if (beforePress) {
      attached = true;
      draw(true);
      draw(false);
    }
    const state = c.state()!, gate = state.run.gateTick, tick = state.clock.tick;
    const balance = structuredClone(state.charges);
    const picks = () => c.replay()!.inputs.filter(i => i.type === 'pick');
    const gear = () => state.build.weapons.map(w => [w.item, w.rank]);
    const prior = picks(), before = gear();
    expect(prior).toHaveLength(1);
    expect(before[1]).toEqual(['blight_curse', 1]);
    function draw(interrupt: boolean) {
      pulse = interrupt;
      if (interrupt && change === 'replug') {
        win.dispatchEvent(Object.assign(new Event('gamepaddisconnected'), { gamepad: { id, index: 0, connected: false } }));
        win.dispatchEvent(Object.assign(new Event('gamepadconnected'), { gamepad: { id, index: 0, connected: true } }));
      }
      if (interrupt && change === 'Shift') key('ShiftLeft');
      frame();
      pulse = false;
    }
    mouse(true);
    for (let i = 1; i <= 5; i++) {
      draw(held && i === 2);
      expect([state.clock.tick, state.run.gateTick, c.ui().handMoment?.name, picks(), gear(), state.charges])
        .toEqual([tick, gate + i, 'rest', prior, before, balance]);
    }
    mouse(false);
    const rows = Array.from({ length: choice }, (_, step) => {
      draw(!beforePress && !held && step === 12);
      const m = c.ui().handMoment;
      const ink = sink.rendered!.items.flatMap(i => i.kind !== 'text' && i.alpha > 0 ? [i] : []);
      const slots = ink.filter(i => i.piece?.part === 'slot.hud' || i.piece?.part === 'slot.hud.final');
      const art = ink.filter(i => i.art?.address === bell).map(i => i.rect);
      const same = (a: Rect, b: Rect) => a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height;
      const rings = ink.filter(i => !i.piece && i.stroke?.color === gold.color && i.stroke.alpha > 0 && i.strokeW > 0
        && slots.some(s => same(s.rect, i.rect))).map(i => i.rect);
      return structuredClone({ step, art, rings, target: slots[2]?.rect, source: Number((m?.parts.cards[0]?.light ?? 0) > 0),
        seen: [m?.name, m?.step, m?.chosen, m?.by, state.clock.tick, state.run.gateTick, picks(), gear(), state.charges] });
    });
    frame();
    console.log('PC14287', JSON.stringify({ change, held, calm, reads, gate, tick,
      trace: rows.map(r => [r.art.length - r.source, r.rings.length]), picks: picks(), gear: gear() }));
    expect(reads).toBeGreaterThan(0);
    expect([state.clock.tick, state.run.gateTick, picks(), gear(), state.charges, state.stats.cards])
      .toEqual([tick + 1, gate + 6, [...prior, { type: 'pick', position: 0, tick: gate + 5 }],
        [...before, ['thunder_bell', 1]], balance, 2]);
    for (const r of rows) {
      const live = change === 'Shift' || (!beforePress && !held && r.step < 12);
      expect(r.seen).toEqual(['choice', r.step, 0, 'pick', tick, gate + 5, prior, before, balance]);
      expect(r.art, 'C' + r.step).toHaveLength(r.source + Number(live && !calm && r.step >= fly));
      expect(r.rings, 'C' + r.step).toEqual(live && calm ? [r.target] : []);
    }
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
}

for (const calm of [false, true]) {
  for (const change of ['active', 'touched', 'swap', 'loss', 'replug', 'second', 'Shift', 'prior', 'arrival'] as const) {
    const early = change === 'prior' || change === 'arrival';
    for (const held of early || change === 'Shift' ? [false] : [true, false]) {
      it('PC125 silent pad ' + change + (early ? ' before press' : held ? ' held' : ' after lift') + (calm ? ' calm' : ' full'), async () => {
        expect(COMMITTED_FAULTS).toEqual([]);
        await ride(change, held, calm);
      }, RIDES_REAL_LOOP_MS);
    }
  }
}
