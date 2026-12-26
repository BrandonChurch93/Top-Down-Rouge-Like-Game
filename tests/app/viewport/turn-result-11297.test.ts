// FALL can already be accepted when resize queues freeze, both before one
// clock read. Neither the live rest nor a later turn may rewind the result.
// Clock host from turn-input-11211: only assets and display are substitutes.
import '../../ui/fit/limit-loop';
import type { Container, Texture } from 'pixi.js';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../../src/app/save/index';
import { ticksOf } from '../../../src/sim/index';
import { FALL } from '../../../src/ui/binders/revive_prompt';
import { reviveSingle } from '../save/review-codes';
import type { Composed } from '../../../src/ui/compose';
import { handLimit, SEED } from '../helpers';

const sink = vi.hoisted(() => ({
  shown: null as Composed | null, held: null as Texture | null, submits: 0, presenting: false,
  transform: [1, 1, 0, 0],
}));
vi.mock('../../../src/core/renderer', async () => {
  const { Container, Sprite } = await import('pixi.js');
  return { createStage: async (canvas: HTMLCanvasElement) => {
    const screen = { width: canvas.width, height: canvas.height };
    return {
      renderer: {
        screen, resolution: 1,
        resize(width: number, height: number) {
          canvas.width = screen.width = width;
          canvas.height = screen.height = height;
        },
        render(input: Container | { container: Container; target?: Texture }) {
          const { container, target } = input instanceof Container ? { container: input, target: undefined } : input;
          if (target) { sink.held = target; return; }
          sink.submits++;
          const { a, d, tx, ty } = container.getGlobalTransform();
          sink.transform = [a, d, tx, ty];
          sink.presenting = container.children.some(n => n instanceof Sprite && n.visible && n.texture === sink.held);
        },
        destroy() {},
      },
      context: { lost: () => false, losses: () => 0, onChange() {} },
      gl: { isContextLost: () => false },
    };
  }, finish() {} };
});
vi.mock('../../../src/app/world', async load => {
  const real = await load<typeof import('../../../src/app/world')>();
  return { ...real, WorldBoot: class extends real.WorldBoot {
    constructor() {
      super(() => ({ ready: Promise.resolve(true), enter: async () => true, leave() {}, faults: () => [] }));
    }
  } };
});
vi.mock('../../../src/app/scene', async () => {
  const { Container } = await import('pixi.js');
  return { createLevelScene: () => ({ root: new Container({ label: 'field' }), setReduceMotion() {}, reset() {}, tick() {},
    resize() {}, draw() {}, destroy() {} }) };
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

it.each([false, true])('FALL then resize before gate: newer resize on Defeat = %s', newer => result('turn', newer));
it('FALL without a turn preserves the original layout', () => result('still'));
it('ordinary death without Revive or a turn preserves the original layout', () => result('ordinary'));
it('two turns before the FALL gate lay only the last size and safe area', () => result('twice'));

async function result(route: 'turn' | 'still' | 'ordinary' | 'twice', newer = false) {
  const revive = route !== 'ordinary', turned = route === 'turn' || route === 'twice';
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 1024, innerHeight: 768, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const padding = { paddingLeft: '0', paddingTop: '0' };
  class Canvas extends EventTarget {
    width = win.innerWidth; height = win.innerHeight; style = { width: '', height: '' };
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
  if (revive) expect((await saves.changeAccount(draft => { draft.purchases.push(reviveSingle()); })).saved).toBe(true);
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: 'clock' }, saves);
  await game.ready;
  const c = game.core;
  function frame() {
    const n = sink.submits;
    next(time += 16.667);
    if (c.halted() || n === sink.submits) throw Error('Lost the live submit');
  }
  let pointerId = 0;
  function tap(id: string) {
    expect(sink.presenting).toBe(false);
    const box = sink.shown?.controls.find(t => t.id === id && t.enabled && !t.unseen);
    if (!box) throw Error('Missing live control: ' + id);
    const { hit, drawn } = box;
    const [a, d, tx, ty] = sink.transform;
    const clientX = (drawn.x + drawn.width / 2) * a + tx;
    const clientY = (drawn.y + drawn.height / 2) * d + ty;
    expect(clientX >= 0 && clientX < win.innerWidth && clientX >= hit.x*a+tx && clientX < (hit.x+hit.width)*a+tx).toBe(true);
    expect(clientY >= 0 && clientY < win.innerHeight && clientY >= hit.y*d+ty && clientY < (hit.y+hit.height)*d+ty).toBe(true);
    pointerId++;
    for (const down of [true, false]) {
      const e = Object.assign(new Event(down ? 'pointerdown' : 'pointerup', { cancelable: true }), {
        pointerId, pointerType: 'touch', isPrimary: true, button: 0, buttons: down ? 1 : 0, clientX, clientY,
      });
      Object.defineProperty(e, 'timeStamp', { value: time + (down ? 0.25 : 0.75) });
      (down ? canvas : win).dispatchEvent(e);
    }
  }
  function resize(innerWidth: number, innerHeight: number) {
    Object.assign(win, { innerWidth, innerHeight });
    win.dispatchEvent(new Event('resize'));
  }
  function check(label: string) {
    const { innerWidth: w, innerHeight: h } = win;
    const view = [c.window().width, c.window().height, c.layout().family, c.windowPending(),
      canvas.width, canvas.height, canvas.clientWidth, canvas.clientHeight, ...sink.transform];
    console.log(label, JSON.stringify(view));
    expect.soft(view, label).toEqual([w, h, w < h ? 'upright_phone' : 'ipad', false, w, h, w, h, 1, 1, 0, 0]);
    if (route === 'twice') expect(c.window().insets).toEqual({ top: 32, right: 4, bottom: 16, left: 4 });
  }
  try {
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    tap('menu.title.ride');
    for (let i = 0; i < handLimit() && (c.state()?.clock.tick ?? 0) < 8; i++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
    }
    const state = c.state()!;
    expect(state.clock.tick).toBeGreaterThan(0);
    expect(state.meta.start.purchases.revive).toBe(revive);
    const initial = c.layout(), cap = c.capRow();
    // As in revive-guard-look, supply only the lethal loss of HP. The
    // purchased charge, prompt, guard, answer and end are the game's.
    state.rider.hp = 0;
    if (revive) {
      for (let i = 0; !state.run.overlay && i < handLimit(); i++) frame();
      expect(c.screen().id).toBe('revive_prompt');
      const prompt = state.run.overlay!;
      expect(prompt.kind).toBe('revive');
      for (let i = 0; state.run.gateTick < prompt.inputFrom && i < handLimit(); i++) frame();
      expect(state.run.gateTick).toBeGreaterThanOrEqual(prompt.inputFrom);
      await game.draw();
      frame();
    }
    const gate = state.run.gateTick, tick = state.clock.tick, turns = c.turnsLaid();
    if (revive) tap(FALL);
    if (route === 'twice') {
      resize(1100, 800);
      Object.assign(padding, { paddingLeft: '4', paddingTop: '32', paddingRight: '4', paddingBottom: '16' });
    }
    if (turned) {
      resize(393, 852);
      expect([state.run.end, c.windowPending(), c.window().width, canvas.width]).toEqual([null, true, 1024, 393]);
      expect(c.screen().id).toBe('revive_prompt');
    }
    frame();
    expect([state.run.end?.route, state.run.gateTick, c.sinceEnd()]).toEqual(['death', gate + 1, 0]);
    const events = c.replay()!.inputs.filter(i => i.tick === gate && ['prompt', 'freeze', 'view', 'thaw', 'pause'].includes(i.type));
    expect(events).toEqual([
      ...(revive ? [{ tick: gate, type: 'prompt', prompt: 'revive', rise: false }] : []),
      ...(turned ? [{ tick: gate, type: 'freeze' }] : []),
    ]);
    const laid = c.layout();
    if (!turned) expect(laid).toBe(initial);
    check('death step');
    console.log('first death submit', sink.presenting, sink.shown?.controls.filter(t => !t.unseen).map(t => t.id));
    const hash = c.stateHash(), steps = c.replay()!.steps;
    const replay = structuredClone(c.replay()!);
    const left = ticksOf(c.data.number('death_moment_s')) - 1;
    await game.draw();
    // The HUD belongs under the death moment only; never skip the moment,
    // open Defeat early, or return to the HUD during the rise.
    for (let i = 0; i < left; i++) {
      expect([c.sinceEnd(), c.screen().id, c.ui().deathMomentLeft]).toEqual([i, 'hud', left - i]);
      expect(sink.shown?.controls.some(t => t.id === FALL || t.id === 'run.result.main_menu')).toBe(false);
      expect(c.layout()).toBe(laid);
      frame();
    }
    expect(c.screen().id).toBe('defeat');
    await game.draw();
    for (let i = 0; i < handLimit() && c.ui().resultsRise; i++) {
      expect(c.screen().id).toBe('defeat');
      expect(sink.shown?.controls.some(t => t.id === 'pause' || t.id === FALL)).toBe(false);
      frame();
    }
    expect(c.screen().id).toBe('defeat');
    await game.draw();
    frame();
    check('Defeat');
    expect(c.layout()).toBe(laid);
    if (newer) {
      resize(1100, 800);
      await game.draw();
      frame();
      check('Defeat after second resize');
    }
    expect([state.clock.tick, state.run.gateTick, c.turnsLaid(), c.stateHash(), c.replay()!.steps, c.capRow()])
      .toEqual([revive ? tick : tick + 1, gate + 1, turns, hash, steps, cap]);
    expect(c.replay()).toEqual(replay);
    tap('run.result.main_menu');
    frame();
    await game.draw();
    frame();
    expect([c.screen().id, c.state()]).toEqual(['main_menu', null]);
    check('Main');
    for (let i = 0; i < 15; i++) frame();
    check('standing Main');
    tap('settings');
    expect(c.screen().id).toBe('settings');
  } finally {
    game.destroy();
    sink.shown = sink.held = null;
    vi.unstubAllGlobals();
  }
}
