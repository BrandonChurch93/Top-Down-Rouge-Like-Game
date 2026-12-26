// Y11638 paired synthetic window lifecycle. No claim about hardware event order.
// Same renderer and artwork boundaries. The game owns its listeners, steps and projection.
import '../ui/fit/limit-loop';
import type { Container } from 'pixi.js';
import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { LIVE_SCREENS } from '../../src/ui/flow';
import type { Composed } from '../../src/ui/compose';
import { handLimit, SEED } from './helpers';

const sink = vi.hoisted(() => ({
  shown: null as Composed | null, submits: 0, resizes: 0,
}));
vi.mock('../../src/core/renderer', async () => {
  const { Container } = await import('pixi.js');
  return { createStage: async (canvas: HTMLCanvasElement) => {
    const screen = { width: canvas.width, height: canvas.height };
    return {
      renderer: {
        screen, resolution: 1,
        resize(width: number, height: number) {
          sink.resizes++;
          canvas.width = screen.width = width;
          canvas.height = screen.height = height;
        },
        render(input: Container | { container: Container; target?: unknown }) {
          if (input instanceof Container || !input.target) sink.submits++;
        },
        destroy() {},
      },
      context: { lost: () => false, losses: () => 0, onChange() {} },
      gl: { isContextLost: () => false },
    };
  }, finish() {} };
});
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
  return { createLevelScene: () => ({ root: new Container({ label: 'field' }), setReduceMotion() {}, reset() {}, tick() {},
    resize() {}, draw() {}, destroy() {} }) };
});
vi.mock('../../src/ui/paint', async () => {
  const { Container } = await import('pixi.js');
  const { COMMITTED } = await import('../../src/ui/kit-register');
  return {
    committedKit: () => ({ register: COMMITTED, ready: Promise.resolve(), stamp: () => 0, face: () => 'Vollkorn',
      texture: () => undefined, faults: () => [] }),
    ScreenPainter: class {
      root = new Container({ label: 'page' });
      guest() {}
      ahead() {}
      move() {}
      show(page: Composed | null) { sink.shown = page; }
      destroy() {}
    },
  };
});

afterEach(() => {
  sink.shown = null;
  vi.unstubAllGlobals();
});

it.each(['hidden', 'hidden then pagehide', 'pagehide then hidden'].flatMap(order =>
  [1, 1.125].map(d => ({order,d}))))('$order then Escape, DPR $d', async ({order,d}) => {
  let probes = 0;
  const media = (q: string) => Object.assign(new EventTarget(), { matches: q === '(resolution: ' + win.devicePixelRatio + 'dppx)' });
  vi.stubGlobal('navigator', { userAgent: '', maxTouchPoints: 2 });
  vi.stubGlobal('__composed', undefined);
  const { createAppGame } = await import('../../src/app/game');
  const win: EventTarget & { devicePixelRatio: number } = Object.assign(new EventTarget(), {
    innerWidth: 1024, innerHeight: 768, devicePixelRatio: 1, matchMedia: media,
  });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() { probes++; } }, createElement: () => ({ style: {}, remove() {} }) });
  const padding = { paddingLeft: '0', paddingTop: '0' };
  class Canvas extends EventTarget {
    width = 1024; height = 768; style = { width: '', height: '' };
    isConnected = true; hidden = false;
    checkVisibility() { return true; }
    get clientWidth() { return parseFloat(this.style.width) || this.width; }
    get clientHeight() { return parseFloat(this.style.height) || this.height; }
    getBoundingClientRect() { return { left: 0, top: 0, width: this.clientWidth, height: this.clientHeight }; }
  }
  const canvas = new Canvas();
  let next!: FrameRequestCallback, time = 0;
  vi.stubGlobal('window', win);
  vi.stubGlobal('document', doc);
  vi.stubGlobal('getComputedStyle', () => padding);
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => { next = f; return 1; });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement,
    drive: 'clock' }, saves);
  const c = game.core;
  const backing = (scale: number) => {
    expect([canvas.width, canvas.height, canvas.clientWidth, canvas.clientHeight])
      .toEqual([1024 * scale, 768 * scale, 1024, 768]);
  };
  function frame() {
    const n = sink.submits;
    next(time += 16.667);
    if (c.halted() || n === sink.submits) throw Error('Lost the live submit');
  }
  // 2 riding thumb (or tap), 3 aim thumb. Moves and releases go
  // to the window just as they do outside the canvas with a held contact.
  function send(kind: 'down' | 'move' | 'up' | 'cancel', id: number, x: number, y: number) {
    const e = Object.assign(new Event('pointer' + kind, { cancelable: true }), {
      pointerId: id, pointerType: 'touch', isPrimary: id !== 3,
      clientX: x, clientY: y, button: kind === 'move' ? -1 : 0, buttons: kind === 'up' || kind === 'cancel' ? 0 : 1,
    });
    Object.defineProperty(e, 'timeStamp', { value: time + 0.5 });
    (kind === 'down' ? canvas : win).dispatchEvent(e);
    expect(c.halted()).toBe(false);
  }
  try {
    await game.ready;
    await saves.retry();
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    const ride = sink.shown?.controls.find(t => t.id === 'menu.title.ride' && t.enabled && !t.unseen)!.hit;
    if (!ride) throw Error('No ride on Title');
    for (const kind of ['down', 'up'] as const)
      send(kind, 2, ride.x + ride.width / 2, ride.y + ride.height / 2);
    for (let n = 0; n < handLimit() && (c.state()?.clock.tick ?? 0) < 30; n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
    }
    const state = c.state()!;
    expect(state.clock.tick).toBe(30);
    await game.draw();
    frame();
    const live = () => {
      expect([LIVE_SCREENS.includes(c.screen().id), state.run.pause, state.run.overlay, c.layout().family])
        .toEqual([true, null, null, 'ipad']);
    };
    live();
    send('down', 2, 170, 620);
    frame();
    send('move', 2, 248, 620);
    frame();
    send('down', 3, 960, 384);
    frame();
    send('move', 3, 920, 384);
    frame();
    live();
    const { rider, run, clock } = state;
    const discs = () => game.stick().drawn.filter(p => p.part === 'disc').map(p => [p.x, p.y]);
    const sample = () => structuredClone({ T: clock.tick, G: run.gateTick, pause: run.pause?.stage, frozen: run.frozen,
      steer: rider.steer, face: rider.faceToldDir, laid: c.faceLaid(), middle: game.stick().middle, discs: discs() });
    const held = sample();
    expect([rider.steer, rider.faceToldDir, discs().length]).toEqual([{x:1000,y:0},{x:-1,y:0},2]);
    const turns = c.turnsLaid(), tick = clock.tick, start = c.replay()!.inputs.length;
    if (d !== 1) {
      win.devicePixelRatio = d;
      for (let i=0;i<3;i++) frame();
      expect([run.frozen, clock.tick]).toEqual([true,tick]);
    }
    backing(d);
    const prior = sample();
    const visible = (show: boolean) => {
      doc.hidden = !show;
      doc.visibilityState = show ? 'visible' : 'hidden';
      doc.dispatchEvent(new Event('visibilitychange'));
    };
    for (const event of order.split(' then ')) {
      if (event === 'hidden') visible(false);
      else win.dispatchEvent(new Event('pagehide'));
      expect([run.gateTick,clock.tick,game.stick().middle,c.faceLaid()]).toEqual([prior.G+1,tick,null,null]);
    }
    expect(c.replay()!.inputs.slice(start).filter(e => e.type === 'background')).toHaveLength(1);
    visible(true);
    const away = sample();
    await saves.retry();
    await game.draw();
    for (let i=0;i<36;i++) frame();
    const paused = sample();
    console.log(JSON.stringify({ d, held, prior, away, paused }));
    expect([c.screen().id,run.pause?.stage,clock.tick,c.turnsLaid(),c.window().deviceScale]).toEqual(['pause','menu',tick,turns,d]);
    for (const type of ['keydown','keyup'])
      win.dispatchEvent(Object.assign(new Event(type,{cancelable:true}), {code:'Escape',repeat:false,shiftKey:false}));
    const resumed = [];
    for (let i=0;i<48 && resumed.length<5;i++) {
      frame();
      if (!run.pause && !run.frozen && clock.tick>tick) resumed.push(sample());
    }
    console.log(JSON.stringify({ d, resumed, inputs:c.replay()!.inputs.slice(start) }));
    live();
    expect(resumed).toHaveLength(5);
    const recorded = c.replay()!.inputs.slice(start);
    expect(recorded.map(e => e.type)).toEqual(d === 1 ? ['steer','face','background','resume'] :
      ['freeze','steer','face','background','view','thaw','resume']);
    expect(resumed.map(p => [p.steer,p.face ?? null,p.laid,p.middle,p.discs])).toEqual(
      resumed.map(() => [{x:0,y:0},null,null,null,[]]));
  } finally {
    game.destroy();
  }
});
