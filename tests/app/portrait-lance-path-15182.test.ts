// 037:4,6,12. A readable New on top can still cut the projectile in two.
// Check submitted geometry in both paint orders, not just a sampled glyph.
import '../ui/fit/limit-loop';
import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import styles from '../../src/data/ui/styles.json';
import { parsePaint, type Composed } from '../../src/ui/compose';
import { itemAddress } from '../../src/ui/item-art';
import type { Rect } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { handLimit } from './helpers';

// Same stage, scene and browser boundaries as portrait-long-press-13199.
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
type Point = [number, number];
let destroy: (() => void) | undefined;
afterEach(() => {
  destroy?.();
  destroy = undefined;
  sink.shown = sink.rendered = null;
  vi.unstubAllGlobals();
});

const centre = (r: Rect): Point => [r.x + r.width / 2, r.y + r.height / 2];

// Pulse grows the frame, not the artwork. The row subtracts and the
// child adds the same offset before projection. Bound cancellation to
// four binary64 ulps and require identical GPU and pixel coordinates.
function anchored(box: Rect, source: Rect) {
  return box.width === source.width && box.height === source.height && centre(box).every((v, j) => {
    const target = centre(source)[j]!;
    const ulp = 2 ** (Math.floor(Math.log2(Math.abs(target))) - 52);
    return Math.abs(v - target) <= 4 * ulp && Math.fround(v) === Math.fround(target)
      && Math.round(Math.fround(v)) === Math.round(Math.fround(target));
  }) && Math.fround(box.x) === Math.fround(source.x) && Math.fround(box.y) === Math.fround(source.y);
}

const inside = (r: Rect, box: Rect) => r.x >= box.x && r.y >= box.y
  && r.x + r.width <= box.x + box.width && r.y + r.height <= box.y + box.height;
const meets = (a: Rect, b: Rect) => a.x < b.x + b.width && b.x < a.x + a.width
  && a.y < b.y + b.height && b.y < a.y + a.height;
const screen = { x: 0, y: 0, width: 1179, height: 2556 };

function picture() {
  const { items } = page();
  const gold = parsePaint(styles.focus_ring.gold)!;
  return {
    slots: items.flatMap(i => i.kind !== 'text' && i.alpha === 1 && i.piece?.part === 'slot.hud' ? [i.rect] : []),
    lights: items.flatMap(i => i.kind !== 'text' && !i.piece && i.stroke?.color === gold.color
      && i.alpha * i.stroke.alpha > 0 && i.strokeW > 0 ? [i.rect] : []),
    art: items.flatMap(i => i.kind !== 'text' && i.art?.address === itemAddress('knight_lance') && i.alpha > 0
      ? [{ rect: i.rect, alpha: i.alpha, fit: i.art.fit, clear: !i.clip || inside(i.rect, i.clip) }] : []),
    // Conservative: the whole submitted box, not a guessed subset of opaque texels.
    ink: items.flatMap(i => {
      if (i.alpha <= 0) return [];
      const name = i.kind === 'text' ? i.color.alpha > 0 && i.sizePx > 0 && i.text.replace(/\u2060/g, '').trim()
        : i.piece?.part === 'pill.dark.plain' && 'pill';
      return name ? [{ name, rect: i.rect, alpha: i.alpha }] : [];
    }),
  };
}

function continuous(path: Rect[]) {
  const points = path.map(centre);
  const moves = points.slice(1).map(([x, y], i) => [x - points[i]![0], y - points[i]![1]]);
  const distances = moves.map(v => Math.hypot(...v));
  const mean = distances.reduce((a, b) => a + b, 0) / moves.length;
  for (const [i, [x, y]] of moves.entries()) {
    // Same turn bound as tablet-flight-14937. Also reject a teleport on a straight leg.
    const at = 'C' + (9 + i);
    expect(distances[i], at).toBeGreaterThan(0);
    expect(distances[i], at).toBeLessThanOrEqual(2 * mean);
    if (!i) continue;
    const [u, v] = moves[i - 1]!;
    expect((x * u + y * v) / (distances[i - 1]! * distances[i]!), at).toBeGreaterThanOrEqual(Math.SQRT1_2);
  }
}

async function ride(calm: boolean, readFirst = false) {
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 393, innerHeight: 852, devicePixelRatio: 3,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: 1179, height: 2556, style: {}, clientWidth: 393,
    clientHeight: 852, isConnected: true, hidden: false, checkVisibility: () => true,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: win.innerWidth, height: win.innerHeight }) });
  let next!: FrameRequestCallback, time = 0;
  vi.stubGlobal('window', win);
  vi.stubGlobal('document', doc);
  vi.stubGlobal('getComputedStyle', () => ({}));
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => { next = f; return 1; });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: 'clock' }, saves);
  destroy = () => game.destroy();
  await game.ready;
  const c = game.core;
  const frame = () => {
    const count = sink.renders;
    next(time += 1000 / 59.99);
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
    const r = page().controls.find(t => t.id === id && t.enabled && !t.unseen)!.hit;
    return [(r.x + r.width / 2) / 3, (r.y + r.height / 2) / 3];
  }
  function tap(id: string) {
    const p = point(id);
    send('pointerdown', p);
    send('pointerup', p);
  }
  if (calm) {
    c.setReduceMotion('on');
    await saves.retry();
  }
  game.seedNextRun(20261202);
  await game.draw();
  frame();
  tap('menu.title.ride');
  for (let i = 0; i < handLimit(); i++) {
    if (c.asking() || game.world().entering) await game.draw();
    frame();
    if (c.ui().handMoment?.name === 'rest') break;
  }
  const state = c.state()!, hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('Missing earned hand');
  expect([c.window().touch, c.window().deviceScale, c.layout().family, c.store.textSizePct(),
    c.options().reduceMotion, state.meta.start.level, hand.handNo, hand.cards.map(k => k.item)])
    .toEqual([true, 3, 'upright_phone', 100, calm, 'LA1.1', 1, ['knight_lance', 'blight_curse', 'relic_trolls_heart']]);
  for (let i = 0; i < 5; i++) frame();
  const lance = point('card:0');
  if (readFirst) {
    send('pointerdown', lance);
    for (let i = 0; i < 31; i++) frame();
    expect(c.ui().handDetail).toBeTruthy();
    send('pointerup', lance);
    for (let i = 0; i < 5; i++) frame();
  }
  expect([!!c.ui().handDetail, c.ui().handMoment?.name, state.stats.cards]).toEqual([false, 'rest', 0]);
  const rest = picture();
  expect(rest.slots).toHaveLength(12);
  expect(rest.art).toHaveLength(1);
  const source = rest.art[0]!.rect, home = rest.slots[1]!;
  const weapons = () => state.build.weapons.map(w => [w.item, w.rank]);
  const picks = () => c.replay()!.inputs.filter(i => i.type === 'pick');
  const gate = state.run.gateTick, tick = state.clock.tick;
  const path: Rect[] = [], collisions: string[] = [];
  const shots: ReturnType<typeof picture>[] = [];
  tap('card:0');
  for (let step = 0; step < 24; step++) {
    frame();
    const id = 'C' + step, shot = picture();
    expect(c.ui().handMoment, id).toMatchObject({ name: 'choice', by: 'pick', step, steps: 24, chosen: 0,
      parts: { flight: !calm && step >= 8 && step < 23 ? (step - 8) / 15 : null, slotLit: calm } });
    expect([state.run.gateTick, state.clock.tick, state.stats.cards, weapons(), picks()], id)
      .toEqual([gate, tick, 0, [['greatsword', 1]], []]);
    expect(shot.slots, id).toEqual(rest.slots);
    expect(shot.lights, id).toEqual(calm ? [home] : []);
    shots.push(shot);
  }
  frame();
  const hud = picture();
  console.log('Lance submissions', JSON.stringify({ calm, readFirst, source, home, ink: rest.ink,
    frames: shots.map(s => s.art), hud: hud.art }));
  for (const [step, shot] of shots.entries()) {
    const id = 'C' + step;
    const light = calm ? Math.max(0, 1 - step / 9) : 1 - Math.max(0, step - 12) / 12;
    const extra = !calm && step >= 8;
    expect(shot.art, id).toHaveLength(Number(light > 0) + Number(extra));
    if (!light) continue;
    // At launch both centres coincide. Remove exactly one source, not all matches.
    const fixed = shot.art.findIndex(a => anchored(a.rect, source));
    expect(fixed, id).toBeGreaterThanOrEqual(0);
    const still = shot.art.splice(fixed, 1)[0]!;
    expect(still, id).toMatchObject({ clear: true, fit: 'contain', alpha: light });
    if (!extra) continue;
    const cue = shot.art[0]!;
    expect(cue, id).toMatchObject({ alpha: 1, clear: true, fit: 'contain' });
    expect(inside(cue.rect, screen), id).toBe(true);
    for (const key of ['mutation', 'new', 'weapon']) {
      const label = words('run.card.badge_' + key);
      expect(shot.ink, id).toContainEqual(expect.objectContaining({ name: label, alpha: light }));
    }
    expect(shot.ink.filter(i => i.name === 'pill').length, id).toBeGreaterThanOrEqual(2);
    for (const mark of shot.ink) if (meets(cue.rect, mark.rect)) collisions.push(id + ': ' + mark.name);
    path.push(cue.rect);
  }
  expect([c.screen().id, state.stats.cards, weapons(), picks()]).toEqual(['hud', 1,
    [['greatsword', 1], ['knight_lance', 1]], [{ type: 'pick', position: 0, tick: gate }]]);
  expect(hud.slots).toEqual(rest.slots);
  expect(hud.art).toHaveLength(1);
  const seated = hud.art[0]!;
  expect(seated).toMatchObject({ alpha: 1, fit: 'contain', clear: true });
  expect(inside(seated.rect, home)).toBe(true);
  if (calm) return;
  console.log('Lance collisions', JSON.stringify(collisions));
  expect(path).toHaveLength(16);
  expect(path[0]).toEqual(source);
  expect(path.at(-1)).toEqual(seated.rect);
  for (const box of path) {
    expect(box.width).toBeGreaterThanOrEqual(seated.rect.width);
    expect(box.height).toBeGreaterThanOrEqual(seated.rect.height);
  }
  continuous(path);
  expect(collisions, 'live text and tag plates must stay clear in either paint order').toEqual([]);
}

it('takes the first upright Lance past the live tags and words', () => ride(false));
it('keeps that lane after a long read and a fresh tap', () => ride(false, true));
it('lights only the destination without a travelling copy under Reduce Motion', () => ride(true));
