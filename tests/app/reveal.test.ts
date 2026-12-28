// The reveal of an evolution and of a fusion (kit/addenda/012-sizes-and-lengths.md rule 9: "Moments 1, 2 and 3
// play by themselves, one after the other, each for its setting's length: `transformation.moment_1_s`,
// `transformation.moment_2_s`, `transformation.moment_3_s`. Moment 4 stands until CONTINUE. Skip does what the
// plan says and nothing else changes"; game-plan/SCREENS-run.md l.633 and l.677: Skip lands on the card at rest,
// CONTINUE there leaves the reveal, Back does nothing). The reveal is the app's alone (exact-rules D7): it is
// no input of the rules and it never collects. The lengths are the data's; the chest is dropped under the
// rider of a real ride and the change is chosen through the app's own controls, as tests/ui/binders/
// evolution.test.ts makes its chest. No name and no number is typed.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { fusions, settingNumber, weapons } from '../../src/data/index';
import { ALWAYS_OPEN, partnerRelic } from '../../src/sim/cards/pool';
import { chestTold } from '../../src/sim/chests/told';
import { cueAddress } from '../../src/ui/item-art';
import { nameOf, words } from '../../src/ui/words';
import { buildModules, ticksOf } from '../../src/sim/index';
import type { Ctx, DataId, Modules, Recipe, State } from '../../src/sim/index';
import { chestOf } from '../../src/ui/binders/chest';
import { MOMENTS as EVOLUTION } from '../../src/ui/binders/evolution';
import { CONTINUE, MOMENTS as FUSED, SKIP } from '../../src/ui/binders/fusion';
import { layoutMoments } from '../../src/ui/layouts';
import { composed, handLimit, makeCore } from './helpers';

const FIRST = 1;
const CAP = settingNumber('rank_cap');
const FUSION = Object.keys(fusions).find((id) => fusions[id]!.parents.every((p) => ALWAYS_OPEN.includes(p)))!;
const [PARENT_A, PARENT_B] = fusions[FUSION]!.parents as [DataId, DataId];
const EVOLVED: DataId = weapons[PARENT_A]!.armoury['Evolved ID']!;
const EVOLVE: Recipe = { into: EVOLVED, kind: 'evolve', from: [PARENT_A, partnerRelic(PARENT_A)] };
const FUSE: Recipe = { into: FUSION, kind: 'fuse', from: [PARENT_A, PARENT_B] };
/** The settings of the moments that pass by themselves, in their order: the addendum's three names. */
const LENGTHS = ['transformation.moment_1_s', 'transformation.moment_2_s', 'transformation.moment_3_s'] as const;
const KINDS = [
  { name: 'an evolution', recipe: EVOLVE, screen: 'evolution', moments: EVOLUTION as readonly string[] },
  { name: 'a fusion', recipe: FUSE, screen: 'fusion', moments: FUSED as readonly string[] },
];

/** Drop an elite chest at the first tick. Null keeps the full live recipe list. */
function modulesOf(recipe: Recipe | null): () => Modules {
  return () => {
    const base = buildModules();
    return {
      ...base,
      weapons: recipe === null ? base.weapons : { ...base.weapons, readyRecipes: () => [structuredClone(recipe)] },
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
/** Steps until the open overlay takes a press (card_input_delay_s). */
function armed(core: Core): void {
  for (let n = 0; n < handLimit(); n++) {
    const overlay = core.state()!.run.overlay;
    if (overlay === null || core.state()!.run.gateTick >= overlay.inputFrom) return;
    core.step();
  }
}
/** A ride whose chest stands on the choice, armed. */
function atChoice(recipe: Recipe | null, quick?: boolean): Core {
  const core = makeCore(undefined, undefined, modulesOf(recipe));
  if (quick !== undefined && core.options().quickChests !== quick) core.setQuickChests(quick);
  core.act('menu.title.ride');
  for (let n = 0; n < handLimit() && core.screen().id !== 'evolve_fuse_choice'; n++) {
    if (core.screen().id === 'chest') core.act(SKIP);
    core.step();
  }
  expect(core.screen().id).toBe('evolve_fuse_choice');
  armed(core);
  return core;
}
/** The change chosen: the step that takes the choice is taken. */
function chosen(recipe: Recipe, quick?: boolean): Core {
  const core = atChoice(recipe, quick);
  expect(core.act('card:0')).toBe('input');
  core.step();
  expect(chestOf(core.state()!)!.stage).toBe('summary');
  expect(chestOf(core.state()!)!.places[0]).toMatchObject({ kind: recipe.kind, item: recipe.into });
  return core;
}
const lengths = (core: Core): number[] => LENGTHS.map((name) => ticksOf(core.data.number(name)));
const enabled = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);

describe('the reveal of an evolution and of a fusion (addendum 012, rule 9)', () => {
  it('the data holds the three lengths, each longer than a step, and each screen has a file for each of its four moments', () => {
    const core = makeCore();
    for (const ticks of lengths(core)) expect(ticks).toBeGreaterThan(FIRST);
    for (const { screen, moments } of KINDS) {
      expect(moments.length).toBe(LENGTHS.length + FIRST);
      for (const moment of moments) expect(layoutMoments(core.layout().family)).toContain(`${screen}/${moment}`);
    }
  });

  it('keeps the selected fusion’s first-place mount cues through the final reveal without granting them before Collect', () => {
    const core = atChoice(null, false);
    const before = structuredClone(core.state()!.build);
    const index = chestOf(core.state()!)!.choices.indexOf(FUSION);
    expect(index).toBeGreaterThanOrEqual(0);
    const choice = composed(core);
    expect(core.act('card:' + index)).toBe('input');
    core.step();
    armed(core);
    expect(core.act(SKIP)).toBe('screen');
    expect(core.screen()).toEqual({ id: 'fusion', moment: FUSED.at(-1) });
    const state = core.state()!;
    const stages = chestTold(state, chestOf(state)!)[0]!;
    expect(stages).toHaveLength(2);
    const line = words('run.chest.choice_mount_two', { stage: nameOf(stages[0]!.id), stage_b: nameOf(stages[1]!.id) });
    const reveal = composed(core);
    for (const frame of [choice, reveal]) expect(frame.items.some(it => it.kind === 'text' && it.text === line)).toBe(true);
    expect(reveal.items.flatMap(it => it.kind !== 'text' && it.art?.address.endsWith('_cue.webp') ? [it.art.address] : []))
      .toEqual(stages.map(stage => cueAddress(stage.id)));
    expect(state.build).toEqual(before);
    expect(core.act(CONTINUE)).toBe('screen');
    expect(core.state()!.build).toEqual(before);
    expect(core.act('run.chest.collect')).toBe('input');
    core.step();
    for (const { element, stage } of stages) {
      expect(before.mutation[element] ?? 0).toBeLessThan(stage);
      expect(core.state()!.build.mutation[element]).toBe(stage);
    }
  });

  for (const { name, recipe, screen, moments } of KINDS) {
    it(`${name}: Moments 1, 2 and 3 pass by themselves, each for its length, counted from the step of the choice; Moment 4 stands until CONTINUE`, () => {
      const core = chosen(recipe, false);
      const rest = moments[moments.length - 1]!;
      const ticks = lengths(core);
      const hashAt = (): string | null => core.stateHash();
      ticks.forEach((length, i) => {
        // The step a moment begins in is its first: the first moment began in the step of the choice.
        for (let n = FIRST; n < length; n++) {
          expect(core.screen(), `moment ${i + FIRST}, step ${n}`).toEqual({ id: screen, moment: moments[i] });
          core.step();
        }
        if (i === 0) expect(core.screen(), 'the first moment is over after its length less the step of the choice').toEqual({ id: screen, moment: moments[FIRST] });
        else core.step();
        expect(core.screen()).toEqual({ id: screen, moment: moments[i + FIRST] });
      });
      expect(core.screen()).toEqual({ id: screen, moment: rest });
      // The card at rest stands: for as long again as the three moments together it does not move.
      for (let n = 0; n < ticks.reduce((a, b) => a + b, 0); n++) core.step();
      expect(core.screen()).toEqual({ id: screen, moment: rest });
      // Its one way on is CONTINUE; Skip is no control of it, and nothing of the chest is taken through it.
      expect(enabled(core)).toContain(CONTINUE);
      expect(enabled(core)).not.toContain(SKIP);
      const before = hashAt();
      for (const id of [SKIP, 'run.chest.collect', 'run.chest.redraw', 'card:0']) expect(core.act(id), id).toBe('none');
      expect(takeIntent(core, new Focus(), composed(core).controls, { kind: 'back' })).toBe('none');
      expect(core.screen()).toEqual({ id: screen, moment: rest });
      // CONTINUE is visual only (exact-rules D7): no input of the rules, and the summary stands with Collect.
      const inputs = core.replay()!.inputs.length;
      expect(core.act(CONTINUE)).toBe('screen');
      expect(core.replay()!.inputs.length).toBe(inputs);
      expect(hashAt()).toBe(before);
      expect(core.screen().id).toBe('chest');
      expect(chestOf(core.state()!)!.stage).toBe('summary');
      expect(enabled(core)).toContain('run.chest.collect');
      // The reveal does not come again for this chest; Collect makes the change.
      core.step();
      expect(core.screen().id).toBe('chest');
      expect(core.act('run.chest.collect')).toBe('input');
      core.step();
      expect(core.state()!.run.overlay).toBeNull();
      expect(core.ui().reveal ?? null).toBeNull();
    });

    it(`${name}: Skip on Moments 1 to 3 lands on the card at rest, by the button and by the key, and collects nothing`, () => {
      const rest = moments[moments.length - 1]!;
      let pressed = 0;
      for (let at = 0; at < LENGTHS.length; at++) {
        for (const by of ['button', 'key'] as const) {
          const core = chosen(recipe, false);
          const ticks = lengths(core);
          // To the moment asked: the lengths before it less the step of the choice, then armed (a press inside card_input_delay_s is not taken).
          const to = ticks.slice(0, at).reduce((a, b) => a + b, 0) - (at > 0 ? FIRST : 0);
          for (let n = 0; n < to; n++) core.step();
          expect(core.screen()).toEqual({ id: screen, moment: moments[at] });
          armed(core);
          if (core.screen().moment !== moments[at]) continue; // the guard outlasts this moment: its Skip is the next moment's
          expect(enabled(core)).toContain(SKIP);
          expect(enabled(core)).not.toContain(CONTINUE);
          expect(core.act(CONTINUE)).toBe('none');
          const taken = by === 'button' ? core.act(SKIP) : takeIntent(core, new Focus(), composed(core).controls, { kind: 'skip' });
          expect(taken).toBe('screen');
          expect(core.screen()).toEqual({ id: screen, moment: rest });
          expect(chestOf(core.state()!)!.stage).toBe('summary');
          core.step();
          expect(core.screen()).toEqual({ id: screen, moment: rest });
          pressed += 1;
        }
      }
      expect(pressed).toBeGreaterThan(0);
    });

    it(`${name}: with Quick Chests on no reveal starts and the summary stands at once; Not now starts none either`, () => {
      const quick = chosen(recipe, true);
      expect(quick.screen().id).toBe('chest');
      expect(quick.ui().reveal ?? null).toBeNull();
      const not = atChoice(recipe, false);
      expect(not.act('run.chest.not_now')).toBe('input');
      not.step();
      expect(not.screen().id).toBe('chest');
      expect(not.ui().reveal ?? null).toBeNull();
    });
  }

  it('Pause over the reveal holds its count; a chest collected under it takes the reveal with it', () => {
    const core = chosen(EVOLVE, false);
    const [first] = lengths(core);
    const left = core.ui().revealLeft!;
    expect(left).toBe(first! - FIRST);
    // A lost controller stands over it: the count stands for as long as the moment is.
    core.setControllerLost(true);
    for (let n = 0; n < first!; n++) core.step();
    expect(core.screen().id).toBe('controller_lost');
    expect(core.ui().revealLeft).toBe(left);
    core.setControllerLost(false);
    expect(core.screen()).toEqual({ id: 'evolution', moment: EVOLUTION[0] });
    // A replay's Collect comes whatever the screen shows: sent to the rules by the test's hand, it ends the reveal.
    armed(core);
    core.queueInputs([{ tick: core.state()!.run.gateTick, type: 'prompt', prompt: 'chestCollect' }]);
    core.step();
    expect(core.state()!.run.overlay).toBeNull();
    expect(core.ui().reveal ?? null).toBeNull();
    expect(core.screen().id).not.toBe('evolution');
  });
});
