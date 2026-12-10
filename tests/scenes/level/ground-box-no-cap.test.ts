// WHERE THE CAP FINDS NO RECTANGLE THE GROUND LOOKS' BOX IS NOT SHOWN (the keeper's row O2138; the lead's
// ruling of Dec 8, 2026, 4:11 PM MT: "a piece of its own, a failing test first (where the cap finds no
// rectangle the ground looks box is not shown)").
//
// THE FAULT: the ground looks' layer of the tick's picture is drawn into the scene's one texture, between the
// cap's two turns (ground-cap.ts). Where a picture's ground looks lay no part on a pixel of the canvas (a
// kept look whose painter lays nothing past its end; a look off the view), the cap finds no rectangle, its
// turns are hidden and no texture stands, but the layer's box STAYS SHOWN: it is then drawn into the
// picture's OWN target. With a danger mark in the picture the box holds the turns of the dim (dim.ts), the
// last of which clears the dim's bit: the bit of the picture's own target, written for a listed look laid
// before the ground looks (the Greatsword's reach under the marks: kinds.ts, SHAPES_REACH_UNDER_THE_MARKS).
// Every listed look laid after is then drawn whole inside the mark, and thinned nowhere.
//
// The view is built with no canvas: what is asked is its own bookkeeping, the nodes it would draw and their
// order. No number of the game is typed: a strength is read from the data by its name; a colour is the test's own.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { Container } from 'pixi.js';
import { settingNumber } from '../../../src/data/index';
import { addHazard } from '../../../src/sim/contract/index';
import type { Hazard, State, WeaponShape } from '../../../src/sim/contract/index';
import type { WorldPainter } from '../../../src/contracts/world';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { DIM_MODES, DIM_TURN } from '../../../src/scenes/level/dim';
import * as step from '../../../src/scenes/level/ground-step';
import { GROUND_SHAPE_LOOKS, SHAPES_REACH_UNDER_THE_MARKS, SHAPE_REACH, isSmokeLook, riderRadius } from '../../../src/scenes/level/kinds';
import { WASH_TURN } from '../../../src/scenes/level/wash';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, windowPx } from './run';

type ViewModule = typeof import('../../../src/scenes/level/view');
let viewModule: ViewModule;

beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  const pixi = await import('pixi.js');
  pixi.DOMAdapter.set({ ...pixi.DOMAdapter.get(), createCanvas: () => ({ getContext: () => null }) as never });
  viewModule = await import('../../../src/scenes/level/view');
});

/** A test's own limit: the view is built with no canvas. No number of the game. */
const TEST_MS = 60_000;
const MOST = settingNumber('weapon_ground_alpha_max');
const SHARE = settingNumber('effect_in_mark_alpha');
const R = riderRadius();
/** A ground look that is not the Censer's smoke, and the smoke: the first of each on the list. */
const OTHER = GROUND_SHAPE_LOOKS.find((look) => !isSmokeLook(look))!;
const SMOKE = GROUND_SHAPE_LOOKS.find((look) => isSmokeLook(look))!;
/** The first look that is listed once more as its reach under the marks, with the kind of its shape (the Greatsword's sector). */
const [REACH_LOOK, REACH_KIND] = SHAPES_REACH_UNDER_THE_MARKS[0]!;
/** The colours the test's painters lay in, so that a part says what it is: the test's own. */
const REACH_COLOUR = 0x00ff00;
const STRIKE_COLOUR = 0x0000ff;
const GROUND_COLOUR = 0xff0000;
/** A step of the ground no window of the game reaches: the knight's radius many times the widest window's pixels. No number of the game. */
const FAR = R * Math.max(...PHASE_1_WINDOWS.map((name) => windowPx(name).width));
/** The names of the dim's turns (view.ts: DIM_TURN, a space, the turn's word). */
const DIM = Object.fromEntries(DIM_MODES.map((mode) => [mode, `${DIM_TURN} ${mode}`])) as Record<(typeof DIM_MODES)[number], string>;

const lines: string[] = [];
afterEach(() => {
  for (const look of lines.splice(0)) unregister('shape', look, ANY);
  viewModule.setGroundCapped(true);
});

/** A painter saying the word of a listed look (WorldPainter.dimInMark). */
const listed = (p: WorldPainter): WorldPainter => Object.assign((item: Parameters<WorldPainter>[0], sink: Parameters<WorldPainter>[1]) => p(item, sink), { dimInMark: true as const });
function paint(look: string, p: WorldPainter): void {
  lines.push(look);
  register('shape', look, ANY, p);
}
/** The look with a reach: its reach under the marks in one colour, its strike over the bodies in another, each whole. */
const strike: WorldPainter = (it, s) => {
  s.add('box', it.x, it.y, it.size, it.size, 0, it.state === SHAPE_REACH ? REACH_COLOUR : STRIKE_COLOUR, 1);
};
/** What a ground look's painter lays: nothing (a kept look past its end), a disc far off the view, a disc where it is. */
const GROUND: Record<'nothing' | 'off the view' | 'on the view', WorldPainter> = {
  nothing: () => {},
  'off the view': (it, s) => s.add('disc', it.x + FAR, it.y, it.size, it.size, 0, GROUND_COLOUR, MOST),
  'on the view': (it, s) => s.add('disc', it.x, it.y, it.size, it.size, 0, GROUND_COLOUR, MOST),
};

/** A danger mark across the knight's place. */
function mark(state: State): Hazard {
  const tick = state.clock.tick;
  const { x, y } = state.rider.pos;
  return addHazard(state, {
    ownerId: -1, owner: 'enemies', attack: 'a test mark', class: 'Hit', phase: 'live', shape: { kind: 'circle', x, y, r: R },
    liveAt: tick, endAt: tick + 2, once: false, raw: 1, own: {},
  });
}

/** The knight's shapes of the picture: the look with a reach, live, about him; a ground look's circle at his place; the smoke's where asked. */
function shapes(state: State, smoke: boolean): void {
  const tick = state.clock.tick;
  const { x, y } = state.rider.pos;
  const one = (id: number, weapon: string, shape: WeaponShape['shape']): WeaponShape => ({ id, slot: 0, weapon, form: 'base', from: tick, until: tick + 2, phase: 'live', shape });
  expect(REACH_KIND).toBe('sector');
  state.shapes = [
    one(1, REACH_LOOK, { kind: 'sector', x, y, rInner: 0, rOuter: R + R, dir: 0, halfAngle: Math.PI / 2 }),
    one(2, OTHER, { kind: 'circle', x, y, r: R }),
  ];
  if (smoke) state.shapes.push(one(3, SMOKE, { kind: 'circle', x, y, r: R }));
}

function bed(set: (state: State) => void) {
  const name = PHASE_1_WINDOWS[0];
  const dev = demoScene(aspectOf(name));
  dev.state.hazards.length = 0;
  set(dev.state);
  const size = windowPx(name);
  const scene = new viewModule.LevelView();
  scene.resize(size.width, size.height);
  scene.tick(dev.state, dev.events);
  scene.draw(dev.state, 0);
  return { dev, scene };
}

const boxOf = (scene: { root: Container }): Container => scene.root.children[0] as Container;
const kids = (box: Container): Container[] => (box.children as Container[]).filter((c) => c.visible && c.label !== WASH_TURN);
const isDim = (c: Container): boolean => typeof c.label === 'string' && c.label.startsWith(DIM_TURN);
/** Whether the picture's box shows a child of that name. */
const shows = (box: Container, label: string): boolean => kids(box).some((c) => c.label === label);
type Facts = { now: object | null; made: number; gone: number };
const groundTexture = (scene: object): Facts => (scene as { groundTexture: () => Facts }).groundTexture();
const smokeTexture = (scene: object): Facts => (scene as { smokeTexture: () => Facts }).smokeTexture();

/**
 * What is drawn INTO THE PICTURE'S OWN TARGET, in its order: the turns of the dim and the test's own parts,
 * of the picture's layer and of every layer in it that stands between no two turns of a cap (a layer between
 * a cap's turns is drawn into the cap's texture, with a stencil of its own).
 */
function ownTarget(scene: { root: Container }): string[] {
  const out: string[] = [];
  const mine = new Map([[REACH_COLOUR, 'reach'], [STRIKE_COLOUR, 'strike'], [GROUND_COLOUR, 'ground']]);
  const layers = new Set([viewModule.GROUND_LAYER, viewModule.SMOKE_LAYER]);
  const turns = new Set([step.CAP_TURN, step.SMOKE_TURN]);
  const walk = (box: Container): void => {
    const open = new Set<string>();
    for (const c of kids(box)) {
      if (turns.has(c.label)) { if (open.has(c.label)) open.delete(c.label); else open.add(c.label); }
      else if (layers.has(c.label)) { if (open.size === 0) walk(c); }
      else if (isDim(c)) out.push(c.label);
      else if (open.size === 0 && mine.has(c.tint)) out.push(`${mine.get(c.tint)} at ${c.alpha}`);
    }
  };
  walk(boxOf(scene));
  return out;
}

/** The bit of the picture's own target is written once, before every part of the listed looks, and cleared once, after the last. */
function bitHeld(rows: string[], where: string): void {
  const at = (label: string): number[] => rows.flatMap((row, i) => (row === label ? [i] : []));
  expect(at(DIM.write), `${where}: the bit is written once: ${rows.join(' | ')}`).toEqual([0]);
  expect(at(DIM.clear), `${where}: the bit is cleared once, after all: ${rows.join(' | ')}`).toEqual([rows.length - 1]);
}

describe('where the cap finds no rectangle the ground looks\' box is not shown, and the dim\'s bit of the picture holds (row O2138)', () => {
  it('CONTROL: a listed ground look that lays a part on the view, in a mark: the layer stands between the cap\'s turns, its texture stands, and the picture\'s own target holds the bit from the reach to the strike', () => {
    paint(REACH_LOOK, listed(strike));
    paint(OTHER, listed(GROUND['on the view']));
    const { scene } = bed((state) => { mark(state); shapes(state, false); });
    const box = boxOf(scene);
    expect(groundTexture(scene).now).not.toBeNull();
    expect(kids(box).map((c) => c.label).filter((l) => l === step.CAP_TURN || l === viewModule.GROUND_LAYER || l === step.CAP_SHOWN)).toEqual([step.CAP_TURN, viewModule.GROUND_LAYER, step.CAP_TURN, step.CAP_SHOWN]);
    const rows = ownTarget(scene);
    bitHeld(rows, 'on the view');
    // The reach under the marks and the strike over the bodies: each whole where the bit is not set, and at the share where it is.
    for (const word of ['reach', 'strike']) expect(rows.filter((row) => row.startsWith(word))).toEqual([`${word} at 1`, `${word} at ${SHARE}`]);
    // The reach before the ground looks' cap, the strike after: the order the fault needs.
    expect(rows.indexOf('reach at 1')).toBeLessThan(rows.indexOf('strike at 1'));
    scene.destroy();
  }, TEST_MS);

  for (const how of ['nothing', 'off the view'] as const) {
    it(`a listed ground look that lays ${how}, in a mark: no texture stands, the layer's box is NOT SHOWN, and the picture's own target holds the bit from the reach to the strike`, () => {
      paint(REACH_LOOK, listed(strike));
      paint(OTHER, listed(GROUND[how]));
      const { scene } = bed((state) => { mark(state); shapes(state, false); });
      const box = boxOf(scene);
      expect(groundTexture(scene).now, 'the cap finds no rectangle').toBeNull();
      expect(shows(box, step.CAP_TURN)).toBe(false);
      expect(shows(box, step.CAP_SHOWN)).toBe(false);
      expect(shows(box, viewModule.GROUND_LAYER), 'the ground looks\' box is not shown').toBe(false);
      const rows = ownTarget(scene);
      bitHeld(rows, how);
      for (const word of ['reach', 'strike']) expect(rows.filter((row) => row.startsWith(word))).toEqual([`${word} at 1`, `${word} at ${SHARE}`]);
      expect(rows.some((row) => row.startsWith('ground'))).toBe(false);
      scene.destroy();
    }, TEST_MS);
  }

  it('no mark, a ground look that lays off the view: no texture stands and the layer\'s box is not shown; none of its parts is drawn into the picture\'s own target, under no cap', () => {
    paint(REACH_LOOK, listed(strike));
    paint(OTHER, listed(GROUND['off the view']));
    const { scene } = bed((state) => shapes(state, false));
    const box = boxOf(scene);
    expect(groundTexture(scene).now).toBeNull();
    expect(shows(box, viewModule.GROUND_LAYER), 'the ground looks\' box is not shown').toBe(false);
    expect(ownTarget(scene)).toEqual(['reach at 1', 'strike at 1']);
    scene.destroy();
  }, TEST_MS);

  it('the smoke\'s own layer the same: a listed smoke that lays nothing, in a mark, beside a ground look that lays nothing: no texture of either stands, neither box is shown, and the bit holds', () => {
    paint(REACH_LOOK, listed(strike));
    paint(OTHER, listed(GROUND.nothing));
    paint(SMOKE, listed(GROUND.nothing));
    const { scene } = bed((state) => { mark(state); shapes(state, true); });
    const box = boxOf(scene);
    expect(groundTexture(scene).now).toBeNull();
    expect(smokeTexture(scene).now).toBeNull();
    expect(shows(box, viewModule.GROUND_LAYER), 'the ground looks\' box is not shown').toBe(false);
    expect(shows(box, viewModule.SMOKE_LAYER), 'the smoke\'s box is not shown').toBe(false);
    bitHeld(ownTarget(scene), 'the smoke');
    scene.destroy();
  }, TEST_MS);

  it('CONTROL: laid plainly (a dev page\'s control, setGroundCapped(false)) the layer\'s box stays shown with its parts: the cure hides it only where the cap is asked and finds no rectangle', () => {
    viewModule.setGroundCapped(false);
    paint(REACH_LOOK, listed(strike));
    paint(OTHER, listed(GROUND['on the view']));
    const { scene } = bed((state) => shapes(state, false));
    const box = boxOf(scene);
    expect(groundTexture(scene).now).toBeNull();
    expect(shows(box, viewModule.GROUND_LAYER)).toBe(true);
    expect(ownTarget(scene).filter((row) => row.startsWith('ground')).length).toBe(1);
    scene.destroy();
  }, TEST_MS);
});
