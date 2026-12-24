// Clock-drive host from held-touch-pause.test.ts. Real player input, forms, WorldBoot,
// press tally, composition and frame submission; no driven shortcut through pressControl.
import '../ui/fit/limit-loop';
import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { TRY_AGAIN } from '../../src/ui/land-refused';
import { words } from '../../src/ui/words';
import { startPictures } from '../../src/app/ride-list';

const pictures = vi.hoisted(() => new Set<string>());
const sink = vi.hoisted(() => ({ shown: null as Composed | null, rendered: null as Composed | null }));
vi.mock('../../src/core/renderer', () => ({
  createStage: async () => ({
    renderer: { resize() {}, render() { sink.rendered = sink.shown; }, destroy() {} },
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
  const { Texture } = await import('pixi.js');
  const { COMMITTED } = await import('../../src/ui/kit-register');
  return {
    committedKit: () => {
      let whole = false;
      return { register: COMMITTED, ready: Promise.resolve(), stamp: () => 0, face: () => 'Vollkorn',
        whole: () => whole, rest: async () => { whole = true; },
        ask: (address: string) => pictures.add(address),
        texture: (address: string) => pictures.has(address) ? Texture.EMPTY : undefined, faults: () => [] };
    },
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

afterEach(() => {
  vi.restoreAllMocks();
  pictures.clear();
  vi.unstubAllGlobals();
  sink.shown = sink.rendered = null;
});

function latch() {
  let open!: () => void;
  let fail!: (error: Error) => void;
  const wait = new Promise<void>((resolve, reject) => { open = resolve; fail = reject; });
  return { wait, open, fail };
}

async function checkLastBar(retry: boolean) {
  vi.stubGlobal('navigator', { userAgent: '', getGamepads: () => [] });
  // SSR otherwise eagerly supplies every bar. Leave this window's bars alone and
  // delay one actual other-family file at the all-bars I/O boundary. Different
  // paths keep the module cache from carrying success across the two cases.
  const hud = await import('../../src/ui/hud-top');
  const { layoutPath, heldLayout, loadLayoutPath } = await import('../../src/ui/layouts');
  const path = layoutPath('boss_bar', 'bar_giant', 'ipad', retry ? 125 : 100);
  expect(heldLayout(path)).toBeNull();
  let gate = latch();
  const asks = vi.spyOn(hud, 'holdAllBars').mockImplementation(async () => {
    await gate.wait;
    await loadLayoutPath(path);
  });
  vi.spyOn(hud, 'allBarsHeld').mockImplementation(() => heldLayout(path) !== null);
  // Pass-through observation, not a substitute for any of the counted work.
  const made = vi.spyOn(await import('../../src/app/forms'), 'formsOf');
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 1920, innerHeight: 1080, devicePixelRatio: 1,
    matchMedia: (query: string) => Object.assign(new EventTarget(), { matches: query === '(pointer: fine)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: 1920, height: 1080, style: {}, clientWidth: 1920,
    clientHeight: 1080, isConnected: true, hidden: false, checkVisibility: () => true,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 1920, height: 1080 }) });
  let next!: FrameRequestCallback, time = 0;
  vi.stubGlobal('window', win);
  vi.stubGlobal('document', doc);
  vi.stubGlobal('getComputedStyle', () => ({}));
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => { next = f; return 1; });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  const disk = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(disk) });
  await saves.open();
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: 'clock' }, saves);
  try {
    await game.ready;
    const c = game.core;
    const frame = () => {
      next(time += 40);
      if (c.halted()) throw Error('page halted');
    };
    const key = (code: string, type = 'keydown', repeat = false) =>
      win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code, repeat, shiftKey: false }));
    const press = (code: string) => { key(code); key(code, 'keyup'); frame(); frame(); };
    await game.draw();
    frame();
    expect(game.screen().id).toBe('title');
    expect(c.layout().family).toBe('computer');
    expect(game.kitParts()).toMatchObject({ first: true, whole: true });
    expect(asks).toHaveBeenCalled();
    const behind = asks.mock.calls.length;
    const before = saves.rides();
    press('Enter');
    frame(); frame();
    expect(asks.mock.calls.length).toBeGreaterThan(behind);
    const forms = made.mock.results[0]!;
    if (forms.type !== 'return') throw Error('no live forms');
    const family = c.layout().family;
    const size = c.store.textSizePct();
    // draw() drains pending, including the very request this proof withholds.
    await vi.waitFor(() => {
      expect(forms.value.state(family, size)).toBe('held');
      expect(game.world()).toMatchObject({ painted: true, entering: false });
    }, { timeout: 30000 });
    const tally = forms.value.tally(family, size);
    expect(tally.asked).toBeGreaterThan(0);
    expect(tally.come).toBe(tally.asked);
    const list = startPictures(c.wantedStart()!);
    expect(list.length).toBeGreaterThan(0);
    expect(list.every(address => pictures.has(address))).toBe(true);
    // No world.coming: real landParts uses the entered level as 1/1.
    // No kit.tally: 0/0 delta; every requested standalone texture is held.
    expect(game.world().level).toBe(c.wantedStart()!.level);
    frame(); frame();
    expect(heldLayout(path)).toBeNull();
    expect(c.asking()).toBe(true);
    expect(c.state()).toBeNull();
    expect(saves.rides()).toBe(before);
    const shown = sink.rendered!.items.flatMap(item =>
      item.kind === 'text' && item.alpha > 0 && item.color.alpha > 0 ? [item.text] : []);
    const mark = game.taken();
    expect(mark?.control).toBe('menu.title.ride');
    expect(mark?.bar).not.toBeNull();
    expect(shown).toContain(words('menu.wait.land', { pct: Math.floor(mark!.share * 100) }));
    expect(mark!.share).toBeGreaterThan(0);
    expect(shown).not.toContain(words('menu.wait.land', { pct: 100 }));
    expect(mark!.share).toBeLessThan(1);

    if (retry) {
      gate.fail(Error('last bar unavailable'));
      await game.draw();
      expect(c.refused()).not.toBeNull();
      expect(game.taken()).toBeNull();
      expect(c.state()).toBeNull();
      expect(saves.rides()).toBe(before);
      expect(heldLayout(path)).toBeNull();
      gate = latch();
      const previous = asks.mock.calls.length;
      expect(c.act(TRY_AGAIN)).toBe('screen');
      frame(); frame();
      expect(asks.mock.calls.length).toBeGreaterThan(previous);
      expect(c.asking()).toBe(true);
      expect(c.state()).toBeNull();
    }
    gate.open();
    await game.draw();
    frame();
    expect(heldLayout(path)).not.toBeNull();
    expect(c.asking()).toBe(false);
    expect(c.refused()).toBeNull();
    expect(game.taken()).toBeNull();
    expect(c.state()).not.toBeNull();
    expect(saves.rides()).toBe(before + 1);
  } finally {
    gate.open();
    await game.draw();
    game.destroy();
  }
}

it('RIDE stays below 100% until the other family’s last bar comes, then starts once', () => checkLastBar(false));
it('a failed last bar refuses RIDE; TRY AGAIN waits anew and starts once', () => checkLastBar(true));
