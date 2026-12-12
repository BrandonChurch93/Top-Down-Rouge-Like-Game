// The views of the judged list, read (tools/views.mjs), with no browser in it. A unit is judged on fixed
// stills and one fixed clip (kit/07-QUALITY-BAR.md l.97); the Builder sets each view under the unit in
// config/showcase.json (`units.<id>.views`) and commits the replay they come from. This file reads a unit's
// views by name, says what is not set yet, finds each view's replay and turns its second into a step.
//
// No number of the game is typed here: the step rate is the data's, the windows are config/showcase.json's.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { relative } from 'node:path';
import { at, readJson } from '../lib.mjs';
import { windowsOf } from '../../src/core/config.mjs';
import { REPLAY_DIR } from './replay-run.mjs';

export const CONFIG = 'config/showcase.json';
/** The view that is a clip, by its name in `views`; every other view is a still. */
export const CLIP = 'clip';
export const kindOf = (name) => (name === CLIP ? 'clip' : 'still');

/**
 * The words a still of a ride may ask of its list (`scroll`): turned to its end as a player's wheel turns it
 * (tools/lib/game-page.mjs, turnToEnd; the lead's row for T53, Dec 6, 2026, 8:51 AM MT).
 */
export const SCROLLS = ['end'];

/**
 * How near a replay's own view (RunStart.view, the camera's rectangle) must lie to a window's shape to be
 * that window's, as a share of the window's width over its height.
 * PICK (kit/07-QUALITY-BAR.md l.97 names a view's window and replay and not how the two are held together;
 * a measure of this tool, no number of the game): one part in a hundred. The four windows lie far wider apart.
 */
export const SHAPE_NEAR = 1 / 100;

/**
 * The views of a unit as the config holds them: [{ name, kind, view }], in the config's order.
 * Throws when there is no such unit or it has no views at all.
 * @param {string} unit
 * @param {object} [cfg]
 */
export function unitViews(unit, cfg = readJson(CONFIG)) {
  const units = cfg.units ?? {};
  if (!Object.hasOwn(units, unit)) throw new Error(`There is no unit "${unit}" in ${CONFIG}. The units are: ${Object.keys(units).join(', ')}.`);
  return viewsOf(units[unit].views, `units.${unit}.views of ${CONFIG}`);
}

/** The same from a `views` object of any place (a file given to --views). */
export function viewsOf(views, where) {
  if (views === null || typeof views !== 'object' || Array.isArray(views) || Object.keys(views).length === 0) throw new Error(`${where} holds no view.`);
  return Object.entries(views).map(([name, view]) => ({ name, kind: kindOf(name), view }));
}

const isNumber = (v) => typeof v === 'number' && Number.isFinite(v);

/**
 * The routes a clip may ride through the menus into a level: names of the play proof's routes
 * (tools/playproof.mjs, SEAM.routes; held to them by tests/capture/clip-route.test.ts).
 * PICK (kit/07-QUALITY-BAR.md's table asks of the menus "from Main through the World map and the Land view
 * into a level", and names no way to make it): the returning route, the one that passes those screens.
 */
export const CLIP_ROUTES = ['returning'];

/**
 * The routes a road to a screen's still may begin on: names of the play proof's routes (tools/playproof.mjs,
 * SEAM.routes; held to them by tests/capture/view-road.test.ts), the Title of a first launch and the Title of a
 * save. The app lays the Title live for both (src/app/core.ts, openScreen), so a road begins where a player does.
 */
export const ROAD_ROUTES = ['first', 'returning'];

/**
 * A ROAD OF A SAVE THAT HAS RIDDEN (the lead's word of Dec 9, 2026, 1:51 PM MT: "The five stills are of a save
 * that has ridden, made by riding on the page itself"). A road may name `ridden`, the path of a stored ride. The
 * save is then made on the game's own page before the still's page is opened (tools/views.mjs, rideOnPage,
 * riddenSave): the ride is begun on the route RIDE_ROUTE, the Title of a first launch, by the press a player
 * makes there, and ridden with the file's inputs to the file's end. The still's road begins on RIDDEN_ROUTE,
 * the Title a page that holds a save stands on by itself. Both are names of the play proof's routes.
 */
export const RIDE_ROUTE = 'first';
export const RIDDEN_ROUTE = 'returning';

/**
 * HOW THE RIDE OF A ROAD'S SAVE MAY BE LEFT (the mapper's row O2409; the lead's R59 of Dec 9, 2026, 5:12 PM MT:
 * "a ride left midway by Save and leave", for the still of Main's Resume card). A ridden road may say `left`, a
 * word of this list. `midway`: the stored ride is ridden on the page to the half of its file's steps, with the
 * file's inputs before that step and no other, and left there as a player leaves a ride, by three presses of
 * the window's device on the controls the page shows: Pause, Leave, Save and leave (tools/views.mjs, LEFT_AT,
 * rideOnPage). What the page keeps then is a save with a ride kept in it.
 * PICK (R59 says "the three rides are the capture builders to make and store"; the app's Save and leave tells
 * the rules nothing, src/app/core.ts saveAndLeave, so a ride left is a stored ride's first part and three
 * presses of the page): NO NEW FILE IS STORED for it; the ride left is a stored ride of the judged set, named
 * by the road as every ridden road names its ride, and the config says where it is left by this word and by
 * no number. To undo: store the tape the page holds at the Pause as a ride of its own and name it in `ridden`.
 */
export const ROAD_LEFT = ['midway'];

/**
 * What the `road` of a view lacks: a list of words, empty when it is whole. A road is { route, presses }: a
 * route of ROAD_ROUTES and the names of the controls pressed after the route's first screen, in their order
 * (none where that screen is the view's own). It may name `ridden` as well, the path of a stored ride (see
 * RIDDEN_ROUTE): its route is then the route a save is met on. A road that names a ride may say `left`, how
 * the ride is left before its end (ROAD_LEFT); with no such word the ride is ridden to its end.
 */
export function roadLacks(road) {
  if (road === null || typeof road !== 'object' || Array.isArray(road)) return ['road as { route, presses } (the route it begins on and the controls pressed after its first screen)'];
  const lacks = [];
  if (!ROAD_ROUTES.includes(road.route)) lacks.push(`a route of the road's list (it names "${String(road.route)}"; the routes are ${ROAD_ROUTES.join(', ')})`);
  if (!Array.isArray(road.presses) || road.presses.some((p) => typeof p !== 'string' || p === '')) lacks.push('presses as a list of controls\' names (an empty list where the route\'s first screen is the view\'s)');
  if (road.ridden !== undefined) {
    if (typeof road.ridden !== 'string' || road.ridden === '') lacks.push('ridden as the path of a stored ride (the ride the save is made by on the page)');
    else if (ROAD_ROUTES.includes(road.route) && road.route !== RIDDEN_ROUTE) lacks.push(`the route ${RIDDEN_ROUTE} (a page that holds a save stands on that route's first screen; the road names "${road.route}")`);
  }
  if (road.left !== undefined) {
    if (!ROAD_LEFT.includes(road.left)) lacks.push(`left as a word of the list (it names "${String(road.left)}"; the ways a ride is left are ${ROAD_LEFT.join(', ')})`);
    else if (road.ridden === undefined) lacks.push(`ridden (the road says its ride is left ${road.left} and names no ride)`);
  }
  return lacks;
}

/**
 * The second of its level that a clip of a route first shows: the level's first, since the route enters the
 * level at its first step (tools/views.mjs, routeSource).
 * PICK (kit/07-QUALITY-BAR.md l.97: "The Builder sets the seed, the level, the second and the window of every
 * view"; its table gives the menus' clip no level and no second, and the gate's reader, tools/lib/gate2.mjs
 * viewStands, holds a view with a seed and no level or second as set in part, a fault at every gate): a clip
 * of a route names the level its route enters and this second of it. To undo: take `level` and `second` out
 * of the route's branch of viewLacks and out of the set (tools/judged.mjs, viewsSet).
 */
export const ROUTE_LEVEL_SECOND = 0;

/**
 * What a view lacks before a file can be written of it: a list of words, empty when it is whole.
 * A view of a run needs its window, seed, level and second; a clip its length and its replay as well.
 * PICK (kit/07-QUALITY-BAR.md l.97 gives a view a seed, a level, a second and a window; its table, l.99 on,
 * holds views that are no moment of a run: "wide screen: Main", "iPad: the Stable with a mount shown"): a
 * view may name a `screen` (a folder of src/ui/layouts/) and a `moment` of it in the place of seed, level
 * and second; it is then opened as the walk opens it: from outside at a fixed moment, laid as the planning's
 * composed file stands, a look no player meets. A view of a screen may name a `road` as well (ROAD_ROUTES,
 * roadLacks; the mapper's row O2324): it is then the screen as a player meets it, reached from the route's
 * first screen by the presses the road names (tools/views.mjs, roadWalk), and `screen` and `moment` are where
 * the road must end. A view of a screen with no road may say `composed`: words of why it is kept at its
 * composed look and what save would show it (the lead's word of Dec 9, 2026, 1:51 PM MT: "that view keeps its
 * composed look, marked composed in its record"); its record and its line carry them.
 * A clip is of a run, or of a `route` (CLIP_ROUTES): the
 * built page pressed on through the menus into a level, which needs its window, its route, its seed (of the
 * run the route begins), its length, the level its route enters and the second of that level it first shows
 * (ROUTE_LEVEL_SECOND), and names no replay of its own.
 * A clip of a route may name a `ride`: the path of a replay by whose tape its level is ridden (tools/views.mjs,
 * routeSource); with none, nothing is steered in the level.
 * @param {{ name: string, kind: string, view: object | null }} entry
 * @param {string[]} windows the names of the config's windows
 */
export function viewLacks(entry, windows) {
  const { kind, view } = entry;
  if (view === null || typeof view !== 'object') return ['the whole view (it is null)'];
  const lacks = [];
  if (typeof view.window !== 'string') lacks.push('window');
  else if (!windows.includes(view.window)) lacks.push(`a window of the config (it names "${view.window}"; the windows are ${windows.join(', ')})`);
  // A list turned (`scroll`) and a place some calls of the loop after the ride's end (`afterEnd`) are of a still
  // of a ride, and never both: a view that asks either otherwise is not whole.
  const ofARide = kind === 'still' && typeof view.screen !== 'string';
  const notOfARide = kind === 'clip' ? 'a clip is the ride as it runs' : 'a screen opened at a fixed moment is laid as its file stands';
  if (view.scroll !== undefined) {
    if (!ofARide) lacks.push(`no scroll (a list turned is of a still of a ride: ${notOfARide})`);
    else if (!SCROLLS.includes(view.scroll)) lacks.push(`a word of scroll (it names "${String(view.scroll)}"; the words are ${SCROLLS.join(', ')})`);
  }
  if (view.afterEnd !== undefined) {
    if (!ofARide) lacks.push(`no afterEnd (calls after the end are of a still of a ride: ${notOfARide})`);
    else if (!Number.isInteger(view.afterEnd) || view.afterEnd < 0) lacks.push('afterEnd as a whole number of calls, none or more');
    else if (view.scroll !== undefined) lacks.push('afterEnd or scroll, not both (in the death moment no list stands to be turned)');
  }
  if (view.composed !== undefined) {
    if (kind !== 'still' || typeof view.screen !== 'string') lacks.push('no composed (a composed look is of a screen\'s still)');
    else if (typeof view.composed !== 'string' || view.composed === '') lacks.push('composed as words: why the screen is kept at its composed look and what save would show it');
    else if (view.road !== undefined) lacks.push('composed or a road, not both (a screen reached by a road is as a player meets it)');
  }
  if (kind === 'still' && typeof view.screen === 'string') {
    if (view.moment !== undefined && typeof view.moment !== 'string') lacks.push('moment as a word');
    if (view.road !== undefined) lacks.push(...roadLacks(view.road));
    return lacks;
  }
  if (view.road !== undefined) lacks.push(`no road (a road of presses ends on a screen of the menus: ${kind === 'clip' ? 'a clip through the menus names a route' : 'a still of a ride is a moment of its replay'})`);
  if (view.route !== undefined) {
    if (kind !== 'clip') { lacks.push('no route (a route through the menus is of a clip)'); return lacks; }
    if (!CLIP_ROUTES.includes(view.route)) lacks.push(`a route of the list (it names "${String(view.route)}"; the routes are ${CLIP_ROUTES.join(', ')})`);
    if (!Number.isInteger(view.seed)) lacks.push('seed');
    if (typeof view.level !== 'string') lacks.push('level');
    if (!isNumber(view.second)) lacks.push('second');
    else if (view.second !== ROUTE_LEVEL_SECOND) lacks.push(`second ${ROUTE_LEVEL_SECOND} (a clip of a route shows the level it enters from that level's first step; it names ${view.second})`);
    if (!isNumber(view.lengthSeconds) || !(view.lengthSeconds > 0)) lacks.push('lengthSeconds');
    if (view.replay !== undefined && view.replay !== null) lacks.push('no replay (a clip of a route begins at the route\'s first screen and enters the level the app opens)');
    if (view.ride !== undefined && view.ride !== null && typeof view.ride !== 'string') lacks.push('ride as the path of a replay (the ride its level is ridden by), or none');
    return lacks;
  }
  if (view.ride !== undefined && view.ride !== null) lacks.push('no ride (a ride steers the level of a clip of a route; a view of a replay is its replay as it runs)');
  if (!Number.isInteger(view.seed)) lacks.push('seed');
  if (typeof view.level !== 'string') lacks.push('level');
  if (!isNumber(view.second) || view.second < 0) lacks.push('second');
  if (kind === 'clip') {
    if (!isNumber(view.lengthSeconds) || !(view.lengthSeconds > 0)) lacks.push('lengthSeconds');
    if (typeof view.replay !== 'string') lacks.push('replay');
  }
  return lacks;
}

/** The replay files a view may come from when it names none: every file of replays/, read. A file that is no replay is left out. */
export function committedReplayFiles(dir = REPLAY_DIR) {
  if (!existsSync(at(dir))) return [];
  const out = [];
  for (const name of readdirSync(at(dir)).filter((n) => n.endsWith('.json')).sort()) {
    try {
      const replay = JSON.parse(readFileSync(at(dir, name), 'utf8'));
      if (replay && typeof replay === 'object' && replay.start && Array.isArray(replay.inputs)) out.push({ path: `${dir}/${name}`, replay });
    } catch { /* no JSON: no replay */ }
  }
  return out;
}

/** Whether a replay was recorded in a window of this shape: its own view against the window's width over its height. */
export function replayFitsWindow(replay, window) {
  const view = replay?.start?.view;
  if (!view || !(view.w > 0) || !(view.h > 0)) return false;
  const shape = window.width / window.height;
  return Math.abs(view.w / view.h - shape) <= shape * SHAPE_NEAR;
}

/**
 * The replay a view of a run comes from: the one it names (`replay`, a path from the repo's root or a name
 * under replays/); else the unit's clip's, when the clip has the view's seed and level; else the one file of
 * replays/ with the view's seed and level that was recorded in the view's window.
 * PICK (kit/07-QUALITY-BAR.md l.97: the Builder "commits the replay they come from"; a still of the config
 * has no `replay` field of its own): the three steps above, in that order; none found, or more than one, is
 * a fault that names them and is never settled by a guess.
 * Gives { path, replay }. Throws with the reason.
 */
export function replayOfView(entry, clip, window, files = committedReplayFiles()) {
  const { view } = entry;
  const named = typeof view.replay === 'string' ? view.replay : (clip && clip.view && typeof clip.view.replay === 'string' && clip.view.seed === view.seed && clip.view.level === view.level ? clip.view.replay : null);
  if (named !== null) {
    const tried = [named, `${REPLAY_DIR}/${named}`, `${REPLAY_DIR}/${named}.json`];
    const path = tried.find((p) => existsSync(at(p)));
    if (!path) throw new Error(`there is no replay file "${named}" (looked for ${tried.join(', ')})`);
    return checked({ path: relative(at('.'), at(path)), replay: JSON.parse(readFileSync(at(path), 'utf8')) }, view, window);
  }
  const same = files.filter((f) => f.replay.seed === view.seed && f.replay.start.level === view.level);
  const fits = same.filter((f) => replayFitsWindow(f.replay, window));
  if (fits.length === 1) return fits[0];
  if (fits.length > 1) throw new Error(`${fits.length} replays of ${REPLAY_DIR}/ hold seed ${view.seed} of ${view.level} in the window ${window.name} (${fits.map((f) => f.path).join(', ')}): the view must name its replay`);
  throw new Error(`no replay of ${REPLAY_DIR}/ holds seed ${view.seed} of ${view.level} recorded in the window ${window.name}${same.length ? ` (${same.map((f) => f.path).join(', ')} hold${same.length === 1 ? 's' : ''} the seed and the level in another window's shape)` : ''}`);
}

function checked(found, view, window) {
  const { replay, path } = found;
  if (!replay || typeof replay !== 'object' || !replay.start || !Array.isArray(replay.inputs)) throw new Error(`${path} holds no replay`);
  if (replay.seed !== view.seed || replay.start.level !== view.level) throw new Error(`${path} holds seed ${replay.seed} of ${replay.start.level}, and the view names seed ${view.seed} of ${view.level}`);
  if (!replayFitsWindow(replay, window)) throw new Error(`${path} was recorded in another window's shape (its view is ${replay.start.view ? `${replay.start.view.w} by ${replay.start.view.h}` : 'not given'}) than ${window.name} (${window.width} x ${window.height}): a view needs a replay recorded in its own window`);
  return found;
}

/**
 * A second of a view as a step of its replay.
 * PICK (kit/07-QUALITY-BAR.md l.97 says "the second" and names no clock; the wave clock stands still while a
 * hand or a chest is open, which is where several views lie): the second counts the steps of the run from
 * its start (the tick of an input, the hands and the pauses counted), at the data's step rate. It is the one
 * clock on which every picture of a replay has a second of its own.
 */
export const stepOfSecond = (second, stepHz) => Math.round(second * stepHz);
export const secondOfStep = (step, stepHz) => step / stepHz;

/** A hair, so that a whole step written as a sum of fractions is not taken for the step after it. A guard of the arithmetic, no number of the game. */
const HAIR = 1e-9;

/**
 * The pictures of a clip: for each, the step to stand at and where between the last two states the picture
 * lies (alpha, above 0 and up to 1; 1 is the state as it is).
 * @param {number} second the clip's first second
 * @param {number} lengthSeconds
 * @param {number} fps pictures a second
 * @param {number} stepHz
 */
export function clipPictures(second, lengthSeconds, fps, stepHz) {
  if (!(fps > 0)) throw new Error(`A clip's picture rate is above 0, got ${fps}.`);
  const first = stepOfSecond(second, stepHz);
  const count = Math.round(lengthSeconds * fps);
  const out = [];
  for (let k = 0; k < count; k++) {
    // Whole steps where the rate divides the step rate; else the picture lies between two states.
    const exact = first + (k * stepHz) / fps;
    const step = Math.ceil(exact - HAIR);
    out.push({ step, alpha: Math.min(1, Math.max(0, exact - (step - 1))) });
  }
  return out;
}

/** The file of a view under the unit's folder: <name>.png for a still, <name>.mp4 for a clip. */
export const viewFile = (name, kind) => `${name}.${kind === 'clip' ? 'mp4' : 'png'}`;

/** Whether git holds a file as committed and unchanged; null when git does not say. */
export function isCommitted(path) {
  const listed = spawnSync('git', ['ls-files', '--error-unmatch', '--', path], { cwd: at('.'), encoding: 'utf8' });
  if (listed.error) return null;
  if (listed.status !== 0) return false;
  const changed = spawnSync('git', ['status', '--porcelain', '--', path], { cwd: at('.'), encoding: 'utf8' });
  return changed.status === 0 ? changed.stdout.trim() === '' : null;
}

/** The windows of the config by name: { <name>: { width, height } }. */
export function configWindows(cfg = readJson(CONFIG)) {
  return windowsOf(cfg);
}

/**
 * The moments of a replay a view can be set at, from its own checkpoints: each with its step, its second on
 * the steps' clock and why the rules made it. The checkpoints of plain play are counted, not listed.
 * @param {object} replay
 * @param {number} stepHz
 * @param {string[]} [plain] the reasons that are no moment worth a line
 */
export function replayMoments(replay, stepHz, plain = ['livePlay']) {
  const moments = [];
  let left = 0;
  for (const c of replay.checkpoints ?? []) {
    if (plain.includes(c.why)) { left += 1; continue; }
    moments.push({ why: c.why, step: c.gateTick, second: secondOfStep(c.gateTick, stepHz), worldTick: c.tick });
  }
  return { moments, plainCheckpoints: left, steps: replay.steps, lengthSeconds: secondOfStep(replay.steps, stepHz), end: replay.end ?? null };
}

/**
 * A STORED RIDE'S PICTURE DRAWN TWICE (the mapper's row O308; kit/07-QUALITY-BAR.md M4; kit/09-QA-GAUNTLET.md
 * H8: "so every film frame can be drawn again"): the leg `--stills` of tools/determinism.mjs draws one step of
 * a stored ride in two browsers launched afresh and compares the two files byte for byte. Its reading, with
 * no browser, is below.
 *
 * The step that is drawn: the step of the ride's middle checkpoint (`checkpoints[i].gateTick`, the step the
 * ride's inputs count on), with the nearest checkpoint of an earlier step before it, whose picture must be
 * another (two equal pictures of a page that stands still would prove nothing).
 * PICK (the row names "step N" and no N; no number of the game is typed): both steps are the file's own, the
 * middle of its list of checkpoints, where the level is under way with enemies, weapons and the interface.
 * To undo: `--tick` of the command names another step (`asked`), a whole step of the ride; the picture before
 * it is then that of the nearest checkpoint of an earlier step.
 * @param {Record<string, any>} replay a ride: its `checkpoints` (each with `gateTick`) and its `steps`
 * @param {number | null} [asked] the step to draw, where the command names one
 * @returns {{ at: number, before: number }}
 */
export function twicePlaces(replay, asked = null) {
  const steps = (Array.isArray(replay?.checkpoints) ? replay.checkpoints : []).map((c) => c?.gateTick).filter(Number.isInteger);
  if (steps.length === 0) throw new Error('the ride holds no checkpoint: no step of its own to draw');
  if (asked !== null && (!Number.isInteger(asked) || asked < 0 || asked > replay.steps)) throw new Error(`step ${asked} is no whole step of the ride (it has ${replay.steps})`);
  const at = asked ?? steps[Math.floor(steps.length / 2)];
  const earlier = steps.filter((s) => s < at);
  if (earlier.length === 0) throw new Error(`the ride holds no checkpoint of an earlier step than ${asked === null ? 'its middle one' : 'the one asked'} (step ${at}): no second picture to tell the first from`);
  return { at, before: Math.max(...earlier) };
}

/**
 * The window a stored ride is drawn in: the one window of the config with the shape the ride was recorded in
 * (replayFitsWindow). None, or more than one, is refused by name and never settled by a guess.
 * @param {object} replay
 * @param {Record<string, { width: number, height: number }>} windows the config's windows (configWindows)
 * @returns {string} the window's name
 */
export function rideWindow(replay, windows) {
  const fits = Object.keys(windows).filter((name) => replayFitsWindow(replay, windows[name]));
  const view = replay?.start?.view;
  const shape = view && view.w > 0 && view.h > 0 ? `${view.w} by ${view.h}` : 'not given';
  if (fits.length === 0) throw new Error(`no window of the config has the shape the ride was recorded in (its view is ${shape})`);
  if (fits.length > 1) throw new Error(`${fits.length} windows of the config have the shape the ride was recorded in (${fits.join(', ')}; its view is ${shape})`);
  return fits[0];
}

/**
 * What two pictures of one step prove: `equal` where the two files are the same byte for byte, `moves` where
 * the picture of the earlier step is another, `pass` where both hold; `firstOther` the first byte at which the
 * two differ (the length of the shorter where one is a beginning of the other), null where they are equal.
 * @param {{ first: Uint8Array, again: Uint8Array, before: Uint8Array }} pictures
 */
export function twiceVerdict({ first, again, before }) {
  let firstOther = null;
  const least = Math.min(first.length, again.length);
  for (let i = 0; i < least && firstOther === null; i++) if (first[i] !== again[i]) firstOther = i;
  if (firstOther === null && first.length !== again.length) firstOther = least;
  const equal = firstOther === null;
  const moves = before.length !== first.length || before.some((b, i) => b !== first[i]);
  return { equal, moves, pass: equal && moves, firstOther };
}

/** The line of one ride drawn twice, without the tool's name and its PASS or FAIL. */
export function twiceWords(r) {
  const two = r.equal ? `are equal byte for byte (${r.bytes} bytes, sha256 ${r.sha256.slice(0, 12)})` : `DIFFER, first at byte ${r.firstOther}`;
  const other = r.moves ? `the picture of step ${r.before} is another` : `the picture of step ${r.before} is THE SAME: the picture does not move with the step`;
  return `${r.file} at step ${r.at} in ${r.window}: two pictures, each drawn in a browser launched afresh, ${two}; ${other}`;
}
