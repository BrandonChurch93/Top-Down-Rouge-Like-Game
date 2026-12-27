// 065 rules 2–5, 037 rule 10. A rejected click is not a missing mouse
// sample. Compare the same lift with and without the last held move.
// Same asset, DOM and renderer boundaries as 13584; no simulated hand,
// steering, replay, clock or weapon substituted. Not hardware evidence.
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
type Route = 'other' | 'blank' | 'moved' | 'outside' | 'cancel';

async function ride(route: Route, silent: boolean) {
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
    type Point = { x: number; y: number };
    const send = (kind: 'down' | 'move' | 'up' | 'cancel', p: Point, buttons = 0) => {
      const event = Object.assign(new Event('pointer' + kind, { cancelable: kind !== 'cancel' }), {
        pointerId: 1, pointerType: 'mouse', isPrimary: true, buttons,
        button: kind === 'down' || kind === 'up' ? 0 : -1, clientX: p.x, clientY: p.y,
      });
      Object.defineProperty(event, 'timeStamp', { value: time + 0.5 });
      (kind === 'down' ? canvas : win).dispatchEvent(event);
    };
    const wake = { x: width - 12, y: 151 };
    for (const hand of [1, 2]) {
      for (let i = 0; i < handLimit() && c.ui().handMoment?.name !== 'rest'; i++) {
        if (c.asking() || game.world().entering) await game.draw();
        const t = c.state()?.clock.tick;
        if (!silent && t === 1327) send('move', { x: width / 2, y: height / 2 });
        if (!silent && t === 1328) send('move', wake);
        if (t === 1330) expect([c.screen().id,c.faceLaid()?.side ?? null]).toEqual(['hud',silent ? null : 1]);
        frame();
      }
      const deal = c.state()?.run.overlay;
      if (deal?.kind !== 'hand') throw Error('Missing earned hand ' + hand);
      const slot = hand === 1 ? 1 : 0;
      expect([deal.handNo, deal.cards[slot].item]).toEqual([hand, hand === 1 ? 'blight_curse' : 'thunder_bell']);
      expect(c.state()?.clock.tick).toBe(hand === 1 ? 555 : 1331);
      if (hand === 2) break;
      for (let i = 0; i < 5; i++) frame();
      const digit = 'Digit' + (slot + 1);
      key(digit);
      for (let i = 0; i < 14; i++) frame();
      key(digit, 'keyup');
      const steps = ticksOf(settingNumber('level_up_choice_s'));
      for (let i = 0; i < steps; i++) {
        frame();
      }
      frame();
      expect(c.state()?.stats.cards).toBe(hand);
    }
    const s = c.state()!;
    const { view, rider, clock } = s;
    const w = win.innerWidth, h = win.innerHeight;
    const plane = (p: Point) => ({
      x: view.x + (p.x / w - 0.5) * view.w - rider.pos.x,
      y: view.y + (p.y / h - 0.5) * view.h - rider.pos.y,
    });
    const project = (p: Point) => {
      const { x, y } = plane(p);
      const k = STEER_GRID / Math.hypot(x, y);
      return { side: Math.sign(x), x: Math.round(x * k), y: Math.round(y * k) };
    };

    // A is on the left. B deliberately has the opposite bearing.
    // Keep a real left steer down across both the rejected click and the
    // fresh keyboard selection: steering is not a reason to ignore Face.
    key('KeyA');
    frame();
    const centre = (id: string, fraction: number) => {
      const box = game.placed(id)!;
      return { x: box.x + box.width / 2, y: box.y + box.height * fraction };
    };
    const hits = (p: Point) => game.controls().filter(k => k.enabled && p.x >= k.x && p.y >= k.y
      && p.x < k.x + k.width && p.y < k.y + k.height).map(k => k.id);
    const a = centre('card:0', .2);
    const b = route === 'blank' ? { x: width - 3, y: height - 3 } : centre('card:2', .8);
    const outside = { x: width + 5, y: b.y };
    const point = route === 'outside' || route === 'cancel' ? a : b;
    const dead = settingNumber('mouse_steer_deadzone_L');
    for (const p of [a, b]) expect(Math.hypot(plane(p).x, plane(p).y)).toBeGreaterThan(dead);
    expect([project(a).side, project(b).side]).toEqual([-1, 1]);
    expect(b.x - a.x).toBeGreaterThan(dead * width / view.w);
    const picks = () => c.replay()!.inputs.filter(k => k.type === 'pick');
    const prior = picks(), gear = () => s.build.weapons.map(k => k.item);
    expect(prior).toHaveLength(1);
    const noPick = () => {
      expect([clock.tick, c.ui().handMoment?.name, s.stats.cards, gear(), picks()])
        .toEqual([1331, 'rest', 1, ['greatsword', 'blight_curse'], prior]);
    };
    send('move', a);
    frame();
    expect(hits(a)).toEqual(['card:0']);
    send('down', a, 1);
    frame();
    noPick();
    expect(hits(b)).toEqual(route === 'blank' ? [] : ['card:2']);
    if (route === 'moved') send('move', b, 1);
    if (route === 'cancel') send('cancel', b);
    else send('up', route === 'outside' ? outside : b);
    frame();
    noPick();
    key('Digit1');
    frame();
    noPick();
    key('Digit1', 'keyup');
    const gate = s.run.gateTick, start = c.replay()!.inputs.length;
    const steps = ticksOf(settingNumber('level_up_choice_s'));
    expect(steps).toBe(24);
    for (let i = 0; i < steps; ++i) {
      frame();
      expect(c.ui().handMoment).toMatchObject({ name: 'choice', step: i, steps, chosen: 0, by: 'pick' });
      expect([clock.tick, s.run.gateTick, s.stats.cards, c.replay()!.inputs.length, picks()])
        .toEqual([1331, gate, 1, start, prior]);
    }
    const first = silent ? null : project(point);
    const sample = () => ({ tick: clock.tick, g: s.run.gateTick, screen: c.screen().id, face: c.faceLaid(),
      forward: wayForward(s), riding: { ...rider.dir }, inputs: c.replay()!.inputs.slice(start) });
    frame();
    const hud = sample();
    expect([hud.screen, s.run.overlay, c.ui().handMoment, hud.tick, hud.g, s.stats.cards, rider.steer, gear(), picks()])
      .toEqual(['hud', null, null, 1332, gate + 1, 2, { x: -STEER_GRID, y: 0 },
        ['greatsword', 'blight_curse', 'thunder_bell'], [...prior, { type: 'pick', position: 0, tick: gate }]]);
    // No new mouse travel for the awake rider. For the silent rider,
    // echo the actual last valid sample once. A stationary echo cannot
    // be charged for distance traveled under the hand.
    if (silent) send('move', point);
    frame();
    const echo = sample();
    console.log('13796 return', JSON.stringify({ route, silent, a, b, point, first, gate, hud, echo }));
    expect.soft(hud.face).toEqual(first);
    expect.soft(hud.inputs.filter(k => k.type === 'face'))
      .toEqual(first ? [{ type: 'face', tick: gate, ...first }] : []);
    if (first) {
      const len = Math.hypot(first.x, first.y);
      expect.soft(hud.forward.x).toBeCloseTo(first.x / len, 8);
      expect.soft(hud.forward.y).toBeCloseTo(first.y / len, 8);
    } else {
      expect.soft([hud.forward, echo.face, echo.inputs.filter(k => k.type === 'face')])
        .toEqual([hud.riding, null, []]);
    }

    // The first new Greatsword wind-up on this deal is cut two. It
    // latches once. Reproject against the pre-step view as the rider moves;
    // do not compare to the bearing from the much earlier release.
    let tell: { tick: number; until: number; actual: number; expected: number; fromA: number; fromB: number } | undefined;
    for (let i = 0; i < 90; ++i) {
      const left = project(a), right = project(b);
      frame();
      const k = s.shapes.find(z => z.weapon === 'greatsword' && z.from === clock.tick);
      if (k?.shape.kind !== 'sector') continue;
      const arc = k.shape;
      if (!tell && k.phase === 'tell') {
        const offset = arc.halfAngle - settingNumber('w_greatsword_overlap_deg') * Math.PI / 360;
        const angle = (p: Point) => Math.atan2(p.y, p.x) + offset;
        const bearing = point === a ? left : right;
        tell = { tick: clock.tick, until: k.until, actual: arc.dir, expected: angle(silent ? rider.dir : bearing),
          fromA: angle(left), fromB: angle(right) };
        expect.soft(c.faceLaid()).toEqual(silent ? null : bearing);
      } else if (tell && k.phase === 'live') {
        const inputs = c.replay()!.inputs.slice(start).filter(k => k.type === 'face');
        console.log('13796 strike', JSON.stringify({ route, silent, tell, live: clock.tick, actual: arc.dir,
          face: c.faceLaid(), inputs }));
        expect([clock.tick, arc.dir]).toEqual([tell.until + 1, tell.actual]);
        expect.soft(arc.dir).toBeCloseTo(tell.expected, 6);
        if (silent) expect.soft(inputs).toEqual([]);
        expect(picks()).toHaveLength(2);
        return;
      }
    }
    throw Error('Missing first fresh Greatsword tell and live sector');
  } finally {
    game.destroy();
    vi.unstubAllGlobals();
  }
}

for (const route of ['other', 'blank', 'moved', 'outside', 'cancel'] as const) {
  for (const silent of [false, true]) {
    it('Face after rejected H2 click: ' + route + ', silent=' + silent, () => ride(route, silent), RIDES_REAL_LOOP_MS);
  }
}
