// The cold route test starts on the hand. Here the real game clock submits the battlefield
// first, then every passive page and the first rest (scene boundary as in sideways-entry-13602).
import '../ui/fit/limit-loop';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import type { Rect } from '../../src/ui/window-rule';
import { handLimit } from './helpers';
// Only render publishes a page; show alone is not a presentation.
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
const pieces = (part: string) => page().items.flatMap(i =>
  i.kind !== 'text' && i.alpha > 0 && i.piece?.part === part ? [i] : []);

const box = (r: Rect) => [r.x, r.y, r.width, r.height];
type Point = [number, number];
let destroy: (() => void) | undefined;
afterEach(() => {
  destroy?.();
  destroy = undefined;
  sink.shown = sink.rendered = null;
  vi.unstubAllGlobals();
});

const frames = () => page().items.flatMap(i => i.kind !== 'text' && i.alpha > 0 &&
  /^card\.frame\.(default|gold)$/.test(i.piece?.part ?? '') ? [{ ...i.rect }] : []);
const centre = (r: Rect) => r.x + r.width / 2;
const rack = () => pieces('slot.hud').map(i => [...box(i.rect), i.alpha]);

for (const [motion, dpr, left] of [
  ['off', 3, 0], ['on', 3, 0], ['off', 2, 0], ['off', 3, 1],
] as const) it('first earned landscape opening ' + [motion, dpr, left].join('/'), async () => {
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 852, innerHeight: 393, devicePixelRatio: dpr,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: 852 * dpr, height: 393 * dpr, style: {}, clientWidth: 852,
    clientHeight: 393, isConnected: true, hidden: false, checkVisibility: () => true,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: win.innerWidth, height: win.innerHeight }) });
  let next!: FrameRequestCallback, time = 0;
  vi.stubGlobal('window', win);
  vi.stubGlobal('document', doc);
  vi.stubGlobal('getComputedStyle', () => ({ paddingLeft: left + 'px' }));
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => { next = f; return 1; });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: 'clock' }, saves);
  destroy = () => game.destroy();
  await game.ready;
  const c = game.core;
  const frame = (ticks = 1) => {
    const count = sink.renders;
    next(time += ticks * 16.667);
    if (sink.renders === count || !sink.rendered || c.halted()) throw new Error('No live submission');
  };

  let pointer = 0;
  function send(type: 'pointerdown' | 'pointerup', [clientX, clientY]: Point) {
    const down = type === 'pointerdown', up = type === 'pointerup';
    if (down) pointer++;
    const event = Object.assign(new Event(type, { cancelable: true }), {
      clientX, clientY, pointerId: pointer, pointerType: 'touch', isPrimary: true,
      button: 0, buttons: up ? 0 : 1,
    });
    Object.defineProperty(event, 'timeStamp', { value: time + (up ? 11 : 1) });
    (down ? canvas : win).dispatchEvent(event);
  }

  function point(id: string): Point {
    const hit = page().controls.find(t => t.id === id && t.enabled && !t.unseen)?.hit;
    if (!hit) throw new Error('No submitted target: ' + id);
    return [centre(hit) / dpr, (hit.y + hit.height / 2) / dpr];
  }
  const tap = (id: string) => {
    const p = point(id);
    send('pointerdown', p);
    send('pointerup', p);
  };
  c.setReduceMotion(motion);
  await saves.retry();
  await game.draw();
  frame();
  tap('menu.title.ride');
  let homes: number[][] = [];
  async function earn(n: number) {
    for (let i = 0; i < handLimit(); i++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      const s = c.state(), h = s?.run.overlay;
      if (h?.kind === 'hand' && h.handNo === n) return h;
      if (c.screen().id === 'hud') homes = rack();
      if (s?.run.end) break;
    }
    throw new Error('Missing idle hand ' + n + ' at T=' + c.state()?.clock.tick);
  }

  const hand = await earn(1), state = c.state()!;
  expect([hand.op, c.window().deviceScale, c.window().insets.left, c.window().touch,
    c.layout().family, c.store.textSizePct(), c.ui().lesson?.device, c.options().reduceMotion])
    .toEqual([1, dpr, left, true, 'sideways_phone', 100, 'touch', motion === 'on']);
  expect(hand.cards.map(v => v.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
  const native = dpr === 3 && left === 0, span = motion === 'on' ? 24 : 48;
  const tools = ['banish', 'hold', 'reroll', 'skip'].map(name => 'run.card.tool_' + name);
  const gate = hand.inputFrom;
  const faults = new Map<string, number[]>();
  let last: number[][] = [];
  for (let step = 0; step <= span; ++step) {
    const rest = step === span, m = c.ui().handMoment!;
    expect([m.name, m.step, m.steps]).toEqual(rest ? ['rest', null, null] : ['entrance', step, span]);
    const rows = frames().sort((a, b) => a.x - b.x);
    const xs = rows.map(r => centre(r) / dpr);
    const active = page().controls.filter(t => t.enabled && !t.unseen);
    if (step >= span - 1) console.info('opening', motion, dpr, left, step, state.run.gateTick, gate,
      JSON.stringify({ xs, rack: rack().map(([x, y, w, h]) => [(x + w / 2) / dpr, (y + h / 2) / dpr]),
        active: active.map(t => t.id) }));
    expect(state.run.overlay).toBe(hand);
    expect(state.stats.cards).toBe(0);
    expect(c.replay()!.inputs.filter(i => i.type === 'pick')).toHaveLength(0);
    expect(hand.inputFrom).toBe(gate);
    if (step >= span - 1) expect(state.run.gateTick).toBe(gate + Number(rest));
    else expect(state.run.gateTick).toBeLessThan(gate);
    function check(ok: boolean, reason: string) {
      if (!ok) faults.set(reason, [...(faults.get(reason) ?? []), step]);
    }
    const visible = m.parts.cards.flatMap((v, i) => v.light > 0 && v.rise > 0 ? [i] : []);
    if (!rest) {
      check(!c.handSubmittedPair() && [FIRST_CARD, CARD_TOOLS].every(k =>
        !c.ui().lessonsSeen?.includes(k) && !saves.account().first_ride.includes(k)), 'lesson credit');
      if (!native) {
        // Ordinary rows retain live flags as they appear. A live flag is not a grant.
        const flags = [...visible.map(i => 'card:' + i), ...(m.parts.tools > 0 ? tools : [])];
        expect(active.map(t => t.id).sort()).toEqual(flags.sort());
        if (step === span - 2) tap('card:0');
      }
    }
    if (native) {
      const lit = visible.map(i => 214 + 212 * i);
      check(JSON.stringify(xs) === JSON.stringify(lit) && rows.every(r => r.width === 196 * dpr), 'columns');
      check(homes.length === 12 && homes.every(([, y, , h, alpha], i) =>
        (y + h / 2) / dpr === (i < 6 ? 73 : 105) && alpha === 1)
        && JSON.stringify(rack()) === JSON.stringify(homes), 'HUD');
      check(pieces('bar.xp.track').length === 1, 'XP');
      if (!rest) check(!active.length, 'passive');
      if (step === span - 1) last = rows.map(box);
      if (rest) {
        expect(state.run.gateTick).toBeGreaterThanOrEqual(hand.inputFrom);
        expect(active.map(t => t.id).sort()).toEqual(['card:0', 'card:1', 'card:2', ...tools]);
        check(last.length === 3 && JSON.stringify(last) === JSON.stringify(rows.map(box)), 'unlock');
      }
    } else if (step === span - 1) {
      expect(rows).toHaveLength(3);
      expect(xs).not.toEqual([214, 426, 638]);
    }
    if (!rest) frame();
  }
  if (native) {
    const p = point('card:0');
    send('pointerdown', p);
    frame();
    expect(c.ui().handMoment?.name).toBe('rest');
    send('pointerup', p);
    frame();
    expect(c.ui().handMoment).toMatchObject({ name: 'choice', step: 0, chosen: 0, by: 'pick' });
  }
  expect(Object.fromEntries(faults)).toEqual({});
});
