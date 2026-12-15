// The Armoury's binder: tiles open or dark by what the account revealed and made, the recipes' names of the
// data, the revealed notice and the next weapon to find. Every expectation is read from the data, the fixture
// or the layout as carried.
import '../fit/limit-files';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { count, each, named, setText } from '../../../src/ui/bind';
import { BINDERS, bound } from '../../../src/ui/bound';
import { fusions, levels, views, weapons } from '../../../src/data/index';
import { saveA, saveB } from '../../../src/ui/binders/fixtures/account';
import { LINE_STYLES, SHAPES, armouryMoment, entries, materialKey, recipesOf, sectionOf, wordsKey, bind, chosenIn, evolvedOf, foundAt, foundWeapons, isDark, isMet, nextToFind, pillHold, relicOf, screens, show, shownView, tilesOf } from '../../../src/ui/binders/codex_armoury';
import { widths, wordWidth } from '../../../src/ui/own-words';
import type { ArmouryView } from '../../../src/ui/binders/codex_armoury';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { freshRunUi } from '../../../src/ui/flow';
import { hasWords, nameOf, words } from '../../../src/ui/words';
import { judge } from '../fit/measure';
import owed from './codex_owed.json';
import { WINDOWS, asCarried, boundBy, everyFile, fileOf, inWindow, momentsOf, rested, said, wordFaults } from './screens3_helpers';
import { BACK, FOUND_KIND, SECTION_CHIPS, TABS as TAB_SCREENS, closed, controlOf, linkOf, press } from '../../../src/ui/binders/codex_armoury';
import { liveControls, pressFaults } from './screens3_helpers';
import type { Dead } from './screens3_helpers';
import { ruled } from './g3-rules';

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
/**
 * A file's elements with the name of the entry shown off the foot of its box, as the binder lays it on every file
 * (the kit's row (n), codex_armoury_name_middle.test.ts): in everything else a file laid stays the file.
 */
const nameMid = (elements: LayoutElement[]): LayoutElement[] => {
  const out = structuredClone(elements);
  for (const el of each(out)) if (el.name === 'entry name') delete el.valign;
  return out;
};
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
/** Why a file is no proof that a pill stays as composed: no entry is chosen in it, its account is not read or `show` refuses it, or a pill changed. */
type NotKept = { at: string; why: 'no entry chosen' | 'refused' | 'changed'; said: string };
/**
 * Every file shown with the very account it was composed for (`viewOf`, a made one in a made case), in its own
 * room: how many `show` judged, and each file that is no proof, by name. None is passed by: a file with no chosen
 * entry, or one that throws, is a fault.
 */
function keptAsComposed(list: readonly { moment: string; file: LayoutFile }[], viewOf: (elements: LayoutElement[]) => ArmouryView = viewIn): { judged: number; faults: NotKept[] } {
  const faults: NotKept[] = [];
  let judged = 0;
  for (const { moment, file } of list) {
    const at = `${moment} | ${file.shape} | ${file.text_scale}`;
    const sample = chosenIn(file.elements);
    if (sample === null) { faults.push({ at, why: 'no entry chosen', said: '' }); continue; }
    try {
      const changed = show(structuredClone(file.elements), viewOf(file.elements), file);
      judged += 1;
      if (changed.length > 0) faults.push({ at, why: 'changed', said: changed.map(({ el }) => el.name).join(', ') });
    } catch (thrown) {
      faults.push({ at, why: 'refused', said: thrown instanceof Error ? thrown.message : String(thrown) });
    }
  }
  return { judged, faults };
}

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
      expect(laid(file.elements, view)).toEqual(nameMid(file.elements));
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
    // ROW O4092: the lines that name an evolved form are counted, so that the form is not asked of nothing.
    let forms = 0;
    for (const { file } of files) {
      for (const el of each(laid(file.elements, viewIn(file.elements)))) {
        const evolve = /^evolve (\w+) line (\d)$/.exec(el.name);
        if (evolve !== null && el.text_key === 'menu.codex.recipe_evolve') {
          expect(said(el)).toBe(words('menu.codex.recipe_evolve', { weapon: nameOf(evolve[1]!), relic: nameOf(relicOf(evolve[1]!)) }));
          evolves += 1;
        }
        if (evolve !== null && el.name_id !== undefined) expect(el.name_id).toBe(evolvedOf(evolve[1]!));
        if (evolve !== null && el.name_id !== undefined) forms += 1;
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
    expect(forms).toBeGreaterThan(0);
  });

  it('a reveal opens the weapon\'s tile and moves the next to find on; a recipe made opens its tile and names the fusion in the detail', () => {
    // ROW O4092: the recipes taken back and the dark fusions made are counted, so that neither is asked of nothing.
    let [takenBack, darkNamed] = [0, 0];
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
        // The file's own chosen entry too (row O3267): it stands as an entry not met, its detail the dark form (codex_armoury_unmet.test.ts).
        expect(tilesOf(laid(file.elements, less)).find((t) => t.id === id)!.tile.name).toBe(`tile not met ${id}`);
        takenBack += 1;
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
        darkNamed += 1;
      }
    }
    expect(takenBack).toBeGreaterThan(0);
    expect(darkNamed).toBeGreaterThan(0);
  });

  it('the notice of a revealed weapon shows while it is not bought; the entry not met stands as its dark form, with no notice (row O3267)', () => {
    const noticed = files.filter((f) => named(f.file.elements, 'revealed') !== null);
    expect(noticed.length).toBeGreaterThan(0);
    for (const { file } of noticed) {
      const view = viewIn(file.elements);
      const chosen = chosenIn(file.elements)!;
      expect(view.revealed).toContain(chosen);
      expect(named(laid(file.elements, view), 'revealed')!.hidden).toBeUndefined();
      expect(named(laid(file.elements, { ...view, bought: [chosen] }), 'revealed')!.hidden).toBe(true);
      const dark = laid(file.elements, { ...view, revealed: view.revealed.filter((id) => id !== chosen) });
      expect(named(dark, 'revealed')!.hidden).toBe(true);
      expect(named(dark, 'entry name')!.text_key).toBe('menu.codex.unmet');
      // Until the save exists the account is Save A, which has not met this entry: the file stays as composed.
      // O2928: but for the section row, at rest with a cut chip at its edge (src/ui/chips-rest.ts), as `rested` lays it.
      expect(boundBy(bind, SCREEN, file)).toEqual(nameMid(ruled(rested(asCarried(file.elements), file))));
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

  it('refuses an entry on a file of another moment; an entry the account has not met is shown, as its dark form (row O3267)', () => {
    const file = fileOf(SCREEN, SHAPES.evolve);
    const other = entries().find((id) => armouryMoment(id) === SHAPES.fuse)!;
    expect(() => show(structuredClone(file.elements), whole(other))).toThrow();
    const dark = entries().find((id) => armouryMoment(id) === SHAPES.evolve && sectionOf(id) === 'evolved')!;
    expect(() => show(structuredClone(file.elements), { ...whole(dark), made: [] })).not.toThrow();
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
    const { judged, faults } = keptAsComposed(files);
    expect(faults).toEqual([]);
    // PICK J106 (the third screens helper's, Dec 13, 2026; the plan is silent: no line of it says how a test counts
    // the files it walks): a file with no entry chosen, and one `show` or the reader of its account refuses, is a
    // FAULT of this clause and not a file passed by, and every file is judged. To undo: let `keptAsComposed` pass
    // such a file by without a fault, and drop the line below that holds `judged` to the count of the files.
    // Every file is judged, and there are files: none is passed by for want of a chosen entry or for a throw.
    expect(files.length).toBeGreaterThan(0);
    expect(judged).toBe(files.length);
  });

  it('the judge of the pills as composed names a file with no entry chosen, one whose account it cannot read, and one whose pill changed (made cases)', () => {
    const isPill = (file: LayoutFile) => (el: LayoutElement): boolean => pillHold(el) !== null && el.hidden !== true && el.box !== undefined && wordWidth(el, file) !== null;
    const real = files.find(({ file }) => [...each(file.elements)].some(isPill(file)));
    expect(real).toBeDefined();
    const made = (turn: (elements: LayoutElement[]) => void): { moment: string; file: LayoutFile }[] => {
      const file = structuredClone(real!.file);
      turn(file.elements);
      return [{ moment: real!.moment, file }];
    };
    const twice = (el: LayoutElement): void => setText(el, `${said(el)}${said(el)}`);
    // The file as it stands is judged and holds; nothing given, nothing judged.
    expect(keptAsComposed([real!])).toEqual({ judged: 1, faults: [] });
    expect(keptAsComposed([])).toEqual({ judged: 0, faults: [] });
    // No entry is chosen where every tile wears one part.
    const plain = keptAsComposed(made((elements) => {
      const tiles = tilesOf(elements);
      for (const { tile } of tiles) { tile.part = tiles[0]!.tile.part; delete (tile as unknown as Record<string, unknown>)['effect']; }
    }));
    expect([plain.judged, plain.faults.map((f) => f.why)]).toEqual([0, ['no entry chosen']]);
    // The account is neither fixture's where the wallet says another figure: the judge names the file, where the test before passed it by.
    const wallet = keptAsComposed(made((elements) => twice(named(elements, 'wallet')!)));
    expect([wallet.judged, wallet.faults.map((f) => f.why)]).toEqual([0, ['refused']]);
    // A pill that shows another word than it was composed with changes, and is named: the file's own account with another entry of its moment chosen.
    const pills = (id: string): string[] => show(structuredClone(real!.file.elements), { ...viewIn(real!.file.elements), chosen: id }, real!.file).map(({ el }) => el.name);
    const other = entries().find((id) => armouryMoment(id) === real!.moment && pills(id).length > 0);
    expect(other).toBeDefined();
    const pill = keptAsComposed([real!], (elements) => ({ ...viewIn(elements), chosen: other! }));
    expect([pill.judged, pill.faults.map((f) => f.why), pill.faults.map((f) => f.said)]).toEqual([1, ['changed'], [pills(other!).join(', ')]]);
  });
});

// The keeper's row O1788 (the lead's order of Dec 8, 2026, 3:07 AM MT): `menu.codex.hint_evolve`, the plan's
// words of an evolution not met (game-plan/GAME-PLAN-text.md l.597, "Unmet evolved form"), stood on no screen.
// Where a player meets it: the detail of a relic whose weapon is a found weapon not yet revealed. The planner's
// rule of that box (research/round7/compose/screens/codex_armoury.py, `evolve_group`: "A found weapon that is
// still dark keeps its relic and its form dark too"; in the relic's own detail the relic is lit): the weapon
// and its form dark, `menu.codex.unmet` and the hint under them, no rank note.
describe('a relic\'s recipe of a found weapon not yet revealed says the hint of an evolution and names nothing (O1788)', () => {
  const detailOf = (elements: LayoutElement[]): LayoutElement[] => [...each([named(elements, 'detail')!])].filter((el) => el.hidden !== true);
  /** Every relic that evolves a found weapon, with each such weapon, on every file of its moment: the account has revealed none. */
  const cases: { relic: string; weapon: string; file: LayoutFile; at: string }[] = [];
  for (const relic of entries().filter((id) => sectionOf(id) === 'relic')) {
    for (const weapon of recipesOf(relic).map((r) => r.id).filter((id) => foundAt(id) !== null)) {
      for (const { moment, file } of files) if (moment === armouryMoment(relic)) cases.push({ relic, weapon, file, at: `${relic} | ${weapon} | ${file.shape} | ${file.text_scale}` });
    }
  }
  const dark = (relic: string): ArmouryView => ({ ...a, revealed: [], made: [], chosen: relic });
  const shown = (c: { relic: string; file: LayoutFile }, room = false): LayoutElement[] => {
    const elements = structuredClone(c.file.elements);
    if (room) show(elements, dark(c.relic), c.file); else show(elements, dark(c.relic));
    return elements;
  };
  const by = (elements: LayoutElement[], name: string): LayoutElement | undefined => detailOf(elements).find((el) => el.name === name);
  const pictureOf = (tile: LayoutElement): LayoutElement => tile.children!.find((k) => k.picture !== undefined)!;
  const lockOf = (tile: LayoutElement): LayoutElement | undefined => tile.children!.find((k) => k.name.endsWith(' padlock'));
  /** A tile the file composed dark in its detail: a recipe's link where one is, else the next weapon to find. */
  const darkSample = (file: LayoutFile): LayoutElement | undefined => [...each([named(file.elements, 'detail')!])].find((el) => el.name.startsWith('tile ') && isDark(el));
  const unlike = (x: unknown, y: unknown): boolean => JSON.stringify(x) !== JSON.stringify(y);

  it('there is such a relic, and every one of them has a file of its moment', () => {
    expect(cases.length).toBeGreaterThan(0);
    expect(new Set(cases.map((c) => c.weapon)).size).toBe(foundWeapons().length);
  });

  it('`menu.codex.unmet` stands where the form\'s name stood, by its key and with no name', () => {
    const off: string[] = [];
    for (const c of cases) {
      const line = by(shown(c), `evolve ${c.weapon} line 1`);
      if (line?.text_key !== 'menu.codex.unmet' || line.name_id !== undefined) off.push(c.at);
    }
    expect(off).toEqual([]);
  });

  it('`menu.codex.hint_evolve` stands where the recipe stood, the plan\'s words whole', () => {
    const off: string[] = [];
    for (const c of cases) {
      const line = by(shown(c), `evolve ${c.weapon} line 2`);
      if (line?.text_key !== 'menu.codex.hint_evolve' || said(line) !== words('menu.codex.hint_evolve')) off.push(c.at);
    }
    expect(off).toEqual([]);
  });

  it('the rank note is not shown under the hint', () => {
    const off: string[] = [];
    for (const c of cases) {
      const elements = shown(c);
      const hidden = [...each([named(elements, 'detail')!])].find((el) => el.name === `evolve ${c.weapon} line 3`);
      if (hidden !== undefined && hidden.hidden !== true) off.push(c.at);
    }
    expect(off).toEqual([]);
  });

  it('the weapon and its form stand dark under a padlock, and the relic lit', () => {
    const off: string[] = [];
    for (const c of cases) {
      const elements = shown(c);
      const lit = [1, 2, 3].map((n) => { const tile = by(elements, `tile evolve ${c.weapon} link ${n}`); return tile === undefined ? null : !isDark(tile); });
      if (unlike(lit, [false, true, false])) off.push(`${c.at} | ${lit.join(' ')}`);
    }
    expect(off).toEqual([]);
  });

  it('no word the detail shows holds the name of the weapon or of its form', () => {
    const off: string[] = [];
    for (const c of cases) {
      for (const el of detailOf(shown(c))) {
        if (el.text_key === undefined && el.name_id === undefined && el.text === undefined) continue;
        for (const id of [c.weapon, evolvedOf(c.weapon)]) if (said(el).includes(nameOf(id))) off.push(`${c.at} | ${el.name} | ${id}`);
      }
    }
    expect(off).toEqual([]);
  });

  it('a dark link wears what a tile the file composed dark wears: its part, its darkening, its padlock', () => {
    const off: string[] = [];
    let held = 0;
    for (const c of cases) {
      const sample = darkSample(c.file);
      if (sample === undefined) { off.push(`${c.at} | the file holds no dark tile in its detail`); continue; }
      const elements = shown(c);
      for (const n of [1, 3]) {
        const tile = by(elements, `tile evolve ${c.weapon} link ${n}`);
        if (tile === undefined) { off.push(`${c.at} | no link ${n}`); continue; }
        const [lock, sampleLock] = [lockOf(tile), lockOf(sample)!];
        const [picture, samplePicture] = [pictureOf(tile) as LayoutElement & Record<string, unknown>, pictureOf(sample) as LayoutElement & Record<string, unknown>];
        // The sample is a tile of the link's own size in every file (the lists composed one size of recipe tile).
        if (unlike(tile.box!.slice(2), sample.box!.slice(2))) { off.push(`${c.at} | link ${n} is not the sample's size`); continue; }
        if (tile.part !== sample.part) off.push(`${c.at} | link ${n} part ${tile.part}`);
        if (picture['darken'] === undefined || picture['darken'] !== samplePicture['darken']) off.push(`${c.at} | link ${n} darken ${String(picture['darken'])}`);
        if (lock === undefined || unlike(lock.box, sampleLock.box) || lock.icon !== sampleLock.icon) off.push(`${c.at} | link ${n} padlock ${JSON.stringify(lock?.box)}`);
        held += 1;
      }
    }
    expect(off).toEqual([]);
    expect(held).toBe(cases.length + cases.length);
  });

  it('the dark lines wear the styles of the dark lines the lists composed (a fusion not made), in every file that holds them', () => {
    const off: string[] = [];
    let held = 0;
    for (const c of cases) {
      const composed = [...each([named(c.file.elements, 'detail')!])];
      const name = composed.find((el) => /^fuse \w+ line 1$/.test(el.name) && el.text_key === 'menu.codex.unmet');
      const hint = composed.find((el) => /^fuse \w+ line 2$/.test(el.name) && el.text_key === 'menu.codex.hint_fuse');
      if (name === undefined || hint === undefined) continue;
      const elements = shown(c);
      if (by(elements, `evolve ${c.weapon} line 1`)?.style !== name.style) off.push(`${c.at} | line 1 ${by(elements, `evolve ${c.weapon} line 1`)?.style}`);
      if (by(elements, `evolve ${c.weapon} line 2`)?.style !== hint.style) off.push(`${c.at} | line 2 ${by(elements, `evolve ${c.weapon} line 2`)?.style}`);
      held += 1;
    }
    expect(off).toEqual([]);
    expect(held).toBeGreaterThan(0);
  });

  /** The boxes of a detail in their order, and the note (line 3) the file composed in each: a box composed for a fusion has none. */
  const boxesOf = (elements: LayoutElement[]): LayoutElement[] => [...each([named(elements, 'detail')!])].filter((el) => / box$/.test(el.name));
  const noteIn = (file: LayoutFile, box: number): number | null =>
    [...each([named(file.elements, 'detail')!])].find((el) => el.name === boxesOf(file.elements)[box]?.name.replace(/ box$/, ' line 3'))?.box?.[3] ?? null;

  it('the box closes by the room of the note it does not show', () => {
    const off: string[] = [];
    let held = 0;
    for (const c of cases) {
      const elements = shown(c);
      const at = boxesOf(elements).findIndex((el) => el.name === `evolve ${c.weapon} box`);
      if (at < 0) { off.push(`${c.at} | no box`); continue; }
      const note = noteIn(c.file, at);
      if (note === null) continue;
      const closedBy = boxesOf(c.file.elements)[at]!.box![3]! - boxesOf(elements)[at]!.box![3]!;
      if (Math.abs(closedBy - note) > 0.01) off.push(`${c.at} | the box closed by ${closedBy}, the note is ${note}`);
      held += 1;
    }
    expect(off).toEqual([]);
    expect(held).toBeGreaterThan(0);
  });

  it('what stands under a closed box comes up by as much', () => {
    const off: string[] = [];
    for (const c of cases) {
      const elements = shown(c);
      let gone = 0;
      recipesOf(c.relic).forEach((r, at) => { if (foundAt(r.id) !== null) gone += noteIn(c.file, at) ?? 0; });
      const up = named(c.file.elements, 'row next to find')!.box![1]! - named(elements, 'row next to find')!.box![1]!;
      if (Math.abs(up - gone) > 0.01) off.push(`${c.at} | the row came up by ${up}, not ${gone}`);
    }
    expect(off).toEqual([]);
  });

  it('with its room given, no line of a recipe stands over another by more than the lists composed two lines (a guard: green before the cure too)', () => {
    const off: string[] = [];
    const [X, Y, W, H] = [0, 1, 2, 3] as const;
    const linesOf = (elements: LayoutElement[]): LayoutElement[] => detailOf(elements).filter((el) => el.box !== undefined && (el.text_key !== undefined || el.name_id !== undefined) && / line \d$/.test(el.name));
    const lap = (p: LayoutElement, q: LayoutElement): number => {
      const [pb, qb] = [p.box!, q.box!];
      if (!(pb[X]! < qb[X]! + qb[W]! && qb[X]! < pb[X]! + pb[W]!)) return 0;
      return Math.max(0, Math.min(pb[Y]! + pb[H]!, qb[Y]! + qb[H]!) - Math.max(pb[Y]!, qb[Y]!));
    };
    const most = (lines: LayoutElement[]): number => Math.max(0, ...lines.flatMap((p) => lines.filter((q) => q !== p).map((q) => lap(p, q))));
    for (const c of cases) {
      const [composed, now] = [most(linesOf(c.file.elements)), most(linesOf(shown(c, true)))];
      if (now > composed + 0.01) off.push(`${c.at} | ${now} over, the file ${composed}`);
    }
    expect(off).toEqual([]);
  });

  it('the styles of a recipe\'s lines are those of every line the lists composed in that state: a name and its recipe, `menu.codex.unmet` and its hint', () => {
    const off: string[] = [];
    const seen = { lit: 0, dark: 0 };
    for (const { moment, file } of files) {
      const detail = named(file.elements, 'detail');
      if (detail === null) continue;
      for (const el of each([detail])) {
        const line = /^(?:evolve|fuse) \w+ line ([12])$/.exec(el.name);
        if (line === null) continue;
        const one = line[1] === '1';
        const state = (one ? el.text_key === 'menu.codex.unmet' : el.text_key === 'menu.codex.hint_fuse' || el.text_key === 'menu.codex.hint_evolve') ? 'dark' : 'lit';
        if (el.style !== LINE_STYLES[state][one ? 0 : 1]) off.push(`${moment} | ${file.shape} | ${file.text_scale} | ${el.name} | ${el.style}`);
        seen[state] += 1;
      }
    }
    expect(off).toEqual([]);
    expect(seen.lit).toBeGreaterThan(0);
    expect(seen.dark).toBeGreaterThan(0);
  });

  it('a recipe\'s lines wear the styles of the state they show, whatever state the file composed them in', () => {
    const off: string[] = [];
    const views: ArmouryView[] = [];
    for (const id of entries().filter((e) => sectionOf(e) !== 'evolved' && sectionOf(e) !== 'fusion')) {
      views.push({ ...a, revealed: foundWeapons(), made: [], chosen: id });
      views.push({ ...a, revealed: foundWeapons(), made: entries().filter((e) => sectionOf(e) === 'evolved' || sectionOf(e) === 'fusion'), chosen: id });
    }
    for (const view of views) for (const { moment, file } of files) {
      if (moment !== armouryMoment(view.chosen!)) continue;
      const elements = structuredClone(file.elements);
      show(elements, view);
      for (const el of detailOf(elements)) {
        const line = /^(?:evolve|fuse) \w+ line ([12])$/.exec(el.name);
        if (line === null) continue;
        const one = line[1] === '1';
        const state = (one ? el.text_key === 'menu.codex.unmet' : el.text_key === 'menu.codex.hint_fuse' || el.text_key === 'menu.codex.hint_evolve') ? 'dark' : 'lit';
        if (el.style !== LINE_STYLES[state][one ? 0 : 1]) off.push(`${view.chosen} | made ${view.made.length} | ${file.shape} | ${file.text_scale} | ${el.name} | ${el.style}`);
      }
    }
    expect(off).toEqual([]);
  });

  it('a fusion\'s parent that is a found weapon not yet revealed stands dark in the other parent\'s detail', () => {
    const off: string[] = [];
    let held = 0;
    for (const id of entries().filter((e) => sectionOf(e) === 'weapon' && foundAt(e) === null)) {
      for (const fusion of recipesOf(id).filter((r) => r.kind === 'fuse').map((r) => r.id)) {
        const parents = fusions[fusion]!.parents;
        if (!parents.some((p) => foundAt(p) !== null)) continue;
        for (const { moment, file } of files) {
          if (moment !== armouryMoment(id)) continue;
          const elements = structuredClone(file.elements);
          show(elements, dark(id));
          parents.forEach((p, n) => {
            const tile = by(elements, `tile fuse ${fusion} link ${n + 1}`);
            if (tile === undefined || isDark(tile) !== (foundAt(p) !== null)) off.push(`${id} | ${fusion} | link ${n + 1} | ${file.shape} | ${file.text_scale}`);
          });
          held += 1;
        }
      }
    }
    expect(off).toEqual([]);
    expect(held).toBeGreaterThan(0);
  });

  it('once the weapon is revealed the form\'s name, the recipe and the note stand again, the three links lit', () => {
    const off: string[] = [];
    for (const c of cases) {
      const elements = structuredClone(c.file.elements);
      show(elements, { ...dark(c.relic), revealed: foundWeapons() });
      const line = by(elements, `evolve ${c.weapon} line 1`);
      const recipe = by(elements, `evolve ${c.weapon} line 2`);
      if (line?.name_id !== evolvedOf(c.weapon) || line.text_key !== undefined) off.push(`${c.at} | line 1`);
      if (recipe === undefined || said(recipe) !== words('menu.codex.recipe_evolve', { weapon: nameOf(c.weapon), relic: nameOf(c.relic) })) off.push(`${c.at} | line 2`);
      if ([1, 2, 3].some((n) => { const tile = by(elements, `tile evolve ${c.weapon} link ${n}`); return tile === undefined || isDark(tile); })) off.push(`${c.at} | links`);
    }
    expect(off).toEqual([]);
  });
});

describe('the Armoury\'s reducer', () => {
  // Row O3267 (the lead's ruling fr7r7 of Dec 11, 2026, 7:44 PM MT): an entry not met answers, by its tile and by a link of a recipe; neither is dead.
  const dead = (_view: ArmouryView): Dead[] => [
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

  it('a tab stays or opens its sibling, a chip goes to its section, a tile opens its detail: the tile the view shows, met or not met (row O3267)', () => {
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
    const unmet = entries().find((id) => !isMet(a, id))!;
    expect(press(a, controlOf(`tile not met ${unmet}`))).toEqual({ kind: 'stay', view: { ...a, chosen: unmet } });
    // The tile of an entry met is not the tile of that entry not met: a control the view does not show answers nothing.
    expect(press({ ...a, revealed: foundWeapons(), made: entries() }, controlOf(`tile not met ${unmet}`))).toBeNull();
    // A link of a recipe's box leads to the entry it pictures, met or not.
    for (const id of entries()) {
      for (const recipe of recipesOf(id)) {
        const ends = recipe.kind === 'evolve' ? [recipe.id, relicOf(recipe.id), evolvedOf(recipe.id)] : [...fusions[recipe.id]!.parents, recipe.id];
        ends.forEach((end, at) => {
          const control = controlOf(`tile ${recipe.kind} ${recipe.id} link ${at + 1}`);
          expect(linkOf(control), control).toBe(end);
          expect(press({ ...b, chosen: id }, control), control).toEqual({ kind: 'stay', view: { ...b, chosen: end } });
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
