// The Bestiary's binder: tiles open or dark by the bodies met, the header's count, the slain tally of the page.
// Every expectation is read from the data, the fixture or the layout as carried.
import '../fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import { NO_VALUE, count, named } from '../../../src/ui/bind';
import { BINDERS, bound } from '../../../src/ui/bound';
import { rosters } from '../../../src/data/index';
import { isDark } from '../../../src/ui/binders/codex_armoury';
import { PAGES, pageOf as pageRoots, attacksOf, bestiaryMoment, classesOf, kindOf, landOf, loreOf, phaseAttacks, phaseCards, teachesRule, bind, bodyIds, entryIn, isHead, screens, show, shownView, tilesOf } from '../../../src/ui/binders/codex_bestiary';
import { needOf, over, widestPiece, widths } from '../../../src/ui/own-words';
import type { Picked } from '../../../src/ui/own-words';
import type { BestiaryView } from '../../../src/ui/binders/codex_bestiary';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { each } from '../../../src/ui/bind';
import { judge } from '../fit/measure';
import { patience } from '../fit/patience';
import owed from './codex_owed.json';
import band from './codex_band.json';
import { COMMITTED, frameIn, readRegister, sliceAsCut, type KitPart, type KitRegister } from '../../../src/ui/kit-register';
import * as kitScript from '../../../pipeline/art/ui_kit.mjs';
import { freshRunUi } from '../../../src/ui/flow';
import { hasWords, nameOf, words } from '../../../src/ui/words';
import { WINDOWS, asCarried, boundBy, everyFile, familyOf, fileOf, inWindow, momentsOf, rested, said, wordFaults } from './screens3_helpers';
import { BACK, PAGED, WIDE_SAMPLE, closed, frameOf, padOf, pagedIn, press } from '../../../src/ui/binders/codex_bestiary';
import { FAMILIES } from './screens3_helpers';
import { TABS as TAB_SCREENS, controlOf } from '../../../src/ui/binders/codex_armoury';
import { liveControls, pressFaults } from './screens3_helpers';
import type { Dead } from './screens3_helpers';
import { ruled } from './g3-rules';

// The table of widths is its own chunk of the game: it is here before anything is measured.
await widths();

const SCREEN = 'codex_bestiary';
/** LEAD-RULINGS.md l.640, LR481 (1): "a quarter of `S.pad_s`": the pad is this many of that part. */
const PARTS_OF_PAD = 4;
const files = everyFile(SCREEN);
/** The limit of a clause that reads the kit's carried files (a named number of the test's own patience, none of the game's). */
const READS_MS = 120_000;
/**
 * A band measured in px of a frame's picture (codex_band.json: left, top, right, bottom), in pt as drawn: each
 * reach times the row's `slice_pt` over its top slice (the lead's ruling of Dec 3, 2026, 3:44 PM MT, point (a)),
 * the slice of the picture AS CUT, which is what the px were measured on (`sliceAsCut`).
 */
const bandAsDrawn = (row: KitPart, px: readonly number[]): number[] => px.map((n) => (n * row.slice_pt!) / sliceAsCut(row)!.top);
/** The bodies the lists composed a page for, each with its moment: read from the files. */
const DETAILS: Record<string, string> = Object.fromEntries(Object.values(PAGES).map((moment) => [entryIn(fileOf(SCREEN, moment).elements)!, moment]));
const TABS = ['menu.codex.tab_armoury', 'menu.codex.tab_bestiary', 'menu.codex.tab_achievements'];
const a = shownView();
const grid = bestiaryMoment(null)!;
const laid = (elements: LayoutElement[], view: BestiaryView, room?: LayoutFile): LayoutElement[] => {
  const copy = structuredClone(elements);
  show(copy, view, room);
  return copy;
};
const openIn = (elements: LayoutElement[]): string[] => tilesOf(elements).filter((t) => !isDark(t.tile)).map((t) => t.id);
/** The account a file was composed for: Save A's wallet, the bodies its open tiles (or its page) show met. */
const viewIn = (elements: LayoutElement[]): BestiaryView => {
  const entry = entryIn(elements);
  return { ...a, met: [...new Set([...openIn(elements), ...(entry === null ? [] : [entry])])] };
};
/** A file's count where the lists composed it with no value: the file's own stands in the comparison. */
const withFileCount = (elements: LayoutElement[], file: LayoutElement[]): LayoutElement[] => {
  const [now, was] = [named(elements, 'count'), named(file, 'count')];
  if (now !== null && was !== null && was.vars!.met === NO_VALUE) now.vars = { ...was.vars! };
  return elements;
};

describe('the binder of the Bestiary', () => {
  it('is found by its file; a grid shows bodies of the catalogue only, each once, and the whole grid shows them all', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
    const all = bodyIds();
    expect(new Set(all).size).toBe(all.length);
    // ROW O4105: the open tiles named are counted, so that the names are not asked of nothing.
    let open = 0;
    for (const { file, moment } of files) {
      const ids = tilesOf(file.elements).map((t) => t.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const id of ids) expect(all).toContain(id);
      if (moment === grid) expect([...ids].sort()).toEqual([...all].sort());
      open += openIn(file.elements).length;
      for (const { tile, id } of tilesOf(file.elements)) if (!isDark(tile)) expect(tile.name).toBe(`tile ${nameOf(id)}`);
    }
    expect(open).toBeGreaterThan(0);
  });

  it('the grid is Save A laid over it: its five bodies open, the rest dark, the header counting the met of all the bodies', () => {
    for (const c of files.filter((f) => f.moment === grid)) {
      expect(openIn(c.file.elements).sort()).toEqual([...a.met].sort());
      expect(laid(c.file.elements, a)).toEqual(c.file.elements);
      expect(boundBy(bind, SCREEN, c.file)).toEqual(ruled(rested(asCarried(c.file.elements), c.file)));
      expect(said(named(c.file.elements, 'count')!)).toBe(words('menu.codex.bestiary_count', { met: count(a.met.length), met_total: count(bodyIds().length) }));
    }
  });

  it('each file is the account it was composed for laid over it (where the lists wrote the count with no value, the file\'s count stands)', () => {
    for (const { file } of files) {
      const view = viewIn(file.elements);
      expect(said(named(file.elements, 'wallet')!)).toBe(count(view.wallet));
      expect(withFileCount(laid(file.elements, view), file.elements)).toEqual(file.elements);
      for (const { tile, id } of tilesOf(file.elements)) expect(isDark(tile)).toBe(!view.met.includes(id));
    }
  });

  it('the page of a body: its moment, its slain tally (the mark of no value where none is known), its lore and classes of the data', () => {
    for (const [body, moment] of Object.entries(DETAILS)) {
      expect(momentsOf(SCREEN)).toContain(moment);
      expect(bestiaryMoment(body)).toBe(moment);
      for (const c of files.filter((f) => f.moment === moment)) {
        expect(entryIn(c.file.elements)).toBe(body);
        const view = viewIn(c.file.elements);
        const slain = named(c.file.elements, 'slain')!;
        expect(said(named(laid(c.file.elements, view), 'slain')!)).toBe(words(slain.text_key!, { count: NO_VALUE }));
        const tally = view.met.length + bodyIds().length;
        expect(said(named(laid(c.file.elements, { ...view, slain: { [body]: tally } }), 'slain')!)).toBe(words(slain.text_key!, { count: count(tally) }));
        // A body the account has not met: the lock's detail on the plain body's page (codex_bestiary_unmet.test.ts), and no page of another kind.
        const without = (): LayoutElement[] => laid(c.file.elements, { ...view, met: view.met.filter((id) => id !== body) });
        if (moment === PAGES.body) expect(named(without(), 'lore')).toBeNull(); else expect(without).toThrow();
        // The lore and the class words the lists wrote are the data's, where the data holds them.
        const lore = said(named(c.file.elements, 'lore')!);
        const roster = rosters.flatMap((l) => l.bodies).find((r) => r.name === nameOf(body));
        if (hasWords(`bestiary.${body}.lore`)) expect(lore).toBe(words(`bestiary.${body}.lore`));
        else if (roster !== undefined) expect(lore).toBe(roster.lines['Bestiary entry']!.raw);
        if (roster !== undefined) {
          const classes = roster.fields.Stats!.classes!;
          for (const [i, kind] of (['health', 'damage', 'speed'] as const).entries()) {
            const line = named(c.file.elements, `class ${i + 1}`)!;
            expect(said(line)).toBe(words(`menu.codex.${kind}`, { class_caps: classes[kind]!.class.toUpperCase() }));
          }
        }
      }
    }
    for (const id of bodyIds()) expect(Object.values(PAGES), id).toContain(bestiaryMoment(id));
    expect(bestiaryMoment(SCREEN)).toBeNull();
  });

  it('a body met since opens its tile and raises the count; a body the account has not met keeps the later pages as composed', () => {
    // ROW O4105: the files on which a dark tile was opened, and those whose own body Save A has not met, are counted,
    // so that neither clause of the title is asked of nothing.
    let opened = 0;
    let unmet = 0;
    for (const { file } of files) {
      const view = viewIn(file.elements);
      const next = tilesOf(file.elements).find((t) => isDark(t.tile));
      if (next !== undefined) {
        opened += 1;
        const more = { ...view, met: [...view.met, next.id] };
        const elements = laid(file.elements, more);
        const tile = tilesOf(elements).find((t) => t.id === next.id)!.tile;
        const sample = tilesOf(file.elements).find((t) => !isDark(t.tile) && t.id !== entryIn(file.elements));
        expect(isDark(tile)).toBe(false);
        expect(tile.name).toBe(`tile ${nameOf(next.id)}`);
        expect(tile.box).toEqual(next.tile.box);
        if (sample !== undefined) expect(tile.part).toBe(sample.tile.part);
        expect(said(named(elements, 'count')!)).toBe(words('menu.codex.bestiary_count', { met: count(more.met.length), met_total: count(bodyIds().length) }));
      }
      const entry = entryIn(file.elements);
      if (entry !== null && !a.met.includes(entry)) unmet += 1;
      if (entry !== null && !a.met.includes(entry)) expect(boundBy(bind, SCREEN, file)).toEqual(ruled(rested(asCarried(file.elements), file)));
    }
    expect(opened).toBeGreaterThan(0);
    expect(unmet).toBeGreaterThan(0);
  });

  it('every word is a text key the data holds; it composes in the four windows with the three tabs as controls', () => {
    for (const { file } of files) expect(wordFaults(boundBy(bind, SCREEN, file))).toEqual([]);
    for (const window of WINDOWS) {
      // ROW O4105: the moments composed with the tabs as controls are counted in each window, so that the tabs are not asked of nothing.
      let tabbed = 0;
      for (const moment of momentsOf(SCREEN)) {
        const made = inWindow(bind, SCREEN, moment, window);
        // A moment a family does not hold (a page beside the grid, where the page stands alone) has no file to compose there.
        // (So has a moment held at a larger Text size alone: the wide tile's sample.)
        if (!files.some((f) => f.moment === moment && f.family === familyOf(window) && f.size === '')) { expect(made).toBeNull(); continue; }
        expect(made).not.toBeNull();
        expect(made!.items.length).toBeGreaterThan(0);
        if (named(fileOf(SCREEN, moment).elements, 'tabs') !== null && made!.controls.some((k) => TABS.includes(k.id))) tabbed += 1;
        if (named(fileOf(SCREEN, moment).elements, 'tabs') !== null && made!.controls.some((k) => TABS.includes(k.id))) for (const id of TABS) expect(made!.controls.filter((k) => k.id === id).length).toBe(1);
      }
      expect(tabbed, window).toBeGreaterThan(0);
    }
  });

  it('leaves the file untouched, and a screen opened from outside as its file stands', () => {
    const file = fileOf(SCREEN, grid);
    const before = JSON.stringify(file);
    expect(bound(SCREEN, file, null, freshRunUi(), true)).not.toBe(file);
    expect(JSON.stringify(file)).toBe(before);
    expect(bound(SCREEN, file, null, freshRunUi(), false)).toBe(file);
  });
});

describe('every body of the Bestiary on the composed page of its kind (the lead\'s ruling of Dec 3, 1:37 AM MT)', () => {
  const whole = (opened: string): BestiaryView => ({ ...a, met: bodyIds(), opened });
  const pageOf = (elements: LayoutElement[]): LayoutElement[] => [...each(pageRoots(elements))].filter((el) => el.hidden !== true);
  const filesOf = (moment: string): LayoutFile[] => files.filter((f) => f.moment === moment).map((f) => f.file);
  // A body is laid on a file once: the test of the page and the list of what is owed read the same lay.
  const lays = new Map<string, LayoutElement[]>();
  const picks = new Map<LayoutElement[], Picked[]>();
  const layOf = (id: string, file: LayoutFile): LayoutElement[] => {
    const key = [id, bestiaryMoment(id), file.shape, file.text_scale].join(' | ');
    if (!lays.has(key)) {
      const copy = structuredClone(file.elements);
      picks.set(copy, show(copy, whole(id), file));
      lays.set(key, copy);
    }
    return lays.get(key)!;
  };
  const kinds = Object.values(PAGES).flatMap((moment) => [...new Set(filesOf(moment).map((file) => file.shape))].map((shape) => [moment, shape] as const));

  it('sorts the bodies by kind: a lord, a named elite, a regular that teaches its land\'s rule, every other body', () => {
    const by = (moment: string): string[] => bodyIds().filter((id) => bestiaryMoment(id) === moment);
    for (const [body, moment] of Object.entries(DETAILS)) expect(by(moment)).toContain(body);
    expect(by(PAGES.lord).length).toBe(rosters.length);
    for (const id of by(PAGES.lord)) expect(kindOf(id)).toBe(kindOf(entryIn(fileOf(SCREEN, PAGES.lord).elements)!));
    for (const id of by(PAGES.elite)) expect(attacksOf(id).length, id).toBe(attacksOf(entryIn(fileOf(SCREEN, PAGES.elite).elements)!).length);
    for (const id of by(PAGES.rule)) {
      expect(teachesRule(id), id).toBe(true);
      expect(hasWords(`menu.codex.rule_${landOf(id)!.toLowerCase()}`), id).toBe(true);
      expect(hasWords(`run.hud.land_rule_${landOf(id)!.toLowerCase()}`), id).toBe(true);
    }
    expect(by(PAGES.lord).length + by(PAGES.elite).length + by(PAGES.rule).length + by(PAGES.body).length).toBe(bodyIds().length);
  });

  // The walk of each body over every file of its page, a test a page kind and window, has its own time limit by
  // its name in tests/ui/fit/patience.ts (the lead's ruling of Dec 3, 2026, 1:58 PM MT); vitest's own is not touched.

  it.each(kinds)('shows each body on every file of its moment %s in the window %s: its name, its land, its pictures, its words of the data', (moment, shape) => {
    // ROW O4105: the pictures asked are counted in each case, so that a page's pictures are not asked of nothing.
    let pictures = 0;
    for (const id of bodyIds().filter((body) => bestiaryMoment(body) === moment)) {
      const sample = entryIn(fileOf(SCREEN, moment).elements)!;
      for (const file of filesOf(moment).filter((f) => f.shape === shape)) {
        const elements = layOf(id, file);
        const at = `${id} on ${moment} ${file.shape} ${file.text_scale}`;
        expect(wordFaults(elements), at).toEqual([]);
        const page = pageOf(elements);
        const by = (name: string): LayoutElement | undefined => page.find((el) => el.name === name);
        expect(said(page.find((el) => el.vars?.['item_caps'] !== undefined)!), at).toBe(words('menu.codex.entry_name', { item_caps: nameOf(id).toUpperCase() }));
        expect(said(by('land')!), at).toBe(words('menu.map.land_name', { land_caps: nameOf(landOf(id)!).toUpperCase() }));
        expect(said(by('slain')!), at).toBe(words('menu.codex.slain', { count: NO_VALUE }));
        const lore = loreOf(id);
        // The body the file was composed for keeps the words the lists wrote; another shows the data's, or leaves the box out.
        if (id !== sample) expect(by('lore') === undefined ? null : said(by('lore')!), at).toBe(lore);
        const classes = classesOf(id);
        // Every body has its three class words now (DV18): the plate stands on every page.
        expect(by('classes') === undefined, at).toBe(false);
        for (const [i, kind] of (['health', 'damage', 'speed'] as const).entries()) expect(said(by(`class ${i + 1}`)!), at).toBe(words(`menu.codex.${kind}`, { class_caps: classes[i]!.toUpperCase() }));
        // Every picture of the page is the body's own or its land's, and no name of the body the file was composed for is left.
        for (const el of page) {
          if (el.picture !== undefined) pictures += 1;
          if (el.picture !== undefined) expect(el.picture.includes(id) || el.picture.includes(landOf(id)!), `${at}: ${el.picture}`).toBe(true);
          if (id !== sample && !nameOf(id).includes(nameOf(sample))) expect(el.name.includes(nameOf(sample)), `${at}: ${el.name}`).toBe(false);
        }
        const named_ = page.filter((el) => el.vars?.['attack'] !== undefined).map((el) => el.vars!['attack']);
        // A named elite's rows are its attacks; a lord's phases name the attacks his phases bring (the file's own lord too: the plan's line, SCREENS-menus.md l.264).
        if (moment === PAGES.lord) expect(named_, at).toEqual(phaseAttacks(id).flat());
        else if (id !== sample) expect(named_, at).toEqual(moment === PAGES.elite ? attacksOf(id) : []);
        if (moment === PAGES.rule) {
          expect(by('land rule name')!.text_key, at).toBe(`menu.codex.rule_${landOf(id)!.toLowerCase()}`);
          expect(by('land rule words')!.text_key, at).toBe(`run.hud.land_rule_${landOf(id)!.toLowerCase()}`);
        }
        // On the shapes that keep the grid, the body's own tile wears the chosen look and no other does.
        const tiles = tilesOf(elements);
        if (tiles.length > 0) expect(entryIn(elements), at).toBe(id);
      }
    }
    expect(pictures, `${moment} ${shape}`).toBeGreaterThan(0);
  }, patience('bestiaryEveryBody'));

  it('the lord the lists composed names under his phases what the rule of phaseCards gives: the plan\'s own line (SCREENS-menus.md l.264)', () => {
    const lord = Object.entries(DETAILS).find(([, moment]) => moment === PAGES.lord)![0];
    for (const file of filesOf(PAGES.lord)) {
      const tiles = [...each(file.elements)].filter((el) => /^tile phase \d+$/.test(el.name));
      expect(tiles.map((t) => (t.children ?? []).filter((k) => k.vars?.['attack'] !== undefined).map((k) => k.vars!['attack']))).toEqual(phaseAttacks(lord));
    }
    // Every lord: three phases, each with an attack to name, none named twice, and each a card of his own.
    for (const id of bodyIds().filter((body) => bestiaryMoment(body) === PAGES.lord)) {
      const cards = phaseCards(id);
      expect(cards.length, id).toBe(phaseCards(lord).length);
      for (const phase of cards) expect(phase.length, id).toBeGreaterThan(0);
      expect(new Set(cards.flat()).size, id).toBe(cards.flat().length);
      for (const name of phaseAttacks(id).flat()) expect(attacksOf(id), id).toContain(name);
    }
  });

  it('refuses a body on a file of another moment, and a body the account has not met on a page of its kind that is not the plain one', () => {
    const file = fileOf(SCREEN, PAGES.body);
    const other = bodyIds().find((id) => bestiaryMoment(id) === PAGES.elite)!;
    expect(() => laid(file.elements, whole(other))).toThrow();
    // Not met, a body's page is the plain one (the lock's detail), whatever its kind: never the page of its kind.
    expect(() => laid(file.elements, { ...a, met: a.met.filter((id) => id !== other), opened: other })).not.toThrow();
    const kind = fileOf(SCREEN, PAGES.elite);
    expect(() => laid(kind.elements, { ...a, met: a.met.filter((id) => id !== other), opened: other })).toThrow();
  });

  it('OWED: the words that still do not fit, by name. PICKED: the cards each lord\'s phases name, and the names that took a line more than composed, by name', () => {
    // PICKED: the cards each lord's phases name (phaseCards), a line a phase; the file's own lord is the plan's line and is not a pick.
    const phases = bodyIds().filter((id) => bestiaryMoment(id) === PAGES.lord && DETAILS[id] === undefined).flatMap((id) => phaseCards(id).map((cards, p) => `${id} | phase ${p + 1} | ${cards.join(', ')}`));
    const misses = new Set<string>();
    const picked = new Set<string>();
    const faults: string[] = [];
    const reached: string[] = [];
    const [X, Y, W, H] = [0, 1, 2, 3] as const;
    for (const id of bodyIds()) {
      for (const file of filesOf(bestiaryMoment(id)!)) {
        const elements = layOf(id, file);
        const place = (el: LayoutElement): string => `${id} | ${el.name.startsWith('attack ') ? 'attack words' : el.name} | ${file.shape} | ${file.text_scale}`;
        // REACHED (the manager's ruling, BUILD-32 point 1 (g)): a head word that stands wider than the file composed it.
        const composedHead = [...each(file.elements)].find(isHead);
        for (const el of [...each(elements)].filter(isHead)) {
          if (composedHead === undefined || el.box![W] === composedHead.box![W]) continue;
          const panel = [...each(elements)].find((e) => (e.children ?? []).includes(el))!;
          const frame = frameOf(panel)!;
          const least = Math.max(frame.band + padOf(file) / PARTS_OF_PAD, padOf(file));
          const left = Math.min(el.box![X]!, panel.box![W]! - el.box![X]! - el.box![W]!);
          // Its widest word fits it now, and did not as composed; it kept its middle.
          expect(widestPiece(el, file)!, place(el)).toBeLessThanOrEqual(el.box![W]!);
          expect(widestPiece(el, file)!, place(el)).toBeGreaterThan(composedHead.box![W]!);
          // About its panel's middle as composed (a panel that grew for it, on a register that names the band, holds it about its own middle: the test of the panel that grows).
          const panelWas = [...each(file.elements)].find((e) => (e.children ?? []).includes(composedHead))!;
          expect(el.box![X]! + el.box![W]! / 2 - panel.box![W]! / 2, place(el)).toBe(composedHead.box![X]! + composedHead.box![W]! / 2 - panelWas.box![W]! / 2);
          // The padding left stays inside LR321's bound, and the word stands clear of the frame's corners, where its rivets lie.
          expect(left, place(el)).toBeGreaterThanOrEqual(least);
          expect(el.box![Y]!, place(el)).toBeGreaterThanOrEqual(frame.corner);
          expect(el.box![Y]! + el.box![H]!, place(el)).toBeLessThanOrEqual(panel.box![H]! - frame.corner);
          expect(judge(el, file, said(el)).fits, place(el)).toBe(true);
          reached.push(`${place(el)}: ${composedHead.box![W]} wide as composed, ${el.box![W]} now; padding left ${left}, the least ${least}; the frame's band ${frame.band}, its corner ${frame.corner}`);
        }
        for (const el of pageOf(elements)) {
          if (el.text_key === undefined && el.text === undefined) continue;
          if (!judge(el, file, said(el)).fits) misses.add(place(el));
        }
        for (const { el, was } of picks.get(elements)!) {
          expect(isHead(el), place(el)).toBe(true);
          const by = el.box![H]! - was.box![H]!;
          // The name took the lines of its word and the height of them; the rule under it and all that stood under the rule moved down by as much, as far apart as composed.
          expect(el.lines, place(el)).toBe(needOf(el, file)!.lines);
          expect(el.lines!, place(el)).toBeGreaterThan(was.lines ?? 1);
          expect(el.box![H], place(el)).toBe(needOf(el, file)!.height);
          const before = new Map([...each(file.elements)].map((e) => [e.name, e.box]));
          const panel = [...each(elements)].find((e) => (e.children ?? []).includes(el))!;
          for (const k of panel.children ?? []) {
            const stood = k.name === el.name ? was.box : before.get(k.name);
            if (stood === undefined || k.box === undefined || k === el) continue;
            const moved = k.box[Y]! - stood[Y]!;
            const under = stood[Y]! > was.box![Y]! && stood[Y]! + stood[H]! > was.box![Y]! + was.box![H]! - 1e-6;
            if (under && k.name === 'entry panel head rule' && Math.abs(moved - by) > 1e-6) faults.push(`${place(el)}: the rule moved by ${moved}, the name grew by ${by}`);
            if (k.name === 'entry panel head rule' && k.box[Y]! - el.box![Y]! - el.box![H]! !== stood[Y]! - was.box![Y]! - was.box![H]!) faults.push(`${place(el)}: the rule is not as far from the name's foot as composed`);
          }
          if (!judge(was, file, said(el)).fits) picked.add(place(el));
        }
      }
    }
    console.log(['bestiary PICKED: the cards the lords\' phases name: ' + phases.length, ...phases, 'bestiary PICKED: names that took a line more than the composed two: ' + picked.size, ...[...picked].sort(), 'bestiary OWED: words that do not fit their page: ' + misses.size, ...[...misses].sort()].join('\n'));
    console.log(['bestiary REACHED: head words that took their word\'s width into the panel\'s padding: ' + reached.length, ...reached].join('\n'));
    expect(phases).toEqual(owed.codex_bestiary_phases_picked);
    expect(faults).toEqual([]);
    expect(reached.map((line) => line.slice(0, line.indexOf(':'))).sort()).toEqual([...(owed.codex_bestiary_reached as string[])].sort());
    expect([...misses].sort()).toEqual([...(owed.codex_bestiary_owed as string[])].sort());
    expect([...picked].sort()).toEqual([...(owed.codex_bestiary_picked as string[])].sort());
  });

  it('THE PANEL GROWS: on a register whose row names the band as drawn, each head that reached into the padding stands in a panel wider toward the grid by what the padding lacks, its word 2 pt or more clear of the band', () => {
    // The lead's ruling of Dec 3, 2026, 3:44 PM MT: (a) the band is as drawn, a list of four (left, top, right,
    // bottom), each the reach in px times `slice_pt` over the top slice, the bound the widest; (b) "the panel
    // grows" is built, with this test on a row that names the band. The committed register names none yet.
    const [X, Y, W, H] = [0, 1, 2, 3] as const;
    const HALVES = 2;
    const reach = band.reach_px as Record<string, number[]>;
    const named4 = (part: string): number[] => bandAsDrawn(COMMITTED.parts[part]!, reach[part]!);
    const REGISTER: KitRegister = { ...COMMITTED, parts: { ...COMMITTED.parts, ...Object.fromEntries(Object.keys(reach).map((part) => [part, { ...COMMITTED.parts[part]!, band_pt: named4(part) }])) } };
    const drawn = (panel: LayoutElement): ReturnType<typeof frameOf> => (panel.part === undefined ? null : frameIn(REGISTER, panel.part, panel.slice_pt));
    // The register on main names the band: it is the one measured here, and this file's own is no more needed.
    for (const part of Object.keys(reach)) {
      const told = COMMITTED.parts[part]!.band_pt;
      if (told !== undefined) expect(Array.isArray(told) ? Math.max(...told) : told, part).toBeCloseTo(Math.max(...named4(part)), 1);
    }
    const grown: string[] = [];
    const lines: string[] = [];
    let [same, asked] = [0, 0];
    const parentOf = (els: LayoutElement[], kid: LayoutElement): LayoutElement => [...each(els)].find((e) => (e.children ?? []).includes(kid))!;
    for (const id of bodyIds()) {
      for (const file of filesOf(bestiaryMoment(id)!)) {
        const committed = layOf(id, file);
        const stood = [...each(committed)].find(isHead);
        const composedHead = [...each(file.elements)].find(isHead);
        const at = `${id} | ${file.shape} | ${file.text_scale}`;
        // A frame is read for a head whose widest word is wider than its composed box and for no other (`reachHead`): the rest are the committed lay whatever the band.
        if (stood === undefined || composedHead === undefined || !over(widestPiece(stood, file)!, composedHead.box![W]!)) { same += 1; continue; }
        asked += 1;
        const elements = structuredClone(file.elements);
        show(elements, whole(id), file, undefined, drawn);
        const el = [...each(elements)].find(isHead)!;
        const [panel, panelWas] = [parentOf(elements, el), parentOf(file.elements, composedHead)];
        // RED CONTROL, while the committed register names no band: there the same word reached into the padding of the panel as composed.
        const told = COMMITTED.parts[panel.part!]!.band_pt !== undefined;
        expect(stood.box![W]!, at).toBeGreaterThan(composedHead.box![W]!);
        if (!told) expect(parentOf(committed, stood).box![W], at).toBe(panelWas.box![W]);
        const [pane, paneWas] = [parentOf(elements, panel), parentOf(file.elements, panelWas)];
        const frame = drawn(panel)!;
        const pad = padOf(file);
        const least = Math.max(frame.band + pad / PARTS_OF_PAD, pad);
        const reached = (el.box![W]! - composedHead.box![W]!) / 2;
        const leftWas = Math.min(composedHead.box![X]! - reached, panelWas.box![W]! - composedHead.box![X]! - composedHead.box![W]! - reached);
        // What a side lacked as the word reached on the composed panel, up to the next half; the panel grew by twice that.
        expect(leftWas, at).toBeLessThan(least);
        const side = Math.ceil((least - leftWas) * HALVES) / HALVES;
        expect(panel.box![W]! - panelWas.box![W]!, at).toBe(side + side);
        // Toward the grid: the pane's far edge stays, its near edge moved by as much, and the gap left to the grid's panel is `S.pad_s` or more.
        const gridPanel = elements.find((e) => e.name === 'grid panel')!;
        expect(pane.box![X]! + pane.box![W]!, at).toBe(paneWas.box![X]! + paneWas.box![W]!);
        expect(paneWas.box![X]! - pane.box![X]!, at).toBe(side + side);
        const gap = pane.box![X]! - gridPanel.box![X]! - gridPanel.box![W]!;
        expect(gap, at).toBeGreaterThanOrEqual(pad);
        // The padding left keeps LR321's bound on both sides, and the word's own widest piece, in the middle of its box, stands a quarter of `S.pad_s` (2 pt) or more clear of the band's inner edge.
        const left = Math.min(el.box![X]!, panel.box![W]! - el.box![X]! - el.box![W]!);
        expect(left, at).toBeGreaterThanOrEqual(least);
        const ink = (el.box![W]! - widestPiece(el, file)!) / 2;
        expect(ink, at).toBeGreaterThanOrEqual(0);
        expect(left + ink - frame.band, at).toBeGreaterThanOrEqual(pad / PARTS_OF_PAD);
        expect(el.box![Y]!, at).toBeGreaterThanOrEqual(frame.corner);
        expect(el.box![Y]! + el.box![H]!, at).toBeLessThanOrEqual(panel.box![H]! - frame.corner);
        expect(judge(el, file, said(el)).fits, at).toBe(true);
        // All else is the page as the committed register lays it, moved by what one side lacked: about the panel's middle.
        // (On a committed register that names the band the committed lay is this very lay.)
        const undo = structuredClone(elements);
        const headU = [...each(undo)].find(isHead)!;
        const panelU = parentOf(undo, headU);
        const paneU = parentOf(undo, panelU);
        paneU.box![X]! += side + side;
        paneU.box![W]! -= side + side;
        panelU.box![W]! -= side + side;
        for (const kid of [...panelU.children!, ...paneU.children!.filter((k) => k !== panelU)]) if (kid.box !== undefined) kid.box[X]! -= side;
        expect(told ? elements : undo, at).toEqual(committed);
        grown.push(`${id} | ${el.name} | ${file.shape} | ${file.text_scale}`);
        lines.push(`${at}: the band as drawn ${named4(panel.part!).map((n) => n.toFixed(2)).join(', ')} (the widest ${frame.band.toFixed(2)}), the least padding ${least.toFixed(2)}; the padding left on the composed panel ${leftWas}; the panel ${panelWas.box![W]} wide as composed, ${panel.box![W]} now; the padding left ${left}; the word's ink ${(left + ink - frame.band).toFixed(2)} clear of the band; the gap to the grid's panel ${paneWas.box![X]! - gridPanel.box![X]! - gridPanel.box![W]!} as composed, ${gap} now`);
      }
    }
    console.log([`bestiary THE PANEL GROWS, on a row that names the band as drawn: ${grown.length} of the ${asked} places whose head's widest word is wider than its composed box (${same} places ask no frame)`, ...lines].join('\n'));
    // Every place that reached on the committed register grows on the band as drawn, and no other.
    expect(grown.sort()).toEqual([...(owed.codex_bestiary_reached as string[])].sort());
  }, patience('bestiaryPanelGrows'));
});

describe('the Bestiary\'s reducer', () => {
  // No control of the tab is dead: a body not met is selected too, and its page is the lock's detail (LR243 (1)).
  const DEAD: Dead[] = [];

  it('takes every control a composed moment leaves live, or names it dead', () => {
    // (The wide tile's sample is shown from outside and never opened by a press: the app lays the wide tiles on the land's own page.)
    for (const moment of momentsOf(SCREEN).filter((m) => m !== WIDE_SAMPLE)) {
      const view = viewIn(fileOf(SCREEN, moment).elements);
      const ids = liveControls((elements) => { if (entryIn(elements) === null || view.met.includes(entryIn(elements)!)) show(elements, view); }, SCREEN, moment);
      expect(ids.length, moment).toBeGreaterThan(0);
      expect(pressFaults((id) => press(view, id) !== null, ids, DEAD), moment).toEqual([]);
    }
  });

  it('a tab stays or opens its sibling, a chip goes to its land or to all, a body opens its page, met or not', () => {
    // ROW O4105: the tabs the loop presses are counted, so that the steps are not asked of nothing.
    expect(Object.keys(TAB_SCREENS).length).toBeGreaterThan(0);
    for (const [tab, screen] of Object.entries(TAB_SCREENS)) {
      const step = press(a, tab)!;
      if (screen === SCREEN) expect(step).toEqual({ kind: 'stay', view: a });
      else expect(step).toEqual({ kind: 'swap', view: a, screen });
    }
    for (const land of rosters) {
      const step = press(a, controlOf(`chip ${nameOf(land.code)}`))!;
      expect(step, land.code).toEqual({ kind: 'stay', view: { ...a, land: land.code } });
      expect(press(step.view, 'menu.codex.filter_all'), land.code).toEqual({ kind: 'stay', view: a });
    }
    for (const id of bodyIds()) {
      const step = press(a, controlOf(a.met.includes(id) ? `tile ${nameOf(id)}` : `tile unmet ${id}`));
      expect(step, id).toEqual({ kind: 'stay', view: { ...a, opened: id } });
      expect(closed(step!.view), id).toEqual(a);
    }
    expect(press(a, SCREEN)).toBeNull();
  });
});

describe('the road\'s Back on the Bestiary (G, Dec 3, 2:23 AM: Back comes to the reducer first)', () => {
  const met = a.met[0]!;
  const open: BestiaryView = { ...a, opened: met };

  it('closes a page that stands alone, and the grid is laid again as it was', () => {
    expect(press(open, BACK)).toEqual({ kind: 'stay', view: a });
    expect(press(open, BACK, false)).toEqual({ kind: 'stay', view: a });
    expect(bestiaryMoment(closed(open).opened ?? null)).toBe(grid);
  });

  it('is left to the road with no page open, and where the page stands beside the grid', () => {
    expect(press(a, BACK)).toBeNull();
    expect(press(a, BACK, true)).toBeNull();
    expect(press(open, BACK, true)).toBeNull();
  });

  it('names as paged exactly the families whose carried page holds no grid', () => {
    expect([...PAGED].sort()).toEqual(FAMILIES.filter(pagedIn).sort());
    for (const family of FAMILIES) {
      for (const moment of Object.values(PAGES)) {
        const inGrid = tilesOf(fileOf(SCREEN, grid, family).elements).length;
        const onPage = tilesOf(fileOf(SCREEN, moment, family).elements).length;
        expect(onPage < inGrid, `${moment} ${family}: ${onPage} tiles on the page, ${inGrid} in the grid`).toBe(pagedIn(family));
      }
    }
  });
});

describe('the band of a frame whose picture the kit made smaller (KIT 32, `trimmed`)', { timeout: READS_MS }, () => {
  // The kit's builder's ask of Dec 5, 2026, 4:34 AM MT, laid as a row by the lead at 5:05 AM MT: codex_band.json
  // holds the band in px of the picture AS CUT; a row that says `trimmed` gives its slices in the made file's px
  // and the cut ones under `trimmed.before`. The register is the one the kit's script gives now (what
  // public/assets/ui/kit/register.json holds once a join makes the pack anew), through the screens' reader.
  const script = kitScript as unknown as { ROOT: string; build(root: string): { register: unknown; faults: string[] } };
  const reach = band.reach_px as Record<string, number[]>;
  let REAL: KitRegister;
  let FAULTS: string[];
  const frames = (): [string, KitPart][] => Object.entries(REAL.parts).filter(([, row]) => row.kind === 'frame' && row.slice !== undefined && row.slice_pt !== undefined);
  const smaller = (): [string, KitPart][] => frames().filter(([, row]) => row.trimmed?.before?.slice !== undefined);

  beforeAll(() => {
    const made = script.build(script.ROOT);
    expect(made.faults).toEqual([]);
    ({ register: REAL, faults: FAULTS } = readRegister(made.register));
  }, READS_MS);

  it('a reach as deep as the top slice of the picture as cut is the row\'s `slice_pt` as drawn, on every frame the kit made smaller and on every frame it left as cut', () => {
    expect(FAULTS).toEqual([]);
    expect(smaller().length).toBeGreaterThan(0);
    const faults: string[] = [];
    for (const [name, row] of frames()) {
      // The slice of the picture as cut is the row's own where the kit left the picture, else the one it says it had.
      const cut = row.trimmed?.before?.slice ?? row.slice!;
      const [got] = bandAsDrawn(row, [cut.top]);
      if (Math.abs(got! - row.slice_pt!) > 1e-9) faults.push(`${name}: a reach of its whole top slice as cut (${cut.top} px) is read as ${got} pt, its slice_pt is ${row.slice_pt}`);
    }
    expect(faults).toEqual([]);
  });

  it('the measured frame made smaller as the kit makes its smallest names the four it names as cut, and those are its row\'s own `band_pt`', () => {
    const sides = ['left', 'top', 'right', 'bottom'] as const;
    // The kit's own deepest trim of a frame: its scale, by which the measured frame is made smaller here as the kit does it (each slice by itself, rounded up to a whole px).
    const scale = Math.min(...smaller().map(([, row]) => row.slice!.top / row.trimmed!.before!.slice!.top));
    expect(scale).toBeLessThan(1);
    for (const part of Object.keys(reach)) {
      const row = REAL.parts[part]!;
      const cut = row.trimmed?.before?.slice ?? row.slice!;
      const made: KitPart = {
        ...row,
        size: [Math.ceil(row.size[0] * scale), Math.ceil(row.size[1] * scale)],
        slice: Object.fromEntries(sides.map((side) => [side, Math.ceil(cut[side] * scale)])) as unknown as NonNullable<KitPart['slice']>,
        trimmed: { from: row.trimmed?.from ?? row.size, before: { slice: cut } },
      };
      const asCut: KitPart = { ...row, slice: cut };
      delete asCut.trimmed;
      const named = bandAsDrawn(asCut, reach[part]!);
      expect(bandAsDrawn(made, reach[part]!), part).toEqual(named);
      expect(bandAsDrawn(row, reach[part]!), part).toEqual(named);
      // The register names the band on the row: it is the one measured (to a hundredth of a pt, as the row is written).
      const told = row.band_pt;
      expect(Array.isArray(told), part).toBe(true);
      (told as number[]).forEach((pt, i) => expect(pt, `${part} ${sides[i]}`).toBeCloseTo(named[i]!, 1));
    }
  });
});
