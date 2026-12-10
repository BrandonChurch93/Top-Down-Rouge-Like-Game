// THE GREATSWORD'S SECTOR IS LISTED ONCE MORE, ON THE GROUND UNDER THE DANGER MARKS, AS ITS REACH (the
// effects' painter's ask of Dec 6, 2026, 10:38 AM MT, row 1, on the lead's ruling of his reach sheet: "Brandon
// could not tell where his weapons hit"; the lead's yes of 10:37 AM MT: "ROW 1 (the Greatsword's sector listed
// once more under the marks with state reach): as you say; BOUND: it is listed under every danger mark and
// under every body, and it never enters DANGER_MARK_KINDS or any reader of danger").
// THE ASK: "the same shape listed A SECOND TIME where [PYRE_LOOK, 'ring'] is listed ..., with the first
// listing left where it is (the cut's arc stays over the bodies). The second item carries the first's place,
// size, angle, arc, id, endAt and keptUntil, and ONE WORD my painter can read to tell it from the first ...
// `state: 'reach'` on the second item (the first keeps 'live') ... It is drawn while the first is listed and
// never after it. The plain Greatsword and its evolved form alike".
// RED before the row: the sector was listed once, over the bodies.
// The state is the scene's demo state with shapes laid by hand; every length is the knight's radius or a
// named time. The rule reads no view: the bed is laid at no view by name. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { DANGER_MARK_KINDS, ZOOM_NONE, ticksOf } from '../../../src/sim/contract/index';
import type { AnyShape, State, WeaponShape } from '../../../src/sim/contract/index';
import { greatsword } from '../../../src/sim/weapons/greatsword';
import { knightLance } from '../../../src/sim/weapons/knight_lance';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { GROUND_SHAPE_LOOKS, SHAPES_REACH_UNDER_THE_MARKS, SHAPE_REACH, SWORD_LOOK, isKnight, isShapeReachUnderTheMarks, isShapeUnderTheKnight, isShapeUnderTheMarks, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem, ItemKind } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** Places a picture is asked at between two ticks: no number of the game. */
const ALPHAS = [0, 0.5, 1] as const;
/** What the reach lies under: every danger mark, every body and loose thing, and the marks a body carries. */
const OVER_IT: readonly ItemKind[] = ['hazard', 'warning', 'gem', 'coin', 'pickup', 'chest', 'enemy', 'status', 'swing', 'health'];
/** What it lies over: the floor. */
const UNDER_IT: readonly ItemKind[] = ['ground'];
const R = riderRadius();
/** A made-up run that reads no file: the machine's time for it (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const ORDER_TEST_MS = 60_000;
/** The sector's half angle: an eighth of a turn, the test's own. */
const HALF = Math.PI / 4;
/** The words of the item that the second listing has of the first, each the same. */
const SAME_WORDS = ['id', 'x', 'y', 'x2', 'y2', 'size', 'size2', 'angle', 'arc', 'facing', 'look', 'form', 'value', 'shape', 't', 'stateSince', 'until', 'endAt', 'keptUntil'] as const satisfies readonly (keyof DrawItem)[];

/** The ids of the shapes laid here, by what each is. */
const ID = { sword: 1, evolved: 2, otherSector: 3, disc: 4 } as const;
/** The two that are of the row. */
const OF_THE_ROW: readonly number[] = [ID.sword, ID.evolved];

function laid(state: State, id: number, weapon: string, form: WeaponShape['form'], shape: AnyShape): void {
  const tick = state.clock.tick;
  const sh: WeaponShape = { id, slot: 0, weapon, form, from: tick, until: tick + ticksOf(settingNumber('arrival_grace_s')), phase: 'live', shape };
  state.shapes.push(sh);
}

/** The demo scene with the Greatsword's sector from the knight, plain and evolved, and two shapes that are not of the row. */
function begin(name: (typeof PHASE_1_WINDOWS)[number]): { state: State; model: SceneModel } {
  const dev = demoScene(aspectOf(name), undefined, ZOOM_NONE);
  const state = dev.state;
  const { x, y } = state.rider.pos;
  state.shapes = [];
  const sector = (dir: number): AnyShape => ({ kind: 'sector', x, y, dir, halfAngle: HALF, rInner: 0, rOuter: R * 2 });
  laid(state, ID.sword, greatsword.id, 'base', sector(0));
  laid(state, ID.evolved, greatsword.id, 'evolved', sector(Math.PI));
  // RED CONTROLS: a sector of another weapon; a shape of the sword's look that is no sector.
  laid(state, ID.otherSector, knightLance.id, 'base', sector(HALF));
  laid(state, ID.disc, greatsword.id, 'base', { kind: 'circle', x, y, r: R });
  const model = new SceneModel();
  model.tick(state, dev.events);
  return { state, model };
}

const shapesOf = (list: DrawItem[], id: number): DrawItem[] => list.filter((it) => it.kind === 'shape' && it.id === id);

/** The row's terms on one picture's list. */
function held(list: DrawItem[], where: string): void {
  const knight = list.findIndex(isKnight);
  expect(knight, where).toBeGreaterThanOrEqual(0);
  // The picture is a full one: the floor, a danger mark, bodies, a health mark, loose things.
  for (const kind of ['ground', 'hazard', 'enemy', 'health', 'gem'] as const) expect(list.some((it) => it.kind === kind), `${where}: ${kind}`).toBe(true);
  for (const id of OF_THE_ROW) {
    const both = shapesOf(list, id);
    expect(both.length, `${where}: shape ${id} is listed twice`).toBe(OF_THE_ROW.length);
    const [reach, cut] = both as [DrawItem, DrawItem];
    // The second listing, laid first: the reach, by its word; the first keeps the rules' phase.
    expect(reach.state, `${where}: shape ${id}, the word of the reach`).toBe(SHAPE_REACH);
    expect(cut.state, `${where}: shape ${id}, the cut keeps the rules' phase`).toBe('live');
    for (const word of SAME_WORDS) expect(reach[word], `${where}: shape ${id}, ${word}`).toEqual(cut[word]);
    const at = list.indexOf(reach);
    expect(at, `${where}: the reach under the knight`).toBeLessThan(knight);
    for (const kind of OVER_IT) for (const it of list.filter((i) => i.kind === kind)) expect(list.indexOf(it), `${where}: the reach under ${kind} ${it.id}`).toBeGreaterThan(at);
    for (const kind of UNDER_IT) for (const it of list.filter((i) => i.kind === kind)) expect(list.indexOf(it), `${where}: the reach over ${kind} ${it.id}`).toBeLessThan(at);
    // The cut stays where it was: over the knight.
    expect(list.indexOf(cut), `${where}: the cut over the knight`).toBeGreaterThan(knight);
  }
  // RED CONTROL: what is not of the row is listed once, over the knight.
  for (const id of [ID.otherSector, ID.disc]) {
    const one = shapesOf(list, id);
    expect(one.length, `${where}: shape ${id} is listed once`).toBe(1);
    expect(one[0]!.state, `${where}: shape ${id}`).toBe('live');
    expect(list.indexOf(one[0]!), `${where}: shape ${id} over the knight`).toBeGreaterThan(knight);
  }
}

describe('the Greatsword\'s sector is listed once more on the ground under the danger marks, as its reach', () => {
  it('names the one row, the sword\'s look by the rules\' own id with the kind of a sector, a word that is no danger mark\'s, and no row of another list', () => {
    expect(SWORD_LOOK).toBe(greatsword.id);
    // The sword's one row; the list holds the Lance's lane beside it since T54 (lance-band-ground.test.ts).
    expect(SHAPES_REACH_UNDER_THE_MARKS.filter(([look]) => look === SWORD_LOOK).map(([look, shape]) => `${look} ${shape}`)).toEqual([`${greatsword.id} sector`]);
    expect(isShapeReachUnderTheMarks(greatsword.id, 'sector')).toBe(true);
    expect(isShapeReachUnderTheMarks(greatsword.id, 'circle')).toBe(false);
    expect(isShapeReachUnderTheMarks(knightLance.id, 'sector')).toBe(false);
    // The first listing stays where it is: the row is on none of the lists that move a shape.
    for (const [look, shape] of SHAPES_REACH_UNDER_THE_MARKS) {
      expect(GROUND_SHAPE_LOOKS, look).not.toContain(look);
      expect(isShapeUnderTheMarks(look, shape), look).toBe(false);
      // The sword's cut stays over the knight; the Lance's thrust stays under him, where its own row has it.
      if (look === SWORD_LOOK) expect(isShapeUnderTheKnight(look, shape), look).toBe(false);
    }
    // The lead's bound: the word is no word of a danger mark.
    expect(DANGER_MARK_KINDS as readonly string[]).not.toContain(SHAPE_REACH);
  }, ORDER_TEST_MS);

  it('lists it LIVE twice: the reach over the floor and under every danger mark, every body and the knight, the cut where it was; the two the same in every word but `state`; every other shape once (RED CONTROL), in every window of Phase 1', () => {
    for (const name of PHASE_1_WINDOWS) {
      const { state, model } = begin(name);
      for (const alpha of ALPHAS) {
        const list = copy(model.list(state, alpha));
        const where = `${name}, alpha ${alpha}`;
        held(list, where);
        for (const it of list) if (it.kind === 'shape') expect(it.keptUntil, where).toBeUndefined();
        // No item of the reach is a mark: it is a shape of the knight's weapon and nothing else.
        for (const it of list) if (it.state === SHAPE_REACH) expect(it.kind, where).toBe('shape');
      }
    }
  }, ORDER_TEST_MS);

  it('lists it KEPT twice in the same places, on the tick after it left the rules\' list, and never after the first: on the tick after the cut\'s last neither is listed', () => {
    for (const name of PHASE_1_WINDOWS) {
      const { state, model } = begin(name);
      state.shapes = [];
      state.clock.tick++;
      state.run.gateTick++;
      model.tick(state, []);
      let last = state.clock.tick;
      for (const alpha of ALPHAS) {
        const list = copy(model.list(state, alpha));
        const where = `${name}, kept, alpha ${alpha}`;
        held(list, where);
        for (const it of list) if (it.kind === 'shape') {
          expect(it.keptUntil, where).toBeGreaterThanOrEqual(state.clock.tick);
          last = Math.max(last, it.keptUntil!);
        }
      }
      // Bound: the kept time's own ticks.
      while (state.clock.tick <= last) {
        // On every tick the cut is listed, so is the reach; on none without it.
        const list = copy(model.list(state, 0));
        for (const id of OF_THE_ROW) {
          const both = shapesOf(list, id);
          expect(both.length, `${name}, tick ${state.clock.tick}, shape ${id}`).toBe(OF_THE_ROW.length);
          expect(both.filter((o) => o.state === SHAPE_REACH).length, `${name}, tick ${state.clock.tick}, shape ${id}`).toBe(1);
        }
        state.clock.tick++;
        state.run.gateTick++;
        model.tick(state, []);
      }
      const after = copy(model.list(state, 0));
      for (const id of OF_THE_ROW) expect(shapesOf(after, id).length, `${name}: after the cut's last tick, shape ${id}`).toBe(0);
    }
  }, ORDER_TEST_MS);
});
