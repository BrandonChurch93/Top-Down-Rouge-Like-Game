// THE CHOICE BETWEEN TWO CHANGES SHOWS THE PICTURE OF WHAT EACH CHANGE MAKES, IN EVERY WINDOW (row O1745 of
// work/OWED.md, floor reader 3's finding of Dec 6, 2026, 3:20 AM MT: "evolve_fuse_choice / choice_two_changes,
// SIDEWAYS only: the weapon art squares of both cards blank; upright and in choice_one_evolution /
// choice_one_fusion sideways the art is drawn"; the screens app builder's yes of Dec 10, 2026, 2:11 AM MT).
// THE PLAN: game-plan/SCREENS-run.md, Screen 21 (each card shows what the change makes).
// WHAT IS READ, on main 817cc4b7: the sideways phone's three files of the moment hold the picture of what is made
// with a `crop` (the planning's picture cut to a small box), and src/ui/item-art.ts `artAddress` tells no file
// for a cut item's picture ("NOT BUILT: a `crop` of an item's picture (two places of the carried layouts)"), so
// such a place is a bare plate; src/ui/binders/evolve_fuse_choice.ts `bindChange` takes the cut off when it
// binds a card.
// WHAT IS HELD HERE:
// - LIVE, in the four windows: a ride with an evolution and a fusion both ready comes to the choice of the two,
//   and the composer tells the painter the file of what each change makes;
// - BOUND, on every carried file of the moment, a file a family and Text size: each card of the two shows one
//   picture of what its change makes, whole, and that picture is a file the site holds for the item;
// - AS CARRIED, laid with no ride (a still of the file's own sample): each card's picture of what is made is a
//   file the site holds too.
// No name of an item and no number of the game is typed: each is read from the data, the ride or the files.
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import { fusions, settingNumber, weapons } from '../../src/data/index';
import { ALWAYS_OPEN, partnerRelic } from '../../src/sim/cards/pool';
import { buildModules } from '../../src/sim/index';
import type { Ctx, DataId, Modules, Recipe, State } from '../../src/sim/index';
import { each } from '../../src/ui/bind';
import { SKIP } from '../../src/ui/binders/fusion';
import { bound } from '../../src/ui/bound';
import { artAddress, itemAddress, itemOf } from '../../src/ui/item-art';
import type { LayoutElement } from '../../src/ui/layouts';
import { FAMILIES, textScales } from '../../src/ui/window-rule';
import { WINDOW_NAMES, composed, handLimit, layoutFile, makeCore } from '../app/helpers';

/** The time limit of a test here that rides the real loop, in ms (the lead's rule of Dec 4, 2026, 1:22 AM MT). Its own, named. */
const RIDES_LOOP_MS = 240_000;
/** The time limit of a test here that reads the carried files, in ms (the same rule). Its own, named. */
const READS_FILES_MS = 60_000;

const FIRST = 1; // a tick and a rank count from one
const CAP = settingNumber('rank_cap');
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const SCREEN = 'evolve_fuse_choice';
const MOMENT = 'choice_two_changes';
/** A fusion both of whose parents a first ride may hold, and the evolution of its first parent: the two changes. */
const FUSION = Object.keys(fusions).find((id) => fusions[id]!.parents.every((p) => ALWAYS_OPEN.includes(p)))!;
const [PARENT_A, PARENT_B] = fusions[FUSION]!.parents as [DataId, DataId];
const EVOLVED: DataId = weapons[PARENT_A]!.armoury['Evolved ID']!;
const RECIPES: Recipe[] = [
  { into: EVOLVED, kind: 'evolve', from: [PARENT_A, partnerRelic(PARENT_A)] },
  { into: FUSION, kind: 'fuse', from: [PARENT_A, PARENT_B] },
];
const MADE = RECIPES.map((r) => r.into);

/** The rules of the game, with both recipes ready and an elite's chest dropped under the rider at the first tick (as tests/ui/reveal-art.test.ts makes its chest). */
function modules(): Modules {
  const base = buildModules();
  return {
    ...base,
    weapons: { ...base.weapons, readyRecipes: () => structuredClone(RECIPES) },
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
}
/** A ride of a window, stepped to the choice of the change. */
function toChoice(window: string): Core {
  const core = makeCore(window, undefined, modules);
  core.act('menu.title.ride');
  for (let n = 0; n < handLimit() && core.screen().id !== SCREEN; n++) {
    if (core.screen().id === 'chest') core.act(SKIP);
    core.step();
  }
  return core;
}
/** The files of single pictures the composer tells the painter now. */
const told = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind !== 'text' && item.art !== undefined ? [item.art.address] : []));
const shown = (el: LayoutElement): boolean => el.hidden !== true;
/** The cards of a file that are in sight, each once by its name, in the file's order. */
function cardsOf(elements: LayoutElement[]): LayoutElement[] {
  const seen = new Set<string>();
  return [...each(elements)].filter((el) => el.name.startsWith('card ') && shown(el) && !seen.has(el.name) && seen.add(el.name) !== undefined);
}
/** The pictures in sight of a card that name one of the things made: [the item the picture names, the file the painter would be told or null]. */
function madeIn(card: LayoutElement, made: readonly string[]): [string, string | null][] {
  const out: [string, string | null][] = [];
  for (const el of each([card])) {
    if (!shown(el) || el.picture === undefined) continue;
    const item = itemOf(el.picture);
    if (item !== null && made.includes(item)) out.push([item, artAddress(el)]);
  }
  return out;
}

describe('the choice between two changes shows the picture of what each change makes', () => {
  it('the windows are the showcase\'s, and the two changes are an evolution and a fusion of the data', () => {
    expect(WINDOWS.length).toBeGreaterThan(FIRST);
    expect(new Set(MADE).size).toBe(RECIPES.length);
  }, READS_FILES_MS);

  for (const window of WINDOWS) {
    it(`${window}, live: at the choice of the two the painter is told the file of what each change makes`, () => {
      const core = toChoice(window);
      expect(core.screen().id).toBe(SCREEN);
      expect(core.screen().moment).toBe(MOMENT);
      for (const id of MADE) expect(told(core), id).toContain(itemAddress(id));
    }, RIDES_LOOP_MS);
  }

  it('bound, on every carried file of the moment: each card shows the picture of what its change makes, a file the site holds', () => {
    const core = toChoice(WINDOWS[0]!);
    expect(core.screen().id).toBe(SCREEN);
    const state = core.state()!;
    const faults: string[] = [];
    let files = 0;
    for (const family of FAMILIES) for (const scale of textScales()) {
      const file = layoutFile(SCREEN, MOMENT, family, scale);
      const cards = cardsOf(bound(SCREEN, file, state, core.ui(), true).elements);
      files += 1;
      const where = `${family} at ${scale}`;
      if (cards.length !== MADE.length) faults.push(`${where}: ${cards.length} cards in sight for ${MADE.length} changes`);
      cards.forEach((card, at) => {
        const pictures = madeIn(card, MADE);
        if (pictures.length !== FIRST) faults.push(`${where}, card ${at + FIRST}: ${pictures.length} pictures of a thing made`);
        for (const [item, address] of pictures) {
          if (item !== MADE[at]) faults.push(`${where}, card ${at + FIRST}: shows ${item}, its change makes ${MADE[at]}`);
          if (address !== itemAddress(item)) faults.push(`${where}, card ${at + FIRST}: the painter is told ${address} for ${item}`);
        }
      });
    }
    expect(files).toBe(FAMILIES.length * textScales().length);
    expect(faults).toEqual([]);
  }, RIDES_LOOP_MS);

  it('as carried, laid with no ride: each card\'s picture of what is made is a file the site holds', () => {
    const faults: string[] = [];
    let places = 0;
    for (const family of FAMILIES) for (const scale of textScales()) {
      const file = layoutFile(SCREEN, MOMENT, family, scale);
      // What the file's own sample makes: the single items its cards' pictures name.
      for (const card of cardsOf(structuredClone(file.elements))) {
        for (const el of each([card])) {
          if (!shown(el) || el.picture === undefined) continue;
          const item = itemOf(el.picture);
          if (item === null) continue;
          places += 1;
          if (artAddress(el) !== itemAddress(item)) faults.push(`${family} at ${scale}, ${card.name}, "${el.name}": no file is told for ${el.picture}${el.crop === undefined ? '' : ', which the file cuts (crop)'}`);
        }
      }
    }
    expect(places).toBeGreaterThan(0);
    expect(faults).toEqual([]);
  }, READS_FILES_MS);
});
