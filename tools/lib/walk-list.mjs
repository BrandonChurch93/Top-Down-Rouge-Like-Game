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
 * apart, which keeps its own place. The focus stays the app's: a moment whose one difference is a focus still
 * shows nothing of its own.
 */
export const FILE_HOLDS = Object.freeze({ scroll: 'a list moved', focus: 'a focus' });
export const SCROLL_KEYS = Object.freeze(['scroll', 'scroll_x']);
export const FOCUS_KEY = 'focus';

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
 * Where a file's figure stands a list of the page, in the list's own pixels: the figure by the window's scale,
 * never before the list's top and never past its end, as the page itself would lay it (src/ui/compose.ts: "the
 * file's own place of the list, never past the list's end"). `end` where the file asks more than the list can
 * move, so that the still shows the list's end and its line says so.
 * @param {{ over: number }} list a list as the page names it (window.game.lists())
 */
export function placeAsked(list, units, scale) {
  const asked = units * scale;
  const want = Math.min(list.over, Math.max(0, asked));
  return { want, end: asked > list.over };
}

/** Whether a list stands at a place, within PLACE_NEAR_PX. */
const standsAt = (list, place) => list !== undefined && Math.abs(list.at - place) < PLACE_NEAR_PX;

/**
 * Bring the lists a file asks to their places through a door of the page: `lists()` names the page's lists as
 * they stand (name, at, over, axis and the box), `turn(list, by)` turns the wheel over a list by so many of its
 * own pixels. The lists are read anew before each turn, and a list that stands where the file asks gets none:
 * windows of one map move together, and one turn brings them all. Gives, in the order asked:
 * `brought` (a turn brought it: name, from, to, and `end` where the file asks more than it can move), `stood`
 * (it stood there with no turn of its own), `absent` (the page names no such list: it is whole in its box, or
 * the screen holds none), `missed` (a turn was made and the list does not stand there: name, the place asked and
 * where it stands). Nothing here knows a browser.
 * @param {{ lists(): Promise<{ name: string, at: number, over: number }[]>, turn(list: object, by: number): Promise<unknown> }} door
 * @param {{ name: string, units: number }[]} asks listAsksOf's
 * @param {number} scale the window's scale (the page's layout())
 */
export async function bringLists(door, asks, scale) {
  const hand = { brought: [], stood: [], absent: [], missed: [] };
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
 * The stills of a walk by what the hand did: those with a list stood at its file's place, and those whose file
 * moves a list the page does not name.
 * @param {{ lists?: unknown[], listsAbsent?: unknown[] }[]} stills
 */
export function handCounts(stills) {
  const count = (key) => stills.filter((s) => (s[key] ?? []).length > 0).length;
  return { brought: count('lists'), absent: count('listsAbsent') };
}

/**
 * Whether two layout files of the tree hold the same `elements`, all a still is drawn from: the notes beside
 * them (`screen`, `ref`, `proposals`) may differ. Two such moments are one layout under two names.
 */
export function sameElements(fileA, fileB) {
  return JSON.stringify(readJson(fileA).elements) === JSON.stringify(readJson(fileB).elements);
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
