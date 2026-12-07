// THE TELL OF A KNIGHT'S WEAPON IS LISTED ONCE: NO REACH TWIN (ROW B of the lead's mails of Dec 6, 2026, 6:34 PM
// MT, "the shape of a weapon of the knight in phase tell is listed ONCE, with no twin for its reach", and of
// 7:19 PM MT, "ROW B stands as ruled at 6:34 PM (a tell listed once, on its own layer, no reach twin, red
// first)"; the effects' painter's reading of 5:58 PM MT: the model "lists every sector of the look greatsword
// once more as its reach whatever its phase, so the Greatsword's tell would show the reach fill by itself and
// twice over").
// THE TWO SHAPES that have a reach twin (kinds.ts, SHAPES_REACH_UNDER_THE_MARKS): the Greatsword's sector and
// the Lance's capsule. Held here of both, in every window of Phase 1, at each part of a picture:
//  - in the phase `tell` the shape is listed ONCE, with the state `tell`, ON ITS OWN LAYER (where its first
//    listing stands while it is live: the sword's over the knight, the Lance's where its live thrust is), and
//    no item of it says the reach;
//  - RED CONTROL: the same shape `live` beside it is listed twice, as before the row;
//  - a tell that goes live is listed twice from that tick; a tell that left the rules' list and never struck
//    has no reach twin while the scene keeps it;
//  - a tell of a weapon that has no reach twin is listed once, as before.
// RED before the row: a tell of either was listed twice, the second as `reach`.
// PICK (the lead's "on its own layer"; the effects' painter asked the tell "on the ground under every danger
// mark's fill and every body (where the reach is)"): the layer the shape's first listing has today, so no
// tell of another weapon moves (a rising falcon's own circle is a tell and no ground mark). To undo: the one
// condition in model.ts (shapes), or a row of a list of tells that lie on the ground.
// Not a test of the view: the bed is laid at a view of 1 by name. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, ticksOf } from '../../../src/sim/contract/index';
import type { AnyShape, State, WeaponShape } from '../../../src/sim/contract/index';
import { greatsword } from '../../../src/sim/weapons/greatsword';
import { knightLance } from '../../../src/sim/weapons/knight_lance';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { SHAPES_REACH_UNDER_THE_MARKS, SHAPE_REACH, isKnight, isShapeReachUnderTheMarks, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** A made-up run that reads no file: the machine's time for it (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const TEST_MS = 60_000;
const ALPHAS = [0, 0.5, 1] as const;
const R = riderRadius();
const HALF = Math.PI / 4;
/** How long a laid shape stands: a named time of the data, longer than the test's steps. */
const STANDS = ticksOf(settingNumber('arrival_grace_s'));

/** The ids of the shapes laid, by what each is. */
const ID = { swordTell: 1, swordLive: 2, lanceTell: 3, lanceLive: 4, discTell: 5 } as const;
/** The tell and the live control of each shape of the row. */
const PAIRS: readonly (readonly [tell: number, live: number, what: string])[] = [
  [ID.swordTell, ID.swordLive, 'the Greatsword\'s sector'],
  [ID.lanceTell, ID.lanceLive, 'the Lance\'s capsule'],
];

function laid(state: State, id: number, weapon: string, phase: WeaponShape['phase'], shape: AnyShape): WeaponShape {
  const tick = state.clock.tick;
  const sh: WeaponShape = { id, slot: 0, weapon, form: 'base', from: tick, until: tick + STANDS, phase, shape };
  state.shapes.push(sh);
  return sh;
}

function begin(name: (typeof PHASE_1_WINDOWS)[number]): { state: State; model: SceneModel; shapes: Record<keyof typeof ID, WeaponShape> } {
  const dev = demoScene(aspectOf(name), undefined, ZOOM_NONE);
  const state = dev.state;
  const { x, y } = state.rider.pos;
  state.shapes = [];
  const sector = (dir: number): AnyShape => ({ kind: 'sector', x, y, dir, halfAngle: HALF, rInner: 0, rOuter: R * 2 });
  const lane = (dir: number): AnyShape => ({ kind: 'capsule', x0: x, y0: y, x1: x + Math.cos(dir) * R * 2, y1: y + Math.sin(dir) * R * 2, r: R / 2 });
  const shapes = {
    swordTell: laid(state, ID.swordTell, greatsword.id, 'tell', sector(0)),
    swordLive: laid(state, ID.swordLive, greatsword.id, 'live', sector(Math.PI)),
    lanceTell: laid(state, ID.lanceTell, knightLance.id, 'tell', lane(HALF)),
    lanceLive: laid(state, ID.lanceLive, knightLance.id, 'live', lane(-HALF)),
    // A tell of a shape that has no reach twin: the sword's look with the kind of a circle.
    discTell: laid(state, ID.discTell, greatsword.id, 'tell', { kind: 'circle', x, y, r: R }),
  };
  const model = new SceneModel();
  model.tick(state, dev.events);
  return { state, model, shapes };
}

const shapesOf = (list: DrawItem[], id: number): DrawItem[] => list.filter((it) => it.kind === 'shape' && it.id === id);
/** How many items of the list that are no weapon's shape stand before the place `at`: the layer, as a count. */
const before = (list: DrawItem[], at: number): number => list.slice(0, at).filter((it) => it.kind !== 'shape').length;

describe("the tell of a knight's weapon is listed once, on its own layer, with no reach twin", () => {
  it('the bed is of the row: the two shapes that have a reach twin, and a circle that has none', () => {
    expect(SHAPES_REACH_UNDER_THE_MARKS.map(([look, shape]) => `${look} ${shape}`).sort()).toEqual([`${greatsword.id} sector`, `${knightLance.id} capsule`].sort());
    expect(isShapeReachUnderTheMarks(greatsword.id, 'circle')).toBe(false);
  }, TEST_MS);

  it('a tell is listed once, with the state `tell`, where its first listing stands while live; the live shape beside it twice (RED CONTROL), in every window of Phase 1', () => {
    for (const name of PHASE_1_WINDOWS) {
      const { state, model } = begin(name);
      for (const alpha of ALPHAS) {
        const list = copy(model.list(state, alpha));
        const where = `${name}, alpha ${alpha}`;
        expect(list.findIndex(isKnight), where).toBeGreaterThanOrEqual(0);
        for (const [tell, live, what] of PAIRS) {
          // RED CONTROL: live, twice: the reach and the first listing.
          const both = shapesOf(list, live);
          expect(both.map((it) => it.state), `${where}: ${what}, live`).toEqual([SHAPE_REACH, 'live']);
          // The tell: once, by its own word, in the layer of the live one's first listing.
          const one = shapesOf(list, tell);
          expect(one.map((it) => it.state), `${where}: ${what}, tell`).toEqual(['tell']);
          expect(before(list, list.indexOf(one[0]!)), `${where}: ${what}, the tell's layer is its first listing's`).toBe(before(list, list.indexOf(both[1]!)));
          expect(before(list, list.indexOf(one[0]!)), `${where}: ${what}, the tell lies not where the reach does`).toBeGreaterThan(before(list, list.indexOf(both[0]!)));
        }
        // A tell with no reach twin: once, as before.
        expect(shapesOf(list, ID.discTell).map((it) => it.state), `${where}: a tell of no row`).toEqual(['tell']);
        // No item says the reach but the two live ones.
        expect(list.filter((it) => it.state === SHAPE_REACH).map((it) => it.id).sort(), where).toEqual([ID.swordLive, ID.lanceLive].sort());
      }
    }
  }, TEST_MS);

  it('a tell that goes live is listed twice from that tick; a tell that left the list and never struck has no reach twin while it is kept', () => {
    for (const name of PHASE_1_WINDOWS) {
      const { state, model, shapes } = begin(name);
      // The sword's tell strikes; the Lance's tell leaves the rules' list without a strike.
      state.clock.tick++;
      state.run.gateTick++;
      shapes.swordTell.phase = 'live';
      state.shapes = state.shapes.filter((sh) => sh.id !== ID.lanceTell);
      model.tick(state, []);
      for (const alpha of ALPHAS) {
        const list = copy(model.list(state, alpha));
        const where = `${name}, the tick after, alpha ${alpha}`;
        expect(shapesOf(list, ID.swordTell).map((it) => it.state), `${where}: the sword's tell struck`).toEqual([SHAPE_REACH, 'live']);
        const kept = shapesOf(list, ID.lanceTell);
        expect(kept.length, `${where}: the Lance's tell that left is listed once at the most`).toBeLessThanOrEqual(1);
        for (const it of kept) expect(it.state, `${where}: kept, it says the tell`).toBe('tell');
        // RED CONTROL: the live lane beside it, twice as ever.
        expect(shapesOf(list, ID.lanceLive).map((it) => it.state), `${where}: the live lane`).toEqual([SHAPE_REACH, 'live']);
      }
    }
  }, TEST_MS);
});
