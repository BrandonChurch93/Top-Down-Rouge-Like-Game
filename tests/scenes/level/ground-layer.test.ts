// The ground looks as one layer at the plan's most opacity of a ground effect (kit/REQUESTS.md R70;
// game-plan/BALANCE-weapons.md l.1211, `weapon_ground_alpha_max`): the view's own bookkeeping, with no
// canvas. Every part of a weapon's shape that lies on the ground is a child of one layer of the picture's
// box; the layer is shown through one filter at the most; inside it a part is laid at its own strength over
// the most. So what is drawn over the ground on any place is the most times what the parts cover there
// together, which is never over the most, and one part alone is as strong as it asked.
// What the pixels look like is seen on a built page (work/reports/scene_builder.md).
// No number of the game is typed: the most is read from the data, every length is the knight's radius.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { Container } from 'pixi.js';
import { settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, ticksOf } from '../../../src/sim/contract/index';
import type { AnyShape, State, WeaponShape } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { GROUND_SHAPE_LOOKS, groundAlphaMax, groundShownAt, isGroundShape, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { rowOf } from '../../../src/scenes/level/table';
import { WASH_TURN } from '../../../src/scenes/level/wash';
import { PHASE_1_WINDOWS, asAsked, aspectOf, capShownOf, copy, groundPhase, ofTheCap, recorder, windowPx } from './run';
import type { Part } from './run';

type ViewModule = typeof import('../../../src/scenes/level/view');
type Pixi = typeof import('pixi.js');
let viewModule: ViewModule;
let pixi: Pixi;

beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  pixi = await import('pixi.js');
  // The filter's program asks the page for a canvas to learn the card's float precision; here there is no
  // page, and a canvas with no context is the answer the engine takes for 'not known'.
  pixi.DOMAdapter.set({ ...pixi.DOMAdapter.get(), createCanvas: () => ({ getContext: () => null }) as never });
  viewModule = await import('../../../src/scenes/level/view');
});

const MOST = settingNumber('weapon_ground_alpha_max');
const R = riderRadius();
/** The slack of a product of floats, no number of the game. */
const SLACK = 1e-12;

function laid(state: State, id: number, weapon: string, shape: AnyShape): WeaponShape {
  const tick = state.clock.tick;
  const sh: WeaponShape = { id, slot: 0, weapon, form: 'base', from: tick, until: tick + ticksOf(settingNumber('arrival_grace_s')), phase: groundPhase(weapon), shape };
  state.shapes.push(sh);
  return sh;
}

/** The demo scene with the given shapes of the knight's weapons and no other. */
function bed(shapes: (state: State, x: number, y: number) => void) {
  const name = PHASE_1_WINDOWS[0];
  // Not about the view: the bed is laid at the window itself, by name.
  const dev = demoScene(aspectOf(name), undefined, ZOOM_NONE);
  dev.state.shapes = [];
  shapes(dev.state, dev.state.rider.pos.x, dev.state.rider.pos.y);
  const size = windowPx(name);
  const scene = new viewModule.LevelView();
  scene.resize(size.width, size.height);
  scene.tick(dev.state, dev.events);
  return { dev, scene };
}

/** Three ground looks that lie over each other at the knight, and one shape that is no ground look. */
function crowded(state: State, x: number, y: number): void {
  const [first, second] = GROUND_SHAPE_LOOKS;
  laid(state, 1, first!, { kind: 'capsule', x0: x - R, y0: y, x1: x + R, y1: y, r: R });
  laid(state, 2, second!, { kind: 'circle', x, y, r: R * 2 });
  laid(state, 3, first!, { kind: 'capsule', x0: x, y0: y - R, x1: x, y1: y + R, r: R });
  laid(state, 4, state.meta.start.loadout.starter, { kind: 'circle', x, y, r: R });
}

const isGroundItem = (it: DrawItem): boolean => it.kind === 'shape' && isGroundShape(it.look);

/** What the table lays for a state: the parts of the things before the ground looks, of the ground looks, and of the things after. */
function expected(state: State, events: Parameters<SceneModel['tick']>[1], alpha: number): { before: Part[]; ground: Part[]; after: Part[] } {
  const model = new SceneModel();
  model.tick(state, events);
  const out = { before: [] as Part[], ground: [] as Part[], after: [] as Part[] };
  let seen = false;
  for (const item of copy(model.list(state, alpha))) {
    const rec = recorder();
    rowOf(item.kind).parts(item, rec.sink);
    const parts = rec.parts.filter((p) => p.sx !== 0 && p.sy !== 0 && p.alpha > 0);
    if (isGroundItem(item)) { seen = true; out.ground.push(...parts); }
    else (seen ? out.after : out.before).push(...parts);
  }
  return out;
}

const boxOf = (scene: { root: Container }): Container => scene.root.children[0] as Container;
const layersOf = (scene: { root: Container }): Container[] => (boxOf(scene).children as Container[]).filter((c) => c.label === viewModule.GROUND_LAYER);
// As asked: in a picture that holds a mark the dim lays a stand-in of a ground look a second time (row O2162; run.ts, asAsked).
const shown = (box: Container): Container[] => asAsked(box.children as Container[]).filter((c) => c.visible && c.label !== WASH_TURN && c.label !== viewModule.GROUND_LAYER && !ofTheCap(c));
/** What lies over the ground where every one of the parts lies, each laid over the one before: 1 less what all of them let through. */
const together = (alphas: number[]): number => 1 - alphas.reduce((through, a) => through * (1 - a), 1);

describe('the ground looks as one layer at the most opacity of a ground effect (R70)', () => {
  it('reads the most from the data: a share above 0 and 1 at most', () => {
    expect(groundAlphaMax()).toBe(MOST);
    expect(MOST).toBeGreaterThan(0);
    expect(MOST).toBeLessThanOrEqual(1);
  });

  it('lays every part of a ground look in one layer, shown through one filter at the most, each part at its strength over the most', () => {
    const { dev, scene } = bed(crowded);
    // Twice: the second picture finds the layer of the first in its place.
    for (let round = 0; round < 2; round++) {
      scene.draw(dev.state, 0);
      const want = expected(dev.state, dev.events, 0);
      // The state holds ground looks and things before and after them, or nothing is proved.
      expect(want.ground.length).toBeGreaterThan(2);
      expect(want.before.length).toBeGreaterThan(0);
      expect(want.after.length).toBeGreaterThan(0);
      const layers = layersOf(scene);
      expect(layers.length).toBe(1);
      const layer = layers[0]!;
      expect(layer.visible).toBe(true);
      // Shown once at the most: no filter of the engine on the layer; it is drawn into the scene's one
      // texture and that is shown by the cap's one picture right after it (ground-cap.ts; ground-texture.test.ts).
      expect((layer.filters as unknown as unknown[] | null) ?? []).toEqual([]);
      const cap = capShownOf(boxOf(scene), layer);
      expect(cap).toBeInstanceOf(pixi.Sprite);
      expect(cap.visible).toBe(true);
      expect(cap.alpha).toBe(groundShownAt());
      expect(layer.alpha).toBe(1);
      // The layer holds the ground looks' parts and no other, in the table's order, where the table lays them.
      const got = shown(layer);
      expect(got.length).toBe(want.ground.length);
      got.forEach((g, i) => {
        const p = want.ground[i]!;
        expect(g.position.x).toBe(p.x);
        expect(g.position.y).toBe(p.y);
        expect(g.alpha).toBeCloseTo(Math.min(1, p.alpha / MOST), 12);
        // One part alone is drawn as strong as it asked.
        expect(g.alpha * MOST).toBeCloseTo(Math.min(MOST, p.alpha), 12);
      });
      // The picture's own layer holds everything else, and the layer stands between what the list laid
      // before the ground looks and what it laid after.
      const box = boxOf(scene);
      const own = shown(box);
      expect(own.length).toBe(want.before.length + want.after.length);
      const at = box.getChildIndex(layer);
      const under = (box.children as Container[]).slice(0, at).filter((c) => c.visible && c.label !== WASH_TURN && !ofTheCap(c));
      expect(under.length).toBe(want.before.length);
      // Never over the most, where all of them lie over each other.
      const drawn = MOST * together(got.map((g) => g.alpha));
      expect(drawn).toBeLessThanOrEqual(MOST + SLACK);
      // RED CONTROL: the same parts laid one over the other with no layer, as main lays them, pass the most.
      expect(together(want.ground.map((p) => p.alpha))).toBeGreaterThan(MOST);
      // And the test's judge bites: laid in the layer at their asked strength, not over the most, they
      // would be drawn fainter than one of them alone asked.
      const alone = want.ground[0]!.alpha;
      expect(MOST * alone).toBeLessThan(alone - SLACK);
    }
    // The counts of the dev page hold the layer's parts with the picture's own, and what the dim lays in the
    // layer about its bit: its turns, the marks for the bit, the stand-ins' second laying (row O2162); and
    // what it lays so in the picture's own layer, for the lines of the weapons' stand-ins (the clause widened).
    const want = expected(dev.state, dev.events, 0);
    const layer = layersOf(scene)[0]!;
    const all = (box: Container): number => (box.children as Container[]).filter((c) => c.visible && c.label !== WASH_TURN && c.label !== viewModule.GROUND_LAYER && !ofTheCap(c)).length;
    const inLayer = all(layer) - shown(layer).length;
    expect(inLayer).toBeGreaterThan(want.ground.length);
    const inOwn = all(boxOf(scene)) - shown(boxOf(scene)).length;
    expect(inOwn).toBeGreaterThan(0);
    const dims = inLayer + inOwn;
    expect(scene.counts().parts).toBe(want.before.length + want.ground.length + want.after.length + dims);
    scene.destroy();
  });

  it('keeps the layer in the list\'s place when the things before it grow fewer or more, and hides it in a picture with no ground look', () => {
    const { dev, scene } = bed(crowded);
    scene.draw(dev.state, 0);
    const layer = layersOf(scene)[0]!;
    const check = (state: State): void => {
      scene.draw(state, 0);
      const want = expected(state, dev.events, 0);
      const box = boxOf(scene);
      expect(layersOf(scene)).toEqual([layer]);
      expect(layer.visible).toBe(want.ground.length > 0);
      expect(shown(layer).length).toBe(want.ground.length);
      expect(shown(box).length).toBe(want.before.length + want.after.length);
      if (want.ground.length === 0) return;
      const under = (box.children as Container[]).slice(0, box.getChildIndex(layer)).filter((c) => c.visible && c.label !== WASH_TURN && !ofTheCap(c));
      expect(under.length).toBe(want.before.length);
    };
    // Fewer things before the ground looks: no hazard, so no mark.
    const bare: State = { ...dev.state, hazards: [] };
    expect(expected(bare, dev.events, 0).before.length).toBeLessThan(expected(dev.state, dev.events, 0).before.length);
    check(bare);
    check(dev.state);
    // No ground look: the layer is hidden, and it holds nothing shown.
    const none: State = { ...dev.state, shapes: dev.state.shapes.filter((s) => !isGroundShape(s.weapon)) };
    expect(none.shapes.length).toBeGreaterThan(0);
    check(none);
    expect(layer.visible).toBe(false);
    check(dev.state);
    scene.reset();
    expect(layer.visible).toBe(false);
    expect(shown(layer).length).toBe(0);
    scene.destroy();
  });

  it('makes no layer for a picture that never held a ground look', () => {
    const { dev, scene } = bed((state, x, y) => { laid(state, 1, state.meta.start.loadout.starter, { kind: 'circle', x, y, r: R }); });
    scene.draw(dev.state, 0);
    expect(layersOf(scene)).toEqual([]);
    scene.destroy();
  });

  it('draws one ground look alone as strong as it asked', () => {
    for (const look of GROUND_SHAPE_LOOKS) {
      const { dev, scene } = bed((state, x, y) => { laid(state, 1, look, { kind: 'circle', x, y, r: R }); });
      scene.draw(dev.state, 0);
      const want = expected(dev.state, dev.events, 0).ground;
      expect(want.length).toBe(1);
      const got = shown(layersOf(scene)[0]!);
      expect(got.length).toBe(1);
      expect(want[0]!.alpha).toBeLessThanOrEqual(MOST);
      expect(got[0]!.alpha * MOST).toBeCloseTo(want[0]!.alpha, 12);
      scene.destroy();
    }
  });
});
