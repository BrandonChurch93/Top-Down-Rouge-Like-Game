// The Armoury's binder: tiles open or dark by what the account revealed and made, the recipes' names of the
// data, the revealed notice and the next weapon to find. Every expectation is read from the data, the fixture
// or the layout as carried.
import '../fit/limit-files';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { count, each, named } from '../../../src/ui/bind';
import { BINDERS, bound } from '../../../src/ui/bound';
import { fusions, levels, views, weapons } from '../../../src/data/index';
import { saveA, saveB } from '../../../src/ui/binders/fixtures/account';
import { SHAPES, armouryMoment, entries, materialKey, recipesOf, sectionOf, wordsKey, bind, chosenIn, evolvedOf, foundAt, foundWeapons, isDark, isMet, nextToFind, pillHold, relicOf, screens, show, shownView, tilesOf } from '../../../src/ui/binders/codex_armoury';
import { widths, wordWidth } from '../../../src/ui/own-words';
import type { ArmouryView } from '../../../src/ui/binders/codex_armoury';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { freshRunUi } from '../../../src/ui/flow';
import { hasWords, nameOf, words } from '../../../src/ui/words';
import { judge } from '../fit/measure';
import owed from './codex_owed.json';
import { WINDOWS, asCarried, boundBy, everyFile, fileOf, inWindow, momentsOf, said, wordFaults } from './screens3_helpers';
import { BACK, FOUND_KIND, SECTION_CHIPS, TABS as TAB_SCREENS, closed, controlOf, linkOf, press } from '../../../src/ui/binders/codex_armoury';
import { liveControls, pressFaults } from './screens3_helpers';
import type { Dead } from './screens3_helpers';

// The table of widths is its own chunk of the game: it is here before anything is measured.
await widths();

const SCREEN = 'codex_armoury';
/** The entries the lists composed a detail for, each with its moment: read from the files. */
const DETAILS: Record<string, string> = Object.fromEntries(Object.values(SHAPES).map((moment) => [chosenIn(fileOf(SCREEN, moment).elements)!, moment]));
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
    for (const id of entries()) expect(Object.values(SHAPES), id).toContain(armouryMoment(id));
    expect(armouryMoment(SCREEN)).toBeNull();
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
      expect(boundBy(bind, SCREEN, file)).toEqual(asCarried(file.elements));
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

describe('every entry of the Armoury on the composed detail of its shape (the lead\'s ruling of Dec 3, 1:37 AM MT)', () => {
  /** The padding of every pill as composed: by its moment, its window, its Text size and its place. */
  const PADS = new Map<string, number>();
  for (const { moment, file } of files) for (const el of each(file.elements)) {
    if (pillHold(el) === null || el.box === undefined) continue;
    PADS.set([moment, file.shape, file.text_scale, el.box[0]!, el.box[2]!].join(' | '), el.box[2]! - wordWidth(el, file)!);
  }
  /** An account that has met every entry and bought nothing. */
  const whole = (chosen: string): ArmouryView => ({ wallet: shownView().wallet, revealed: foundWeapons(), made: entries().filter((id) => sectionOf(id) === 'evolved' || sectionOf(id) === 'fusion'), bought: [], chosen });
  const detailOf = (elements: LayoutElement[]): LayoutElement[] => [...each([named(elements, 'detail')!])].filter((el) => el.hidden !== true);
  const filesOf = (moment: string): LayoutFile[] => files.filter((f) => f.moment === moment).map((f) => f.file);

  it('names every entry of the four sections, each with a recipe and words of its own', () => {
    const all = entries();
    expect(new Set(all).size).toBe(all.length);
    expect(all.sort()).toEqual(tilesOf(fileOf(SCREEN, SHAPES.evolve).elements).map((t) => t.id).sort());
    for (const id of all) {
      expect(recipesOf(id).length, id).toBeGreaterThan(0);
      expect(hasWords(wordsKey(id)), id).toBe(true);
      const material = materialKey(id);
      expect(material !== null, id).toBe(sectionOf(id) === 'weapon');
      if (material !== null) expect(hasWords(material), material).toBe(true);
    }
  });

  it('shows each entry on every file of its moment: chosen, named, its own words, its recipes from the data', () => {
    for (const id of entries()) {
      const moment = armouryMoment(id)!;
      for (const file of filesOf(moment)) {
        const elements = structuredClone(file.elements);
        show(elements, whole(id));
        const at = `${id} on ${moment} ${file.shape} ${file.text_scale}`;
        expect(chosenIn(elements), at).toBe(id);
        expect(wordFaults(elements), at).toEqual([]);
        const detail = detailOf(elements);
        const by = (name: string): LayoutElement | undefined => detail.find((el) => el.name === name);
        expect(said(by('entry name')!), at).toBe(words('menu.codex.entry_name', { item_caps: nameOf(id).toUpperCase() }));
        expect(by('entry words')!.text_key, at).toBe(wordsKey(id));
        expect(by('entry material')?.text_key ?? null, at).toBe(materialKey(id));
        for (const recipe of recipesOf(id)) {
          const line = by(`${recipe.kind} ${recipe.id} line 2`)!;
          if (recipe.kind === 'evolve') {
            expect(by(`evolve ${recipe.id} line 1`)!.name_id, at).toBe(evolvedOf(recipe.id));
            expect(said(line), at).toBe(words('menu.codex.recipe_evolve', { weapon: nameOf(recipe.id), relic: nameOf(relicOf(recipe.id)) }));
          } else {
            const [a, b] = fusions[recipe.id]!.parents;
            expect(by(`fuse ${recipe.id} line 1`)!.name_id, at).toBe(recipe.id);
            expect(said(line), at).toBe(words('menu.codex.recipe_fuse', { weapon_a: nameOf(a!), weapon_b: nameOf(b!) }));
          }
        }
        // No word of the entry the file was composed for is left in the detail.
        const sample = chosenIn(file.elements)!;
        if (sample !== id && !recipesOf(id).some((r) => r.id === sample)) expect(detail.filter((el) => el.name.includes(` ${sample} `)).map((el) => el.name), at).toEqual([]);
      }
    }
  });

  it('a fusion not made stands dark in a weapon\'s detail, and a weapon revealed and not bought wears the notice', () => {
    for (const id of entries().filter((e) => recipesOf(e).some((r) => r.kind === 'fuse') && sectionOf(e) === 'weapon')) {
      const fusion = recipesOf(id).find((r) => r.kind === 'fuse')!.id;
      for (const file of filesOf(armouryMoment(id)!)) {
        const elements = structuredClone(file.elements);
        show(elements, { ...whole(id), made: [] });
        const detail = detailOf(elements);
        expect(detail.find((el) => el.name === `fuse ${fusion} line 1`)!.text_key, id).toBe('menu.codex.unmet');
        expect(isDark(detail.find((el) => el.name === `tile fuse ${fusion} link 3`)!), id).toBe(true);
        expect(detail.some((el) => el.name === 'revealed'), id).toBe(foundAt(id) !== null);
      }
    }
  });

  it('refuses an entry on a file of another moment, and an entry the account has not met', () => {
    const file = fileOf(SCREEN, SHAPES.evolve);
    const other = entries().find((id) => armouryMoment(id) === SHAPES.fuse)!;
    expect(() => show(structuredClone(file.elements), whole(other))).toThrow();
    const dark = entries().find((id) => armouryMoment(id) === SHAPES.evolve && sectionOf(id) === 'evolved')!;
    expect(() => show(structuredClone(file.elements), { ...whole(dark), made: [] })).toThrow();
  });

  it('PICKED: every word of every entry fits its detail; the pills whose word the composed pill did not hold, by name, at each Text size', () => {
    const misses = new Set<string>();
    const picked = new Set<string>();
    const faults: string[] = [];
    const [X, Y, W, H] = [0, 1, 2, 3] as const;
    const meet = (p: number[], q: number[]): boolean => p[X]! < q[X]! + q[W]! && q[X]! < p[X]! + p[W]! && p[Y]! < q[Y]! + q[H]! && q[Y]! < p[Y]! + p[H]!;
    for (const id of entries()) {
      for (const file of filesOf(armouryMoment(id)!)) {
        const elements = structuredClone(file.elements);
        const changed = show(elements, whole(id), file);
        const place = (el: LayoutElement): string => `${id} | ${el.name.replace(/ [a-z_]+ (line|head)/, ' $1')} | ${file.shape} | ${file.text_scale}`;
        for (const el of detailOf(elements)) {
          if (el.text_key === undefined && el.name_id === undefined) continue;
          if (!judge(el, file, said(el)).fits) misses.add(place(el));
        }
        const pane = named(elements, 'detail')!;
        const beside = (pane.children ?? []).filter((k) => k.hidden !== true && k.box !== undefined);
        for (const { el, was } of changed) {
          expect(pillHold(el), place(el)).not.toBeNull();
          // The pill keeps the padding it was composed with: its width less its word's is what the file's own pill had, up to the half or the unit it stands on.
          const [now, before] = [el.box![W]! - wordWidth(el, file)!, PADS.get([armouryMoment(id), file.shape, file.text_scale, was.box![X]!, was.box![W]!].join(' | '))];
          expect(before, place(el)).toBeDefined();
          if (now < before! - 1e-6 || now >= before! + 1) faults.push(`${place(el)}: the pill's padding is ${now}, composed ${before}`);
          // It keeps its point, stays in the pane, and comes upon nothing it did not stand on as composed.
          const kept = pillHold(el) === 'left' ? [el.box![X]!, was.box![X]!] : [el.box![X]! + el.box![W]! / 2, was.box![X]! + was.box![W]! / 2];
          if (Math.abs(kept[0]! - kept[1]!) > 1e-6 || el.box![Y] !== was.box![Y] || el.box![H] !== was.box![H]) faults.push(`${place(el)}: the pill left its point`);
          if (el.box![X]! < 0 || el.box![X]! + el.box![W]! > pane.box![W]!) faults.push(`${place(el)}: the pill leaves the pane`);
          for (const k of beside) if (k !== el && meet(k.box!, el.box!) && !meet(k.box!, was.box!)) faults.push(`${place(el)}: the pill comes upon ${k.name}`);
          if (!judge(was, file, said(el)).fits) picked.add(place(el));
        }
      }
    }
    console.log(['armoury PICKED: pills that took their word\'s width where the composed pill did not hold it: ' + picked.size, ...[...picked].sort()].join('\n'));
    expect(faults).toEqual([]);
    expect([...misses].sort()).toEqual([]);
    expect([...picked].sort()).toEqual([...(owed.codex_armoury_picked as string[])].sort());
  });

  it('a pill that shows the word it was composed with stays as composed', () => {
    for (const { file } of files) {
      const sample = chosenIn(file.elements);
      if (sample === null) continue;
      const elements = structuredClone(file.elements);
      let changed: unknown[] = [];
      try { changed = show(elements, viewIn(file.elements), file); } catch { continue; }
      expect(changed, `${sample} ${file.shape} ${file.text_scale}`).toEqual([]);
    }
  });
});

describe('the Armoury\'s reducer', () => {
  const dead = (view: ArmouryView): Dead[] => [
    { is: (id) => id.startsWith(controlOf('tile not met ')), why: 'an entry not met is a silhouette with a padlock and has no detail (SCREENS-menus.md l.246)' },
    { is: (id) => linkOf(id) !== null && !isMet(view, linkOf(id)!), why: 'a link of a recipe to an entry not met: it leads to a silhouette, which has no detail (SCREENS-menus.md l.246)' },
    { is: (id) => id === controlOf('row next to find'), why: 'a line to read (the next weapon to find and its level), composed with the role row; the plan gives it no press' },
  ];

  it('takes every control a composed moment leaves live, or names it dead', () => {
    for (const moment of momentsOf(SCREEN)) {
      const view = viewIn(fileOf(SCREEN, moment).elements);
      const ids = liveControls((elements) => show(elements, view), SCREEN, moment);
      expect(ids.length, moment).toBeGreaterThan(0);
      expect(pressFaults((id) => press(view, id) !== null, ids, dead(view)), moment).toEqual([]);
    }
  });

  it('a tab stays or opens its sibling, a chip goes to its section, a tile met opens its detail, a tile not met does nothing', () => {
    for (const [tab, screen] of Object.entries(TAB_SCREENS)) {
      const step = press(a, tab)!;
      if (screen === SCREEN) expect(step).toEqual({ kind: 'stay', view: a });
      else expect(step).toEqual({ kind: 'swap', view: a, screen });
      expect(BINDERS[screen]).toBeDefined();
    }
    for (const [chip, section] of Object.entries(SECTION_CHIPS)) expect(press(a, chip)).toEqual({ kind: 'stay', view: { ...a, section } });
    for (const id of entries()) {
      const step = press(a, controlOf(`tile ${nameOf(id)}`));
      if (!isMet(a, id)) { expect(step, id).toBeNull(); continue; }
      expect(step, id).toEqual({ kind: 'stay', view: { ...a, chosen: id } });
      expect(closed(step!.view), id).toEqual(a);
      expect(armouryMoment(id), id).not.toBeNull();
    }
    expect(press(a, SCREEN)).toBeNull();
    expect(press(a, controlOf(`tile not met ${entries().find((id) => !isMet(a, id))!}`))).toBeNull();
    // A link of a recipe's box leads to the entry it pictures, where that entry is met.
    for (const id of entries()) {
      for (const recipe of recipesOf(id)) {
        const ends = recipe.kind === 'evolve' ? [recipe.id, relicOf(recipe.id), evolvedOf(recipe.id)] : [...fusions[recipe.id]!.parents, recipe.id];
        ends.forEach((end, at) => {
          const control = controlOf(`tile ${recipe.kind} ${recipe.id} link ${at + 1}`);
          expect(linkOf(control), control).toBe(end);
          expect(press({ ...b, chosen: id }, control), control).toEqual(isMet(b, end) ? { kind: 'stay', view: { ...b, chosen: end } } : null);
        });
      }
    }
  });
});

describe('the road\'s Back on the Armoury (G, Dec 3, 2:23 AM: Back comes to the reducer first)', () => {
  it('is left to the road, with an entry chosen or none: no window holds a detail without its list', () => {
    expect(press(a, BACK)).toBeNull();
    const met = entries().find((id) => isMet(a, id))!;
    expect(press({ ...a, chosen: met }, BACK)).toBeNull();
    for (const c of everyFile(SCREEN)) expect(tilesOf(c.file.elements).length, `${c.moment} ${c.family}${c.size}`).toBeGreaterThan(1);
  });
});

// O1338 (the mapper's row; G2's mail of Dec 4, 2026, 11:07 PM MT): the binder typed the store's column
// "Opened by" and read its cell by a pattern of its own. What opens an entry is the data's own view
// (src/data/views.ts `views.unlocks`): its kinds, and for a weapon found on a level its land and level.
describe('where a found weapon is found is the data\'s own view of what opens it (O1338)', () => {
  const SOURCE = readFileSync(new URL('../../../src/ui/binders/codex_armoury.ts', import.meta.url), 'utf8');
  const locks = views.unlocks.locks;
  const byView = Object.keys(locks).filter((id) => locks[id]!.kind === FOUND_KIND);

  it('the binder types no column of the plan\'s store', () => {
    expect(SOURCE).not.toContain(views.unlocks.cell);
  });

  it('the kind the binder reads a find by is a kind of the view', () => {
    expect(views.unlocks.kinds).toContain(FOUND_KIND);
  });

  it('every entry the view opens by a find is found at the view\'s land and level', () => {
    expect(byView.length).toBeGreaterThan(0);
    for (const id of byView) expect(foundAt(id), id).toEqual({ land: locks[id]!.land, level: locks[id]!.level });
  });

  it('an entry the view opens another way, or does not hold, is found on no level', () => {
    for (const id of [...Object.keys(weapons), ...Object.keys(locks)]) if (!byView.includes(id)) expect(foundAt(id), id).toBeNull();
  });

  it('the found weapons are the entries the view opens by a find, each once', () => {
    expect([...foundWeapons()].sort()).toEqual([...byView].sort());
  });
});
