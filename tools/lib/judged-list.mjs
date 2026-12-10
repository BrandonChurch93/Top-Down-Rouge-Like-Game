// The judged list (kit/07-QUALITY-BAR.md l.73 and l.95 on; kit/08-BUILD-ORDER.md l.119): the table of kit/07
// l.99 on made exact, a row a view, read from `units.<id>.views` of config/showcase.json. It is what
// `npm run view -- --list` prints and what the lead lays under its heading in kit/PROGRESS.md.
//
// Nothing is drawn and no browser is opened here. No number of the game is typed: the count of the views is
// the config's own (every unit that has a view), the windows' plain names are `windows.<name>.name`.
import { existsSync, readFileSync } from 'node:fs';
import { at } from '../lib.mjs';
import { kindOf, replayOfView, viewLacks } from './views-read.mjs';

/**
 * The ride a road names for its save (`road.ridden`, a path from the repo's root), read where it stands, as a
 * view's named replay is read (tools/lib/views-read.mjs, replayOfView): the ride of a save is one of judged/,
 * and the list of replays/ handed to the rows does not hold it. Null where there is no such file or it holds
 * no ride.
 * @param {string} path
 * @returns {{ path: string, replay: object } | null}
 */
export function rideOfSave(path) {
  if (!existsSync(at(path))) return null;
  try {
    const replay = JSON.parse(readFileSync(at(path), 'utf8'));
    return replay && typeof replay === 'object' && replay.start && Array.isArray(replay.inputs) ? { path, replay } : null;
  } catch {
    return null;
  }
}

/**
 * The column that says the phase that sets a row's view: the phase that first builds its unit (kit/07-QUALITY-BAR.md
 * l.97, "in the phase that first builds the unit"), read from the unit's `builtInPhase` in the config. The lead's
 * rule of Dec 4, 2026, 3:27 PM MT, (d): "a view of a later phase that is not set is printed with the phase that
 * sets it and what it waits on"; his word of 3:33 PM MT: "the list prints a column Set in phase from builtInPhase".
 */
export const PHASE_COLUMN = 'Set in phase';
/**
 * The columns of the table, in the order of the lead's order of Dec 3, 2026, 1:30 AM MT, with the phase's column.
 * PICK (the lead's word of Dec 4, 2026, 3:33 PM MT, names the column and no place for it): it stands before the
 * last, so that the last cell stays the replay or what the view waits on.
 */
export const COLUMNS = ['Unit', 'View', 'What it shows', 'Seed', 'Level', 'Second', 'Window', PHASE_COLUMN, 'Replay'];
/** What a row with no value yet reads, before the name of who it waits on. */
export const NOT_SET = 'not set: waits on ';
/**
 * Who a view waits on when the config names nobody.
 * PICK (the lead's order of Dec 3, 2026, 1:30 AM MT, asks for "not set: waits on <owner>" and names no place
 * the owner is read from; kit/07-QUALITY-BAR.md l.97 gives a view no such field): the owner is the view's own
 * word `waitsOn` in the config, in plain words, taken out when the view is set; a view without the word waits
 * on the one who sets the views.
 */
export const SETTER = 'the capture agent, who sets the views';
/** The cell of a row that has nothing to say there. */
const NONE = '';

/** `still1` as "still 1"; `clip` as it is. */
export const viewWord = (name) => name.replace(/^([a-z]+)(\d+)$/, '$1 $2');

/** A second as the table shows it: no trailing zeros, and never more places than the config holds. */
const secondWord = (second) => String(second);

/**
 * The rows of the judged list: for every unit that has a view at all, a row a view, in the config's order.
 * A unit whose views are all null (the film, until its addendum) gives no row and is named in `waiting`.
 *
 * A view is set when it lacks nothing (tools/lib/views-read.mjs, viewLacks) and, when it is a moment of a
 * run, its replay is found on disk with its seed and level, recorded in the view's own window. `refused`,
 * when given, says by name why the rules of this tree no longer play a replay (the data set moved): such a
 * view is not counted as set, and its row says that the replay is recorded again.
 *
 * @param {object} cfg config/showcase.json
 * @param {{ windows: Record<string, { width: number, height: number }>, files?: { path: string, replay: object }[], refused?: (found: { path: string, replay: object }) => string | null, find?: typeof replayOfView, ride?: typeof rideOfSave }} env
 */
export function judgedRows(cfg, env) {
  const names = Object.keys(env.windows);
  const find = env.find ?? replayOfView;
  const ride = env.ride ?? rideOfSave;
  const rows = [];
  const waiting = [];
  for (const [unit, u] of Object.entries(cfg.units ?? {})) {
    const entries = Object.entries(u?.views ?? {}).map(([name, view]) => ({ name, kind: kindOf(name), view }));
    if (entries.length === 0) continue;
    if (entries.every((e) => e.view === null)) {
      waiting.push({ unit, views: entries.length, note: typeof u.viewsNote === 'string' ? u.viewsNote : 'no view is given' });
      continue;
    }
    const clip = entries.find((e) => e.kind === 'clip') ?? null;
    for (const entry of entries) {
      const view = entry.view ?? {};
      const windowName = typeof view.window === 'string' && names.includes(view.window) ? view.window : null;
      const row = {
        unit, view: entry.name, viewWord: viewWord(entry.name), kind: entry.kind, shows: typeof view.shows === 'string' ? view.shows : NONE,
        window: windowName, windowWord: windowName === null ? NONE : (cfg.windows?.[windowName]?.name ?? windowName),
        seed: null, level: null, second: null, lengthSeconds: null, screen: null, moment: null, replay: null, ridden: null, end: null, endMoment: null, scroll: null, afterEnd: null, limit: null,
        // The phase that first builds the unit, as the config holds it; a unit that names none says none.
        phase: Number.isInteger(u?.builtInPhase) ? u.builtInPhase : null,
        set: false, state: NONE,
      };
      const lacks = viewLacks(entry, names);
      if (lacks.length > 0) {
        const owner = typeof view.waitsOn === 'string' && view.waitsOn.trim() !== '' ? view.waitsOn.trim() : SETTER;
        row.state = `${NOT_SET}${owner}`;
        rows.push(row);
        continue;
      }
      if (entry.kind === 'still' && typeof view.screen === 'string') {
        row.screen = view.screen;
        row.moment = typeof view.moment === 'string' ? view.moment : null;
        const screen = `the screen ${view.screen}${row.moment === null ? '' : `, moment ${row.moment}`}`;
        if (view.road !== undefined) {
          // A screen as a player meets it (tools/lib/views-read.mjs, roadLacks; tools/views.mjs, roadWalk): reached
          // from the route's first screen by the road's presses, and where the road names a ride (`ridden`), on the
          // save that ride leaves on the game's own page (tools/views.mjs, rideOnPage). Such a view is set when
          // that ride is a committed one the rules of this tree still play: one of the files handed in, or the
          // file the road names, read where it stands (rideOfSave).
          const pressed = view.road.presses.length === 0 ? 'no press' : `${view.road.presses.join(', ')} pressed`;
          const by = `as a player meets it by the road ${view.road.route}, ${pressed}`;
          if (typeof view.road.ridden !== 'string') {
            row.set = true;
            row.state = `no replay: ${screen}, ${by}`;
          } else {
            row.ridden = view.road.ridden;
            const found = (env.files ?? []).find((f) => f.path === view.road.ridden) ?? ride(view.road.ridden);
            const why = found !== null && env.refused ? env.refused(found) : null;
            if (found === null) row.state = `NO REPLAY: ${view.road.ridden}, the ride of the save, is no committed ride`;
            else if (why !== null) row.state = `${found.path}: OUTGROWN, to be recorded again (${why})`;
            else {
              row.set = true;
              row.state = `no replay of its own: ${screen}, ${by}, on the save that ${found.path} leaves, ridden on the page itself`;
            }
          }
          rows.push(row);
          continue;
        }
        row.set = true;
        // A view kept at its composed look says so itself, and why (`composed`).
        row.state = `no replay: ${screen}, opened as the walk opens it${typeof view.composed === 'string' ? `: COMPOSED, a look no player meets (${view.composed})` : ''}`;
        rows.push(row);
        continue;
      }
      if (entry.kind === 'clip' && typeof view.route === 'string') {
        // A clip of a route (tools/lib/views-read.mjs, CLIP_ROUTES): no ride stored, the built page pressed on.
        row.seed = view.seed;
        // The level the route enters and the second of it the clip first shows (tools/lib/views-read.mjs, ROUTE_LEVEL_SECOND).
        row.level = view.level;
        row.second = view.second;
        row.lengthSeconds = view.lengthSeconds;
        row.set = true;
        row.state = `no replay: the route ${view.route}, pressed on by a finger on the built page from seed ${view.seed}, for ${view.lengthSeconds} s${typeof view.ride === 'string' ? `, its level ridden by the tape of ${view.ride}` : ''}`;
        rows.push(row);
        continue;
      }
      row.seed = view.seed;
      row.level = view.level;
      row.second = view.second;
      // A view of a ride's end names the screen that stands there (tools/judged.mjs writes it: Victory or Defeat).
      if (typeof view.end === 'string' && view.end.trim() !== '') row.end = view.end.trim();
      // A view of an end whose rule asks one moment of that screen names it too (tools/judged.mjs writes it: `endMoment`).
      if (row.end !== null && typeof view.endMoment === 'string' && view.endMoment.trim() !== '') row.endMoment = view.endMoment.trim();
      // A still whose list is turned says so (`scroll`, the config's word, kept by tools/judged.mjs), and a still
      // some calls of the loop after the ride's end says how many (`afterEnd`, written by tools/judged.mjs).
      if (typeof view.scroll === 'string') row.scroll = view.scroll;
      if (Number.isInteger(view.afterEnd)) row.afterEnd = view.afterEnd;
      // A view whose ride shows less than the table's words says so (tools/judged.mjs writes it: `limit`).
      if (typeof view.limit === 'string' && view.limit.trim() !== '') row.limit = view.limit.trim();
      if (entry.kind === 'clip') row.lengthSeconds = view.lengthSeconds;
      try {
        const found = find(entry, clip, { name: windowName, ...env.windows[windowName] }, env.files);
        row.replay = found.path;
        const why = env.refused ? env.refused(found) : null;
        if (why !== null) row.state = `${found.path}: OUTGROWN, to be recorded again (${why})`;
        else {
          row.set = true;
          row.state = found.path;
        }
      } catch (e) {
        row.state = `NO REPLAY: ${e.message}`;
      }
      rows.push(row);
    }
  }
  const units = [...new Set(rows.map((r) => r.unit))];
  return {
    rows, waiting, units,
    views: rows.length, set: rows.filter((r) => r.set).length,
    unitsWhole: units.filter((unit) => rows.every((r) => r.unit !== unit || r.set)),
  };
}

/** A cell of a Markdown table: the bar that would end it is written as the words it stands for. */
const cell = (text) => String(text).replace(/\|/g, '/').replace(/\s*\n\s*/g, ' ').trim();
const code = (text) => `\`${text}\``;

/** What a row says of a still whose list is turned: by what and how far; where the wheel was turned is in the still's own record (tools/lib/game-page.mjs, turnToEnd). */
export const scrollWords = (word) => `The screen's list is turned to its ${word} by the wheel, as a player turns it.`;
/** What a row says of a still some calls of the loop after the ride's last step: the death moment, before the end's screen stands. */
export const afterEndWords = (calls) => `The still is ${calls} ${calls === 1 ? 'call' : 'calls'} of the loop after the ride's last step, in the death moment, before the end's screen stands.`;
/**
 * What a row of a ride's end says of the end, after the table's own words: the screen, and its moment where the view holds one.
 * @param {string} end @param {string | null} [moment]
 */
export const endWords = (end, moment = null) => `This ride ends on the ${end} screen${moment === null ? '' : `, at its moment ${code(moment)}`}.`;

/** The cells of one row, in the order of COLUMNS. */
export function rowCells(row) {
  const second = row.second === null ? NONE : row.kind === 'clip' ? `${secondWord(row.second)}, for ${secondWord(row.lengthSeconds)} s` : secondWord(row.second);
  const window = row.window === null ? NONE : `${row.windowWord} (${code(row.window)})`;
  const replay = row.set && row.replay !== null ? code(row.replay) : row.state;
  // The lead's ruling of Dec 3, 2026, 2:37 AM MT: a row of a ride's end says which end its window shows, by the
  // screen's name, "so that a reader of the judged list sees it without opening the picture".
  // The lead's rulings of Dec 3, 2026, 10:42 and 11:13 PM MT: a view whose ride shows less than the kit's words
  // says the limit in its row.
  const after = [row.end === null ? null : endWords(row.end, row.endMoment ?? null), (row.scroll ?? null) === null ? null : scrollWords(row.scroll), (row.afterEnd ?? null) === null ? null : afterEndWords(row.afterEnd), row.limit ?? null].filter((words) => words !== null);
  const shows = after.length === 0 ? row.shows : `${row.shows}${row.shows === NONE ? '' : '. '}${after.join(' ')}`;
  const phase = row.phase === null || row.phase === undefined ? NONE : String(row.phase);
  return [code(row.unit), row.viewWord, shows, row.seed === null ? NONE : String(row.seed), row.level ?? NONE, second, window, phase, replay].map(cell);
}

/**
 * The list as the text that is printed and laid in kit/PROGRESS.md: the table, the count of the views set,
 * the units that wait whole, and the notes of the units (a replay recorded again is said there).
 * `rides` are the rides of judged/README.md with their readings (tools/lib/judged-ride.mjs, rideReadings):
 * where there are any, the way-out reading of each stands under the list, by level and rider.
 * @param {ReturnType<typeof judgedRows>} list
 * @param {object} cfg
 * @param {{ name: string, level: string, rider: string, seed: number, window: string, wayOut?: object | null }[]} [rides]
 */
export function judgedText(list, cfg, rides = []) {
  const lines = [`| ${COLUMNS.join(' | ')} |`, `|${COLUMNS.map(() => '---').join('|')}|`];
  for (const row of list.rows) lines.push(`| ${rowCells(row).join(' | ')} |`);
  lines.push('', countLine(list));
  for (const w of list.waiting) lines.push(`- ${code(w.unit)}: ${w.views} views, ${w.note}; no row until then.`);
  for (const unit of list.units) {
    const note = cfg.units?.[unit]?.viewsNote;
    if (typeof note === 'string' && note.trim() !== '') lines.push(`- ${code(unit)}: ${note.trim()}`);
  }
  lines.push('- The second counts the steps of the ride from its start, the hands and the pauses counted (tools/lib/views-read.mjs, stepOfSecond). A view is drawn again by `npm run view -- --unit <id>`.');
  lines.push(...wayOutLines(rides));
  return `${lines.join('\n')}\n`;
}

/** The columns of the way-out reading: a ride a row. */
export const WAY_OUT_COLUMNS = ['Level', 'Rider', 'Window', 'Seed', 'Starts that asked', 'Begun', 'Cancelled', 'Begun with no way out (0 is asked)', 'Delayed first', 'Replay'];

/**
 * Keep a way out (game-plan/ENEMIES-behaviours.md l.39) as each ride of the list tells it, by level and
 * rider, then by window: what the hands told by the ride's last step. A ride whose tree had no teller says
 * so; a count of starts begun with no way out that is not 0 is said in words. No ride, no lines.
 */
export function wayOutLines(rides) {
  if (!Array.isArray(rides) || rides.length === 0) return [];
  const sorted = [...rides].sort((a, b) => a.level.localeCompare(b.level) || a.rider.localeCompare(b.rider) || a.window.localeCompare(b.window) || a.seed - b.seed);
  const lines = ['', 'Keep a way out (game-plan/ENEMIES-behaviours.md l.39): what the enemies\' and the elites\' hands told in each ride of the list, by level and rider, read at the ride\'s last step and never asked again. A start is each warning that asks; it ends begun, cancelled or begun with no way out, and `Delayed first` counts those that were held before their end.', '', `| ${WAY_OUT_COLUMNS.join(' | ')} |`, `|${WAY_OUT_COLUMNS.map(() => '---').join('|')}|`];
  const notZero = [];
  for (const r of sorted) {
    const head = [code(r.level), r.rider, code(r.window), String(r.seed)];
    const w = r.wayOut;
    if (w === null || w === undefined) lines.push(`| ${[...head, 'not read: the rules of this ride tell no way out yet', '', '', '', '', code(r.name)].join(' | ')} |`);
    else {
      lines.push(`| ${[...head, w.asked, w.begun, w.cancelled, w.begunWithNone, w.delayed, code(r.name)].join(' | ')} |`);
      if (w.begunWithNone !== 0) notZero.push(`${r.level}, rider ${r.rider}, ${r.window}: ${w.begunWithNone}`);
    }
  }
  if (notZero.length) lines.push('', `Starts begun with no way out, where 0 is asked: ${notZero.join('; ')}.`);
  return lines;
}

/** The one line a gate can read: how many views are set of how many, over how many units. */
export const countLine = (list) => `Judged list: ${list.set} of ${list.views} views set (${list.units.length} units, ${list.unitsWhole.length} whole${list.unitsWhole.length ? `: ${list.unitsWhole.join(', ')}` : ''}).`;
