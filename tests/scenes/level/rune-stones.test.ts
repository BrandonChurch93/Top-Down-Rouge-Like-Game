// THE RUNE STONES' TWO LINES (the effects' painter's ask of Dec 6, 2026, 2:47 AM MT; the scene's order by the
// lead's mail of 3:15 AM MT; kinds.ts, RING_STONE_BOUNCE):
// (A) the rules' event `weaponFired` of the weapon `rune_stones` with the beat `bounce` makes one item `ring`
//     of the look `stoneBounce` at the event's place, listed for the scene's spark life and no longer;
// (B) a weapon's shape with `flight` whose shape is a circle says the way of its last step in `angle`
//     (atan2(dy, dx)) and the step's length in L in `size2`; 0 and 0 where the scene has not seen it move (its
//     first tick), and on a circle with no `flight`.
// RED before the row: no item for the bounce; `angle` and `size2` 0 on every circle.
// The state is the scene's demo state; every length is the knight's radius, every time a named one. Neither
// line reads the view: the bed is laid at no view by name. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { ZOOM_NONE, ticksOf } from '../../../src/sim/contract/index';
import type { SimEvent, State, WeaponShape } from '../../../src/sim/contract/index';
import { runeStones } from '../../../src/sim/weapons/rune_stones';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { RING_LOOKS, RING_STONE_BOUNCE, RUNE_STONES_BOUNCE, RUNE_STONES_LOOK, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { LIFE_S } from '../../../src/scenes/level/standin-style';
import { SceneModel } from '../../../src/scenes/level/model';
import { casesOf } from '../../../src/scenes/level/table';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** A made-up run that reads no file: the machine's time for it (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const TEST_MS = 60_000;
const R = riderRadius();
/** The ids of the shapes laid here. */
const ID = { stone: 1, still: 2, notFlown: 3 } as const;

type Fired = Extract<SimEvent, { type: 'weaponFired' }>;

function bed(): { state: State; model: SceneModel; events: SimEvent[] } {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE);
  dev.state.shapes = [];
  return { state: dev.state, model: new SceneModel(), events: dev.events };
}

const bounces = (list: DrawItem[]): DrawItem[] => list.filter((it) => it.kind === 'ring' && it.look === RING_STONE_BOUNCE);

describe('the Rune Stones\' two lines', () => {
  it('the look is the weapon\'s own words: the data\'s id and the rules\' beat', () => {
    expect(RUNE_STONES_LOOK).toBe(runeStones.id);
    // A look of its own on the kind `ring`, in no list another part's test holds equal to its own.
    expect(RING_LOOKS).not.toContain(RING_STONE_BOUNCE);
    expect(casesOf('ring').map(([look]) => look)).toContain(RING_STONE_BOUNCE);
  }, TEST_MS);

  it('(A) a bounce of a stone is one ring of the look `stoneBounce` at the event\'s place, for the scene\'s spark life; no other beat and no other weapon makes one', () => {
    const { state, model, events } = bed();
    model.tick(state, events);
    expect(bounces(copy(model.list(state, 0)))).toEqual([]);
    const pos = { x: state.rider.pos.x + R, y: state.rider.pos.y - R };
    const fired = (weapon: string, beat: Fired['beat']): Fired => ({ type: 'weaponFired', tick: state.clock.tick, slot: 0, weapon, form: 'base', beat, pos: { ...pos } });
    // RED CONTROLS: the stones' other beat, and a bounce of another weapon.
    state.clock.tick++;
    model.tick(state, [fired(RUNE_STONES_LOOK, 'end'), fired(state.meta.start.loadout.starter, RUNE_STONES_BOUNCE)]);
    expect(bounces(copy(model.list(state, 0)))).toEqual([]);
    state.clock.tick++;
    const born = state.clock.tick;
    model.tick(state, [fired(RUNE_STONES_LOOK, RUNE_STONES_BOUNCE)]);
    const life = ticksOf(LIFE_S.spark);
    expect(life).toBeGreaterThan(0);
    // Listed on every tick of a spark's life, at the event's place, and on none after: the loop's bound is that life.
    for (let age = 0; age <= life; age++) {
      const got = bounces(copy(model.list(state, 0)));
      if (age < life) {
        expect(got.length, `age ${age}`).toBe(1);
        expect(got[0]!.x, `age ${age}`).toBe(pos.x);
        expect(got[0]!.y, `age ${age}`).toBe(pos.y);
        expect(got[0]!.t, `age ${age}`).toBeCloseTo(age / life, 9);
        // The stone's new way is not at hand (the event carries none): 0.
        expect(got[0]!.angle, `age ${age}`).toBe(0);
      } else {
        expect(got, `age ${age}: the ring is gone`).toEqual([]);
      }
      expect(state.clock.tick).toBe(born + age);
      state.clock.tick++;
      model.tick(state, []);
    }
  }, TEST_MS);

  it('(B) a circle in flight says the way and the length of its last step; one not yet seen to move, one that stands and one with no flight say 0 and 0', () => {
    const { state, model, events } = bed();
    const { x, y } = state.rider.pos;
    const tick = state.clock.tick;
    const shape = (id: number, flight: boolean): WeaponShape => ({
      id, slot: 0, weapon: RUNE_STONES_LOOK, form: 'base', from: tick, until: tick + ticksOf(1), phase: 'live',
      ...(flight ? { flight: true as const } : {}), shape: { kind: 'circle', x, y, r: R },
    });
    state.shapes.push(shape(ID.stone, true), shape(ID.still, true), shape(ID.notFlown, false));
    model.tick(state, events);
    const of = (id: number): DrawItem => copy(model.list(state, 0)).find((it) => it.kind === 'shape' && it.id === id)!;
    // The first tick: nothing seen of its move.
    for (const id of [ID.stone, ID.still, ID.notFlown]) {
      expect(of(id).angle, `shape ${id}, first tick`).toBe(0);
      expect(of(id).size2, `shape ${id}, first tick`).toBe(0);
    }
    // The steps: one way a quarter, each a length of the knight's radius; the fourth is the same way again at half the length.
    const steps = [{ dx: R, dy: 0 }, { dx: 0, dy: R }, { dx: -R, dy: -R }, { dx: -R / 2, dy: -R / 2 }];
    for (const [n, step] of steps.entries()) {
      state.clock.tick++;
      for (const id of [ID.stone, ID.notFlown]) {
        const s = state.shapes.find((sh) => sh.id === id)!.shape as { x: number; y: number };
        s.x += step.dx;
        s.y += step.dy;
      }
      model.tick(state, []);
      const stone = of(ID.stone);
      expect(stone.angle, `step ${n}`).toBeCloseTo(Math.atan2(step.dy, step.dx), 9);
      expect(stone.size2, `step ${n}`).toBeCloseTo(Math.hypot(step.dx, step.dy), 9);
      // Between two ticks the item says the same step: the way and the length are the step's, not the picture's.
      const mid = copy(model.list(state, 0.5)).find((it) => it.kind === 'shape' && it.id === ID.stone)!;
      expect(mid.angle, `step ${n}, between two ticks`).toBeCloseTo(stone.angle, 9);
      expect(mid.size2, `step ${n}, between two ticks`).toBeCloseTo(stone.size2, 9);
      // RED CONTROLS: a stone that stands, and a circle that moved with no `flight`.
      for (const id of [ID.still, ID.notFlown]) {
        expect(of(id).angle, `shape ${id}, step ${n}`).toBe(0);
        expect(of(id).size2, `shape ${id}, step ${n}`).toBe(0);
      }
    }
  }, TEST_MS);
});
