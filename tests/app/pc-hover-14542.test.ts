// 037:4. A free mouse can read a different offer without moving the keys'
// landing. Exercise real input listeners and inspect the submitted page.
// Same stage/world boundaries as pc-repeat-entry-14442; no fabricated hand.
import { RIDES_REAL_LOOP_MS } from './hand-head';
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { itemAddress } from '../../src/ui/item-art';
import { nameOf, words } from '../../src/ui/words';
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

const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();
const first = ['knight_lance', 'blight_curse', 'relic_trolls_heart'];
const dpr = 2, width = 960, height = 540;
const fresh = clean(words('run.card.badge_new'));
type Route = 'sweep' | 'confirm' | 'cancel' | 'active' | 'spent' | 'entry';

for (const idle of [false, true]) for (const calm of [false, true])
  it('PC125 hover then lift, idle=' + idle + ' calm=' + calm, () => ride(125, 'sweep', calm, idle), RIDES_REAL_LOOP_MS);
for (const pct of [100, 125, 150])
  it('PC' + pct + ' hover never spends the keyboard landing', () => ride(pct, 'confirm'), RIDES_REAL_LOOP_MS);
for (const route of ['cancel', 'active', 'spent', 'entry'] as const)
  it('PC125 hover boundary: ' + route, () => ride(125, route, false, route === 'active'), RIDES_REAL_LOOP_MS);

async function ride(pct: number, route: Route, calm = false, idle = false) {
  let active = false;
  expect(COMMITTED_FAULTS).toEqual([]);
  let polls = 0;
  vi.stubGlobal('navigator', { userAgent: '', getGamepads: () => {
    polls++;
    return idle ? [{ connected: true, id: 'Xbox Wireless Controller', mapping: 'standard', index: 0,
      axes: [0, 0, active ? 1 : 0, 0], buttons: Array.from({ length: 17 }, () =>
        ({ pressed: false, touched: false, value: 0 })) }] : [];
  } });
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
  function mouse(type: string, [clientX, clientY]: Point, buttons = type === 'pointerdown' ? 1 : 0) {
    const e = Object.assign(new Event(type, { cancelable: true }), {
      clientX, clientY, pointerId: 1, pointerType: 'mouse', isPrimary: true,
      button: type === 'pointermove' ? -1 : 0, buttons, shiftKey: false, altKey: false, ctrlKey: false, metaKey: false,
    });
    Object.defineProperty(e, 'timeStamp', { value: time + 0.1 });
    (type === 'pointerdown' ? canvas : win).dispatchEvent(e);
  }
  const tap = (code: string) => { key(code); key(code, 'keyup'); frame(); };
  const move = (p: Point) => { mouse('pointermove', p); frame(); };
  const page = () => sink.rendered!;
  const box = (id: string) => page().controls.find(k => !k.unseen && k.id === id)!;
  const centre = (id: string): Point => {
    const { x, y, width, height } = box(id).hit;
    return [(x + width / 2) / dpr, (y + height / 2) / dpr];
  };
  const labels = () => page().items.flatMap(k => k.kind === 'text' && k.alpha * k.color.alpha > 0
    ? [{ text: clean(k.text), x: k.rect.x + k.rect.width / 2, y: k.rect.y + k.rect.height / 2 }] : []);
  try {
    if (calm) c.setReduceMotion('on');
    game.setTextSize(pct);
    await saves.retry();
    await game.draw();
    frame();
    const prior = polls;
    tap('Enter');
    for (let i = 0; i < handLimit(); i++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      if (c.state()?.run.overlay?.kind === 'hand') break;
    }
    const state = c.state()!, h = state.run.overlay;
    if (h?.kind !== 'hand') throw Error('Missing earned hand');
    expect([c.layout().family, c.window().touch, c.store.textSizePct(), c.options().reduceMotion,
      h.cards.map(k => k.item)]).toEqual(['computer', false, pct, calm, first]);
    const parked: Point = [480, 269];
    if (route === 'entry') move(parked);
    for (let n = 0; n < handLimit() && c.ui().handMoment?.name !== 'rest'; n++) frame();
    frame();
    frame();
    expect(polls).toBeGreaterThan(prior);
    const tick = state.clock.tick;
    const offers = () => first.map((_, i) => {
      const b = box('card:' + i);
      return [b.name, b.enabled, b.drawn, b.hit];
    });
    const before = structuredClone(offers());
    const middle = centre('card:1'), right = centre('card:2');
    const read = (card: number, ring: boolean, saved = 0) => {
      expect([game.focus(), !!game.ring(), c.ui().handFocus, c.ui().handMoment?.name])
        .toEqual(['card:' + saved, ring, { card }, 'rest']);
      expect(offers()).toEqual(before);
      const ink = labels();
      if (pct === 125) {
        for (const [i, id] of first.entries()) {
          const r = box('card:' + i).drawn;
          const local = ink.filter(k => k.x >= r.x && k.x < r.x + r.width && k.y < r.y + r.height);
          expect(local.filter(k => k.text === fresh)).toHaveLength(1);
          expect(local.some(k => k.text === clean(nameOf(id)))).toBe(true);
        }
        const floor = box('card:0').drawn;
        const strip = ink.filter(k => k.y > floor.y + floor.height).map(k => k.text);
        expect(strip.filter(s => first.some(id => clean(nameOf(id)) === s))).toEqual([clean(nameOf(first[card]))]);
        expect(strip.filter(s => s === fresh)).toHaveLength(1);
      }
      expect([state.clock.tick, state.stats.cards, c.replay()!.inputs]).toEqual([tick, 0, []]);
    };
    read(0, true);
    if (route === 'entry') {
      move(parked);
      read(0, true);
      mouse('pointermove', right, 1);
      frame();
      read(0, true);
      move(right);
      read(0, true);
      move(middle);
      read(1, false);
      return;
    }
    if (route === 'active') {
      active = true;
      frame();
      const saved = game.focus();
      move(right);
      expect([game.focus(), !!game.ring(), c.ui().handFocus, state.stats.cards])
        .toEqual([saved, true, { card: 0 }, 0]);
      return;
    }
    const tool = 'run.card.tool_reroll';
    if (route === 'spent') {
      tap('KeyR');
      for (let n = 0; n < handLimit() && c.ui().handMoment?.name !== 'rest'; n++) frame();
      frame();
      expect(box(tool).enabled).toBe(false);
      const log = structuredClone(c.replay()!.inputs);
      move(centre(tool));
      expect(c.ui().handFocus).toEqual({ tool: box(tool).name });
      expect(labels().map(k => k.text)).toContain(clean(words('run.card.tool_dim_used')));
      expect(c.replay()!.inputs).toEqual(log);
      return;
    }
    move(middle);
    read(1, false);
    if (route === 'confirm') {
      tap('ArrowRight');
      read(1, true, 1);
      move(middle);
      read(1, true, 1);
      move(right);
      read(2, false, 1);
      key('Enter');
      frame();
      read(1, true, 1);
    } else {
      const mid = box('card:1').hit;
      const gap: Point = [(mid.x + mid.width + box('card:2').hit.x) / (2 * dpr), middle[1]];
      for (const [point, index] of [[gap, 0], [right, 2], [gap, 0], [middle, 1]] as const) {
        move(point);
        for (let i = 0; i < 3; i++) frame();
        read(index, point === gap);
      }
      mouse('pointerleave', middle);
      frame();
      read(0, true);
      move(centre(tool));
      expect(c.ui().handFocus).toEqual({ tool: box(tool).name });
      expect(labels().map(k => k.text)).toContain(clean(words('run.card.help_reroll')));
      move(middle);
      read(1, false);
      if (route === 'cancel') {
        mouse('pointerdown', right);
        frame();
        mouse('pointercancel', right);
        frame();
        expect([state.stats.cards, c.replay()!.inputs, c.ui().handMoment?.name]).toEqual([0, [], 'rest']);
      }
      mouse('pointerdown', middle);
      for (let i = 0; i < 5; i++) frame();
      expect([game.focus(), game.ring(), c.ui().handFocus, state.stats.cards]).toEqual([null, null, { card: 1 }, 0]);
    }
    const gate = state.run.gateTick;
    if (route === 'confirm') key('Enter', 'keyup');
    else mouse('pointerup', middle);
    for (let step = 0; step < 24; step++) {
      frame();
      const m = c.ui().handMoment!;
      expect([m.name, m.step, m.chosen, state.stats.cards, c.ui().handFocus ?? null]).toEqual(['choice', step, 1, 0, null]);
      if (route === 'sweep') {
        const copies = page().items.filter(k => k.kind !== 'text' && k.art?.address === itemAddress(first[1]) && k.alpha === 1);
        expect(m.parts.slotLit).toBe(calm);
        if (step >= 13) expect(copies).toHaveLength(calm ? 0 : 1);
      }
    }
    frame();
    expect([c.screen().id, state.stats.cards, state.build.weapons.map(w => [w.item, w.rank]), c.replay()!.inputs])
      .toEqual(['hud', 1, [['greatsword', 1], [first[1], 1]], [{ type: 'pick', position: 1, tick: gate }]]);
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
}
