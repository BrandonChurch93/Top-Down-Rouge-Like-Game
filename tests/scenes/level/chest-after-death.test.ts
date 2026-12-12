// A FIGHT'S CHEST IS SHOWN FROM THE FADE OF THE LAST DEATH PICTURE (the lead's sc173 of Dec 10, 2026, 8:47 AM
// MT, on the giants' painter's finding on the stored ride la1-1-none-seed-0 of main 57b00891: "the chest of
// the first giant is drawn in front of his boots from the first step of his death, while he still stands and
// flinches; the falling body covers it and it shows again as the wreck fades. His pick, which I take as the
// working pick: the chest is shown from the fade of the last death picture; the rules own moment of the drop
// unchanged"). The plan: game-plan/ENEMIES-bosses.md l.223 ("A boss's death plays 0.12 s of hitstop (a tiny
// freeze) and a shockwave of dust, then the body falls and fades in 1.0 s") and l.231 ("after the 0.12 s
// hitstop the four keys take 0.25 s each of the 1.0 s fall and fade"); game-plan/GAME-PLAN-systems.md l.68
// ("each drops a chest when killed") names the drop and no line names the tick the chest is seen.
//
// Held here, on the scene's list alone: the chest's item and the ring of its drop are not listed while the
// painted body of the fight that dropped it stands its hitstop and its keys before the last; both are listed
// from the tick the last key begins. A body no painter answers for plays no death: its chest and its ring are
// listed at the drop, as before. An elite's chest: as before.
// The state is the scene's demo state; the events are written by hand as the rules send them (src/sim/boss/
// index.ts: the chest's drop, then the kill). No number of the game is typed: the times are the data's names.
import { afterEach, describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { takeId, ticksOf } from '../../../src/sim/contract/index';
import type { ChestSource, Enemy, GroundChest, SimEvent, State } from '../../../src/sim/contract/index';
import type { WorldPainter } from '../../../src/contracts/world';
import { FIGHT_FORMS } from '../../../src/scenes/level/bodies';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop. */
const TEST_MS = 60_000;
/** The look of the ring of a chest that drops (kinds.ts, the ring looks). */
const RING_CHEST = 'chest';
/** A share of a tick near its end: a picture between two ticks. A count of the test's own. */
const LATE = 0.9;

/** The ticks from a fight's body's death to the tick its last death picture begins, by the plan's two lines and the data's three names. */
// The tick after the last key begins: at the tick the fade begins the painter's picture is still whole
// (src/world/bodies/big/big.ts, deathStrength), so the first paler picture is the next (moved by one tick in
// the cure's sha, on the floors' builder's measure of the stored ride, tests/world/floors/giant-chest-after-fall.test.ts).
const WAIT = ticksOf(settingNumber('boss_death_hitstop_s')) + ticksOf(settingNumber('boss_death_fall_s')) - ticksOf(settingNumber('boss_death_key_s')) + ticksOf(1) / ticksOf(1);

let painted = false;
/** The dead are listed for a painter alone (model.ts, the bodies that died): one stands in for every body. */
function paintAll(): void {
  const nothing: WorldPainter = () => undefined;
  register('enemy', ANY, ANY, nothing);
  painted = true;
}
afterEach(() => {
  if (painted) unregister('enemy', ANY, ANY);
  painted = false;
});

interface Bed { state: State; model: SceneModel; chest: GroundChest; died: number }

/**
 * The demo scene with no chest but the test's: a body of the form `form` lives a tick and is killed on the
 * next, and a chest of `source` is dropped at its place on that tick, the drop told before the kill.
 */
function dies(form: Enemy['form'], source: ChestSource, set?: (model: SceneModel) => void): Bed {
  const { state } = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
  state.field.chests.length = 0;
  const model = new SceneModel();
  set?.(model);
  const one = state.enemies.find((e) => e.form === form && !e.gone && e.hp > 0)!;
  expect(one, `the demo scene holds a living body of the form ${form}`).toBeDefined();
  state.clock.tick++;
  model.tick(state, []);
  state.clock.tick++;
  const tick = state.clock.tick;
  const chest: GroundChest = { id: takeId(state, 'chest'), pos: { ...one.pos }, source, baseGold: 0, opened: false, touched: false };
  state.field.chests.push(chest);
  const events: SimEvent[] = [
    { type: 'chestDropped', tick, id: chest.id, source, pos: { ...chest.pos } },
    { type: 'enemyKilled', tick, id: one.id, body: one.body, form: one.form, weapon: state.meta.start.loadout.starter, credit: true, pos: { ...one.pos } },
  ];
  state.enemies = state.enemies.filter((e) => e.id !== one.id);
  model.tick(state, events);
  return { state, model, chest, died: tick };
}

/** One tick more of the rules. */
function step(bed: Bed): void {
  bed.state.clock.tick++;
  bed.model.tick(bed.state, []);
}

const listed = (bed: Bed, alpha: number): DrawItem[] => copy(bed.model.list(bed.state, alpha));
const chestOf = (bed: Bed, alpha = 0): DrawItem | undefined => listed(bed, alpha).find((d) => d.kind === 'chest' && d.id === bed.chest.id);
const ringOf = (bed: Bed, alpha = 0): DrawItem | undefined => listed(bed, alpha).find((d) => d.kind === 'ring' && d.look === RING_CHEST);

describe('a fight\'s chest is shown from the fade of the last death picture (the lead\'s sc173 of Dec 10, 2026, 8:47 AM MT)', () => {
  it('the plan\'s times leave ticks between the death and the last key', () => {
    expect(WAIT).toBeGreaterThan(1);
  });

  for (const form of FIGHT_FORMS) {
    for (const source of ['boss', 'war'] as ChestSource[]) {
      it(`a painted ${form} dies and drops a chest of ${source}: neither the chest nor its ring is listed before the last key; both are from its first tick`, () => {
        paintAll();
        const bed = dies(form, source);
        for (let t = 0; t < WAIT; t++) {
          expect(bed.state.clock.tick - bed.died).toBe(t);
          expect(listed(bed, 0).some((d) => d.kind === 'enemy' && d.deadAt === bed.died), `tick ${t}: the dead body is listed`).toBe(true);
          expect(chestOf(bed), `tick ${t}: the chest`).toBeUndefined();
          expect(chestOf(bed, LATE), `tick ${t} and a share: the chest`).toBeUndefined();
          expect(ringOf(bed), `tick ${t}: the ring`).toBeUndefined();
          expect(ringOf(bed, LATE), `tick ${t} and a share: the ring`).toBeUndefined();
          step(bed);
        }
        expect(chestOf(bed), 'the tick the last key begins: the chest').toBeDefined();
        const young = ringOf(bed);
        expect(young, 'the tick the last key begins: the ring').toBeDefined();
        step(bed);
        expect(chestOf(bed), 'a tick on: the chest').toBeDefined();
        const older = ringOf(bed);
        expect(older, 'a tick on: the ring').toBeDefined();
        // The ring begins with the chest: at the chest's first tick it is younger than one tick of its life.
        expect(older!.t).toBeGreaterThan(young!.t);
        expect(young!.t).toBeLessThan(older!.t - young!.t);
      }, TEST_MS);
    }

    it(`a ${form} no painter answers for plays no death: its chest and its ring are listed at the drop`, () => {
      const bed = dies(form, 'boss');
      expect(chestOf(bed), 'the chest').toBeDefined();
      expect(ringOf(bed), 'the ring').toBeDefined();
    }, TEST_MS);

    it(`a painted ${form}'s chest taken before it is shown lays no ring after`, () => {
      paintAll();
      const bed = dies(form, 'boss');
      step(bed);
      bed.chest.opened = true;
      for (let t = 1; t < WAIT + ticksOf(1); t++) {
        expect(chestOf(bed), `tick ${t}: the chest`).toBeUndefined();
        expect(ringOf(bed), `tick ${t}: the ring`).toBeUndefined();
        step(bed);
      }
    }, TEST_MS);

    it(`the switch off (model.ts, chestAfterDeath; the cure's undo): a painted ${form}'s chest and its ring are listed at the drop`, () => {
      paintAll();
      const bed = dies(form, 'boss', (model) => {
        const switched = model as unknown as { chestAfterDeath?: boolean };
        expect(switched.chestAfterDeath, 'the switch stands on').toBe(true);
        switched.chestAfterDeath = false;
      });
      expect(chestOf(bed), 'the chest').toBeDefined();
      expect(ringOf(bed), 'the ring').toBeDefined();
    }, TEST_MS);
  }

  it('an elite\'s chest is listed at the drop, painted or not: no line of the plan times an elite\'s death for the scene', () => {
    for (const paints of [false, true]) {
      if (paints) paintAll();
      const bed = dies('elite', 'elite');
      expect(chestOf(bed), `painted ${paints}: the chest`).toBeDefined();
      expect(ringOf(bed), `painted ${paints}: the ring`).toBeDefined();
    }
  }, TEST_MS);
});
