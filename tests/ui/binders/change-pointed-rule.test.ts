// THE POINTED RULE UNDER THE TITLE OF THE CHOICE OF A CHANGE (the look sample's line evolve_fuse_choice 145 of
// research/round7/compose/STAND-INS.md Part 2: "The rule with its diamond under the title, on the plate"; the
// lead's order of Dec 9, 2026, 1:51 PM MT, LOOK SAMPLE FIRST). The carried files lay it by code, two hair lines
// and a diamond of `pips`, in the element `title banner rule`. Bound, each is the kit's three parts in the
// rule's own box: arm, star, arm mirrored (src/ui/pointed-rule.ts, G2's, the kit's rows `divider.arm` and
// `divider.star`; its own rule is held by tests/ui/binders/g2-pointed-rule.test.ts on the screens G2 binds, and
// here on this screen).
// WHAT IS RUN: the binder of the choice on every carried file of its screen (the shapes, three text sizes),
// under a chest a real ride opens at its choice (as tests/ui/binders/change-light.test.ts opens it) and with no
// run on hand, and the composer on the bound file in the four judged windows. No name and no number of the game
// is typed: the changes are the data's first fusion and its parents' evolved forms.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { fusions, settingNumber, weapons } from '../../../src/data/index';
import { ALWAYS_OPEN, partnerRelic } from '../../../src/sim/cards/pool';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { Ctx, DataId, Modules, Recipe, State } from '../../../src/sim/index';
import { chestOf } from '../../../src/ui/binders/chest';
import { each } from '../../../src/ui/bind';
import { bind, screens } from '../../../src/ui/binders/evolve_fuse_choice';
import { COMMITTED } from '../../../src/ui/kit-register';
import { RULE_ARM, RULE_STAR } from '../../../src/ui/pointed-rule';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../fit/patience';
import { byCode, pointed, pointedFaults } from './g3-rules';
import { WINDOWS, boundBy, everyFile, inWindow, momentsOf } from './screens3_helpers';

const SCREEN = screens[0];
const FIRST = 1;
const SEED = 1;
const CAP = settingNumber('rank_cap');
const FUSION = Object.keys(fusions).find((id) => fusions[id]!.parents.every((p) => ALWAYS_OPEN.includes(p)))!;
const PARENTS = fusions[FUSION]!.parents as [DataId, DataId];
const evolve = (base: DataId): Recipe => ({ into: weapons[base]!.armoury['Evolved ID']!, kind: 'evolve', from: [base, partnerRelic(base)] });
const RECIPES: Recipe[] = [evolve(PARENTS[0]), { into: FUSION, kind: 'fuse', from: [...PARENTS] }, evolve(PARENTS[1])];

/** The state of a ride whose chest stands open at its choice of the changes given (the test's three, where none is). */
function atChoice(recipes: Recipe[] = RECIPES): State {
  const base = buildModules();
  const modules: Modules = {
    ...base,
    weapons: { ...base.weapons, readyRecipes: () => structuredClone(recipes) },
    enemies: {
      ...base.enemies,
      init() {},
      move(state: State, ctx: Ctx) {
        if (state.clock.tick !== FIRST) return;
        for (const parent of PARENTS) {
          for (let r = state.build.weapons.find((s) => s.item === parent)?.rank ?? 0; r < CAP; r++) ctx.modules.cards.grant(state, ctx, parent);
          ctx.modules.cards.grant(state, ctx, partnerRelic(parent));
        }
        ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
      },
    },
  };
  const sim = createSim(firstRideStart(), SEED, 'computer', modules);
  while (sim.state.run.overlay === null) sim.step([]);
  const wait = (): void => { for (let o = sim.state.run.overlay; o !== null && sim.state.run.gateTick < o.inputFrom; o = sim.state.run.overlay) sim.step([]); };
  wait();
  if (chestOf(sim.state)?.stage === 'reveal') { sim.step([{ type: 'skip' }]); wait(); }
  expect(chestOf(sim.state)?.stage).toBe('choice');
  return sim.state;
}

describe('the pointed rule under the title of the choice of a change', () => {
  it('the kit holds the arm as a plate and the star as a piece, and the carried files a rule by code under the title in more shapes than one', () => {
    expect(COMMITTED.parts[RULE_ARM]?.kind).toBe('plate');
    expect(COMMITTED.parts[RULE_STAR]?.kind).toBe('piece');
    const families = new Set(everyFile(SCREEN).filter((c) => byCode(c.file.elements).length > 0).map((c) => c.family));
    expect(families.size).toBeGreaterThan(FIRST);
  }, READS_FILES_MS);

  it('NO RULE BY CODE IS LEFT, with a choice open and with no run on hand: where a file carries one, a pointed rule of the kit stands under the same name', () => {
    let rules = 0;
    for (const state of [atChoice(), null]) {
      for (const { moment, family, size, file } of everyFile(SCREEN)) {
        const at = `${moment} ${family}${size}${state === null ? ', no run' : ''}`;
        const was = byCode(file.elements);
        const bound = boundBy(bind, SCREEN, file, state);
        expect(byCode(bound).map((el) => el.name), `${at}: rules by code left`).toEqual([]);
        const names = state && (family === 'computer' || family === 'ipad')
          ? [...each(bound)].filter(el => el.name === 'new weapon').map(() => 'change name divider') : [];
        expect(pointed(bound).map((el) => el.name), `${at}: title then each name`).toEqual([...was.map(el => el.name), ...names]);
        rules += was.length;
      }
    }
    expect(rules).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  it('EACH IS THE KIT\'S THREE PARTS in the rule\'s own box, which is the box the file gave its rule by code: arm, star in the middle at the box\'s height, arm mirrored', () => {
    const state = atChoice();
    let seen = 0;
    for (const { moment, family, size, file } of everyFile(SCREEN)) {
      const carried = byCode(file.elements);
      const all = pointed(boundBy(bind, SCREEN, file, state));
      expect(all.filter(rule => rule.name !== 'change name divider')).toHaveLength(carried.length);
      all.forEach((rule, i) => {
        const at = `${moment} ${family}${size}, ${rule.name}`;
        if (rule.name !== 'change name divider') expect(rule.box, `${at}: the title rule keeps its box`).toEqual(carried[i]!.box);
        expect(pointedFaults(rule), at).toEqual([]);
        seen += 1;
      });
    }
    expect(seen).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  it('IN THE FOUR WINDOWS every whole rule gives arm, star, arm; the two clipped cards also show their leading arm', () => {
    const state = atChoice();
    let stars = 0;
    for (const window of WINDOWS) {
      for (const moment of momentsOf(SCREEN)) {
        const page = inWindow(bind, SCREEN, moment, window, state);
        expect(page).not.toBeNull();
        const shown = page!.items.flatMap(item => item.kind !== 'text' &&
          (item.piece?.part === RULE_STAR || item.piece?.part === RULE_ARM) ? [item] : []);
        const title = window === 'phoneUpright' || (window === 'ipad' && moment !== 'choice_one_fusion');
        const names = window === 'wide' || window === 'ipad'
          ? moment.startsWith('choice_one_') ? 1 : moment === 'choice_many_scrolling' && window === 'wide' ? 3 : 2
          : 0;
        const whole = names + Number(title);
        // LR360: the three-recipe fixture grows even the two-card file. Where the cut passes
        // through the left arm, its star and right arm must NOT be submitted outside the window.
        const cut = (window === 'wide' && moment === 'choice_two_changes') ||
          (window === 'ipad' && moment === 'choice_many_scrolling');
        const expected = Array.from({ length: whole }, () => [RULE_ARM, RULE_STAR, RULE_ARM]).flat();
        if (cut) expected.push(RULE_ARM);
        expect(shown.map(i => i.piece!.part), `${window} ${moment}`).toEqual(expected);
        for (const [index, item] of shown.entries()) {
          if (cut && index === shown.length - 1) {
            expect(item.clip!.x).toBe(item.rect.x);
            expect(item.clip!.width).toBeGreaterThan(0);
            expect(item.clip!.width).toBeLessThan(item.rect.width);
          } else expect(item.clip?.width ?? item.rect.width).toBeCloseTo(item.rect.width);
        }
        stars += whole;
      }
    }
    expect(stars).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);
});
