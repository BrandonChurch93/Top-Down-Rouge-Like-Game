// The Bestiary's land pages: a land chosen in the row shows its page in the grid's place. Every expectation is
// read from the data, the fixture or the layout as carried.
import { describe, expect, it } from 'vitest';
import { each, kids, named } from '../../../src/ui/bind';
import { rosters } from '../../../src/data/index';
import { controlOf, isDark } from '../../../src/ui/binders/codex_armoury';
import { BESIDE, LAND_PAGES, PAGES, bestiaryMoment, bind, bodiesOf, entryIn, fitsLand, landIn, landMoment, landOf, pagedIn, pairs, press, show, shownView, teachesRule, tilesOf, viewMoment } from '../../../src/ui/binders/codex_bestiary';
import type { BestiaryView } from '../../../src/ui/binders/codex_bestiary';
import { widths } from '../../../src/ui/own-words';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { freshRunUi } from '../../../src/ui/flow';
import { hasWords, nameOf, words } from '../../../src/ui/words';
import { judge } from '../fit/measure';
import { everyFile, said } from './screens3_helpers';
import owed from './codex_owed.json';

// The table of widths is its own chunk of the game: it is here before anything is measured.
await widths();

const SCREEN = 'codex_bestiary';
const files = everyFile(SCREEN);
const a = shownView();
const lands = rosters.map((l) => l.code);
const pages: readonly string[] = Object.values(LAND_PAGES);
const landFiles = files.filter((f) => pages.includes(f.moment));
const laid = (file: LayoutFile, view: BestiaryView): LayoutElement[] => {
  const copy = structuredClone(file.elements);
  show(copy, view, file);
  return copy;
};
const chipsOf = (elements: LayoutElement[]): LayoutElement[] => kids(named(elements, 'land chips')!);
/** The lit chip of a row: the one whose look no other chip of the row wears. */
const litIn = (elements: LayoutElement[]): LayoutElement[] => chipsOf(elements).filter((c, _i, all) => all.filter((o) => o.state === c.state).length === 1);
const nameOn = (tile: LayoutElement): LayoutElement | undefined => kids(tile).find((k) => k.name_id !== undefined);
const pictureOn = (tile: LayoutElement): LayoutElement => kids(tile).find((k) => k.picture !== undefined)!;
/** An account for a land: every second body of it met, and the body to open with them. */
const accountOf = (land: string, opened?: string): BestiaryView => {
  const met = [...new Set([...bodiesOf(land).filter((_id, i) => i % [a, a].length === 0), ...(opened === undefined ? [] : [opened])])];
  return { ...a, met, land, ...(opened === undefined ? {} : { opened }) };
};
const [X, Y, W, H] = [0, 1, 2, 3] as const;
/** A name that does not fit its tile, as the OWED list names it. */
const owedLine = (moment: string, window: string, id: string): string => `${moment} | ${window} | ${id}`;
const OWED: readonly string[] = owed.codex_bestiary_lands_owed;

describe('the land pages of the Bestiary (research/round7/compose/screens/codex_bestiary.py l.614; game-plan/SCREENS-menus.md l.244)', () => {
  it('sorts the eight lands onto the two composed pages: the lesson\'s, and the rule\'s; each file is the page of a land of its kind', () => {
    expect(new Set(files.map((f) => f.moment))).toEqual(new Set([...files.map((f) => f.moment), ...pages]));
    for (const land of lands) {
      const moment = landMoment(land);
      expect(pages, land).toContain(moment);
      const code = land.toLowerCase();
      // A land has its lesson, or its rule by name and in words: never both, never neither.
      expect(hasWords(`menu.codex.lesson_${code}`), land).toBe(moment === LAND_PAGES.lesson);
      expect(hasWords(`menu.codex.rule_${code}`) && hasWords(`run.hud.land_rule_${code}`), land).toBe(moment === LAND_PAGES.rule);
      expect(bodiesOf(land).some(teachesRule), land).toBe(moment === LAND_PAGES.rule);
    }
    expect(landFiles.length).toBeGreaterThan(0);
    for (const { file, moment, family, size } of landFiles) {
      const at = `${moment} ${family}${size}`;
      const land = landIn(file.elements)!;
      expect(lands, at).toContain(land);
      expect(landMoment(land), at).toBe(moment);
      expect(tilesOf(file.elements).map((t) => t.id), at).toEqual(bodiesOf(land));
      expect(litIn(file.elements).map((c) => c.name_id), at).toEqual([land]);
      // Beside the grid, the lists composed one kind of body's page with each land's page; alone, none.
      const entry = entryIn(file.elements);
      expect(entry === null, at).toBe(pagedIn(family));
      if (entry !== null) { expect(bestiaryMoment(entry), at).toBe(BESIDE[moment]); expect(fitsLand(entry, land), at).toBe(true); }
    }
    // A file that is no land's page names no land.
    // (A pair of the build's own is a land's page with a body's page beside it: codex_bestiary_pairs.test.ts.)
    const paired = pairs();
    for (const { file, moment } of files) {
      const pair = paired.find((p) => p.moment === moment);
      if (pair !== undefined) expect(landMoment(landIn(file.elements)!), moment).toBe(pair.landPage);
      else if (!pages.includes(moment)) expect(landIn(file.elements), moment).toBeNull();
    }
  });

  it('shows every land on every file of its page: its painting, its name, its lesson or its rule, its bodies in order, the met ones named, its chip lit', () => {
    const most = new Map<string, { lines: number; least: number; land: string }>();
    let shown = 0;
    for (const { file, moment, family, size } of landFiles) {
      const was = landIn(file.elements)!;
      const sample = entryIn(file.elements);
      for (const land of lands.filter((l) => landMoment(l) === moment)) {
        const at = `${land} on ${moment} ${family}${size}`;
        const opened = sample === null ? undefined : bodiesOf(land).find((id) => fitsLand(id, land))!;
        const view = accountOf(land, opened);
        const elements = laid(file, view);
        shown += 1;
        expect(landIn(elements), at).toBe(land);
        const tiles = tilesOf(elements);
        expect(tiles.map((t) => t.id), at).toEqual(bodiesOf(land));
        const bodies = named(elements, 'bodies')!;
        const head = kids(bodies).filter((k) => !tiles.some((t) => t.tile === k));
        // The head: the land's painting, its name, and its lesson or its rule by name and in words; every word fits its box.
        const code = land.toLowerCase();
        expect(said(head.find((el) => el.vars?.['land_caps'] !== undefined)!), at).toBe(words('menu.map.land_name', { land_caps: nameOf(land).toUpperCase() }));
        const keys = [...each(head)].flatMap((el) => (el.text_key === undefined ? [] : [el.text_key]));
        if (moment === LAND_PAGES.lesson) expect(keys, at).toContain(`menu.codex.lesson_${code}`);
        else { expect(keys, at).toContain(`menu.codex.rule_${code}`); expect(keys, at).toContain(`run.hud.land_rule_${code}`); }
        for (const el of each(head)) {
          if (el.picture !== undefined) expect(el.picture.includes(land), `${at}: ${el.picture}`).toBe(true);
          if (land !== was) expect(el.name.includes(nameOf(was)), `${at}: ${el.name}`).toBe(false);
          if (el.text_key !== undefined) expect(judge(el, file, said(el)).fits, `${at}: ${el.name}`).toBe(true);
        }
        // The head stands over the tiles: nothing of it reaches under the first tile's top.
        const top = Math.min(...tiles.map((t) => t.tile.box![Y]!));
        for (const el of head) if (el.text_key !== undefined) expect(el.box![Y]! + el.box![H]!, `${at}: ${el.name}`).toBeLessThanOrEqual(top);
        // The pane's content ends as far under its last tile as the file composed it.
        const under = (els: LayoutElement[]): number => (named(els, 'bodies') as LayoutElement & { content_h: number }).content_h - Math.max(...tilesOf(els).map((t) => t.tile.box![Y]! + t.tile.box![H]!));
        expect(under(elements), at).toBeCloseTo(under(file.elements));
        // The tiles: a met body named under its picture, on lines that hold its name; a body not met dark, with no name.
        for (const { tile, id } of tiles) {
          const met = view.met.includes(id);
          expect(isDark(tile), `${at}: ${id}`).toBe(!met);
          expect(tile.name, `${at}: ${id}`).toBe(met ? `tile ${nameOf(id)}` : `tile unmet ${id}`);
          const name = nameOn(tile);
          expect(name !== undefined, `${at}: ${id}`).toBe(met);
          const picture = pictureOn(tile);
          expect(picture.picture!.includes(id), `${at}: ${picture.picture}`).toBe(true);
          expect(picture.box![H]!, `${at}: ${id}`).toBeGreaterThan(0);
          for (const k of kids(tile)) {
            // Every child stands inside its tile, and names this body.
            expect(k.box![Y]!, `${at}: ${k.name}`).toBeGreaterThanOrEqual(0);
            expect(k.box![Y]! + k.box![H]!, `${at}: ${k.name}`).toBeLessThanOrEqual(tile.box![H]!);
            expect(k.name.startsWith(tile.name.slice('tile '.length)), `${at}: ${k.name}`).toBe(true);
          }
          if (name === undefined) continue;
          expect(name.name_id, `${at}: ${id}`).toBe(id);
          // Its name fits its box, but for the names held as OWED (the next test).
          if (!OWED.includes(owedLine(moment, `${family}${size}`, id))) expect(judge(name, file, said(name)).fits, `${at}: ${id}`).toBe(true);
          // The name begins under its picture, or at its right where the lists gave way to wide tiles.
          const beside = name.box![X]! >= picture.box![X]! + picture.box![W]!;
          if (!beside) expect(name.box![Y]!, `${at}: ${id}`).toBeGreaterThanOrEqual(picture.box![Y]! + picture.box![H]!);
          const key = `${family}${size}`;
          const seen = most.get(key);
          const [lines, least] = [name.lines ?? 1, picture.box![H]!];
          if (seen === undefined || lines > seen.lines || (lines === seen.lines && least < seen.least)) most.set(key, { lines, least, land });
        }
        // The row: the land's chip is lit and no other; the chips stand where the file put them.
        expect(litIn(elements).map((c) => c.name_id), at).toEqual([land]);
        expect(chipsOf(elements).map((c) => c.box), at).toEqual(chipsOf(file.elements).map((c) => c.box));
        // Beside the grid, the body opened is the chosen tile.
        if (opened !== undefined) expect(entryIn(elements), at).toBe(opened);
      }
    }
    expect(shown).toBeGreaterThan(landFiles.length);
    console.log('bestiary: the names of a land\'s page, by window and Text size (most lines; the picture\'s height there)');
    for (const [key, m] of most) console.log(`${key}: ${m.lines} lines, picture ${m.least} high (${m.land})`);
  });

  it('lays the names on more lines as the lists lay them: a page composed for names of one line, shown with names of two, has the boxes of the page composed for two', () => {
    let held = 0;
    for (const { file, family, size } of landFiles.filter((f) => f.moment === LAND_PAGES.rule)) {
      const like = landFiles.find((f) => f.moment === LAND_PAGES.lesson && f.family === family && f.size === size)!.file;
      const [mine, theirs] = [tilesOf(file.elements), tilesOf(like.elements)];
      const sameTiles = mine[0]!.tile.box![W] === theirs[0]!.tile.box![W] && mine[0]!.tile.box![H] === theirs[0]!.tile.box![H];
      const lines = (tiles: { tile: LayoutElement }[]): number => Math.max(...tiles.map((t) => nameOn(t.tile)?.box![H] ?? 0));
      if (!sameTiles || lines(theirs) <= lines(mine)) continue;
      for (const land of lands.filter((l) => landMoment(l) === LAND_PAGES.rule)) {
        const sample = entryIn(file.elements);
        const view: BestiaryView = { ...a, met: bodiesOf(land), land, ...(sample === null ? {} : { opened: bodiesOf(land).find((id) => fitsLand(id, land))! }) };
        const tiles = tilesOf(laid(file, view));
        // A page that took fewer columns for its names is the plan's (codex_bestiary_plan.test.ts), not this rule's.
        if (tiles[0]!.tile.box![W] !== mine[0]!.tile.box![W] || lines(tiles) !== lines(theirs)) continue;
        held += 1;
        const open = theirs.find((t) => !isDark(t.tile))!.tile;
        for (const { tile } of tiles) {
          expect(nameOn(tile)!.box, `${land} ${family}${size}`).toEqual(nameOn(open)!.box);
          expect(pictureOn(tile).box, `${land} ${family}${size}`).toEqual(pictureOn(open).box);
        }
        // A body not met keeps its padlock at its picture's foot, as the page composed for two lines has it.
        const dark = theirs.find((t) => isDark(t.tile))!.tile;
        const some = tilesOf(laid(file, { ...view, met: view.met.filter((id) => id !== bodiesOf(land).find((b) => b !== view.opened)) })).find((t) => isDark(t.tile))!.tile;
        expect(kids(some).map((k) => k.box), `${land} ${family}${size}`).toEqual(kids(dark).map((k) => k.box));
      }
    }
    expect(held).toBeGreaterThan(0);
    console.log(`bestiary: the names' rule held against the composed page of two lines ${held} times`);
  });

  it('OWED: the names that do not fit their tile with every body of the land met, by name (a word wider than the tile at the fewest columns of the plan: the lists lay the wide tile there)', () => {
    const found: string[] = [];
    for (const { file, moment, family, size } of landFiles) {
      const sample = entryIn(file.elements);
      for (const land of lands.filter((l) => landMoment(l) === moment)) {
        const view: BestiaryView = { ...a, met: bodiesOf(land), land, ...(sample === null ? {} : { opened: bodiesOf(land).find((id) => fitsLand(id, land))! }) };
        for (const { tile, id } of tilesOf(laid(file, view))) {
          const name = nameOn(tile)!;
          const judged = judge(name, file, said(name));
          if (!judged.fits) found.push(owedLine(moment, `${family}${size}`, id));
          // What does not fit is a word too wide: the lines have their height.
          if (!judged.fits) expect(judged.overX, `${family}${size}: ${id}`).toBeGreaterThan(0);
          if (!judged.fits) expect(judged.overY, `${family}${size}: ${id}`).toBeLessThanOrEqual(0);
        }
      }
    }
    console.log(`bestiary: OWED on the land pages, ${found.length} names of ${new Set(found.map((line) => line.split(' | ')[2])).size} bodies`);
    if (process.env['PRINT_OWED'] !== undefined) console.log(JSON.stringify(found));
    expect(found).toEqual(OWED);
  });

  it('refuses a land on the page of the other kind, and a body of another land beside a land\'s page', () => {
    for (const { file, moment } of landFiles) {
      const other = lands.find((l) => landMoment(l) !== moment)!;
      expect(() => laid(file, accountOf(other)), moment).toThrow();
      const sample = entryIn(file.elements);
      const land = lands.find((l) => landMoment(l) === moment && l !== landIn(file.elements));
      if (sample !== null && land !== undefined) expect(() => laid(file, { ...accountOf(land), met: [...accountOf(land).met, sample], opened: sample }), moment).toThrow();
    }
  });
});

describe('the Bestiary\'s reducer and its moment, with a land chosen', () => {
  const chip = (land: string): string => controlOf(`chip ${nameOf(land)}`);
  const tile = (id: string): string => controlOf(`tile ${nameOf(id)}`);
  const ALL = 'menu.codex.filter_all';

  it('where a page stands alone: the land\'s page, a body\'s page over it, Back to the land\'s page, All lands to the grid', () => {
    for (const land of lands) {
      const view = accountOf(land);
      const { land: _land, ...none } = view;
      const chosen = press(none, chip(land))!;
      expect(chosen, land).toEqual({ kind: 'stay', view });
      expect(viewMoment(chosen.view), land).toBe(landMoment(land));
      const body = view.met[0]!;
      const opened = press(chosen.view, tile(body))!;
      expect(opened, land).toEqual({ kind: 'stay', view: { ...view, opened: body } });
      expect(viewMoment(opened.view), land).toBe(bestiaryMoment(body));
      expect(press(opened.view, 'back'), land).toEqual({ kind: 'stay', view });
      expect(press(chosen.view, ALL), land).toEqual({ kind: 'stay', view: none });
      expect(viewMoment(none), land).toBe(bestiaryMoment(null));
    }
  });

  it('where a page stands beside the grid: a chip opens the land\'s page with a body of the kind composed beside it, or does nothing where no file holds a page beside the land\'s', () => {
    for (const land of lands) {
      const fitting = bodiesOf(land).filter((id) => fitsLand(id, land));
      expect(fitting.length, land).toBeGreaterThan(0);
      const other = bodiesOf(land).find((id) => !fitsLand(id, land))!;
      // None of the kind met: the land's first body not met, whose page is the plain one (the lock's detail),
      // where the lists composed that page beside the land's; nothing where no file holds the two.
      const none: BestiaryView = { ...a, met: [other] };
      const first = bodiesOf(land).find((id) => id !== other)!;
      expect(press(none, chip(land), true), land).toEqual(BESIDE[landMoment(land)] === PAGES.body ? { kind: 'stay', view: { ...none, land, opened: first } } : null);
      // One met: the land's page, that body opened beside it.
      const met = [other, fitting[fitting.length - 1]!];
      const chosen = press({ ...a, met }, chip(land), true)!;
      expect(chosen, land).toEqual({ kind: 'stay', view: { ...a, met, land, opened: met[1] } });
      expect(viewMoment(chosen.view, true), land).toBe(landMoment(land));
      // A body of the kind already opened stays opened.
      const both = [...fitting, other];
      const kept = press({ ...a, met: both, opened: fitting[fitting.length - 1]! }, chip(land), true)!;
      expect(kept.view.opened, land).toBe(fitting[fitting.length - 1]);
      // A body of another kind opened from the land's page: its own moment, whose grid holds every land, and the land is put down.
      const left = press({ ...chosen.view }, tile(other), true)!;
      expect(left, land).toEqual({ kind: 'stay', view: { ...a, met, opened: other } });
      expect(viewMoment(left.view, true), land).toBe(bestiaryMoment(other));
      // All lands: the grid of every land, the body staying opened.
      const all = press(chosen.view, ALL, true)!;
      expect(all, land).toEqual({ kind: 'stay', view: { ...a, met, opened: met[1] } });
      expect(viewMoment(all.view, true), land).toBe(bestiaryMoment(met[1]!));
    }
    // Save A, as the app holds it today: its own land's chip opens that land's page; no other land's does.
    const own = lands.filter((land) => press(a, chip(land), true) !== null);
    expect(own).toEqual([...new Set(a.met.map((id) => landOf(id)!))].filter((land) => a.met.some((id) => fitsLand(id, land))));
    console.log(`bestiary: with Save A, beside the grid, the chips that open a land's page: ${own.join(', ')} of ${lands.length}`);
  });

  it('the binder lays the road\'s view on the land\'s file, as show lays it', () => {
    for (const { file, moment, family } of landFiles) {
      const land = lands.filter((l) => landMoment(l) === moment).pop()!;
      const opened = pagedIn(family) ? undefined : bodiesOf(land).find((id) => fitsLand(id, land))!;
      const view = accountOf(land, opened);
      expect(viewMoment(view, !pagedIn(family)), moment).toBe(moment);
      const elements = structuredClone(file.elements);
      bind(elements, { screen: SCREEN, state: null, ui: freshRunUi(), file, view });
      expect(elements, moment).toEqual(laid(file, view));
      expect(landIn(elements), moment).toBe(land);
    }
  });

  it('names the pairs of a land and a body\'s page that no file holds, beside the grid', () => {
    const held = new Set(Object.entries(BESIDE).map(([land, page]) => `${land} + ${page}`));
    const none: string[] = [];
    for (const land of pages) for (const page of Object.values(PAGES)) if (!held.has(`${land} + ${page}`)) none.push(`${land} + ${page}`);
    console.log(`bestiary: beside the grid, no file holds: ${none.join('; ')}`);
    expect(none.length + held.size).toBe(pages.length * Object.values(PAGES).length);
  });
});
