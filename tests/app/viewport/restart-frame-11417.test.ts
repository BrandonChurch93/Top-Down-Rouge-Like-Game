// A frame can have more ticks than the ride that owned its first tick.
// Use the clock and touch route of turn-restart-11292, gating only asset I/O.
import '../../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves } from '../../../src/app/save/index';
import type { Composed } from '../../../src/ui/compose';
import type { State } from '../../../src/sim/contract/index';
import { heldLayout, layoutPath } from '../../../src/ui/layouts';
import { handLimit, SEED } from '../helpers';
import { watchContext } from '../../../src/core/context';
import { lastingStore } from '../save/kit';
import { browser, rules } from '../save/web';

const sink = vi.hoisted(() => ({
  shown: null as Composed | null, paints: 0, events: [] as (State | 'reset')[],
  wait: null as Promise<boolean> | null, entering: null as State | null,
}));

vi.mock('../../../src/core/renderer', () => ({
  createStage: async (canvas: HTMLCanvasElement) => {
    const context = watchContext(canvas);
    return {
      renderer: {
        screen: canvas, resolution: 1,
        resize(width: number, height: number) { Object.assign(canvas, { width, height }); },
        render() { sink.paints++; },
        destroy() { context.stop(); },
      },
      context, gl: { isContextLost: context.lost },
    };
  },
  finish() {},
}));
vi.mock('../../../src/app/world', async load => {
  const real = await load<typeof import('../../../src/app/world')>();
  return { ...real, WorldBoot: class extends real.WorldBoot {
    constructor() {
      super(() => ({
        ready: Promise.resolve(true), leave() {}, faults: () => [],
        async enter(_level, _looks, ride) {
          if (!ride || !sink.wait) return true;
          sink.entering = ride;
          return sink.wait;
        },
      }));
    }
  } };
});
vi.mock('../../../src/app/scene', async () => {
  const { Container } = await import('pixi.js');
  return { createLevelScene: () => ({
    root: new Container(), setReduceMotion() {}, resize() {}, draw() {}, destroy() {},
    reset() { sink.events.push('reset'); },
    tick(state: State) { sink.events.push(state); },
  }) };
});
vi.mock('../../../src/ui/paint', async () => {
  const { Container } = await import('pixi.js');
  const { COMMITTED } = await import('../../../src/ui/kit-register');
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

function gate() {
  let open!: () => void;
  const wait = new Promise<void>(resolve => { open = resolve; });
  return { wait, open };
}

it.each(['turn', 'no turn', 'single tick'])('Restart owns a frame boundary: %s', async route => {
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../../src/app/game');
  const reload = vi.fn();
  const win = Object.assign(new EventTarget(), { location: { reload }, innerWidth: 1024, innerHeight: 768, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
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
  const store = lastingStore(), web = browser();
  const saves = createSaves({ door: store.door(), rules, tabs: web.tab().tabs });
  await saves.open();
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: 'clock' }, saves);
  await game.ready;
  const c = game.core;

  const frame = (ms = 16.667) => {
    const n = sink.paints;
    next(time += ms);
    if (c.halted() || sink.paints === n) throw Error('Lost the live submit');
  };
  let pointerId = 0;
  function tap(id: string) {
    // All taps precede the turn, on the native tablet at unit scale.
    const target = sink.shown?.controls.find(t => t.enabled && !t.unseen && t.id === id);
    if (!target) throw Error('Missing ' + id);
    const { drawn, hit } = target;
    const left = Math.max(0, drawn.x, hit.x), top = Math.max(0, drawn.y, hit.y);
    const right = Math.min(win.innerWidth, canvas.clientWidth, drawn.x + drawn.width, hit.x + hit.width);
    const bottom = Math.min(win.innerHeight, canvas.clientHeight, drawn.y + drawn.height, hit.y + hit.height);
    expect(right > left && bottom > top, 'no visible touch target for ' + id).toBe(true);
    pointerId++;
    for (const down of [true, false]) {
      const event = Object.assign(new Event(down ? 'pointerdown' : 'pointerup', { cancelable: true }),
        { pointerId, pointerType: 'touch', isPrimary: true, button: 0, buttons: down ? 1 : 0,
          clientX: (left + right) / 2, clientY: (top + bottom) / 2 });
      Object.defineProperty(event, 'timeStamp', { value: time + (down ? 0.25 : 0.75) });
      (down ? canvas : win).dispatchEvent(event);
    }
  }
  const form = gate(), world = gate();
  try {
    game.setTextSize(125);
    await saves.retry();
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    tap('menu.title.ride');
    for (let i = 0; i < handLimit(); i++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      if (c.screen().id === 'hud' && (c.state()?.clock.tick ?? 0) >= 8) break;
    }
    expect([c.screen().id, c.layout().family, c.window().touch, c.store.textSizePct()])
      .toEqual(['hud', 'ipad', true, 125]);
    tap('pause');
    frame();
    await game.draw();
    frame();
    expect(c.screen().id).toBe('pause');
    tap('run.pause.restart');
    frame();
    await game.draw();
    frame();
    expect(c.screen().id).toBe('restart_confirm');
    const old = c.state()!, tick = old.clock.tick, oldGate = old.run.gateTick;
    // A distinct purse, as in save/result-kept, exposes stale UI writes.
    old.gold.collected = 100;
    const kept = Math.floor(old.gold.collected * c.data.number('gold_kept_on_death'));
    expect(kept).toBeGreaterThan(0);
    const turn = route === 'turn';
    const path = layoutPath('settings', 'group_display', 'upright_phone', 125);
    if (turn) {
      expect(heldLayout(path)).toBeNull();
      const map = (await import('../../../src/ui/layout-maps/map_settings')).default;
      const key = '.' + path, original = map[key]!;
      vi.spyOn(map, key).mockImplementationOnce(async () => { await form.wait; return original(); });
    }
    const heard: State[] = [], onStep = c.onStep;
    c.onStep = (state, events) => {
      if (events.some(e => e.type === 'runEnded' && e.route === 'restart')) heard.push(state);
      onStep?.(state, events);
    };
    sink.wait = world.wait.then(() => true);
    sink.events.length = 0;
    tap('run.pause.restart_btn');
    if (turn) {
      Object.assign(win, { innerWidth: 393, innerHeight: 852 });
      win.dispatchEvent(new Event('resize'));
      expect(c.windowPending()).toBe(true);
    }
    frame(route === 'single tick' ? 16.667 : 50);
    const fresh = c.state()!;
    expect(fresh).not.toBe(old);
    expect(sink.entering).toBe(fresh);
    expect([old.run.end?.route, old.clock.tick, old.run.gateTick]).toEqual(['restart', tick, oldGate + 1]);
    expect(heard.length).toBe(1);
    expect(heard[0]).toBe(old);
    expect([c.windowPending(), c.layout().family, saves.rides(), c.ui().restartKept])
      .toEqual([false, turn ? 'upright_phone' : 'ipad', 2, kept]);
    const order = () => sink.events.map(s => s === old ? 'old' : s === fresh ? 'fresh' : 'reset');
    const progress = () => [fresh.run.gateTick, fresh.clock.tick, c.replay()!.steps];
    console.log(route, JSON.stringify({ order: order(), progress: progress(), endKeeps: c.ui().endKeeps }));
    expect.soft(order()).toEqual(['old', 'reset']);
    expect.soft(c.ui().endKeeps ?? 0).toBe(0);
    expect(progress()).toEqual([0, 0, 0]);
    const opening = c.replay()!, hash = c.stateHash();
    expect(opening.inputs).toEqual([]);
    expect(opening.seed).toBe(fresh.meta.seed);
    expect(opening.start).toEqual(fresh.meta.start);
    expect(opening.capRow).toBe(fresh.meta.capRow.name);
    expect(opening.seed).not.toBe(old.meta.seed);
    for (let n = 0; n < 4; n++) frame(50);
    if (turn) {
      // The land answers first; a missing non-HUD form still blocks play.
      world.open();
      await world.wait;
      await new Promise<void>(resolve => setTimeout(resolve, 0));
      for (let n = 0; n < 4; n++) frame(50);
      expect(heldLayout(path)).toBeNull();
      form.open();
      await game.draw();
      expect(heldLayout(path)).not.toBeNull();
    } else {
      await game.draw();
      for (let n = 0; n < 4; n++) frame(50);
      world.open();
      await world.wait;
      await new Promise<void>(resolve => setTimeout(resolve, 0));
      frame(); // renewal acknowledged by a painted picture
    }
    frame(); // first field picture
    frame(); // new clock origin
    expect(c.replay()).toEqual(opening);
    expect(c.stateHash()).toBe(hash);
    expect(order()).toEqual(['old', 'reset']);
    frame(50.01);
    expect(progress()).toEqual([3, 3, 3]);
    expect(order()).toEqual(['old', 'reset', 'fresh', 'fresh', 'fresh']);
    expect(c.replay()!.inputs.every(e => ['steer', 'face', 'options'].includes(e.type))).toBe(true);
    expect(c.state()).toBe(fresh);
    await saves.retry();
    const saved = saves.run();
    expect(saved.kind === 'ready' && [saved.state.meta.seed, saved.state.meta.start, saved.state.run.gateTick])
      .toEqual([fresh.meta.seed, opening.start, 0]);
    expect(Object.values(saves.account().receipts).map(r => r.route)).toEqual(['restart']);
  } finally {
    world.open();
    form.open();
    game.destroy();
    sink.wait = sink.shown = sink.entering = null;
    sink.events.length = 0;
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  }
});
