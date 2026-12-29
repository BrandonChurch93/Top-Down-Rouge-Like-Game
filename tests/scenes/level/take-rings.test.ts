// Two orders of the lead's mail of Dec 4, 2026, 2:15 AM MT, on the rings of the scene's own marks:
// (2) "THE RINGS gem AND pickup ARE LISTED UNDER THE KNIGHT AND OVER THE ENEMIES ... the other rings stay as
//     listed": a take's glint no longer lies on the horse's body; it lies over every enemy and its marks.
// (1) "THE CHEST'S RING ALONE LIVES LONGER ... the number is yours, 39 if you see no harm": it lives a
//     burst's life and a ring's life, by the scene's own names (standin-style.ts, LIFE_S), so that it stands
//     a whole ring's life clear of the burst of the death that dropped it.
// (3) The lead's ruling of Dec 6, 2026, 1:12 AM MT, on the effects' painter's ask: "THE RING UNDER THE BODIES
//     ... the ring is an item on the ground under every body and above the floor; a danger mark is never
//     covered by it (it lies under every hazard's fill, as the War Banner's rally does)": the Level Up ring.
// Every length is read by its name; the state is the scene's demo state. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { ticksOf } from '../../../src/sim/contract/index';
import type { SimEvent, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { CHEST_SOURCES, RINGS_OF_A_TAKE, RINGS_UNDER_THE_MARKS, RING_LOOKS, RING_REVIVE, RING_REVIVE_FLOOR, isKnight } from '../../../src/scenes/level/kinds';
import type { DrawItem, ItemKind } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { LIFE_S } from '../../../src/scenes/level/standin-style';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** Places a picture is asked at between two ticks: no number of the game. */
const ALPHAS = [0, 0.5, 1] as const;
/** The two rings of a take, and the rings that stay over the knight. */
const TAKEN = RINGS_OF_A_TAKE;
const OVER_HIM = ['heal', 'chest', RING_REVIVE] as const;
/** The rings on the ground under the marks: the Level Up ring (the lead's ruling of Dec 6, 2026, 1:12 AM MT). */
const UNDER_MARKS = RINGS_UNDER_THE_MARKS;
/** What such a ring lies under: every mark's fill and line, every loose thing, every body and what it carries, the knight and his weapons' shapes. */
const OVER_THE_GROUND_RING: readonly ItemKind[] = ['hazard', 'warning', 'gem', 'coin', 'pickup', 'chest', 'enemy', 'status', 'swing', 'health', 'rider', 'shot', 'shape'];
/** What a take's ring lies over: every body and the marks a body carries. */
const UNDER_A_TAKE: readonly ItemKind[] = ['gem', 'coin', 'pickup', 'chest', 'enemy', 'status', 'swing', 'health'];
const RING_TICKS = ticksOf(LIFE_S.ring);
const CHEST_TICKS = ticksOf(LIFE_S.burst) + ticksOf(LIFE_S.ring);
/** A made-up run that reads no file: the machine's time for it (the lead's rule of Dec 4, 2026, 1:22 AM MT). No number of the game. */
const RINGS_TEST_MS = 60_000;

/** Every ring the scene makes, at this tick: a gem and a thing taken, a heal, a level, a chest dropped, a rise. */
function events(state: State): SimEvent[] {
  const tick = state.clock.tick;
  const pos = { ...state.rider.pos };
  return [
    { type: 'pickupCollected', tick, kind: 'gem', amount: 1, pos },
    { type: 'pickupCollected', tick, kind: 'coin', amount: 1, pos },
    { type: 'riderHealed', tick, amount: 1, source: 'a test' },
    { type: 'levelEarned', tick, level: tick },
    { type: 'chestDropped', tick, id: 1, source: CHEST_SOURCES[0], pos },
    { type: 'revived', tick },
  ];
}
function begin(name: (typeof PHASE_1_WINDOWS)[number]): { state: State; model: SceneModel } {
  const dev = demoScene(aspectOf(name));
  const model = new SceneModel();
  model.tick(dev.state, [...dev.events, ...events(dev.state)]);
  return { state: dev.state, model };
}
const ringsOf = (list: DrawItem[], look: string): DrawItem[] => list.filter((it) => it.kind === 'ring' && it.look === look);

it('keeps the Stillwater Phial burst distinct from a coin taken on the same tick', () => {
  const { state } = demoScene(aspectOf(PHASE_1_WINDOWS[0]!));
  const model = new SceneModel();
  const take = { type: 'pickupCollected', tick: state.clock.tick, amount: 1, pos: { ...state.rider.pos } } as const;
  model.tick(state, [{ ...take, kind: 'phial' }, { ...take, kind: 'coin' }]);
  const pickups = ringsOf(copy(model.list(state, 0)), 'pickup');
  expect(pickups).toHaveLength(2);
  expect(pickups.filter(p => p.form === 'phial')).toHaveLength(1);
});

describe('the rings of a take, and the chest\'s ring', () => {
  it('names every ring asked here among the ring\'s looks, and asks all of them', () => {
    for (const look of [...TAKEN, ...OVER_HIM, ...UNDER_MARKS, RING_REVIVE_FLOOR]) expect(RING_LOOKS, look).toContain(look);
    expect([...RINGS_OF_A_TAKE].sort()).toEqual(['gem', 'pickup']);
    expect([...UNDER_MARKS]).toEqual(['level']);
    expect([...TAKEN, ...OVER_HIM, ...UNDER_MARKS, RING_REVIVE_FLOOR].sort()).toEqual([...RING_LOOKS].sort());
  }, RINGS_TEST_MS);

  it('lists the rings gem and pickup under the knight and over every enemy and its marks; the Level Up ring on the ground under every mark and every body; the other rings stay over him (RED CONTROL), the floor\'s under all, in every window of Phase 1', () => {
    for (const name of PHASE_1_WINDOWS) {
      const { state, model } = begin(name);
      for (const alpha of ALPHAS) {
        const list = copy(model.list(state, alpha));
        const where = `${name}, alpha ${alpha}`;
        const knight = list.findIndex(isKnight);
        expect(knight, where).toBeGreaterThanOrEqual(0);
        // The picture is a full one: bodies, a health mark, loose things.
        for (const kind of ['enemy', 'health', 'gem'] as const) expect(list.some((it) => it.kind === kind), `${where}: ${kind}`).toBe(true);
        for (const look of TAKEN) {
          const rings = ringsOf(list, look);
          expect(rings.length, `${where}: ${look}`).toBe(1);
          const at = list.indexOf(rings[0]!);
          expect(at, `${where}: ${look} under the knight`).toBeLessThan(knight);
          for (const kind of UNDER_A_TAKE) for (const it of list.filter((i) => i.kind === kind)) {
            // The striking part of a body that winds up is laid over the knight (model.ts): it is no body under him.
            if (it.windPart === true) continue;
            expect(list.indexOf(it), `${where}: ${look} over ${kind} ${it.id}`).toBeLessThan(at);
          }
        }
        // RED CONTROL: the rings that are not of a take stay where they were, over the knight.
        for (const look of OVER_HIM) {
          const rings = ringsOf(list, look);
          expect(rings.length, `${where}: ${look}`).toBe(1);
          expect(list.indexOf(rings[0]!), `${where}: ${look} over the knight`).toBeGreaterThan(knight);
        }
        // The Level Up ring: one item, over the floor, under every hazard's fill and every warning, every
        // loose thing, every body and the knight. The picture holds marks of both kinds.
        for (const kind of ['hazard', 'warning'] as const) expect(list.some((it) => it.kind === kind), `${where}: ${kind}`).toBe(true);
        for (const look of UNDER_MARKS) {
          const rings = ringsOf(list, look);
          expect(rings.length, `${where}: ${look}`).toBe(1);
          const at = list.indexOf(rings[0]!);
          const floors = list.filter((i) => i.kind === 'ground');
          expect(floors.length, where).toBeGreaterThan(0);
          for (const it of floors) expect(list.indexOf(it), `${where}: ${look} over the floor`).toBeLessThan(at);
          for (const kind of OVER_THE_GROUND_RING) for (const it of list.filter((i) => i.kind === kind)) {
            expect(list.indexOf(it), `${where}: ${look} under ${kind} ${it.id}`).toBeGreaterThan(at);
          }
          // It follows the knight still, as it did: at his shown place.
          expect([rings[0]!.x, rings[0]!.y], `${where}: ${look} at the knight`).toEqual([list[knight]!.x, list[knight]!.y]);
        }
        // And the floor's paint of a rise stays under every body.
        const floor = list.indexOf(ringsOf(list, RING_REVIVE_FLOOR)[0]!);
        for (const it of list.filter((i) => i.kind === 'enemy')) expect(list.indexOf(it), where).toBeGreaterThan(floor);
        // No ring is listed twice: one item a mark.
        const ids = list.filter((it) => it.kind === 'ring').map((it) => it.id);
        expect(new Set(ids).size, where).toBe(ids.length);
      }
    }
  }, RINGS_TEST_MS);

  it('gives the chest\'s ring a burst\'s life and a ring\'s life, and every other ring a ring\'s life: there to its last tick and no longer, its t its age over its own life', () => {
    expect(CHEST_TICKS).toBeGreaterThan(RING_TICKS);
    const { state, model } = begin(PHASE_1_WINDOWS[0]);
    for (let n = 0; n <= CHEST_TICKS; n++) {
      const list = copy(model.list(state, 0));
      const chest = ringsOf(list, 'chest');
      expect(chest.length, `the chest's ring, ${n} ticks old`).toBe(n < CHEST_TICKS ? 1 : 0);
      if (n < CHEST_TICKS) expect(chest[0]!.t, `the chest's ring, ${n} ticks old`).toBeCloseTo(n / CHEST_TICKS, 12);
      // RED CONTROL: the others keep the ring's one life.
      for (const look of [...TAKEN, 'heal', 'level', RING_REVIVE, RING_REVIVE_FLOOR]) {
        const rings = ringsOf(list, look);
        expect(rings.length, `${look}, ${n} ticks old`).toBe(n < RING_TICKS ? 1 : 0);
        if (n < RING_TICKS) expect(rings[0]!.t, `${look}, ${n} ticks old`).toBeCloseTo(n / RING_TICKS, 12);
      }
      state.clock.tick++;
      state.run.gateTick++;
      model.tick(state, []);
    }
  }, RINGS_TEST_MS);
});
