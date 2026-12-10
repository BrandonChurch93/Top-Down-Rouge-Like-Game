// The picture of the thing made, through the reveal of a live ride, in the four windows (the lead's finding of
// 9:09 AM MT, Dec 5, 2026, on evolution_m3 and fusion_m3 of the iPad and the upright phone: "is it the stills
// moment ... or does the game not draw it there"). Held here, of the game and not of a file's sample: at the
// choice of the change and at Moments 3 and 4 of its reveal (game-plan/SCREENS-run.md l.633, l.677: the new card,
// then the card at rest) the composer tells the painter the file of the thing made, in every window. The chest
// is dropped under the rider of a real ride and the change is chosen through the app's own controls, as
// tests/app/reveal.test.ts makes its chest. No name and no number is typed.
import './fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import { fusions, settingNumber, weapons } from '../../src/data/index';
import { ALWAYS_OPEN, partnerRelic } from '../../src/sim/cards/pool';
import { buildModules } from '../../src/sim/index';
import type { Ctx, DataId, Modules, Recipe, State } from '../../src/sim/index';
import { MOMENTS as EVOLUTION } from '../../src/ui/binders/evolution';
import { MOMENTS as FUSED, SKIP } from '../../src/ui/binders/fusion';
import { itemAddress } from '../../src/ui/item-art';
import { WINDOW_NAMES, composed, handLimit, makeCore } from '../app/helpers';

const FIRST = 1;
const CAP = settingNumber('rank_cap');
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const FUSION = Object.keys(fusions).find((id) => fusions[id]!.parents.every((p) => ALWAYS_OPEN.includes(p)))!;
const [PARENT_A, PARENT_B] = fusions[FUSION]!.parents as [DataId, DataId];
const EVOLVED: DataId = weapons[PARENT_A]!.armoury['Evolved ID']!;
const CHOICE = 'evolve_fuse_choice';
const KINDS: { name: string; recipe: Recipe; screen: string; moments: readonly string[] }[] = [
  { name: 'an evolution', recipe: { into: EVOLVED, kind: 'evolve', from: [PARENT_A, partnerRelic(PARENT_A)] }, screen: 'evolution', moments: EVOLUTION },
  { name: 'a fusion', recipe: { into: FUSION, kind: 'fuse', from: [PARENT_A, PARENT_B] }, screen: 'fusion', moments: FUSED },
];

/** The rules of the game, with one ready recipe and an elite's chest dropped under the rider at the first tick. */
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
/** The files of single pictures the composer tells the painter now. */
const told = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind !== 'text' && item.art !== undefined ? [item.art.address] : []));

describe('the picture of the thing made, through the reveal of a live ride', () => {
  it('the four windows are the showcase\'s', () => {
    expect(WINDOWS.length).toBeGreaterThan(FIRST);
  });

  for (const window of WINDOWS) {
    for (const { name, recipe, screen, moments } of KINDS) {
      it(`${window}, ${name}: at the choice, on the new card and on the card at rest the painter is told its file`, () => {
        const made = itemAddress(recipe.into);
        const core = makeCore(window, undefined, modulesOf(recipe));
        core.act('menu.title.ride');
        for (let n = 0; n < handLimit() && core.screen().id !== CHOICE; n++) {
          if (core.screen().id === 'chest') core.act(SKIP);
          core.step();
        }
        expect(core.screen().id).toBe(CHOICE);
        expect(told(core), CHOICE).toContain(made);
        for (let n = 0; n < handLimit(); n++) {
          const overlay = core.state()!.run.overlay;
          if (overlay === null || core.state()!.run.gateTick >= overlay.inputFrom) break;
          core.step();
        }
        expect(core.act('card:0')).toBe('input');
        core.step();
        // The last two moments of the reveal show the card of the thing made: each is met, and each tells its file.
        const cards = moments.slice(-2);
        const met = new Set<string>();
        for (let n = 0; n < handLimit() && met.size < cards.length; n++) {
          const at = core.screen();
          if (at.id === screen && cards.includes(at.moment!) && !met.has(at.moment!)) {
            met.add(at.moment!);
            expect(told(core), `${screen}/${at.moment}`).toContain(made);
          }
          core.step();
        }
        expect([...met]).toEqual(cards);
      });
    }
  }
});
