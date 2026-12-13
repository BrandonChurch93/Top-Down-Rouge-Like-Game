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
// under each trouble, bound as the page binds it (src/app/game.ts: the room's file and siblings, then the
// screen's own binder):
//   1  THE BANNER STANDS, once and last, in the view;
//   2  IT IS WHOLE: it says its trouble's sentence once and each of its offers once and no other word;
//   3  IT LIES ON ITS GROUNDS ALONE: no piece in sight but a ground of the view stands where it does;
//   4  THE FORGE IS THE SAME FORGE: the gold, the ranks, the single purchases owned and the purchase picked, read
//      off the view, are those of the view with no trouble;
//   5  THE CONTROLS: every control live with no trouble is live; the banner's offers are live; no offer lies on
//      a control in sight;
//   6  THE LAW AFTER IT leaves the view as it is and gives the storage's banner its changed state in it.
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

interface Walked { asked: number; windows: Set<string>; faults: string[] }
let walked: Walked | null = null;
function walk(): Walked {
  if (walked !== null) return walked;
  const out: Walked = { asked: 0, windows: new Set(), faults: [] };
  for (const of of filesOf(SCREEN)) {
    if (roomOf(of.moment) !== null) continue;
    const calm = boundUnder(of, null);
    if (calm.some((el) => el.name === LIST && el.clip === 'y' && inSight(el))) continue;
    for (const trouble of BANNERS) {
      const file = of.file;
      const fault = (what: string): void => { out.faults.push(`${of.name} under ${trouble}: ${what}`); };
      out.asked += 1;
      out.windows.add(`${of.family}${of.size}`);
      const form = formOf(file, trouble);
      if (form === null) { fault('no form of the banner'); continue; }
      const now = boundUnder(of, trouble);

      // 1  Once and last.
      const banners = now.filter((el) => el.part === BANNER_PART);
      const banner = now[now.length - 1]!;
      if (banners.length !== 1 || banner.part !== BANNER_PART) { fault(`${banners.length} banners, the last piece "${banner.name}"`); continue; }

      // 2  Whole.
      const [says, offers] = [SAYS[trouble], OFFERS[trouble]];
      const keys = said(banner.children).sort();
      if (says === null || JSON.stringify(keys) !== JSON.stringify([says, ...offers].sort())) fault(`the banner says ${keys.join(' ')}`);

      // 3  On its grounds alone.
      const hit = pieces(now.filter((el) => el !== banner)).find((p) => meets(p.box, banner.box!));
      if (hit !== undefined) fault(`the banner lies on "${hit.el.name}"`);

      // 4  The same forge.
      if (JSON.stringify(forgeOn(now)) !== JSON.stringify(forgeOn(calm))) fault(`the forge reads ${JSON.stringify(forgeOn(now))}, with no trouble ${JSON.stringify(forgeOn(calm))}`);

      // 5  The controls.
      const [pressedCalm, pressedNow] = [composedOf(file, calm).controls, composedOf(file, now).controls];
      const lost = pressedCalm.filter((c) => c.enabled && !pressedNow.some((n) => n.id === c.id && n.enabled));
      if (lost.length > 0) fault(`${lost.length} controls live with no trouble are not (the first: ${lost[0]!.id})`);
      const offered = pressedNow.filter((c) => offers.includes(c.id));
      if (offered.length !== offers.length || offered.some((c) => !c.enabled || !(c.hit.width > 0 && c.hit.height > 0))) fault(`the banner's offers live: ${offered.filter((c) => c.enabled).map((c) => c.id).join(' ')}`);
      const under = pressedNow.filter((c) => !offers.includes(c.id) && c.enabled && !c.unseen && offered.some((o) => laps(o.hit, c.hit)));
      if (under.length > 0) fault(`an offer of the banner lies on the control ${under[0]!.id}`);

      // 6  The law after it.
      const lawful = underSaveBanner({ ...file, elements: now }, trouble, () => form, false);
      if (lawful === null || JSON.stringify(lawful.elements) !== JSON.stringify(now)) fault('the banner\'s law does not leave the view as it is');
      const changed = underSaveBanner({ ...file, elements: now }, trouble, () => form, true);
      if (trouble === STORAGE && (changed === null || !said(changed.elements).includes(CHANGED_SAYS))) fault('the storage\'s banner takes no changed state');
    }
  }
  walked = out;
  return out;
}

describe('the Upgrades under the save\'s banner where no list stands (row O3467): the view is composed in the room under the banner', () => {
  beforeAll(async () => { await widths(); });

  it('on every carried file whose view holds no list, under each trouble, bound as the page binds it: the banner stands once and last, whole, on its grounds alone; the forge is the same forge; every control is live; the law leaves it', () => {
    const { asked, windows, faults } = walk();
    console.log(`the Upgrades with no list under the save's banner: ${asked} of a file and a trouble (${[...windows].join(', ')}); ${faults.length} faults${faults.length === 0 ? '' : `; the first: ${faults[0]}`}`);
    expect(asked).toBeGreaterThan(0);
    expect(faults).toEqual([]);
  }, G2_READS_FILES_MS);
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
      expect(own.map((c) => `${c.id} ${c.enabled}`).sort()).toEqual(was.controls.map((c) => `${c.id} ${c.enabled}`).sort());
      expect(own.filter((c) => c.enabled && !c.unseen && offered.some((o) => laps(o.hit, c.hit))).map((c) => c.id)).toEqual([]);
    }, RIDES_LOOP_MS);
  }
});
