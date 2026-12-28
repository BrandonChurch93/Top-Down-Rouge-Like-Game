// WorldBoot alone cannot see a held kit picture. Exercise the played page's listener
// without a frame, so drawing the picture cannot conceal a missing upload.
import '../ui/fit/limit-files';
import type { Texture } from 'pixi.js';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { readRegister } from '../../src/ui/kit-register';
import type { Kit } from '../../src/ui/paint';
import type { WorldBoot } from '../../src/app/world';

const sent: string[] = [];
const picture = (name: string) => ({ source: { name, autoGarbageCollect: true } }) as unknown as Texture;
let change: (event: 'lost' | 'restored') => void;
let answer: (ok: boolean) => void;
let world: WorldBoot;
let kit: Kit;

vi.mock('../../src/core/renderer', () => ({
  createStage: async () => ({
    renderer: { resize() {}, render() {}, destroy() {},
      texture: { initSource(source: { name: string }) { sent.push(source.name); } } },
    context: { lost: () => false, losses: () => 0, onChange(f: typeof change) { change = f; } },
    gl: { isContextLost: () => false },
  }),
  finish() {},
}));
vi.mock('../../src/app/world', async load => {
  const real = await load<typeof import('../../src/app/world')>();
  return { ...real, WorldBoot: class extends real.WorldBoot {
    constructor() {
      const sheet = picture('world');
      super(() => ({ ready: Promise.resolve(true), enter: async () => true, leave() {}, faults: () => [],
        sheets: () => [sheet], again: () => new Promise<boolean>(resolve => { answer = resolve; }) }));
      world = this;
    }
  } };
});
vi.mock('../../src/app/scene', async () => {
  const { Container } = await import('pixi.js');
  return { createLevelScene: () => ({ root: new Container(), setReduceMotion() {}, reset() {}, tick() {},
    resize() {}, draw() {}, destroy() {} }) };
});
vi.mock('../../src/ui/paint', async load => {
  const real = await load<typeof import('../../src/ui/paint')>();
  const { Container } = await import('pixi.js');
  return { ...real, committedKit: () => kit, ScreenPainter: class {
    root = new Container();
    guest() {} ahead() {} move() {} show() {} destroy() {}
  } };
});

it('sends even undrawn held pictures after the world, before releasing Resume, only for the newest live return', async () => {
  vi.stubGlobal('navigator', { userAgent: '', getGamepads: () => [] });
  const { createAppGame } = await import('../../src/app/game');
  const { kitOf } = await import('../../src/ui/paint');
  const { register } = readRegister({ version: 1, fonts: {}, parts: {
    unused: { file: 'kit/unused.png', size: [264, 264], kind: 'piece', hold: 'run' },
  } });
  kit = kitOf(register, { load: async () => picture('unused'), unload: async () => {} });
  await kit.ready;
  const width = 1920, height = 1080;
  vi.stubGlobal('window', Object.assign(new EventTarget(), { innerWidth: width, innerHeight: height, devicePixelRatio: 1,
    matchMedia: () => Object.assign(new EventTarget(), { matches: false }) }));
  vi.stubGlobal('document', Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) }));
  vi.stubGlobal('getComputedStyle', () => ({}));
  vi.stubGlobal('requestAnimationFrame', () => 1);
  vi.stubGlobal('cancelAnimationFrame', () => {});
  const canvas = Object.assign(new EventTarget(), { width, height, style: {}, clientWidth: width, clientHeight: height,
    isConnected: true, checkVisibility: () => true, getBoundingClientRect: () => ({ left: 0, top: 0, width, height }) });
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: 'clock' }, saves);
  try {
    await game.ready;
    await world.begin('made_up_land');
    await kit.hold!('run');
    expect(sent.splice(0)).toEqual(['world', 'unused']);
    const hold = vi.spyOn(kit, 'hold');
    const card = vi.spyOn(kit, 'card');
    const back = vi.spyOn(world, 'back');
    const release = game.core.contextBack.bind(game.core);
    vi.spyOn(game.core, 'contextBack').mockImplementation(() => { sent.push('back'); release(); });
    const restore = async () => {
      change('restored');
      await Promise.resolve(); // WorldBoot has now asked the door to reload.
      const pending = back.mock.results.at(-1)!.value;
      return () => { answer(true); return pending; };
    };
    change('lost');
    const stale = await restore();
    change('lost');
    expect(await stale()).toBe(false);
    expect(card).not.toHaveBeenCalled();
    const current = await restore();
    expect(sent).toEqual([]);
    expect(await current()).toBe(true);
    expect(sent.splice(0)).toEqual(['world', 'unused', 'back']);
    expect(card).toHaveBeenCalledTimes(1);
    expect(hold).not.toHaveBeenCalled();
    change('lost');
    const late = await restore();
    game.destroy();
    expect(await late()).toBe(true);
    expect(sent).toEqual([]);
    expect(card).toHaveBeenCalledTimes(1);
  } finally {
    game.destroy();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  }
});
