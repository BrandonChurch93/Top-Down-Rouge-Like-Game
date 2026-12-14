// THE PAGE'S LIST NAMES EVERY STAND-IN THE PAGE DRAWS FROM A CARRIED LAYOUT, AND NO OTHER (row O3873 of
// work/OWED.md; the lead's kp167, kp170 and sa170 of Dec 14, 2026: "a stand-in the page DRAWS from a carried
// layout", every screen; "the list made from the layouts words as the page composes them, less those the page
// has a painting for"; the first case "the World Map's open land ground"; a case that "reads the carried layouts
// as the page composes them and is red on BOTH sides: for a stand-in drawn that the list does not name, and for
// a row the list names whose thing is painted. Names typed into the test do not hold it, and the test does not
// ask the lists own maker what is right").
//
// A carried layout says of an element, in its `name` or its `note`, that it is a stand-in or a placeholder (the
// planning's own word for what is owed there). The page's list (`standIns().screens`, src/app/game.ts, made by
// src/app/screen-stand-ins.ts) named none of them: MEASURED Dec 14, 2026 on main 48c727d8, 18,747 such elements
// in 3,524 of the 3,744 carried files, and the list named 0.
//
// HOW THIS FILE LEARNS WHAT THE PAGE DRAWS, with no word of the list's maker:
//   WORDED   an element whose name or note holds the whole word stand-in (stand-ins, standin) or the word
//            placeholder. The two words are the row's own; no name of an element is typed here.
//   DRAWN    the composer says where each element that carries a `depth` stands among what it laid
//            (src/ui/compose.ts `Depth`: "`from` to `to`: the element's own items and its children's"). This file
//            marks each worded element with a depth of its own and composes the file ONCE, as the page does: an
//            element is drawn where the composer reached it (no entry for one hidden or left out over a ride)
//            and it or a thing laid in it laid an item. A mark nobody waits for lays nothing: the first file of
//            each screen is composed with the marks and without, and the two are alike.
//   PAINTED  read from the element as the composer reads it (src/ui/compose.ts, the part and the picture of a
//            box): it names a part and the kit holds that part (a part the register draws by code and a picture
//            not yet judged are the kit's own, no stand-in: src/app/screen-stand-ins.ts l.18 to l.21), or its
//            picture stands in for a part the kit has cut (`standInPart`), or its picture is one the site holds
//            (`artLaid`). Everything else of a box is a face, a plate, a line or a word by code.
//   So the list must name: worded, drawn, not painted. Both sides are held by one equal: a name looked for and
//   not there, and a name there and not looked for.
//
// EVERY CARRIED FILE IS ASKED FOUR WAYS, each a way the page composes it: with no ride on hand and over a ride
// (`overScene`: over a ride the layout's own picture of the field is left out), and by two kits: the kit
// committed in the tree, and a kit that holds no part. A part's picture comes and goes between the two kits, so
// a row whose thing is painted must leave, with no name typed. The first case is the World Map as a core shows
// it, bound by its binder: the ground of each open land.
//
// THE PICKS OF THIS FILE (mine, each easiest to undo; the plan names no form for these rows):
//   PICK 1 (no line of the plan; src/contracts/level-scene.ts `SceneStandIn`): the rows are made in one pure place,
//     src/app/layout-stand-ins.ts `layoutStandIns(file, lay, options)`, from the file the page composes and what
//     the page composes it by. To undo: the one name PLACE and the one type Maker below.
//   PICK 2: a row's `what` is the element's own name as the file writes it, and one row stands for one name of a
//     file (two elements of one name are one thing said twice). To undo: `namesOf` below.
//   PICK 3: every such row carries one id, whatever it is (as the rows of the kit's files that did not load do).
//     To undo: the one expect of the ids.
//   PICK 4: the list of the screens takes the rows as one more fact, `laid`, after the rows it had ("the order
//     is the old one, so a reader of the ids reads on", src/app/screen-stand-ins.ts). To undo: the last case.
// What the walks met is printed, not typed. No number of the game is typed here.
import '../ui/fit/limit-loop';
import { afterAll, describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { SceneStandIn } from '../../src/contracts/level-scene';
import { iconWidth } from '../../src/ui/beside';
import { LANDS, isOpen, momentOf, newSaveView, screens as MAP_SCREENS } from '../../src/ui/binders/world_map';
import { bound } from '../../src/ui/bound';
import { CODE_MARKS, compose, standInPart } from '../../src/ui/compose';
import type { ComposeOptions } from '../../src/ui/compose';
import { artLaid, composedPicture } from '../../src/ui/item-art';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { TOUCH_FAMILIES, layoutWindowAs, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family, WindowLayout } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { everyElement, layoutsOf, screenFolders } from '../ui/fit/walk';
import { WINDOW_NAMES, layoutFile, makeCore } from './helpers';

/** The maker asked for (PICK 1), said here so the file compiles before the maker stands. */
type Maker = (file: LayoutFile, lay: WindowLayout, options: ComposeOptions) => readonly SceneStandIn[];
const PLACE = '../../src/app/layout-stand-ins';
const SAYS = 'src/app/layout-stand-ins.ts exports layoutStandIns';
async function maker(): Promise<Maker | null> {
  const mod = (await import(/* @vite-ignore */ PLACE).catch(() => ({}))) as { layoutStandIns?: Maker };
  return typeof mod.layoutStandIns === 'function' ? mod.layoutStandIns : null;
}

const NONE = [].length;
/** The windows of config/showcase.json (its other word is a note): tests/app/map-focus.test.ts. */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** How many lines of a fault this file shows: the test's own, no number of the game. */
const SHOWN = 6;
/** The word a carried layout says of what is owed there, whole: stand-in, stand-ins, standin; placeholder. */
const WORD = /\bstand-?ins?\b|placeholder/i;
const noteOf = (el: LayoutElement): string => { const note = (el as { note?: unknown }).note; return typeof note === 'string' ? note : ''; };
const worded = (el: LayoutElement): boolean => WORD.test(el.name) || WORD.test(noteOf(el));
/** What every depth this file gives begins with: no carried file and no binder names a depth so. */
const MARK = 'a mark of tests/app/layout-stand-ins.test.ts ';

/** A kit: what it has cut. */
interface Kit { name: string; cut(part: string): boolean; whole: boolean }
/** The kit committed in the tree, as the page asks it (src/app/game.ts `cut`). */
const HELD: Kit = { name: 'the committed kit', cut: (part) => COMMITTED.parts[part] !== undefined, whole: true };
/** A kit that holds no part: every part is a face by code. */
const BARE: Kit = { name: 'a kit with no part', cut: () => false, whole: false };
const KITS = [HELD, BARE] as const;
/** With no ride on hand, and over a ride. */
const RIDES = [false, true] as const;
const wayOf = (kit: Kit, overScene: boolean): string => `${kit.name}, ${overScene ? 'over a ride' : 'no ride on hand'}`;

/** What the page composes by (src/app/game.ts, the options of its `compose`), for a kit. */
function optionsOf(kit: Kit, overScene: boolean, deviceScale: number, shut?: (id: string) => boolean): ComposeOptions {
  const well: NonNullable<ComposeOptions['well']> = (piece, rect) => wellOf(COMMITTED, piece, rect);
  const iconWide: NonNullable<ComposeOptions['iconWidth']> = (piece, h) => iconWidth(COMMITTED, piece, h);
  return { overScene, words, nameOf, deviceScale, scroll: {}, cut: kit.cut, ...(kit.whole ? { well, iconWidth: iconWide } : {}), ...(shut === undefined ? {} : { shut }) };
}

/** The window a carried file was composed for: its family's reference window (tests/ui/compose-fade.test.ts). */
function windowFor(file: LayoutFile): { lay: WindowLayout; deviceScale: number } {
  const family = file.shape as Family;
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: (TOUCH_FAMILIES as readonly string[]).includes(family), insets: referenceInsets(family) };
  return { lay: layoutWindowAs(win, family), deviceScale: win.deviceScale };
}

/** PAINTED: the kit holds the part the element names or its picture stands in for, or the site holds its picture. */
function painted(el: LayoutElement, screen: string, cut: (part: string) => boolean): boolean {
  const part = el.part ?? standInPart(el.picture, cut);
  if (part !== undefined) return cut(part);
  return el.picture !== undefined && artLaid(el, screen) !== null;
}

/**
 * True where a picture is the land's own as a carried file names it: the planning's cached picture, or a larger
 * cut of it (src/ui/menu-pictures.ts l.4: "(or a larger cut of it, `<id>_1280.webp`)", its `CUT`; the computer's
 * files of the World Map name the first, the three touch families' the second: READ on the files).
 */
function showsLand(picture: string | undefined, code: string): boolean {
  const whole = composedPicture(code);
  const dot = whole.lastIndexOf('.');
  if (picture === undefined || !picture.startsWith(whole.slice(NONE, dot)) || !picture.endsWith(whole.slice(dot))) return false;
  return /^(?:_\d+)?$/.test(picture.slice(dot, picture.length - (whole.length - dot)));
}

/** Each worded element of a file with a depth by which the composer tells where it stands; `given`: the ones this file marked. */
function marked(file: LayoutFile): { all: { el: LayoutElement; depth: string }[]; given: LayoutElement[] } {
  const all: { el: LayoutElement; depth: string }[] = [];
  const given: LayoutElement[] = [];
  everyElement(file).forEach(({ el }, at) => {
    if (!worded(el)) return;
    if (el.depth === undefined) { el.depth = `${MARK}${at}`; given.push(el); }
    all.push({ el, depth: el.depth });
  });
  return { all, given };
}
const unmark = (given: readonly LayoutElement[]): void => { for (const el of given) delete el.depth; };

/** The worded elements of a marked file the page draws and has no painting for, one way. */
function looked(file: LayoutFile, all: readonly { el: LayoutElement; depth: string }[], lay: WindowLayout, options: ComposeOptions): { drawn: LayoutElement[]; owed: LayoutElement[] } {
  const laid = new Set((compose(file, lay, options).depths ?? []).filter((depth) => depth.to > depth.from).map((depth) => depth.name));
  const drawn = all.filter(({ depth }) => laid.has(depth)).map(({ el }) => el);
  return { drawn, owed: drawn.filter((el) => !painted(el, file.screen_id, options.cut!)) };
}
/** One name a thing (PICK 2), in the order of the letters. */
const namesOf = (els: readonly { name: string }[]): string[] => [...new Set(els.map((el) => el.name))].sort();

/** What the walk met, by the way a file was composed. */
interface Met { worded: number; drawn: number; owed: number; names: number; files: Set<string>; screens: Set<string> }
const met = new Map<string, Met>();
const metOf = (way: string): Met => { let one = met.get(way); if (one === undefined) { one = { worded: 0, drawn: 0, owed: 0, names: 0, files: new Set(), screens: new Set() }; met.set(way, one); } return one; };
/** Elements a kit's part moves: owed by the bare kit, painted by the committed one, in the same file with no ride on hand. */
let moved = 0;
let walked = 0;
/** The ids the rows carried, every way. */
const idsMet = new Set<string>();

afterAll(() => {
  for (const [way, one] of met) console.log(`O3873 MEASURED [${way}]: worded ${one.worded}, of them drawn ${one.drawn}, of them with no painting ${one.owed} (names, one a file: ${one.names}) in ${one.files.size} files on ${one.screens.size} screens`);
  console.log(`O3873 MEASURED: files walked ${walked}; elements a part of the kit moves between the two kits ${moved}; ids of the rows ${[...idsMet].join(', ') || 'none'}`);
});

describe('O3873, the first case: the World Map as a core shows it names the ground of each open land', () => {
  const MAP = MAP_SCREENS[0];
  it.each(WINDOWS)('%s: the open land\'s painting, drawn as a stand-in of the file, is a row of the list', async (window) => {
    const core = makeCore(window);
    const view = newSaveView();
    core.openLive(MAP, momentOf(view));
    const screen = core.screen();
    expect(screen.id).toBe(MAP);
    const lay = core.layout();
    const sibling = (moment: string): LayoutFile | null => { try { return layoutFile(screen.id, moment, lay.family); } catch { return null; } };
    // As the page lays it (src/app/game.ts `bound`, then `compose`): the file of the moment, bound by the screen's binder.
    const file = bound(screen.id, layoutFile(screen.id, screen.moment ?? screen.id, lay.family), core.state(), core.ui(), true, sibling, core.view());
    const options = optionsOf(HELD, core.state() !== null, core.window().deviceScale, core.shut);
    const { all, given } = marked(file);
    const { owed } = looked(file, all, lay, options);
    unmark(given);
    const open = LANDS.filter((land) => isOpen(view, land.number));
    expect(open.length).toBeGreaterThan(NONE);
    // The ground of an open land: the worded element that shows the land's own painting (the file's picture of its code, whole or a larger cut: `showsLand`).
    const grounds = open.map((land) => ({ land: land.code, els: owed.filter((el) => showsLand(el.picture, land.code)) }));
    console.log(`O3873 MEASURED [the World Map, ${window}, ${lay.family}]: open lands ${open.map((land) => land.code).join(', ')}; their grounds drawn with no painting ${grounds.map((g) => `${g.land} ${g.els.length}`).join(', ')}; every stand-in drawn with no painting ${owed.length} (names ${namesOf(owed).length})`);
    for (const ground of grounds) expect(ground.els.length, `the ground of ${ground.land} is drawn and the page has no painting for it`).toBeGreaterThan(NONE);
    const make = await maker();
    expect(make, SAYS).not.toBeNull();
    const rows = make!(file, lay, options);
    for (const ground of grounds) for (const el of ground.els) expect(rows.map((row) => row.what), `the ground of ${ground.land}`).toContain(el.name);
    expect(rows.map((row) => row.what).sort()).toEqual(namesOf(owed));
  });
});

describe('O3873, every screen: the rows are the stand-ins of the file the page draws and has no painting for, no more and no fewer', () => {
  it.each(screenFolders())('%s: every carried file, with no ride on hand and over a ride, by the committed kit and by a kit with no part', async (screen) => {
    const make = await maker();
    const faults: string[] = make === null ? [SAYS] : [];
    let first = true;
    for (const held of layoutsOf(screen)) {
      const { lay, deviceScale } = windowFor(held.file);
      walked += 1;
      // The control of the marks: a mark nobody waits for changes nothing of what is laid (the first file of the screen, each way).
      const bare = first ? KITS.flatMap((kit) => RIDES.map((over) => JSON.stringify(compose(held.file, lay, optionsOf(kit, over, deviceScale)).items))) : [];
      const { all, given } = marked(held.file);
      if (first) {
        const withMarks = KITS.flatMap((kit) => RIDES.map((over) => JSON.stringify(compose(held.file, lay, optionsOf(kit, over, deviceScale)).items)));
        withMarks.forEach((items, at) => { if (items !== bare[at]) faults.push(`${held.name}: the marks of this file changed what the composer laid (way ${at})`); });
        first = false;
      }
      const wanted = KITS.flatMap((kit) => RIDES.map((over) => ({ kit, over, way: wayOf(kit, over), ...looked(held.file, all, lay, optionsOf(kit, over, deviceScale)) })));
      unmark(given);
      for (const one of wanted) {
        const tally = metOf(one.way);
        const names = namesOf(one.owed);
        tally.worded += all.length; tally.drawn += one.drawn.length; tally.owed += one.owed.length; tally.names += names.length;
        if (one.owed.length > NONE) { tally.files.add(`${screen}/${held.name}`); tally.screens.add(screen); }
        const rows = make === null ? [] : make(held.file, lay, optionsOf(one.kit, one.over, deviceScale));
        for (const row of rows) idsMet.add(row.id);
        const said = rows.map((row) => row.what).sort();
        const lacks = names.filter((name) => !said.includes(name));
        const more = said.filter((name, at) => !names.includes(name) || said.indexOf(name) !== at);
        if (lacks.length > NONE) faults.push(`${held.name} [${one.way}]: drawn with no painting and not named: ${lacks.length}, the first "${lacks[0]}"`);
        if (more.length > NONE) faults.push(`${held.name} [${one.way}]: named, and painted or not drawn or named twice: ${more.length}, the first "${more[0]}"`);
        if (rows.some((row) => row.endsWhen.length === NONE)) faults.push(`${held.name} [${one.way}]: a row says nothing of what ends it`);
      }
      // What a part of the kit moves: owed by the kit with no part, painted by the committed kit, no ride on hand.
      const byBare = wanted.find((one) => one.kit === BARE && !one.over)!.owed;
      const byHeld = new Set(wanted.find((one) => one.kit === HELD && !one.over)!.owed);
      moved += byBare.filter((el) => !byHeld.has(el)).length;
    }
    expect(faults.slice(0, SHOWN), `${faults.length} faults on ${screen}`).toEqual([]);
  });

  it('the walk met both sides: stand-ins drawn with no painting, and worded elements a part of the kit paints', () => {
    const plain = met.get(wayOf(HELD, false));
    expect(plain?.owed ?? NONE).toBeGreaterThan(NONE);
    expect(moved).toBeGreaterThan(NONE);
  });

  it('the rows carry one id (PICK 3)', () => {
    expect([...idsMet].length).toBe([SAYS].length);
  });
});

describe('O3873: the list of the screens holds the rows of the file the page composed, after the rows it had (PICK 4)', () => {
  /** What the list is made from (src/app/screen-stand-ins.ts `ScreenFacts`), with the fact asked for. */
  interface Facts { faced: boolean; parts: number; counts: boolean; standInCards: boolean; packs: readonly SceneStandIn[]; kitFaults: readonly string[]; face: string; marks: readonly string[]; laid?: readonly SceneStandIn[] }
  const LIST = '../../src/app/screen-stand-ins';
  const BUILD: Facts = { faced: COMMITTED.fonts.display !== undefined, parts: Object.keys(COMMITTED.parts).length, counts: true, standInCards: false, packs: [], kitFaults: [], face: 'a face of the test', marks: Object.values(CODE_MARKS) };

  it('each row of the file stands in the list, whole, after the rows the list had; with none told the list is as it was', async () => {
    const { screenStandIns } = (await import(/* @vite-ignore */ LIST)) as { screenStandIns(facts: Facts): readonly SceneStandIn[] };
    const before = screenStandIns(BUILD);
    const make = await maker();
    expect(make, SAYS).not.toBeNull();
    // A carried file that holds a row: the first of the World Map's, found by being there.
    const held = layoutsOf(MAP_SCREENS[0]).map((one) => ({ one, ...windowFor(one.file) })).map(({ one, lay, deviceScale }) => make!(one.file, lay, optionsOf(HELD, false, deviceScale))).find((rows) => rows.length > NONE);
    expect(held).toBeDefined();
    expect(screenStandIns({ ...BUILD, laid: held! })).toEqual([...before, ...held!]);
    expect(screenStandIns({ ...BUILD, laid: [] })).toEqual(before);
  });
});

describe('O3873: the page\'s keeper of the file it drew last makes the rows when they are asked for, once a file', () => {
  /** The keeper asked for (src/app/layout-stand-ins.ts `laidRows`; src/app/game.ts tells it wherever it sets what it draws). */
  interface Keeper { drew(file: LayoutFile, lay: WindowLayout, options: ComposeOptions): void; none(): void; rows(): readonly SceneStandIn[] }
  async function keeper(): Promise<Keeper> {
    const mod = (await import(/* @vite-ignore */ PLACE).catch(() => ({}))) as { laidRows?: () => Keeper };
    expect(typeof mod.laidRows, 'src/app/layout-stand-ins.ts exports laidRows').toBe('function');
    return mod.laidRows!();
  }
  /** The carried files of the World Map, each with what it is composed by and the rows the maker gives for it. */
  async function told(): Promise<{ file: LayoutFile; lay: WindowLayout; options: ComposeOptions; rows: readonly SceneStandIn[] }[]> {
    const make = await maker();
    expect(make, SAYS).not.toBeNull();
    return layoutsOf(MAP_SCREENS[0]).map((one) => { const { lay, deviceScale } = windowFor(one.file); const options = optionsOf(HELD, false, deviceScale); return { file: one.file, lay, options, rows: make!(one.file, lay, options) }; });
  }

  it('with no file told, and after the page says it draws none, there is no row', async () => {
    const kept = await keeper();
    expect(kept.rows()).toEqual([]);
    const one = (await told()).find((file) => file.rows.length > NONE)!;
    kept.drew(one.file, one.lay, one.options);
    expect(kept.rows().length).toBeGreaterThan(NONE);
    kept.none();
    expect(kept.rows()).toEqual([]);
  });

  it('the rows are the maker\'s for the file told last, and a second ask gives the rows made at the first', async () => {
    const kept = await keeper();
    const files = await told();
    const first = files.find((file) => file.rows.length > NONE)!;
    // A file whose rows are others: found by being there, not by a name.
    const other = files.find((file) => JSON.stringify(file.rows) !== JSON.stringify(first.rows))!;
    expect(other).toBeDefined();
    kept.drew(first.file, first.lay, first.options);
    const rows = kept.rows();
    expect(rows).toEqual(first.rows);
    expect(kept.rows()).toBe(rows);
    kept.drew(other.file, other.lay, other.options);
    expect(kept.rows()).toEqual(other.rows);
    expect(kept.rows()).not.toEqual(first.rows);
  });
});
