// Counting labels cannot detect the extra flight picture painting over a live New.
import '../ui/fit/limit-loop';
import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { artSize } from '../../src/ui/art-size';
import type { Composed } from '../../src/ui/compose';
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
const contains = (r: Rect, x: number, y: number) =>
  x >= r.x && x < r.x + r.width && y >= r.y && y < r.y + r.height;

function read() {
  const { items } = page();
  const art = items.flatMap((i, order) => i.kind !== 'text' && i.art?.address === itemAddress('knight_lance')
    && i.alpha > 0 ? [{ order, rect: i.rect, alpha: i.alpha, clip: i.clip, fit: i.art.fit }] : []);
  const labels = items.flatMap((i, order) => i.kind === 'text' && i.sizePx > 0 && i.alpha * i.color.alpha > 0
    && i.text.replace(/\u2060/g, '').trim() === words('run.card.badge_new')
    ? [{ order, rect: i.rect, alpha: i.alpha * i.color.alpha, clip: i.clip }] : []);
  return structuredClone({ art, labels });
}

// Y14901 LA1.1 H1, 393x852 CSS at 3x, 100%, held Lance then released and tapped.
// Device pixel centres on the e and w at rest f743 (217,1150), (240,1150)
// relative to the centred label (222,1141.5). Both changed on C12 f756.
// Alpha minima measured in inclusive source patches of knight_lance.webp
// (320x432, Git blob 42d786ac2566c049f77e3346b80e453e4b739ea7).
// This is a positive witness, not a claim that the rest of the sprite is empty.
const ink = [
  { letter: 'e', dx: -4.5, dy: 9 },
  { letter: 'w', dx: 18.5, dy: 9 },
];
const solid = [
  { u: 174, v: 192, radius: 7, minAlpha: 248 },
  { u: 228, v: 192, radius: 18, minAlpha: 247 },
];
type Shot = ReturnType<typeof read>;
function inspect(label: Shot['labels'][number], picture: Shot['art'][number]) {
  expect(picture.fit).toBe('contain');
  const [cx, cy] = centre(label.rect);
  const r = picture.rect, b = label.rect;
  const boxesMeet = r.x < b.x + b.width && b.x < r.x + r.width && r.y < b.y + b.height && b.y < r.y + r.height;
  const after = picture.order > label.order;
  // Match the painter’s wholeOf placement: centre the contained image, not its square box.
  const size = artSize(r, { width: 320, height: 432 });
  const drawn = { ...size, x: r.x + (r.width - size.width) / 2, y: r.y + (r.height - size.height) / 2 };
  const hits = ink.flatMap(({ letter, dx, dy }) => {
    const x = cx + dx, y = cy + dy;
    expect(contains(b, x, y) && (!label.clip || contains(label.clip, x, y))).toBe(true);
    if (!contains(drawn, x, y) || (picture.clip && !contains(picture.clip, x, y))) return [];
    const u = (x - drawn.x) * 320 / drawn.width, v = (y - drawn.y) * 432 / drawn.height;
    // Stay inside the sampled patch, including a texel for filtering.
    const patch = solid.find(p => Math.max(Math.abs(u - p.u - 0.5), Math.abs(v - p.v - 0.5)) <= p.radius - 1);
    return patch ? [{ letter, x, y, u, v, alphaAtLeast: picture.alpha * patch.minAlpha / 255 }] : [];
  });
  return { label, picture, boxesMeet, after, hits, obscured: after ? hits.map(h => h.letter) : [] };
}

async function ride(calm: boolean) {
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
  send('pointerdown', lance);
  for (let i = 0; i < 31; i++) frame();
  expect(c.ui().handDetail).toBeTruthy();
  send('pointerup', lance);
  for (let i = 0; i < 5; i++) frame();
  expect([!!c.ui().handDetail, c.ui().handMoment?.name, state.stats.cards]).toEqual([false, 'rest', 0]);
  const rest = read();
  expect(rest.art).toHaveLength(1);
  expect(rest.labels).toHaveLength(3);
  const card = page().controls.find(t => t.id === 'card:0' && !t.unseen && t.enabled)!.hit;
  const own = rest.labels.filter(t => contains(card, ...centre(t.rect)));
  expect(own).toHaveLength(1);
  expect(inspect(own[0], rest.art[0]).boxesMeet).toBe(false);
  tap('card:0');
  const shots: Shot[] = [];
  for (let step = 0; step < 24; step++) {
    frame();
    const m = c.ui().handMoment;
    expect(m).toMatchObject({ name: 'choice', step, steps: 24, by: 'pick', chosen: 0 });
    expect([state.stats.cards, state.build.weapons.length]).toEqual([0, 1]);
    if (calm) expect(m!.parts.flight).toBeNull();
    shots.push(read());
  }
  frame();
  expect([c.screen().id, state.stats.cards, state.build.weapons.map(w => w.item)])
    .toEqual(['hud', 1, ['greatsword', 'knight_lance']]);
  return { rest, shots };
}

it('keeps New readable under the upright first Lance flight at C12', async () => {
  const { rest, shots } = await ride(false);
  function sample(step: number) {
    const { labels, art } = shots[step];
    expect(labels).toHaveLength(1);
    expect(art).toHaveLength(2);
    const still = art.filter(i => centre(i.rect).every((v, j) => v === centre(rest.art[0].rect)[j]));
    expect(still).toHaveLength(1);
    const moving = art.find(i => i !== still[0])!;
    expect(moving.alpha).toBe(1);
    return inspect(labels[0], moving);
  }
  const early = sample(9), crossing = sample(12), late = sample(15);
  console.log('Lance vs New', JSON.stringify({ rest, early, crossing, late }));
  expect([early.boxesMeet, late.boxesMeet]).toEqual([false, false]);
  expect(crossing.label.alpha).toBeGreaterThan(0);
  expect(crossing.obscured, 'C12: New ink covered by later nontransparent Lance art').toEqual([]);
});

it('fades the offer without a second Lance under reduced motion', async () => {
  const { rest, shots } = await ride(true);
  expect(shots[4].art.map(i => i.rect)).toEqual([rest.art[0].rect]);
  expect(shots[4].art[0].alpha).toBeLessThan(rest.art[0].alpha);
  expect(shots[12]).toEqual({ art: [], labels: [] });
  expect(shots.every(s => s.art.length <= 1)).toBe(true);
});
