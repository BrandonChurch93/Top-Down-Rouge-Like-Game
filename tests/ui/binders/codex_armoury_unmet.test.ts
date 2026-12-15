// AN ENTRY OF THE ARMOURY NOT YET MET ANSWERS, AND ITS DETAIL IS THE DARK FORM (the keeper's row O3267; the
// lead's ruling fr7r7 of Dec 11, 2026, 7:44 PM MT, on floor reader 7's question Q3):
//   "A FAULT: an entry of the Armoury not yet met answers as a body of the Bestiary does. Selected (by focus
//   under Q1, by tap, click or Confirm) the detail shows its dark form with menu.codex.unmet (Not yet found,
//   GAME-PLAN-text.md l.594) and, for an evolved form or a fusion, its hint (l.597, l.598); no name and no lore.
//   Ground: SCREENS-menus.md l.197 and l.503 (the same shell as the Bestiary), GAME-PLAN-settings.md l.296
//   (Enter or Space opens detail), LR243 (1) (it can still be selected) and (2) (it names the Codex); l.246
//   speaks of what is drawn, not of what answers."
// The floor reader's own test holds the app (tests/app/armoury-entry-not-met-answers.test.ts, on his line); this
// file holds the binder: the reducer and what the detail shows, on every file of the entry's moment.
//
// THE DARK FORM, the build's own layout as the Bestiary's lock's detail is (src/ui/binders/codex_bestiary.ts
// `veil`), NOT APPROVED, on the file of the entry's own moment (`armouryMoment`):
//   the picture is the silhouette under a padlock, as a tile the file composed dark wears it;
//   `menu.codex.unmet` stands where the name stood; the material is not shown;
//   where the entry's words stood stands its hint: an evolved form's `menu.codex.hint_evolve`, a fusion's
//   `menu.codex.hint_fuse`, and for a found weapon not yet revealed where it is found (`menu.codex.found_where`,
//   GAME-PLAN-text.md l.599, "Unseen found weapon"), as the row of the next weapon to find says it;
//   no recipe's box is shown (l.598: "recipes found by play"), and what stood under the boxes comes up.
// No number of the game and no word of the game is typed here.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { count, each, named } from '../../../src/ui/bind';
import { fusions, levels } from '../../../src/data/index';
import { LINE_STYLES, armouryMoment, bind, controlOf, entries, evolvedOf, foundAt, foundWeapons, isDark, isMet, linkOf, press, recipesOf, relicOf, sectionOf, show, shownView, tilesOf, wordsKey, baseWeapons, chosenIn } from '../../../src/ui/binders/codex_armoury';
import type { ArmouryView, Section } from '../../../src/ui/binders/codex_armoury';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { widths } from '../../../src/ui/own-words';
import { nameOf, words } from '../../../src/ui/words';
import { judge } from '../fit/measure';
import { freshRunUi } from '../../../src/ui/flow';
import { WINDOWS, everyFile, said, wordFaults } from './screens3_helpers';

await widths();

const SCREEN = 'codex_armoury';
const UNMET = 'menu.codex.unmet';
const HINTS: Readonly<Record<Exclude<Section, 'relic'>, string>> = { weapon: 'menu.codex.found_where', evolved: 'menu.codex.hint_evolve', fusion: 'menu.codex.hint_fuse' };
const files = everyFile(SCREEN);
/** An account that has met nothing but what every account holds from the start. */
const none = (chosen?: string): ArmouryView => ({ wallet: shownView().wallet, revealed: [], made: [], bought: [], ...(chosen === undefined ? {} : { chosen }) });
/** The entries such an account has not met: the found weapons, the evolved forms and the fusions. */
const DARK = entries().filter((id) => !isMet(none(), id));
const filesOf = (id: string): LayoutFile[] => files.filter((f) => f.moment === armouryMoment(id)).map((f) => f.file);
const at = (id: string, file: LayoutFile): string => `${id} on ${armouryMoment(id)} ${file.shape} ${file.text_scale}`;
/** Every file of each dark entry's moment with the entry chosen by an account that has not met it. */
const shown = (room: boolean): { id: string; file: LayoutFile; elements: LayoutElement[]; where: string }[] => DARK.flatMap((id) => filesOf(id).map((file) => {
  const elements = structuredClone(file.elements);
  show(elements, none(id), room ? file : undefined);
  return { id, file, elements, where: at(id, file) };
}));
const detailOf = (elements: LayoutElement[]): LayoutElement[] => [...each([named(elements, 'detail')!])].filter((el) => el.hidden !== true);
const RECIPE = /^(?:tile )?(?:evolve|fuse) \w+ /;
const [Y, H] = [1, 3] as const;

describe('the Armoury: an entry not yet met answers (O3267)', () => {
  it('there are such entries in three sections, and every one has files of its moment', () => {
    expect(new Set(DARK.map(sectionOf))).toEqual(new Set(Object.keys(HINTS)));
    for (const id of DARK) expect(filesOf(id).length, id).toBeGreaterThan(0);
  });

  it('the tile of an entry not met answers: the entry is the one chosen', () => {
    for (const id of DARK) expect(press(none(), controlOf(`tile not met ${id}`)), id).toEqual({ kind: 'stay', view: none(id) });
  });

  it('a link of a recipe to an entry not met answers the same', () => {
    let dark = 0;
    const recipes = [...baseWeapons().map((id) => `evolve ${id}`), ...Object.keys(fusions).map((id) => `fuse ${id}`)];
    for (const recipe of recipes) for (const n of [1, 2, 3]) {
      const control = controlOf(`tile ${recipe} link ${n}`);
      const end = linkOf(control)!;
      if (isMet(none(), end)) continue;
      dark += 1;
      expect(press(none(), control), control).toEqual({ kind: 'stay', view: none(end) });
    }
    expect(dark).toBeGreaterThan(0);
  });
});

describe('the Armoury: the detail of an entry not yet met is its dark form (O3267)', () => {
  // SEEN on a still of the first form of the cure (the well of the locked kept, the glow alone taken): no tile of
  // the list was marked, since a layout's `effect` is painted by no one; the gold rim of the chosen well is what
  // says which entry the detail shows. LR487 point 30 with LR514's note: what marks a tile is drawn on a locked
  // tile as on any tile; the silhouette and the padlock stay.
  it('each is shown on every file of its moment; its tile is a silhouette under its padlock still, in the well of the chosen tile, with its glow', () => {
    for (const id of DARK) for (const file of filesOf(id)) {
      const sample = tilesOf(file.elements).find((t) => t.id === chosenIn(file.elements))!.tile as LayoutElement & { effect?: string };
      const dark = tilesOf(file.elements).find((t) => isDark(t.tile))!.tile;
      expect(sample.effect, at(id, file)).toBeDefined();
      const elements = structuredClone(file.elements);
      expect(() => show(elements, none(id)), at(id, file)).not.toThrow();
      const tile = tilesOf(elements).find((t) => t.id === id)!.tile as LayoutElement & { effect?: string };
      expect(tile.name, at(id, file)).toBe(`tile not met ${id}`);
      expect(isDark(tile), at(id, file)).toBe(true);
      expect(tile.part, at(id, file)).toBe(sample.part);
      expect(tile.part, at(id, file)).not.toBe(dark.part);
      expect(tile.effect, at(id, file)).toBe(sample.effect);
      const [picture, darkPicture] = [tile.children!.find((k) => k.picture !== undefined)! as LayoutElement & { darken?: number }, dark.children!.find((k) => k.picture !== undefined)! as LayoutElement & { darken?: number }];
      expect(picture.darken, at(id, file)).toBe(darkPicture.darken);
      // One tile alone wears the chosen well, and every other tile not met keeps the well of the locked.
      expect(tilesOf(elements).filter((t) => t.tile.part === sample.part).map((t) => t.id), at(id, file)).toEqual([id]);
      expect(tilesOf(elements).filter((t) => isDark(t.tile) && t.id !== id && t.tile.part !== dark.part).map((t) => t.id), at(id, file)).toEqual([]);
      expect(tilesOf(elements).filter((t) => (t.tile as LayoutElement & { effect?: string }).effect !== undefined).map((t) => t.id), at(id, file)).toEqual([id]);
    }
  });

  it('the file so laid says which entry it shows (`chosenIn`): the dark tile that wears the glow', () => {
    for (const { id, elements, where } of shown(false)) expect(chosenIn(elements), where).toBe(id);
    // A file as composed is read as before: its chosen tile is a lit one.
    for (const { file } of files) { const chosen = chosenIn(file.elements); if (chosen !== null) expect(isDark(tilesOf(file.elements).find((t) => t.id === chosen)!.tile)).toBe(false); }
  });

  it('`menu.codex.unmet` stands where the name stood, by its key, in the style of the dark words', () => {
    for (const { elements, where } of shown(false)) {
      const name = detailOf(elements).find((el) => el.name === 'entry name')!;
      expect(name.text_key, where).toBe(UNMET);
      expect(name.vars, where).toBeUndefined();
      expect(said(name), where).toBe(words(UNMET));
      expect(name.style, where).toBe(LINE_STYLES.dark[0]);
    }
  });

  it('no word of the detail holds the name of the entry, and no line is named by it', () => {
    for (const { id, elements, where } of shown(false)) {
      const told = detailOf(elements).filter((el) => el.text_key !== undefined || el.name_id !== undefined);
      expect(told.filter((el) => el.name_id === id || said(el).toLowerCase().includes(nameOf(id).toLowerCase())).map((el) => el.name), where).toEqual([]);
    }
  });

  it('the entry\'s own words stand nowhere on the screen', () => {
    for (const { id, elements, where } of shown(false)) expect([...each(elements)].filter((el) => el.text_key === wordsKey(id)).map((el) => el.name), where).toEqual([]);
  });

  it('where its words stood stands its hint: an evolved form\'s, a fusion\'s, and for a found weapon where it is found', () => {
    for (const { id, elements, where } of shown(false)) {
      const hint = detailOf(elements).find((el) => el.name === 'entry words')!;
      const key = HINTS[sectionOf(id) as Exclude<Section, 'relic'>];
      expect(hint.text_key, where).toBe(key);
      const found = foundAt(id);
      if (found === null) { expect(hint.vars, where).toBeUndefined(); expect(said(hint), where).toBe(words(key)); continue; }
      expect(foundWeapons(), where).toContain(id);
      expect(said(hint), where).toBe(words(key, { land: levels.find((l) => l.code === found.land)!.name, level: count(found.level) }));
    }
  });

  it('the hint stands right under the rule, where the lists set the words of an entry that has no material (the fusion\'s files)', () => {
    const under = (elements: LayoutElement[]): number => {
      const [rule, body] = [named(elements, 'entry rule')!, named(elements, 'entry words')!];
      return body.box![Y]! - (rule.box![Y]! + rule.box![H]!);
    };
    // The lists' own rule, read off every file composed without a material: one distance, in the four windows.
    const bare = files.filter((f) => named(f.file.elements, 'entry words') !== null && named(f.file.elements, 'entry material') === null);
    expect(new Set(bare.map((f) => f.file.shape)).size).toBe(WINDOWS.length);
    const composed = new Set(bare.map((f) => under(f.file.elements)));
    expect(composed.size).toBe(1);
    const off = shown(false).filter(({ elements }) => !composed.has(under(elements))).map(({ where }) => where);
    expect(off).toEqual([]);
  });

  it('the picture is the silhouette under a padlock, as a tile the file composed dark wears it', () => {
    for (const { id, file, elements, where } of shown(false)) {
      const dark = tilesOf(file.elements).find((t) => isDark(t.tile))!.tile;
      const [darkPicture, darkLock] = [dark.children!.find((k) => k.picture !== undefined)! as LayoutElement & { darken?: number }, dark.children!.find((k) => k.icon !== undefined)!];
      const portraits = detailOf(elements).filter((el) => el.name.endsWith(' picture') && !RECIPE.test(el.name) && (el.children ?? []).some((k) => k.picture !== undefined) && !el.name.includes('next to find'));
      expect(portraits.map((el) => el.name), where).toEqual([`tile not met ${id} picture`]);
      const portrait = portraits[0]!;
      expect(portrait.part, where).toBe(dark.part);
      expect(isDark(portrait), where).toBe(true);
      const picture = portrait.children!.find((k) => k.picture !== undefined)! as LayoutElement & { darken?: number };
      expect(picture.picture, where).toContain(`/${id}.`);
      expect(picture.darken, where).toBe(darkPicture.darken);
      const lock = portrait.children!.find((k) => k.icon !== undefined)!;
      expect(lock.icon, where).toBe(darkLock.icon);
      // The padlock keeps its share of the picture's room and stands in its middle, at its foot, inside the well.
      const [X, W] = [0, 2] as const;
      expect(lock.box![W]! / portrait.box![W]!, where).toBeCloseTo(darkLock.box![W]! / dark.box![W]!, 1);
      expect(Math.abs(lock.box![X]! + lock.box![W]! / 2 - portrait.box![W]! / 2), where).toBeLessThanOrEqual(1);
      expect(lock.box![Y]! + lock.box![H]!, where).toBeLessThanOrEqual(portrait.box![H]!);
      expect(lock.icon_h, where).toBe(lock.box![H]);
    }
  });

  it('the material is not shown, nor the notice of a weapon revealed', () => {
    for (const { elements, where } of shown(false)) expect(detailOf(elements).filter((el) => el.name === 'entry material' || el.name === 'revealed').map((el) => el.name), where).toEqual([]);
  });

  it('no recipe\'s box is shown: no head, no link, no line (recipes are found by play)', () => {
    for (const { elements, where } of shown(false)) expect(detailOf(elements).filter((el) => RECIPE.test(el.name)).map((el) => el.name), where).toEqual([]);
  });

  it('the row of the next weapon to find is left out under a dark entry, which says where it is found itself (the lists\' proposal 4)', () => {
    let rows = 0;
    for (const { file, elements, where } of shown(false)) {
      if (named(file.elements, 'row next to find') === null) continue;
      rows += 1;
      expect(detailOf(elements).filter((el) => el.name === 'row next to find').map((el) => el.name), where).toEqual([]);
    }
    expect(rows).toBeGreaterThan(0);
  });

  it('nothing else stands in the detail: the picture, the words where the name stood, the rule under them and the hint', () => {
    for (const { id, elements, where } of shown(false)) {
      const kids = (named(elements, 'detail')!.children ?? []).filter((el) => el.hidden !== true).map((el) => el.name).sort();
      expect(kids, where).toEqual([`tile not met ${id} picture`, 'entry name', 'entry rule', 'entry words'].sort());
    }
  });

  it('with its room given, every word of the dark form is a text key the data holds and fits its box', () => {
    const misses: string[] = [];
    for (const { file, elements, where } of shown(true)) {
      expect(wordFaults(elements), where).toEqual([]);
      // ROW O4098: the words judged are counted on each file, so that the fit is not asked of nothing.
      let judged = 0;
      for (const el of detailOf(elements)) {
        if (el.text_key === undefined && el.name_id === undefined) continue;
        judged += 1;
        if (!judge(el, file, said(el)).fits) misses.push(`${where} | ${el.name}`);
      }
      expect(judged, where).toBeGreaterThan(0);
    }
    expect(misses).toEqual([]);
  });

  it('the screen\'s binder lays it for the road\'s view, in the four windows', () => {
    for (const id of DARK) for (const file of filesOf(id)) {
      const elements = structuredClone(file.elements);
      bind(elements, { screen: SCREEN, state: null, ui: freshRunUi(), file, view: none(id) });
      expect(tilesOf(elements).find((t) => t.id === id)!.tile.name, at(id, file)).toBe(`tile not met ${id}`);
      expect(named(elements, 'entry name')!.text_key, at(id, file)).toBe(UNMET);
    }
    expect(new Set(files.map((f) => f.file.shape)).size).toBe(WINDOWS.length);
  });

  it('GUARD: an entry met is shown as before: named, with its own words (green before the cure too)', () => {
    const met = entries().find((id) => isMet(none(), id) && recipesOf(id).length > 0 && relicOf(id) !== '' && evolvedOf(id) !== '')!;
    // ROW O4098: the files the loop walks are counted, so that the entry met is not asked of nothing.
    expect(filesOf(met).length, met).toBeGreaterThan(0);
    for (const file of filesOf(met)) {
      const elements = structuredClone(file.elements);
      show(elements, none(met));
      expect(named(elements, 'entry words')!.text_key, at(met, file)).toBe(wordsKey(met));
      expect(chosenIn(elements), at(met, file)).toBe(met);
    }
  });
});
