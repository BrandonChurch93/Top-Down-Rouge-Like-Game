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
type Route = 'active' | 'control' | 'quietControl' | 'reenter' | 'outside' | 'silent';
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
    type Point = { x: number; y: number };
    const send = (kind: 'down' | 'move' | 'up' | 'leave', p: Point, buttons = 0) => {
      const event = Object.assign(new Event('pointer' + kind, { cancelable: kind !== 'leave' }), {
        pointerId: 1, pointerType: 'mouse', isPrimary: true, buttons,
        button: kind === 'down' || kind === 'up' ? 0 : -1, clientX: p.x, clientY: p.y,
      });
      Object.defineProperty(event, 'timeStamp', { value: time + 0.5 });
      (kind === 'down' ? canvas : kind === 'leave' ? doc.documentElement : win).dispatchEvent(event);
    };
    const silent = route === 'silent' || route === 'quietControl';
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

    const hit = game.controls().find(k => k.enabled && k.id === 'card:0')!;
    const box = game.placed(hit.id)!;
    const at = (f: number) => ({ x: box.x + box.width / 2, y: box.y + box.height * f });
    const a = at(.2), b = at(.8), out = { x: width + 5, y: b.y };
    const dead = settingNumber('mouse_steer_deadzone_L');
    expect(b.y - a.y).toBeGreaterThan(dead * width / view.w);
    for (const p of [a,b]) {
      expect(p.x > hit.x && p.x < hit.x + hit.width && p.y > hit.y && p.y < hit.y + hit.height).toBe(true);
      expect(Math.hypot(plane(p).x, plane(p).y)).toBeGreaterThan(dead);
    }
    expect(project(a)).not.toEqual(project(b));
    send('move', a);
    frame();
    send('down', a, 1);
    frame();
    if (route === 'outside' || route === 'reenter') send('move', out, 1);
    if (route === 'outside') {
      send('up', out);
      frame();
      expect([c.ui().handMoment?.name, s.stats.cards]).toEqual(['rest', 1]);
      key('Digit1');
      frame();
      key('Digit1', 'keyup');
    } else {
      if (route === 'control' || route === 'quietControl') send('move', b, 1);
      send('up', b);
    }
    const gate = s.run.gateTick, start = c.replay()!.inputs.length;
    const steps = ticksOf(settingNumber('level_up_choice_s'));
    for (let i = 0; i < steps; i++) {
      frame();
      expect(c.ui().handMoment).toMatchObject({ name: 'choice', step: i, steps, chosen: 0, by: 'pick' });
      expect([clock.tick, s.run.gateTick, s.stats.cards, c.replay()!.inputs.length]).toEqual([1331, gate, 1, start]);
    }
    // 065:45-48: last valid point, not frozen aim. A screen cannot wake a silent mouse.
    const point = route === 'outside' ? a : b;
    const first = silent ? null : project(point);
    const row = () => ({ tick: clock.tick, g: s.run.gateTick, screen: c.screen().id, face: c.faceLaid(),
      forward: wayForward(s), inputs: c.replay()!.inputs.slice(start) });
    const pa = project(a), pb = project(b);
    frame();
    const hud = row();
    console.log(JSON.stringify({route, a,b,dead,pa,pb,gate,steps,hud,gear:s.build.weapons.map(k=>k.item)}));
    expect([hud.screen, s.run.overlay, c.ui().handMoment, clock.tick, s.run.gateTick, s.stats.cards, rider.steer,
      s.build.weapons.map(k=>k.item), hud.inputs.filter(i=>i.type==='pick')])
      .toEqual(['hud',null,null,1332,gate+1,2,{x:0,y:0},['greatsword','blight_curse','thunder_bell'],
        [{type:'pick',position:0,tick:gate}]]);
    if (silent) {
      send('move', b);
      frame();
      const echo = row();
      send('move', wake);
      const expected = project(wake);
      frame();
      console.log(JSON.stringify({route,echo,awake:row(),expected}));
      expect(c.faceLaid()).toEqual(expected);
      expect([hud.face,echo.face,echo.inputs.filter(i=>i.type==='face')]).toEqual([null,null,[]]);
      return;
    }
    let tell: {t:number; until:number; dir:number; want:number; fromA:number; fromB:number} | undefined;
    for (let i = 0; i < 90; i++) {
      const left = project(a), right = project(b);
      frame();
      const k = s.shapes.find(z=>z.weapon==='greatsword' && z.from===clock.tick);
      if (k?.shape.kind !== 'sector') continue;
      const arc = k.shape;
      if (k.phase === 'tell') {
        // Greatsword second cut reads once at its tell, sweeps clockwise.
        const offset = arc.halfAngle - settingNumber('w_greatsword_overlap_deg') * Math.PI / 360;
        const centre = (p: Point) => Math.atan2(p.y,p.x) + offset;
        tell = {t:clock.tick,until:k.until,dir:arc.dir,want:centre(point===a?left:right),fromA:centre(left),fromB:centre(right)};
      } else if (tell && k.phase === 'live') {
        console.log(JSON.stringify({route,tell,live:clock.tick,dir:arc.dir,face:c.faceLaid()}));
        expect([clock.tick,arc.dir]).toEqual([tell.until+1,tell.dir]);
        expect.soft(arc.dir).toBeCloseTo(tell.want,6);
        expect.soft(hud.face).toEqual(first);
        expect.soft(hud.inputs.filter(i=>i.type==='face')).toEqual([{type:'face',tick:gate,...first}]);
        expect(hud.forward.y).toBeCloseTo(first!.y / Math.hypot(first!.x,first!.y), 8);
        return;
      }
    }
    throw Error('No fresh tell and live sector');
  } finally {
    game.destroy();
    vi.unstubAllGlobals();
  }
}

it('Active Face: A down B up without move', () => ride('active'), RIDES_REAL_LOOP_MS);
it('Active Face control: move B before up', () => ride('control'), RIDES_REAL_LOOP_MS);
it('Silent Face: echo after shifted up is stationary', () => ride('silent'), RIDES_REAL_LOOP_MS);
it('Silent Face control: echo after held move B', () => ride('quietControl'), RIDES_REAL_LOOP_MS);
it('Active Face: outside then reenter by B up', () => ride('reenter'), RIDES_REAL_LOOP_MS);
it('Active Face: outside up cancels and retains A through keyboard pick', () => ride('outside'), RIDES_REAL_LOOP_MS);
