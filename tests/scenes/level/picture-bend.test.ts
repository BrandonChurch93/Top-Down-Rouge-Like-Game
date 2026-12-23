// Like cut-foot.test.ts: exercise the actual pooled Pixi display list, not a renderer.
import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import type { Container, Sprite } from 'pixi.js';
import type { WorldPainter } from '../../../src/contracts/world';
import { ANY, register, unregister } from '../../../src/world/index';
import { addHazard } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { blankItem } from '../../../src/scenes/level/kinds';
import { blankGive } from '../../../src/scenes/level/give-way';
import { boxOf, drawnTopOver, laidBoxOf, lowUnder, paintedBoxOf, topOver, turnedBoxOf } from '../../../src/scenes/level/measure';
import { layItem } from '../../../src/scenes/level/table';
import type { PictureSink } from '../../../src/scenes/level/table';
import { aspectOf, windowPx } from './run';

const TEST_MS = 60_000;
const FRAME = 'test/seated';
let pixi: typeof import('pixi.js');
let view: typeof import('../../../src/scenes/level/view');
beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  pixi = await import('pixi.js');
  pixi.DOMAdapter.set({ ...pixi.DOMAdapter.get(), createCanvas: () => ({ getContext: () => null }) as never });
  view = await import('../../../src/scenes/level/view');
}, TEST_MS);
afterEach(() => {
  unregister('rider', ANY, ANY);
  view.setFrameSource(null);
});

type Bend = { dx: number; dy: number; from: number; to: number };
type Base = [string, number, number, number, number, number, number, number, number, number, boolean];

// Dimensions are fixture numbers. Original 100 by 120, anchor (30,80), trimmed down to
// columns [10,90], rows [15,105]. Each pixel is 1/20 L. Both hinges cross the visible trim.
function bed(sx: number, sy: number, angle: number, bend: Bend, dim = false) {
  const source = new pixi.TextureSource({ width: 256, height: 256 });
  const texture = new pixi.Texture({ source, frame: new pixi.Rectangle(40, 50, 80, 90),
    orig: new pixi.Rectangle(0, 0, 100, 120), trim: new pixi.Rectangle(10, 15, 80, 90) });
  view.setFrameSource(name => name === FRAME ? texture : null);
  const state = demoScene(aspectOf('wide')).state;
  state.enemies = [];
  state.hazards = [];
  if (dim) addHazard(state, {
    ownerId: -1, owner: 'enemies', attack: 'test mark', class: 'Hit', phase: 'live',
    shape: { kind: 'circle', x: 0, y: 0, r: 1 }, liveAt: state.clock.tick, endAt: state.clock.tick + 2,
    once: false, raw: 1, own: {},
  });
  const scene = new view.LevelView();
  const px = windowPx('wide');
  scene.resize(px.width, px.height);
  scene.tick(state, []);
  type Mode = 'whole' | 'mask' | 'part' | 'cut' | 'plain' | 'middle';
  let mode: Mode = 'whole';
  const base: Base = [FRAME, 1, -2, sx, sy, angle, 0xaabbcc, 0.7, 0.3, 2 / 3, false];
  const paint: WorldPainter = (item, given) => {
    if (item.form !== '') return;
    const s = given as PictureSink;
    const borrowed = { ...bend };
    if (mode === 'mask') s.shapeOf!(...base, borrowed);
    else if (mode === 'part') s.part!(...base, 0.5, -5, 1.5, -1, 1 / 4, borrowed);
    else if (mode === 'middle') s.part!(...base, 0.5, -3.5, 1.5, -2.5, 0, borrowed);
    else s.picture(...base, mode === 'cut' ? 1 / 4 : undefined, mode === 'plain' ? undefined : borrowed);
    // A deferred replay must hold values, not the painter's own reusable argument.
    borrowed.dx = 123;
    borrowed.dy = 456;
  };
  register('rider', ANY, ANY, dim ? Object.assign(paint, { dimInMark: true as const }) : paint);
  const draw = (which: Mode) => {
    mode = which;
    scene.draw(state, 0.5);
    const world = scene.root.children[0] as Container;
    return (world.children as Container[]).filter((p): p is Sprite => p.visible && p instanceof pixi.Sprite && p.texture.source === source);
  };
  // Check actual transformed corners, including both copies of every shared edge. The
  // expected displacement uses the original source row, independent of strip geometry.
  const check = (sprites: Sprite[], rows: number[], columns: number[], flat: boolean) => {
    expect(sprites).toHaveLength(rows.length - 1);
    const box = scene.riderBox()!;
    const xs: number[] = [], ys: number[] = [];
    for (const [i, p] of sprites.entries()) {
      const f = p.texture.frame;
      expect([f.x - 30, f.x - 30 + f.width]).toEqual(columns);
      expect(f.y - 35).toBeCloseTo(rows[i], 9);
      expect(f.y - 35 + f.height).toBeCloseTo(rows[i + 1], 9);
      expect((p as Sprite & { flat: boolean }).flat).toBe(flat);
      p.updateLocalTransform();
      for (const u of columns) for (const row of [rows[i], rows[i + 1]]) {
        const a = (u - 30) * sx / 100, v = (row - 80) * sy / 120;
        const t = Math.min(1, Math.max(0, (v - bend.from) / (bend.to - bend.from)));
        const point = p.localTransform.apply({ x: u - columns[0] - p.anchor.x * f.width, y: row - rows[i] - p.anchor.y * f.height });
        xs.push(point.x); ys.push(point.y);
        expect(point.x).toBeCloseTo(1 + a * Math.cos(angle) - v * Math.sin(angle) + t * bend.dx, 9);
        expect(point.y).toBeCloseTo(-2 + a * Math.sin(angle) + v * Math.cos(angle) + t * bend.dy, 9);
      }
    }
    expect(box.x0).toBeCloseTo(Math.min(...xs), 9);
    expect(box.y0).toBeCloseTo(Math.min(...ys), 9);
    expect(box.x1).toBeCloseTo(Math.max(...xs), 9);
    expect(box.y1).toBeCloseTo(Math.max(...ys), 9);
  };
  return { draw, check, texture, scene };
}

for (const side of [-1, 1]) {
  it('keeps the foot still and displaces the helm in world axes at facing ' + side, () => {
    const { draw, check, texture } = bed(5 * side, 6, side * 0.23, { dx: 0.35, dy: -0.27, from: 0, to: -2 });
    const sprites = draw('whole');
    check(sprites, [15, 40, 80, 105], [10, 90], false);
    const pool = sprites.map(s => s.texture);
    const mask = draw('mask');
    check(mask, [15, 40, 80, 105], [10, 90], true);
    mask.forEach((p, i) => expect(p.texture).toBe(pool[i]));
    check(draw('part'), [20, 40, 80, 90], [20, 40], false);
    check(draw('cut'), [15, 40, 80, 90], [10, 90], false);
    const middle = draw('middle');
    check(middle, [50, 70], [20, 40], false);
    expect(Math.abs(middle[0].skew.x)).toBeGreaterThan(0);
    const plain = draw('plain');
    expect(plain).toHaveLength(1);
    expect(plain[0]).toBe(middle[0]);
    expect(plain[0].texture).toBe(texture);
    expect([plain[0].skew.x, plain[0].skew.y]).toEqual([0, 0]);
    expect([plain[0].x, plain[0].y]).toEqual([1, -2]);
  }, TEST_MS);
}

it('keeps downward displacement vertical even on an inverted frame with lean', () => {
  const { draw, check } = bed(5, -6, -0.21, { dx: 0, dy: 0.2, from: 0, to: -1 });
  check(draw('whole'), [15, 80, 100, 105], [10, 90], false);
}, TEST_MS);

it('clips hinges outside the visible source without stretching the remaining range', () => {
  const bend = { dx: 0.17, dy: -0.16, from: 3, to: -4 };
  const { draw, check, texture } = bed(-5, 6, 0.12, bend);
  check(draw('whole'), [15, 105], [10, 90], false);
  bend.from = 0;
  check(draw('mask'), [15, 80, 105], [10, 90], true);
  bend.to = -0.75;
  check(draw('part'), [20, 65, 80, 90], [20, 40], false);
  bend.dx = bend.dy = 0;
  const plain = draw('whole');
  expect(plain).toHaveLength(1);
  expect(plain[0].texture).toBe(texture);
}, TEST_MS);

it('keeps the original bend for the second dim pass, including a flat shape', () => {
  const { draw, check } = bed(5, 6, 0.2, { dx: -0.4, dy: 0.3, from: 0, to: -2 }, true);
  for (const mode of ['mask', 'whole', 'part'] as const) {
    const sprites = draw(mode);
    expect(sprites).toHaveLength(6);
    expect(sprites[3].alpha).toBeLessThan(sprites[0].alpha);
    for (const at of [0, 3]) check(sprites.slice(at, at + 3), mode === 'part' ? [20, 40, 80, 90] : [15, 40, 80, 105],
      mode === 'part' ? [20, 40] : [10, 90], mode === 'mask');
  }
}, TEST_MS);

it('lights the same three bands, with no second displacement or displaced edges', () => {
  const { draw, check, scene } = bed(-5, 6, -0.2, { dx: 0.2, dy: -0.3, from: 0, to: -2 });
  scene.setLight({
    node: new pixi.Container(), nodeBefore: new pixi.Container(), begin: () => {}, setShown: () => {},
    at: () => 0xeeeeee, more: () => 0x333333,
  });
  for (const mode of ['mask', 'whole', 'part'] as const) {
    const sprites = draw(mode);
    expect(sprites).toHaveLength(6);
    for (const at of [0, 3]) {
      expect(sprites[at].blendMode).toBe(at === 0 ? 'normal' : 'add');
      check(sprites.slice(at, at + 3), mode === 'part' ? [20, 40, 80, 90] : [15, 40, 80, 105],
        mode === 'part' ? [20, 40] : [10, 90], mode === 'mask');
    }
  }
}, TEST_MS);

it('refreshes pooled window labels for the rider tree reader without touching atlas frames', () => {
  const { draw, scene, texture } = bed(5, 6, 0.2, { dx: 0.2, dy: -0.3, from: 0, to: -2 });
  scene.setLight({
    node: new pixi.Container(), nodeBefore: new pixi.Container(), begin: () => {}, setShown: () => {},
    at: () => 0xeeeeee, more: () => 0x333333,
  });
  // Different frames of one sheet. A source change alone cannot tell the windows apart.
  const sibling = (x: number, label?: string) => new pixi.Texture({
    source: texture.source, frame: new pixi.Rectangle(x, 50, 80, 90),
    orig: texture.orig, trim: texture.trim, label,
  });
  const a = sibling(40, 'rider/knight');
  const b = sibling(140, 'rider/edge-knight');
  const shadow = sibling(60, 'test/shadow');
  const unnamed = sibling(70);
  const originals = [a, b, shadow, unnamed];
  const snapshot = () => originals.map(t => [t.label, { ...t.uvs }, t.frame.x, t.frame.y, t.frame.width, t.frame.height]);
  const before = snapshot();
  let current = a;
  view.setFrameSource(name => name === FRAME ? current : null);
  const first = draw('mask');
  expect(first).toHaveLength(6);
  const pool = first.map(p => p.texture);
  const bands = (sprites: Sprite[], flat: boolean) => {
    expect(sprites).toHaveLength(6);
    for (const [i, p] of sprites.entries()) {
      expect(p).toBe(first[i]);
      expect(p.texture).toBe(pool[i]);
      expect(p.texture).not.toBe(current);
      expect(p.texture.label).toBe(current.label);
      expect(p.texture.uvs.x0).toBe(current.uvs.x0);
      expect(p.texture.uvs.x1).toBe(current.uvs.x1);
      expect((p as Sprite & { flat: boolean }).flat).toBe(flat);
      expect(p.blendMode).toBe(i < 3 ? 'normal' : 'add');
    }
  };
  bands(first, true);
  current = b;
  bands(draw('whole'), false);
  current = shadow;
  const plain = draw('plain');
  expect(plain).toHaveLength(2);
  expect(plain[0]).toBe(first[0]);
  for (const p of plain) expect(p.texture).toBe(shadow);
  current = unnamed;
  bands(draw('mask'), true);
  expect(snapshot()).toEqual(before);
}, TEST_MS);

it('hands the bend through fading, ash, pale, box thinning and a yielding solid', () => {
  const bend = { dx: 0.2, dy: -0.1, from: 0, to: -1 };
  const base: Base = [FRAME, 0, 0, 2, 2, 0, 0xffffff, 1, 0.5, 0.5, false];
  const item = blankItem();
  item.kind = 'rider';
  register('rider', ANY, ANY, (_, s) => {
    s.picture(...base, 0.25, bend);
    s.shapeOf?.(...base, bend);
  });
  const heard: unknown[] = [];
  const sink: PictureSink = {
    add: () => {},
    picture: (...args) => heard.push(args[12]),
    shapeOf: (...args) => heard.push(args[11]),
    part: (...args) => heard.push(args[16]),
  };
  item.thins = 0.2;
  item.ash = 0.3;
  item.pale = 0.4;
  expect(layItem(item, sink)).toBe(true);
  expect(heard.length).toBeGreaterThan(2);
  expect(heard.every(b => b === bend)).toBe(true);
  heard.length = 0;
  item.thinIn = [-0.5, -0.5, 0.5, 0.5];
  expect(layItem(item, sink)).toBe(true);
  expect(heard.length).toBeGreaterThan(5);
  expect(heard.every(b => b === bend)).toBe(true);
  heard.length = 0;
  item.thinIn = undefined;
  item.gives = { ...blankGive(1), n: 1, r: 1, line: [0], under: [0.5] };
  expect(layItem(item, sink)).toBe(true);
  expect(heard.length).toBeGreaterThan(1);
  expect(heard.every(b => b === bend)).toBe(true);
}, TEST_MS);

it('measures the seat and helm and encloses the bend in standing clearance', () => {
  const paint: WorldPainter = (_, s) => s.picture(FRAME, 0, 0, -2, 4, 0, 0xffffff, 1, 0.25, 0.75, false, 0,
    { dx: -0.5, dy: -0.25, from: 0, to: -2 });
  const item = blankItem();
  item.kind = 'rider';
  register('rider', ANY, ANY, paint);
  const expected = { x0: -2, y0: -3.25, x1: 0.5, y1: 1 };
  expect(topOver(paint, item)).toBe(3.25);
  expect(lowUnder(paint, item)).toBe(1);
  expect(drawnTopOver(paint, item, 0, 0)).toBe(3.25);
  expect(boxOf(paint, item)).toEqual(expected);
  expect(laidBoxOf(item, 0, null, { x0: 0, x1: 0, y0: 0, y1: 0 })).toEqual(expected);
  expect(paintedBoxOf(paint, item, 0, { x0: 0, x1: 0, y0: 0, y1: 0 })).toEqual(expected);
  expect(turnedBoxOf(paint, item)).toMatchObject(expected);
}, TEST_MS);
