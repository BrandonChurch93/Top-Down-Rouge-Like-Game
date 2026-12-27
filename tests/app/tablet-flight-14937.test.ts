// 037:12,14. The seated picture can be right even when the trip is wrong.
// Use 11840's stage boundary: observe the submitted page, not a proposed path.
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { settingNumber } from '../../src/data/index';
import styles from '../../src/data/ui/styles.json';
import { ticksOf } from '../../src/sim/contract/index';
import { parsePaint, type Composed } from '../../src/ui/compose';
import { itemAddress } from '../../src/ui/item-art';
import type { Rect } from '../../src/ui/window-rule';
import { handLimit, SEED } from './helpers';

const sink = vi.hoisted(() => ({ shown: null as Composed | null, submitted: null as Composed | null, count: 0 }));
vi.mock('../../src/core/renderer', () => ({
  createStage: async () => ({
    renderer: { resize() {}, render() { sink.submitted = sink.shown; sink.count++; }, destroy() {} },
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

const lance = 'knight_lance';
const centre = (r: Rect) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
const inside = (r: Rect, box: Rect) => r.x >= box.x && r.y >= box.y
  && r.x + r.width <= box.x + box.width && r.y + r.height <= box.y + box.height;

function pictures({ items }: Composed) {
  const gold = parsePaint(styles.focus_ring.gold)!;
  return {
    slots: items.flatMap(i => i.kind !== 'text' && i.alpha === 1 && i.piece?.part === 'slot.hud' ? [i.rect] : []),
    lights: items.flatMap(i => i.kind !== 'text' && !i.piece && i.stroke?.color === gold.color
      && i.alpha * i.stroke.alpha > 0 && i.strokeW > 0 ? [i.rect] : []),
    art: items.flatMap(i => i.kind !== 'text' && i.art?.address === itemAddress(lance) && i.alpha > 0
      ? [{ rect: { ...i.rect }, alpha: i.alpha, fit: i.art.fit, clear: !i.clip || inside(i.rect, i.clip) }] : []),
  };
}

async function choose(calm: boolean) {
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 1024, innerHeight: 768, devicePixelRatio: 2,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const canvas = Object.assign(new EventTarget(), { width: 2048, height: 1536, style: {}, clientWidth: 1024,
    clientHeight: 768, isConnected: true, hidden: false, checkVisibility: () => true,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: win.innerWidth, height: win.innerHeight }) });
  let next!: FrameRequestCallback, time = 0;
  vi.stubGlobal('window', win);
  vi.stubGlobal('document', Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) }));
  vi.stubGlobal('getComputedStyle', () => ({}));
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => { next = f; return 1; });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: 'clock' }, saves);
  const c = game.core;
  function frame() {
    const before = sink.count;
    next(time += 16.667);
    if (c.halted() || sink.count === before) throw new Error('Missing clock submission');
  }
  function tap(id: string, pointerId: number, held?: () => void) {
    const targets = sink.submitted!.controls.filter(k => !k.unseen && k.enabled && k.id === id);
    expect(targets, id).toHaveLength(1);
    const target = targets[0]!, point = centre(target.hit);
    if (held) {
      expect(target.name).toBe('card ' + lance);
      expect(inside({ ...point, width: 0, height: 0 }, target.drawn)).toBe(true);
    }
    for (const down of [true, false]) {
      const event = Object.assign(new Event(down ? 'pointerdown' : 'pointerup', { cancelable: true }), {
        clientX: point.x * win.innerWidth / canvas.width, clientY: point.y * win.innerHeight / canvas.height,
        pointerId, pointerType: 'touch', isPrimary: true, button: 0, buttons: down ? 1 : 0,
      });
      Object.defineProperty(event, 'timeStamp', { value: time + 0.5 });
      (down ? canvas : win).dispatchEvent(event);
      if (down) held?.();
    }
  }
  try {
    await game.ready;
    game.setTextSize(100);
    if (calm) c.setReduceMotion('on');
    await saves.retry();
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    tap('menu.title.ride', 1);
    for (let n = 0; n < handLimit(); n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      if (c.ui().handMoment?.name === 'rest') break;
    }
    const state = c.state()!, h = state.run.overlay;
    if (h?.kind !== 'hand') throw new Error('No earned first hand');
    const settled = () => c.ui().handMoment?.name === 'rest' && !c.asking() && !c.windowPending()
      && !state.run.frozen && !state.run.pause && state.run.gateTick >= h.inputFrom;
    for (let n = 0; n < handLimit() && !settled(); n++) {
      if (c.asking()) await game.draw();
      frame();
    }
    expect(settled()).toBe(true);
    // As in 11840, take the contact from a passive, already submitted rest.
    for (let n = 0; n < 6; n++) frame();
    const layout = c.layout();
    expect([layout.family, layout.widthPx, layout.heightPx, layout.pxPerUnit, c.window().touch,
      c.window().deviceScale, c.store.textSizePct(), c.options().reduceMotion])
      .toEqual(['ipad', 2048, 1536, 2, true, 2, 100, calm]);
    expect([h.handNo, h.op, h.level, h.cards[0]!.item, c.handSubmittedPair()]).toEqual([1, 1, 2, lance, true]);
    const rest = pictures(sink.submitted!);
    expect(rest.slots).toHaveLength(12);
    const home = rest.slots[1]!;
    expect(home).toEqual({ x: 116, y: 208, width: 88, height: 88 });
    expect(rest.art).toHaveLength(1);
    const source = rest.art[0]!.rect;
    const weapons = () => state.build.weapons.map(w => [w.item, w.rank]);
    const inputs = () => c.replay()!.inputs;
    expect(weapons()).toEqual([['greatsword', 1]]);
    tap('card:0', 2, () => {
      frame();
      expect(c.ui().handMoment?.name).toBe('rest');
      expect(pictures(sink.submitted!).art).toEqual(rest.art);
    });
    // No more events. The rules must not take the pick or advance until the handoff.
    const gate = state.run.gateTick, tick = state.clock.tick, count = inputs().length;
    const wait = settingNumber('level_up_choice_fly_from_s');
    const first = ticksOf(wait), end = ticksOf(wait + settingNumber('level_up_choice_fly_s'));
    const steps = ticksOf(settingNumber('level_up_choice_s')), fade = ticksOf(settingNumber('level_up_reduce_motion_fade_s'));
    const path: Rect[] = [];
    for (let step = 0; step < steps; step++) {
      frame();
      const phase = 'C' + step, page = pictures(sink.submitted!);
      const flying = !calm && step >= first && step < end;
      expect(c.ui().handMoment, phase).toMatchObject({ name: 'choice', by: 'pick', step, steps, chosen: 0,
        parts: { flight: flying ? (step - first) / (end - first) : null, slotLit: calm } });
      expect([state.run.gateTick, state.clock.tick, inputs().length, weapons()], phase)
        .toEqual([gate, tick, count, [['greatsword', 1]]]);
      expect(page.slots, phase).toEqual(rest.slots);
      expect(page.lights, phase).toEqual(calm ? [home] : []);
      if (calm) {
        expect(page.art.map(a => a.rect), phase).toEqual(step < fade ? [source] : []);
      } else {
        // The card retains its own fading copy. The separate picture starts on top of it.
        expect(page.art, phase).toHaveLength(step < first ? 1 : 2);
        const fixed = centre(page.art[0]!.rect);
        expect(fixed.x, phase).toBeCloseTo(centre(source).x);
        expect(fixed.y, phase).toBeCloseTo(centre(source).y);
        if (step >= first) {
          const cue = page.art[1]!;
          expect(cue, phase).toMatchObject({ alpha: 1, fit: 'contain', clear: true });
          path.push(cue.rect);
        }
      }
    }
    frame();
    expect([c.screen().id, state.run.overlay, c.ui().handMoment]).toEqual(['hud', null, null]);
    const hud = pictures(sink.submitted!);
    expect(hud.slots).toEqual(rest.slots);
    expect(hud.art).toEqual([{ rect: { x: 124, y: 216, width: 72, height: 72 }, alpha: 1, fit: 'contain', clear: true }]);
    expect(weapons()).toEqual([['greatsword', 1], [lance, 1]]);
    expect(inputs().filter(i => i.type === 'pick')).toEqual([{ type: 'pick', position: 0, tick: gate }]);
    if (!calm) {
      expect(path).toHaveLength(end - first + 1);
      expect(path[0]).toEqual(source);
      expect(path.at(-1)).toEqual(hud.art[0]!.rect);
    }
    return { first, path };
  } finally {
    game.destroy();
    sink.shown = sink.submitted = null;
    vi.unstubAllGlobals();
  }
}

it('native tablet: the first Lance turns smoothly on its nearly vertical trip to weapon two', async () => {
  const { first, path } = await choose(false);
  const points = path.map(centre);
  expect(Math.abs(points[0]!.x - points.at(-1)!.x)).toBeLessThan(path.at(-1)!.width / 2);
  const moves = points.slice(1).map((p, i) => ({ x: p.x - points[i]!.x, y: p.y - points[i]!.y }));
  // A turn of at most half a right angle per sample: dot(u,v) >= |u||v| cos(45°).
  // This allows a curved escape past New, but not the near-right-angle C15 -> C16 sidestep.
  // Check all neighbours so moving the corner by one frame cannot pass.
  for (const [i, v] of moves.entries()) {
    const step = first + i;
    expect(Math.hypot(v.x, v.y), 'stalled at C' + step).toBeGreaterThan(0);
    if (!i) continue;
    const u = moves[i - 1]!;
    const cosine = (u.x * v.x + u.y * v.y) / (Math.hypot(u.x, u.y) * Math.hypot(v.x, v.y));
    expect(cosine, 'C' + step + ' -> C' + (step + 1) + ' backing-pixel moves ' + JSON.stringify([u, v]))
      .toBeGreaterThanOrEqual(Math.SQRT1_2);
  }
});

it('native tablet: reduced motion lights weapon two without a travelling Lance', async () => {
  await choose(true);
});
