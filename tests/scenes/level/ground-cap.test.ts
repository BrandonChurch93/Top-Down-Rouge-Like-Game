// The cap of the ground effects holds for a painter's work as for the stand-in's (the lead's question of
// Dec 3, 2026, 2:48 PM MT, and its order of 2:51 PM MT, "(a) in vitest as you pick, with its red control";
// game-plan/BALANCE-weapons.md l.1211, `weapon_ground_alpha_max`: ground effects "never draw above this
// opacity anywhere"): every ground kind is painted whole into the one layer of the ground looks, shapes,
// pictures and pictures that add light alike, and that layer is laid once at the cap. So stamps of one kind
// and kinds over each other never pass it, and no painter needs to know another.
// The view's own bookkeeping, with no canvas: what the pixels are is measured on the dev page
// (src/scenes/level/dev/ground-cap.mjs; work/reports/scene_builder.md).
// No number of the game is typed: the cap is read from the data; a painter's strengths are the cap's own
// shares and the whole; every length is the knight's radius.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { Container } from 'pixi.js';
import { settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/index';
import type { AnyShape, State, WeaponShape } from '../../../src/sim/contract/index';
import type { WorldPainter } from '../../../src/contracts/world';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { CHANNEL_WHOLE, GROUND_SHAPE_LOOKS, groundAlphaMax, groundShownAt, riderRadius } from '../../../src/scenes/level/kinds';
import { WASH_TURN } from '../../../src/scenes/level/wash';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, capShownOf, groundPhase, ofTheCap, windowPx } from './run';

type ViewModule = typeof import('../../../src/scenes/level/view');
type Pixi = typeof import('pixi.js');
let viewModule: ViewModule;
let pixi: Pixi;

beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  pixi = await import('pixi.js');
  pixi.DOMAdapter.set({ ...pixi.DOMAdapter.get(), createCanvas: () => ({ getContext: () => null }) as never });
  viewModule = await import('../../../src/scenes/level/view');
});

const MOST = settingNumber('weapon_ground_alpha_max');
const R = riderRadius();
const SLACK = 1e-12;
const FRAME = 'test/ground';
/** The strengths a painter of the test asks: under the cap, at the cap, and the whole (over the cap). */
const ASKED = { shape: MOST / 2, paint: MOST, light: 1 };
/** One stamp's parts in the order the painter lays them: a shape under the cap, a shape at the whole, a picture at the cap, a picture that adds the whole. */
const STAMP = [ASKED.shape, ASKED.light, ASKED.paint, ASKED.light];

const lines: string[] = [];
afterEach(() => {
  for (const look of lines.splice(0)) unregister('shape', look, ANY);
  viewModule.setFrameSource(null);
  viewModule.setGroundCapped(true);
});

/** A painter of the test for a weapon's shape: two coded shapes, a picture laid over, a picture that adds light (STAMP). */
const painter: WorldPainter = (it, s) => {
  s.add('disc', it.x, it.y, it.size, it.size, 0, 0xffffff, ASKED.shape);
  s.add('disc', it.x, it.y, it.size / 2, it.size / 2, 0, 0xffffff, ASKED.light);
  s.picture(FRAME, it.x, it.y, it.size * 2, it.size * 2, 0, 0xffffff, ASKED.paint);
  s.picture(FRAME, it.x, it.y, it.size * 2, it.size * 2, 0, 0xffffff, ASKED.light, undefined, undefined, true);
};
function paint(look: string): void {
  lines.push(look);
  register('shape', look, ANY, painter);
}

function laid(state: State, id: number, weapon: string, shape: AnyShape): WeaponShape {
  const tick = state.clock.tick;
  const sh: WeaponShape = { id, slot: 0, weapon, form: 'base', from: tick, until: tick + ticksOf(settingNumber('arrival_grace_s')), phase: groundPhase(weapon), shape };
  state.shapes.push(sh);
  return sh;
}

/** The demo scene with these looks' shapes on one place at the knight, each twice (two stamps of one kind), and no other. */
function bed(looks: readonly string[]) {
  const name = PHASE_1_WINDOWS[0];
  const dev = demoScene(aspectOf(name));
  dev.state.shapes = [];
  const { x, y } = dev.state.rider.pos;
  let id = 1;
  for (const look of looks) for (const r of [R, R * 2]) laid(dev.state, id++, look, { kind: 'circle', x, y, r });
  const size = windowPx(name);
  const scene = new viewModule.LevelView();
  viewModule.setFrameSource((frame) => (frame === FRAME ? pixi.Texture.WHITE : null));
  scene.resize(size.width, size.height);
  scene.tick(dev.state, dev.events);
  scene.draw(dev.state, 0);
  return { dev, scene };
}

const boxOf = (scene: { root: Container }): Container => scene.root.children[0] as Container;
const layersOf = (scene: { root: Container }): Container[] => (boxOf(scene).children as Container[]).filter((c) => c.label === viewModule.GROUND_LAYER);
const shown = (box: Container): Container[] => (box.children as Container[]).filter((c) => c.visible && c.label !== WASH_TURN && c.label !== viewModule.GROUND_LAYER && !ofTheCap(c));
const sprites = (nodes: Container[]): InstanceType<Pixi['Sprite']>[] => nodes.filter((c) => c instanceof pixi.Sprite) as InstanceType<Pixi['Sprite']>[];
/** What lies over the ground where every one of the parts lies, each laid over the one before. */
const together = (alphas: number[]): number => 1 - alphas.reduce((through, a) => through * (1 - a), 1);

/**
 * A test that reads the files of the tree: the machine's time for it (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own).
 * No number of the game.
 */
const FILES_TEST_MS = 60_000;

describe('the cap of the ground effects over a painter\'s work: kinds over each other, pictures and added light', () => {
  it('the test\'s painter asks under the cap, at it and over it, and there are two ground kinds at least', () => {
    expect(groundAlphaMax()).toBe(MOST);
    expect(GROUND_SHAPE_LOOKS.length).toBeGreaterThan(1);
    expect(ASKED.shape).toBeLessThan(MOST);
    expect(ASKED.paint).toBe(MOST);
    expect(ASKED.light).toBeGreaterThan(MOST);
  });

  it('lays every shape, picture and added-light picture of every ground kind, two stamps of each on one place, in the one layer shown once at the cap, none of them outside it and none inside over the whole', () => {
    for (const look of GROUND_SHAPE_LOOKS) paint(look);
    const { scene } = bed(GROUND_SHAPE_LOOKS);
    const layers = layersOf(scene);
    expect(layers.length).toBe(1);
    const layer = layers[0]!;
    expect(layer.visible).toBe(true);
    // Once at the cap: the layer is drawn into the scene's one texture and that is shown by one picture
    // right after it (ground-cap.ts), its strength the data's; no filter of the engine stands on the layer.
    expect((layer.filters as unknown as unknown[] | null) ?? []).toEqual([]);
    const cap = capShownOf(boxOf(scene), layer);
    expect(cap).toBeInstanceOf(pixi.Sprite);
    expect(cap.visible).toBe(true);
    // By the letter of the plan (game-plan/BALANCE-weapons.md l.1211, "never draw above this opacity
    // anywhere"; the lead's order of Dec 3, 2026, 4:28 PM MT: "a floor, not a round"): the layer is shown
    // at a whole number of a screen channel's steps, the greatest that is not over the cap, so that no
    // pixel rounds up over it. The next step up would pass the cap.
    const steps = cap.alpha * CHANNEL_WHOLE;
    expect(steps).toBeCloseTo(Math.round(steps), 9);
    expect(Math.round(steps)).toBeLessThanOrEqual(MOST * CHANNEL_WHOLE);
    expect(Math.round(steps) + 1).toBeGreaterThan(MOST * CHANNEL_WHOLE);
    expect(cap.alpha).toBe(groundShownAt());
    expect(cap.alpha).toBeLessThanOrEqual(MOST);
    // RED CONTROL: the cap itself, where it is no whole number of steps, is not such a strength: a screen
    // rounds it, and may round it up.
    if (!Number.isInteger(MOST * CHANNEL_WHOLE)) expect(Math.abs(MOST * CHANNEL_WHOLE - Math.round(MOST * CHANNEL_WHOLE))).toBeGreaterThan(1 / CHANNEL_WHOLE / CHANNEL_WHOLE);
    expect(layer.alpha).toBe(1);
    // Inside: the four parts of each of the two stamps of each kind, in the order laid, each at its asked
    // strength over the cap and none over the whole.
    const got = shown(layer);
    const stamps = GROUND_SHAPE_LOOKS.length * 2;
    expect(got.length).toBe(stamps * STAMP.length);
    const wanted = STAMP.map((a) => Math.min(1, a / MOST));
    got.forEach((g, i) => {
      expect(g.alpha, String(i)).toBeCloseTo(wanted[i % STAMP.length]!, 12);
      expect(g.alpha, String(i)).toBeLessThanOrEqual(1);
      expect(g.alpha, String(i)).toBeGreaterThan(0);
    });
    // The pictures are in the layer, the added light with them, and it adds there.
    const pics = sprites(got);
    expect(pics.length).toBe(stamps * 2);
    expect(pics.map((p) => p.blendMode)).toEqual(pics.map((_, i) => (i % 2 === 1 ? 'add' : 'normal')));
    // Outside the layer no picture of the frame and no part at the knight's place that the painter laid:
    // the picture's own layer holds no Sprite at all in this state (nothing else is painted).
    expect(sprites(shown(boxOf(scene))).length).toBe(0);
    // So what lies over the ground on any place is the cap times what the layer covers there, and a cover
    // is never over the whole.
    expect(MOST * Math.min(1, together(got.map((g) => g.alpha)))).toBeLessThanOrEqual(MOST + SLACK);
    // RED CONTROL: the same parts laid plainly on the ground at their asked strengths, as a view with no
    // layer lays them, pass the cap: one stamp of one kind already does, and all the more two kinds.
    expect(together([ASKED.shape, ASKED.paint])).toBeGreaterThan(MOST);
    expect(together(got.map((_, i) => STAMP[i % STAMP.length]!))).toBeGreaterThan(MOST);
    scene.destroy();
  });

  it('RED CONTROL: with the layer\'s cap switched off (a dev page\'s switch, nothing of the game\'s) the same parts lie plainly at the strengths asked, with no filter, and pass the cap; switched on again the next picture is capped', () => {
    for (const look of GROUND_SHAPE_LOOKS) paint(look);
    viewModule.setGroundCapped(false);
    const { dev, scene } = bed(GROUND_SHAPE_LOOKS);
    const layer = layersOf(scene)[0]!;
    expect((layer.filters as unknown as unknown[] | null) ?? []).toEqual([]);
    const plain = shown(layer);
    expect(plain.map((g) => g.alpha)).toEqual(plain.map((_, i) => STAMP[i % STAMP.length]!));
    expect(Math.max(...plain.map((g) => g.alpha))).toBeGreaterThan(MOST);
    expect(together(plain.map((g) => g.alpha))).toBeGreaterThan(MOST);
    viewModule.setGroundCapped(true);
    scene.draw(dev.state, 0);
    const cap = capShownOf(boxOf(scene), layer);
    expect(cap.visible).toBe(true);
    expect(cap.alpha).toBe(groundShownAt());
    const capped = shown(layer);
    expect(capped.map((g) => g.alpha)).toEqual(capped.map((_, i) => Math.min(1, STAMP[i % STAMP.length]! / MOST)));
    scene.destroy();
  });

  it('RED CONTROL: the same painter on a shape that is no ground look is laid outside the layer at the strengths it asked, the added light whole', () => {
    const { state } = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
    const other = state.meta.start.loadout.starter;
    expect(GROUND_SHAPE_LOOKS).not.toContain(other);
    paint(other);
    const { scene } = bed([other]);
    expect(layersOf(scene)).toEqual([]);
    const pics = sprites(shown(boxOf(scene)));
    expect(pics.length).toBe(4);
    expect(pics.map((p) => p.alpha)).toEqual([ASKED.paint, ASKED.light, ASKED.paint, ASKED.light]);
    expect(Math.max(...pics.map((p) => p.alpha))).toBeGreaterThan(MOST);
    scene.destroy();
  });

  it('a ground kind with a painter and one with none lie in the same layer: the stand-in\'s parts and the painter\'s together', () => {
    const [first, second] = GROUND_SHAPE_LOOKS;
    paint(first!);
    const { scene } = bed([first!, second!]);
    const layers = layersOf(scene);
    expect(layers.length).toBe(1);
    const got = shown(layers[0]!);
    // The painted kind's two stamps of four parts, and the stand-in's parts of the other kind's two.
    expect(sprites(got).length).toBe(4);
    expect(got.length).toBeGreaterThan(2 * STAMP.length);
    for (const g of got) expect(g.alpha).toBeLessThanOrEqual(1);
    expect(sprites(shown(boxOf(scene))).length).toBe(0);
    scene.destroy();
  });

  it('the switch of the red control is named by the view that holds it and by the dev page alone: nothing of the game can lay the ground looks uncapped', () => {
    const root = join(__dirname, '..', '..', '..', 'src');
    const dev = join('scenes', 'level', 'dev') + sep;
    const own = join('scenes', 'level', 'view.ts');
    const named: string[] = [];
    const walk = (dir: string): void => {
      for (const name of readdirSync(dir)) {
        const path = join(dir, name);
        if (statSync(path).isDirectory()) { walk(path); continue; }
        if (!/\.(ts|tsx|mjs|js)$/.test(name)) continue;
        if (readFileSync(path, 'utf8').includes(viewModule.setGroundCapped.name)) named.push(relative(root, path));
      }
    };
    walk(root);
    expect(named).toContain(own);
    expect(named.filter((path) => path !== own && !path.startsWith(dev))).toEqual([]);
    // The control's own control: the dev page does name it.
    expect(named.some((path) => path.startsWith(dev))).toBe(true);
  }, FILES_TEST_MS);
});
