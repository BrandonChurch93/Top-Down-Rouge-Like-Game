// The wide press check begins at hover. Follow the same real presenter
// across both seams where the entire surround used to be exchanged.
import { HAND_DEPTHS } from '../../src/ui/hand-moment';
import { words } from '../../src/ui/words';
import { itemAddress } from '../../src/ui/item-art';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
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

const page = () => sink.rendered!;
const ink = () => page().items.flatMap(i => i.kind !== 'text' && i.alpha > 0 ? [i] : []);
const slots = () => ink().filter(i => i.piece?.part === 'slot.hud' || i.piece?.part === 'slot.hud.final')
  .map(i => [i.rect, i.alpha]);
const portrait = () => ink().filter(i => i.art?.address === itemAddress('blight_curse'));

for (const route of ['pick', 'miss', 'half'] as const)
  it('wide HUD and heading anchors: ' + route, () => ride(route), RIDES_REAL_LOOP_MS);

async function ride(route: 'pick' | 'miss' | 'half') {
  const width = route === 'half' ? 960 : 1920, height = width * 9 / 16, dpr = 1;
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
  type Point = readonly [number, number];
  function mouse(type: string, [clientX, clientY]: Point, button = 0, buttons = type === 'pointerdown' ? 1 : 0) {
    const e = Object.assign(new Event(type, { cancelable: true }), {
      clientX, clientY, pointerId: 1, pointerType: 'mouse', isPrimary: true,
      button, buttons, shiftKey: false, altKey: false, ctrlKey: false, metaKey: false,
    });
    Object.defineProperty(e, 'timeStamp', { value: time + 0.1 });
    (type === 'pointerdown' ? canvas : win).dispatchEvent(e);
    frame();
  }
  const tap = (code: string) => { key(code); key(code, 'keyup'); frame(); };
  try {
    await saves.retry();
    await game.draw();
    frame();
    tap('Enter');
    let homes: ReturnType<typeof slots> = [];
    for (let i = 0; i < handLimit(); i++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      if (c.state()?.run.overlay?.kind === 'hand') break;
      if (c.screen().id === 'hud') homes = slots();
    }
    const state = c.state()!, h = state.run.overlay;
    if (h?.kind !== 'hand') throw Error('Missing earned hand');
    expect([h.handNo, h.op, h.cards[1].item, c.ui().lesson?.device]).toEqual([1, 1, 'blight_curse', 'keys']);
    expect(homes).toHaveLength(12);
    const faults = new Map<string, string>();
    const check = (at: string, what: string, ok: boolean) => {
      if (!ok && !faults.has(what)) faults.set(what, at);
    };
    const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
    const depth = (key: string) => page().depths?.find(d => d.name === key)?.rect;
    const anchors = () => [depth(HAND_DEPTHS.rest), depth(HAND_DEPTHS.strike)];
    const initial = anchors(), tick = state.clock.tick, before = state.build.weapons.map(w => [w.item, w.rank]);
    let surround: unknown, moving = false;
    const inspect = (tag: string) => {
      const m = c.ui().handMoment!, light = m.stage.words?.light ?? 0;
      const header = page().items.filter(i => i.kind === 'text' && i.text === words('run.card.title') && i.alpha > 0);
      const plates = ink().filter(i => i.piece?.part === 'header.plate');
      if (route === 'half') {
        check(tag, 'smaller presenter keeps its banner', plates.length === Number(light > 0));
        return;
      }
      check(tag, 'one live HUD rack', same(slots(), homes));
      check(tag, 'fixed depth anchors', !!initial[0] && !!initial[1] && same(anchors(), initial));
      check(tag, 'no legacy header', !plates.length && !ink().some(i => i.piece?.part === 'seal.star.wax' && i.rect.x > width / 3));
      const shade = ink().filter(i => i.kind === 'rect' && i.fill && !i.piece && i.rect.y < height / 5
        && i.rect.x > width / 3 && i.rect.x < width / 2 && i.rect.x + i.rect.width > width / 2);
      const pill = ink().filter(i => i.piece?.part === 'pill.dark');
      for (const [key, items] of [['words', header], ['shade', shade], ['level pill', pill]] as const)
        check(tag, key, items.length === Number(light > 0) && items.every(i => Math.abs(i.alpha - light) < 1e-7));
      if (light) {
        const places = [shade[0]?.rect, pill[0]?.rect];
        surround ??= places;
        check(tag, 'stationary shade and pill', same(places, surround));
        if (m.stage.words?.fall === 1)
          check(tag, 'words settle on their anchor', same(depth(HAND_DEPTHS.words), initial[0]));
        else if (header.length && !same(depth(HAND_DEPTHS.words), initial[0])) moving = true;
      }
      check(tag, 'no early award', state.clock.tick === tick && state.stats.cards === 0 && !c.replay()!.inputs.length);
    };
    for (let i = 0; i < 48; i++) {
      expect(c.ui().handMoment).toMatchObject({ name: 'entrance', step: i, steps: 48 });
      inspect('E' + i);
      frame();
    }
    expect(c.ui().handMoment?.name).toBe('rest');
    if (route === 'half') {
      expect(Object.fromEntries(faults)).toEqual({});
      return;
    }
    inspect('rest');
    const middle: Point = [960, 604];
    mouse('pointermove', middle, -1);
    inspect('hover');
    mouse('pointerdown', middle);
    inspect('down');
    frame();
    inspect('held');
    if (route === 'miss') {
      mouse('pointermove', [1580, 604], -1, 1);
      mouse('pointerup', [1580, 604]);
      expect(c.ui().handMoment?.name).toBe('rest');
      inspect('miss');
    } else {
      mouse('pointerup', middle);
      for (let i = 0; i < 24; i++) {
        if (i) frame();
        expect(c.ui().handMoment).toMatchObject({ name: 'choice', by: 'pick', chosen: 1, step: i });
        inspect('C' + i);
      }
      expect(portrait()).toHaveLength(2);
      const end = portrait()[1].rect;
      frame();
      expect([c.screen().id, state.stats.cards, state.build.weapons.map(w => [w.item, w.rank])])
        .toEqual(['hud', 1, [...before, ['blight_curse', 1]]]);
      expect(slots()).toEqual(homes);
      expect(portrait().map(i => i.rect)).toEqual([end]);
    }
    expect(moving).toBe(true);
    expect(Object.fromEntries(faults)).toEqual({});
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
}
