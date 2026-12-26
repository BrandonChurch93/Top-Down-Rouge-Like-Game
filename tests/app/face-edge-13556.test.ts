// 065 rules 2, 3, 5. Test delivered handler samples, not browser capture or hardware.
// PC13327's display, asset and DOM boundary. No replacement input, hand, sim, clock or attack.
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit } from './helpers';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import { settingNumber } from '../../src/data/index';
import { STEER_GRID, ticksOf, wayForward } from '../../src/sim/contract/index';

const sink = vi.hoisted(() => ({ renders: 0 }));
vi.mock('../../src/core/renderer', () => ({
  createStage: async () => ({
    renderer: { resize() {}, render() { sink.renders++; }, destroy() {} },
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
      show() {}
      destroy() {}
    },
  };
});

const width = 960, height = 540;
type Route = 'held' | 'free' | 'silent';
async function ride(route: Route) {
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
  const key = (code: string, type = 'keydown') =>
    win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code, repeat: false, shiftKey: false }));
  try {
    await game.draw();
    frame();
    key('Enter');
    key('Enter', 'keyup');

    expect(c.layout()).toMatchObject({ family: 'computer', widthPx: width, heightPx: height });
    expect(c.store.setting('mouse_control_mode')).toBe('face');
    // Earn Curse then Bell by keyboard; start riding left as the second choice lands.
    for (const hand of [1, 2]) {
      for (let i = 0; i < handLimit() && c.ui().handMoment?.name !== 'rest'; i++) {
        if (c.asking() || game.world().entering) await game.draw();
        frame();
      }
      const deal = c.state()?.run.overlay;
      if (deal?.kind !== 'hand') throw Error('Missing earned hand ' + hand);
      const slot = hand === 1 ? 1 : 0;
      expect([deal.handNo, deal.cards[slot].item]).toEqual([hand, hand === 1 ? 'blight_curse' : 'thunder_bell']);
      for (let i = 0; i < (hand === 1 ? 5 : 3); i++) frame();
      const digit = 'Digit' + (slot + 1);
      key(digit);
      for (let i = 0; i < (hand === 1 ? 14 : 7); i++) frame();
      key(digit, 'keyup');
      const steps = ticksOf(settingNumber('level_up_choice_s'));
      for (let i = 0; i < steps; i++) {
        if (hand === 2 && i === steps - 2) key('KeyA');
        frame();
      }
      frame();
      expect(c.state()?.stats.cards).toBe(hand);
    }
    const s = c.state()!;
    expect(s.build.weapons.map(w => w.item)).toEqual(['greatsword', 'blight_curse', 'thunder_bell']);
    const { view, rider, clock } = s;
    const w = win.innerWidth, h = win.innerHeight;
    type Point = { x: number; y: number };
    const edge = { x: w - 3, y: 151 }, beyond = { x: w + 4, y: edge.y };
    const low = { x: beyond.x, y: h - 55 }, back = { x: w - 40, y: h - 155 };
    const send = (kind: 'down' | 'move' | 'up' | 'leave', p: Point, buttons = 0) => {
      const event = Object.assign(new Event('pointer' + kind, { cancelable: kind !== 'leave' }), {
        pointerId: 1, pointerType: 'mouse', isPrimary: true, buttons,
        button: kind === 'down' || kind === 'up' ? 0 : -1, clientX: p.x, clientY: p.y,
      });
      Object.defineProperty(event, 'timeStamp', { value: time + 0.5 });
      (kind === 'down' ? canvas : kind === 'leave' ? doc.documentElement : win).dispatchEvent(event);
    };
    const plane = (p: Point) => ({
      x: view.x + (p.x / w - 0.5) * view.w - rider.pos.x,
      y: view.y + (p.y / h - 0.5) * view.h - rider.pos.y,
    });
    const project = (p: Point) => {
      const { x, y } = plane(p);
      const k = STEER_GRID / Math.hypot(x, y);
      return { side: Math.sign(x), x: Math.round(x * k), y: Math.round(y * k) };
    };

    // Client point, not frozen direction: project again BEFORE every live step.
    const read = (point: Point | null) => {
      const expected = point && project(point);
      const before = clock.tick;
      frame();
      expect([clock.tick, c.screen().id, rider.steer, rider.dir.x])
        .toEqual([before + 1, 'hud', { x: -STEER_GRID, y: 0 }, -1]);
      expect.soft(c.faceLaid(), route + ' at T' + clock.tick).toEqual(expected);
      if (expected) {
        const length = Math.hypot(expected.x, expected.y);
        expect.soft(wayForward(s).y).toBeCloseTo(expected.y / length, 9);
      }
    };
    send('move', { x: w / 2, y: h / 2 });
    read(null);
    if (route === 'silent') {
      send('move', low);
      read(null);
      send('move', { x: w / 2 + 1, y: h / 2 });
      read(null);
      send('move', edge);
      read(edge);
      return;
    }
    send('move', edge);
    if (route === 'free') {
      // The valid move that wakes the pointer and the leave precede the SAME reading.
      send('leave', beyond);
      read(edge);
      for (const p of [{ x: w, y: 485 }, { x: 250, y: h }, { x: -1, y: 200 }, { x: 100, y: -1 }]) {
        send('move', p);
        read(edge);
      }
      send('move', { x: 0, y: 0 });
      read({ x: 0, y: 0 });
    } else {
      // Y13538: stage left, no documentElement leave. The window still heard both moves.
      send('down', edge, 1);
      read(edge);
      send('move', beyond, 1);
      read(edge);
      send('move', low, 1);
      read(edge);
      send('up', low);
      let tell: { center: number; until: number } | undefined;
      let struck = false;
      for (let i = 0; i < 90 && !struck; i++) {
        const aim = project(edge);
        read(edge);
        const cut = s.shapes.find(a => a.weapon === 'greatsword' && a.from === clock.tick);
        if (cut?.shape.kind !== 'sector') continue;
        const arc = cut.shape;
        if (cut.phase === 'tell') {
          const offset = arc.halfAngle - settingNumber('w_greatsword_overlap_deg') * Math.PI / 360;
          // This second stroke sweeps clockwise. Do not accept its mirror.
          expect.soft(arc.dir, 'new tell at T' + clock.tick).toBeCloseTo(Math.atan2(aim.y, aim.x) + offset, 6);
          tell = { center: arc.dir, until: cut.until };
        } else if (tell && cut.phase === 'live') {
          expect([cut.from, arc.dir]).toEqual([tell.until + 1, tell.center]);
          struck = true;
        }
      }
      expect(struck).toBe(true);
    }
    send('move', back);
    read(back);
  } finally {
    game.destroy();
    vi.unstubAllGlobals();
  }
}

it('Face: dragging outside and lifting there preserves the last valid place through the next cut', () => ride('held'), RIDES_REAL_LOOP_MS);
it('Face: leave does not swallow a valid move; free exterior motion cannot replace it', () => ride('free'), RIDES_REAL_LOOP_MS);
it('Face: outside travel neither wakes a silent pointer nor changes its origin', () => ride('silent'), RIDES_REAL_LOOP_MS);
