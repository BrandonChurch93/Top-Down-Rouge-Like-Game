// kit/REQUESTS.md R124 (the lead's order of Dec 4, 2026, 5:29 PM MT and its ruling of 5:34 PM MT): "THE
// KNIGHT'S PICTURE IS DRAWN OVER HIS OWN STEEL PULSE AND HIS OWN FROST BREATH ... the pulse's circle (the look
// of mutation_steel that the painter steelPulse draws) and the breath's sector (mutation_frost, frostBreath)
// are listed in the pass that ... already holds for the rings of a take: under the knight and over every
// enemy and its marks, after the bodies and their health marks, before the rider's item; live and kept
// alike." "NOT in the row: any other look of his weapons." The pulse's CAPSULE (the bundle of a pushed body)
// is not in this pass (the ruling's point 2).
// The state is the scene's demo state with shapes laid by hand; every length is the knight's radius or a
// named time. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/index';
import type { AnyShape, State, WeaponShape } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { CHARGE_LOOK, GROUND_SHAPE_LOOKS, HORN_LOOK, LANCE_LOOK, RINGS_OF_A_TAKE, SHAPES_UNDER_THE_KNIGHT, isKnight, isShapeUnderTheKnight, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem, ItemKind } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy, firsts } from './run';

/** Places a picture is asked at between two ticks: no number of the game. */
const ALPHAS = [0, 0.5, 1] as const;
/** What the pulse and the breath lie over: every body and the marks a body carries. */
const UNDER_THEM: readonly ItemKind[] = ['gem', 'coin', 'pickup', 'chest', 'enemy', 'status', 'swing', 'health'];
const R = riderRadius();
const STEEL = 'mutation_steel';
const FROST = 'mutation_frost';
/** The Blight Curse's name, and so the look of its thread (src/sim/weapons/blight_curse.ts). */
const CURSE = 'blight_curse';
/** The pairs of the effects' painter's sweep (his mails of Dec 10, 2026, 3:40 AM, 4:27 AM, 6:08 AM and 7:07 AM MT; sweep-under.test.ts), each a weapon's name and the kind of its shape. */
const SWEEP = ['saints_ray box', 'cathedral_of_dawn box', 'spiked_flail circle', 'comet_flail circle', 'fireball circle', 'thunder_bell circle', 'mutation_storm circle'] as const;
/** The Rune Stones' stone in flight, its weapon's name and the kind of its shape (row O2865 of work/OWED.md; stone-under-knight.test.ts). */
const STONES = 'rune_stones circle';
/** A made-up run that reads no file: the machine's time for it (the lead's rule of Dec 4, 2026, 1:22 AM MT). No number of the game. */
const ORDER_TEST_MS = 60_000;

/** The ids of the shapes laid here, by what each is. */
const ID = { pulse: 1, breath: 2, bundle: 3, frostCircle: 4, starter: 5, ground: 6 } as const;
const UNDER_HIM = [ID.pulse, ID.breath] as const;

function laid(state: State, id: number, weapon: string, shape: AnyShape): void {
  const tick = state.clock.tick;
  const sh: WeaponShape = { id, slot: 0, weapon, form: 'base', from: tick, until: tick + ticksOf(settingNumber('arrival_grace_s')), phase: 'live', shape };
  state.shapes.push(sh);
}

/** The demo scene with the pulse's circle, the breath's sector, the pulse's capsule, and three shapes that are not of the row. */
function begin(name: (typeof PHASE_1_WINDOWS)[number]): { state: State; model: SceneModel } {
  const dev = demoScene(aspectOf(name));
  const state = dev.state;
  const { x, y } = state.rider.pos;
  state.shapes = [];
  laid(state, ID.pulse, STEEL, { kind: 'circle', x, y, r: R * 2 });
  // A made-up opening: no number of the game.
  laid(state, ID.breath, FROST, { kind: 'sector', x, y, rInner: 0, rOuter: R * 2, dir: 0, halfAngle: Math.PI / 4 });
  laid(state, ID.bundle, STEEL, { kind: 'capsule', x0: x, y0: y, x1: x + R * 2, y1: y, r: R });
  laid(state, ID.frostCircle, FROST, { kind: 'circle', x, y, r: R });
  laid(state, ID.starter, state.meta.start.loadout.starter, { kind: 'circle', x, y, r: R });
  laid(state, ID.ground, GROUND_SHAPE_LOOKS[0]!, { kind: 'circle', x, y, r: R });
  const model = new SceneModel();
  // A gem taken at this tick: a ring of a take stands in the same pass.
  model.tick(state, [...dev.events, { type: 'pickupCollected', tick: state.clock.tick, kind: 'gem', amount: 1, pos: { x, y } }]);
  return { state, model };
}

const shapeAt = (list: DrawItem[], id: number): number => list.findIndex((it) => it.kind === 'shape' && it.id === id);

/** The order's terms on one picture's list. */
function held(list: DrawItem[], where: string): void {
  const knight = list.findIndex(isKnight);
  expect(knight, where).toBeGreaterThanOrEqual(0);
  // The picture is a full one: bodies, a health mark, loose things.
  for (const kind of ['enemy', 'health', 'gem'] as const) expect(list.some((it) => it.kind === kind), `${where}: ${kind}`).toBe(true);
  // Every shape laid is listed, each once.
  const shapes = list.filter((it) => it.kind === 'shape').map((it) => it.id).sort();
  expect(shapes, where).toEqual(Object.values(ID).sort());
  for (const id of UNDER_HIM) {
    const at = shapeAt(list, id);
    expect(at, `${where}: shape ${id} under the knight`).toBeLessThan(knight);
    for (const kind of UNDER_THEM) for (const it of list.filter((i) => i.kind === kind)) {
      // The striking part of a body that winds up is laid over the knight (model.ts): it is no body under him.
      if (it.windPart === true) continue;
      expect(list.indexOf(it), `${where}: shape ${id} over ${kind} ${it.id}`).toBeLessThan(at);
    }
  }
  // RED CONTROL: what is not of the row stays where it was. The pulse's capsule, the frost line's circle and a
  // weapon's shape over the knight; a ground look under every enemy.
  for (const id of [ID.bundle, ID.frostCircle, ID.starter]) expect(shapeAt(list, id), `${where}: shape ${id} over the knight`).toBeGreaterThan(knight);
  const ground = shapeAt(list, ID.ground);
  for (const it of list.filter((i) => i.kind === 'enemy')) expect(list.indexOf(it), `${where}: the ground look under enemy ${it.id}`).toBeGreaterThan(ground);
}

describe('the pulse\'s circle and the breath\'s sector are listed under the knight (R124)', () => {
  it('names the two looks of the row with their shapes, and with them the beams of the Lance and of the Charge (the lead\'s order of Dec 5, 2026, 10:01 PM MT) and the Frost Horn\'s cone (its ruling of 11:55 PM MT) and the Blight Curse\'s thread (the effects\' painter\'s ask of Dec 10, 2026, 2:28 AM MT; curse-thread-under.test.ts) and the five pairs of his sweep (his mails of 3:40 AM and 4:27 AM MT; sweep-under.test.ts) and the Rune Stones\' stone (row O2865; stone-under-knight.test.ts) alone (aim-way.test.ts)', () => {
    expect(SHAPES_UNDER_THE_KNIGHT.map(([look, shape]) => `${look} ${shape}`).sort()).toEqual([`${FROST} sector`, `${STEEL} circle`, `${LANCE_LOOK} capsule`, `${CHARGE_LOOK} capsule`, `${HORN_LOOK} sector`, `${CURSE} capsule`, ...SWEEP, STONES].sort());
    expect(isShapeUnderTheKnight(STEEL, 'circle')).toBe(true);
    expect(isShapeUnderTheKnight(FROST, 'sector')).toBe(true);
    // The pulse's capsule is not of the row (the lead's ruling of 5:34 PM MT, point 2); nor any other look.
    expect(isShapeUnderTheKnight(STEEL, 'capsule')).toBe(false);
    expect(isShapeUnderTheKnight(FROST, 'circle')).toBe(false);
    for (const look of GROUND_SHAPE_LOOKS) for (const shape of ['circle', 'sector'] as const) expect(isShapeUnderTheKnight(look, shape), look).toBe(false);
  }, ORDER_TEST_MS);

  it('lists them LIVE under the knight and over every enemy and its marks, with the rings of a take; every other shape stays (RED CONTROL), in every window of Phase 1', () => {
    for (const name of PHASE_1_WINDOWS) {
      const { state, model } = begin(name);
      for (const alpha of ALPHAS) {
        // Each thing's first listing: the Lance's lane is listed once more as its reach (lance-band-ground.test.ts).
        const list = firsts(copy(model.list(state, alpha)));
        const where = `${name}, alpha ${alpha}`;
        held(list, where);
        // No shape of these is kept yet: each is of the rules' list.
        for (const it of list) if (it.kind === 'shape') expect(it.keptUntil, where).toBeUndefined();
        // The ring of the take is in the same pass: under the knight too, over the pulse and the breath.
        const ring = list.findIndex((it) => it.kind === 'ring' && it.look === RINGS_OF_A_TAKE[0]);
        expect(ring, where).toBeGreaterThanOrEqual(0);
        expect(ring, where).toBeLessThan(list.findIndex(isKnight));
        for (const id of UNDER_HIM) expect(shapeAt(list, id), `${where}: the take's ring over shape ${id}`).toBeLessThan(ring);
      }
    }
  }, ORDER_TEST_MS);

  it('lists them KEPT in the same place: on the tick after they left the rules\' list', () => {
    for (const name of PHASE_1_WINDOWS) {
      const { state, model } = begin(name);
      state.shapes = [];
      state.clock.tick++;
      state.run.gateTick++;
      model.tick(state, []);
      for (const alpha of ALPHAS) {
        // Each thing's first listing: the Lance's lane is listed once more as its reach (lance-band-ground.test.ts).
        const list = firsts(copy(model.list(state, alpha)));
        const where = `${name}, kept, alpha ${alpha}`;
        held(list, where);
        for (const it of list) if (it.kind === 'shape') expect(it.keptUntil, where).toBeGreaterThanOrEqual(state.clock.tick);
      }
    }
  }, ORDER_TEST_MS);
});
