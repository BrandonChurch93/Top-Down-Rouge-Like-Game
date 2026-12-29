import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save';

// Clock and Title controls are live; no GPU or land downloads.
const art = vi.hoisted(() => ({ deferred: false, restoring: false, fields: 0, asks: 0 }));
vi.mock('../../src/core/renderer', () => ({
  createStage: async () => ({
    renderer: { resize() {}, render() {}, destroy() {} },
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
    resize() {}, draw() { art.fields++; }, destroy() {} }) };
});
vi.mock('../../src/ui/paint', async () => {
  const { Container } = await import('pixi.js');
  const { COMMITTED } = await import('../../src/ui/kit-register');
  const silent = new Promise<void>(() => {});
  return {
    committedKit: () => ({ register: COMMITTED, ready: Promise.resolve(), stamp: () => 0, face: () => 'Vollkorn',
      texture: () => undefined, faults: () => [], whole: () => false,
      asked: (purpose?: string) => purpose === 'launch' && ++art.asks === 1 ? silent : Promise.resolve(),
      openingChest(phase: string) { art.deferred = phase === 'defer'; },
      // Back returns the delayed pictures to the menu queue. Ride again before it drains.
      rest() { art.restoring = true; art.deferred = false; return silent; },
      short: () => Promise.resolve(),
      hold: (word: string) => word === 'run' && !art.deferred ? silent : Promise.resolve(),
    }),
    ScreenPainter: class {
      root = new Container();
      guest() {} ahead() {} move() {} show() {} destroy() {}
    },
  };
});

it('a second Title Ride can start while the restored menu queue still owes the open chest', async ({ onTestFinished }) => {
  vi.stubEnv('LOCAL_PLAY', 'true');
  vi.stubGlobal('navigator', { userAgent: '' });
  vi.stubGlobal('location', { hostname: '127.0.0.1' });
  onTestFinished(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });
  const { createAppGame } = await import('../../src/app/game');
  const width = 1440, height = 810;
  const win = Object.assign(new EventTarget(), { innerWidth: width, innerHeight: height, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: fine)' }) });
  const canvas = Object.assign(new EventTarget(), { width, height, style: {}, clientWidth: width, clientHeight: height,
    isConnected: true, hidden: false, getBoundingClientRect: () => ({ left: 0, top: 0, width, height }) });
  vi.stubGlobal('window', win);
  vi.stubGlobal('document', Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) }));
  vi.stubGlobal('getComputedStyle', () => ({}));
  let next!: FrameRequestCallback, time = 0;
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => { next = f; return 1; });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  const saves = createSaves({ door: memoryDoor() });
  await saves.open();
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: 'clock' }, saves);
  onTestFinished(() => game.destroy());
  const frame = () => next(time += 16.667);
  const tap = (code: string) => {
    for (const type of ['keydown', 'keyup']) win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code }));
    frame(); frame();
  };
  await game.ready;
  await game.draw();
  frame();
  tap('Enter');
  expect([game.core.asking(), art.asks]).toEqual([true, 1]);
  tap('Escape');
  expect([game.core.asking(), art.restoring]).toEqual([false, true]);
  tap('Enter');
  await vi.waitFor(() => expect(game.core.state()).not.toBeNull(), { timeout: 8000, interval: 10 });
  expect([art.asks, game.world().entering]).toEqual([2, false]);
  frame();
  expect(art.fields).toBeGreaterThan(0);
});
