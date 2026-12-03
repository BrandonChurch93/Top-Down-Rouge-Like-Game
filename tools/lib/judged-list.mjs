// The judged list (kit/07-QUALITY-BAR.md l.73 and l.95 on; kit/08-BUILD-ORDER.md l.119): the table of kit/07
// l.99 on made exact, a row a view, read from `units.<id>.views` of config/showcase.json. It is what
// `npm run view -- --list` prints and what the lead lays under its heading in kit/PROGRESS.md.
//
// Nothing is drawn and no browser is opened here. No number of the game is typed: the count of the views is
// the config's own (every unit that has a view), the windows' plain names are `windows.<name>.name`.
import { kindOf, replayOfView, viewLacks } from './views-read.mjs';

/** The columns of the table, in the order of the lead's order of Dec 3, 2026, 1:30 AM MT. */
export const COLUMNS = ['Unit', 'View', 'What it shows', 'Seed', 'Level', 'Second', 'Window', 'Replay'];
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
 * @param {{ windows: Record<string, { width: number, height: number }>, files?: { path: string, replay: object }[], refused?: (found: { path: string, replay: object }) => string | null, find?: typeof replayOfView }} env
 */
export function judgedRows(cfg, env) {
  const names = Object.keys(env.windows);
  const find = env.find ?? replayOfView;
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
        seed: null, level: null, second: null, lengthSeconds: null, screen: null, moment: null, replay: null, end: null,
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
        row.set = true;
        row.state = `no replay: the screen ${view.screen}${row.moment === null ? '' : `, moment ${row.moment}`}, opened as the walk opens it`;
        rows.push(row);
        continue;
      }
      row.seed = view.seed;
      row.level = view.level;
      row.second = view.second;
      // A view of a ride's end names the screen that stands there (tools/judged.mjs writes it: Victory or Defeat).
      if (typeof view.end === 'string' && view.end.trim() !== '') row.end = view.end.trim();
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

/** What a row of a ride's end says of the end, after the table's own words. */
export const endWords = (end) => `This ride ends on the ${end} screen.`;

/** The cells of one row, in the order of COLUMNS. */
export function rowCells(row) {
  const second = row.second === null ? NONE : row.kind === 'clip' ? `${secondWord(row.second)}, for ${secondWord(row.lengthSeconds)} s` : secondWord(row.second);
  const window = row.window === null ? NONE : `${row.windowWord} (${code(row.window)})`;
  const replay = row.set && row.replay !== null ? code(row.replay) : row.state;
  // The lead's ruling of Dec 3, 2026, 2:37 AM MT: a row of a ride's end says which end its window shows, by the
  // screen's name, "so that a reader of the judged list sees it without opening the picture".
  const shows = row.end === null ? row.shows : `${row.shows}${row.shows === NONE ? '' : '. '}${endWords(row.end)}`;
  return [code(row.unit), row.viewWord, shows, row.seed === null ? NONE : String(row.seed), row.level ?? NONE, second, window, replay].map(cell);
}

/**
 * The list as the text that is printed and laid in kit/PROGRESS.md: the table, the count of the views set,
 * the units that wait whole, and the notes of the units (a replay recorded again is said there).
 * @param {ReturnType<typeof judgedRows>} list
 * @param {object} cfg
 */
export function judgedText(list, cfg) {
  const lines = [`| ${COLUMNS.join(' | ')} |`, `|${COLUMNS.map(() => '---').join('|')}|`];
  for (const row of list.rows) lines.push(`| ${rowCells(row).join(' | ')} |`);
  lines.push('', countLine(list));
  for (const w of list.waiting) lines.push(`- ${code(w.unit)}: ${w.views} views, ${w.note}; no row until then.`);
  for (const unit of list.units) {
    const note = cfg.units?.[unit]?.viewsNote;
    if (typeof note === 'string' && note.trim() !== '') lines.push(`- ${code(unit)}: ${note.trim()}`);
  }
  lines.push('- The second counts the steps of the ride from its start, the hands and the pauses counted (tools/lib/views-read.mjs, stepOfSecond). A view is drawn again by `npm run view -- --unit <id>`.');
  return `${lines.join('\n')}\n`;
}

/** The one line a gate can read: how many views are set of how many, over how many units. */
export const countLine = (list) => `Judged list: ${list.set} of ${list.views} views set (${list.units.length} units, ${list.unitsWhole.length} whole${list.unitsWhole.length ? `: ${list.unitsWhole.join(', ')}` : ''}).`;
