// What the tests of the five run screens of package G3 share: a ride on the game's own rules, a rider brought
// to no health, and a chest whose fusion is chosen through the rules. No name and no number of the game is
// typed: every id is the data's, every length a setting's.
import { expect } from 'vitest';
import { fusions, levels, settingNumber } from '../../../src/data/index';
import { ALWAYS_OPEN, partnerRelic } from '../../../src/sim/cards/pool';
import { buildModules, createSim, firstRideStart, levelId } from '../../../src/sim/index';
import type { Ctx, DataId, Modules, Recipe, RunStart, Sim, State } from '../../../src/sim/index';
import { chestOf } from '../../../src/ui/binders/chest';
import { freshRunUi } from '../../../src/ui/flow';
import type { RunFacts, RunUiFacts } from '../../../src/ui/run-moments';

export const SEED = 1;
/** The first world tick of a ride. */
export const FIRST = 1;

/** RunUi as the app starts it, with the facts a test gives. */
export const uiWith = (facts: RunFacts = {}): RunUiFacts => ({ ...freshRunUi(), ...facts });
/** A ride of the game's own rules from the first ride's start, with the fields a test lays over it. */
export const rideOn = (start: Partial<RunStart> = {}, modules: Modules = buildModules()): Sim => createSim({ ...firstRideStart(), ...start }, SEED, 'computer', modules);
/** A copy of a state at another world tick. */
export const atTick = (state: State, tick: number): State => ({ ...state, clock: { ...state.clock, tick } });
/** The lands of the data, by number, and the start of a ride on the first level of one. */
export const LANDS = levels.map((land) => land.number);
export const startOn = (land: number): Partial<RunStart> => ({ level: levelId({ land, level: levels.find((l) => l.number === land)!.levels[0]!.level }) });

/** The rules with a rider who falls at the first tick of each life the test asks for. */
export function fallingModules(): Modules {
  const base = buildModules();
  let fell = false;
  return { ...base, enemies: { ...base.enemies, init() {}, move(state: State) { if (!fell && state.clock.tick >= FIRST) { state.rider.hp = 0; fell = true; } } } };
}
/** A ride with the Revive bought, stepped until the prompt stands and may be answered. */
export function fallen(): Sim {
  const sim = rideOn({ purchases: { extraReroll: false, chestRedraw: false, revive: true } }, fallingModules());
  while (sim.state.run.overlay === null && sim.state.run.end === null) sim.step([]);
  expect(sim.state.run.overlay?.kind).toBe('revive');
  for (let overlay = sim.state.run.overlay; overlay !== null && sim.state.run.gateTick < overlay.inputFrom; overlay = sim.state.run.overlay) sim.step([]);
  return sim;
}

/** The data's first fusion the first ride may be dealt, and its parents. */
export const FUSION: DataId = Object.keys(fusions).find((id) => fusions[id]!.parents.every((p) => ALWAYS_OPEN.includes(p)))!;
export const [PARENT_A, PARENT_B] = fusions[FUSION]!.parents as [DataId, DataId];
export const FUSE: Recipe = { into: FUSION, kind: 'fuse', from: [PARENT_A, PARENT_B] };

/** The rules with a build made at the first tick and an elite's chest dropped where the rider stands; each recipe given is ready. */
export function chestModules(recipes: Recipe[]): Modules {
  const base = buildModules();
  const cap = settingNumber('rank_cap');
  return {
    ...base,
    weapons: { ...base.weapons, readyRecipes: () => structuredClone(recipes) },
    enemies: {
      ...base.enemies,
      init() {},
      // At the first tick the build is made through the cards: both parents at rank_cap, the relic of each;
      // then an elite falls where the rider stands and its chest opens at the end of the tick.
      move(state: State, ctx: Ctx) {
        if (state.clock.tick !== FIRST) return;
        for (const parent of [PARENT_A, PARENT_B]) {
          for (let r = state.build.weapons.find((s) => s.item === parent)?.rank ?? 0; r < cap; r++) ctx.modules.cards.grant(state, ctx, parent);
          ctx.modules.cards.grant(state, ctx, partnerRelic(parent));
        }
        ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
      },
    },
  };
}
/** A ride whose chest stands open past its reveal; each recipe given is chosen through the rules. */
export function chestWith(recipes: Recipe[]): Sim {
  const sim = rideOn({}, chestModules(recipes));
  while (sim.state.run.overlay === null) sim.step([]);
  const wait = (): void => { for (let overlay = sim.state.run.overlay; overlay !== null && sim.state.run.gateTick < overlay.inputFrom; overlay = sim.state.run.overlay) sim.step([]); };
  wait();
  if (chestOf(sim.state)?.stage === 'reveal') { sim.step([{ type: 'skip' }]); wait(); }
  for (const recipe of recipes) {
    expect(chestOf(sim.state)?.stage).toBe('choice');
    sim.step([{ type: 'prompt', prompt: 'chestChoice', choice: recipe.into }]);
    expect(chestOf(sim.state)!.places[0]).toMatchObject({ kind: recipe.kind, item: recipe.into });
  }
  return sim;
}
