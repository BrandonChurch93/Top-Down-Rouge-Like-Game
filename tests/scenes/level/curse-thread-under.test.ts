// The effects' painter's ask of Dec 10, 2026, 2:28 AM MT (seen by him in the built game, LA1.1, the computer):
// "the Blight Curse's thread is drawn through the knight whenever the foe it strikes stands up the screen from
// him. The rules root the capsule at his place on the ground; your scene lists it over every body; so the vine
// runs from the hooves across horse and rider." His pick, taken (Rule 24, the order of the scene's own list):
// the pair of the curse's look and its capsule joins the shapes under the knight (kinds.ts,
// SHAPES_UNDER_THE_KNIGHT; R124, where the Lance's and the Charge's lanes and the Horn's cone stand for the
// same reason): under the knight, over every enemy and its marks; a jump from foe to foe and a return too.
// The state is the scene's demo state with the threads laid by hand as the weapon lays them
// (src/sim/weapons/blight_curse.ts, thread; src/sim/weapons/frame.ts, flash). No number of the game is typed.
import { describe, expect, it } from 'vitest';
import type { AnyShape, State, WeaponShape } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { SHAPES_UNDER_THE_KNIGHT, isKnight, isShapeUnderTheKnight, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem, ItemKind } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy, firsts } from './run';

/** Places a picture is asked at between two ticks: no number of the game. */
const ALPHAS = [0, 0.5, 1] as const;
/** What a thread stays over: every body and the marks a body carries (under-knight-shapes.test.ts). */
const UNDER_THEM: readonly ItemKind[] = ['gem', 'coin', 'pickup', 'chest', 'enemy', 'status', 'swing', 'health'];
const R = riderRadius();
/** The weapon's name, and so the look of its shapes (src/sim/weapons/blight_curse.ts). */
const CURSE = 'blight_curse';
/** The look of a shape that stays over the knight: the pulse's capsule (under-knight-shapes.test.ts). */
const STEEL = 'mutation_steel';
/** A made-up run that reads no file: the machine's time for it (the lead's rule of Dec 4, 2026, 1:22 AM MT). No number of the game. */
const ORDER_TEST_MS = 60_000;

/** The ids of the shapes laid here, by what each is. */
const ID = { first: 1, jump: 2, back: 3, circle: 4, bundle: 5 } as const;
const UNDER_HIM = [ID.first, ID.jump, ID.back] as const;

/** A shape as a weapon's flash lays it (frame.ts, flash): live on this tick alone, shown. */
function flashed(state: State, id: number, weapon: string, shape: AnyShape): void {
  const tick = state.clock.tick;
  const sh: WeaponShape = { id, slot: 0, weapon, form: 'base', from: tick, until: tick, phase: 'live', show: true, shape };
  state.shapes.push(sh);
}

/**
 * The demo scene with a cast's first thread (from the knight's place on the ground to a foe moved up the
 * screen from him), a jump (from that foe to the next), a return (both ends on the one body), and two shapes
 * that are not of the row.
 */
function begin(name: (typeof PHASE_1_WINDOWS)[number]): { state: State; model: SceneModel } {
  const dev = demoScene(aspectOf(name));
  const state = dev.state;
  const { x, y } = state.rider.pos;
  const [a, b] = state.enemies.filter((e) => !e.gone && e.hp > 0);
  expect(a).toBeDefined();
  expect(b).toBeDefined();
  // Up the screen from him, on his own column: the thread crosses his whole picture.
  a!.pos = { x, y: y - R * 4 };
  state.shapes = [];
  flashed(state, ID.first, CURSE, { kind: 'capsule', x0: x, y0: y, x1: a!.pos.x, y1: a!.pos.y, r: 0 });
  flashed(state, ID.jump, CURSE, { kind: 'capsule', x0: a!.pos.x, y0: a!.pos.y, x1: b!.pos.x, y1: b!.pos.y, r: 0 });
  flashed(state, ID.back, CURSE, { kind: 'capsule', x0: a!.pos.x, y0: a!.pos.y, x1: a!.pos.x, y1: a!.pos.y, r: 0 });
  flashed(state, ID.circle, CURSE, { kind: 'circle', x, y, r: R });
  flashed(state, ID.bundle, STEEL, { kind: 'capsule', x0: x, y0: y, x1: x + R * 2, y1: y, r: R });
  const model = new SceneModel();
  model.tick(state, dev.events);
  return { state, model };
}

const shapeAt = (list: DrawItem[], id: number): number => list.findIndex((it) => it.kind === 'shape' && it.id === id);

/** The order's terms on one picture's list. */
function held(list: DrawItem[], where: string): void {
  const knight = list.findIndex(isKnight);
  expect(knight, where).toBeGreaterThanOrEqual(0);
  expect(list.some((it) => it.kind === 'enemy'), where).toBe(true);
  // Every shape laid is listed.
  for (const id of Object.values(ID)) expect(shapeAt(list, id), `${where}: shape ${id}`).toBeGreaterThanOrEqual(0);
  for (const id of UNDER_HIM) {
    const at = shapeAt(list, id);
    expect(at, `${where}: thread ${id} under the knight`).toBeLessThan(knight);
    for (const kind of UNDER_THEM) for (const it of list.filter((i) => i.kind === kind)) {
      // The striking part of a body that winds up is laid over the knight (model.ts): it is no body under him.
      if (it.windPart === true) continue;
      expect(list.indexOf(it), `${where}: thread ${id} over ${kind} ${it.id}`).toBeLessThan(at);
    }
  }
  // RED CONTROL: what is not of the row stays over him: the curse's look in another kind of shape, another look's capsule.
  for (const id of [ID.circle, ID.bundle]) expect(shapeAt(list, id), `${where}: shape ${id} over the knight`).toBeGreaterThan(knight);
}

describe('the Blight Curse\'s thread is listed under the knight (the effects\' painter\'s ask of Dec 10, 2026, 2:28 AM MT)', () => {
  it('names the pair: the curse\'s look with its capsule, and with no other kind of shape', () => {
    expect(SHAPES_UNDER_THE_KNIGHT.some(([look, shape]) => look === CURSE && shape === 'capsule')).toBe(true);
    expect(isShapeUnderTheKnight(CURSE, 'capsule')).toBe(true);
    expect(isShapeUnderTheKnight(CURSE, 'circle')).toBe(false);
    expect(isShapeUnderTheKnight(CURSE, 'sector')).toBe(false);
  }, ORDER_TEST_MS);

  it('lists a cast\'s first thread, a jump and a return LIVE under the knight and over every enemy and its marks; every other shape stays (RED CONTROL), in every window of Phase 1', () => {
    for (const name of PHASE_1_WINDOWS) {
      const { state, model } = begin(name);
      for (const alpha of ALPHAS) held(firsts(copy(model.list(state, alpha))), `${name}, alpha ${alpha}`);
    }
  }, ORDER_TEST_MS);

  it('lists them in the same place while the scene keeps them: on the tick after they left the rules\' list', () => {
    for (const name of PHASE_1_WINDOWS) {
      const { state, model } = begin(name);
      state.shapes = [];
      state.clock.tick++;
      state.run.gateTick++;
      model.tick(state, []);
      for (const alpha of ALPHAS) {
        const list = firsts(copy(model.list(state, alpha)));
        const where = `${name}, kept, alpha ${alpha}`;
        // Where the scene still lists a thread it lists it under him; a thing it lists no more proves nothing.
        const kept = UNDER_HIM.filter((id) => shapeAt(list, id) >= 0);
        expect(kept.length, where).toBe(UNDER_HIM.length);
        held(list, where);
      }
    }
  }, ORDER_TEST_MS);
});
