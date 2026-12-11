// The Wild Hunt's MARK lies ON THE GROUND UNDER THE DANGER MARKS AND THE BODIES, where the Pyre Nova's ring
// is (the effects' painter's ask of Dec 9, 2026, 10:19 PM MT: "the circle of the_wild_hunt whose `what` is
// 'mark' ... listed ON THE GROUND UNDER THE DANGER MARKS AND THE BODIES, where the Pyre Nova's ring is ...
// the falcon's dive is a circle of the same look that says no word and must stay where it is, so the row
// needs the word"; the weapons' builder's 14e03ea5, src/sim/weapons/shape_hits.ts, MARK, not under this
// tree: the word is read by its name).
// RED before the row: the mark was listed with every other shape of his weapons, over the bodies, the knight
// and the marks.
// The state is the scene's demo state with shapes laid by hand; every length is the knight's radius or a
// named time. The rule reads no view: the bed is laid at no view by name. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, ticksOf } from '../../../src/sim/contract/index';
import type { AnyShape, State, WeaponShape } from '../../../src/sim/contract/index';
import { pyreNova } from '../../../src/sim/weapons/pyre_nova';
import { theWildHunt } from '../../../src/sim/weapons/the_wild_hunt';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { GROUND_SHAPE_LOOKS, HUNT_LOOK, HUNT_MARK, SHAPES_UNDER_THE_MARKS_BY_WORD, isKnight, isShapeUnderTheKnight, isShapeUnderTheMarks, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem, ItemKind } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** Places a picture is asked at between two ticks: no number of the game. */
const ALPHAS = [0, 0.5, 1] as const;
/** What the mark lies under: every danger mark, every body and loose thing, and the marks a body carries. */
const OVER_IT: readonly ItemKind[] = ['hazard', 'gem', 'coin', 'pickup', 'chest', 'enemy', 'status', 'swing', 'health'];
/** What it lies over: the floor. */
const UNDER_IT: readonly ItemKind[] = ['ground'];
const R = riderRadius();
/** A made-up run that reads no file: the machine's time for it (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const ORDER_TEST_MS = 60_000;
/** Another word a shape may say: the test's own, none of the rules'. */
const OTHER_WORD = 'a word of the test';

/** The ids of the shapes laid here, by what each is. */
const ID = { mark: 1, dive: 2, otherWord: 3, otherWeapon: 4, pyre: 5 } as const;

function laid(state: State, id: number, weapon: string, shape: AnyShape, what?: string): void {
  const tick = state.clock.tick;
  const sh: WeaponShape = { id, slot: 0, weapon, form: 'base', from: tick, until: tick + ticksOf(settingNumber('arrival_grace_s')), phase: 'live', shape };
  if (what !== undefined) sh.what = what;
  state.shapes.push(sh);
}

/** The demo scene with the Hunt's mark about the knight's place, and the shapes that are not of the row. */
function begin(name: (typeof PHASE_1_WINDOWS)[number]): { state: State; model: SceneModel } {
  const dev = demoScene(aspectOf(name), undefined, ZOOM_NONE);
  const state = dev.state;
  const { x, y } = state.rider.pos;
  state.shapes = [];
  laid(state, ID.mark, theWildHunt.id, { kind: 'circle', x, y, r: R }, HUNT_MARK);
  // RED CONTROLS: the falcon's dive, a circle of the look that says no word; a circle of the look with another
  // word; another weapon's circle with the word. And the Pyre Nova's ring, of the same place with no word.
  laid(state, ID.dive, theWildHunt.id, { kind: 'circle', x, y, r: R });
  laid(state, ID.otherWord, theWildHunt.id, { kind: 'circle', x, y, r: R }, OTHER_WORD);
  laid(state, ID.otherWeapon, state.meta.start.loadout.starter, { kind: 'circle', x, y, r: R }, HUNT_MARK);
  laid(state, ID.pyre, pyreNova.id, { kind: 'ring', x, y, rInner: R, rOuter: R * 2 });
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
  // tests/scenes/level/pyre-ring-over.test.ts reads it).
  expect(list.filter((it) => it.kind === 'shape' && it.over !== true).map((it) => it.id).sort(), where).toEqual(Object.values(ID).sort());
  for (const id of [ID.mark, ID.pyre]) {
    const at = shapeAt(list, id);
    expect(at, `${where}: shape ${id} under the knight`).toBeLessThan(knight);
    for (const kind of OVER_IT) for (const it of list.filter((i) => i.kind === kind)) expect(list.indexOf(it), `${where}: shape ${id} under ${kind} ${it.id}`).toBeGreaterThan(at);
    for (const kind of UNDER_IT) for (const it of list.filter((i) => i.kind === kind)) expect(list.indexOf(it), `${where}: shape ${id} over ${kind} ${it.id}`).toBeLessThan(at);
  }
  // The item says the word as the rules said it.
  expect(list[shapeAt(list, ID.mark)]!.what, where).toBe(HUNT_MARK);
  // RED CONTROL: what is not of the row stays where it was, over the knight.
  for (const id of [ID.dive, ID.otherWord, ID.otherWeapon]) expect(shapeAt(list, id), `${where}: shape ${id} over the knight`).toBeGreaterThan(knight);
}

describe('the Wild Hunt\'s mark is listed on the ground under the danger marks', () => {
  it('names the one row with a word: the Hunt\'s look by the rules\' own id, the kind of a circle, the word of the mark', () => {
    expect(HUNT_LOOK).toBe(theWildHunt.id);
    expect(SHAPES_UNDER_THE_MARKS_BY_WORD.map(([look, shape, what]) => `${look} ${shape} ${what}`)).toEqual([`${theWildHunt.id} circle ${HUNT_MARK}`]);
    expect(isShapeUnderTheMarks(theWildHunt.id, 'circle', HUNT_MARK)).toBe(true);
    // The look's circle with no word (the falcon's dive) and with another word is not of the row, nor another kind with the word, nor another look.
    expect(isShapeUnderTheMarks(theWildHunt.id, 'circle')).toBe(false);
    expect(isShapeUnderTheMarks(theWildHunt.id, 'circle', OTHER_WORD)).toBe(false);
    expect(isShapeUnderTheMarks(theWildHunt.id, 'ring', HUNT_MARK)).toBe(false);
    expect(isShapeUnderTheMarks(GROUND_SHAPE_LOOKS[0]!, 'circle', HUNT_MARK)).toBe(false);
    // The Pyre Nova's row reads no word: its ring is of the place whatever it says.
    expect(isShapeUnderTheMarks(pyreNova.id, 'ring')).toBe(true);
    expect(isShapeUnderTheMarks(pyreNova.id, 'ring', OTHER_WORD)).toBe(true);
    // A shape is of one place of the list and no other.
    for (const [look, shape] of SHAPES_UNDER_THE_MARKS_BY_WORD) {
      expect(GROUND_SHAPE_LOOKS, look).not.toContain(look);
      expect(isShapeUnderTheKnight(look, shape), look).toBe(false);
    }
  }, ORDER_TEST_MS);

  it('lists it LIVE over the floor and under every danger mark, every body and the knight; the dive and every other shape stay (RED CONTROL), in every window of Phase 1', () => {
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
