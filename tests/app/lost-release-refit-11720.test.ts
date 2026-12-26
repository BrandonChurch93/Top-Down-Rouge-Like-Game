// I5 / 065: the lift of a consumed dismissal can be the first report of its position.
// Clock and artwork boundaries adapted from pagehide-pair-11638. No app state injection.
import { groundOf } from '../../src/app/inputs/mouse';
import { PAD_AXES } from '../../src/app/inputs/gamepad';
import { STEER_GRID, wayForward } from '../../src/sim/index';
import { num } from '../../src/sim/weapons/frame';
import '../ui/fit/limit-loop';
import type { Container } from 'pixi.js';
import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { LIVE_SCREENS } from '../../src/ui/flow';
import type { Composed } from '../../src/ui/compose';
import { handLimit, SEED } from './helpers';

const sink = vi.hoisted(() => ({
  shown: null as Composed | null, submits: 0, resizes: 0, borrowed: false,
}));
vi.mock('../../src/core/renderer', async () => {
  const { Container, Sprite } = await import('pixi.js');
  return { createStage: async (canvas: HTMLCanvasElement) => {
    const pictures = new Set<unknown>();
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
          if (!(input instanceof Container) && input.target) { pictures.add(input.target); return; }
          const root = input instanceof Container ? input : input.container;
          sink.borrowed = root.children.some(n => n instanceof Sprite && n.visible && pictures.has(n.texture));
          sink.submits++;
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

for (const order of ['loss first', 'pagehide first']) {
it.each(['after fit', 'borrowed without echo', 'borrowed with echo'])(order + ': %s', async route => {
  const pad = { connected: true, id: 'pad', axes: [0,0,0,0], buttons: [] };
  let attached = true;
  let probes = 0;
  const media = (q: string) => Object.assign(new EventTarget(), { matches: q === '(resolution: ' + win.devicePixelRatio + 'dppx)' });
  vi.stubGlobal('navigator', { userAgent: '', maxTouchPoints: 0, getGamepads: () => attached ? [pad] : [] });
  vi.stubGlobal('__composed', undefined);
  const { createAppGame } = await import('../../src/app/game');
  const win: EventTarget & { devicePixelRatio: number } = Object.assign(new EventTarget(), {
    innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1, matchMedia: media,
  });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() { probes++; } }, createElement: () => ({ style: {}, remove() {} }) });
  const padding = { paddingLeft: '0', paddingTop: '0' };
  class Canvas extends EventTarget {
    width = 1280; height = 720; style = { width: '', height: '' };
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
      .toEqual([1280 * scale, 720 * scale, 1280, 720]);
  };
  function frame() {
    const n = sink.submits;
    next(time += 16.667);
    if (c.halted() || n === sink.submits) throw Error('Lost the live submit');
  }

  function mouse(kind: 'move'|'down'|'up', x: number, y: number, movementY = 0) {
    const e = Object.assign(new Event('pointer'+kind, {cancelable:true}), {
      pointerId:1, pointerType:'mouse', isPrimary:true, clientX:x, clientY:y,
      movementX:0, movementY, button:kind==='move'?-1:0, buttons:kind==='down'?1:0,
    });
    Object.defineProperty(e,'timeStamp',{value:time+0.5});
    (kind==='down'?canvas:win).dispatchEvent(e);
    expect(c.halted()).toBe(false);
  }
  async function settle() {
    await saves.retry();
    await game.draw();
    for (let i=0;i<36;i++) {
      if (c.asking()) await game.draw();
      frame();
    }
  }
  try {
    await game.ready;
    await saves.retry();
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    const ride = sink.shown?.controls.find(t => t.id==='menu.title.ride' && t.enabled && !t.unseen)?.hit;
    if (!ride) throw Error('No Ride');
    for (const kind of ['down','up'] as const) mouse(kind,ride.x+ride.width/2,ride.y+ride.height/2);
    for (let n=0;n<handLimit() && (c.state()?.clock.tick??0)<30;n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
    }
    const state = c.state()!;
    const {rider,clock,run} = state;
    expect(clock.tick).toBe(30);
    await game.draw();
    frame();
    backing(1);
    const A = [320,360] as const, B = [960,360] as const, C = [960,180] as const;
    function project(x:number,y:number) {
      const point = {x:x*canvas.width/canvas.clientWidth,y:y*canvas.height/canvas.clientHeight};
      const target = groundOf(point,canvas,state.view);
      const dx = target.x-rider.pos.x, dy = target.y-rider.pos.y;
      const k = STEER_GRID/Math.hypot(dx,dy);
      return {side:Math.sign(dx),x:Math.round(dx*k)+0,y:Math.round(dy*k)+0};
    }
    mouse('move',...B);
    pad.axes[PAD_AXES.rightY]=1;
    frame();
    pad.axes[PAD_AXES.rightY]=0;
    frame();
    mouse('move',...A);
    frame();
    expect(c.faceLaid()).toEqual(project(...A));
    expect(wayForward(state).x).toBeLessThan(0);
    const tick=clock.tick, start=c.replay()!.inputs.length;
    const hide=()=>win.dispatchEvent(new Event('pagehide'));
    const lose=()=>{ attached=false; frame(); expect(c.screen().id).toBe('controller_lost'); };
    if (order==='loss first') { lose(); hide(); } else { hide(); lose(); }
    await settle();
    expect([clock.tick,c.screen().id,run.pause?.stage]).toEqual([tick,'controller_lost','menu']);
    mouse('move',...B);
    mouse('down',...B);
    await settle();
    expect([clock.tick,c.screen().id,run.pause?.stage,sink.borrowed]).toEqual([tick,'pause','menu',false]);
    win.devicePixelRatio=1.125;
    win.dispatchEvent(new Event('resize'));
    const borrowed=sink.borrowed;
    expect(borrowed).toBe(true);
    if (route!=='after fit') mouse('up',...C);
    await settle();
    backing(1.125);
    expect([clock.tick,c.screen().id,run.frozen,sink.borrowed]).toEqual([tick,'pause',false,false]);
    if (route==='after fit') mouse('up',...C);
    if (route!=='borrowed without echo') mouse('move',...C);
    for (const type of ['keydown','keyup'])
      win.dispatchEvent(Object.assign(new Event(type,{cancelable:true}),{code:'Escape',repeat:false,shiftKey:false}));
    const live=[];
    const inputs=()=>c.replay()!.inputs.slice(start);
    let tell,cut;
    for (let i=0;i<240 && !cut;i++) {
      if (c.asking()) await game.draw();
      frame();
      if (run.pause || run.frozen || clock.tick<=tick) continue;
      if (live.length<4) live.push(structuredClone({t:clock.tick,laid:c.faceLaid(),steer:rider.steer,
        waits:c.steerWaits(),forward:wayForward(state),A:project(...A),C:project(...C)}));
      for (const w of state.shapes) {
        if (w.slot!==0 || w.shape.kind!=='sector' || w.from<=tick) continue;
        if (!tell && w.phase==='tell') tell={t:clock.tick,dir:w.shape.dir,half:w.shape.halfAngle,
          A:project(...A),C:project(...C),laid:c.faceLaid(),weapon:w.weapon};
        if (tell && w.phase==='live' && w.from>=tell.t) cut={t:clock.tick,dir:w.shape.dir,half:w.shape.halfAngle};
      }
    }
    const prior=inputs();
    console.log(JSON.stringify({order,route,borrowed,tick,live,tell,cut,prior}));
    expect(LIVE_SCREENS.includes(c.screen().id)).toBe(true);
    expect(prior.filter(e=>e.type==='background')).toHaveLength(1);
    expect(prior.filter(e=>e.type==='resume')).toHaveLength(1);
    expect(live[0]?.t).toBe(tick+1);
    expect(live.map(s=>s.steer)).toEqual(live.map(()=>({x:0,y:0})));
    expect(c.steerWaits()).toBe(false);
    const first=live.find(s=>s.laid!==null);
    if (!first || !tell || !cut) throw Error('Missing resumed bearing or new tell/live pair');
    expect(first.t).toBeLessThanOrEqual(tick+2);
    expect(cut.dir).toBe(tell.dir);
    mouse('move',960,181,1);
    const nextAim=project(960,181);
    frame();
    console.log(JSON.stringify({order,route,nextAim,actual:c.faceLaid(),t:clock.tick}));
    expect(c.faceLaid()).toEqual(nextAim);
    expect.soft(first.laid,'first free aim').toEqual(first.A);
    expect.soft(tell.laid,'wind-up aim').toEqual(tell.A);
    // Side cut overlaps forward by half the specified overlap. Measure from the actual live sector.
    const offset=cut.half-num('w_greatsword_overlap_deg')*Math.PI/360;
    const facing=Math.atan2(tell.A.y,tell.A.x);
    expect.soft(Math.cos(cut.dir-facing),'new live sector relative to A').toBeCloseTo(Math.cos(offset),3);
  } finally {
    game.destroy();
  }
});
}
