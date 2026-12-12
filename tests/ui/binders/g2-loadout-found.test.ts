// THE FOUND WEAPONS ON THE LOADOUT (the keeper's row O196, the Loadout's half; floor reader 10's red
// tests/app/loadout-found.test.ts holds the fault on the road: a weapon found and not bought stood nowhere on
// the Loadout, which said that none was revealed). This file holds what the cure lays, by the plan:
// game-plan/GAME-PLAN-exact-rules.md l.71, E3: "add the weapon to the Armoury and Store and Loadout sale";
// game-plan/SCREENS-menus.md l.21: "found weapons show a separate `BUY` outside that tray"; l.501: "with
// explicit `BUY` outside the starter choices; the found-weapon confirmation adds" the found note; l.582: "The
// starters and the found weapons carry their names and prices on their tiles".
//
// HOW: the build composes the Loadout once a count of found weapons for sale (pipeline/compose/moments/
// loadout.py, `_found`; not approved), in the four windows and the three Text sizes, with the names that ask the
// most room; the binder shows the account's own on those tiles. So every weapon is read here on every tile it
// can take (the weapons for sale stand in the catalogue's order: a weapon takes the k-th tile of a count when
// k of the others come before it), with the measure of record (tests/ui/fit/measure.ts, `judge`): its name and
// its price hold in the tile's own boxes, at the size the file gives them. No number of the game is typed: the
// weapons, their names and their prices are the data's.
import { describe, expect, it, vi } from 'vitest';
import { count, each } from '../../../src/ui/bind';
import type { LayoutElement } from '../../../src/ui/layouts';
import { FOUND, STARTERS, bind, buyControl, foundMoment, momentOf, press, priceOf, screens, viewOf } from '../../../src/ui/binders/loadout';
import type { LoadoutView } from '../../../src/ui/binders/loadout';
import * as buy from '../../../src/ui/binders/buy_confirm';
import { ITEMS } from '../../../src/ui/binders/store';
import { emptyKept } from '../../../src/ui/binders/g2/account';
import { OPENS } from '../../../src/ui/binders/g2/deeds';
import { nameOf, words } from '../../../src/ui/words';
import { judge } from '../fit/measure';
import { FAMILIES, TEXT_SIZES, boundOf, carried, composedOf, G2_READS_FILES_MS } from './g2-kit';
import type { Carried } from './g2-kit';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts; the lead's rule 1 of Dec 4, 2026, 1:22 AM MT).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const SCREEN = screens[0];
const FILES = carried(SCREEN);
const PROMPTS = carried(OPENS.buy);
const NONE = [].length;
const ONE = [SCREEN].length;
const PRICE = 'menu.store.price';
const EMPTY = 'menu.store.found_none';
const BUY = 'menu.store.buy';
const TILE = 'tile found ';
/** The counts of found weapons a save can have for sale: from one to all of them. */
const COUNTS = FOUND.map((_, i) => i + ONE);
/** The planning's moment of the Loadout, with no found weapon for sale: what a view with none stands on. */
const REST = momentOf({ found: [] } as unknown as LoadoutView);

const tilesOn = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter((el) => el.name.startsWith(TILE));
const seen = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter((el) => el.hidden !== true);
/** The pieces of a weapon's tile that are in sight: every element named by the weapon. */
const piecesOf = (elements: LayoutElement[], id: string): LayoutElement[] => seen(elements).filter((el) => el.name.includes(nameOf(id)) && (el.name.startsWith('found ') || el.name.startsWith(TILE) || el.name.startsWith('BUY ')));
/** A view of the Loadout as an account with these weapons revealed and none bought has it. */
const viewWith = (found: readonly string[], more: Partial<LoadoutView> = {}): LoadoutView => ({ ...viewOf({ ...emptyKept(), revealed: [...found] }), ...more });
/** Every run of `n` weapons that follow one another in the catalogue: among them each weapon stands on every tile of a count of `n` it can take. */
const runsOf = (n: number): string[][] => FOUND.slice(NONE, FOUND.length - n + ONE).map((_, at) => FOUND.slice(at, at + n));

describe('the found weapons for sale on the Loadout (row O196; exact-rules E3; SCREENS-menus.md l.21, l.501, l.582)', () => {
  it('the found weapons are the Store\'s, and the build carries the Loadout of every count of them in every window and Text size', () => {
    expect(FOUND.length).toBeGreaterThan(NONE);
    expect(FOUND).toEqual(ITEMS.filter((item) => item.lock.kind === 'reveal').map((item) => item.id));
    for (const n of COUNTS) for (const family of FAMILIES) for (const size of TEXT_SIZES) {
      const held = FILES.filter((of) => of.moment === foundMoment(n) && of.family === family && of.size === size);
      expect(held.length, `${foundMoment(n)} ${family}${size}`).toBe(ONE);
      expect(tilesOn(held[NONE]!.file.elements).length, held[NONE]!.name).toBe(n);
      expect(seen(held[NONE]!.file.elements).some((el) => el.text_key === EMPTY), `${held[NONE]!.name}: the line that none is revealed`).toBe(false);
    }
    // The Loadout at rest says that none is revealed, and lays no tile of a found weapon.
    const rest = FILES.filter((of) => of.moment === REST);
    expect(rest.length).toBe(FAMILIES.length * TEXT_SIZES.length);
    for (const of of rest) {
      expect(seen(of.file.elements).some((el) => el.text_key === EMPTY), of.name).toBe(true);
      expect(tilesOn(of.file.elements).length, of.name).toBe(NONE);
    }
  });

  it('the view of an account has for sale the weapons revealed and not bought, in the catalogue\'s order; it stands on the moment of their count', () => {
    const moments = [...new Set(FILES.map((of) => of.moment))];
    expect(viewOf(emptyKept()).found).toEqual([]);
    expect(momentOf(viewOf(emptyKept()), moments)).toBe(REST);
    const backwards = [...FOUND].reverse();
    expect(viewOf({ ...emptyKept(), revealed: backwards }).found).toEqual(FOUND);
    for (const n of COUNTS) {
      const revealed = backwards.slice(NONE, n);
      const view = viewOf({ ...emptyKept(), revealed });
      expect(view.found, `${n} revealed`).toEqual(FOUND.filter((id) => revealed.includes(id)));
      expect(momentOf(view, moments), `${n} revealed`).toBe(foundMoment(n));
      // A window that holds no file of the count shows the Loadout at rest: no moment is named that is not held.
      expect(momentOf(view, [REST]), `${n} revealed, a window without its moment`).toBe(REST);
      // One of them bought leaves the others for sale (SCREENS-menus.md l.566: "keeps Rune Stones unbought").
      const bought = revealed[NONE]!;
      const after = viewOf({ ...emptyKept(), revealed, unlocks: { weapons: [bought], mounts: [], cosmetics: [] } });
      expect(after.found, `${n} revealed, ${bought} bought`).toEqual(FOUND.filter((id) => revealed.includes(id) && id !== bought));
      expect(after.starters, `${n} revealed, ${bought} bought: no starter of it (l.566: "does not add Pyre Nova to starters")`).not.toContain(bought);
      expect(momentOf(after, moments), `${n} revealed, ${bought} bought`).toBe(n === ONE ? REST : foundMoment(n - ONE));
    }
  });

  it('every weapon, on every tile it can take, shows its picture, its name and its price, which hold in the tile\'s boxes, and a BUY of its own', () => {
    let read = NONE;
    const found = FILES.filter((of) => COUNTS.some((n) => of.moment === foundMoment(n)));
    expect(found.length).toBe(COUNTS.length * FAMILIES.length * TEXT_SIZES.length);
    for (const of of found) {
      const n = tilesOn(of.file.elements).length;
      for (const run of runsOf(n)) {
        const view = viewWith(run);
        const made = boundOf(bind, SCREEN, of, view);
        const at = `${of.name} [${run.join(', ')}]`;
        expect(tilesOn(made).map((tile) => tile.name), at).toEqual(run.map((id) => `${TILE}${nameOf(id)}`));
        expect(seen(made).some((el) => el.text_key === EMPTY), `${at}: the line that none is revealed`).toBe(false);
        for (const id of run) {
          const pieces = piecesOf(made, id), who = `${at} ${id}`;
          const names = pieces.filter((el) => el.name_id !== undefined), prices = pieces.filter((el) => el.text_key === PRICE);
          const pictures = pieces.filter((el) => el.picture !== undefined), buys = pieces.filter((el) => el.text_key === BUY);
          expect([names.length, prices.length, pictures.length, buys.length], who).toEqual([ONE, ONE, ONE, ONE]);
          expect(names[NONE]!.name_id, who).toBe(id);
          expect(pictures[NONE]!.picture!.includes(`/${id}.`), `${who}: ${pictures[NONE]!.picture}`).toBe(true);
          const price = words(PRICE, { price: count(priceOf(id)!) });
          expect(words(PRICE, prices[NONE]!.vars), who).toBe(price);
          const [name, cost] = [judge(names[NONE]!, of.file, nameOf(id)), judge(prices[NONE]!, of.file, price)];
          expect(name.fits, `${who}: the name "${nameOf(id)}" in its box (over by ${name.overX} across, ${name.overY} down; ${name.used} lines of ${name.allowed})`).toBe(true);
          expect(cost.fits, `${who}: the price "${price}" in its box (over by ${cost.overX} across, ${cost.overY} down; ${cost.used} lines of ${cost.allowed})`).toBe(true);
          expect(buys[NONE]!.control, who).toBe(buyControl(id));
          read += ONE;
        }
        // Each BUY is a control of its own, and its press opens Buy over the Loadout for its weapon, the Loadout as it stood under it.
        const controls = composedOf(of.file, made).controls.filter((c) => run.some((id) => c.id === buyControl(id)));
        expect(controls.map((c) => c.id), at).toEqual(run.map(buyControl));
        expect(controls.every((c) => c.enabled), `${at}: every BUY is live`).toBe(true);
        for (const id of run) {
          const step = press({ ...view, focus: FOUND[NONE]! }, buyControl(id));
          expect(step, `${at} ${id}`).toEqual({ kind: 'open', view: { ...view, focus: null }, screen: OPENS.buy, with: { over: 'loadout', gold: view.gold, mount: view.mount, starter: view.starter, thing: id, loadout: { ...view, focus: null } } });
        }
      }
      // The BUY of a weapon that is not for sale is no control of the view.
      expect(press(viewWith([]), buyControl(FOUND[NONE]!)), of.name).toBeNull();
    }
    expect(read).toBeGreaterThan(found.length);
  });

  it('under the prompt of a Buy the Loadout shows the weapon being bought first, no weapon that is not for sale, and never that none is revealed while one is', () => {
    const [first, second, last] = [FOUND[NONE]!, FOUND[ONE]!, FOUND[FOUND.length - ONE]!];
    const over = (thing: string, found: readonly string[]): { view: buy.BuyView; files: Carried[] } => {
      const loadout = viewWith(found);
      const view: buy.BuyView = { over: 'loadout', gold: loadout.gold, mount: loadout.mount, starter: loadout.starter, thing, loadout };
      const moment = buy.momentOf(view, [...new Set(PROMPTS.map((of) => of.moment))]);
      return { view, files: PROMPTS.filter((of) => of.moment === moment) };
    };
    // A found weapon: alone for sale, with one other, and the last of all of them.
    for (const [thing, found] of [[first, [first]], [second, [first, second]], [last, FOUND]] as const) {
      const { view, files } = over(thing, found);
      expect(files.length, thing).toBe(FAMILIES.length * TEXT_SIZES.length);
      for (const of of files) {
        const made = boundOf(buy.bind, OPENS.buy, of, view), at = `${of.name} ${thing} of [${found.join(', ')}]`;
        const tiles = tilesOn(made), shown = tiles.filter((tile) => tile.hidden !== true);
        expect(tiles.length, at).toBeGreaterThan(NONE);
        expect(shown.length, at).toBe(Math.min(tiles.length, found.length));
        expect(shown[NONE]!.name, at).toBe(`${TILE}${nameOf(thing)}`);
        for (const tile of shown) expect(found.map((id) => `${TILE}${nameOf(id)}`), at).toContain(tile.name);
        expect(new Set(shown.map((tile) => tile.name)).size, at).toBe(shown.length);
        // Nothing in sight is named by a weapon that is not shown on a tile: a hidden tile's name, price and BUY are hidden with it.
        const told = shown.map((tile) => tile.name.slice(TILE.length));
        for (const el of seen(made)) if (el.text_key === BUY && el.name.startsWith('BUY ')) expect(told, `${at}: ${el.name}`).toContain(el.name.slice('BUY '.length));
        for (const id of FOUND.filter((i) => !told.includes(nameOf(i)))) expect(piecesOf(made, id).map((el) => el.name), `${at}: ${id}`).toEqual([]);
      }
    }
    // A starter bought while a found weapon is for sale: the Loadout under it does not say that none is revealed; with none for sale it says so.
    const starter = STARTERS.find((id) => !viewOf(emptyKept()).starters.includes(id))!;
    for (const found of [[first], []]) {
      const { view, files } = over(starter, found);
      expect(files.length, starter).toBe(FAMILIES.length * TEXT_SIZES.length);
      for (const of of files) {
        const made = boundOf(buy.bind, OPENS.buy, of, view);
        expect([...each(made)].some((el) => el.text_key === EMPTY), of.name).toBe(true);
        expect(seen(made).some((el) => el.text_key === EMPTY), `${of.name} with ${found.length} for sale`).toBe(found.length === NONE);
      }
    }
  });
});
