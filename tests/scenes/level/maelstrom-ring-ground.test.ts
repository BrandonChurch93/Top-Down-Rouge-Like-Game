// The Frostfire Maelstrom's rings lie ON THE GROUND UNDER THE DANGER MARKS, where the Pyre Nova's own ring lies
// (the keeper's row O2692; the lead's sc172 of Dec 10, 2026, 7:54 AM MT, on a finding of the effects' painter:
// "the pair frostfire_maelstrom with its ring joins SHAPES_UNDER_THE_MARKS, where the own ring of the Pyre Nova
// lies (BALANCE-weapons.md l.1114, read by me); the circle of the shatter stays over the foe. Today a young ring
// is drawn over the knight and hides his horse"). MEASURED by the painter on his sheet of 9d6bd0ab, four
// windows: the young ring, ice then fire, lies over the knight's horse and legs.
// RED before the row: the rings were listed with every other shape of his weapons, over the bodies, the knight
// and the marks.
// The state is the scene's demo state with shapes laid by hand, as in pyre-ring-ground.test.ts; every length is
// the knight's radius or a named time. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, ticksOf } from '../../../src/sim/contract/index';
import type { AnyShape, State, WeaponShape } from '../../../src/sim/contract/index';
import { frostfireMaelstrom } from '../../../src/sim/weapons/frostfire_maelstrom';
import { pyreNova } from '../../../src/sim/weapons/pyre_nova';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { GROUND_SHAPE_LOOKS, MAELSTROM_LOOK, SHAPES_UNDER_THE_KNIGHT, SHAPES_UNDER_THE_MARKS, isKnight, isShapeUnderTheKnight, isShapeUnderTheMarks, riderRadius } from '../../../src/scenes/level/kinds';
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

/** The ids of the shapes laid here, by what each is: the two rings of the rules (their words `ice` and `fire`), and three that are not of the row. */
const ID = { ring: 1, otherRing: 2, disc: 3, ground: 4, fire: 5 } as const;
/** The rings of the row, by their ids. */
const RINGS = [ID.ring, ID.fire] as const;

function laid(state: State, id: number, weapon: string, shape: AnyShape, what?: string): void {
  const tick = state.clock.tick;
  const sh: WeaponShape = { id, slot: 0, weapon, form: 'fusion', from: tick, until: tick + ticksOf(settingNumber('arrival_grace_s')), phase: 'live', shape };
  if (what !== undefined) sh.what = what;
  state.shapes.push(sh);
}

/** The demo scene with the Maelstrom's two rings about the knight, an ice ring and a fire ring, and three shapes that are not of the row. */
function begin(name: (typeof PHASE_1_WINDOWS)[number]): { state: State; model: SceneModel } {
  const dev = demoScene(aspectOf(name), undefined, ZOOM_NONE);
  const state = dev.state;
  const { x, y } = state.rider.pos;
  state.shapes = [];
  laid(state, ID.ring, frostfireMaelstrom.id, { kind: 'ring', x, y, rInner: R, rOuter: R * 2 }, 'ice');
  laid(state, ID.fire, frostfireMaelstrom.id, { kind: 'ring', x, y, rInner: R * 2, rOuter: R * 3 }, 'fire');
  // RED CONTROLS: a ring of another weapon; a shape of the Maelstrom's look that is no ring (its tell's circle,
  // the kind the shatter's item bears too); a ground look.
  laid(state, ID.otherRing, state.meta.start.loadout.starter, { kind: 'ring', x, y, rInner: R, rOuter: R * 2 });
  laid(state, ID.disc, frostfireMaelstrom.id, { kind: 'circle', x, y, r: R });
  laid(state, ID.ground, GROUND_SHAPE_LOOKS[0]!, { kind: 'circle', x, y, r: R });
  const model = new SceneModel();
  model.tick(state, dev.events);
  return { state, model };
}

const shapeAt = (list: DrawItem[], id: number): number => list.findIndex((it) => it.kind === 'shape' && it.id === id);

/** The row's terms on one picture's list. */
function held(list: DrawItem[], where: string): void {
  const knight = list.findIndex(isKnight);
  expect(knight, where).toBeGreaterThanOrEqual(0);
  // The picture is a full one: the floor, a danger mark, bodies, a health mark, loose things.
  for (const kind of ['ground', 'hazard', 'enemy', 'health', 'gem'] as const) expect(list.some((it) => it.kind === kind), `${where}: ${kind}`).toBe(true);
  // Every shape laid is listed, each once.
  expect(list.filter((it) => it.kind === 'shape').map((it) => it.id).sort(), where).toEqual(Object.values(ID).sort());
  for (const ring of RINGS) {
    const at = shapeAt(list, ring);
    expect(at, `${where}: ring ${ring} under the knight`).toBeLessThan(knight);
    for (const kind of OVER_IT) for (const it of list.filter((i) => i.kind === kind)) expect(list.indexOf(it), `${where}: ring ${ring} under ${kind} ${it.id}`).toBeGreaterThan(at);
    for (const kind of UNDER_IT) for (const it of list.filter((i) => i.kind === kind)) expect(list.indexOf(it), `${where}: ring ${ring} over ${kind} ${it.id}`).toBeLessThan(at);
  }
  // RED CONTROL: what is not of the row stays where it was. Another weapon's ring and the look's own circle over
  // the knight ("the circle of the shatter stays over the foe"); a ground look over the marks and under every enemy.
  for (const id of [ID.otherRing, ID.disc]) expect(shapeAt(list, id), `${where}: shape ${id} over the knight`).toBeGreaterThan(knight);
  const ground = shapeAt(list, ID.ground);
  for (const it of list.filter((i) => i.kind === 'hazard' && i.line !== true)) expect(list.indexOf(it), `${where}: the ground look over mark ${it.id}`).toBeLessThan(ground);
  for (const it of list.filter((i) => i.kind === 'enemy')) expect(list.indexOf(it), `${where}: the ground look under enemy ${it.id}`).toBeGreaterThan(ground);
}

describe('the Frostfire Maelstrom\'s rings are listed on the ground under the danger marks', () => {
  it('names the row beside the Pyre Nova\'s, the Maelstrom\'s look by the rules\' own id with the kind of a ring, and no look of another list', () => {
    expect(MAELSTROM_LOOK).toBe(frostfireMaelstrom.id);
    expect(SHAPES_UNDER_THE_MARKS.map(([look, shape]) => `${look} ${shape}`)).toEqual([`${pyreNova.id} ring`, `${frostfireMaelstrom.id} ring`]);
    expect(isShapeUnderTheMarks(frostfireMaelstrom.id, 'ring')).toBe(true);
    // The look with another kind is not of the row: its tell's circle and the shatter's.
    expect(isShapeUnderTheMarks(frostfireMaelstrom.id, 'circle')).toBe(false);
    // A shape is of one place of the list and no other: the row is on neither of the other lists.
    expect(GROUND_SHAPE_LOOKS).not.toContain(frostfireMaelstrom.id);
    expect(isShapeUnderTheKnight(frostfireMaelstrom.id, 'ring')).toBe(false);
    for (const [look, shape] of SHAPES_UNDER_THE_KNIGHT) expect(isShapeUnderTheMarks(look, shape), look).toBe(false);
  }, ORDER_TEST_MS);

  it('lists both LIVE over the floor and under every danger mark, every body and the knight; every other shape stays (RED CONTROL), in every window of Phase 1', () => {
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

  it('lists both KEPT in the same place: on the tick after they left the rules\' list', () => {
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
