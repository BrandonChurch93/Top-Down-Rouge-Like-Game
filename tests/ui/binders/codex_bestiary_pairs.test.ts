// The Bestiary's pages of the build's own: a land's page with a body's page beside it, of a kind the lists
// did not compose beside that land's page (the lead's ruling of Dec 3, 2026, 8:22 AM MT: the land's pane from
// the land's file laid onto the body's own file; a layout of the build's own, not approved). Laid by
// `besidePage` (src/ui/binders/codex_bestiary.ts) from the carried files of the planning, for the families
// where a page stands beside the grid, at the three Text sizes. To lay them into a folder:
//   LAY_PAIRS=pipeline/compose/layouts/codex_bestiary npx vitest run tests/ui/binders/codex_bestiary_pairs.test.ts
// Every expectation is read from the data, the fixture or the layouts as carried.
import '../fit/limit-files';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { count, kids, named } from '../../../src/ui/bind';
import { rosters } from '../../../src/data/index';
import { controlOf, isDark } from '../../../src/ui/binders/codex_armoury';
import { BESIDE, LAND_PAGES, NOT_APPROVED, PAGES, WIDE_SAMPLE, besideMoment, besidePage, bestiaryMoment, bind, bodiesOf, bodyIds, entryIn, landIn, landMoment, landOf, pagedIn, pairMoment, pairs, press, show, shownView, tilesOf, viewMoment } from '../../../src/ui/binders/codex_bestiary';
import type { BestiaryView } from '../../../src/ui/binders/codex_bestiary';
import { widths } from '../../../src/ui/own-words';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { freshRunUi } from '../../../src/ui/flow';
import { nameOf } from '../../../src/ui/words';
import carry from '../../../src/ui/carry/codex_bestiary.json';
import { FAMILIES, TEXT_SIZES, asCarried, everyFile, rested, wordFaults } from './screens3_helpers';
import { patience } from '../fit/patience';
import { ruled } from './g3-rules';

// The table of widths is its own chunk of the game: it is here before anything is measured.
await widths();

const SCREEN = 'codex_bestiary';
const root = fileURLToPath(new URL('../../../', import.meta.url));
const files = everyFile(SCREEN);
const a = shownView();
const lands = rosters.map((l) => l.code);
const WIDE = FAMILIES.filter((family) => !pagedIn(family));
/** A box's width: its third number. */
const W = [SCREEN, SCREEN].length;
const five = pairs();
const names = five.map((p) => p.moment);
const planned = (moment: string, family: string, size: string): LayoutFile => files.find((f) => f.moment === moment && f.family === family && f.size === size)!.file;
/** Every page of the build's own, laid here from the planning's carried files. */
const laid = five.flatMap((p) => WIDE.flatMap((family) => TEXT_SIZES.map((size) => {
  const [land, body] = [planned(p.landPage, family, size), planned(p.bodyPage, family, size)];
  return { ...p, family, size, land, body, file: besidePage(land, body) };
})));
const nameOfFile = (p: { moment: string; family: string; size: string }): string => `${p.moment}_${p.family}${p.size}.json`;
/** As the planning's composer writes a file: one space a level, no line after the last. */
const written = (file: LayoutFile): string => JSON.stringify(file, null, [a].length);
const chip = (land: string): string => controlOf(`chip ${nameOf(land)}`);
/** The tiles whose look no other tile of the pane wears: the chosen one. */
const chosenIn = (elements: LayoutElement[]): string[] => tilesOf(elements).filter((t, _i, all) => all.filter((o) => o.tile.part === t.tile.part).length === 1).map((t) => t.id);

describe('the Bestiary\'s pages of the build\'s own: a land\'s page with a body\'s page beside it', () => {
  it('names a pair for every kind of body a land holds that the lists composed no file for beside that land\'s page, and none for a kind no body of the land is', () => {
    const [held, none]: [string[], string[]] = [[], []];
    for (const landPage of Object.values(LAND_PAGES)) for (const bodyPage of Object.values(PAGES)) {
      const bodies = bodyIds().filter((id) => bestiaryMoment(id) === bodyPage && landMoment(landOf(id)!) === landPage);
      const pair = five.find((p) => p.landPage === landPage && p.bodyPage === bodyPage);
      if (BESIDE[landPage] === bodyPage) { held.push(`${landPage} + ${bodyPage}`); expect(pair).toBeUndefined(); expect(pairMoment(landPage, bodyPage)).toBe(landPage); continue; }
      if (bodies.length === 0) { none.push(`${landPage} + ${bodyPage}`); expect(pair).toBeUndefined(); continue; }
      expect(pair?.moment, `${landPage} + ${bodyPage}`).toBe(pairMoment(landPage, bodyPage));
      expect(pair!.moment.includes(NOT_APPROVED)).toBe(true);
      expect(pair!.moment.startsWith(landPage) && pair!.moment.includes(bodyPage)).toBe(true);
    }
    expect(five.length + held.length + none.length).toBe(Object.values(LAND_PAGES).length * Object.values(PAGES).length);
    expect(new Set(names).size).toBe(five.length);
    console.log(`bestiary pairs: ${five.length} of the build's own (${five.map((p) => `${p.landPage} + ${p.bodyPage}: ${bodyIds().filter((id) => bestiaryMoment(id) === p.bodyPage && landMoment(landOf(id)!) === p.landPage).length} bodies`).join('; ')}); the lists' own ${held.join('; ')}; no body: ${none.join('; ')}`);
  });

  it('lays each pair for every family where a page stands beside the grid, at every Text size: the land\'s file, the body\'s pane beside it, the chosen tile the body\'s', () => {
    expect(laid.length).toBe(five.length * WIDE.length * TEXT_SIZES.length);
    const fewer: string[] = [];
    for (const p of laid) {
      const where = nameOfFile(p);
      const land = landIn(p.land.elements)!;
      const id = bodiesOf(land).find((b) => bestiaryMoment(b) === p.bodyPage)!;
      expect(landIn(p.file.elements), where).toBe(land);
      expect(entryIn(p.file.elements), where).toBe(id);
      expect(chosenIn(p.file.elements), where).toEqual([id]);
      expect(p.file.screen.endsWith(p.moment), where).toBe(true);
      expect([p.file.screen_id, p.file.shape, p.file.text_scale], where).toEqual([p.land.screen_id, p.land.shape, p.land.text_scale]);
      // Outside the two panes the page is the land's file (the row's lit chip the land's), but for the count:
      // it tells the bodies the page shows met, this body among them.
      const outside = (elements: LayoutElement[]): LayoutElement[] => elements.filter((el) => el.name !== 'bodies' && el.name !== 'entry' && el.name !== 'count');
      expect(outside(p.file.elements), where).toEqual(outside(p.land.elements));
      const tally = named(p.file.elements, 'count')!;
      expect(tally.vars?.['met'], where).toBe(count(tilesOf(p.file.elements).filter((t) => !isDark(t.tile)).length));
      expect({ ...tally, vars: null }, where).toEqual({ ...named(p.land.elements, 'count')!, vars: null });
      expect(p.file.elements.map((el) => el.name), where).toEqual(p.land.elements.map((el) => el.name));
      // The body's pane is the body's own file's, laid for this body as `show` lays it there.
      const own = structuredClone(p.body.elements);
      show(own, { ...a, met: [...new Set([...a.met, entryIn(p.body.elements)!, id])], opened: id }, p.body);
      expect(named(p.file.elements, 'entry'), where).toEqual(named(own, 'entry'));
      // The land's pane holds the land's tiles in their order, and the body met: in their places, or, where the
      // body's name does not hold the file's columns, in fewer (the lists' page plan: codex_bestiary_plan.test.ts).
      const [stood, theirs] = [tilesOf(p.file.elements), tilesOf(p.land.elements)];
      expect(stood.map((t) => t.id), where).toEqual(theirs.map((t) => t.id));
      const wider = stood[0]!.tile.box![W]! > theirs[0]!.tile.box![W]!;
      if (wider) fewer.push(where);
      else expect(stood.map((t) => t.tile.box), where).toEqual(theirs.map((t) => t.tile.box));
      expect(wordFaults(p.file.elements), where).toEqual([]);
      expect(written(p.file).includes(root), where).toBe(false);
    }
    console.log(`bestiary pairs: ${fewer.length} of ${laid.length} laid in fewer columns than the land's file${fewer.length > 0 ? `: ${fewer.join(', ')}` : ''}`);
  });

  it('shows every land of the page\'s kind with every body of the pane\'s kind on each laid file, as on a file of the lists', () => {
    let shown = 0;
    for (const p of laid) for (const land of lands.filter((l) => landMoment(l) === p.landPage)) for (const id of bodiesOf(land).filter((b) => bestiaryMoment(b) === p.bodyPage)) {
      const copy = structuredClone(p.file.elements);
      const view: BestiaryView = { ...a, met: bodiesOf(land), land, opened: id };
      show(copy, view, p.file);
      const where = `${nameOfFile(p)}: ${land}, ${id}`;
      expect(landIn(copy), where).toBe(land);
      expect(tilesOf(copy).map((t) => t.id), where).toEqual(bodiesOf(land));
      expect(chosenIn(copy), where).toEqual([id]);
      expect(kids(named(copy, 'entry')!).length, where).toBeGreaterThan(0);
      expect(wordFaults(copy), where).toEqual([]);
      // The binder lays the road's view on the file as show lays it.
      const bound = structuredClone(p.file.elements);
      bind(bound, { screen: SCREEN, state: null, ui: freshRunUi(), file: p.file, view });
      // O2068: with the title of a short header in the middle of its room (src/ui/head-room.ts).
      expect(bound, where).toEqual(ruled(rested(asCarried(copy), p.file)));
      shown += 1;
    }
    console.log(`bestiary pairs: ${shown} pages of a land and a body shown on the ${laid.length} laid files`);
  }, patience('bestiaryPairsEveryLand'));

  it('with the pairs among the road\'s moments every body of a land opens beside its land\'s page, and every chip of a land opens it; without them, as before', () => {
    for (const land of lands) {
      for (const id of bodiesOf(land)) {
        const view: BestiaryView = { ...a, met: [id], land, opened: id };
        const moment = pairMoment(landMoment(land), bestiaryMoment(id)!);
        expect(besideMoment(id, land, names), id).toBe(moment);
        expect(viewMoment(view, true, names), id).toBe(moment);
        // One body met, whatever its kind: the land's chip opens the land's page with it.
        expect(press({ ...a, met: [id] }, chip(land), true, names), id).toEqual({ kind: 'stay', view });
        // Without the files: the lists' pairs alone.
        const lists = BESIDE[landMoment(land)] === bestiaryMoment(id);
        expect(besideMoment(id, land), id).toBe(lists ? landMoment(land) : null);
        expect(viewMoment(view, true), id).toBe(lists ? landMoment(land) : bestiaryMoment(id));
        // A body of another land beside this land's page: no file.
        const other = lands.find((l) => l !== land)!;
        expect(besideMoment(id, other, names), id).toBeNull();
        // Where a page stands alone the pairs change nothing.
        expect(viewMoment(view, false, names), id).toBe(bestiaryMoment(id));
      }
      // No body of the land met: the land's page with its first body's lock beside it (codex_bestiary_unmet.test.ts).
      expect(press({ ...a, met: [] }, chip(land), true, names), land).toEqual({ kind: 'stay', view: { ...a, met: [], land, opened: bodiesOf(land)[0] } });
    }
    const own = lands.filter((land) => press(a, chip(land), true, names) !== null);
    expect(own).toEqual(lands);
    expect(lands.filter((land) => a.met.some((id) => landOf(id) === land)).length).toBeGreaterThan(0);
    console.log(`bestiary pairs: with Save A, beside the grid, the chips that open a land's page: ${own.join(', ')} of ${lands.length}`);
  });

  it('counts the pairs the carry holds, each named not approved: every one, each file as laid here', () => {
    // The Bestiary is carried by its folder (src/ui/carry-screen.mjs): its list names the build's own moments,
    // and each of their files not approved.
    const list = carry as { build?: { moments: string[] }; moments: string[]; files: Record<string, { notApproved?: boolean }> };
    // (The build's other moment of the folder is the wide tile's sample: tests/ui/binders/codex_bestiary_lands.test.ts.)
    expect(list.build?.moments ?? []).toContain(WIDE_SAMPLE);
    const build = (list.build?.moments ?? []).filter((moment) => moment !== WIDE_SAMPLE);
    const carried = files.filter((f) => f.moment.includes(NOT_APPROVED) && f.moment !== WIDE_SAMPLE);
    const marked = Object.keys(list.files).filter((name) => list.files[name]!.notApproved === true && !name.startsWith(WIDE_SAMPLE));
    for (const name of Object.keys(list.files).filter((n) => n.startsWith(WIDE_SAMPLE))) expect(list.files[name]!.notApproved, name).toBe(true);
    console.log(`bestiary pairs: the carry names ${build.length} moments of the build's own for the Bestiary and holds ${carried.length} files of them, ${marked.length} marked not approved (${laid.length} laid here)`);
    expect([...build].sort()).toEqual([...names].sort());
    expect(build.length).toBe(pairs().length);
    for (const moment of build) { expect(moment).toContain(NOT_APPROVED); expect(list.moments).not.toContain(moment); }
    expect(carried.map(nameOfFile).sort()).toEqual(laid.map(nameOfFile).sort());
    expect([...marked].sort()).toEqual(laid.map(nameOfFile).sort());
    for (const p of laid) expect(carried.find((f) => nameOfFile(f) === nameOfFile(p))!.file, nameOfFile(p)).toEqual(JSON.parse(written(p.file)));
  });

  it('the folder lent for them holds each file as laid here, and no other', (ctx) => {
    const lent = `${root}pipeline/compose/layouts/${SCREEN}`;
    const to = process.env['LAY_PAIRS'];
    if (to !== undefined) {
      mkdirSync(`${root}${to}`, { recursive: true });
      for (const p of laid) writeFileSync(`${root}${to}/${nameOfFile(p)}`, written(p.file));
      console.log(`bestiary pairs: ${laid.length} files laid in ${to}/`);
    }
    // Where the lent folder is not laid nothing can be compared: the test is told SKIPPED, not passed (its row stands in tests/tools/skips.list.ts).
    if (!existsSync(lent)) ctx.skip();
    // The folder's other files are the wide tile's samples (tests/ui/binders/codex_bestiary_lands.test.ts).
    expect(readdirSync(lent).filter((name) => !name.startsWith(WIDE_SAMPLE)).sort()).toEqual(laid.map(nameOfFile).sort());
    for (const p of laid) expect(readFileSync(`${lent}/${nameOfFile(p)}`, 'utf8'), nameOfFile(p)).toBe(written(p.file));
  });
});
