// NO WAIT AT A RIDE'S FIRST MARK (row O2716; the lead's sc174 of Dec 10, 2026, 9:50 AM MT: floor reader 10
// MEASURED that the first cone a ride draws makes one picture of 255 to 426 ms on the software card).
//
// MEASURED by the scene's builder on the built page of 9d46a69b, the software card, the wide window, the stored
// ride la1-1-all-seed-0: the picture of step 5770 (the ride's first mark that is washed and dims) stood 559.9 ms
// among neighbours of 330 to 390; with one picture of step 5775 drawn on the same page before the ride was
// loaded anew it stood 376.6 ms, and the cap's texture was made anew in it all the same. So the wait is the
// card's first drawing by the stencil's states (dim.ts, wash.ts), into the cap's texture (ground-cap.ts), by the
// blend that adds: the same kind of wait as R134's (no-wait.test.ts), and cured the same way: drawn once
// before the ride's first step, where it lays nothing.
//
// What is asked here, of the scene's tree alone (no card stands in a test): in the pictures before a ride's
// first step a box of the scene's own stands that lays nothing (every part of it clear of the canvas, at whole
// strength; the cap's picture alone on the canvas, of an empty texture) and holds, in the order a picture holds
// them: every turn of the dim, a run laid twice with a part that adds, the wash's gate to its cap and shut
// again, and the same turns in a layer of ground looks drawn into a cap's texture. From the first step on
// nothing of it is drawn. No number of the game is typed here.

import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { Container } from 'pixi.js';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { DIM_MODES, DIM_TURN } from '../../../src/scenes/level/dim';
import { CAP_SHOWN, CAP_TURN } from '../../../src/scenes/level/ground-step';
import { WASH_TURN } from '../../../src/scenes/level/wash';
import { aspectOf, windowPx } from './run';

type ViewModule = typeof import('../../../src/scenes/level/view');
let viewModule: ViewModule;

beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  viewModule = await import('../../../src/scenes/level/view');
});

/** The label of the warm box, read as it comes: a view that names none reads as none. */
const warmLabel = (): string | undefined => (viewModule as { WARM_STENCIL?: string }).WARM_STENCIL;

/** The nodes of a tree that are drawn, in the order drawn: a box that is not shown hides all it holds. */
function drawn(box: Container, into: Container[] = []): Container[] {
  if (!box.visible) return into;
  into.push(box);
  for (const child of box.children as Container[]) drawn(child, into);
  return into;
}

const WINDOW = 'wide';

function fresh(): { scene: InstanceType<ViewModule['LevelView']>; dev: ReturnType<typeof demoScene>; px: { width: number; height: number } } {
  const dev = demoScene(aspectOf(WINDOW));
  const px = windowPx(WINDOW);
  const scene = new viewModule.LevelView();
  scene.resize(px.width, px.height);
  scene.reset();
  scene.draw(dev.state, 0);
  return { scene, dev, px };
}

/** The warm box of a scene where it is drawn. */
const warmOf = (scene: { root: Container }): Container | undefined =>
  (scene.root.children as Container[]).find((c) => warmLabel() !== undefined && c.label === warmLabel() && c.visible);

describe('the stencil\'s states, the cap\'s texture and the blend that adds are drawn before a ride\'s first step', () => {
  it('names the warm box, and it is drawn in the pictures before the first step: whole, each part clear of the canvas, the cap\'s picture alone on it', () => {
    expect(warmLabel(), 'view.ts names the box').toBeTypeOf('string');
    const { scene, px } = fresh();
    const box = warmOf(scene);
    expect(box, 'the box is drawn before the first step').toBeDefined();
    // The engine draws no turn in a box of strength none (Container, isRenderable): the box is whole.
    expect(box!.alpha).toBeGreaterThan(0);
    /** The parts that lay a colour: no turn, no box. */
    const parts = (of: Container): Container[] => (of.children as Container[]).filter((c) => c.visible && c.children.length === 0 && !c.label.startsWith(DIM_TURN) && c.label !== WASH_TURN && c.label !== CAP_TURN);
    const ground = (box!.children as Container[]).find((c) => c.visible && c.label === viewModule.GROUND_LAYER);
    expect(ground, 'a layer of ground looks').toBeDefined();
    const own = parts(box!).filter((c) => c.label !== CAP_SHOWN);
    expect(own.length).toBeGreaterThan(0);
    expect(parts(ground!).length).toBeGreaterThan(0);
    // On no pixel of the canvas: wholly before its first corner.
    for (const part of [...own, ...parts(ground!)]) {
      const b = part.getBounds();
      expect(b.maxX < 0 && b.maxY < 0, `a part at ${b.minX}, ${b.minY} to ${b.maxX}, ${b.maxY}`).toBe(true);
    }
    // The cap's picture: on the canvas (a cap's texture stands only there, ground-cap.ts, aim).
    const shown = (box!.children as Container[]).find((c) => c.visible && c.label === CAP_SHOWN);
    expect(shown, 'the picture of the cap').toBeDefined();
    const b = shown!.getBounds();
    expect(b.width > 0 && b.height > 0 && b.minX >= 0 && b.minY >= 0 && b.maxX <= px.width && b.maxY <= px.height, `the cap's picture at ${b.minX}, ${b.minY} to ${b.maxX}, ${b.maxY}`).toBe(true);
    scene.destroy();
  });

  it('holds every turn of the dim, a run laid twice with a part that adds, and the wash\'s gate to its cap and shut again', () => {
    const { scene } = fresh();
    const box = warmOf(scene);
    expect(box, 'the box is drawn before the first step').toBeDefined();
    const own = (box!.children as Container[]).filter((c) => c.visible);
    const labels = own.map((c) => c.label);
    // Every turn of the dim, in the order of a picture.
    const turns = labels.filter((l) => l.startsWith(DIM_TURN));
    expect(turns).toEqual(DIM_MODES.map((mode) => `${DIM_TURN} ${mode}`));
    // The run between `out` and `in` is laid again between `in` and `off`, and holds a part that adds and one that does not.
    const at = (mode: string): number => labels.indexOf(`${DIM_TURN} ${mode}`);
    const first = own.slice(at('out') + 1, at('in'));
    const second = own.slice(at('in') + 1, at('off'));
    const blends = (run: Container[]): string[] => run.map((c) => String((c as Container & { blendMode: string }).blendMode));
    expect(first.length).toBeGreaterThan(0);
    expect(blends(second)).toEqual(blends(first));
    expect(blends(first)).toContain('add');
    expect(blends(first).some((word) => word !== 'add')).toBe(true);
    // The bit is written under a part: between `write` and `written`.
    expect(at('written') - at('write')).toBeGreaterThan(1);
    // The wash's gate: turned for the first mark, for the next, shut for a part that is none, and at the tail.
    const gates = labels.filter((l) => l === WASH_TURN).length;
    expect(gates).toBeGreaterThan(3);
    scene.destroy();
  });

  it('holds the same turns in a layer of ground looks that is drawn into a cap\'s own texture and shown by its picture', () => {
    const { scene } = fresh();
    const box = warmOf(scene);
    expect(box, 'the box is drawn before the first step').toBeDefined();
    const own = (box!.children as Container[]).filter((c) => c.visible);
    const labels = own.map((c) => c.label);
    const ground = own.find((c) => c.label === viewModule.GROUND_LAYER);
    expect(ground, 'a layer of ground looks').toBeDefined();
    // The cap: its two turns about the layer, its picture after them.
    const g = own.indexOf(ground!);
    expect(labels[g - 1]).toBe(CAP_TURN);
    expect(labels[g + 1]).toBe(CAP_TURN);
    expect(labels[g + 2]).toBe(CAP_SHOWN);
    const inside = (ground!.children as Container[]).filter((c) => c.visible).map((c) => c.label);
    expect(inside.filter((l) => l.startsWith(DIM_TURN))).toEqual(DIM_MODES.map((mode) => `${DIM_TURN} ${mode}`));
    expect(inside.length).toBeGreaterThan(DIM_MODES.length);
    scene.destroy();
  });

  it('draws nothing of it from the first step on, and draws it again after a reset', () => {
    const { scene, dev } = fresh();
    expect(warmOf(scene), 'the box is drawn before the first step').toBeDefined();
    const before = drawn(scene.root).length;
    scene.tick(dev.state, dev.events);
    scene.draw(dev.state, 0);
    expect(warmOf(scene)).toBeUndefined();
    // RED CONTROL: the count is no empty one.
    expect(before).toBeGreaterThan(0);
    scene.draw(dev.state, 1);
    expect(warmOf(scene)).toBeUndefined();
    scene.reset();
    scene.draw(dev.state, 0);
    expect(warmOf(scene), 'the box is drawn again after a reset').toBeDefined();
    scene.destroy();
  });
});
