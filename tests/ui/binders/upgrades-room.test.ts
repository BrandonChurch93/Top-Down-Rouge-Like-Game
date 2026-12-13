// THE UPGRADES UNDER THE SAVE'S BANNER WHERE NO LIST STANDS (the keeper's row O3467; rule BN, game-plan/
// SCREENS-menus.md l.511: "directly under the header bar where the view has one ... What is under it moves down
// by its height and a scrolling frame gives the room"; the lead's sb94 (5)(c), way 1: a composed form).
//
// THE FAULT, as this file held it red before the cure: where the forge holds every purchase on the page at once
// and no list scrolls (the computer at the first Text size), nothing gives the banner its room. The banner's law
// (src/ui/save-banner.ts) leaves such a file as it was and the hand that lays the banner over a list
// (src/ui/binders/g2/column-banner.ts) finds none, so a player whose storage refuses, or whose profile another
// page took, read nothing of it at the forge there and had neither offer of the banner.
//
// HELD HERE, on every carried file of the Upgrades whose view, bound with no trouble, holds no list in sight,
// and on every one the page binds in the room's form though its calm view holds a list (the same window at the
// larger Text sizes: a moment held in a window at the first Text size is held at every size, tests/ui/
// carry.test.ts), under each trouble, bound as the page binds it (src/app/game.ts: the room's file and siblings,
// then the screen's own binder):
//   1  THE BANNER STANDS, once and last, in the view;
//   2  IT IS WHOLE: it says its trouble's sentence once and each of its offers once and no other word;
//   3  IT LIES ON ITS GROUNDS ALONE: no piece in sight but a ground of the view stands where it does;
//   4  THE FORGE IS THE SAME FORGE: the gold, the ranks, the single purchases owned and the purchase picked, read
//      off the view, are those of the view with no trouble;
//   5  THE CONTROLS: every control live with no trouble is live; the banner's offers are live; no offer lies on
//      a control in sight;
//   6  THE LAW AFTER IT leaves the view as it is and gives the storage's banner its changed state in it;
//   7  THE ORDER (game-plan/GAME-PLAN-settings.md l.314: "Focus order: top-to-bottom, left-to-right matching
//      visual layout ... into the content list or grid, then into the primary action bar (Buy/Equip/Confirm)"):
//      the rows of the list stand in the order they have with no trouble among themselves, and so do the
//      controls outside it; a list stands; and no control but the header's own stands before a row of the list.
//      The form holds in its list what the calm view of the first Text size holds under its panel (the single
//      purchases), so the order of the whole is NOT the calm view's there: tests/app/banner-laid.test.ts asks
//      the two orders apart for such a view and leaves this clause the rest.
// ON THE PAGE, in every window: a profile whose storage refuses opens the Upgrades from Main: the banner stands
// with its offers live, every control of the view is as with no trouble, and no offer lies on one in sight.
// No word and no number of the game is typed here: the files' own names of their pieces and moments.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import showcase from '../../../config/showcase.json';
import { createCore } from '../../../src/app/core';
import type { Core } from '../../../src/app/core';
import { roomUnderBanner } from '../../../src/ui/binders/g2/banner-room';
import { OPENS } from '../../../src/ui/binders/g2/deeds';
import { BANNERS } from '../../../src/ui/binders/g2/trouble';
import type { Banner } from '../../../src/ui/binders/g2/trouble';
import { UPGRADES } from '../../../src/ui/binders/main_menu';
import { CHANGED_SAYS, OFFERS, SAYS } from '../../../src/ui/binders/save_notices';
import { LIST, bind } from '../../../src/ui/binders/upgrades';
import type { Item } from '../../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { widths } from '../../../src/ui/own-words';
import { BANNER_PART, bannerForm, underSaveBanner } from '../../../src/ui/save-banner';
import { referenceSize } from '../../../src/ui/window-rule';
import { composed, quietField, SEED, toDefeat, WINDOW_NAMES, windowOf } from '../../app/helpers';
import { faultyDoor, lastingStore } from '../../app/save/kit';
import { browser, openPage } from '../../app/save/web';
import { RIDES_LOOP_MS } from '../fit/patience';
import { G2_READS_FILES_MS, carried, composedOf, contextOf, forgeOn, roomOf } from './g2-kit';
import type { Carried } from './g2-kit';

const [X, Y, W, H] = [0, 1, 2, 3] as const;
type Box = number[];
/** Less than this of a unit of the layout is the arithmetic's own. */
const NEAR = Math.sqrt(Number.EPSILON);
const SCREEN = OPENS.upgrades;
const [STORAGE] = BANNERS;
/** The files' word for the state of the row that is picked (src/ui/layouts/SCHEMA.md; tests/ui/binders/g2-kit.ts `forgeOn` reads the same). */
const PICKED = 'selected';

const foot = (box: Box): number => box[Y]! + box[H]!;
const end = (box: Box): number => box[X]! + box[W]!;
const meets = (a: Box, b: Box): boolean => a[X]! < end(b) - NEAR && b[X]! < end(a) - NEAR && a[Y]! < foot(b) - NEAR && b[Y]! < foot(a) - NEAR;
const inSight = (el: LayoutElement): boolean => el.box !== undefined && el.hidden !== true;
const isGround = (el: LayoutElement): boolean => el.bleed === true;
const partOf = (item: Item): string | undefined => (item.kind === 'text' ? undefined : item.piece?.part);
const laps = (a: { x: number; y: number; width: number; height: number }, b: { x: number; y: number; width: number; height: number }): boolean => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

/** Every piece in sight that is no ground, with its box in the file's units, cut to the list that holds it. */
function pieces(list: readonly LayoutElement[], x = 0, y = 0, cut: Box | null = null): { el: LayoutElement; box: Box }[] {
  return list.flatMap((el) => {
    if (!inSight(el) || isGround(el)) return [];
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
function boundUnder(of: Carried, trouble: Banner | null): LayoutElement[] {
  const sibling = (moment: string): LayoutFile | null => filesOf(SCREEN).find((other) => other.moment === moment && other.family === of.family && other.size === of.size)?.file ?? null;
  const room = roomUnderBanner(SCREEN, of.file, of.moment, trouble, sibling);
  const elements = structuredClone(room.file.elements);
  bind(elements, { ...contextOf(SCREEN, of, elements), sibling: room.sibling });
  return elements;
}
const said = (els: readonly LayoutElement[] | undefined): string[] => (els ?? []).flatMap((el) => [...(el.text_key === undefined ? [] : [el.text_key]), ...said(el.children)]);

/** A fault of one view: the clause of this file's head that is broken, and what was read. */
interface Fault { clause: number; what: string }
/** THE SIX CLAUSES of this file's head, asked of one view `now` of a carried file under a trouble, beside its view `calm` with no trouble. */
function judge(file: LayoutFile, trouble: Banner, form: LayoutFile, calm: LayoutElement[], now: LayoutElement[]): Fault[] {
  const out: Fault[] = [];
  const fault = (clause: number, what: string): void => { out.push({ clause, what }); };

  // 1  Once and last.
  const banners = now.filter((el) => el.part === BANNER_PART);
  const banner = now[now.length - 1]!;
  if (banners.length !== 1 || banner.part !== BANNER_PART) { fault(1, `${banners.length} banners, the last piece "${banner.name}"`); return out; }

  // 2  Whole.
  const [says, offers] = [SAYS[trouble], OFFERS[trouble]];
  const keys = said(banner.children).sort();
  if (says === null || JSON.stringify(keys) !== JSON.stringify([says, ...offers].sort())) fault(2, `the banner says ${keys.join(' ')}`);

  // 3  On its grounds alone.
  const hit = pieces(now.filter((el) => el !== banner)).find((p) => meets(p.box, banner.box!));
  if (hit !== undefined) fault(3, `the banner lies on "${hit.el.name}"`);

  // 4  The same forge.
  if (JSON.stringify(forgeOn(now)) !== JSON.stringify(forgeOn(calm))) fault(4, `the forge reads ${JSON.stringify(forgeOn(now))}, with no trouble ${JSON.stringify(forgeOn(calm))}`);

  // 5  The controls.
  const [pressedCalm, pressedNow] = [composedOf(file, calm).controls, composedOf(file, now).controls];
  const lost = pressedCalm.filter((c) => c.enabled && !pressedNow.some((n) => n.id === c.id && n.enabled));
  if (lost.length > 0) fault(5, `${lost.length} controls live with no trouble are not (the first: ${lost[0]!.id})`);
  const offered = pressedNow.filter((c) => offers.includes(c.id));
  if (offered.length !== offers.length || offered.some((c) => !c.enabled || !(c.hit.width > 0 && c.hit.height > 0))) fault(5, `the banner's offers live: ${offered.filter((c) => c.enabled).map((c) => c.id).join(' ')}`);
  const under = pressedNow.filter((c) => !offers.includes(c.id) && c.enabled && !c.unseen && offered.some((o) => laps(o.hit, c.hit)));
  if (under.length > 0) fault(5, `an offer of the banner lies on the control ${under[0]!.id}`);

  // 6  The law after it.
  const lawful = underSaveBanner({ ...file, elements: now }, trouble, () => form, false);
  if (lawful === null || JSON.stringify(lawful.elements) !== JSON.stringify(now)) fault(6, 'the banner\'s law does not leave the view as it is');
  const changed = underSaveBanner({ ...file, elements: now }, trouble, () => form, true);
  if (trouble === STORAGE && (changed === null || !said(changed.elements).includes(CHANGED_SAYS))) fault(6, 'the storage\'s banner takes no changed state');

  // 7  The order.
  const own = pressedNow.filter((c) => !offers.includes(c.id));
  const rowed = new Set(own.filter((c) => c.list !== undefined).map((c) => c.id));
  const told = (list: readonly { id: string }[]): string => list.map((c) => c.id).join(' ');
  for (const inList of [true, false]) {
    const [stands, stood] = [own.filter((c) => rowed.has(c.id) === inList), pressedCalm.filter((c) => rowed.has(c.id) === inList)];
    if (told(stands) !== told(stood)) fault(7, `${inList ? 'the rows of the list' : 'the controls outside the list'} stand "${told(stands)}", with no trouble "${told(stood)}"`);
  }
  if (rowed.size === 0) fault(7, 'no control of the view stands in a list');
  const last = own.map((c) => rowed.has(c.id)).lastIndexOf(true);
  const early = own.filter((c, at) => !rowed.has(c.id) && !c.aside && at < last);
  if (early.length > 0) fault(7, `the control ${early[0]!.id} stands before a row of the list`);
  return out;
}

/**
 * The carried files of the Upgrades this file holds, each with its view bound with no trouble: those whose calm
 * view holds no list in sight (`bare`), and those the page binds, under a trouble, in a form composed in the room
 * under the banner though their calm view holds a list (the same window at the larger Text sizes: the hand that
 * lays the banner over a list leaves them to that form, tests/ui/binders/column-banner.test.ts).
 */
let bare: { of: Carried; calm: LayoutElement[]; bare: boolean }[] | null = null;
function bareFiles(): { of: Carried; calm: LayoutElement[]; bare: boolean }[] {
  if (bare !== null) return bare;
  const sibling = (of: Carried) => (moment: string): LayoutFile | null => filesOf(SCREEN).find((other) => other.moment === moment && other.family === of.family && other.size === of.size)?.file ?? null;
  bare = filesOf(SCREEN).filter((of) => roomOf(of.moment) === null).map((of) => ({ of, calm: boundUnder(of, null) }))
    .map(({ of, calm }) => ({ of, calm, bare: !calm.some((el) => el.name === LIST && el.clip === 'y' && inSight(el)) }))
    .filter(({ of, bare: none }) => none || BANNERS.some((trouble) => roomUnderBanner(SCREEN, of.file, of.moment, trouble, sibling(of)).file !== of.file));
  return bare;
}

interface Walked { asked: number; listed: number; windows: Set<string>; faults: string[] }
let walked: Walked | null = null;
function walk(): Walked {
  if (walked !== null) return walked;
  const out: Walked = { asked: 0, listed: 0, windows: new Set(), faults: [] };
  for (const { of, calm, bare: none } of bareFiles()) {
    for (const trouble of BANNERS) {
      out.asked += 1;
      if (!none) out.listed += 1;
      out.windows.add(`${of.family}${of.size}`);
      const form = formOf(of.file, trouble);
      const found = form === null ? [{ clause: 0, what: 'no form of the banner' }] : judge(of.file, trouble, form, calm, boundUnder(of, trouble));
      out.faults.push(...found.map((f) => `${of.name} under ${trouble}: ${f.clause} ${f.what}`));
    }
  }
  walked = out;
  return out;
}

/** Every piece of a view, at every depth. */
const every = (els: readonly LayoutElement[]): LayoutElement[] => els.flatMap((el) => [el, ...every(el.children ?? [])]);

describe('the Upgrades under the save\'s banner where no list stands (row O3467): the view is composed in the room under the banner', () => {
  beforeAll(async () => { await widths(); });

  it('on every carried file whose view holds no list or is bound in the room\'s form, under each trouble, bound as the page binds it: the banner stands once and last, whole, on its grounds alone; the forge is the same forge; every control is live; the law leaves it', () => {
    const { asked, listed, windows, faults } = walk();
    console.log(`the Upgrades composed in the room under the save's banner: ${asked} of a file and a trouble (${[...windows].join(', ')}), ${asked - listed} of them of a view with no list and ${listed} of a view with one that the page binds in the room's form; ${faults.length} faults${faults.length === 0 ? '' : `; the first: ${faults[0]}`}`);
    expect(asked).toBeGreaterThan(0);
    expect(faults).toEqual([]);
  }, G2_READS_FILES_MS);

  // THE CLAUSES' OWN TEETH (floor reader 5's line at the red, 2:21:15 AM MT: before the cure the walk left every
  // file at clause 1, so no file reached the five after it). One carried view under the storage's trouble, broken
  // one way a case; the same judge the walk asks must name the clause.
  describe('each clause names a view made to break it', () => {
    const made = (): { file: LayoutFile; form: LayoutFile; calm: LayoutElement[]; now: () => LayoutElement[] } => {
      const { of, calm } = bareFiles().find((held) => held.bare)!;
      return { file: of.file, form: formOf(of.file, STORAGE)!, calm, now: () => boundUnder(of, STORAGE) };
    };
    const clauses = (found: Fault[]): number[] => [...new Set(found.map((f) => f.clause))];
    const bannerOf = (now: LayoutElement[]): LayoutElement => now.find((el) => el.part === BANNER_PART)!;

    it('the view as the game lays it breaks none', () => {
      const { file, form, calm, now } = made();
      expect(judge(file, STORAGE, form, calm, now())).toEqual([]);
    }, G2_READS_FILES_MS);

    it('1: the view with no banner, and the view with a piece laid after its banner', () => {
      const { file, form, calm, now } = made();
      expect(clauses(judge(file, STORAGE, form, calm, calm))).toEqual([1]);
      const view = now();
      view.push(view.shift()!);
      expect(clauses(judge(file, STORAGE, form, calm, view))).toEqual([1]);
    }, G2_READS_FILES_MS);

    it('2 and 6: the banner without its sentence is not whole, and takes no changed state', () => {
      const { file, form, calm, now } = made();
      const view = now();
      const banner = bannerOf(view);
      const strip = (els: LayoutElement[]): LayoutElement[] => els.filter((el) => el.text_key !== SAYS[STORAGE]).map((el) => (el.children === undefined ? el : { ...el, children: strip(el.children) }));
      banner.children = strip(banner.children ?? []);
      const found = clauses(judge(file, STORAGE, form, calm, view));
      expect(found).toContain(2);
      expect(found).toContain(6);
    }, G2_READS_FILES_MS);

    it('2 and 5: the banner without one of its offers is not whole, and that offer is not live', () => {
      const { file, form, calm, now } = made();
      const view = now();
      const banner = bannerOf(view);
      const [offer] = OFFERS[STORAGE];
      const strip = (els: LayoutElement[]): LayoutElement[] => els.filter((el) => !said([el]).includes(offer!)).map((el) => (el.children === undefined ? el : { ...el, children: strip(el.children) }));
      banner.children = strip(banner.children ?? []);
      const found = clauses(judge(file, STORAGE, form, calm, view));
      expect(found).toContain(2);
      expect(found).toContain(5);
    }, G2_READS_FILES_MS);

    it('3: the banner laid one height lower lies on a piece of the view', () => {
      const { file, form, calm, now } = made();
      const view = now();
      const banner = bannerOf(view);
      banner.box = [banner.box![X]!, foot(banner.box!), banner.box![W]!, banner.box![H]!];
      expect(clauses(judge(file, STORAGE, form, calm, view))).toContain(3);
    }, G2_READS_FILES_MS);

    it('4: the view whose picked purchase is another than the calm view\'s', () => {
      const { file, form, calm, now } = made();
      const view = now();
      const { selected } = forgeOn(view);
      const list = every(view).find((el) => (el.children ?? []).some((kid) => kid.state === PICKED && (el.children ?? []).some((k) => k !== kid && k.part === kid.part)))!;
      const picked = list.children!.find((kid) => kid.state === PICKED)!;
      const other = list.children!.find((kid) => kid !== picked && kid.part === picked.part)!;
      other.state = picked.state!;
      delete picked.state;
      expect(forgeOn(view).selected).not.toBe(selected);
      expect(clauses(judge(file, STORAGE, form, calm, view))).toContain(4);
    }, G2_READS_FILES_MS);

    it('5: the banner laid so that its first offer begins where a control of the view does', () => {
      const { file, form, calm, now } = made();
      const view = now();
      const banner = bannerOf(view);
      const controls = composedOf(file, view).controls;
      const [offer] = OFFERS[STORAGE];
      const from = controls.find((c) => c.id === offer)!;
      const onto = controls.find((c) => !OFFERS[STORAGE].includes(c.id) && c.enabled && !c.unseen)!;
      const perUnit = referenceSize(file.shape).pxPerPt;
      banner.box = [banner.box![X]! + (onto.hit.x - from.hit.x) / perUnit, banner.box![Y]! + (onto.hit.y - from.hit.y) / perUnit, banner.box![W]!, banner.box![H]!];
      const found = judge(file, STORAGE, form, calm, view);
      expect(found.filter((f) => f.clause === 5 && f.what.includes(onto.id)).length).toBeGreaterThan(0);
    }, G2_READS_FILES_MS);

    it('5: a control of the calm view that the view has out of sight', () => {
      const { file, form, calm, now } = made();
      const view = now();
      const first = composedOf(file, calm).controls.find((c) => c.enabled)!;
      for (const el of every(view)) if (el.name === first.name) el.hidden = true;
      expect(clauses(judge(file, STORAGE, form, calm, view))).toContain(5);
    }, G2_READS_FILES_MS);

    /** The way down to the first piece that `is`: at each depth the pieces that stand together and which of them holds it. */
    const wayTo = (els: LayoutElement[], is: (el: LayoutElement) => boolean): { among: LayoutElement[]; at: number }[] | null => {
      for (const [at, el] of els.entries()) {
        if (is(el)) return [{ among: els, at }];
        const deeper = wayTo(el.children ?? [], is);
        if (deeper !== null) return [{ among: els, at }, ...deeper];
      }
      return null;
    };

    it('7: the view with two rows of its list changed about', () => {
      const { file, form, calm, now } = made();
      const view = now();
      const rows = new Set(composedOf(file, view).controls.filter((c) => c.list !== undefined).map((c) => c.name));
      const list = every(view).find((el) => el.name === LIST)!;
      const kids = list.children!;
      const [one, two] = kids.flatMap((kid, at) => (every([kid]).some((el) => rows.has(el.name)) ? [at] : []));
      [kids[one!], kids[two!]] = [kids[two!]!, kids[one!]!];
      const found = judge(file, STORAGE, form, calm, view);
      expect(found.filter((f) => f.clause === 7).length).toBeGreaterThan(0);
    }, G2_READS_FILES_MS);

    it('7: the view whose action bar is laid before its list', () => {
      const { file, form, calm, now } = made();
      const view = now();
      const offers = OFFERS[STORAGE];
      const bar = composedOf(file, view).controls.find((c) => c.list === undefined && !c.aside && !offers.includes(c.id))!;
      const [toList, toBar] = [wayTo(view, (el) => el.name === LIST)!, wayTo(view, (el) => el.name === bar.name)!];
      const depth = toList.findIndex((step, at) => step.at !== toBar[at]!.at);
      const { among } = toList[depth]!;
      const [branch] = among.splice(toBar[depth]!.at, [bar].length);
      among.splice(toList[depth]!.at, 0, branch!);
      const found = judge(file, STORAGE, form, calm, view);
      expect(found.filter((f) => f.clause === 7 && f.what.includes(bar.id)).length).toBeGreaterThan(0);
    }, G2_READS_FILES_MS);
  });
});

// ---- on the page ---------------------------------------------------------------------------------------------

/** The windows of the showcase: the rows that hold a size (the file also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const RIDE = 'menu.title.ride';
const TO_MAIN = 'run.result.main_menu';
const HUD = 'hud';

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

describe('the Upgrades under the save\'s banner, on the page, in every window', () => {
  for (const window of WINDOWS) {
    it(`${window}: a profile whose storage refuses opens the Upgrades from Main: the banner stands with its offers live, every control of the view is as with no trouble, and no offer lies on one in sight`, async () => {
      const [calm, under] = [await onMain(window, false), await onMain(window, true)];
      for (const core of [calm, under]) {
        expect(core.act(UPGRADES)).toBe('screen');
        expect(core.screen().id).toBe(SCREEN);
      }
      expect(under.banner()).toBe(STORAGE);
      const [was, now] = [composed(calm), composed(under)];
      expect(was.items.filter((item) => partOf(item) === BANNER_PART).length).toBe(0);
      const offers = OFFERS[STORAGE];
      const offered = now.controls.filter((c) => offers.includes(c.id) && c.enabled);
      const banners = now.items.filter((item) => partOf(item) === BANNER_PART);
      console.log(`the page, ${window}, the Upgrades: ${banners.length} banner, ${offered.length} offers live`);
      expect(banners.length).toBe([STORAGE].length);
      expect(offered.map((c) => c.id)).toEqual([...offers]);
      const own = now.controls.filter((c) => !offers.includes(c.id));
      // The order: the one order of the calm view, but where the view under the trouble holds in its list a control
      // that stood in none (the room's form): there the rows of the list among themselves and the controls
      // outside it among themselves (clause 7 asks of the form that the rows stand together before the bar).
      const rowed = new Set(own.filter((c) => c.list !== undefined).map((c) => c.id));
      const halves: (boolean | null)[] = was.controls.some((c) => (c.list !== undefined) !== rowed.has(c.id)) ? [true, false] : [null];
      for (const inList of halves) {
        const told = (list: typeof own): string[] => list.filter((c) => inList === null || rowed.has(c.id) === inList).map((c) => `${c.id} ${c.enabled}`);
        expect(told(own)).toEqual(told(was.controls));
      }
      console.log(`the page, ${window}, the Upgrades: the order asked ${halves.length === [null].length ? 'whole' : 'of the list and of the rest apart'}`);
      expect(own.filter((c) => c.enabled && !c.unseen && offered.some((o) => laps(o.hit, c.hit))).map((c) => c.id)).toEqual([]);
    }, RIDES_LOOP_MS);
  }
});
