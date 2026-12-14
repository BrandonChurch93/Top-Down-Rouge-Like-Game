// A NEWBORN STONE COMES FROM THE KNIGHT'S PLACE (row O2876 of work/OWED.md; the effects' painter's ask of Dec 13,
// 2026, 4:45 AM MT; the weapons' builder's word of 4:42 AM MT: the rules hold no wait of a stone; on the tick the
// wind-up ends the stone is made at the knight's place and flies its first step in that same tick, its `from`
// names that tick and its `sinceTurn` on it is the first step, src/sim/contract/types.ts l.574 to l.587 and l.608;
// the knight moves BEFORE the weapons fire, src/sim/loop/sim.ts l.387 and l.390, so his place is that of the release).
// AS IT WAS BUILT, A FAULT: the scene knew no place before for a shape it sees for the first time, so a stone's
// pictures of its first tick all stood at one place and it said no step (`angle` 0, `size2` 0).
// WHAT IS HELD, by the weapon's REAL rules (the weapons' own bed, tests/sim/weapons/helper.ts: its step 7 alone, the
// knight STANDS) on the tick a stone is first listed: its `from` is that tick, it lies off the knight and its
// `sinceTurn` is how far (the test's own ground); the item lies AT THE KNIGHT'S PLACE in the picture at the tick's
// start and at the stone's place at its end, and says that step in `angle` and `size2`, the same at both; on the
// tick after it starts from its own place of the tick before. STANDS AS BEFORE: a stone the scene sees first on a
// later tick than its `from` (real rules); on the scene's demo state, a newborn stone that says no `sinceTurn`,
// one whose `sinceTurn` is not its way from the knight, one of no flight, a shape of another weapon. No number of
// the game is typed. NOT HELD: a knight moved after the fire in the same tick (a knock): the stone stands as
// before; a MOVING knight: at the tick's start the stone lies at his place of the tick's END, he on his way to it.
import { describe, expect, it } from 'vitest';
import { ZOOM_NONE, ticksOf } from '../../../src/sim/contract/index';
import type { State, WeaponShape } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { RUNE_STONES_LOOK, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';
import { bound, checkRows, weaponFixture } from '../../sim/weapons/helper';

/** A made-up run that reads no file: the machine's time for it (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const TEST_MS = 60_000;
/** The weapon's real rules ride its files: the machine's time for it (the lead's rule 1 of T37). */
const REAL_MS = 240_000;
const R = riderRadius();
/** How close two lengths in L are held equal: nine places, as the scene's other tests hold a length. */
const PLACES = 9;

type Spot = { x: number; y: number };
const stonesOf = (state: State): WeaponShape[] => (state.shapes ?? []).filter((sh) => sh.weapon === RUNE_STONES_LOOK && sh.flight === true && sh.shape.kind === 'circle');
const itemOf = (model: SceneModel, state: State, id: number, a: number): DrawItem => copy(model.list(state, a)).find((it) => it.kind === 'shape' && it.id === id)!;
const placeOf = (sh: WeaponShape): Spot => sh.shape as Spot;
const apart = (a: Spot, b: Spot): number => Math.hypot(a.x - b.x, a.y - b.y);

/** The weapon's real rules ridden to the tick a stone is first listed; `models` are told every tick up to it, that tick too. */
function toTheFirstStone(models: SceneModel[]): { state: State; stone: WeaponShape; next: () => void } {
  const row = checkRows(RUNE_STONES_LOOK)[0]!;
  const fx = weaponFixture(RUNE_STONES_LOOK, row.rank, row.form);
  const turn = bound(fx);
  const fire = (): void => {
    fx.ctx.takeEvents();
    weapons.fire(fx.state, fx.ctx);
    const fired = fx.ctx.takeEvents();
    for (const model of models) model.tick(fx.state, fired);
  };
  fire();
  while (stonesOf(fx.state).length === 0 && turn()) {
    fx.state.clock.tick += 1;
    fire();
  }
  return { state: fx.state, stone: stonesOf(fx.state)[0]!, next: () => { fx.state.clock.tick += 1; fire(); } };
}

describe('a newborn stone comes from the knight\'s place (O2876)', () => {
  it('by the weapon\'s real rules: on the tick a stone is first listed its pictures run from the knight\'s place to its own, and it says that step', () => {
    const model = new SceneModel();
    const { state, stone, next } = toTheFirstStone([model]);
    const born = state.clock.tick;
    const knight = { ...state.rider.pos };
    const at = { ...placeOf(stone) };
    // The test's own ground, as the weapons' builder says it: born on this tick, one step from the knight.
    expect(stone.from, 'the stone is first listed on the tick its `from` names').toBe(born);
    expect(apart(at, knight), 'it lies off the knight').toBeGreaterThan(0);
    expect(apart(at, knight), 'and its `sinceTurn` is its way from the knight\'s place').toBeCloseTo(stone.sinceTurn!, PLACES);
    // The pictures of its first tick: from the knight's place to its own.
    const first = itemOf(model, state, stone.id, 0);
    const last = itemOf(model, state, stone.id, 1);
    expect(apart(first, knight), 'at the tick\'s start it lies at the knight\'s place').toBeCloseTo(0, PLACES);
    expect(apart(last, at), 'at the tick\'s end it lies at its own place').toBeCloseTo(0, PLACES);
    // It says that step, the same at both.
    for (const it of [first, last]) {
      expect(it.angle, 'the way of its first step').toBeCloseTo(Math.atan2(at.y - knight.y, at.x - knight.x), PLACES);
      expect(it.size2, 'the length of its first step').toBeCloseTo(stone.sinceTurn!, PLACES);
    }
    // The tick after: it starts from its own place of the tick before, as every shape.
    next();
    const now = placeOf(stonesOf(state).find((sh) => sh.id === stone.id)!);
    expect(apart(now, at), 'the stone has moved on its second tick').toBeGreaterThan(0);
    expect(apart(itemOf(model, state, stone.id, 0), at), 'the second tick starts at its place of the first').toBeCloseTo(0, PLACES);
  }, REAL_MS);

  it('by the weapon\'s real rules: a stone the scene sees first on a later tick than its `from` stands on that tick, as before', () => {
    const late = new SceneModel();
    const { state, stone, next } = toTheFirstStone([]);
    next();
    const then = stonesOf(state).find((sh) => sh.id === stone.id)!;
    expect(then.from, 'it was born the tick before').toBe(state.clock.tick - 1);
    late.tick(state, []);
    expect(apart(itemOf(late, state, stone.id, 0), placeOf(then)), 'at the tick\'s start it lies at its own place').toBe(0);
  }, REAL_MS);

  it('a newborn flown circle that says no `sinceTurn`, one whose `sinceTurn` is not its way from the knight, one of no flight and one of another weapon stand, as before', () => {
    const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE);
    const state = dev.state;
    const model = new SceneModel();
    const tick = state.clock.tick;
    const knight = { ...state.rider.pos };
    const at = { x: knight.x + R, y: knight.y + R };
    const way = apart(at, knight);
    const starter = state.meta.start.loadout.starter;
    expect(starter, 'another weapon than the stones').not.toBe(RUNE_STONES_LOOK);
    const ID = { told: 1, none: 2, other: 3, notFlown: 4, otherWeapon: 5 } as const;
    const shape = (id: number, weapon: string, flight: boolean, sinceTurn: number | undefined): WeaponShape => ({
      id, slot: 0, weapon, form: 'base', from: tick, until: tick + ticksOf(1), phase: 'live',
      ...(flight ? { flight: true as const } : {}), ...(sinceTurn === undefined ? {} : { sinceTurn }), shape: { kind: 'circle', ...at, r: R },
    });
    state.shapes = [
      shape(ID.told, RUNE_STONES_LOOK, true, way), shape(ID.none, RUNE_STONES_LOOK, true, undefined), shape(ID.other, RUNE_STONES_LOOK, true, way + R),
      shape(ID.notFlown, RUNE_STONES_LOOK, false, way), shape(ID.otherWeapon, starter, true, way),
    ];
    model.tick(state, dev.events);
    // The control of the four: the same place, and its word IS its way from the knight.
    expect(apart(itemOf(model, state, ID.told, 0), knight), 'the control: a stone whose word is its way from the knight starts at his place').toBeCloseTo(0, PLACES);
    for (const id of [ID.none, ID.other, ID.notFlown, ID.otherWeapon]) {
      expect(apart(itemOf(model, state, id, 0), at), `shape ${id}: at the tick's start it lies at its own place`).toBe(0);
    }
  }, TEST_MS);
});
