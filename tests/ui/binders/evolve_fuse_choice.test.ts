// The binder of the chest's choice of a change. A chest is dropped under the rider of a real ride (createSim on
// the registry of the game; the enemies of the test make the build through the cards and drop the chest where
// an elite would fall; the weapons call ready the recipes the test names), the rules open it at its choice, and
// the binder is run on every file of the screen: the four shapes at the three text sizes. No name and no number
// is typed: the changes are the data's first fusion, its parents and their evolved forms; every expected word
// is read from the data's text and the catalogue.
import '../fit/limit-loop';
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { fusions, relics, settingNumber, weapons } from '../../../src/data/index';
import { ALWAYS_OPEN, partnerRelic } from '../../../src/sim/cards/pool';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { Ctx, DataId, Modules, Recipe, Sim, State } from '../../../src/sim/index';
import { chestOf } from '../../../src/ui/binders/chest';
import { bind, changeOf, closesLine, screens, titleKey } from '../../../src/ui/binders/evolve_fuse_choice';
import { RUN_TELLS } from '../../../src/ui/binders/g2/card-run';
import { BINDERS } from '../../../src/ui/bound';
import { freshRunUi, runScreen } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { hasWords, nameOf, words } from '../../../src/ui/words';
import { plainRuled, ruled, sampleDressed } from './g3-rules';

const FIRST = 1;
const SEED = 1;
const CAP = settingNumber('rank_cap');
const SCREEN = screens[0];
const folder = new URL(`../../../src/ui/layouts/${SCREEN}/`, import.meta.url);
const NAMED = readdirSync(folder).sort().map((name) => ({ name, file: JSON.parse(readFileSync(new URL(name, folder), 'utf8')) as LayoutFile }));
const FILES: LayoutFile[] = NAMED.map((n) => n.file);

// The changes of the test, by the data: the first fusion whose two parents the first ride may be dealt, its
// parents, the evolved form of each.
const FUSION = Object.keys(fusions).find((id) => fusions[id]!.parents.every((p) => ALWAYS_OPEN.includes(p)))!;
const [PARENT_A, PARENT_B] = fusions[FUSION]!.parents as [DataId, DataId];
const evolvedId = (base: DataId): DataId => weapons[base]!.armoury['Evolved ID']!;
const evolve = (base: DataId): Recipe => ({ into: evolvedId(base), kind: 'evolve', from: [base, partnerRelic(base)] });
const FUSE: Recipe = { into: FUSION, kind: 'fuse', from: [PARENT_A, PARENT_B] };
const relicName = (id: DataId): string => (relics.items as Record<string, { name: string }>)[id]!.name;
const baseName = (id: DataId): string => weapons[id]!.armoury['Shown name']!;

/** The words a card of a recipe may show, by the data: [name, badge, uses, does], and the line of what it closes or keeps, given apart. */
function wordsOf(recipe: Recipe): string[] {
  const [a, b] = recipe.from as [DataId, DataId];
  if (recipe.kind === 'evolve') {
    return [weapons[a]!.armoury['Evolved name']!, words('run.chest.choice_badge_evolve'), words('run.chest.choice_uses_evolve', { weapon: baseName(a), relic: relicName(b) }), words(`card.evolved.${recipe.into}.desc`)];
  }
  return [fusions[recipe.into]!.armoury['Shown name']!, words('run.chest.choice_badge_fuse'), words('run.chest.choice_uses_fuse', { weapon_a: baseName(a), weapon_b: baseName(b) }), words(`card.fusion.${recipe.into}.desc`)];
}

function modulesOf(recipes: Recipe[]): Modules {
  const base = buildModules();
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
          for (let r = state.build.weapons.find((s) => s.item === parent)?.rank ?? 0; r < CAP; r++) ctx.modules.cards.grant(state, ctx, parent);
          ctx.modules.cards.grant(state, ctx, partnerRelic(parent));
        }
        ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
      },
    },
  };
}
function open(recipes: Recipe[]): Sim {
  const sim = createSim(firstRideStart(), SEED, 'computer', modulesOf(recipes));
  while (sim.state.run.overlay === null) sim.step([]);
  const wait = (): void => { for (let overlay = sim.state.run.overlay; overlay !== null && sim.state.run.gateTick < overlay.inputFrom; overlay = sim.state.run.overlay) sim.step([]); };
  wait();
  // The chest's reveal (the contract's revision 1), where the chests have it, is skipped.
  if (chestOf(sim.state)?.stage === 'reveal') { sim.step([{ type: 'skip' }]); wait(); }
  expect(chestOf(sim.state)?.stage).toBe('choice');
  expect(chestOf(sim.state)!.choices).toEqual(recipes.map((r) => r.into));
  return sim;
}

const shown = (el: LayoutElement): string => (el.text !== undefined ? el.text : el.text_key !== undefined ? words(el.text_key, el.vars) : nameOf(el.name_id ?? ''));
const hasText = (el: LayoutElement): boolean => el.text !== undefined || el.text_key !== undefined || el.name_id !== undefined;
function visible(elements: LayoutElement[]): LayoutElement[] {
  const out: LayoutElement[] = [];
  const walk = (list: LayoutElement[]): void => { for (const el of list) if (el.hidden !== true) { out.push(el); walk(el.children ?? []); } };
  walk(elements);
  return out;
}
function bound(state: State | null, file: LayoutFile): LayoutElement[] {
  const elements = structuredClone(file.elements);
  bind(elements, { screen: SCREEN, state, ui: freshRunUi(), file });
  return elements;
}
/** The cards on show: the place each is pressed by, and its words. */
function cardsShown(elements: LayoutElement[]): { at: number; said: string[] }[] {
  return visible(elements).filter((el) => el.name.startsWith('card ')).map((card) => {
    const m = /^card:(\d+)$/.exec(card.control ?? '');
    expect(m).not.toBeNull();
    return { at: Number(m![1]), said: visible(card.children ?? []).filter(hasText).map(shown) };
  });
}
const titles = (elements: LayoutElement[]): string[] => visible(elements).filter((el) => el.text_key?.startsWith('run.chest.choice_title_') === true).map(shown);

/**
 * On every file of the screen: each card on show is pressed by the place of a choice and says that choice's
 * words and no other; every choice is shown, in order (a file of one card shows its one); the header is the one named.
 * `extra` is the line of what each choice closes or keeps (null: none). Gives how often each was shown.
 */
function check(sim: Sim, recipes: Recipe[], extra: (string | null)[], title: string): number[] {
  const seenExtra = recipes.map(() => 0);
  for (const file of FILES) {
    const elements = bound(sim.state, file);
    expect(titles(elements)).toEqual([title]);
    const cards = cardsShown(elements);
    // Every choice is shown, in order, on a file of fewer cards too: the run is grown by a card a change (LR360:
    // "with no cap"; src/ui/binders/g2/card-run.ts). A file of one card tells no run and shows its one.
    const fileCards = new Set(visible(file.elements).filter((el) => el.name.startsWith('card ')).map((el) => el.name)).size;
    expect([...new Set(cards.map((c) => c.at))]).toEqual((fileCards < RUN_TELLS ? recipes.slice(0, fileCards) : recipes).map((_, i) => i));
    for (const card of cards) {
      const [name, badge, uses, does] = wordsOf(recipes[card.at]!) as [string, string, string, string];
      const line = extra[card.at]!;
      // (A file too narrow for whole cards sets a card's words apart, without its name: the name is asked below.)
      expect(card.said.length).toBeGreaterThan(0);
      for (const said of card.said) expect([name, badge, uses, does, line]).toContain(said);
      if (line !== null && card.said.includes(line)) seenExtra[card.at]! += 1;
    }
    // Each shown choice says its name and its kind somewhere on the file.
    for (const at of new Set(cards.map((c) => c.at))) {
      const said = cards.filter((c) => c.at === at).flatMap((c) => c.said);
      const [name, badge] = wordsOf(recipes[at]!) as [string, string];
      expect(said).toContain(name);
      expect(said).toContain(badge);
    }
    // ROW O4137: a card the carried file lays with the line of what its change uses, or of what it does, says
    // its choice's own (a narrow file lays some of its cards closed: those are asked no line they do not hold).
    const laid = [...new Set(visible(file.elements).filter((el) => el.name.startsWith('card ')).map((el) => el.name))];
    laid.slice(0, recipes.length).forEach((name, at) => {
      const keys = visible(file.elements).filter((el) => el.name === name).flatMap((card) => visible(card.children ?? [])).map((el) => el.text_key ?? '');
      const said = cards.filter((c) => c.at === at).flatMap((c) => c.said);
      const [, , uses, does] = wordsOf(recipes[at]!) as [string, string, string, string];
      if (keys.some((key) => key.startsWith('run.chest.choice_uses_'))) expect(said).toContain(uses);
      if (keys.some((key) => /^card\.(evolved|fusion)\..+\.desc$/.test(key))) expect(said).toContain(does);
    });
    expect(visible(elements).filter((el) => el.text_key === 'run.chest.not_now').length).toBe(FIRST);
    // The HUD under the choice is the run's.
    for (const el of visible(elements).filter((e) => e.text_key === 'run.hud.level')) expect(shown(el)).toBe(words('run.hud.level', { run_level: sim.state.xp.level }));
  }
  return seenExtra;
}

describe('the binder of the choice of a change', () => {
  it('is found by its file for the screen it names, and the data holds the words of the test\'s changes', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
    for (const key of [`card.fusion.${FUSION}.desc`, `card.evolved.${evolvedId(PARENT_A)}.desc`, `card.evolved.${evolvedId(PARENT_B)}.desc`]) expect(hasWords(key)).toBe(true);
    expect(changeOf(FUSION)).toEqual({ kind: 'fuse', into: FUSION, from: [PARENT_A, PARENT_B] });
    expect(changeOf(evolvedId(PARENT_A))).toEqual({ kind: 'evolve', into: evolvedId(PARENT_A), from: evolve(PARENT_A).from });
    expect(changeOf(PARENT_A)).toBeNull();
  });

  it('an evolution beside the fusion of its weapon: each card by its place, the evolved form "can still be fused", the fusion closes both parents', () => {
    const recipes = [evolve(PARENT_A), FUSE];
    const sim = open(recipes);
    const keeps = words('run.chest.choice_keeps_fusion', { weapon: weapons[PARENT_A]!.armoury['Evolved name']! });
    const closes = words('run.chest.choice_closes_both', { weapon_a: baseName(PARENT_A), weapon_b: baseName(PARENT_B) });
    const seen = check(sim, recipes, [keeps, closes], words('run.chest.choice_title_multi'));
    for (const n of seen) expect(n).toBeGreaterThan(0);
    // The file the flow shows for this state has both cards, and the place a card is pressed by is the rules' choice.
    const now = runScreen(sim.state, freshRunUi());
    expect(now.id).toBe(SCREEN);
    const mine = NAMED.filter((n) => n.name.startsWith(`${now.moment!}_`)).map((n) => n.file);
    expect(mine.length).toBeGreaterThan(0);
    for (const file of mine) expect(new Set(cardsShown(bound(sim.state, file)).map((c) => c.at)).size).toBe(recipes.length);
    const last = recipes.length - FIRST;
    sim.step([{ type: 'prompt', prompt: 'chestChoice', choice: chestOf(sim.state)!.choices[last]! }]);
    expect(chestOf(sim.state)!.places[0]).toMatchObject({ kind: recipes[last]!.kind, item: recipes[last]!.into });
  });

  it('one evolution alone: the header of one evolution, no line of closing or keeping; three changes: the header of a choice', () => {
    const one = [evolve(PARENT_B)];
    const sim = open(one);
    check(sim, one, [null], words('run.chest.choice_title_evolve'));
    const three = [evolve(PARENT_A), evolve(PARENT_B), FUSE];
    const all = open(three);
    const keep = (base: DataId) => words('run.chest.choice_keeps_fusion', { weapon: weapons[base]!.armoury['Evolved name']! });
    check(all, three, [keep(PARENT_A), keep(PARENT_B), words('run.chest.choice_closes_both', { weapon_a: baseName(PARENT_A), weapon_b: baseName(PARENT_B) })], words('run.chest.choice_title_multi'));
  });

  it('one fusion alone: the header and the words of a fusion on every file, and only the parents still in their base form are named as closed', () => {
    const one = [FUSE];
    const sim = open(one);
    const both = words('run.chest.choice_closes_both', { weapon_a: baseName(PARENT_A), weapon_b: baseName(PARENT_B) });
    expect(check(sim, one, [both], words('run.chest.choice_title_fuse'))[0]).toBeGreaterThan(0);
    expect(titleKey([changeOf(FUSION)!])).toBe('run.chest.choice_title_fuse');
    // A parent already evolved is not named (the form of a slot is the weapons' to write: here a copy of the state is given it).
    const state = structuredClone(sim.state);
    state.build.weapons.find((slot) => slot.item === PARENT_A)!.form = 'evolved';
    expect(closesLine(state, changeOf(FUSION)!, [FUSION])).toEqual({ key: 'run.chest.choice_closes', vars: { weapon: baseName(PARENT_B) } });
    const only = words('run.chest.choice_closes', { weapon: baseName(PARENT_B) });
    let said = 0;
    for (const file of FILES) said += cardsShown(bound(state, file)).filter((c) => c.said.includes(only)).length;
    expect(said).toBeGreaterThan(0);
    // Both evolved: nothing is closed, and no file says so.
    state.build.weapons.find((slot) => slot.item === PARENT_B)!.form = 'evolved';
    expect(closesLine(state, changeOf(FUSION)!, [FUSION])).toBeNull();
    for (const file of FILES) {
      const texts = visible(bound(state, file)).filter(hasText).map((el) => el.text_key ?? '');
      expect(texts.filter((key) => key.startsWith('run.chest.choice_closes') || key === 'run.chest.choice_keeps_fusion')).toEqual([]);
    }
  });

  it('leaves a file as it stands with no run on hand or no chest open, and never changes the file itself', () => {
    const sim = open([FUSE]);
    const closed = createSim(firstRideStart(), SEED, 'computer', buildModules());
    for (const file of FILES) {
      const before = JSON.stringify(file);
      // No run on hand: the file as carried, but for its rules, which are the kit's whatever is on hand (the pointed rule under the title, line 145; the plain rule over a card's closing line, line 146), and for its sample cards, drawn as a ride draws a card: no cut on a picture, a light behind it.
      expect(bound(null, file)).toEqual(sampleDressed(plainRuled(ruled(file.elements))));
      bound(sim.state, file);
      expect(JSON.stringify(file)).toBe(before);
      // No chest open: the cards are left as the file has them, their rules the kit's, their pictures whole and lit.
      const cards = (elements: LayoutElement[]) => elements.filter((el) => el.name.startsWith('card '));
      expect(cards(bound(closed.state, file))).toEqual(cards(sampleDressed(plainRuled(file.elements))));
    }
  });
});
