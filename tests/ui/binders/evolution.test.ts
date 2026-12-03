// The binder of the resting card of a change. A chest is dropped under the rider of a real ride (createSim on
// the registry of the game; the enemies of the test make the build through the cards and drop the chest where
// an elite would fall; the weapons call ready the one recipe the test names), the change is chosen through the
// rules, and the binder is run on every file of the screen: the four shapes at the three text sizes. No name
// and no number is typed: the changes are the data's first fusion the first ride may be dealt, and the evolved
// form of its first parent; every expected word is read from the data's text and the catalogue.
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { fusions, relics, settingNumber, weapons } from '../../../src/data/index';
import { ALWAYS_OPEN, partnerRelic } from '../../../src/sim/cards/pool';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { Ctx, DataId, Modules, Recipe, Sim, State } from '../../../src/sim/index';
import { chestOf } from '../../../src/ui/binders/chest';
import { bannerKey, bind, madeChange, screens } from '../../../src/ui/binders/evolution';
import { changeOf } from '../../../src/ui/binders/evolve_fuse_choice';
import { BINDERS } from '../../../src/ui/bound';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { nameOf, words } from '../../../src/ui/words';

const FIRST = 1;
const SEED = 1;
const CAP = settingNumber('rank_cap');
const SCREEN = screens[0];
const folder = new URL(`../../../src/ui/layouts/${SCREEN}/`, import.meta.url);
const FILES: LayoutFile[] = readdirSync(folder).sort().map((name) => JSON.parse(readFileSync(new URL(name, folder), 'utf8')) as LayoutFile);

const FUSION = Object.keys(fusions).find((id) => fusions[id]!.parents.every((p) => ALWAYS_OPEN.includes(p)))!;
const [PARENT_A, PARENT_B] = fusions[FUSION]!.parents as [DataId, DataId];
const EVOLVED: DataId = weapons[PARENT_A]!.armoury['Evolved ID']!;
const EVOLVE: Recipe = { into: EVOLVED, kind: 'evolve', from: [PARENT_A, partnerRelic(PARENT_A)] };
const FUSE: Recipe = { into: FUSION, kind: 'fuse', from: [PARENT_A, PARENT_B] };
const relicName = (id: DataId): string => (relics.items as Record<string, { name: string }>)[id]!.name;
const baseName = (id: DataId): string => weapons[id]!.armoury['Shown name']!;
/** What the card of each change says, by the data: its name, what it does, what it used. */
const SAID: Record<string, string[]> = {
  [EVOLVED]: [weapons[PARENT_A]!.armoury['Evolved name']!, words(`card.evolved.${EVOLVED}.desc`), words('run.chest.choice_uses_evolve', { weapon: baseName(PARENT_A), relic: relicName(partnerRelic(PARENT_A)) })],
  [FUSION]: [fusions[FUSION]!.armoury['Shown name']!, words(`card.fusion.${FUSION}.desc`), words('run.chest.choice_uses_fuse', { weapon_a: baseName(PARENT_A), weapon_b: baseName(PARENT_B) })],
};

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
/** A ride whose chest stands open past its reveal; with a recipe, the change is chosen through the rules. */
function open(recipes: Recipe[]): Sim {
  const sim = createSim(firstRideStart(), SEED, 'computer', modulesOf(recipes));
  while (sim.state.run.overlay === null) sim.step([]);
  const wait = (): void => { for (let overlay = sim.state.run.overlay; overlay !== null && sim.state.run.gateTick < overlay.inputFrom; overlay = sim.state.run.overlay) sim.step([]); };
  wait();
  // The chest's reveal (the contract's revision 1), where the chests have it, is skipped.
  if (chestOf(sim.state)?.stage === 'reveal') { sim.step([{ type: 'skip' }]); wait(); }
  for (const recipe of recipes) {
    expect(chestOf(sim.state)?.stage).toBe('choice');
    sim.step([{ type: 'prompt', prompt: 'chestChoice', choice: recipe.into }]);
    expect(chestOf(sim.state)!.places[0]).toMatchObject({ kind: recipe.kind, item: recipe.into });
  }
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
/** The resting card of a file: the card that holds words. */
const cardOf = (elements: LayoutElement[]): LayoutElement => visible(elements).find((el) => el.name.startsWith('card ') && visible(el.children ?? []).some(hasText))!;
const banner = (elements: LayoutElement[]): string[] => visible(elements).filter((el) => /^run\.(evolve|fuse)\.title$/.test(el.text_key ?? '')).map(shown);

/** On every file: the banner says the kind, the card says the change's words and no other, its picture is the change's. */
function check(sim: Sim, recipe: Recipe): void {
  const change = madeChange(sim.state)!;
  expect(change).toEqual(changeOf(recipe.into));
  expect(FILES.length).toBeGreaterThan(0);
  for (const file of FILES) {
    const elements = bound(sim.state, file);
    expect(banner(elements)).toEqual([words(bannerKey(change))]);
    const card = cardOf(elements);
    const parts = visible(card.children ?? []);
    expect(parts.filter(hasText).map(shown).sort()).toEqual([...SAID[recipe.into]!].sort());
    const art = parts.filter((el) => el.picture !== undefined);
    expect(art.length).toBeGreaterThan(0);
    for (const el of art) expect(el.picture!.split('/').pop()!.split('.')[0]).toBe(recipe.into);
    // The way on is the file's own.
    expect(visible(elements).filter((el) => el.text_key === 'run.evolve.continue').length).toBe(FIRST);
    // The HUD under the card is the run's.
    for (const el of visible(elements).filter((e) => e.text_key === 'run.hud.level')) expect(shown(el)).toBe(words('run.hud.level', { run_level: sim.state.xp.level }));
  }
}

describe('the binder of the resting card of a change', () => {
  it('is found by its file for the screen it names; the banner has a word for each kind', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
    expect(words(bannerKey(changeOf(EVOLVED)!))).toBe(words('run.evolve.title'));
    expect(words(bannerKey(changeOf(FUSION)!))).toBe(words('run.fuse.title'));
    expect(words('run.evolve.title')).not.toBe(words('run.fuse.title'));
  });

  it('an evolution chosen from the chest: its name, what it does, what it used, its picture, under the banner of an evolution', () => {
    check(open([EVOLVE]), EVOLVE);
  });

  it('a fusion chosen from the chest: the same of the fusion, under the banner of a fusion', () => {
    expect(SAID[FUSION]).not.toEqual(SAID[EVOLVED]);
    check(open([FUSE]), FUSE);
  });

  it('leaves a file as it stands with no run on hand, no chest open or a chest that made no change, and never changes the file itself', () => {
    const made = open([EVOLVE]);
    const plain = open([]);
    expect(chestOf(plain.state)).not.toBeNull();
    expect(madeChange(plain.state)).toBeNull();
    const closed = createSim(firstRideStart(), SEED, 'computer', buildModules());
    expect(madeChange(closed.state)).toBeNull();
    const cards = (elements: LayoutElement[]) => elements.filter((el) => el.name.startsWith('card '));
    for (const file of FILES) {
      const before = JSON.stringify(file);
      expect(bound(null, file)).toEqual(file.elements);
      bound(made.state, file);
      expect(JSON.stringify(file)).toBe(before);
      for (const state of [plain.state, closed.state]) {
        const elements = bound(state, file);
        expect(cards(elements)).toEqual(cards(file.elements));
        expect(banner(elements)).toEqual(banner(file.elements));
      }
    }
  });
});
