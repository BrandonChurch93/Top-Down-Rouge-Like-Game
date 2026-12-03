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

/** The counts of a composed list, for a line of print. */
export function composedCounts(composed) {
  return {
    screens: composed.screens.length,
    moments: composed.screens.reduce((n, s) => n + s.moments.length, 0),
    files: composed.screens.reduce((n, s) => n + s.moments.reduce((m, mo) => m + Object.values(mo.families).reduce((k, sizes) => k + sizes.length, 0), 0), 0),
  };
}
