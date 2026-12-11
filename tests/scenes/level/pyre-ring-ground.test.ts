// The Pyre Nova's ring lies ON THE GROUND UNDER THE DANGER MARKS (the effects' painter's ask of Dec 6, 2026,
// 2:18 AM MT, next in the scene's order by the lead's mail of 3:15 AM MT: "ON THE GROUND ... after the floor
// and before the first mark's fill, so under every hazard's fill and under every body, the knight's too").
// RED before the row: the ring was listed with every other shape of his weapons, over the bodies, the knight
// and the marks.
// The state is the scene's demo state with shapes laid by hand; every length is the knight's radius or a
// named time. The rule reads no view: the bed is laid at no view by name. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, ticksOf } from '../../../src/sim/contract/index';
import type { AnyShape, State, WeaponShape } from '../../../src/sim/contract/index';
import { pyreNova } from '../../../src/sim/weapons/pyre_nova';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { GROUND_SHAPE_LOOKS, PYRE_LOOK, SHAPES_UNDER_THE_KNIGHT, SHAPES_UNDER_THE_MARKS, isKnight, isShapeUnderTheKnight, isShapeUnderTheMarks, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem, ItemKind } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** Places a picture is asked at between two ticks: no number of the game. */
const ALPHAS = [0, 0.5, 1] as const;
/** What the ring lies under: every danger mark, every body and loose thing, and the marks a body carries. */
const OVER_IT: readonly ItemKind[] = ['hazard', 'gem', 'coin', 'pickup', 'chest', 'enemy', 'status', 'swing', 'health'];
/** What it lies over: the floor. */
const UNDER_IT: readonly ItemKind[] = ['ground'];
const R = riderRadius();
/** A made-up run that reads no file: the machine's time for it (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const ORDER_TEST_MS = 60_000;

/** The ids of the shapes laid here, by what each is. */
const ID = { ring: 1, otherRing: 2, disc: 3, ground: 4 } as const;

function laid(state: State, id: number, weapon: string, shape: AnyShape): void {
  const tick = state.clock.tick;
  const sh: WeaponShape = { id, slot: 0, weapon, form: 'base', from: tick, until: tick + ticksOf(settingNumber('arrival_grace_s')), phase: 'live', shape };
  state.shapes.push(sh);
}

/** The demo scene with the Pyre Nova's ring about the knight, and three shapes that are not of the row. */
function begin(name: (typeof PHASE_1_WINDOWS)[number]): { state: State; model: SceneModel } {
  const dev = demoScene(aspectOf(name), undefined, ZOOM_NONE);
  const state = dev.state;
  const { x, y } = state.rider.pos;
  state.shapes = [];
  laid(state, ID.ring, pyreNova.id, { kind: 'ring', x, y, rInner: R, rOuter: R * 2 });
  // RED CONTROLS: a ring of another weapon; a shape of the Nova's look that is no ring; a ground look.
  laid(state, ID.otherRing, state.meta.start.loadout.starter, { kind: 'ring', x, y, rInner: R, rOuter: R * 2 });
  laid(state, ID.disc, pyreNova.id, { kind: 'circle', x, y, r: R });
  laid(state, ID.ground, GROUND_SHAPE_LOOKS[0]!, { kind: 'circle', x, y, r: R });
  const model = new SceneModel();
  model.tick(state, dev.events);
  return { state, model };
}

const shapeAt = (list: DrawItem[], id: number): number => list.findIndex((it) => it.kind === 'shape' && it.id === id && it.over !== true);

/** The row's terms on one picture's list. */
function held(list: DrawItem[], where: string): void {
  const knight = list.findIndex(isKnight);
  expect(knight, where).toBeGreaterThanOrEqual(0);
  // The picture is a full one: the floor, a danger mark, bodies, a health mark, loose things.
  for (const kind of ['ground', 'hazard', 'enemy', 'health', 'gem'] as const) expect(list.some((it) => it.kind === kind), `${where}: ${kind}`).toBe(true);
  // Every shape laid is listed, each once, the second listing of R192 left aside (it says `over`, and
  // tests/scenes/level/pyre-ring-over.test.ts reads it). The ring read below is the first, without the word.
  expect(list.filter((it) => it.kind === 'shape' && it.over !== true).map((it) => it.id).sort(), where).toEqual(Object.values(ID).sort());
  const at = shapeAt(list, ID.ring);
  expect(at, `${where}: the ring under the knight`).toBeLessThan(knight);
  for (const kind of OVER_IT) for (const it of list.filter((i) => i.kind === kind)) expect(list.indexOf(it), `${where}: the ring under ${kind} ${it.id}`).toBeGreaterThan(at);
  for (const kind of UNDER_IT) for (const it of list.filter((i) => i.kind === kind)) expect(list.indexOf(it), `${where}: the ring over ${kind} ${it.id}`).toBeLessThan(at);
  // RED CONTROL: what is not of the row stays where it was. Another weapon's ring and the look's own circle over
  // the knight; a ground look over the marks and under every enemy.
  for (const id of [ID.otherRing, ID.disc]) expect(shapeAt(list, id), `${where}: shape ${id} over the knight`).toBeGreaterThan(knight);
  const ground = shapeAt(list, ID.ground);
  for (const it of list.filter((i) => i.kind === 'hazard' && i.line !== true)) expect(list.indexOf(it), `${where}: the ground look over mark ${it.id}`).toBeLessThan(ground);
  for (const it of list.filter((i) => i.kind === 'enemy')) expect(list.indexOf(it), `${where}: the ground look under enemy ${it.id}`).toBeGreaterThan(ground);
}

describe('the Pyre Nova\'s ring is listed on the ground under the danger marks', () => {
  it('names the one row, the Nova\'s look by the rules\' own id with the kind of a ring, and no look of another list', () => {
    expect(PYRE_LOOK).toBe(pyreNova.id);
    expect(SHAPES_UNDER_THE_MARKS.map(([look, shape]) => `${look} ${shape}`)).toEqual([`${pyreNova.id} ring`]);
    expect(isShapeUnderTheMarks(pyreNova.id, 'ring')).toBe(true);
    // The look with another kind is not of the row, nor another look's ring.
    expect(isShapeUnderTheMarks(pyreNova.id, 'circle')).toBe(false);
    expect(isShapeUnderTheMarks(GROUND_SHAPE_LOOKS[0]!, 'ring')).toBe(false);
    // A shape is of one place of the list and no other: the row is on neither of the other lists.
    for (const [look, shape] of SHAPES_UNDER_THE_MARKS) {
      expect(GROUND_SHAPE_LOOKS, look).not.toContain(look);
      expect(isShapeUnderTheKnight(look, shape), look).toBe(false);
    }
    for (const [look, shape] of SHAPES_UNDER_THE_KNIGHT) expect(isShapeUnderTheMarks(look, shape), look).toBe(false);
  }, ORDER_TEST_MS);

  it('lists it LIVE over the floor and under every danger mark, every body and the knight; every other shape stays (RED CONTROL), in every window of Phase 1', () => {
    for (const name of PHASE_1_WINDOWS) {
      const { state, model } = begin(name);
      for (const alpha of ALPHAS) {
        const list = copy(model.list(state, alpha));
        const where = `${name}, alpha ${alpha}`;
        held(list, where);
        for (const it of list) if (it.kind === 'shape') expect(it.keptUntil, where).toBeUndefined();
      }
    }
  }, ORDER_TEST_MS);

  it('lists it KEPT in the same place: on the tick after it left the rules\' list', () => {
    for (const name of PHASE_1_WINDOWS) {
      const { state, model } = begin(name);
      state.shapes = [];
      state.clock.tick++;
      state.run.gateTick++;
      model.tick(state, []);
      for (const alpha of ALPHAS) {
        const list = copy(model.list(state, alpha));
        const where = `${name}, kept, alpha ${alpha}`;
        held(list, where);
        for (const it of list) if (it.kind === 'shape') expect(it.keptUntil, where).toBeGreaterThanOrEqual(state.clock.tick);
      }
    }
  }, ORDER_TEST_MS);
});
