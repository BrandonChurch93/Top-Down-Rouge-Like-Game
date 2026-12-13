// THE STORE AND THE UPGRADES UNDER THE SAVE'S BANNER, WHERE A PANEL STANDS BESIDE THE LIST (the keeper's row
// O3466; rule BN, game-plan/SCREENS-menus.md l.511; the lead's sb94 (5)(b), in the row's words: "the panel is a
// fixed dock by BN's own words and does not move; the banner stands under the header over the column of the
// list alone, as wide as that column, and the list gives the room").
//
// THE FAULT, as this file held it red before the cure: on the computer, the iPad and the sideways phone no file
// of the Store and none of the Upgrades took the banner under a trouble of the save. The banner's law
// (src/ui/save-banner.ts, way 2) moves down what begins under the header; the panel beside the list is as high
// as the list and gives nothing, so the law leaves the file as it was, and the player read nothing of the
// trouble in the shop and at the forge.
//
// HELD HERE, on every carried file of the two screens under each trouble, bound as the page binds it
// (src/app/game.ts: the room's file and siblings, then the screen's own binder), against the same file bound
// with no trouble:
//   1  WHERE A PIECE STANDS BESIDE THE LIST the banner is laid, once and last, at the corner of the list's
//      window and as wide as it; the list begins the banner's height and the shape's space under a banner (the
//      law's own, read from the notices' form) lower and ends where it ended; its rows are those it held and
//      the tallest in sight is no taller than it; every other piece is the piece it was;
//   2  THE BANNER IS WHOLE: it says its trouble's sentence once and each of its offers once and no other word;
//      every piece of it lies in its plate and no two of them meet; the sentence, measured beside its icon by
//      the faces' table, takes no more lines than its box is high and than it names; each offer is as wide as
//      its word or wider;
//   3  IT LIES ON ITS GROUNDS ALONE: on no piece in sight but a ground of the view and a frame that holds the
//      list's window whole;
//   4  THE CONTROLS: every control live with no trouble is live; the banner's offers are live; no offer lies
//      on a control in sight;
//   5  THE LAW AFTER IT leaves the file as it is and gives the storage's banner its changed state in it;
//   6  WHERE IT IS NOT LAID the view is the one bound with no trouble, and the file is named NOT DONE below: a
//      file more, or one less, is told;
//   7  WHERE NO PIECE STANDS BESIDE THE LIST (the upright phone) this hand lays nothing: the view as bound
//      holds no banner, and the law has its own way with it after.
// NOT ASKED HERE (turned with the cure of the keeper's row O3467; before it clause 7 asked no banner of them):
// the Upgrades where the calm file holds no list (the computer at the first Text size). The page binds such a
// file's own form composed in the room under the banner (src/ui/binders/g2/banner-room.ts `ROOMED_WHERE_BARE`),
// which holds the banner by the composer's hand and not by this one; those forms, and the calm files they are
// of, are counted here and held whole by tests/ui/binders/upgrades-room.test.ts.
// NOT ASKED HERE EITHER (turned with the cure of the keeper's row O3561; before it clause 6 asked of them the
// view bound with no trouble, and they were named NOT DONE): the Store of the sideways phone under the storage's
// trouble, but for two moments. The page binds each file's form composed under the banner (`ROOMED_WHERE_BARE`
// again); those forms and the calm files they are of are counted here and held whole by
// tests/ui/binders/store-column.test.ts.
// ON THE PAGE: a profile whose storage refuses opens the Store and the Upgrades from Main in each window: the
// banner stands with its offers live (on the upright phone the law's own, on the computer's Upgrades and the
// sideways phone's Store the room's), but on a view named NOT DONE there (none is), which holds none; every
// control of the view is as with no trouble, and no offer lies on one in sight.
// No word and no number of the game is typed here: the files' own names of their pieces and moments.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import showcase from '../../../config/showcase.json';
import { createCore } from '../../../src/app/core';
import type { Core } from '../../../src/app/core';
import type { Binder } from '../../../src/ui/bind';
import { roomUnderBanner } from '../../../src/ui/binders/g2/banner-room';
import { OPENS } from '../../../src/ui/binders/g2/deeds';
import { BANNERS } from '../../../src/ui/binders/g2/trouble';
import type { Banner } from '../../../src/ui/binders/g2/trouble';
import { STORE, UPGRADES } from '../../../src/ui/binders/main_menu';
import { CHANGED_SAYS, OFFERS, SAYS } from '../../../src/ui/binders/save_notices';
import { bind as bindStore } from '../../../src/ui/binders/store';
import { bind as bindUpgrades } from '../../../src/ui/binders/upgrades';
import type { Item } from '../../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { LINE_HEIGHT, lineCount, saidBy, widths, wordWidth } from '../../../src/ui/own-words';
import { BANNER_PART, bannerForm, bannerIn, underSaveBanner } from '../../../src/ui/save-banner';
import { sizeAt } from '../../../src/ui/text-size';
import { composed, quietField, SEED, toDefeat, WINDOW_NAMES, windowOf } from '../../app/helpers';
import { faultyDoor, lastingStore } from '../../app/save/kit';
import { browser, openPage } from '../../app/save/web';
import { RIDES_LOOP_MS } from '../fit/patience';
import { FAMILIES, G2_READS_FILES_MS, TEXT_SIZES, carried, composedOf, contextOf, roomOf } from './g2-kit';
import type { Carried } from './g2-kit';

const [X, Y, W, H] = [0, 1, 2, 3] as const;
type Box = number[];
/** Less than this of a unit of the layout is the arithmetic's own. */
const NEAR = 1e-6;
/** The two screens, each with its binder and the name its files give the list (src/ui/binders/store.ts, upgrades.ts). */
const SCREENS: readonly { id: string; bind: Binder; list: string; opens: string }[] = [
  { id: OPENS.store, bind: bindStore, list: 'stock', opens: STORE },
  { id: OPENS.upgrades, bind: bindUpgrades, list: 'upgrades list', opens: UPGRADES },
];
const [STORAGE, OTHER_TAB] = BANNERS;
const SIDEWAYS = FAMILIES.find((family) => family.startsWith('sideways'))!;
const [T100, , T150] = TEXT_SIZES;
/**
 * NOT DONE (PICK O3466-3 of src/ui/binders/g2/column-banner.ts): the files of the Store on the sideways phone
 * on which the banner is not laid, the list being left lower than its tallest row (at the first Text size the
 * stock is a grid of cards, and a card is taller than what a banner leaves of the window): by Text size and
 * trouble, the moments, or `true` for every moment. Left as bound with no trouble. A file more, or one less, is
 * told.
 * TURNED with the keeper's row O3561 (PICK O3561-1, pipeline/compose/moments/store.py): under the storage's
 * trouble at the first Text size this named every moment; it names the two the composer does not lay under the
 * banner. The others are bound from their form composed under the banner, which this file steps past as it
 * steps past the forge's (counted `roomed` below) and tests/ui/binders/store-column.test.ts holds whole.
 */
const NOT_LAID: Readonly<Record<string, Readonly<Record<string, readonly string[] | true>>>> = {
  [T100]: {
    [STORAGE]: ['focus_tab_stock_buy', 'preview_turned'],
    [OTHER_TAB]: ['focus_tab_stock_buy', 'new_badge', 'new_badge_item_owned_not_approved', 'new_badge_item_short_gold_not_approved', 'preview_turned'],
  },
  [T150]: {
    [STORAGE]: ['focus_tab_stock_buy', 'preview_turned'],
    [OTHER_TAB]: ['dyes_item_achievement_locked_not_approved', 'dyes_item_owned_not_approved', 'dyes_item_short_gold_not_approved', 'focus_tab_stock_buy', 'new_badge', 'new_badge_item_owned_not_approved', 'new_badge_item_short_gold_not_approved', 'preview_turned', 'tab_dyes'],
  },
};

const foot = (box: Box): number => box[Y]! + box[H]!;
const end = (box: Box): number => box[X]! + box[W]!;
const meets = (a: Box, b: Box): boolean => a[X]! < end(b) - NEAR && b[X]! < end(a) - NEAR && a[Y]! < foot(b) - NEAR && b[Y]! < foot(a) - NEAR;
const holds = (outer: Box, inner: Box): boolean => inner[X]! >= outer[X]! - NEAR && inner[Y]! >= outer[Y]! - NEAR && end(inner) <= end(outer) + NEAR && foot(inner) <= foot(outer) + NEAR;
const same = (a: Box | undefined, b: Box | undefined): boolean => (a === undefined || b === undefined ? a === b : a.length === b.length && a.every((n, i) => Math.abs(n - b[i]!) < NEAR));
const inSight = (el: LayoutElement): boolean => el.box !== undefined && el.hidden !== true;
const isGround = (el: LayoutElement): boolean => el.bleed === true;
const partOf = (item: Item): string | undefined => (item.kind === 'text' ? undefined : item.piece?.part);
/** An icon beside a sentence and the space after it, where an element names them (research/round7/compose/SCHEMA.md). */
const iconRoom = (el: LayoutElement): number => { const of = el as LayoutElement & { icon?: string; icon_h?: number; gap?: number }; return of.icon === undefined ? 0 : (of.icon_h ?? 0) + (of.gap ?? 0); };

/** Every piece in sight of a list with its box in the file's units, cut to the list that holds it. */
function pieces(list: readonly LayoutElement[], x = 0, y = 0, cut: Box | null = null): { el: LayoutElement; box: Box }[] {
  return list.flatMap((el) => {
    if (!inSight(el)) return [];
    const b = el.box!;
    let box: Box = [x + b[X]!, y + b[Y]!, b[W]!, b[H]!];
    if (cut !== null) {
      const [left, top] = [Math.max(box[X]!, cut[X]!), Math.max(box[Y]!, cut[Y]!)];
      box = [left, top, Math.min(end(box), end(cut)) - left, Math.min(foot(box), foot(cut)) - top];
      if (box[W]! <= NEAR || box[H]! <= NEAR) return [];
    }
    return [{ el, box }, ...pieces(el.children ?? [], x + b[X]!, y + b[Y]!, el.clip === undefined || el.clip === false ? cut : box)];
  });
}

const held = new Map<string, Carried[]>();
const filesOf = (screen: string): Carried[] => { if (!held.has(screen)) held.set(screen, carried(screen)); return held.get(screen)!; };
/** The notices' form of a trouble's banner for a file's window and Text size, as the page borrows it. */
function formOf(file: LayoutFile, trouble: Banner): LayoutFile | null {
  const from = bannerForm(trouble);
  return from === null ? null : filesOf(from.id).find((of) => of.moment === from.moment && of.family === file.shape && of.file.text_scale === file.text_scale)?.file ?? null;
}
/** A carried file bound as the page binds it under a trouble (null: with none): the room's file and siblings, then the binder. */
function boundUnder(screen: (typeof SCREENS)[number], of: Carried, trouble: Banner | null): LayoutElement[] {
  const sibling = (moment: string): LayoutFile | null => filesOf(screen.id).find((other) => other.moment === moment && other.family === of.family && other.size === of.size)?.file ?? null;
  const room = roomUnderBanner(screen.id, of.file, of.moment, trouble, sibling);
  const elements = structuredClone(room.file.elements);
  screen.bind(elements, { ...contextOf(screen.id, of, elements), sibling: room.sibling });
  return elements;
}
/** The list of a view, where it stands in sight with a piece beside it: in the height of its window, wholly to its left or its right, no ground and no frame around it. */
function listBeside(elements: readonly LayoutElement[], name: string): LayoutElement | null {
  const list = elements.find((el) => el.name === name && el.clip === 'y' && inSight(el));
  if (list === undefined) return null;
  const at = list.box!;
  const beside = elements.some((el) => el !== list && inSight(el) && !isGround(el) && !holds(el.box!, at) && el.box![Y]! < foot(at) - NEAR && foot(el.box!) > at[Y]! + NEAR && (el.box![X]! >= end(at) - NEAR || end(el.box!) <= at[X]! + NEAR));
  return beside ? list : null;
}

interface Walked { asked: number; laid: number; left: string[]; apart: number; roomed: number; faults: string[]; steps: Map<string, Set<number>>; by: Map<string, number> }
let walked: Walked | null = null;
function walk(): Walked {
  if (walked !== null) return walked;
  const out: Walked = { asked: 0, laid: 0, left: [], apart: 0, roomed: 0, faults: [], steps: new Map(), by: new Map() };
  for (const screen of SCREENS) for (const of of filesOf(screen.id)) for (const trouble of BANNERS) {
    const file = of.file;
    // A form composed in the room under a banner, and the calm file the page lays such a form for (row O3467): not this hand's.
    const sibling = (moment: string): LayoutFile | null => filesOf(screen.id).find((other) => other.moment === moment && other.family === of.family && other.size === of.size)?.file ?? null;
    if (roomOf(of.moment) !== null || roomUnderBanner(screen.id, file, of.moment, trouble, sibling).file !== file) { out.roomed += 1; continue; }
    const at = `${screen.id} ${of.name} under ${trouble}`;
    const fault = (what: string): void => { out.faults.push(`${at}: ${what}`); };
    const form = formOf(file, trouble);
    const law = form === null ? null : bannerIn(form);
    if (form === null || law === null) { fault('no form of the banner'); continue; }
    const [calm, now] = [boundUnder(screen, of, null), boundUnder(screen, of, trouble)];
    const banners = now.filter((el) => el.part === BANNER_PART);
    const list = listBeside(calm, screen.list);

    // 7  No piece beside the list, or no list: this hand lays nothing.
    if (list === null) {
      out.apart += 1;
      if (banners.length > 0) fault('a banner is laid where no piece stands beside a list');
      continue;
    }
    out.asked += 1;

    // 6  Not laid: the view bound with no trouble; named by the test below.
    if (banners.length === 0) {
      out.left.push(`${screen.id} ${of.family} ${of.moment}${of.size} under ${trouble}`);
      if (JSON.stringify(now) !== JSON.stringify(calm)) fault('no banner is laid and the view is not the one bound with no trouble');
      continue;
    }
    out.laid += 1;
    const tally = `${screen.id} ${of.family}`;
    out.by.set(tally, (out.by.get(tally) ?? 0) + 1);

    // 1  Once and last, at the corner of the list's window and as wide as it; the list lower by the step and shorter by it; all else as it was.
    const banner = now[now.length - 1]!;
    if (banners.length !== 1 || banner.part !== BANNER_PART) { fault(`${banners.length} banners, the last piece "${banner.name}"`); continue; }
    if (now.length !== calm.length + 1) { fault('the pieces are not those of the file bound with no trouble and the banner'); continue; }
    const was = list.box!;
    const step = banner.box![H]! + law.gap;
    if (!out.steps.has(of.family)) out.steps.set(of.family, new Set());
    out.steps.get(of.family)!.add(step);
    if (!same(banner.box, [was[X]!, was[Y]!, was[W]!, banner.box![H]!])) fault(`the banner at ${banner.box!.join(' ')}, the list with no trouble at ${was.join(' ')}`);
    calm.forEach((old, i) => {
      const el = now[i]!;
      if (old !== list) { if (JSON.stringify(el) !== JSON.stringify(old)) fault(`"${old.name}" is not the piece it was`); return; }
      if (!same(el.box, [was[X]!, was[Y]! + step, was[W]!, was[H]! - step])) fault(`the list at ${el.box!.join(' ')}, with no trouble ${was.join(' ')}, the step ${step}`);
      if (JSON.stringify({ ...el, box: null }) !== JSON.stringify({ ...old, box: null })) fault('the list changed beside its box');
      const rows = (el.children ?? []).filter(inSight).map((row) => row.box![H]!);
      if (el.box![H]! <= 0 || Math.max(0, ...rows) > el.box![H]! + NEAR) fault(`the list is ${el.box![H]} high and its tallest row ${Math.max(0, ...rows)}`);
    });

    // 2  The banner is whole.
    const kids = (banner.children ?? []).filter(inSight);
    const [says, offers] = [SAYS[trouble], OFFERS[trouble]];
    const keys = kids.flatMap((kid) => (kid.text_key === undefined ? [] : [kid.text_key])).sort();
    if (says === null || JSON.stringify(keys) !== JSON.stringify([says, ...offers].sort())) fault(`the banner says ${keys.join(' ')}`);
    const plate: Box = [0, 0, banner.box![W]!, banner.box![H]!];
    for (const [i, kid] of kids.entries()) {
      if (!holds(plate, kid.box!)) fault(`"${kid.name}" of the banner leaves its plate`);
      if (kids.slice(0, i).some((other) => meets(kid.box!, other.box!))) fault(`"${kid.name}" of the banner meets another piece of it`);
      if (kid.text_key === says) {
        const size = sizeAt(kid, file);
        const lines = lineCount(saidBy(kid), kid.style, size, kid.box![W]! - iconRoom(kid));
        const room = Math.floor((kid.box![H]! + NEAR) / (size * (kid.line_height ?? LINE_HEIGHT)));
        if (lines === null || lines > room || (kid.lines !== undefined && lines > kid.lines)) fault(`the banner's sentence takes ${lines} lines in a box of ${room} that names ${kid.lines}`);
      } else {
        const wide = wordWidth(kid, file);
        if (wide === null || wide > kid.box![W]! + NEAR) fault(`the offer "${kid.name}" is ${kid.box![W]} wide and its word ${wide}`);
      }
    }

    // 3  On its grounds alone: a ground of the view, and a frame that holds the list's window whole.
    const own = now.filter((el) => el !== banner && inSight(el) && !isGround(el) && !holds(el.box!, was));
    const hit = pieces(own).find((p) => meets(p.box, banner.box!));
    if (hit !== undefined) fault(`the banner lies on "${hit.el.name}"`);

    // 4  The controls.
    const [pressedCalm, pressedNow] = [composedOf(file, calm).controls, composedOf(file, now).controls];
    const lost = pressedCalm.filter((c) => c.enabled && !pressedNow.some((n) => n.id === c.id && n.enabled));
    if (lost.length > 0) fault(`${lost.length} controls live with no trouble are not (the first: ${lost[0]!.id})`);
    const offered = pressedNow.filter((c) => offers.includes(c.id));
    if (offered.length !== offers.length || offered.some((c) => !c.enabled || !(c.hit.width > 0 && c.hit.height > 0))) fault(`the banner's offers live: ${offered.filter((c) => c.enabled).map((c) => c.id).join(' ')}`);
    const under = pressedNow.filter((c) => !offers.includes(c.id) && c.enabled && !c.unseen && offered.some((o) => o.hit.x < c.hit.x + c.hit.width && c.hit.x < o.hit.x + o.hit.width && o.hit.y < c.hit.y + c.hit.height && c.hit.y < o.hit.y + o.hit.height));
    if (under.length > 0) fault(`an offer of the banner lies on the control ${under[0]!.id}`);

    // 5  The law after it.
    const lawful = underSaveBanner({ ...file, elements: now }, trouble, () => form, false);
    if (lawful === null || JSON.stringify(lawful.elements) !== JSON.stringify(now)) fault('the banner\'s law does not leave the file as it is');
    const changed = underSaveBanner({ ...file, elements: now }, trouble, () => form, true);
    const said = (els: LayoutElement[] | undefined): string[] => (els ?? []).flatMap((el) => [...(el.text_key === undefined ? [] : [el.text_key]), ...said(el.children)]);
    if (trouble === STORAGE && (changed === null || !said(changed.elements).includes(CHANGED_SAYS))) fault('the storage\'s banner takes no changed state');
  }
  walked = out;
  return out;
}

describe('the Store and the Upgrades under the save\'s banner (row O3466): the banner stands over the list, as wide as it, and the panel beside it is not moved', () => {
  beforeAll(async () => { await widths(); });

  it('on every carried file with a piece beside its list, under each trouble, bound as the page binds it: the banner is laid over the list\'s window, the list is lower by the step and shorter by it, and nothing else moves', () => {
    const { asked, laid, left, apart, roomed, faults, steps, by } = walk();
    console.log(`the Store and the Upgrades under the save's banner: ${asked} of a file with a piece beside its list and a trouble; the banner laid on ${laid} (${[...by].map(([screen, n]) => `${screen} ${n}`).join(', ')}), not laid on ${left.length}; ${apart} of a file with no piece beside a list and a trouble left to the law; ${roomed} of a form composed in the room under a banner, or of the calm file it is of, and a trouble left to that form; the step in the file's units: ${[...steps].map(([family, of]) => `${family} ${[...of].sort((a, b) => a - b).join(', ')}`).join('; ')}; ${faults.length} faults${faults.length > 0 ? `; the first: ${faults.slice(0, 4).join(' | ')}` : ''}`);
    expect(asked).toBeGreaterThan(0);
    expect(laid).toBeGreaterThan(0);
    expect(faults).toEqual([]);
  }, G2_READS_FILES_MS);

  it('the banner is laid on every such file of the computer and the iPad, and of the sideways phone but those of the Store named NOT DONE, which are left as bound with no trouble', () => {
    const { left } = walk();
    const [store] = SCREENS;
    const sideways = filesOf(store!.id).filter((of) => of.family === SIDEWAYS);
    const named = Object.entries(NOT_LAID).flatMap(([size, under]) => Object.entries(under).flatMap(([trouble, which]) =>
      (which === true ? sideways.filter((of) => of.size === size).map((of) => of.moment) : which).map((moment) => `${store!.id} ${SIDEWAYS} ${moment}${size} under ${trouble}`)));
    console.log(`the Store and the Upgrades under the save's banner, not laid: ${left.length === 0 ? 'none' : left.join('; ')}`);
    expect([...left].sort()).toEqual([...named].sort());
  }, G2_READS_FILES_MS);
});

// ---- on the page ---------------------------------------------------------------------------------------------

/** The windows of the showcase: the rows that hold a size (the file also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const RIDE = 'menu.title.ride';
const TO_MAIN = 'run.result.main_menu';
const HUD = 'hud';
const [WIDE] = WINDOWS;
/**
 * NOT DONE on the page, by window and screen: the view a profile that has ridden once opens from Main holds no
 * banner under a storage that refuses. None is named: the computer's Upgrades stood here until the cure of row
 * O3467 composed their form, and the Store of the sideways phone until the cure of row O3561 composed its own.
 */
const PAGE_NOT_LAID: readonly (readonly [string | undefined, string])[] = [];
/**
 * ON THE PAGE THE ROOM'S FORM STANDS, by window and screen (row O3467): the view under the trouble is another
 * form of the forge than the calm one (the single purchases stand in the list, so they come before Refund and
 * Buy among the controls; game-plan/GAME-PLAN-settings.md l.314: the list, then the action bar), and its controls
 * are asked to be those of the calm view each as live, the rows of the list in the calm view's order among
 * themselves and the controls outside it likewise. That the rows stand together before the bar is
 * tests/ui/binders/upgrades-room.test.ts, clause 7. Everywhere else the one order is asked, as before.
 */
const PAGE_ROOMED: readonly (readonly [string | undefined, string])[] = [[WIDE, OPENS.upgrades]];

/** A profile that has ridden once and stands on Main, on a page that saves (tests/app/banner-laid.test.ts, the same making); `refuses`: its storage refuses from then on. */
async function onMain(window: string, refuses: boolean): Promise<Core> {
  const door = faultyDoor(lastingStore().door());
  const page = await openPage(door, browser().tab());
  const core = createCore({ window: windowOf(window), seed: SEED, saves: page.saves, modules: quietField });
  expect(core.act(RIDE)).not.toBe('none');
  for (let steps = 0; core.screen().id !== HUD && steps < core.data.stepHz * core.data.stepHz; steps += 1) core.step();
  expect(core.screen().id).toBe(HUD);
  toDefeat(core);
  expect(core.act(TO_MAIN)).toBe('screen');
  await page.saves.retry();
  expect(core.screen().id).toBe(OPENS.main);
  if (refuses) {
    door.failWrites = true;
    expect((await page.saves.changeAccount((draft) => { draft.gold += 1; })).saved).toBe(false);
  }
  return core;
}

describe('the Store and the Upgrades under the save\'s banner, on the page', () => {
  for (const window of WINDOWS) for (const screen of SCREENS) {
    it(`${window}, ${screen.id}: a profile whose storage refuses opens it from Main: the banner stands there with its offers live but where it is named NOT DONE, every control of the view is as with no trouble, and no offer lies on one in sight`, async () => {
      const [calm, under] = [await onMain(window, false), await onMain(window, true)];
      for (const core of [calm, under]) {
        expect(core.act(screen.opens)).toBe('screen');
        expect(core.screen().id).toBe(screen.id);
      }
      expect(under.banner()).toBe(STORAGE);
      const [was, now] = [composed(calm), composed(under)];
      expect(was.items.filter((item) => partOf(item) === BANNER_PART).length).toBe(0);
      const offers = OFFERS[STORAGE];
      const offered = now.controls.filter((c) => offers.includes(c.id) && c.enabled);
      const laid = now.items.filter((item) => partOf(item) === BANNER_PART).length;
      console.log(`the page, ${window}, ${screen.id}: ${laid} banner, ${offered.length} offers live`);
      const stands = !PAGE_NOT_LAID.some(([w, id]) => w === window && id === screen.id);
      expect(laid).toBe(stands ? 1 : 0);
      expect(offered.map((c) => c.id)).toEqual(stands ? [...offers] : []);
      const own = now.controls.filter((c) => !offers.includes(c.id));
      const rowed = new Set(own.filter((c) => c.list !== undefined).map((c) => c.id));
      const halves: (boolean | null)[] = PAGE_ROOMED.some(([w, id]) => w === window && id === screen.id) ? [true, false] : [null];
      for (const inList of halves) {
        const told = (list: typeof own): string[] => list.filter((c) => inList === null || rowed.has(c.id) === inList).map((c) => `${c.id} ${c.enabled}`);
        expect(told(own)).toEqual(told(was.controls));
      }
      expect(own.filter((c) => c.enabled && !c.unseen && offered.some((o) => o.hit.x < c.hit.x + c.hit.width && c.hit.x < o.hit.x + o.hit.width && o.hit.y < c.hit.y + c.hit.height && c.hit.y < o.hit.y + o.hit.height)).map((c) => c.id)).toEqual([]);
    }, RIDES_LOOP_MS);
  }
});
