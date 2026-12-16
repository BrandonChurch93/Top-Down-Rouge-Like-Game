// What the walk walks (tools/walk.mjs), with no browser in it: the composed screens read from the folders of
// src/ui/layouts/ as they stand when the command runs. A folder is a screen, by its id; a file of it is one
// moment of the screen for one family of windows at one text size, named as src/ui/layouts.ts names it
// (layoutPath): <moment>_<family>.json at the first text size, <moment>_<family>_t<per cent>.json at the others.
// So a new screen joins the walk by its folder alone: no list of screens is typed here or anywhere.
//
// No number of the game is typed here: the families are the keys of `shapes` and the text sizes are
// `text_scales` of src/data/ui/rules.json, the plan's screens the two lists of src/data/ui/.
import { existsSync, readdirSync, statSync } from 'node:fs';
import { at, readJson } from '../lib.mjs';

export const LAYOUTS = 'src/ui/layouts';
export const UI_RULES = 'src/data/ui/rules.json';
export const PLAN_LISTS = ['src/data/ui/screens_run.json', 'src/data/ui/screens_menus.json'];
/** Per cent: a unit, not a number of the game (the same unit src/ui/layouts.ts names a text size by). */
const PCT = 100;

/** The families of windows and the text sizes (per cent, the first is the one a file's name leaves out), from the data. */
export function layoutNames(rulesFile = UI_RULES) {
  const rules = readJson(rulesFile);
  const families = Object.keys(rules.shapes ?? {});
  const textPcts = (rules.text_scales ?? []).map((s) => Math.round(s * PCT));
  if (!families.length || !textPcts.length) throw new Error(`${rulesFile} names no family of windows (shapes) or no text size (text_scales).`);
  return { families, textPcts };
}

/**
 * A layout file's name read: { moment, family, textPct }, or null when it is no layout's name.
 * @param {string} file
 * @param {{ families: string[], textPcts: number[] }} names
 */
export function readLayoutName(file, names) {
  if (!file.endsWith('.json')) return null;
  let stem = file.slice(0, -'.json'.length);
  let textPct = names.textPcts[0];
  const size = stem.match(/_t(\d+)$/);
  if (size && names.textPcts.slice(1).includes(Number(size[1]))) {
    textPct = Number(size[1]);
    stem = stem.slice(0, -size[0].length);
  }
  // The longest family first, so that a family whose name ends another's is never taken for it.
  const family = [...names.families].sort((a, b) => b.length - a.length).find((f) => stem.endsWith(`_${f}`));
  if (!family) return null;
  const moment = stem.slice(0, -family.length - 1);
  return moment ? { moment, family, textPct } : null;
}

/**
 * The composed screens, as the folders hold them now.
 * Gives { screens: [{ id, moments: [{ id, families: { <family>: [text per cent, ...] } }] }], unread: [paths] }:
 * `unread` are the files of a screen's folder whose name is no layout's (they are named, never walked).
 * @param {string} [dir]
 * @param {{ families: string[], textPcts: number[] }} [names]
 */
export function composedScreens(dir = LAYOUTS, names = layoutNames()) {
  const root = at(dir);
  if (!existsSync(root)) throw new Error(`There is no folder ${dir}: no screen is composed in this tree.`);
  const screens = [];
  const unread = [];
  for (const id of readdirSync(root).sort()) {
    if (!statSync(at(dir, id)).isDirectory()) continue;
    const moments = new Map();
    for (const file of readdirSync(at(dir, id)).sort()) {
      const read = readLayoutName(file, names);
      if (read === null) { unread.push(`${dir}/${id}/${file}`); continue; }
      if (!moments.has(read.moment)) moments.set(read.moment, {});
      const families = moments.get(read.moment);
      (families[read.family] ??= []).push(read.textPct);
    }
    for (const families of moments.values()) for (const sizes of Object.values(families)) sizes.sort((a, b) => a - b);
    // A folder with no layout in it is still named: the walk says it holds nothing to open.
    screens.push({ id, moments: [...moments.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([moment, families]) => ({ id: moment, families })) });
  }
  return { screens, unread };
}

/** The screens the plan names, with their moments: the two lists of src/data/ui/, read as they stand. */
export function planScreens(files = PLAN_LISTS) {
  const out = [];
  for (const file of files) {
    if (!existsSync(at(file))) throw new Error(`There is no ${file}: the plan's list of screens is not in this tree.`);
    const list = readJson(file);
    for (const screen of list.screens ?? []) out.push({ id: screen.id, half: screen.half ?? list.half ?? null, moments: (screen.moments ?? []).map((m) => m.id), from: file });
  }
  return out;
}

/**
 * The mark of a row of the walk whose moment is composed and named by neither of the plan's two lists for its
 * screen (the lead's ruling of Dec 3, 2026, 3:12 AM MT: the lists were drafted before the composing round;
 * such a moment "becomes a row of the walk of its own, marked ... and printed"; nothing is dropped).
 */
export const NOT_IN_PLAN = "composed, not in the plan's list";

/**
 * The composed screens against the plan's: which are composed, which wait, which folder is no screen of the
 * plan, and which moment of a planned screen's folder the plan's list does not name for it (`<screen>/<moment>`).
 * The last two are said, never failed: a composed source is carried whole (the screens' owners), and the walk
 * opens whatever a folder holds. A screen the plan lists with no folder stays `waiting`; a moment the plan
 * lists with no layout is no row (there is nothing to open).
 */
export function againstPlan(composed, plan) {
  const folders = new Set(composed.screens.map((s) => s.id));
  const named = new Map(plan.map((s) => [s.id, new Set(s.moments)]));
  return {
    planned: plan.length,
    composed: plan.filter((s) => folders.has(s.id)).map((s) => s.id),
    waiting: plan.filter((s) => !folders.has(s.id)).map((s) => s.id),
    unplanned: [...folders].filter((id) => !named.has(id)).sort(),
    unplannedMoments: composed.screens.flatMap((s) => (named.has(s.id) ? s.moments.filter((m) => !named.get(s.id).has(m.id)).map((m) => `${s.id}/${m.id}`) : [])).sort(),
  };
}

/** The name of a still under the walk's folder: <window>/<screen>--<moment>.png, with --t<per cent> at a text size other than the first. */
export function stillName(window, screen, moment, textPct, names) {
  return `${window}/${screen}--${moment}${textPct === names.textPcts[0] ? '' : `--t${textPct}`}.png`;
}

/**
 * What one window walks: every moment of every screen that has a layout for the window's family at a text
 * size asked for, in the folders' order. `absent` are the moments composed for another family or another
 * text size and not for this one; `empty` the folders with no layout at all.
 * @param {{ screens: { id: string, moments: { id: string, families: Record<string, number[]> }[] }[] }} composed
 * @param {string} family
 * @param {number[]} textPcts
 * @param {string[] | null} [only] screen ids; null for all
 * @param {string[]} [notInPlan] the moments the plan's lists do not name (`<screen>/<moment>`, againstPlan's
 *   `unplannedMoments`): each row of one carries `mark: NOT_IN_PLAN`
 */
export function walkSteps(composed, family, textPcts, only = null, notInPlan = []) {
  const marked = new Set(notInPlan);
  const steps = [];
  const absent = [];
  const empty = [];
  for (const screen of composed.screens) {
    if (only !== null && !only.includes(screen.id)) continue;
    if (screen.moments.length === 0) { empty.push(screen.id); continue; }
    for (const moment of screen.moments) {
      for (const textPct of textPcts) {
        const row = { screen: screen.id, moment: moment.id, textPct, ...(marked.has(`${screen.id}/${moment.id}`) ? { mark: NOT_IN_PLAN } : {}) };
        if ((moment.families[family] ?? []).includes(textPct)) steps.push(row);
        else absent.push(row);
      }
    }
  }
  return { steps, absent, empty };
}

/** The layout file a still is of, as src/ui/layouts.ts names it (layoutPath): the file the page lays for the family at the text size. */
export function layoutFile(screen, moment, family, textPct, names, dir = LAYOUTS) {
  return `${dir}/${screen}/${moment}_${family}${textPct === names.textPcts[0] ? '' : `_t${textPct}`}.json`;
}

/**
 * The kinds of a made-up state a still of the walk can hold, as its record and its page say them (the lead's
 * ruling of Dec 6, 2026, 2:22 AM MT: "every line of stills in walk.json and every caption of the walk's page
 * says madeUp with its kinds READ FROM THE LAYOUT FILE (values not modelled; placeholder art; stand-in field;
 * not in the plan)"). Each is read, never judged from the picture:
 *   values      a note of the file's `notes` begins with the composers' own words (FIXTURE_NOTE);
 *   art         an element's name begins with the composers' word for art that is owed (PLACEHOLDER);
 *   field       an element's name begins as the composers name the tiles that stand for the live field (FIELD_STAND_IN);
 *   dash        a value of an element's `vars` is the dash the binders write where no value stands (DASH);
 *   plan        the moment is named by neither of the plan's two lists for its screen (NOT_IN_PLAN's row).
 * PICK (the mapper's row O1725 of OWED rev 143, Dec 6, 2026; game-plan names no fifth kind): `dash` is the
 * capture's own, for a file that holds a dash and no note (the Bestiary's count pill, the achievements' bars).
 * A file with none of them gives an empty list: its still is a fixed moment all the same.
 */
export const MADE_UP = Object.freeze({ values: 'values not modelled', art: 'placeholder art', field: 'stand-in field', dash: 'a dash for a value', plan: 'not in the plan' });
export const FIXTURE_NOTE = 'Layout fixture: values not modelled';
export const PLACEHOLDER = /^placeholder/i;
export const FIELD_STAND_IN = 'the field (stand-in';
/** The dash of src/ui/bind.ts (NO_VALUE), held equal to it by tests/capture/walk-made-up.test.ts. */
export const DASH = '\u2013';

/** Every element of a layout, at any depth: an element's lists of elements are walked whatever their key. */
function eachElement(elements, see) {
  for (const element of Array.isArray(elements) ? elements : []) {
    if (element === null || typeof element !== 'object') continue;
    see(element);
    for (const value of Object.values(element)) if (Array.isArray(value) && value.some((v) => v !== null && typeof v === 'object' && !Array.isArray(v))) eachElement(value, see);
  }
}

/**
 * The made-up kinds a layout holds, in MADE_UP's order.
 * @param {{ notes?: unknown, elements?: unknown }} layout a layout file, read
 * @param {boolean} [notInPlan] whether the plan's lists do not name its moment
 */
export function madeUpOf(layout, notInPlan = false) {
  const found = new Set();
  if (Array.isArray(layout?.notes) && layout.notes.some((n) => typeof n === 'string' && n.startsWith(FIXTURE_NOTE))) found.add('values');
  eachElement(layout?.elements, (element) => {
    if (typeof element.name === 'string') {
      if (PLACEHOLDER.test(element.name)) found.add('art');
      if (element.name.startsWith(FIELD_STAND_IN)) found.add('field');
    }
    if (element.vars !== null && typeof element.vars === 'object' && Object.values(element.vars).includes(DASH)) found.add('dash');
  });
  if (notInPlan) found.add('plan');
  return Object.keys(MADE_UP).filter((kind) => found.has(kind)).map((kind) => MADE_UP[kind]);
}

/**
 * What a layout file says of a list's place and of the focus (the mapper's row O1743 of OWED rev 144, Dec 6,
 * 2026): an element's `scroll` or `scroll_x` other than nothing (src/ui/layouts.ts, the lists that scroll), an
 * element's `focus` true. Read from the file, never judged from the picture. READ Dec 6, 2026 on main 06f459f6:
 * the page takes neither from the file (src/ui/compose.ts takes a list's place from its caller, `scroll`;
 * src/app/game.ts gives it the app's own; the focus is the app's, src/app/inputs/intents.ts), so a moment
 * whose one difference from another is one of these two draws the other's picture. The walk says of each still
 * what its file holds (`holds`) and, measured, which earlier still of its window and text size it equals byte
 * for byte (`sameAs`): the two together name a moment that shows nothing of its own.
 * SINCE Dec 12, 2026 THE WALK BRINGS A LIST TO THE PLACE ITS FILE ASKS, by the wheel as a player's hand turns it
 * (listAsksOf, placeAsked, bringLists, putBack below; the hand of a real page is tools/lib/game-page.mjs
 * `wheelDoor`), keeps its still, and turns the list back. By a probe of that day on the tree of ceb5ff6b (STATED,
 * no test holds it): opened at such a moment the page stands the list at its top in every window, the World Map
 * apart, which keeps its own place. SINCE THE SAME DAY THE WALK SETS THE FOCUS TOO, by the keys (bringFocus
 * below), and a still whose file holds a focus is kept only with the ring round the control its file names.
 */
export const FILE_HOLDS = Object.freeze({ scroll: 'a list moved', focus: 'a focus' });
export const SCROLL_KEYS = Object.freeze(['scroll', 'scroll_x']);
export const FOCUS_KEY = 'focus';
/**
 * WHERE A FILE'S FOCUS MAY STAND ON A THING THAT TAKES NO PRESS (the lead's ruling tbl249 (4), on the keeper's
 * rows O3470, O3471 and O3472: "the walk reads a focus shown on a marked thing that takes no press as allowed
 * where the layout file marks that element state disabled or where it lies under a prompt, and as a fault
 * everywhere else"). Both are read from the file: the element's own `state`,
 * the word DISABLED (the app's own: src/ui/compose.ts, DEAD_STATE; a test holds the two against each other);
 * and a dim layer, an element whose `dim` is said and not false, as the app takes one (src/ui/compose.ts,
 * src/ui/save-banner.ts isDim), that the file lays after the element and outside it, so over it. PICK, the
 * walk's reading of "under a prompt": any dim layer so laid, whatever its word (true, or the name of a
 * ground). The words the walk says of the two are NO_PRESS_BY's.
 */
export const STATE_KEY = 'state';
export const DISABLED = 'disabled';
export const DIM_KEY = 'dim';
export const NO_PRESS_BY = Object.freeze({ disabled: 'disabled', prompt: 'prompt' });

/** What a layout holds of FILE_HOLDS, in its order. @param {{ elements?: unknown }} layout a layout file, read */
export function fileHoldsOf(layout) {
  const found = new Set();
  eachElement(layout?.elements, (element) => {
    if (SCROLL_KEYS.some((key) => typeof element[key] === 'number' && element[key] !== 0)) found.add('scroll');
    if (element[FOCUS_KEY] === true) found.add('focus');
  });
  return Object.keys(FILE_HOLDS).filter((kind) => found.has(kind)).map((kind) => FILE_HOLDS[kind]);
}

/** What a layout file of the tree holds of FILE_HOLDS (a path from the repo's root). */
export function fileHolds(file) {
  return fileHoldsOf(readJson(file));
}

/**
 * The lists a layout moves, in the file's order: each element whose `scroll` or `scroll_x` is a figure other
 * than nothing, by its name, the key and the figure as the file has it (the layout's own units: the page lays
 * it by the window's scale, src/ui/compose.ts). One line a key: an element that holds both gives two.
 * @param {{ elements?: unknown }} layout a layout file, read
 * @returns {{ name: string, key: string, units: number }[]}
 */
export function listAsksOf(layout) {
  const asks = [];
  eachElement(layout?.elements, (element) => {
    for (const key of SCROLL_KEYS) if (typeof element[key] === 'number' && element[key] !== 0) asks.push({ name: element.name, key, units: element[key] });
  });
  return asks;
}

/** The lists a layout file of the tree moves (a path from the repo's root). */
export function listAsks(file) {
  return listAsksOf(readJson(file));
}

/**
 * How near its asked place a list must stand to be called there, in the canvas's pixels: a bound of this
 * tool, no number of the game (the page keeps a place as a figure of 32 bits and gave 646.00003 for 646).
 */
export const PLACE_NEAR_PX = 1 / 100;

/**
 * Where a file's figure stands a list of the page, in the list's own pixels: the figure by `scale`, the
 * canvas's pixels a unit of the layout (the page's lists stand in the canvas's pixels: src/app/list-boxes.ts),
 * never before the list's top and never past its end, as the page itself would lay it (src/ui/compose.ts: "the
 * file's own place of the list, never past the list's end"). `end` where the file asks more than the list can
 * move, so that the still shows the list's end and its line says so.
 * @param {{ over: number }} list a list as the page names it (window.game.lists())
 * @param {number} units the file's figure, in the layout's units
 * @param {number} scale the canvas's pixels a unit (the door's pxPerUnit())
 */
export function placeAsked(list, units, scale) {
  const asked = units * scale;
  const want = Math.min(list.over, Math.max(0, asked));
  return { want, end: asked > list.over };
}

/** Whether a list stands at a place, within PLACE_NEAR_PX. */
const standsAt = (list, place) => list !== undefined && Math.abs(list.at - place) < PLACE_NEAR_PX;

/**
 * THE LISTS A FILE LEAVES AT REST. A list of the page its layout file gives no figure is drawn by that file at
 * its beginning (src/ui/compose.ts lays `scroll ?? 0`), and the page begins a list at its top on every screen
 * moment BUT ONE KIND: "A place that moves by its file's own word (the World Map of the phones) stays where it
 * stands through the moments of its screen" (src/app/game.ts). So a moment whose file gives the map no figure
 * shows it where the moment opened before it had it. MEASURED on the page on Dec 12, 2026, 4:37 PM MT, the
 * plan's order and no hand: of 435 such lists in the four windows 20 stood elsewhere than their beginning,
 * all of them the map of four moments of the World Map on the two phones; the stills of 3167db4e kept them so.
 * Gives an ask of the hand for each list the page names and the file's asks do not: its beginning.
 * @param {{ name: string }[]} lists the page's lists (the door's lists())
 * @param {{ name: string }[]} asks listAsksOf's
 * @returns {{ name: string, units: number }[]}
 */
export function listRests(lists, asks) {
  const moved = new Set(asks.map((ask) => ask.name));
  return lists.filter((list) => !moved.has(list.name)).map((list) => ({ name: list.name, units: 0 }));
}

/**
 * THE PROOF UNDER THE STILL: the lists of the page that stand ELSEWHERE than their layout file lays them, read
 * after the hand and before the picture is kept: a list the file moves, at its figure by the canvas's pixels a
 * unit and never past its end (placeAsked); every other, at its beginning. The walk fails a still that has
 * one, so that no list is kept at a place its file does not draw, whatever was walked before it and whatever
 * the hand took for the place (until Dec 12, 2026 the hand proved a list against its own figure alone).
 * @param {{ name: string, at: number, over: number }[]} lists the page's lists, read anew
 * @param {{ name: string, units: number }[]} asks listAsksOf's
 * @param {number} scale the canvas's pixels a unit (the door's pxPerUnit())
 * @returns {{ name: string, at: number, to: number }[]}
 */
export function listsAstray(lists, asks, scale) {
  const astray = [];
  for (const list of lists) {
    const ask = asks.find((a) => a.name === list.name);
    const { want } = placeAsked(list, ask === undefined ? 0 : ask.units, scale);
    if (!standsAt(list, want)) astray.push({ name: list.name, at: list.at, to: want });
  }
  return astray;
}

/**
 * Bring the lists a file asks to their places through a door of the page: `lists()` names the page's lists as
 * they stand (name, at, over, axis and the box), `turn(list, by)` turns the wheel over a list by so many of its
 * own pixels, `pxPerUnit()` says the canvas's pixels a unit of the layout. THE HAND ASKS THE DOOR FOR THEM, once
 * a bringing, and hears no figure of its caller: until Dec 12, 2026 the walk handed in the layout's scale, which
 * is the pixels a unit on the computer alone (src/ui/window-rule.ts: pxPerUnit = scale by the window's device
 * scale), and the hand stood a list at a half of its file's place on the iPad and at a third on the phones.
 * The lists are read anew before each turn, and a list that stands where the file asks gets none:
 * windows of one map move together, and one turn brings them all. Gives, in the order asked:
 * `brought` (a turn brought it: name, from, to, and `end` where the file asks more than it can move), `stood`
 * (it stood there with no turn of its own), `absent` (the page names no such list: it is whole in its box, or
 * the screen holds none), `missed` (a turn was made and the list does not stand there: name, the place asked and
 * where it stands). Nothing here knows a browser.
 * @param {{ lists(): Promise<{ name: string, at: number, over: number }[]>, turn(list: object, by: number): Promise<unknown>, pxPerUnit(): Promise<number> }} door
 * @param {{ name: string, units: number }[]} asks listAsksOf's
 */
export async function bringLists(door, asks) {
  const hand = { brought: [], stood: [], absent: [], missed: [] };
  const scale = await door.pxPerUnit();
  if (!(typeof scale === 'number' && scale > 0)) throw new Error(`the page's door says ${String(scale)} for the canvas's pixels a unit: no place of a list can be laid by it`);
  for (const ask of asks) {
    const list = (await door.lists()).find((l) => l.name === ask.name);
    if (list === undefined) { hand.absent.push(ask.name); continue; }
    const { want, end } = placeAsked(list, ask.units, scale);
    const line = { name: ask.name, from: list.at, to: want, ...(end ? { end: true } : {}) };
    if (standsAt(list, want)) { hand.stood.push(line); continue; }
    await door.turn(list, want - list.at);
    const now = (await door.lists()).find((l) => l.name === ask.name);
    if (standsAt(now, want)) hand.brought.push(line);
    else hand.missed.push({ name: ask.name, to: want, at: now === undefined ? null : now.at, from: list.at });
  }
  return hand;
}

/**
 * Turn back what bringLists turned, the last first, each list to where it stood (a list missed too: its turn
 * may have moved it part of the way). Gives the names of the lists that do not stand where they stood: none,
 * where the hand left nothing behind.
 * @param {{ lists(): Promise<{ name: string, at: number }[]>, turn(list: object, by: number): Promise<unknown> }} door
 * @param {{ brought: { name: string, from: number }[], missed: { name: string, from: number }[] }} hand bringLists'
 */
export async function putBack(door, hand) {
  const turned = [...hand.brought, ...hand.missed].reverse();
  for (const line of turned) {
    const list = (await door.lists()).find((l) => l.name === line.name);
    if (list !== undefined && !standsAt(list, line.from)) await door.turn(list, line.from - list.at);
  }
  const after = await door.lists();
  return turned.filter((line) => !standsAt(after.find((l) => l.name === line.name), line.from)).map((line) => line.name);
}

/**
 * What a still's line says of the walk's hand, from bringLists': `lists`, the lists that stood at their file's
 * place under the picture (name, to, `end`); `listsAbsent`, the names the page did not give. Each only where
 * there is one. (A list a turn did not bring has no line: the walk fails that still.)
 */
export function handLine(hand) {
  const there = [...hand.brought, ...hand.stood].map(({ name, to, end }) => ({ name, to, ...(end ? { end: true } : {}) }));
  return { ...(there.length ? { lists: there } : {}), ...(hand.absent.length ? { listsAbsent: [...hand.absent] } : {}) };
}

/**
 * What a still's line says of the lists the hand turned back to their beginning (bringLists' of listRests'):
 * `listsRested`, each by its name and `from`, where it stood: where the moment before had left it, or, of a
 * turn made after the keys brought the focus (`byFocus`), where the page itself had moved it to show the
 * control in focus. Only where a turn was made: a list that stood at its beginning has no word.
 * @param {{ brought: { name: string, from: number }[] }} hand bringLists'
 * @param {boolean} [byFocus] the turn was made after the keys brought the focus
 */
export function restLine(hand, byFocus = false) {
  return hand.brought.length ? { listsRested: hand.brought.map(({ name, from }) => ({ name, from, ...(byFocus ? { byFocus: true } : {}) })) } : {};
}

/** The stills of a walk in which the hand turned a list back to its beginning. */
export function restedCount(stills) {
  return stills.filter((s) => (s.listsRested ?? []).length > 0).length;
}

/**
 * The stills of a walk by what the hand did: those with a list stood at its file's place, and those whose file
 * moves a list the page does not name.
 * @param {{ lists?: unknown[], listsAbsent?: unknown[] }[]} stills
 */
export function handCounts(stills) {
  const count = (key) => stills.filter((s) => (s[key] ?? []).length > 0).length;
  return { brought: count('lists'), absent: count('listsAbsent') };
}

/**
 * THE WALK SETS THE FOCUS (the lead's ruling cap84 of Dec 12, 2026, 2:23 PM MT, the focus half of the mapper's
 * row O1743: "the walk sets the focus as a player does, by the keys, before the still, and takes it back after;
 * a still named for a focus that shows none fails its step; where the page itself draws no mark ... that is a
 * finding for the screens owner and a keeper row"). What follows is the hand's half with no browser in it: the
 * control a file's focus names (focusAsksOf), the keys that bring the page's focus to it and take it back
 * (bringFocus, focusBack, through a door of the page: tools/lib/game-page.mjs `keysDoor`), and whether the
 * still kept shows the ring round it (ringSides, ringShows, over the still's own pixels: pngPixels).
 * READ on the tree of 3167db4e, and MEASURED by three probes of Dec 12, 2026 on its built page (STATED in the
 * capture's record; the tests of tests/capture/walk-holds.test.ts hold the rules, not the probes' figures):
 * the page shows a ring only after a key (src/app/game.ts: the last device), and a key once pressed stays the
 * last device until a pointer is pressed, which the walk never does; so a window's stills whose file holds no
 * focus are all kept before the first key, and those with one after (focusLast).
 */
export const UI_STYLES = 'src/data/ui/styles.json';
/** The role of the data's shapes that takes no press of its own (src/ui/compose.ts, CONTROL_ROLES leaves it out). */
export const NO_PRESS_ROLE = 'toggle';
/** How the app names a card of the hand and a tool of a card (src/ui/compose.ts, controlId). */
const CARD_NAME = 'card ';
const TOOL_NAME = 'tool ';
const TOOL_ID = 'run.card.tool_';
const PAUSE = 'pause';

/** The roles that take a press, as the page has them (src/ui/compose.ts, CONTROL_ROLES): the sizes of the data's first family, one left out. */
export function pressRoles(rulesFile = UI_RULES) {
  const first = Object.values(readJson(rulesFile).shapes ?? {})[0];
  return Object.keys(first?.sizes ?? {}).filter((role) => role !== NO_PRESS_ROLE);
}

/**
 * The id the page presses a control by: the tool's reading of the app's own rule (src/ui/compose.ts,
 * `controlId`; a test holds the two against each other over every element of every layout file of the tree).
 * @param {{ name: string, role?: string, control?: string, text_key?: string }} el an element of a layout file
 * @param {number} cards the cards of the hand that stand before it in the file
 */
export function controlIdOf(el, cards) {
  if (el.control !== undefined) return el.control;
  if (el.role === PAUSE) return PAUSE;
  if (el.name.startsWith(CARD_NAME)) return `card:${cards}`;
  if (el.name.startsWith(TOOL_NAME)) return `${TOOL_ID}${el.name.slice(TOOL_NAME.length)}`;
  if (el.text_key !== undefined) return el.text_key;
  return el.name.toLowerCase().replace(/[^a-z0-9]+/g, '_');
}

/**
 * The controls a layout's focus names, in the file's order: one line for each element whose `focus` is true,
 * by its name and `ids`, the page's ids of the controls it may mean, the likeliest first:
 *   its own, where the element is a control (a role that takes a press);
 *   else those of the controls it holds, in the file's order (a row of the Settings whose slider is the control);
 *   else that of the nearest control that holds it (a plaque's plate);
 *   else none: the file marks a drawn thing that no control holds (a ring laid beside the map's lands).
 * And `noPressBy`, only where the file itself says why its focus may stand on a thing that takes no press
 * (NO_PRESS_BY): `disabled` where the element's own state is DISABLED, else `prompt` where the file lays a dim
 * layer after the element and outside it.
 * @param {{ elements?: unknown }} layout a layout file, read
 * @param {string[]} [roles] pressRoles'
 * @returns {{ name: string, ids: string[], noPressBy?: string }[]}
 */
export function focusAsksOf(layout, roles = pressRoles()) {
  return readPress(layout, roles).asks;
}

/**
 * The controls of a layout, in the file's order, each by its element's name and the id the page presses it by
 * (controlIdOf; a card of the hand by how many stand before it, as src/ui/compose.ts counts them).
 * @param {{ elements?: unknown }} layout a layout file, read
 * @param {string[]} [roles] pressRoles'
 * @returns {{ name: string, id: string }[]}
 */
export function pressIdsOf(layout, roles = pressRoles()) {
  return readPress(layout, roles).controls;
}

/** One reading of a layout for both: its controls, and what its focus names. */
function readPress(layout, roles) {
  const asks = [];
  const controls = [];
  let cards = 0;
  // The file's order of drawing: each element by its place, a focus element by its own and by its last child's.
  let place = 0;
  const dims = [];
  const spans = new Map();
  const within = (elements, above) => {
    const held = [];
    for (const el of Array.isArray(elements) ? elements : []) {
      if (el === null || typeof el !== 'object' || typeof el.name !== 'string') continue;
      const id = typeof el.role === 'string' && roles.includes(el.role) ? controlIdOf(el, cards) : null;
      if (id !== null) controls.push({ name: el.name, id });
      if (id !== null && el.name.startsWith(CARD_NAME)) cards += 1;
      const ask = el[FOCUS_KEY] === true ? { name: el.name, ids: [] } : null;
      if (ask !== null) asks.push(ask);
      place += 1;
      if (el[DIM_KEY] !== undefined && el[DIM_KEY] !== false) dims.push(place);
      const below = within(el.children, id ?? above);
      if (ask !== null) ask.ids = id !== null ? [id] : below.length ? below : above !== null ? [above] : [];
      if (ask !== null) spans.set(ask, { last: place, disabled: el[STATE_KEY] === DISABLED });
      if (id !== null) held.push(id);
      held.push(...below);
    }
    return held;
  };
  within(layout?.elements, null);
  for (const ask of asks) {
    const { last, disabled } = spans.get(ask);
    if (disabled) ask.noPressBy = NO_PRESS_BY.disabled;
    else if (dims.some((dim) => dim > last)) ask.noPressBy = NO_PRESS_BY.prompt;
  }
  return { asks, controls };
}

/** The controls the focus of a layout file of the tree names (a path from the repo's root). */
export function focusAsks(file, roles = pressRoles()) {
  return focusAsksOf(readJson(file), roles);
}

/** The keys of the hand: the two that step the focus (src/app/inputs/keyboard.ts), and one that steps nothing and tells the page a key was pressed. */
export const FOCUS_KEYS = Object.freeze({ on: 'Tab', back: 'Shift+Tab', wake: 'Shift' });

/** Whether the page's focus stands on a control named by an id: the id itself, or one of its ends (a stepper is pressed by `<id>:<end>`). */
export const focusOn = (now, id) => typeof now === 'string' && (now === id || now.startsWith(`${id}:`));

/**
 * Bring the page's focus to the control a file's focus names, by the keys, through a door of the page:
 * `focus()` the id the page's focus stands on (null while no key was the last device), `press(key)` one key
 * pressed and let go, `controls()` the page's controls ({ id, enabled }), `placed(id)` what the page says of a
 * control's place ({ unseen }, or null). In order:
 *   the file's focus elements are parted: `target`, the first id of an element that the page has as a control
 *   which takes a press or which it calls unseen (a list hides it: the keys may still come to it); `under`, the
 *   elements whose controls take no press now or are no control of the page, each with `by`, the file's own
 *   word of why it may be so (the ask's `noPressBy`: its state disabled, or a prompt laid over it); `marks`,
 *   the elements that name no control at all;
 *   an element under whose file says neither is a FAULT (the lead's ruling tbl249 (4): allowed where the
 *   layout file marks that element state disabled or where it lies under a prompt, a fault everywhere else);
 *   a page with no focus yet is told of a key (FOCUS_KEYS.wake), once;
 *   where the file names no control the keys may come to (marks, or things that take no press as the file
 *   allows) the focus is the page's own and no key steps it (`byPage`);
 *   else the focus is stepped on while it moves to a control it has not stood on, until it stands on the
 *   target; if it does not, those steps are taken back and it is stepped the other way the same way.
 * Gives the hand: { target, own (where the focus stood before a step), way (the keys that moved it, in order),
 * under, marks, byPage } and `fault`, a sentence, where the focus could not be brought (then every step is
 * taken back before it returns): the file's focus stands on a thing that takes no press and the file says
 * neither why, more than one element may have the focus, the page has no focus after a key, or the keys do
 * not come to the target. Nothing here knows a browser.
 * @param {{ focus(): Promise<string | null>, press(key: string): Promise<unknown>, controls(): Promise<{ id: string, enabled: boolean }[]>, placed(id: string): Promise<{ unseen?: boolean } | null> }} door
 * @param {{ name: string, ids: string[], noPressBy?: string }[]} asks focusAsksOf's
 */
export async function bringFocus(door, asks) {
  const hand = { target: null, own: null, way: [], under: [], marks: [], byPage: false };
  const controls = await door.controls();
  const may = [];
  for (const ask of asks) {
    if (ask.ids.length === 0) { hand.marks.push(ask.name); continue; }
    let found = null;
    for (const id of ask.ids) {
      const mine = controls.filter((c) => focusOn(c.id, id));
      if (mine.some((c) => c.enabled)) { found = id; break; }
      if (mine.length && (await door.placed(mine[0].id))?.unseen === true) { found = id; break; }
    }
    if (found !== null) may.push(found);
    else hand.under.push({ name: ask.name, id: ask.ids[0], control: controls.some((c) => ask.ids.some((id) => focusOn(c.id, id))), ...(ask.noPressBy === undefined ? {} : { by: ask.noPressBy }) });
  }
  const barred = hand.under.filter((u) => u.by === undefined);
  if (barred.length) return { ...hand, fault: `its file's focus stands on a thing that takes no press, which the file neither marks disabled nor lays under a prompt: ${barred.map((u) => `"${u.name}" (${u.id}) ${u.control ? 'takes no press on the page' : 'is no control of the page'}`).join(', ')}` };
  if (may.length > 1) return { ...hand, fault: `more than one of its file's focus elements may have the focus (${may.join(', ')}): the page has one` };
  if (await door.focus() === null) await door.press(FOCUS_KEYS.wake);
  hand.own = await door.focus();
  if (hand.own === null) return { ...hand, fault: 'the page has no control in focus after a key' };
  if (may.length === 0) return { ...hand, target: hand.own, byPage: true };
  const target = may[0];
  let on = hand.own;
  // One way: step while the focus moves to a control it has not stood on; back again if it did not come.
  const go = async (key, undo) => {
    const stood = [on];
    const moved = [];
    while (!focusOn(on, target) && moved.length <= controls.length) {
      await door.press(key);
      const now = await door.focus();
      if (now === on) break;
      moved.push(key);
      on = now;
      if (stood.includes(now)) break;
      stood.push(now);
    }
    if (focusOn(on, target)) return moved;
    for (let k = 0; k < moved.length; k++) await door.press(undo);
    on = await door.focus();
    return null;
  };
  const way = focusOn(on, target) ? [] : (await go(FOCUS_KEYS.on, FOCUS_KEYS.back)) ?? (await go(FOCUS_KEYS.back, FOCUS_KEYS.on));
  if (way === null) return { ...hand, fault: `the keys do not bring the focus to "${target}", the control its file's focus names (the page's own focus is ${hand.own})` };
  return { ...hand, target, way };
}

/**
 * Take back what bringFocus pressed: each step that moved the focus, the last first, by the key of the other
 * way. Gives where the focus stands after, and `back`: whether that is where it stood before the first step.
 * (MEASURED by the probe of Dec 12, 2026: opened by the walk, a moment of the Settings may stand its own focus
 * on a tab of the rail that no key comes to again; the steps taken back then end on the rail's one stop.)
 * @param {{ focus(): Promise<string | null>, press(key: string): Promise<unknown> }} door
 * @param {{ own: string | null, way: string[] }} hand bringFocus's
 */
export async function focusBack(door, hand) {
  for (const key of [...hand.way].reverse()) await door.press(key === FOCUS_KEYS.on ? FOCUS_KEYS.back : FOCUS_KEYS.on);
  const at = await door.focus();
  return { at, back: at === hand.own };
}

/** One pixel more round the ring's lines, for the soft edge the page draws them with: a bound of this tool, no number of the game. */
export const RING_SOFT_PX = 1;

/**
 * The ring of the focus as the data has it (src/data/ui/styles.json, `focus_ring`): its gold as three bytes, and
 * `reach`, how far outside a control's drawn box its lines lie, in the picture's pixels: the style's offset,
 * the gold line and the dark line past it, by the window's pixels a unit (src/app/focus-ring.ts, ringAt;
 * src/ui/paint.ts, ringLines), and RING_SOFT_PX.
 * @param {number} pxPerUnit the page's layout: its scale by the window's device scale
 */
export function ringOf(pxPerUnit, stylesFile = UI_STYLES) {
  const ring = readJson(stylesFile).focus_ring;
  const gold = [ring.gold.slice(1, 3), ring.gold.slice(3, 5), ring.gold.slice(5, 7)].map((pair) => parseInt(pair, 16));
  return { gold, reach: Math.ceil((ring.offset + ring.gold_w + ring.dark_w) * pxPerUnit) + RING_SOFT_PX };
}

/**
 * How many pixels of a picture are the ring's gold on each of the four sides of the band round a box: above
 * it, below it, left of it, right of it (the corners with the sides above and below), no further out than
 * `reach` and never inside the box. A ring that shows whole has gold on all four (ringShows); one that a
 * list's edge or the window cuts has none on a side.
 * @param {{ width: number, height: number, data: Uint8Array }} picture pngPixels' (four bytes a pixel)
 * @param {{ x: number, y: number, width: number, height: number }} box the control's drawn box, in the picture's pixels
 * @param {{ gold: number[], reach: number }} ring ringOf's
 */
export function ringSides(picture, box, ring) {
  const sides = { top: 0, bottom: 0, left: 0, right: 0 };
  const [x0, y0] = [Math.max(0, Math.floor(box.x) - ring.reach), Math.max(0, Math.floor(box.y) - ring.reach)];
  const [x1, y1] = [Math.min(picture.width, Math.ceil(box.x + box.width) + ring.reach), Math.min(picture.height, Math.ceil(box.y + box.height) + ring.reach)];
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const above = y < box.y;
      const below = y >= box.y + box.height;
      if (!above && !below && x >= box.x && x < box.x + box.width) continue;
      const i = (y * picture.width + x) * 4;
      if (picture.data[i] !== ring.gold[0] || picture.data[i + 1] !== ring.gold[1] || picture.data[i + 2] !== ring.gold[2]) continue;
      sides[above ? 'top' : below ? 'bottom' : x < box.x ? 'left' : 'right'] += 1;
    }
  }
  return sides;
}

/** Whether a ring shows whole round a box: its gold on all four sides (ringSides'). */
export const ringShows = (sides) => Object.values(sides).every((n) => n > 0);

/**
 * What a still's line says of the focus, from bringFocus' hand and focusBack's word: `focus`, the control the
 * ring stands round under the picture, the keys that brought it there (`keys`, none where the page's own focus
 * stood on it) and `byPage` where the file names no control the keys may come to and the focus is the page's own; `focusUnder`, the
 * file's focus elements whose control takes no press under the picture, as the file allows (the page's own
 * focus may stand on one: the caption says which bears the ring);
 * `focusMarks`, those that name no control; `focusLeft`, where the focus stands after the keys were taken back,
 * where that is not where it stood before them.
 */
export function focusLine(hand, after) {
  return {
    focus: { id: hand.target, keys: [...hand.way], ...(hand.byPage ? { byPage: true } : {}) },
    ...(hand.under.length ? { focusUnder: hand.under.map((u) => u.id) } : {}),
    ...(hand.marks.length ? { focusMarks: [...hand.marks] } : {}),
    ...(after.back ? {} : { focusLeft: after.at }),
  };
}

/**
 * The stills of a walk by what the focus' hand did: those kept with the ring round their file's control
 * (`set`); of them those the keys stepped to (`stepped`), those where the focus is the page's own because the
 * file names no control the keys may come to (`byPage`), those with a focus element under that takes no press (`under`), and those
 * where the focus did not stand after as before (`left`).
 * @param {{ focus?: { keys: string[], byPage?: boolean }, focusUnder?: string[], focusLeft?: string | null }[]} stills
 */
export function focusCounts(stills) {
  const set = stills.filter((s) => s.focus !== undefined);
  return { set: set.length, stepped: set.filter((s) => s.focus.keys.length > 0).length, byPage: set.filter((s) => s.focus.byPage === true).length, under: set.filter((s) => (s.focusUnder ?? []).length > 0).length, left: set.filter((s) => 'focusLeft' in s).length };
}

/**
 * The order a window's stills are kept in: those whose layout file holds no focus first, then those whose
 * file holds one, each lot in the plan's order (the page shows a ring from the first key on and the walk
 * presses no pointer to end it). Gives the places of the plan's steps, in the order they are walked.
 * @param {boolean[]} holdsFocus for each step of the plan, whether its layout file holds a focus
 */
export function focusLast(holdsFocus) {
  const places = holdsFocus.map((_, i) => i);
  return [...places.filter((i) => !holdsFocus[i]), ...places.filter((i) => holdsFocus[i])];
}

/**
 * Whether two layout files of the tree hold the same `elements`, all a still is drawn from: the notes beside
 * them (`screen`, `ref`, `proposals`) may differ. Two such moments are one layout under two names.
 */
export function sameElements(fileA, fileB) {
  return JSON.stringify(readJson(fileA).elements) === JSON.stringify(readJson(fileB).elements);
}

/**
 * The stills of a window that equal an earlier one, said in the plan's order whatever order they were kept in
 * (focusLast keeps a window's stills in two lots): for each still, by its place in the list given, the first
 * still before it of its text size with its bytes' hash (`sameAs`), or nothing. The earlier one is earlier in
 * the plan, as a reader of the record meets them.
 * @param {{ file: string, textPct: number, sha256: string }[]} stills a window's stills, in the plan's order
 * @returns {(string | undefined)[]}
 */
export function sameAsOf(stills) {
  const seen = new Map();
  return stills.map((s) => {
    const key = `${s.textPct}/${s.sha256}`;
    const first = seen.get(key);
    if (first === undefined) seen.set(key, s.file);
    return first;
  });
}

/**
 * The stills of a walk that equal another byte for byte, counted: all of them; of them those whose own file
 * holds each of FILE_HOLDS; then the three kinds they part into, each still in one: `oneLayout`, its file's
 * elements are the equal still's (sameElements: one layout under two names, nothing to show apart);
 * `nothingOfItsOwn`, of the rest those where the still or the earlier still it equals holds one of FILE_HOLDS
 * (two moments one of which moves a list or sets the focus, one picture: the mapper's row O1743);
 * `noCauseRead`, the rest, whose files differ in something else the page draws alike. Beside, how many stills'
 * files hold each. A still is named by `still` (a line of the record's flat list) or by `file`.
 * @param {{ still?: string, file?: string, sameAs?: string, holds?: string[], oneLayout?: boolean }[]} stills
 */
export function sameAsCounts(stills) {
  const same = stills.filter((s) => typeof s.sameAs === 'string');
  const count = (list) => Object.fromEntries(Object.values(FILE_HOLDS).map((kind) => [kind, list.filter((s) => (s.holds ?? []).includes(kind)).length]));
  const byName = new Map(stills.map((s) => [s.still ?? s.file, s]));
  const oneLayout = same.filter((s) => s.oneLayout === true);
  const apart = same.filter((s) => s.oneLayout !== true);
  const nothingOfItsOwn = apart.filter((s) => (s.holds ?? []).length > 0 || (byName.get(s.sameAs)?.holds ?? []).length > 0).length;
  return { stills: same.length, ofThemHolding: count(same), oneLayout: oneLayout.length, nothingOfItsOwn, noCauseRead: apart.length - nothingOfItsOwn, holding: count(stills) };
}

/** The made-up kinds of a layout file of the tree (a path from the repo's root). */
export function madeUpKinds(file, notInPlan = false) {
  return madeUpOf(readJson(file), notInPlan);
}

/**
 * The one word over all the stills of a walk, from what the page said of each (`fixed`: whether the screen
 * stood as a fixed moment, src/app/core.ts, when its picture was kept). No still of a walk is a ride: the
 * walk opens a screen from outside and never steps a run.
 * @param {{ screen: string, moment: string, fixed?: boolean | null }[]} stills
 */
export function stillsWord(stills) {
  const live = [...new Set(stills.filter((s) => s.fixed === false).map((s) => `${s.screen}/${s.moment}`))];
  const unknown = stills.filter((s) => s.fixed !== true && s.fixed !== false).length;
  if (stills.length > 0 && live.length === 0 && unknown === 0) return 'every still of the walk is a fixed moment, no ride';
  const fixed = stills.filter((s) => s.fixed === true).length;
  return `no still of the walk is a ride: ${fixed} of ${stills.length} are fixed moments${live.length ? `; laid as the game lays them, with no run: ${live.join(', ')}` : ''}${unknown ? `; ${unknown} the page did not say` : ''}`;
}

/** How many stills hold each made-up kind, and how many hold none. */
export function madeUpCounts(stills) {
  const kinds = Object.fromEntries(Object.values(MADE_UP).map((kind) => [kind, stills.filter((s) => (s.madeUp ?? []).includes(kind)).length]));
  return { kinds, none: stills.filter((s) => (s.madeUp ?? []).length === 0).length };
}

/** The counts of a composed list, for a line of print. */
export function composedCounts(composed) {
  return {
    screens: composed.screens.length,
    moments: composed.screens.reduce((n, s) => n + s.moments.length, 0),
    files: composed.screens.reduce((n, s) => n + s.moments.reduce((m, mo) => m + Object.values(mo.families).reduce((k, sizes) => k + sizes.length, 0), 0), 0),
  };
}
