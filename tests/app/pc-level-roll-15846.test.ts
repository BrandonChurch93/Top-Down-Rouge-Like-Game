// 037 §§7, 11: test the submitted word, not the HUD badge or the animation clock.
// Same renderer, scene, world and keyboard boundaries as pc-key-departure-15636.
import { MOUSE_MODE } from '../../src/app/inputs/mouse';
import { views } from '../../src/data/views';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit } from './helpers';

const sink = vi.hoisted(() => ({ renders: 0, shown: null as Composed | null, rendered: null as Composed | null }));
vi.mock('../../src/core/renderer', () => ({
  createStage: async () => ({
    renderer: { resize() {}, render() { sink.renders++; sink.rendered = sink.shown; }, destroy() {} },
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
      show(page: Composed | null) { sink.shown = page; }
      destroy() {}
    },
  };
});

const width = 1920, height = 1080, dpr = 1;
const page = () => sink.rendered!;
const ink = () => page().items.flatMap(i => i.kind !== 'text' && i.alpha > 0 ? [i] : []);
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();

it('rolls one figure inside the stationary first computer pill, then lifts it with the heading', async () => {
  expect(COMMITTED_FAULTS).toEqual([]);
  vi.stubGlobal('navigator', { userAgent: '', getGamepads: () => [] });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: width, innerHeight: height, devicePixelRatio: dpr,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: fine)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: width * dpr, height: height * dpr, style: {}, clientWidth: width,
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
  const key = (code: string, type = 'keydown', repeat = false) =>
    win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code, repeat, shiftKey: code === 'ShiftLeft' && type === 'keydown' }));
  const tap = (code: string) => { key(code); key(code, 'keyup'); frame(); };
  try {
    await saves.retry();
    await game.draw();
    frame();
    tap('Enter');
    for (let i = 0; i < handLimit(); i++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      if (c.state()?.run.overlay?.kind === 'hand') break;
    }
    const state = c.state()!, h = state.run.overlay;
    if (h?.kind !== 'hand') throw Error('Missing earned hand');
    expect([c.layout().family, c.layout().scale, c.window().deviceScale, c.window().touch, c.store.textSizePct(),
      c.store.setting(MOUSE_MODE), c.options().reduceMotion, c.flashing(), h.handNo, h.op, h.cards[1].item])
      .toEqual(['computer', 1, 1, false, 100, 'face', false, views.hitFlashMostPerS.order[0], 1, 1, 'blight_curse']);
    const read = (tag: string) => {
      const m = c.ui().handMoment;
      const levels = page().items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0 && i.sizePx > 0
        && /^Level [0-9]+$/.test(clean(i.text)) ? [{ label: clean(i.text), box: i.rect, clip: i.clip, alpha: i.alpha }] : []);
      const pills = ink().filter(i => i.piece?.part === 'pill.dark');
      return { tag, roll: m?.parts.roll, light: m?.stage.words?.light ?? 0,
        corner: levels.filter(i => i.box.x < width / 3), centre: levels.filter(i => i.box.x >= width / 3),
        pills: pills.map(i => i.rect) };
    };
    const frames = [], tick = state.clock.tick;
    for (let i = 0; i < 48; i++) {
      expect(c.ui().handMoment).toMatchObject({ name: 'entrance', step: i, steps: 48 });
      frames.push(read('E' + i));
      frame();
    }
    expect(c.ui().handMoment?.name).toBe('rest');
    frames.push(read('rest'));
    frame();
    tap('ArrowRight');
    expect(game.focus()).toBe('card:1');
    const down = time;
    const press = Object.assign(new Event('keydown', { cancelable: true }), { code: 'Digit2', repeat: false, shiftKey: false });
    Object.defineProperty(press, 'timeStamp', { value: down });
    win.dispatchEvent(press);
    for (let i = 0; i < 51; i++) {
      frame();
      expect(c.ui().handMoment?.name).toBe('rest');
    }
    frames.push(read('held'));
    const gate = state.run.gateTick;
    // Release between the last two clock submissions, 863 ms after down.
    const release = down + 863;
    expect(time).toBeLessThan(release);
    expect(time + 16.667).toBeGreaterThan(release);
    const up = Object.assign(new Event('keyup', { cancelable: true }), { code: 'Digit2', repeat: false, shiftKey: false });
    Object.defineProperty(up, 'timeStamp', { value: release });
    win.dispatchEvent(up);
    for (let i = 0; i < 24; i++) {
      frame();
      expect(c.ui().handMoment).toMatchObject({ name: 'choice', by: 'pick', chosen: 1, step: i });
      frames.push(read('C' + i));
      expect([state.clock.tick, state.stats.cards, c.replay()!.inputs]).toEqual([tick, 0, []]);
    }
    frame();
    expect([c.screen().id, state.stats.cards, c.replay()!.inputs, state.build.weapons[1].item])
      .toEqual(['hud', 1, [{ type: 'pick', position: 1, tick: gate }], 'blight_curse']);
    const hud = read('HUD');
    expect(hud.centre).toEqual([]);
    const rest = frames[48], home = rest.pills[0], stable = rest.centre[0].box;
    const faults: string[] = [];
    for (const { tag, light, pills, centre, corner } of frames) {
      if (corner.length !== 1 || corner[0].label !== 'Level 2') faults.push(tag + ': corner');
      if (!light) {
        if (pills.length || centre.length) faults.push(tag + ': stray');
        continue;
      }
      if (pills.length !== 1 || JSON.stringify(pills[0]) !== JSON.stringify(home)) faults.push(tag + ': backing');
      const word = centre[0], step = tag.startsWith('E') ? Number(tag.slice(1)) : 48;
      if (centre.length !== 1 || word.label !== (step < 23 ? 'Level 1' : 'Level 2')) faults.push(tag + ': figure');
      if (!word) continue;
      const b = word.clip ?? word.box;
      if (b.x < home.x || b.y < home.y || b.x + b.width > home.x + home.width || b.y + b.height > home.y + home.height
          || word.box.width !== stable.width || word.box.x !== stable.x) faults.push(tag + ': room');
      if ((step <= 18 || step >= 27) && word.box.y !== stable.y) faults.push(tag + ': alignment');
    }
    const ys = frames.slice(18, 28).map(f => f.centre[0]?.box.y);
    console.info('pill samples', JSON.stringify(frames.filter(f => ['E0', 'E5', 'E18', 'E22', 'E23', 'E27', 'rest',
      'C11', 'C12', 'C23'].includes(f.tag))), 'ordinates', JSON.stringify(ys));
    expect(faults).toEqual([]);
    for (let i = 1; i < ys.length; i++) {
      if (i === 5) expect(ys[i]).toBeGreaterThan(stable.y);
      else expect(ys[i]).toBeLessThan(ys[i - 1]);
    }
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
}, RIDES_REAL_LOOP_MS);
