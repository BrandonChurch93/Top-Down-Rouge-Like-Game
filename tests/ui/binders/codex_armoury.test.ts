// The Armoury's binder: tiles open or dark by what the account revealed and made, the recipes' names of the
// data, the revealed notice and the next weapon to find. Every expectation is read from the data, the fixture
// or the layout as carried.
import { describe, expect, it } from 'vitest';
import { count, each, named } from '../../../src/ui/bind';
import { BINDERS, bound } from '../../../src/ui/bound';
import { fusions, levels, relics, weapons } from '../../../src/data/index';
import { saveA, saveB } from '../../../src/ui/binders/fixtures/account';
import { DETAILS, armouryMoment, bind, chosenIn, evolvedOf, foundAt, foundWeapons, isDark, isMet, nextToFind, relicOf, screens, show, shownView, tilesOf } from '../../../src/ui/binders/codex_armoury';
import type { ArmouryView } from '../../../src/ui/binders/codex_armoury';
import type { LayoutElement } from '../../../src/ui/layouts';
import { freshRunUi } from '../../../src/ui/flow';
import { nameOf, words } from '../../../src/ui/words';
import { WINDOWS, boundBy, everyFile, fileOf, inWindow, momentsOf, said, wordFaults } from './screens3_helpers';

const SCREEN = 'codex_armoury';
const files = everyFile(SCREEN);
const TABS = ['menu.codex.tab_armoury', 'menu.codex.tab_bestiary', 'menu.codex.tab_achievements'];
const a = shownView();
const sb = saveB();
const b: ArmouryView = { wallet: sb.wallet, revealed: sb.revealed, made: sb.made, bought: sb.bought };
const laid = (elements: LayoutElement[], view: ArmouryView): LayoutElement[] => {
  const copy = structuredClone(elements);
  show(copy, view);
  return copy;
};
const openIn = (elements: LayoutElement[]): string[] => tilesOf(elements).filter((t) => !isDark(t.tile)).map((t) => t.id);
/** The account a file was composed for: the fixture its wallet names, with the recipes its open tiles show made. */
const viewIn = (elements: LayoutElement[]): ArmouryView => {
  const base = said(named(elements, 'wallet')!) === count(a.wallet) ? a : b;
  expect(said(named(elements, 'wallet')!)).toBe(count(base.wallet));
  return { ...base, made: openIn(elements).filter((id) => id in fusions || Object.keys(weapons).some((w) => evolvedOf(w) === id)) };
};
const entries = (): string[] => [...Object.keys(weapons), ...Object.keys(weapons).map(evolvedOf), ...relics.order, ...Object.keys(fusions)];

describe('the binder of the Armoury', () => {
  it('is found by its file; every file lists every weapon, evolved form, relic and fusion of the data, each once', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
    for (const { file } of files) {
      expect(tilesOf(file.elements).map((t) => t.id).sort()).toEqual(entries().sort());
      for (const { tile, id } of tilesOf(file.elements)) if (!isDark(tile)) expect(tile.name).toBe(`tile ${nameOf(id)}`);
    }
  });

  it('the found weapons and their levels are the data\'s; the next to find is the first not revealed, by land and level', () => {
    expect(foundWeapons().length).toBeGreaterThan(0);
    for (const id of foundWeapons()) expect(levels.some((l) => l.code === foundAt(id)!.land)).toBe(true);
    expect(nextToFind(a)).toBe(foundWeapons()[0]);
    expect(b.revealed.every((id) => foundWeapons().includes(id))).toBe(true);
    expect(nextToFind(b)).toBe(foundWeapons().find((id) => !b.revealed.includes(id)));
    expect(nextToFind({ ...a, revealed: foundWeapons() })).toBeNull();
    for (const id of entries()) expect(isMet(a, id)).toBe(foundAt(id) === null && !(id in fusions) && !Object.keys(weapons).some((w) => evolvedOf(w) === id));
  });

  it('each file is the account it was composed for laid over it: Save A early, Save B later, with the recipes its tiles show made', () => {
    expect(saveA().revealed).toEqual(a.revealed);
    for (const { file, moment } of files) {
      const view = viewIn(file.elements);
      expect(laid(file.elements, view)).toEqual(file.elements);
      // The tiles are open or dark by the account, tile for tile.
      for (const { tile, id } of tilesOf(file.elements)) expect(isDark(tile)).toBe(!isMet(view, id));
      if (moment === armouryMoment(chosenIn(fileOf(SCREEN, DETAILS[Object.keys(DETAILS)[0]!]!).elements)!)) expect(view).toEqual(a);
    }
    for (const [chosen, moment] of Object.entries(DETAILS)) {
      expect(momentsOf(SCREEN)).toContain(moment);
      for (const c of files.filter((f) => f.moment === moment)) expect(chosenIn(c.file.elements)).toBe(chosen);
      expect(armouryMoment(chosen)).toBe(moment);
    }
    expect(armouryMoment(foundWeapons().find((id) => !(id in DETAILS))!)).toBeNull();
  });

  it('the detail names its recipes from the data: the weapon, its relic and its evolved form; a fusion\'s two parents', () => {
    let evolves = 0;
    let fuses = 0;
    for (const { file } of files) {
      for (const el of each(laid(file.elements, viewIn(file.elements)))) {
        const evolve = /^evolve (\w+) line (\d)$/.exec(el.name);
        if (evolve !== null && el.text_key === 'menu.codex.recipe_evolve') {
          expect(said(el)).toBe(words('menu.codex.recipe_evolve', { weapon: nameOf(evolve[1]!), relic: nameOf(relicOf(evolve[1]!)) }));
          evolves += 1;
        }
        if (evolve !== null && el.name_id !== undefined) expect(el.name_id).toBe(evolvedOf(evolve[1]!));
        const fuse = /^fuse (\w+) line (\d)$/.exec(el.name);
        if (fuse !== null && el.text_key === 'menu.codex.recipe_fuse') {
          const [x, y] = fusions[fuse[1]!]!.parents;
          expect(said(el)).toBe(words('menu.codex.recipe_fuse', { weapon_a: nameOf(x!), weapon_b: nameOf(y!) }));
          fuses += 1;
        }
      }
    }
    expect(evolves).toBeGreaterThan(0);
    expect(fuses).toBeGreaterThan(0);
  });

  it('a reveal opens the weapon\'s tile and moves the next to find on; a recipe made opens its tile and names the fusion in the detail', () => {
    for (const { file } of files) {
      const view = viewIn(file.elements);
      const next = nextToFind(view)!;
      const more = { ...view, revealed: [...view.revealed, next] };
      const elements = laid(file.elements, more);
      const tile = tilesOf(elements).find((t) => t.id === next)!.tile;
      const sample = tilesOf(file.elements).find((t) => !isDark(t.tile) && t.id !== chosenIn(file.elements))!.tile;
      expect(isDark(tile)).toBe(false);
      expect(tile.name).toBe(`tile ${nameOf(next)}`);
      expect(tile.part).toBe(sample.part);
      expect(Object.keys(tile.children![0]!).sort()).toEqual(Object.keys(sample.children![0]!).sort());
      expect(tile.box).toEqual(tilesOf(file.elements).find((t) => t.id === next)!.tile.box);
      const after = nextToFind(more)!;
      const where = named(elements, 'next to find words 2')!;
      expect(said(where)).toBe(words(where.text_key!, { land: levels.find((l) => l.code === foundAt(after)!.land)!.name, level: count(foundAt(after)!.level) }));
      expect([...each([named(elements, 'row next to find')!])].find((k) => k.picture !== undefined)!.picture).toContain(`/${after}.`);
      // Every found weapon revealed: nothing is left to find, the row is not drawn.
      expect(named(laid(file.elements, { ...view, revealed: foundWeapons() }), 'row next to find')!.hidden).toBe(true);
      // A recipe taken back closes its tile again, to the file's own dark look.
      for (const id of view.made) {
        const less = { ...view, made: view.made.filter((m) => m !== id) };
        if (id === chosenIn(file.elements)) expect(() => laid(file.elements, less)).toThrow();
        else expect(tilesOf(laid(file.elements, less)).find((t) => t.id === id)!.tile.name).toBe(`tile not met ${id}`);
      }
      // A dark fusion of the detail, once made, is named with its recipe.
      const dark = [...each(elements)].find((el) => /^fuse \w+ line 1$/.test(el.name) && el.name_id === undefined);
      if (dark !== undefined) {
        const fusion = /^fuse (\w+) line/.exec(dark.name)![1]!;
        const made = laid(file.elements, { ...view, made: [...view.made, fusion] });
        const [x, y] = fusions[fusion]!.parents;
        expect(said(named(made, `fuse ${fusion} line 1`)!)).toBe(nameOf(fusion));
        expect(said(named(made, `fuse ${fusion} line 2`)!)).toBe(words('menu.codex.recipe_fuse', { weapon_a: nameOf(x!), weapon_b: nameOf(y!) }));
        expect(isDark(named(made, `tile fuse ${fusion} link 3`)!)).toBe(false);
        expect(isDark(tilesOf(made).find((t) => t.id === fusion)!.tile)).toBe(false);
      }
    }
  });

  it('the notice of a revealed weapon shows while it is not bought; an entry not met has no detail', () => {
    const noticed = files.filter((f) => named(f.file.elements, 'revealed') !== null);
    expect(noticed.length).toBeGreaterThan(0);
    for (const { file } of noticed) {
      const view = viewIn(file.elements);
      const chosen = chosenIn(file.elements)!;
      expect(view.revealed).toContain(chosen);
      expect(named(laid(file.elements, view), 'revealed')!.hidden).toBeUndefined();
      expect(named(laid(file.elements, { ...view, bought: [chosen] }), 'revealed')!.hidden).toBe(true);
      expect(() => laid(file.elements, { ...view, revealed: view.revealed.filter((id) => id !== chosen) })).toThrow();
      // Until the save exists the account is Save A, which has not met this entry: the file stays as composed.
      expect(boundBy(bind, SCREEN, file)).toEqual(file.elements);
    }
  });

  it('every word is a text key the data holds; it composes in the four windows with the three tabs as controls', () => {
    for (const { file } of files) expect(wordFaults(boundBy(bind, SCREEN, file))).toEqual([]);
    for (const window of WINDOWS) {
      for (const moment of momentsOf(SCREEN)) {
        const made = inWindow(bind, SCREEN, moment, window);
        if (made === null) continue;
        expect(made.items.length).toBeGreaterThan(0);
        for (const id of TABS) expect(made.controls.filter((k) => k.id === id).length).toBe(1);
      }
      for (const moment of Object.values(DETAILS)) expect(inWindow(bind, SCREEN, moment, window)).not.toBeNull();
    }
  });

  it('leaves the file untouched, and a screen opened from outside as its file stands', () => {
    const file = fileOf(SCREEN, Object.values(DETAILS)[0]!);
    const before = JSON.stringify(file);
    expect(bound(SCREEN, file, null, freshRunUi(), true)).not.toBe(file);
    expect(JSON.stringify(file)).toBe(before);
    expect(bound(SCREEN, file, null, freshRunUi(), false)).toBe(file);
  });
});
