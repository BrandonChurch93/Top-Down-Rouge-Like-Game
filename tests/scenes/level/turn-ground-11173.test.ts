// The ordinary view tests don't exercise the second, frozen coordinate system of LR515(h).
import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import type { Container, Sprite, Texture } from 'pixi.js';
import type { LevelScene } from '../../../src/contracts/level-scene';
import { settingNumber } from '../../../src/data/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { LORD_ROLE } from '../../../src/scenes/level/kinds';
import { FIRST_LAND, LAND_FLOORS } from '../../../src/scenes/level/lands';
import { registerFloors, unregisterFloors } from '../../../src/world/floors/index';

type Rect = { x: number; y: number; width: number; height: number };
type Scene = LevelScene & { turnGround?(width: number, height: number, held: Rect): { root: Container; drop(): void } | null };
let pixi: typeof import('pixi.js');
let view: typeof import('../../../src/scenes/level/view');
let create: () => Scene;
beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  pixi = await import('pixi.js');
  view = await import('../../../src/scenes/level/view');
  create = (await import('../../../src/scenes/level/index')).createLevelScene;
});
afterEach(() => {
  unregisterFloors();
  view.setFrameSource(null);
});

function leaves(node: Container): Container[] {
  return node.children.length ? node.children.flatMap(leaves) : [node];
}
function lease(scene: Scene, w: number, h: number, held: Rect) {
  const result = scene.turnGround?.(w, h, held);
  if (!result) throw new Error('no frozen ground from the submitted level');
  expect(result.root.eventMode).toBe('none');
  expect(result.root.interactiveChildren).toBe(false);
  return result;
}
const at = (sprite: Sprite, x: number, y: number) => sprite.toGlobal({ x, y });

it.each(['bridge', 'ring'])('continues only the bound base through a shaken %s, both fits and a second inset', (place) => {
  const [w, h] = place === 'bridge' ? [1024, 768] : [768, 1024];
  const scene = create();
  const { state } = demoScene(w / h);
  if (place === 'bridge') {
    const r = settingNumber('bridge_width_L') / 2;
    state.field.bounds = { x0: null, x1: null, y0: -r, y1: r };
  } else {
    state.boss!.role = LORD_ROLE;
    state.boss!.ring!.x += 3;
  }
  const base = new pixi.Texture({ source: pixi.Texture.WHITE.source });
  const frame = (name: string): Texture => name === 'floor-la1/base' ? base : pixi.Texture.WHITE;
  registerFloors();
  view.setFrameSource(frame);
  scene.resize(w, h, 2);
  scene.tick(state, []);
  state.clock.tick++;
  scene.tick(state, [{ type: 'riderHit', tick: state.clock.tick, class: 'Heavy', raw: 1, taken: 1, attack: 'hit', from: -1 }]);
  scene.draw(state, 1);
  const world = scene.root.children[0]!;
  expect(world.rotation).not.toBe(0);
  const tile = world.children.find((c): c is Sprite => c instanceof pixi.Sprite && c.visible && c.texture === base)!;
  const origin = at(tile, 0, 0);
  const original = world.children.slice();
  unregisterFloors();
  view.setFrameSource(() => { throw new Error('turn requested a frame'); });
  scene.resize(h, w, 1);
  for (const inset of [0, 19, 0]) {
    const scale = (768 - inset * 2) / 1024;
    const held = { x: (h - scale * w) / 2 + inset / 2, y: (w - scale * h) / 2, width: w * scale, height: h * scale };
    const turn = lease(scene, h, w, held);
    const nodes = leaves(turn.root);
    const tiles = nodes.filter((n): n is Sprite => n instanceof pixi.Sprite);
    expect(tiles.length).toBeGreaterThan(1);
    expect(nodes.filter(n => !(n instanceof pixi.Sprite))).toHaveLength(1);
    for (const n of tiles) {
      expect(n.texture).toBe(base);
      expect(n.alpha).toBe(1);
      const p = at(n, 0, 0);
      const local = tile.toLocal({ x: (p.x - held.x) / scale, y: (p.y - held.y) / scale });
      for (const i of [local.x / base.width, local.y / base.height]) expect(i).toBeCloseTo(Math.round(i), 5);
      const q = at(n, base.width, 0);
      const end = at(tile, base.width, 0);
      expect(q.x - p.x).toBeCloseTo((end.x - origin.x) * scale);
      expect(q.y - p.y).toBeCloseTo((end.y - origin.y) * scale);
    }
    for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) {
      expect(tiles.some(n => n.containsPoint(n.toLocal({ x: h * i / 8, y: w * j / 8 })))).toBe(true);
    }
    const parent = new pixi.Container();
    parent.addChild(turn.root);
    turn.drop();
    turn.drop();
    expect(parent.children).toHaveLength(0);
    expect(nodes.every(n => n.destroyed)).toBe(true);
    expect(base.destroyed || base.source.destroyed).toBe(false);
    expect(world.children).toEqual(original);
    expect(at(tile, 0, 0)).toEqual(origin);
    parent.destroy();
  }
  scene.destroy();
  base.destroy();
});

it('uses each actual stand-in floor, and never borrows a previous scene or a missing painted base', () => {
  const scene = create();
  const held = { x: 7, y: 100, width: 400, height: 300 };
  expect(scene.turnGround?.(420, 640, held)).toBeNull();
  scene.resize(800, 600);
  for (const land of [FIRST_LAND, ...LAND_FLOORS.map(f => f.land)]) {
    const { state } = demoScene(4 / 3);
    const start = state.meta.start;
    start.level = start.level.replace(FIRST_LAND, land) as typeof start.level;
    scene.tick(state, []);
    scene.draw(state, 1);
    const floor = scene.root.children[0]!.children.find(n => n.visible && n instanceof pixi.Graphics)!;
    const turn = lease(scene, 420, 640, held);
    const parts = leaves(turn.root);
    expect(parts.length).toBeGreaterThan(1);
    expect(parts.every(n => n instanceof pixi.Graphics)).toBe(true);
    const under = parts[0]!;
    expect(under.tint).toBe(floor.tint);
    expect(under.alpha).toBe(1);
    const bounds = under.getBounds();
    expect(bounds.minX).toBeLessThan(0);
    expect(bounds.maxY).toBeGreaterThan(640);
    turn.drop();
    expect(floor.destroyed).toBe(false);
    scene.reset();
    expect(scene.turnGround?.(420, 640, held)).toBeNull();
  }
  registerFloors();
  view.setFrameSource(() => null);
  const { state } = demoScene(4 / 3);
  scene.tick(state, []);
  scene.draw(state, 1);
  expect(scene.turnGround?.(420, 640, held)).toBeNull();
  scene.destroy();
  expect(scene.turnGround?.(420, 640, held)).toBeNull();
});
