// ROW O3034 (the keeper's; the scaffold builder's PICK of Dec 11, 2026, 1:50 AM MT, a WORKING PICK by the
// lead's sb48): THE KEY LEGEND'S PAIR OF A CONTROL THAT TAKES NO PRESS IS LEFT OUT, AND THE OTHER PAIRS STAND
// WHERE THE FILE LAID THEM, NOTHING MOVED INTO ITS PLACE. Held here on the Pause as it is laid IN THE ROOM UNDER
// THE SAVE'S BANNER (rows O3033 and O2870 (b); src/ui/binders/g2/banner-room.ts, the second screens' helper's).
//
// WHY A FILE OF ITS OWN. Since the room was built, a page under a trouble of the save lays its Pause from
// another carried file than a calm page does: `<the banner's form>_<the moment>_not_approved` of
// src/ui/layouts/pause/. Two clauses then held less than the pick says:
//   tests/app/legend-pair-shut.test.ts holds the pick on the composer alone, on the CALM files of the Pause;
//   tests/app/old-tab-pause.test.ts (d) (mine; changed with my yes of Dec 11, 2026, 5:38 AM MT) holds on the
//     old page the caps and the words of the other pairs in their order, and NOT where they stand: the old
//     page and the page that holds the claim are laid from two files, so the one is no measure of the other.
// The measure of where a pair stands on a page under a trouble is the file that page is laid from. This file
// holds that, and so holds the half of the pick that (d) let go: "nothing moved into its place".
//
// THE PLAN (READ on main 567ee9a4, the lines unchanged on the head under this file):
//   game-plan/LEAD-RULINGS.md l.329, LR242 (5): "On the computer the key legend names the key with the word";
//   game-plan/GAME-PLAN-exact-rules.md l.129, H6: "starting, resuming, buying, importing, exporting new progress
//     or deleting is disabled there";
//   game-plan/SCREENS-menus.md l.511, rule BN: the banner "stands at the top of the design box" (LR365).
// The plan has no line for a legend under a dead control: the pick above stands for it.
// THE CODE (READ): src/ui/compose.ts `shutPairs`; src/app/core.ts `shut`; src/ui/binders/g2/banner-room.ts
// `roomedMoment`, `roomUnderBanner`; tests/app/helpers.ts `composed` (the page's own laying).
//
// HELD HERE, in each window that has its own keyboard, under each trouble that has a banner, on both tabs of
// the Pause, at every Text size:
//   ON THE FILES (each legend group of the roomed file composed alone, with a telling of this file's own):
//     CONTROL  the roomed file carries a legend pair whose word names a control of the same file, and a pair
//              more in its group: the room kept the legend;
//     (1)      told that control is refused, the group is drawn as a file that never carried the pair is, item
//              for item; told nothing is refused, as with no telling;
//     (5)      the file composed WHOLE, as it is carried (its own sample of the build and of the stats), draws
//              each pair of the legend in the boxes the file gives it; the calm file is the CONTROL. OWED on
//              the Build tab at the largest Text size under either banner (see MEASURED).
//   ON THE PAGE (the real core, the screen composed as the page composes it; two pages of one browser over one
//   store where the profile is taken, tests/app/old-tab-pause.test.ts `oldPause`, the same making):
//     (2)      the page that lost the profile: RESUME is refused and drawn dead; the legend is drawn less the
//              pair of RESUME, and each pair left stands in the boxes the file the page is laid from gives it:
//              the same cap, the same word, the same boxes, in their order;
//     (3)      the page whose storage refuses holds the claim: RESUME is live, and the legend is drawn whole,
//              each pair in the boxes its file gives it;
//     (4)      on both pages no cap and no word of the legend meets a control of the screen or the banner's
//              plate: the room holds the legend clear of what is pressed.
//     (6)      (2) and (3) again on the Build tab of a page whose build holds a second thing (the real field,
//              the first hand's first card of a thing not carried taken): a second row stands in the list.
//              OWED at the largest Text size under the storage's banner (see MEASURED).
// MEASURED on the second screens' helper's 1bbb667c (agent/screens-2-chest-show, over main 567ee9a4; the head
// under this file), Dec 11, 2026, wide screen:
//   CONTROL, (1), (2), (3), (4) green on both tabs at the three Text sizes under both banners: on the page of
//     the first ride (one row in the build's list) each pair stands in the file's boxes;
//   (5) RED on `<form>_pause_build_not_approved_computer_t150`, both forms: composed whole with its sample
//     of two rows, the cap `Esc` is drawn 6 px under the box the file gives it and the word of RESUME 6.75 px
//     under, while `Enter` and the word of CONFIRM stand in theirs: the legend's row is broken. Under the pair
//     lies the second row of the build's list, which the list's pane cuts off above the legend (the pane ends
//     13 px over it): the row's plate and its art well reach under the legend only in the part no one sees.
//     READ, not proved: src/ui/strip-words.ts `capsOnPlates`, `under`, asks what a word stands on by the
//     piece's whole box and not by what its pane leaves in sight. Green on the calm file at that size (the
//     same two rows, the legend 24 px higher) and on every other file of the Pause.
//   (6) RED ON THE PAGE at the largest Text size under the storage's banner, the build of two things (the
//     seed's first hand): the cap `Esc` is drawn 7 px under the box its file gives it and the word of RESUME
//     7.25 px under, `Enter` and the word of CONFIRM in theirs; the second row's plate is cut by its pane as
//     in (5). WHAT A PLAYER SEES THERE (composed as the page composes it; no browser): `Esc RESUME` standing
//     lower than `Enter CONFIRM` beside it. Green at the two smaller sizes, and under the other page's banner
//     at all three (there the pair is left out and the pair left stands in its boxes).
// (5)'s and (6)'s reds are expected fails with their rows in tests/tools/skips.list.ts; the cure is the composer's
// owner's (src/ui/strip-words.ts or src/ui/compose.ts) or the files' composer's (the legend's place in the
// room, pipeline/compose/banner_room.py): which, is theirs and the lead's to say.
// NOT HELD HERE: a build of more than two things on the page; the touch windows (their carried Pause holds no cap); the prompts over the Pause
// (tests/app/legend-pair-roads.test.ts (1), on the calm files' road); how the legend looks; whether the place
// the room gives the legend is the right one (the files' composer's, pipeline/compose/banner_room.py); real
// keys; the built page. No number and no word of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { roomedMoment } from '../../src/ui/binders/g2/banner-room';
import { BANNERS } from '../../src/ui/binders/g2/trouble';
import type { Banner } from '../../src/ui/binders/g2/trouble';
import { pctOf } from '../../src/ui/chest-extras';
import { compose, controlId, takesPress } from '../../src/ui/compose';
import type { Composed, Item } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { BANNER_PART } from '../../src/ui/save-banner';
import { textScales } from '../../src/ui/window-rule';
import type { Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, layoutFile, makeCore, quietField, SEED, stepTo, WINDOW_NAMES, windowOf } from './helpers';
import { faultyDoor, lastingStore } from './save/kit';
import { browser, openPage, within } from './save/web';

const RIDE = 'menu.title.ride';
const PAUSE = 'pause';
const HUD = 'hud';
const HAND = 'level_up';
const RESUME = 'run.pause.resume';
/** The Pause's carried moments, each with the control that turns the Pause to it (src/ui/layouts/pause/: the files' own names; the text table's keys). */
const TABS = [
  { moment: 'pause_build', tab: 'run.pause.tab_build' },
  { moment: 'pause_stats', tab: 'run.pause.tab_stats' },
] as const;
/** The windows that have their own keyboard (src/app/core.ts: "a touch window has what was told it"). */
const KEYED = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object').filter((name) => !windowOf(name).touch);

interface Pair { group: LayoutElement; cap: LayoutElement; word: LayoutElement; key: string; at: { x: number; y: number } }
/**
 * The legend's pairs as a file carries them (tests/app/legend-pair-shut.test.ts `pairsOf`, the same reading): in
 * a group that is no control, a plate with its letters and the bare word of a text key just after it. `at` is
 * where the group's own corner stands in the file: the boxes of the elements it lies in, summed.
 */
function pairsOf(file: LayoutFile): Pair[] {
  const out: Pair[] = [];
  (function read(list: readonly LayoutElement[], from: { x: number; y: number }): void {
    for (const group of list) {
      const kids = group.children ?? [];
      const [left, top] = group.box ?? [];
      const at = { x: from.x + (left ?? 0), y: from.y + (top ?? 0) };
      if (!takesPress(group)) kids.forEach((word, i) => {
        const cap = kids[i - 1];
        if (cap === undefined || cap.part === undefined || cap.text === undefined || cap.role !== undefined) return;
        if (word.text_key === undefined || word.part !== undefined || word.role !== undefined || word.children !== undefined) return;
        out.push({ group, cap, word, key: word.text_key, at });
      });
      read(kids, at);
    }
  })(file.elements, { x: 0, y: 0 });
  return out;
}
/** The controls of a file, by the ids they are pressed by. */
function controlsOf(file: LayoutFile): Map<string, LayoutElement> {
  const out = new Map<string, LayoutElement>();
  (function read(list: readonly LayoutElement[]): void {
    for (const el of list) { if (takesPress(el)) out.set(controlId(el, 0), el); read(el.children ?? []); }
  })(file.elements);
  return out;
}

const partOf = (item: Item): string | undefined => (item.kind === 'text' ? undefined : item.piece?.part);
const SIDES = ['x', 'y', 'width', 'height'] as const;
const boxOf = (rect: Rect): number[] => SIDES.map((side) => rect[side]);
/** A pair of the legend as drawn: the cap's letters and its box, the word and its box. */
interface Drawn { cap: string; word: string; capBox: number[]; wordBox: number[] }
/**
 * The pairs of the key legend among drawn items (tests/app/old-tab-pause.test.ts `legend`, the same reading,
 * with the boxes kept): a cap (a piece of the kit with its letters in the same box) and the bare word that
 * follows it on the cap's rows, to its right. Only a word the file's legend carries counts as one.
 */
function legendOf(page: Composed, carried: ReadonlySet<string>): Drawn[] {
  return page.items.flatMap((plate, i) => {
    const letters = page.items[i + 1];
    const word = page.items[i + 2];
    if (partOf(plate) === undefined || letters?.kind !== 'text' || word?.kind !== 'text' || !carried.has(word.text)) return [];
    const same = SIDES.every((side) => letters.rect[side] === plate.rect[side]);
    const onRows = word.rect.y === plate.rect.y && word.rect.height === plate.rect.height && word.rect.x >= plate.rect.x + plate.rect.width;
    return same && onRows ? [{ cap: letters.text, word: word.text, capBox: boxOf(plate.rect), wordBox: boxOf(word.rect) }] : [];
  });
}
const meets = (a: number[], b: Rect): boolean => a[0]! < b.x + b.width && b.x < a[0]! + a[2]! && a[1]! < b.y + b.height && b.y < a[1]! + a[3]!;

interface At { core: Core; file: LayoutFile; carried: ReadonlySet<string> }
/**
 * A page on its Pause under a trouble of the save, turned to a tab, at a Text size, with the file it is laid
 * from: page A rides the first ride to the HUD; under `other_tab` page B takes the profile over, under
 * `storage` A's storage refuses its next write (tests/app/banner-grounds.test.ts `refuse`); A steps once and
 * stands on its Pause. With `second`, A rides the real field to its first hand and takes the first card of a
 * thing it does not carry (tests/app/item-binding.test.ts, the same road), so its build holds a second thing.
 */
async function pauseUnder(window: string, trouble: Banner, at: (typeof TABS)[number], scale: number, second = false): Promise<At> {
  const store = lastingStore();
  const web = browser();
  const door = faultyDoor(store.door());
  const a = await openPage(door, web.tab());
  const core = createCore({ window: windowOf(window), seed: SEED, saves: a.saves, ...(second ? {} : { modules: quietField }) });
  core.setTextSize(pctOf(scale));
  expect(core.act(RIDE)).not.toBe('none');
  if (second) {
    stepTo(core, HAND);
    const hand = core.state()!.run.overlay!;
    if (hand.kind !== 'hand') throw new Error(hand.kind);
    while (core.state()!.run.gateTick < hand.inputFrom) core.step();
    const carries = (): (string | null)[] => { const build = core.state()!.build; return [...build.weapons, ...build.relics].map((slot) => slot.item); };
    const before = carries().length;
    const card = hand.cards.findIndex((c) => (c.kind === 'weapon' || c.kind === 'relic') && c.item !== null && !carries().includes(c.item));
    expect(card, 'CONTROL: the first hand offers a thing not carried').toBeGreaterThanOrEqual(0);
    expect(core.act(`card:${card}`)).not.toBe('none');
    stepTo(core, HUD);
    expect(carries().length, 'CONTROL: the build holds a thing more').toBe(before + 1);
  } else {
    let steps = 0;
    while (core.screen().id !== HUD && steps < core.data.stepHz * core.data.stepHz) { core.step(); steps += 1; }
    expect(core.screen().id).toBe(HUD);
  }
  core.step();
  if (trouble === 'other_tab') {
    const b = await openPage(store.door(), web.tab());
    expect((await within(b.saves.takeOver())).status).toBe('saved');
    expect(a.saves.status()).toBe('elsewhere');
  } else {
    door.failWrites = true;
    expect((await a.saves.changeAccount((draft) => { draft.gold += 1; })).saved).toBe(false);
    expect(a.saves.status()).toBe('cannotSave');
  }
  core.step();
  if (core.screen().id !== PAUSE) { expect(core.act(PAUSE)).toBe('input'); core.step(); }
  expect(core.screen().id).toBe(PAUSE);
  if (core.screen().moment !== at.moment) { expect(core.act(at.tab), `${at.tab} turns the Pause`).not.toBe('none'); core.step(); }
  expect(core.screen().moment, 'the tab stands').toBe(at.moment);
  expect(core.banner(), 'the trouble has its banner on the Pause').toBe(trouble);
  const file = layoutFile(PAUSE, roomedMoment(at.moment, trouble), core.layout().family, scale);
  return { core, file, carried: new Set(pairsOf(file).map((pair) => words(pair.key))) };
}
/** The legend in the boxes a file gives it: each pair's cap and word where the file's own boxes stand them, in the window's pixels (src/ui/compose.ts: a box times the layout's `pxPerUnit`). */
function placedBy(file: LayoutFile, pxPerUnit: number): Drawn[] {
  const boxAt = (pair: Pair, el: LayoutElement): number[] => {
    const [left, top, width, height] = el.box!;
    return [pair.at.x + left!, pair.at.y + top!, width!, height!].map((units) => units * pxPerUnit);
  };
  return pairsOf(file).map((pair) => ({ cap: pair.cap.text!, word: words(pair.key), capBox: boxAt(pair, pair.cap), wordBox: boxAt(pair, pair.word) }));
}
/** A file composed whole as it is carried, with nothing told refused. */
const whole = (file: LayoutFile, core: Core): Composed => compose(file, core.layout(), { overScene: true, words, nameOf, deviceScale: core.window().deviceScale });
/** (5) is OWED where the room lays the legend under the hidden part of the build list's second row: the Build tab at the largest Text size (MEASURED, the head of this file). */
const owed = (trouble: Banner | null, tab: (typeof TABS)[number], scale: number): boolean => trouble !== null && tab === TABS[0] && scale === textScales()[textScales().length - 1];
/** (6) is OWED where the pair (5) finds moved is drawn on the page: at the largest Text size, on the page that holds the claim (under the storage's banner RESUME is live; on the page that lost the profile its pair is left out). */
const owedOnPage = (trouble: Banner, scale: number): boolean => trouble !== 'other_tab' && scale === textScales()[textScales().length - 1];

describe('row O3034, in the room under the save\'s banner: (5) a file of the Pause composed whole draws each pair of its legend in the boxes the file gives it', () => {
  for (const window of KEYED) for (const trouble of [null, ...BANNERS]) for (const tab of TABS) for (const scale of textScales()) {
    const moment = trouble === null ? tab.moment : roomedMoment(tab.moment, trouble);
    const drawnAsLaid = (): void => {
      const core = makeCore(window);
      const file = layoutFile(PAUSE, moment, core.layout().family, scale);
      const placed = placedBy(file, core.layout().pxPerUnit);
      expect(placed.length, 'the file carries a legend of two pairs at the least').toBeGreaterThan(1);
      expect(legendOf(whole(file, core), new Set(placed.map((pair) => pair.word))), 'each cap with its letters and its word, in the boxes of the file').toEqual(placed);
    };
    if (owed(trouble, tab, scale)) it.fails(`OWED (5) (row O3034), ${window}, ${moment} at Text ${scale}: the legend is drawn where the file lays it`, drawnAsLaid, READS_FILES_MS);
    else it(`(5) ${window}, ${moment} at Text ${scale}${trouble === null ? ' (CONTROL: the calm file)' : ''}: the legend is drawn where the file lays it`, drawnAsLaid, READS_FILES_MS);
  }
});

describe('row O3034, in the room under the save\'s banner: the legend\'s pair of a control that takes no press is left out, the other pairs stand where the file laid them', () => {
  for (const window of KEYED) for (const trouble of BANNERS) for (const tab of TABS) for (const scale of textScales()) {
    const where = `${window}, ${trouble}, ${tab.moment} at Text ${scale}`;

    describe(`${where}: on the file`, () => {
      const core = makeCore(window);
      const lay = core.layout();
      const file = layoutFile(PAUSE, roomedMoment(tab.moment, trouble), lay.family, scale);
      const controls = controlsOf(file);
      const named = pairsOf(file).filter((pair) => controls.has(pair.key));
      const drawn = (el: LayoutElement, shut?: (id: string) => boolean): Composed =>
        compose({ ...file, elements: [el] }, lay, { overScene: true, words, nameOf, deviceScale: core.window().deviceScale, ...(shut ? { shut } : {}) });
      const texts = (page: Composed): string[] => page.items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));

      it('CONTROL: the roomed file carries a legend pair whose word names a control of the file, and a pair more in its group', () => {
        expect(named.map((pair) => pair.key), 'the pair of RESUME is one of them').toContain(RESUME);
        for (const pair of named) {
          expect(pairsOf(file).filter((other) => other.group === pair.group).length, `the pairs of "${pair.group.name}"`).toBeGreaterThan(1);
          expect(texts(drawn(pair.group)), `"${words(pair.key)}" is drawn where nothing is told`).toContain(words(pair.key));
        }
      }, READS_FILES_MS);

      it('(1) told the control is refused, the legend is drawn as a file without the pair is; told nothing is refused, as with no telling', () => {
        expect(named.length).toBeGreaterThan(0);
        for (const pair of named) {
          const without: LayoutElement = { ...pair.group, children: pair.group.children!.filter((el) => el !== pair.cap && el !== pair.word) };
          const calm = drawn(pair.group);
          const refused = drawn(pair.group, (id) => id === pair.key);
          expect(refused.items, `the pair of "${pair.key}" is not drawn, the rest stands`).toEqual(drawn(without).items);
          expect(refused.items.length, 'and that is fewer items than the whole legend').toBeLessThan(calm.items.length);
          expect(texts(refused)).not.toContain(words(pair.key));
          expect(drawn(pair.group, () => false).items, 'nothing refused: the whole legend').toEqual(calm.items);
        }
      }, READS_FILES_MS);
    });

    const onThePage = (second: boolean) => async (): Promise<void> => {
      const at = await pauseUnder(window, trouble, tab, scale, second);
      const page = composed(at.core);
      const resumes = words(RESUME);
      const laid = placedBy(at.file, at.core.layout().pxPerUnit);
      expect(laid.filter((pair) => pair.word === resumes), `CONTROL: the file lays the pair of "${resumes}"`).toHaveLength(1);
      expect(laid.filter((pair) => pair.word !== resumes).length, 'CONTROL: and a pair more').toBeGreaterThan(0);
      const refused = trouble === 'other_tab';
      expect(at.core.shut(RESUME), `the app ${refused ? 'refuses' : 'does not refuse'} RESUME`).toBe(refused);
      expect(page.controls.find((c) => c.id === RESUME)?.enabled, `RESUME is drawn ${refused ? 'dead' : 'live'}`).toBe(!refused);
      const drawn = legendOf(page, at.carried);
      expect(drawn, refused ? 'the pairs left stand in the boxes the file gives them, nothing moved into the place of the pair left out' : 'the whole legend, in the boxes the file gives it')
        .toEqual(refused ? laid.filter((pair) => pair.word !== resumes) : laid);
      const plates = page.items.filter((item) => partOf(item) === BANNER_PART);
      expect(plates.length, 'the banner stands on the Pause').toBeGreaterThan(0);
      for (const pair of drawn) for (const box of [pair.capBox, pair.wordBox]) {
        expect(page.controls.filter((c) => meets(box, c.drawn)).map((c) => c.id), `"${pair.cap} ${pair.word}" meets no control`).toEqual([]);
        expect(plates.filter((plate) => meets(box, plate.rect)), `"${pair.cap} ${pair.word}" meets no plate of the banner`).toEqual([]);
      }
    };
    it(`${where}: on the page: ${trouble === 'other_tab' ? '(2) RESUME is refused: the legend less its pair, each pair left where the file lays it' : '(3) RESUME is live: the legend whole, each pair where the file lays it'}; (4) no cap and no word of it meets a control or the banner's plate`, onThePage(false), RIDES_LOOP_MS);
    if (tab === TABS[0]) {
      const title = `${where}: on the page with a second thing in the build: ${trouble === 'other_tab' ? '(2)' : '(3)'} and (4) again`;
      if (owedOnPage(trouble, scale)) it.fails(`OWED (6) (row O3034), ${title}`, onThePage(true), RIDES_LOOP_MS);
      else it(`(6) ${title}`, onThePage(true), RIDES_LOOP_MS);
    }
  }
});
