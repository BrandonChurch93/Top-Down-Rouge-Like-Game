// OWED O512, what is left of it: A REVEAL ON A RESUME (the row's cell, floor reader 5, Dec 12, 2026, 3:17 PM MT:
// "a test of a reveal on a resume ... which does not stand (tests/app/reveal.test.ts and
// tests/app/resume-road.test.ts stand near it)"). A MEASURE, a test alone: no path of src is turned by it.
// Lent by the keeper's pick 2582 of Dec 13, 2026, 5:34 AM MT on the apps builder's yes by path of 5:31 AM
// ("a new file of tests/app beside tests/app/reveal.test.ts"), written by the sheets' builder.
//
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.123 (H3: "Resume an open hand or chest at its exact decision
// state, with fresh input guard and only unresolved choices active. A reveal paused in animation may go to the
// next unresolved choice or exact summary instead of replaying the animation; it never auto-collects"); l.121
// (H2: "Checkpoint ... after each pick or Collect, and immediately after a tool commit, recipe selection, ...
// Pause"); l.59 (D7: "Evolution and fusion reveal can likewise be skipped to summary. Continue from the reveal
// is visual only"); l.103 (G6: "Save and leave writes the current paused checkpoint and opens Main").
//
// The reveal of a change is the app's alone and no word of the rules' state (src/ui/binders/evolution.ts l.6;
// tests/app/reveal.test.ts holds its moments on a ride that is not left). Here the ride is the profile's, on a
// store, and it is left while each of the reveal's four moments stands, by the two roads there are: the page
// is closed with no word (the store holds the checkpoint of the recipe's choice), and Pause, Save and leave
// (the store holds the Pause's). Then it is taken up, by the page that left it and by a page opened again.
// PICK (H3 l.123, "may go to the next unresolved choice or exact summary instead of replaying"): the plan
// allows the animation again and allows the summary; the build goes to the summary and holds no reveal, and
// that is what is held here. A build that played the reveal again would turn the lines marked THE PICK and
// none of the others: the summary to the letter, nothing collected by itself, Collect once.
//
// No name and no number of the game is typed: the recipes, the lengths and the guard are the data's; the chest
// is dropped under the rider as tests/app/reveal.test.ts drops it, and the store is the save's own door of
// memory, as tests/app/resume-road.test.ts opens it.
import '../ui/fit/limit-loop';
import { describe, expect, it, vi } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { fusions, settingNumber, weapons } from '../../src/data/index';
import { ALWAYS_OPEN, partnerRelic } from '../../src/sim/cards/pool';
import { buildModules, ticksOf } from '../../src/sim/index';
import type { Ctx, DataId, Modules, Recipe, State } from '../../src/sim/index';
import { KEY_COLLECT, chestOf } from '../../src/ui/binders/chest';
import { MOMENTS as EVOLUTION } from '../../src/ui/binders/evolution';
import { CONTINUE, MOMENTS as FUSED, SKIP } from '../../src/ui/binders/fusion';
import { RESUME_CARD } from '../../src/ui/binders/main_menu';
import { RESUME } from '../../src/ui/binders/resume_panel';
import { MAIN_MENU as TO_MAIN, RIDE } from '../../src/ui/binders/title';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, handLimit, SEED, windowOf } from './helpers';

vi.setConfig({ testTimeout: RIDES_LOOP_MS });

const FIRST = 1;
const CAP = settingNumber('rank_cap');
const FUSION = Object.keys(fusions).find((id) => fusions[id]!.parents.every((p) => ALWAYS_OPEN.includes(p)))!;
const [PARENT_A, PARENT_B] = fusions[FUSION]!.parents as [DataId, DataId];
const EVOLVED: DataId = weapons[PARENT_A]!.armoury['Evolved ID']!;
const EVOLVE: Recipe = { into: EVOLVED, kind: 'evolve', from: [PARENT_A, partnerRelic(PARENT_A)] };
const FUSE: Recipe = { into: FUSION, kind: 'fuse', from: [PARENT_A, PARENT_B] };
/** The settings of the moments that pass by themselves, in their order (kit/addenda/012-sizes-and-lengths.md rule 9). */
const LENGTHS = ['transformation.moment_1_s', 'transformation.moment_2_s', 'transformation.moment_3_s'] as const;
const KINDS = [
  { name: 'an evolution', recipe: EVOLVE, screen: 'evolution', moments: EVOLUTION as readonly string[] },
  { name: 'a fusion', recipe: FUSE, screen: 'fusion', moments: FUSED as readonly string[] },
];
const PAUSE = 'pause';
const PAUSE_RESUME = 'run.pause.resume';
const LEAVE = 'run.pause.leave';
const SAVE_AND_LEAVE = 'run.pause.leave_save_btn';
const COLLECT = KEY_COLLECT;

/** The rules of the game, with one ready recipe and an elite's chest dropped under the rider at the first tick (tests/app/reveal.test.ts). */
function modulesOf(recipe: Recipe): () => Modules {
  return () => {
    const base = buildModules();
    return {
      ...base,
      weapons: { ...base.weapons, readyRecipes: () => [structuredClone(recipe)] },
      enemies: {
        ...base.enemies,
        init() {},
        move(state: State, ctx: Ctx) {
          if (state.clock.tick !== FIRST) return;
          for (const parent of [PARENT_A, PARENT_B]) {
            for (let r = state.build.weapons.find((s) => s.item === parent)?.rank ?? 0; r < CAP; r++) ctx.modules.cards.grant(state, ctx, parent);
            ctx.modules.cards.grant(state, ctx, partnerRelic(parent));
          }
          ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
        },
      },
    };
  };
}

interface Page { saves: Saves; core: Core; map: Map<string, string> }
/** A page on a store: the save opened, and the app's core over it (tests/app/resume-road.test.ts). */
async function page(recipe: Recipe, map: Map<string, string> = new Map()): Promise<Page> {
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  return { saves, map, core: createCore({ window: windowOf('wide'), seed: SEED, saves, modules: modulesOf(recipe) }) };
}
/** Everything asked of the store so far has been answered: the save answers its asks in their order. */
const settled = (saves: Saves): Promise<unknown> => saves.retry();
/** The ride the save offers, where it offers one that can be taken up. */
function offered(saves: Saves): State {
  const run = saves.run();
  if (run.kind !== 'ready') throw new Error(`No ride is offered that can be taken up: ${run.kind}.`);
  return run.state;
}
/** Steps until the open overlay takes a press (card_input_delay_s). */
function armed(core: Core): void {
  for (let n = 0; n < handLimit(); n++) {
    const overlay = core.state()!.run.overlay;
    if (overlay === null || core.state()!.run.gateTick >= overlay.inputFrom) return;
    core.step();
  }
}
const lengths = (core: Core): number[] => LENGTHS.map((name) => ticksOf(core.data.number(name)));
const enabled = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
/** The build's slots, word for word. */
const buildOf = (state: State): string => JSON.stringify(state.build);
/** Whether the change of the recipe is made in the build: the slot's form for an evolution, the fused item for a fusion (src/sim/weapons/recipes.ts, makeRecipe). */
const made = (state: State, recipe: Recipe): boolean => state.build.weapons.some((s) => (recipe.kind === 'evolve' ? s.item === recipe.from[0] && s.form === 'evolved' : s.item === recipe.into));
/** The open chest without its guard, which a resume writes anew (H3 l.123, \"with fresh input guard\"; src/sim/contract/state.ts, guardAnew). */
const decision = (state: State): unknown => ({ ...structuredClone(state.run.overlay), inputFrom: null });

/**
 * A ride of a fresh profile whose chest stands on the reveal of its one change, on the moment asked (its place in
 * the reveal's order): the change is chosen through the app's own controls with Quick Chests off, and the reveal
 * is left to pass by itself up to that moment.
 */
async function revealing(recipe: Recipe, screen: string, moments: readonly string[], at: number): Promise<Page> {
  const on = await page(recipe);
  const { core } = on;
  if (core.options().quickChests) core.setQuickChests(false);
  expect(core.act(RIDE)).toBe('screen');
  for (let n = 0; n < handLimit() && core.screen().id !== 'evolve_fuse_choice'; n++) {
    if (core.screen().id === 'chest') core.act(SKIP);
    core.step();
  }
  expect(core.screen().id).toBe('evolve_fuse_choice');
  armed(core);
  expect(core.act('card:0')).toBe('input');
  core.step();
  // The lengths before the moment asked, less the step of the choice (tests/app/reveal.test.ts).
  const to = lengths(core).slice(0, at).reduce((a, b) => a + b, 0) - (at > 0 ? FIRST : 0);
  for (let n = 0; n < to; n++) core.step();
  expect(core.screen(), `the reveal stands on its moment ${at + FIRST}`).toEqual({ id: screen, moment: moments[at] });
  expect(made(core.state()!, recipe), 'the change is not made before Collect').toBe(false);
  return on;
}

/**
 * What H3 asks of a ride taken up over the reveal, on the screen the resume comes to once no Pause stands over
 * it: the exact summary, nothing collected by itself for as long again as the whole reveal, and one Collect
 * that makes the change.
 */
function heldToSummary(core: Core, recipe: Recipe, kept: State): void {
  const whole = lengths(core).reduce((a, b) => a + b, 0);
  const stands = (label: string): void => {
    const state = core.state()!;
    expect(state.run.overlay, label).not.toBeNull();
    expect(decision(state), `${label}: the chest's decision as the store held it`).toEqual(decision(kept));
    expect(chestOf(state)!.stage, label).toBe('summary');
    expect(chestOf(state)!.places[0], label).toMatchObject({ kind: recipe.kind, item: recipe.into });
    expect(buildOf(state), `${label}: the build as the store held it`).toBe(buildOf(kept));
    expect(made(state, recipe), `${label}: nothing is collected by itself`).toBe(false);
    // THE PICK: the summary stands and no reveal is held; the animation is not played again.
    expect(core.screen().id, label).toBe('chest');
    expect(core.ui().reveal ?? null, label).toBeNull();
  };
  stands('at the resume');
  // "with fresh input guard": the chest takes no press yet, whatever the guard the store held.
  expect(core.state()!.run.gateTick, 'the guard is written anew').toBeLessThan(core.state()!.run.overlay!.inputFrom);
  // "it never auto-collects": the summary stands through twice the reveal's three lengths with no press.
  for (let n = 0; n < whole + whole; n++) core.step();
  stands('after as long again as the reveal, twice');
  // "only unresolved choices active": Collect is the one way on; the reveal's own controls take nothing.
  expect(enabled(core)).toContain(COLLECT);
  for (const id of [SKIP, CONTINUE, 'card:0']) expect(core.act(id), id).toBe('none');
  expect(core.act(COLLECT)).toBe('input');
  core.step();
  expect(core.state()!.run.overlay).toBeNull();
  expect(made(core.state()!, recipe), 'Collect makes the change').toBe(true);
  expect(core.ui().reveal ?? null).toBeNull();
}

describe('OWED O512, H3 l.123: a reveal on a resume goes to the exact summary and never collects by itself', () => {
  for (const { name, recipe, screen, moments } of KINDS) {
    it(`${name}, the page closed with no word while each moment of the reveal stands: a page opened again takes the ride up on the summary of the recipe's choice (H2 l.121), and nothing is collected until Collect`, async () => {
      let taken = 0;
      for (let at = 0; at < moments.length; at++) {
        const left = await revealing(recipe, screen, moments, at);
        await settled(left.saves);
        // The store holds the checkpoint of the choice: the summary with the change in its first place, not collected.
        const kept = structuredClone(offered(left.saves));
        expect(chestOf(kept)!.stage).toBe('summary');
        expect(made(kept, recipe)).toBe(false);
        // The page is gone with no word; another opens on what the store holds.
        const again = await page(recipe, new Map(left.map));
        expect(again.core.act(TO_MAIN)).toBe('screen');
        expect(again.core.act(RESUME_CARD)).toBe('screen');
        expect(again.core.act(RESUME)).toBe('screen');
        expect(again.core.state()!.run.pause, 'the ride was not left under Pause').toBeNull();
        heldToSummary(again.core, recipe, kept);
        taken += 1;
      }
      expect(taken).toBe(LENGTHS.length + FIRST);
    });

    it(`${name}, Pause over each moment of the reveal, then Save and leave (G6 l.103): RESUME comes back to Pause, and its Resume to the summary, on the page that left the ride and on a page opened again; nothing is collected until Collect`, async () => {
      let taken = 0;
      for (let at = 0; at < moments.length; at++) {
        for (const by of ['the page that left', 'a page opened again'] as const) {
          const left = await revealing(recipe, screen, moments, at);
          // Pause is taken over the reveal as on the field, and the reveal's count is the app's to hold.
          expect(left.core.act(PAUSE)).toBe('input');
          left.core.step();
          expect(left.core.screen().id).toBe('pause');
          expect(left.core.act(LEAVE)).toBe('input');
          left.core.step();
          expect(left.core.screen().id).toBe('leave_prompt');
          expect(left.core.act(SAVE_AND_LEAVE), 'Save and leave takes the press').not.toBe('none');
          await settled(left.saves);
          left.core.step();
          expect(left.core.screen()).toEqual({ id: 'main_menu', moment: 'saved' });
          const kept = structuredClone(offered(left.saves));
          expect(kept.run.pause, 'the store holds the Pause\'s checkpoint').not.toBeNull();
          expect(chestOf(kept)!.stage).toBe('summary');
          expect(made(kept, recipe)).toBe(false);
          const on = by === 'the page that left' ? left : await page(recipe, new Map(left.map));
          if (on !== left) expect(on.core.act(TO_MAIN)).toBe('screen');
          expect(on.core.act(RESUME_CARD)).toBe('screen');
          expect(on.core.act(RESUME)).toBe('screen');
          // The ride comes back on the screen it was saved on, and under it nothing moves and nothing is collected.
          expect(on.core.screen().id, by).toBe('pause');
          expect(on.core.ui().reveal ?? null, by).toBeNull();
          for (let n = 0; n < lengths(on.core)[0]!; n++) on.core.step();
          expect(on.core.screen().id, by).toBe('pause');
          expect(buildOf(on.core.state()!), by).toBe(buildOf(kept));
          expect(on.core.act(PAUSE_RESUME)).toBe('input');
          on.core.step();
          expect(on.core.state()!.run.pause).toBeNull();
          heldToSummary(on.core, recipe, kept);
          taken += 1;
        }
      }
      expect(taken).toBe((LENGTHS.length + FIRST) * 2);
    });
  }
});
