// The Bestiary's page of a body not met: the lock's detail (HIS RULING, the lead's mail of Dec 3, 2026, 9:06 AM
// MT; game-plan/LEAD-RULINGS.md l.330, LR243 (1) "can still be selected" and (2); rulings/LR487.md point 30;
// game-plan/GAME-PLAN-text.md l.607). The build's own layout, NOT APPROVED. Every expectation is read from the
// data, the fixture and the layouts as carried.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { each, kids, named } from '../../../src/ui/bind';
import { rosters } from '../../../src/data/index';
import { controlOf, isDark } from '../../../src/ui/binders/codex_armoury';
import { LAND_PAGES, PAGES, SILHOUETTE, bestiaryMoment, bodiesOf, bodyIds, classesOf, entryIn, landIn, landMoment, landOf, loreOf, pageIn, pageOf, pagedIn, pairMoment, pairs, press, show, shownView, tilesOf, viewMoment } from '../../../src/ui/binders/codex_bestiary';
import type { BestiaryView } from '../../../src/ui/binders/codex_bestiary';
import { widths } from '../../../src/ui/own-words';
import type { LayoutElement } from '../../../src/ui/layouts';
import { nameOf, words } from '../../../src/ui/words';
import { judge } from '../fit/measure';
import { patience } from '../fit/patience';
import { FAMILIES, everyFile, said, showing, wordFaults } from './screens3_helpers';

await widths();

const SCREEN = 'codex_bestiary';
const HALF = 1 / 2; // the layout's half unit, not a number of the game
const HAIR = 1e-6;
const LOCK_LINE = 'menu.codex.unmet_enemy';
const files = everyFile(SCREEN);
const a = shownView();
const lands = rosters.map((l) => l.code);
const unmet = bodyIds().filter((id) => !a.met.includes(id));
const moments = pairs().map((p) => p.moment);
const [X, Y, W, H] = [0, 1, 2, 3] as const;
type Loose = LayoutElement & Record<string, unknown>;
/** Every word an element holds or says, and its own name less the body's id (never drawn): where a body's name or lore could stand. */
const told = (el: LayoutElement, id: string): string[] => [el.name.split(id).join(''), said(el), el.text ?? '', ...Object.values(el.vars ?? {}).map(String)];
const low = (text: string): string => text.toLowerCase();
/** The files that hold the plain body's page: its own, and a land's page with it beside. */
const plain = files.filter((f) => entryIn(f.file.elements) !== null && bestiaryMoment(entryIn(f.file.elements)) === PAGES.body);

describe('the Bestiary\'s page of a body not met (the lock\'s detail; the build\'s own layout, not approved)', () => {
  it('holds the lists\' own look of the unknown: every dark tile carried is darkened so far, wears that padlock, so high', () => {
    let dark = 0;
    // ROW O4121: the tiles on which the padlock's height is asked are counted (the fork below opens by the very
    // share it asks after), so that "so high" is not asked of no tile.
    let sized = 0;
    for (const { file, moment, family, size } of files) for (const { tile } of tilesOf(file.elements).filter((t) => isDark(t.tile))) {
      const at = `${moment} ${family}${size}: ${tile.name}`;
      const picture = kids(tile).find((k) => k.picture !== undefined) as Loose;
      const lock = kids(tile).find((k) => k.icon !== undefined)!;
      expect(picture['darken'], at).toBe(SILHOUETTE.darken);
      expect(lock.icon, at).toBe(SILHOUETTE.icon);
      // A dark tile stands in the well of the locked, or (a phone's wide tile) in none.
      if (tile.part !== undefined) expect(tile.part, at).toBe(SILHOUETTE.well);
      // A tile lower than the padlock's least (the wide tile of a Larger Text phone) is not this share's.
      const side = SILHOUETTE.share * Math.min(tile.box![W]!, tile.box![H]!);
      if (lock.box![H]! <= side + HALF) expect(Math.abs(lock.box![H]! - side), at).toBeLessThanOrEqual(HALF);
      if (lock.box![H]! <= side + HALF) sized += 1;
      dark += 1;
    }
    expect(dark).toBeGreaterThan(0);
    expect(sized).toBeGreaterThan(0);
    console.log(`bestiary unmet: ${dark} dark tiles carried, each darkened and locked as the lock's detail is`);
  });

  it('a press on the tile of a body not met opens its page: the plain body\'s, whatever its kind, alone on a phone and beside its land\'s page elsewhere', () => {
    expect(unmet.length).toBeGreaterThan(0);
    const kinds = new Set<string>();
    for (const id of unmet) {
      kinds.add(bestiaryMoment(id)!);
      const control = controlOf(`tile unmet ${id}`);
      const step = press(a, control);
      expect(step, id).toEqual({ kind: 'stay', view: { ...a, opened: id } });
      expect(pageIn(a, id), id).toBe(PAGES.body);
      expect(viewMoment(step!.view), id).toBe(PAGES.body);
      // The name of a body not met is no control: its tile is named by its id.
      expect(press(a, controlOf(`tile ${nameOf(id)}`)), id).toBeNull();
      const land = landOf(id)!;
      const inLand: BestiaryView = { ...a, land };
      expect(viewMoment(press(inLand, control, false)!.view, false), id).toBe(PAGES.body);
      const beside = press(inLand, control, true, moments)!;
      expect(beside, id).toEqual({ kind: 'stay', view: { ...inLand, opened: id } });
      expect(viewMoment(beside.view, true, moments), id).toBe(pairMoment(landMoment(land), PAGES.body));
    }
    // Once met, the same body opens the page of its own kind.
    for (const id of unmet) expect(pageIn({ met: [id] }, id), id).toBe(bestiaryMoment(id));
    console.log(`bestiary unmet: ${unmet.length} bodies Save A has not met, of the kinds ${[...kinds].sort().join(', ')}; each opens ${PAGES.body}`);
  });

  it('where a page stands beside the grid, the chip of a land with no body met opens the land\'s page with its first body\'s lock beside it', () => {
    const none: BestiaryView = { ...a, met: [] };
    for (const land of lands) {
      const step = press(none, controlOf(`chip ${nameOf(land)}`), true, moments);
      expect(step, land).toEqual({ kind: 'stay', view: { ...none, land, opened: bodiesOf(land)[0] } });
      expect(viewMoment(step!.view, true, moments), land).toBe(pairMoment(landMoment(land), PAGES.body));
    }
  });

  it('show() lays the lock\'s detail on every file of the plain body\'s page, for a body of every kind: a silhouette with its padlock, the land, the lock line; no word of the body\'s name, lore or classes', () => {
    let shown = 0;
    const byFamily = new Map<string, number>();
    expect(new Set(plain.map((f) => f.family))).toEqual(new Set(FAMILIES));
    for (const { file, moment, family, size } of plain) {
      const was = landIn(file.elements);
      // One body of each kind, of the file's land where the file is a land's page (of a land of that page's kind).
      const of = was === null ? lands : lands.filter((l) => landMoment(l) === landMoment(was));
      const picks = new Map<string, string>();
      for (const land of of) for (const id of bodiesOf(land)) if (!picks.has(`${land} ${bestiaryMoment(id)}`)) picks.set(`${land} ${bestiaryMoment(id)}`, id);
      for (const id of picks.values()) {
        const at = `${moment} ${family}${size}: ${id}`;
        const land = landOf(id)!;
        const view: BestiaryView = { ...a, met: bodyIds().filter((b) => b !== id), opened: id, ...(was === null ? {} : { land }) };
        const elements = structuredClone(file.elements);
        expect(() => show(elements, view, file), at).not.toThrow();
        shown += 1;
        byFamily.set(family, (byFamily.get(family) ?? 0) + 1);
        const page = [...each(pageOf(elements))];
        // No word of the body the plan keeps unknown: not its name, not its two sentences, not its class words' plate.
        const [name, lore] = [low(nameOf(id)), loreOf(id)];
        // (A body met whose own name holds this one's, a giant of its kind, is told by its own name.)
        const longer = bodyIds().filter((b) => b !== id && low(nameOf(b)).includes(name)).map((b) => low(nameOf(b)));
        const less = (text: string): string => longer.reduce((rest, other) => rest.split(other).join(''), low(text));
        for (const el of each(elements)) for (const text of told(el, id)) {
          expect(less(text).includes(name), `${at}: ${el.name} tells the name`).toBe(false);
          expect(lore.length > 0 && text.includes(lore), `${at}: ${el.name} tells the lore`).toBe(false);
        }
        expect(classesOf(id).length, at).toBeGreaterThan(0);
        expect(page.filter((el) => el.vars?.['class_caps'] !== undefined || el.vars?.['item_caps'] !== undefined || el.vars?.['attack'] !== undefined), at).toEqual([]);
        expect(named(page, 'lore'), at).toBeNull();
        expect(named(page, 'classes'), at).toBeNull();
        // What the page says: its land, and the lock line in the slain line's room.
        const texts = page.filter((el) => said(el) !== '');
        expect(texts.map((el) => el.name).sort(), at).toEqual(['land', 'slain']);
        const [where, slain] = [named(page, 'land')!, named(page, 'slain')!];
        expect(said(where), at).toBe(words('menu.map.land_name', { land_caps: nameOf(land).toUpperCase() }));
        expect(slain.text_key, at).toBe(LOCK_LINE);
        expect(said(slain), at).toBe(words(LOCK_LINE));
        expect(slain.box!.slice(W), at).toEqual(named(file.elements, 'slain')!.box!.slice(W));
        for (const el of texts) expect(judge(el, file, said(el)).fits, `${at}: ${said(el)}`).toBe(true);
        expect(wordFaults(elements), at).toEqual([]);
        // The picture: the body's own, darkened as the grid's tile of a body not met, the padlock whole in it; no painting.
        const tile = page.find((el) => el.name === `tile unmet ${id} picture`)!;
        expect(tile, at).toBeDefined();
        const pictures = kids(tile).filter((k) => k.picture !== undefined) as Loose[];
        expect(pictures.map((k) => [k.picture!.endsWith(`${id}.webp`), k['darken']]), at).toEqual([[true, SILHOUETTE.darken]]);
        const lock = kids(tile).find((k) => k.icon !== undefined)!;
        expect(lock.icon, at).toBe(SILHOUETTE.icon);
        // In a well where the file's picture stands in one: the well of the locked.
        expect(tile.part, at).toBe(pageOf(file.elements).flatMap((el) => [...each([el])]).find((el) => el.name.startsWith('tile ') && el.name.endsWith(' picture'))!.part === undefined ? undefined : SILHOUETTE.well);
        const [x, y, w, h] = lock.box as [number, number, number, number];
        expect(x >= 0 && y >= 0 && x + w <= tile.box![W]! && y + h <= tile.box![H]!, at).toBe(true);
        expect(Math.abs(x + w * HALF - tile.box![W]! * HALF), at).toBeLessThanOrEqual(HALF);
        // The words stand inside the panel, and the panel and the pane end under them.
        const panel = named(page, 'entry panel')!;
        const pane = named(elements, 'entry') as (LayoutElement & { content_h?: number }) | null;
        if (pane !== null) {
          for (const el of texts) {
            expect(el.box![Y]!, at).toBeGreaterThanOrEqual(panel.box![Y]!);
            expect(el.box![Y]! + el.box![H]!, at).toBeLessThanOrEqual(panel.box![Y]! + panel.box![H]! + HAIR);
            expect(el.box![X]! >= panel.box![X]! && el.box![X]! + el.box![W]! <= panel.box![X]! + panel.box![W]! + HAIR, at).toBe(true);
          }
          expect(pane.content_h!, at).toBeGreaterThanOrEqual(panel.box![Y]! + panel.box![H]! - HAIR);
          expect(pane.content_h!, at).toBeLessThan((named(file.elements, 'entry') as LayoutElement & { content_h: number }).content_h);
        }
        // In the grid beside it the body's tile stays a silhouette, and is the one with the glow of the chosen.
        const tiles = tilesOf(elements);
        if (tiles.length > 0) {
          const own = tiles.find((t) => t.id === id)!.tile as Loose;
          expect(isDark(own), at).toBe(true);
          expect(own.name, at).toBe(`tile unmet ${id}`);
          const lit = tiles.filter((t) => (t.tile as Loose)['effect'] !== undefined);
          expect(lit.map((t) => t.id), at).toEqual([id]);
        }
        // Nothing of the page is hidden: what is not told is not there.
        expect([...showing(pageOf(elements))].length, at).toBe(page.length);
      }
    }
    expect(shown).toBeGreaterThan(plain.length);
    console.log(`bestiary unmet: the lock's detail laid ${shown} times on ${plain.length} files (${[...byFamily].map(([k, n]) => `${k} ${n}`).join(', ')})`);
  }, patience('bestiaryUnmetEveryFile'));

  // Row O3267's twin (the Armoury's is tests/ui/binders/codex_armoury_unmet.test.ts): rulings/LR487.md point 30
  // read with LR514's note, what marks a tile is drawn on a locked tile as on any tile. A layout's `effect`
  // alone is painted by no code, so the mark a player sees is the well of the chosen.
  it('in the grid beside the lock\'s detail the tile of the body not met wears the well of the chosen, it alone, and stays a silhouette under its padlock', () => {
    let marked = 0;
    for (const { file, moment, family, size } of plain) {
      const carried = tilesOf(file.elements);
      if (carried.length === 0) continue;
      // The file's own chosen tile says the well of the chosen and its glow; a dark tile of the file the well of the locked.
      const chosen = carried.find((t) => t.id === entryIn(file.elements))!.tile as Loose;
      const locked = carried.find((t) => isDark(t.tile))!.tile;
      expect(chosen.part, `${moment} ${family}${size}`).toBeDefined();
      expect(chosen.part, `${moment} ${family}${size}`).not.toBe(locked.part);
      const was = landIn(file.elements);
      const of = was === null ? lands : lands.filter((l) => landMoment(l) === landMoment(was));
      const picks = new Map<string, string>();
      for (const land of of) for (const id of bodiesOf(land)) if (!picks.has(`${land} ${bestiaryMoment(id)}`)) picks.set(`${land} ${bestiaryMoment(id)}`, id);
      for (const id of picks.values()) {
        const at = `${moment} ${family}${size}: ${id}`;
        const view: BestiaryView = { ...a, met: bodyIds().filter((b) => b !== id), opened: id, ...(was === null ? {} : { land: landOf(id)! }) };
        const elements = structuredClone(file.elements);
        show(elements, view, file);
        const tiles = tilesOf(elements);
        const own = tiles.find((t) => t.id === id)!.tile as Loose;
        expect(own.part, at).toBe(chosen.part);
        expect(own['effect'], at).toBe(chosen['effect']);
        expect(tiles.filter((t) => t.tile.part === chosen.part).map((t) => t.id), at).toEqual([id]);
        // Still the unknown: the body's own picture darkened so far, under that padlock.
        expect(isDark(own), at).toBe(true);
        expect(kids(own).filter((k) => k.picture !== undefined).map((k) => (k as Loose)['darken']), at).toEqual([SILHOUETTE.darken]);
        expect(kids(own).filter((k) => k.icon !== undefined).map((k) => k.icon), at).toEqual([SILHOUETTE.icon]);
        expect(kids(own).filter((k) => k.name_id !== undefined), at).toEqual([]);
        marked += 1;
      }
    }
    expect(marked).toBeGreaterThan(0);
    console.log(`bestiary unmet: the chosen tile of a body not met wears the well of the chosen ${marked} times`);
  }, patience('bestiaryUnmetEveryFile'));

  it('refuses a body not met on the page of an elite, a lord or a land\'s rule: its attacks, phases and rule are not told', () => {
    // ROW O4121: the files on which the refusal is asked are counted, so that the case is not green on no file.
    let refused = 0;
    for (const { file, moment, family } of files) {
      const sample = entryIn(file.elements);
      if (sample === null || bestiaryMoment(sample) === PAGES.body) continue;
      const view: BestiaryView = { ...a, met: bodyIds().filter((b) => b !== sample), opened: sample, ...(landIn(file.elements) === null ? {} : { land: landOf(sample)! }) };
      expect(() => show(structuredClone(file.elements), view, file), `${moment} ${family}`).toThrow();
      refused += 1;
    }
    expect(refused).toBeGreaterThan(0);
    expect(Object.values(LAND_PAGES).length).toBeGreaterThan(0);
    expect(FAMILIES.some(pagedIn)).toBe(true);
  });
});
