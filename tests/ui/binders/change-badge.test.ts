// THE TAG OF A CARD ON THE CHOICE OF A CHANGE STANDS ON THE PLATE OF ITS OWN WORD.
// FOUND Dec 10, 2026, 2:26 AM MT by the keeper of the look sample on the page built from main 817cc4b7, on the
// real ride of a judged tape (upright phone, the choice of two changes): "the tag of the SECOND card (Evolution,
// over Thurible of Judgement) stands on a plate narrower than the first card's, and its first and last letters
// stand over the plate's two studs". WHY: a carried file of the choice of two lays its first card's tag as wide
// as `Evolution` asks and its second's as wide as `Fusion` asks (its sample is one of each), and the binder gave
// a card the word of its change and left the plate as the sample's. A chest that offers two evolutions, or a
// fusion before an evolution, set the longer word on the shorter plate.
// THE RULE HELD HERE: whatever a chest offers and in whatever order, a card's tag is as wide as the same file
// lays the tag of that word, and begins where the file begins it.
// WHAT IS RUN: the binder on every carried file of the screen (four shapes, three text sizes), under a chest a
// real ride opens at its choice (as tests/ui/binders/change-light.test.ts opens it), once for every order of
// changes the test makes. No name and no number of the game is typed: the changes are the data's first fusion
// and its parents' evolved forms; a tag's width is read from the file itself.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { fusions, settingNumber, weapons } from '../../../src/data/index';
import { ALWAYS_OPEN, partnerRelic } from '../../../src/sim/cards/pool';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { Ctx, DataId, Modules, Recipe, State } from '../../../src/sim/index';
import { chestOf } from '../../../src/ui/binders/chest';
import { bind, screens } from '../../../src/ui/binders/evolve_fuse_choice';
import type { LayoutElement } from '../../../src/ui/layouts';
import { words } from '../../../src/ui/words';
import { RIDES_LOOP_MS } from '../fit/patience';
import { WINDOWS, boundBy, everyFile, inWindow } from './screens3_helpers';

const SCREEN = screens[0];
const FIRST = 1;
const SEED = 1;
/** A hair of a layout's unit: what two widths of one file may differ by and be one. */
const HAIR = 1e-6;
const CAP = settingNumber('rank_cap');
const FUSION = Object.keys(fusions).find((id) => fusions[id]!.parents.every((p) => ALWAYS_OPEN.includes(p)))!;
const PARENTS = fusions[FUSION]!.parents as [DataId, DataId];
const evolve = (base: DataId): Recipe => ({ into: weapons[base]!.armoury['Evolved ID']!, kind: 'evolve', from: [base, partnerRelic(base)] });
const FUSE: Recipe = { into: FUSION, kind: 'fuse', from: [...PARENTS] };
/** The orders of changes a chest is made to offer: each kind alone, two of one kind, and the two kinds in both orders. */
const ORDERS: Record<string, Recipe[]> = {
  'one evolution': [evolve(PARENTS[0])],
  'one fusion': [FUSE],
  'two evolutions': [evolve(PARENTS[0]), evolve(PARENTS[1])],
  'an evolution, then a fusion': [evolve(PARENTS[0]), FUSE],
  'a fusion, then an evolution': [FUSE, evolve(PARENTS[1])],
};
/** The start of the key of a tag's word (game-plan/GAME-PLAN-text.md, run.chest.choice_badge_evolve and _fuse). */
const BADGE = 'run.chest.choice_badge_';

/** The two words a tag can say, as the page writes them. */
const said = new Set(['evolve', 'fuse'].map((kind) => words(`${BADGE}${kind}`)));

/** The state of a ride whose chest stands open at its choice of the given changes. */
function atChoice(recipes: Recipe[]): State {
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

/** Every tag on show under a list of elements, in the file's order. */
function tags(elements: LayoutElement[], out: LayoutElement[] = []): LayoutElement[] {
  for (const el of elements) {
    if (el.hidden === true) continue;
    if (el.text_key?.startsWith(BADGE) === true && el.box !== undefined) out.push(el);
    tags(el.children ?? [], out);
  }
  return out;
}

describe('the tag of a card on the choice of a change', () => {
  it('every file of the choice lays the tag of one word at one width and one height, and the two words at two widths', () => {
    const widths = new Set<number>();
    for (const { moment, family, size, file } of everyFile(SCREEN)) {
      const by = new Map<string, Set<string>>();
      for (const tag of tags(file.elements)) by.set(tag.text_key!, (by.get(tag.text_key!) ?? new Set()).add(`${tag.box![2]} ${tag.box![3]}`));
      expect(by.size, `${moment} ${family}${size}: a file lays a tag`).toBeGreaterThan(0);
      for (const [key, sizes] of by) expect([...sizes].length, `${moment} ${family}${size}: ${key}`).toBe(1);
      for (const key of by.keys()) widths.add(tags(file.elements).find((t) => t.text_key === key)!.box![2]!);
      if (by.size > 1) expect(new Set([...by.values()].map((s) => [...s][0]!.split(' ')[0])).size, `${moment} ${family}${size}: the two words ask two widths`).toBe(by.size);
    }
    expect(widths.size).toBeGreaterThan(1);
  }, RIDES_LOOP_MS);

  for (const [order, recipes] of Object.entries(ORDERS)) {
    it(`${order}: on the file the game lays for it, every card's tag is as wide as that file lays the tag of its word, and begins where the file begins it`, () => {
      const state = atChoice(recipes);
      const offered = chestOf(state)!.choices.length;
      expect(offered).toBe(recipes.length);
      // The file the flow lays (src/ui/flow.ts): the choice of two for more than one change, else the one of its kind.
      const kinds = new Set(recipes.map((r) => r.kind));
      const laid = everyFile(SCREEN).filter(({ file }) => {
        const own = tags(file.elements);
        return offered > 1 ? new Set(own.map((t) => t.text_key)).size > 1 : new Set(own.map((t) => t.text_key)).size === 1 && own[0]!.text_key === `${BADGE}${[...kinds][0]}`;
      });
      expect(laid.length).toBeGreaterThan(0);
      const off: string[] = [];
      let seen = 0;
      for (const { moment, family, size, file } of laid) {
        const wide = new Map(tags(file.elements).map((t) => [t.text_key!, t.box!]));
        const sample = tags(file.elements);
        const bound = tags(boundBy(bind, SCREEN, file, state));
        expect(bound.length, `${moment} ${family}${size}: as many tags as the file lays`).toBe(sample.length);
        bound.forEach((tag, i) => {
          seen += 1;
          const asked = wide.get(tag.text_key!);
          if (asked === undefined) { off.push(`${moment} ${family}${size}: tag ${i + 1} says ${tag.text_key}, a word the file lays no tag of`); return; }
          if (Math.abs(tag.box![2]! - asked[2]!) > HAIR || Math.abs(tag.box![3]! - asked[3]!) > HAIR || Math.abs(tag.box![0]! - sample[i]!.box![0]!) > HAIR || Math.abs(tag.box![1]! - sample[i]!.box![1]!) > HAIR) {
            off.push(`${moment} ${family}${size}: tag ${i + 1}, ${tag.text_key}: ${tag.box!.join(' ')} for ${asked[2]} by ${asked[3]} at ${sample[i]!.box![0]} ${sample[i]!.box![1]}`);
          }
        });
      }
      expect(seen).toBeGreaterThan(0);
      expect([off.length, ...off.slice(0, FIRST + FIRST + FIRST)]).toEqual([0]);
      // As the page composes it, in the four judged windows: the plate under a tag's word is one width for one word.
      let plates = 0;
      for (const moment of new Set(laid.map((l) => l.moment))) {
        for (const window of WINDOWS) {
          const made = inWindow(bind, SCREEN, moment, window, state);
          expect(made, `${moment} in ${window}`).not.toBeNull();
          const by = new Map<string, Set<number>>();
          for (const word of made!.items) {
            if (word.kind !== 'text' || !said.has(word.text)) continue;
            const plate = made!.items.filter((it) => it.kind !== 'text' && it.piece !== undefined && it.rect.x <= word.rect.x + HAIR && it.rect.x + it.rect.width >= word.rect.x + word.rect.width - HAIR
              && it.rect.y <= word.rect.y + HAIR && it.rect.y + it.rect.height >= word.rect.y + word.rect.height - HAIR).sort((x, y) => x.rect.width - y.rect.width)[0];
            expect(plate, `${moment} in ${window}: ${word.text} stands on a plate`).toBeDefined();
            by.set(word.text, (by.get(word.text) ?? new Set()).add(plate!.rect.width));
            plates += 1;
          }
          expect([...by.keys()].sort(), `${moment} in ${window}: the words on show`).toEqual([...new Set(recipes.map((r) => words(`${BADGE}${r.kind}`)))].sort());
          for (const [text, widths] of by) expect([...widths].length, `${moment} in ${window}: ${text} on one width of plate`).toBe(1);
        }
      }
      expect(plates).toBeGreaterThanOrEqual(WINDOWS.length * recipes.length);
    }, RIDES_LOOP_MS);
  }
});
