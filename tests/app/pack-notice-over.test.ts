// ROW O3869 OF THE KEEPER'S LIST (the apps' builder's): THE PACKS' NOTICE OVER THE LOADOUT AND THE WORLD MAP,
// ITS PLACE (src/app/pack-notice-over.ts) AND ITS STAY (src/app/core.ts `standsOn`, `noticeHere`, `act`).
// tests/app/pack-notice-on-roads.test.ts holds THAT it stands, on every road and in every window, by its words
// alone. This file holds where the page lays it and how long the core holds it.
//
// THE PLAN: game-plan/PACKS.md l.170, "The notices of states 8 and 10 stand on the first menu screen after the
// run. They never stand over a run or over a pause (P2C-189 c)"; l.154 and l.159, "One notice". The lead's
// kp165 (1), a working pick of his: "The notice stands on the first screen after them where the player
// chooses: the World Map, the Loadout or Main", and "the map opening" bears none. The plan names no place of
// the notice on the two screens and no length of its stay: both are PICKS of the owner, written at their
// lines in the two files above. This file holds them as they are written there, so that a change of one is
// seen; it rules nothing.
//
// EACH CLAUSE HAS ITS CONTROL IN THIS FILE: the judge of a fault is shown to see that fault on the same file
// (a plate moved onto a control, onto a thing), and each "none stands" is read beside a "one stands" of the
// same walk.
//
// THE PICKS OF THIS TEST (mine):
// PICK 1 (the place): held on EVERY carried moment of the two screens in every window and at every Text size
//   (the names read from src/ui/layouts/, none typed), with both notices: the layer is asked of files alone,
//   so it is held wherever the page could lay it. Undo: `MOMENTS` narrowed to the moments a road reaches.
// PICK 2 (the judge of the place is this file's own, not the layer's): a control is every element with a role,
//   by what of its box is in sight inside the holders that clip it; a thing is every other element with a
//   box in sight, the backdrop and a painting (a top element as large as the page that holds no control)
//   left out. A clear room is a place inside the page's own margins where a plate of the laid plate's size
//   lies on neither.
// PICK 3 (the stay): walked in the first window of config/showcase.json alone, with the notice of a pack
//   refunded in flight (state 10): the stay is the core's and no window's. Undo: `STAY_WINDOW`, `refunded`.
//   ONE CLAUSE APART, the offer of the save's banner: the banner is laid on a view only where that breaks
//   nothing (src/ui/save-banner.ts, `standBanner`), so that clause is walked in the first window of the same
//   file, in its order, whose Loadout holds the banner's offer under a storage that refuses (`bannerWindow`);
//   no window is typed, and the clause prints the one it took.
// NOT HELD HERE, and said so: a run left anew while a notice is still held; the offers of the save's banner
//   other than the first of a storage that refuses (the core asks one thing of every offer: that it was one);
//   that offer in a window other than the one `bannerWindow` finds;
//   a screen scrolled (the layer judges the file at rest and the page composes it with the screen's scroll).
//
// No number of the game is typed here: the windows are config/showcase.json's, the Text sizes the window
// rule's, the files' names the folder's, the words the text table's, the packs the test adapter's sample list.
import '../ui/fit/limit-loop';
import { readdirSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { BACK, createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { NOTICE_FORM, underPackNotice } from '../../src/app/pack-notice-over';
import { createSaves, landCode, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { CLEAR } from '../../src/app/settle';
import { NOTICE_ADDED, NOTICE_REMOVED } from '../../src/packs/owned';
import { levelId } from '../../src/sim/contract/data';
import { START, screens as LAND_SCREENS } from '../../src/ui/binders/land_view';
import { screens as LOADOUT_SCREENS, tileControl } from '../../src/ui/binders/loadout';
import type { LoadoutView } from '../../src/ui/binders/loadout';
import { LEVEL_SELECT, PACK_NOTICE, screens as MAIN_SCREENS } from '../../src/ui/binders/main_menu';
import type { Said } from '../../src/ui/binders/main_menu';
import { CONTINUE as MOUNT_CONTINUE, WON, landOfMount, screens as MOUNT_SCREENS } from '../../src/ui/binders/mount_won';
import { CONTINUE, screens as RESULT_SCREENS } from '../../src/ui/binders/results';
import { OFFERS } from '../../src/ui/binders/save_notices';
import { ENTER, LANDS, landControl, screens as MAP_SCREENS } from '../../src/ui/binders/world_map';
import type { MapView } from '../../src/ui/binders/world_map';
import { LAND_REFUSED, TRY_AGAIN } from '../../src/ui/land-refused';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { textScales } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { A, B, SHAPES, each, launched, pack, shown } from '../packs/helpers';
import type { Phone } from '../packs/helpers';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../ui/fit/patience';
import { SEED, composed, layoutFile, quietField, toDefeat, windowOf } from './helpers';
import { faultyDoor } from './save/kit';

const LOADOUT = LOADOUT_SCREENS[0], MAP = MAP_SCREENS[0], MAIN = MAIN_SCREENS[0], LAND = LAND_SCREENS[0];
const [VICTORY, DEFEAT] = RESULT_SCREENS;
const MOUNT_WON = MOUNT_SCREENS[0];

/** The two notices, as the pages give them (src/app/doorways/pack-pages.ts `PackNotice`) and as the text table fills them. */
const NOTICES: readonly Said[] = [{ key: NOTICE_ADDED, vars: { pack: pack(A).name } }, { key: NOTICE_REMOVED, vars: { pack: pack(B).name } }];
const said = (notice: Said): string => words(notice.key, notice.vars);

// ---------------------------------------------------------------------------------------------------------
// THE PLACE
// ---------------------------------------------------------------------------------------------------------
type Box = number[];
const [X, Y, W, H] = [0, 1, 2, 3] as const;
/** A box has four measures. */
const MEASURES = [X, Y, W, H].length;
/** A hair of a square unit, under which a plate lies on nothing. */
const HAIR = 1e-6;
const cut = (a: Box, b: Box): Box => {
  const [x, y] = [Math.max(a[X]!, b[X]!), Math.max(a[Y]!, b[Y]!)];
  return [x, y, Math.max(0, Math.min(a[X]! + a[W]!, b[X]! + b[W]!) - x), Math.max(0, Math.min(a[Y]! + a[H]!, b[Y]! + b[H]!) - y)];
};
const area = (box: Box): number => box[W]! * box[H]!;
const lap = (a: Box, b: Box): number => area(cut(a, b));

interface Seen { el: LayoutElement; box: Box; top: number }
/** Every element with a box, by what of it is in sight on the page (cut to each holder that clips it), with the index of its top element. */
function* inSight(elements: LayoutElement[], left = 0, top = 0, sight: Box | null = null, index: number | null = null): Generator<Seen> {
  for (const [i, el] of elements.entries()) {
    if (el.box === undefined || el.box.length < MEASURES || el.hidden === true) continue;
    const own = [left + el.box[X]!, top + el.box[Y]!, el.box[W]!, el.box[H]!];
    const box = sight === null ? own : cut(own, sight);
    yield { el, box, top: index ?? i };
    yield* inSight(el.children ?? [], own[X]!, own[Y]!, el.clip === undefined ? sight : box, index ?? i);
  }
}
const holdsControl = (el: LayoutElement): boolean => el.role !== undefined || (el.children ?? []).some(holdsControl);

interface Judged { page: Box; controls: Box[]; things: Box[] }
/** The judge's reading of a file (PICK 2). */
function judged(file: LayoutFile): Judged {
  const page = file.elements[0]!.box!;
  const paintings = new Set(file.elements.flatMap((el, i) => (i > 0 && el.box !== undefined && el.box[W]! >= page[W]! && el.box[H]! >= page[H]! && !holdsControl(el) ? [i] : [])));
  const seen = [...inSight(file.elements)].filter((s) => s.top > 0 && !paintings.has(s.top) && area(s.box) > HAIR);
  return { page, controls: seen.filter((s) => s.el.role !== undefined).map((s) => s.box), things: seen.filter((s) => s.el.role === undefined).map((s) => s.box) };
}
const lies = (plate: Box, boxes: Box[]): number => boxes.reduce((sum, box) => sum + lap(plate, box), 0);
/**
 * Whether the page holds a clear room for a plate of that size, by the judge: inside the page's own margins
 * (what its highest thing keeps from its top, kept from its foot alike; its two ends the ends of its things),
 * on no control and on no thing. A room that is clear can be moved up and to the left until it meets a thing
 * or a margin and is clear still, so those places are all that need asking.
 */
function clearRoom(of: Judged, wide: number, high: number): Box | null {
  const solid = [...of.controls, ...of.things];
  const [left, top] = [Math.min(...solid.map((b) => b[X]!)), Math.min(...solid.map((b) => b[Y]!))];
  const [right, foot] = [Math.max(...solid.map((b) => b[X]! + b[W]!)), of.page[H]! - top];
  for (const y of [top, ...solid.map((b) => b[Y]! + b[H]!)]) {
    for (const x of [left, ...solid.map((b) => b[X]! + b[W]!)]) {
      const box = [x, y, wide, high];
      if (x + wide <= right && y + high <= foot && lies(box, solid) <= HAIR) return box;
    }
  }
  return null;
}

/** The moments of a screen a family holds a carried file of, by the folder's own names. */
const momentsOf = (id: string, family: string): string[] => {
  const tail = `_${family}.json`;
  return readdirSync(new URL(`../../src/ui/layouts/${id}/`, import.meta.url)).filter((name) => name.endsWith(tail)).map((name) => name.slice(0, -tail.length)).sort();
};
interface Cell { at: string; file: LayoutFile; form: (id: string, moment: string) => LayoutFile; notice: Said }
let read: Cell[] | null = null;
/** Every file of the two screens the page could lay the notice over, with each notice (PICK 1); read once. */
function cells(): Cell[] {
  if (read !== null) return read;
  const out: Cell[] = [];
  for (const { family } of SHAPES) for (const scale of textScales()) for (const id of [LOADOUT, MAP]) for (const moment of momentsOf(id, family)) for (const notice of NOTICES) {
    out.push({ at: `${id}/${moment} ${family} x${scale} ${notice.key}`, file: layoutFile(id, moment, family, scale), form: (i, m) => layoutFile(i, m, family, scale), notice });
  }
  read = out;
  return out;
}
const plateOf = (cell: Cell): LayoutElement => {
  const laid = underPackNotice(cell.file, cell.notice, cell.form)!;
  return laid.elements[laid.elements.length - 1]!;
};
const wordsOf = (elements: LayoutElement[], notice: Said): number => [...each(elements)].map(shown).filter((w) => w.includes(said(notice))).length;

describe('O3869: the place of the packs\' notice over the Loadout and the World Map (src/app/pack-notice-over.ts)', () => {
  // The words are measured by the widths' table (src/ui/own-words.ts), as on the page once it has come.
  beforeAll(async () => { await widths(); });

  it('the control: the two screens are held in every window at every Text size, and the two notices have words of their own', () => {
    const all = cells();
    expect(all.length).toBeGreaterThan(0);
    for (const { family } of SHAPES) for (const id of [LOADOUT, MAP]) expect(momentsOf(id, family).length, `${id} ${family}`).toBeGreaterThan(0);
    expect(said(NOTICES[0]!)).not.toBe(said(NOTICES[1]!));
    for (const notice of NOTICES) expect(said(notice)).toContain(notice.vars.pack!);
  }, READS_FILES_MS);

  it('no notice: the file is answered as it is; Main\'s form not come: nothing is answered, and it is asked for by the name the layer tells', () => {
    for (const cell of cells()) {
      expect(underPackNotice(cell.file, null, cell.form), cell.at).toBe(cell.file);
      const asked: string[] = [];
      expect(underPackNotice(cell.file, cell.notice, (id, moment) => { asked.push(`${id}/${moment}`); return null; }), cell.at).toBeNull();
      expect(asked, cell.at).toEqual([`${NOTICE_FORM.id}/${NOTICE_FORM.moment}`]);
    }
    expect(NOTICE_FORM.id).toBe(MAIN);
  }, READS_FILES_MS);

  it('ONE plate is laid, last, under its own name, with the notice\'s words one time; nothing else of the file is changed, and the file given not at all', () => {
    for (const cell of cells()) {
      const before = JSON.stringify(cell.file);
      const laid = underPackNotice(cell.file, cell.notice, cell.form)!;
      expect(JSON.stringify(cell.file), `${cell.at}: the file given`).toBe(before);
      expect(laid.elements.length, cell.at).toBe(cell.file.elements.length + 1);
      expect(JSON.stringify(laid.elements.slice(0, -1)), `${cell.at}: what stood`).toBe(JSON.stringify(cell.file.elements));
      expect(plateOf(cell).name, cell.at).toBe(PACK_NOTICE);
      // The control of the count: the file as given tells the notice no time.
      expect(wordsOf(cell.file.elements, cell.notice), `${cell.at}: before`).toBe(0);
      expect(wordsOf(laid.elements, cell.notice), `${cell.at}: after`).toBe(1);
    }
  }, READS_FILES_MS);

  it('the plate lies inside the page and ON NO CONTROL, in every file; the judge sees a plate moved onto a control', () => {
    for (const cell of cells()) {
      const of = judged(cell.file), plate = plateOf(cell).box!;
      expect(of.controls.length, `${cell.at}: controls are read`).toBeGreaterThan(0);
      expect(area(cut(plate, of.page)), `${cell.at}: inside the page`).toBeCloseTo(area(plate));
      expect(area(plate), cell.at).toBeGreaterThan(HAIR);
      expect(lies(plate, of.controls), `${cell.at}: on a control`).toBeLessThanOrEqual(HAIR);
      // The control: the same plate with its corner on a control's corner lies on it, and the judge says so.
      const onto = of.controls[0]!;
      expect(lies([onto[X]!, onto[Y]!, plate[W]!, plate[H]!], of.controls), `${cell.at}: the judge`).toBeGreaterThan(HAIR);
    }
  }, READS_FILES_MS);

  it('where the judge finds a clear room for the plate laid, the plate LIES ON NO THING of the page; both kinds of window are met', () => {
    let clear = 0, none = 0;
    for (const cell of cells()) {
      const of = judged(cell.file), plate = plateOf(cell).box!;
      expect(of.things.length, `${cell.at}: things are read`).toBeGreaterThan(0);
      // The control: the same plate with its corner on a thing's corner lies on it, and the judge says so.
      const onto = of.things[0]!;
      expect(lies([onto[X]!, onto[Y]!, plate[W]!, plate[H]!], of.things), `${cell.at}: the judge`).toBeGreaterThan(HAIR);
      const room = clearRoom(of, plate[W]!, plate[H]!);
      if (room === null) { none += 1; continue; }
      clear += 1;
      expect(lies(plate, of.things), `${cell.at}: a clear room stands at ${room.map(Math.round).join(',')} and the plate lies on a thing`).toBeLessThanOrEqual(HAIR);
    }
    // Both arms are walked: a clause that held on no file would hold nothing. Where no room is clear the plate
    // is laid all the same, on no control (above): the owner's PICK 3, named to part (ii) of the lead's kp155 (3).
    expect(clear, 'files with a clear room').toBeGreaterThan(0);
    expect(none, 'files with none').toBeGreaterThan(0);
  }, READS_FILES_MS);
});

// ---------------------------------------------------------------------------------------------------------
// THE STAY
// ---------------------------------------------------------------------------------------------------------
/** The window the stay is walked in (PICK 3). */
const STAY_WINDOW = SHAPES[0]!.window;
/** The notice of the stay (PICK 3): pack B refunded in flight. */
const GONE = NOTICES[1]!;
/** The presses of a result that are no binder's name (src/app/core.ts, `actInRun`). */
const RETRY = 'run.result.retry';
/** The test's own count of steps a ride takes after the store's word came (tests/app/pack-notice-on-roads.test.ts): no number of the game. */
const STEPS_AFTER_THE_WORD = 3;
/** The test's own bound of a ride to its Clear, in lengths of its level (the same file): no number of the game. */
const LEVELS_LONG = 2;
/** The save's writes are through (tests/app/mount-road.test.ts, `settled`). */
const settled = (saves: Saves): Promise<unknown> => saves.retry();

interface Page { p: Phone; core: Core; saves: Saves; door: ReturnType<typeof faultyDoor> }
/** The real pages behind a core on an empty store (tests/app/pack-notice-on-roads.test.ts, `page`); `whole` false: a core that takes no notice. */
async function page(quiet: boolean, whole = true, window = STAY_WINDOW): Promise<Page> {
  const p = await launched();
  const door = faultyDoor(memoryDoor(new Map()));
  const saves = createSaves({ door });
  await saves.open();
  const pages = p.pages;
  const packs = whole ? pages : { runStarts: () => pages.runStarts(), runEnds: () => pages.runEnds() };
  return { p, saves, door, core: createCore({ window: windowOf(window), seed: SEED, saves, packs, ...(quiet ? { modules: quietField } : {}) }) };
}
/** Pack B is refunded while the ride is in flight (the same file, `refundedInFlight`). */
async function refunded({ p, core }: Page): Promise<void> {
  expect(core.state()?.run.end, 'a ride stands').toBeNull();
  p.store.refund(B);
  await p.pages.returned();
  for (let i = 0; i < STEPS_AFTER_THE_WORD; i++) core.step();
  expect(core.state()!.run.end, 'the word came in flight').toBeNull();
}
const told = (core: Core): number => composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : [])).filter((w) => w.includes(said(GONE))).length;
/** The notice stands over the screen showing: the core names it and the page tells it one time. */
function stands(core: Core, where: string): void {
  expect(core.noticeOver(), `${where}: named`).toEqual(GONE);
  expect(told(core), `${where}: told`).toBe(1);
}
/** None stands over the screen showing. */
function standsNot(core: Core, where: string): void {
  expect(core.noticeOver(), `${where}: named`).toBeNull();
  expect(told(core), `${where}: told`).toBe(0);
}
/** A first ride lost with the pack refunded in flight, RETRY: the Loadout. `window`: the stay's, but for the one clause of the banner's offer. */
async function onLoadout(whole = true, window = STAY_WINDOW): Promise<Page> {
  const at = await page(false, whole, window);
  expect(at.core.act('menu.title.ride')).not.toBe('none');
  at.core.step();
  await refunded(at);
  toDefeat(at.core);
  await settled(at.saves);
  expect(at.core.screen().id).toBe(DEFEAT);
  expect(at.core.act(RETRY)).toBe('screen');
  await settled(at.saves);
  expect(at.core.screen().id).toBe(LOADOUT);
  return at;
}
/**
 * The first window of config/showcase.json, in its order, whose Loadout holds the first offer of the save's
 * banner among its live controls once the storage refuses; undefined where none does. The banner is laid on a
 * view only where that breaks nothing (src/ui/save-banner.ts, `standBanner`), which is the window's to say.
 * The refusal is the clause's own making, sign for sign (tests/app/banner-grounds.test.ts; no number of the game).
 */
async function bannerWindow(): Promise<string | undefined> {
  for (const { window } of SHAPES) {
    const { core, saves, door } = await onLoadout(true, window);
    door.failWrites = true;
    await saves.changeAccount((draft) => { draft.gold += 1; });
    if (composed(core).controls.some((c) => c.enabled && c.id === OFFERS.storage[0])) return window;
  }
  return undefined;
}
/**
 * A first ride won whose lord is told fallen for the first time (tests/app/pack-notice-on-roads.test.ts,
 * `lordOfTheFirstLand`), the pack refunded in flight, CONTINUE and the mount's CONTINUE: the World Map with
 * the fog lifting over the land after.
 */
async function onLiftingMap(): Promise<Page> {
  const at = await page(true);
  const { core, saves } = at;
  expect(core.act('menu.title.ride')).not.toBe('none');
  core.step();
  const state = core.state()!;
  const land = landCode(state.meta.level.land)!;
  const mount = WON.find((m) => landOfMount(m) === land) ?? WON[0]!;
  const next = LANDS[LANDS.findIndex((l) => l.code === land) + 1]!;
  state.stats.lordKilled = { card: 'a lord of a test', mount, opensLand: next.number };
  const others = LANDS.find((l) => l.code === land)!.levels.map((l) => l.level).filter((l) => l !== state.meta.level.level);
  await saves.changeAccount((draft) => { draft.clears[land] = others; });
  await refunded(at);
  const limit = core.data.level(levelId(core.state()!.meta.level)).lengthS * core.data.stepHz * LEVELS_LONG;
  for (let n = 0; core.state()!.run.end === null && n < limit; n += 1) if (!core.step()) break;
  expect(core.state()!.run.end?.route).toBe(CLEAR);
  await settled(saves);
  expect(core.screen().id).toBe(VICTORY);
  for (const [control, opens] of [[CONTINUE, MOUNT_WON], [MOUNT_CONTINUE, MAP]] as const) {
    expect(core.act(control), control).toBe('screen');
    await settled(saves);
    expect(core.screen().id, `${control} opens`).toBe(opens);
  }
  expect((core.view() as MapView).lifting, 'the fog lifts over a land').not.toBeNull();
  return at;
}
const liftingLand = (core: Core): string => landControl(LANDS.find((l) => l.number === (core.view() as MapView).lifting)!.code);

describe('O3869: the stay of the packs\' notice over the Loadout and the World Map (src/app/core.ts)', () => {
  it('the control: a core that takes no notice of the pages names none over the Loadout', async () => {
    const { core } = await onLoadout(false);
    standsNot(core, 'the Loadout of a core that takes none');
  }, RIDES_LOOP_MS);

  it('the Loadout: it stands; a press not taken leaves it; a press the Loadout takes puts it away, for good', async () => {
    const { core } = await onLoadout();
    stands(core, 'the Loadout');
    expect(core.act(ENTER), 'a control that is not the Loadout\'s').toBe('none');
    stands(core, 'after a press not taken');
    expect(core.act(tileControl('starter', (core.view() as LoadoutView).starter)), 'the starter equipped, pressed').not.toBe('none');
    expect(core.screen().id).toBe(LOADOUT);
    standsNot(core, 'after a press taken');
    // Put away, not held: the World Map, which bears a held one (the plate's test below), bears none.
    expect(core.act(BACK)).toBe('screen');
    expect(core.act(BACK)).toBe('screen');
    expect(core.screen().id).toBe(MAP);
    standsNot(core, 'the World Map after it');
  }, RIDES_LOOP_MS);

  it('an offer of the save\'s banner pressed while it stands leaves it; the Loadout\'s own press after it puts it away', async () => {
    // The window is the first whose Loadout the save's banner is laid on (`bannerWindow`), and it is told.
    const window = await bannerWindow();
    console.log(`O3869, the offer of the save's banner: walked in the window ${window ?? 'NONE (the stay\'s is taken)'}, the first of ${SHAPES.map((s) => s.window).join(', ')} whose Loadout holds the offer`);
    const { core, saves, door } = await onLoadout(true, window);
    stands(core, 'the Loadout');
    expect(window, 'some window of config/showcase.json lays the save\'s banner on the Loadout').toBeDefined();
    // The storage refuses (tests/app/banner-grounds.test.ts, the same making: any change of the account that
    // is not kept, its one no number of the game): the save's banner stands with it.
    door.failWrites = true;
    expect((await saves.changeAccount((draft) => { draft.gold += 1; })).saved, 'the storage refuses').toBe(false);
    const [retry] = OFFERS.storage;
    const live = (): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
    expect(live(), 'the banner\'s first offer stands to be pressed').toContain(retry);
    stands(core, 'under the save\'s banner');
    door.failWrites = false;
    expect(core.act(retry!), 'the offer is taken').not.toBe('none');
    await settled(saves);
    expect(core.screen().id).toBe(LOADOUT);
    expect(live(), 'the save is kept: the offer is gone').not.toContain(retry);
    stands(core, 'after an offer pressed');
    // The control: a press the Loadout takes is what puts it away.
    expect(core.act(tileControl('starter', (core.view() as LoadoutView).starter)), 'the starter equipped, pressed').not.toBe('none');
    standsNot(core, 'after a press taken');
  }, RIDES_LOOP_MS);

  it('under the plate of files that did not come none stands and none is lost: TRY AGAIN, then BACK, and it stands on the World Map', async () => {
    const { core } = await onLoadout();
    stands(core, 'the Loadout');
    core.formAnswer(false);
    expect(core.screen().id).toBe(LAND_REFUSED);
    standsNot(core, 'under the plate');
    expect(core.act(TRY_AGAIN)).toBe('screen');
    expect(core.screen().id).toBe(LOADOUT);
    stands(core, 'the Loadout again');
    core.formAnswer(false);
    expect(core.act(BACK), 'BACK on the plate').toBe('screen');
    expect(core.screen().id).toBe(LAND);
    standsNot(core, 'the Land view');
    expect(core.act(BACK)).toBe('screen');
    expect(core.screen().id).toBe(MAP);
    stands(core, 'the World Map, by the way back');
    // And a press the map takes puts it away there.
    expect(core.act(landControl(LANDS[0]!.code))).not.toBe('none');
    standsNot(core, 'after a land picked');
  }, RIDES_LOOP_MS);

  it('a screen opened from outside lets it go', async () => {
    const { core } = await onLoadout();
    stands(core, 'the Loadout');
    core.openLive(LOADOUT, core.screen().moment!);
    expect(core.screen().id).toBe(LOADOUT);
    // The Loadout bears a held one (above): none is named over it now.
    expect(core.noticeOver(), 'the Loadout opened from outside').toBeNull();
  }, RIDES_LOOP_MS);

  it('the World Map: none while the fog lifts; it stands once the first land is picked; the next press the map takes puts it away', async () => {
    const { core } = await onLiftingMap();
    standsNot(core, 'the lifting map');
    expect(core.act(liftingLand(core)), 'the first land picked').not.toBe('none');
    expect((core.view() as MapView).lifting, 'the lifting is over').toBeNull();
    stands(core, 'the map, the lifting over');
    expect(core.act(landControl(LANDS[0]!.code)), 'a land picked').not.toBe('none');
    standsNot(core, 'after a press taken');
  }, RIDES_LOOP_MS);

  it('BACK off the lifting map: Main tells it, one time, and nothing is held after', async () => {
    const { core } = await onLiftingMap();
    standsNot(core, 'the lifting map');
    expect(core.act(BACK)).toBe('screen');
    expect(core.screen().id).toBe(MAIN);
    expect(core.noticeOver(), 'Main bears its own').toBeNull();
    expect(told(core), 'Main').toBe(1);
    // Nothing is held after: the map opened from Main bears none, the fog lifting or lifted, where a held one
    // stands once the lifting is over (the test above, the control of this).
    expect(core.act(LEVEL_SELECT), 'Main opens the map').toBe('screen');
    expect(core.screen().id).toBe(MAP);
    standsNot(core, 'the map opened from Main');
    const lifts = (core.view() as MapView).lifting !== null;
    expect(core.act(lifts ? liftingLand(core) : landControl(LANDS[0]!.code)), 'a land picked').not.toBe('none');
    expect((core.view() as MapView).lifting, 'the lifting is over').toBeNull();
    standsNot(core, 'the map, the lifting over');
  }, RIDES_LOOP_MS);

  it('ENTER off the lifting map: none on the Land view; it stands on the Loadout', async () => {
    const { core } = await onLiftingMap();
    expect(core.act(ENTER)).toBe('screen');
    expect(core.screen().id).toBe(LAND);
    standsNot(core, 'the Land view');
    expect(core.act(START)).toBe('screen');
    expect(core.screen().id).toBe(LOADOUT);
    stands(core, 'the Loadout');
  }, RIDES_LOOP_MS);
});
