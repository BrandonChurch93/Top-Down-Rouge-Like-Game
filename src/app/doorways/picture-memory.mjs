// node src/app/doorways/picture-memory.mjs            writes the ledger pipeline/PICTURE-MEMORY.tsv
// node src/app/doorways/picture-memory.mjs --check    exit 1 when the ledger is not current, a sheet is too
//                                                     wide, or the peak stands at or over the danger line
//                                                     (the lands' side), or a played row at its tripwire
//
// The ledger of picture memory of game-plan/STORES.md section 4, the eighth line: "Sprite sheets are ... px a
// side at most, loaded per land and released. A written ledger of picture memory, with a danger line at about
// ... MB. ... Proved by: the ledger file, and the peak shown on the measurement's results screen."
//
// What it counts: every picture file under public/ (kit/05-ARCHITECTURE.md l.36, "public/ what ships"), by its
// own header. A picture held by the graphics card costs its width times its height times the bytes of a
// pixel, whatever the file weighs on disk.
//
// PICK (game-plan/STORES.md l.175; kit/PROGRESS.md l.609: the data holds no setting for the sheet side or the
// danger line): the two numbers are read from the plan's own sentence, by its words, and typed nowhere.
// PICK (kit/05-ARCHITECTURE.md l.14, "Three ledgers are kept there: of picture memory, ..."): the ledger is
// pipeline/PICTURE-MEMORY.tsv, a made file, never edited by hand.
// PICK (game-plan/STORES.md l.175, "loaded per land and released"): a picture belongs to a land when a part of
// its path under public/ is that land's code (src/data/levels.json), in any case; every other picture is of
// the base, which stays loaded.
// RULED (the lead's mail of Dec 3, 2026, 12:03 PM MT; the field agreed by mail with the kit's painter and the
// sheets' painter, 12:05 to 12:10 PM MT): a picture is held in one of two holds, named by the field `hold` on
// its row of `sheets[]` in the pack.json of its pack (public/**/pack.json; the picture's path is the pack.json's
// folder and the row's `file`). "run": it stays loaded, and is counted with the base. "menus": it is released
// when a land is loaded and loaded again when the menus stand, so it is never held beside a land. A picture
// with no `hold` is counted as before (its land's, else the base). The peak is the base and the heaviest of
// the menus and each land. No list of pictures is typed here: the hold is read from the pack's field alone.
// RULED (the lead's mail of Dec 3, 2026, 3:30 PM MT): the kit keeps the fetched bytes of the menus' files (the
// files as they lie under public/, packed) while their pictures are released, so that no network is asked
// after a ride; "the kept bytes are counted in the ledger's peak". They are held the whole time (beside the
// menus' pictures while those stand, beside a land while they are released), so the peak is the base, the
// kept bytes of the menus' files, and the heaviest of the menus and each land.
// TWO WORDS MORE (the lead's ruling of Dec 4, 2026, 12:37 PM MT, row O619: "What is let go is what is never
// drawn while a ride goes"; its order of 12:57 PM MT gave the word's pen to this ledger's keeper; agreed by mail
// that hour with the kit's builder, the screens' builder and the sheets' builder). "over": a picture drawn only
// by screens that stand over a loaded land when its ride neither goes nor stands still under its own screens
// (Victory, Defeat, Settings from Pause and the like; the kit's list says which); it is let go at a land's
// load, loaded again, awaited, before the first frame of a screen that names it, and held whenever the menus
// stand. "asked": a single picture held only while something that can show it stands (the items): in the
// menus what the standing screens ask, in a ride what that ride can show. Either can stand beside the menus
// and beside a land, so the ledger counts each in a group of its own that stands, whole, beside the heavier of
// the menus and each land: the worst case, as the base. The gain of the two words is on the played line of a
// going ride, which the played check holds, not in this peak. The files marked "over" and "asked" are kept as
// fetched, as the menus' are, and counted so, ahead of the loader as the menus' were (the third screens' agent,
// by mail of Dec 4, 2026, 1:09 PM MT: the bytes are "kept for every address not held in `run` ... and for
// every single picture once fetched; nothing is asked of the network twice"; the ledger counts every file of
// the three groups, the worst case). Either word on a land's sheet is a fault.
// THE PAGE'S OWN TEXTURES (the same ruling of 12:37 PM MT, row O619): "the textures the page makes itself (the
// words) belong under the 300 MB line, as a row of the ledger measured by the played check." No file under
// public/ tells them, so the played check (node tests/doorways/picture-memory-check.mjs --write) writes what it
// measured into pipeline/PICTURE-MEMORY.page.json, a made file: by judged window, the bytes the page holds
// beyond the files' pictures in two states, `shown` (the menus stand, every screen shown) and `ride` (a ride
// begun after that). The ledger's row is the heaviest window of each state. PICK (the same mail, "under the
// 300 MB line"): the peak counts `shown` beside the menus and `ride` beside each land, so the heavier of the
// menus with what the page makes while they stand and each land with what the page makes in a ride. The
// played check holds the row to the page: a window that makes more than the record says is red there.
// PICK (the same line, "about"): a megabyte is the decimal one, the lower and so the stricter line.
// THE PLAYED ROW (RULED, the lead's mail of Dec 4, 2026, 8:33 PM MT): "the played check rides the heavy moments
// (a level up, a chest, Pause and Settings, Defeat) in each of the four windows and writes what stands BESIDE
// THE LAND at its highest count into the ledger as a measured row, as the row of the page is, judged against
// 290 MB on the iPad; the sum stays the ceiling and nothing is taken out of it by hand." The same record holds
// it, under `played`: by judged window, the bytes held beside the land's own sheets at the highest count of
// that ride, the moment it stood on, and the canvas's size (its own buffers are the browser's and in no count
// here: the row names them so). The row moves no sum and no peak. It is judged of its own: the record must
// hold it, with the window of the tripwire, and that window's bytes with the ledger's heaviest land must stand
// under the tripwire.
// THE TWO SIDES SINCE DEC 10, 2026 (RULED, the lead's mails of 2:39 PM MT, pr44, and 2:48 PM MT, pr45; the words
// stand at `MENUS_ROW` below): wherever the lines above say "the heavier of the menus and each land", the PEAK
// that the danger line judges is now the LANDS' side alone (the base, the pictures marked over and asked, the
// kept bytes, the heaviest land, what the page makes in a ride), and the menus' side by rule is a told line.
// The menus' side is judged by a played row of its own, as the lands' side is by `played`: what the page held
// with every moment of every screen shown, and the bytes of every row of the menus that showing made no
// picture of, by window, under the tripwire. The lands' side keeps both its judges.
//
// A LAND'S ROW IN THE PEAK IS ITS HEAVIEST LEVEL (the lead's ruling of Dec 5, 2026, 8:40 AM MT: "a lands row in
// the ledgers peak is its HEAVIEST LEVEL by pipeline/art/LEVELS.tsv, read by name; a land without the table
// stays whole; held by the played check"; 9:17 AM MT: "the cap of 300 and the iPads tripwire of 290 are NOT
// moved, only what a lands row counts"). A land's pack is a base and groups, a body a group, and a level loads
// the base and the groups of its own bodies (the sheets' builder's T47; pipeline/art/LEVELS.tsv, a row a
// level): no page holds a land whole, and between two levels the land of the one left is let go before the
// next is loaded (the played check rides the table's heaviest level and a change of level, and is red where
// a page holds more). So the peak and the played row count of a land the level of the most bytes the table
// names (src/app/doorways/level-table.mjs, the first of equals); the land's sum stays its whole, and a line
// `level` says what is counted. A land with no row of the table is counted whole. A table that is not of
// these packs is a fault: its whole of a land is not the ledger's sum of it, or a level weighs more than it.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { LEVELS, LEVEL_LINE, heaviestLevels, levelsOf } from './level-table.mjs';
import { forecastLines, forecastsOf } from './picture-forecast.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
export const LEDGER = 'pipeline/PICTURE-MEMORY.tsv';
export const SHIPS = 'public';
export const PLAN = 'game-plan/STORES.md';
/** The bytes of a pixel once a picture is held for drawing: red, green, blue and alpha, a byte each. */
export const CHANNELS = ['red', 'green', 'blue', 'alpha'];
const BYTES_A_PIXEL = CHANNELS.length;
const BYTES_A_MB = 1e6; // a unit, no number of the game: the decimal megabyte
export const PICTURE_ENDINGS = ['png', 'webp', 'jpg', 'jpeg', 'gif', 'avif', 'ktx2', 'basis', 'bmp'];
export const BASE = 'base';
/** The group of the pictures the menus alone hold, and the two words of a pack's field `hold`. */
export const MENUS = 'menus';
export const RUN = 'run';
/** The groups of the pictures marked `over` and `asked`: let go while a ride goes, held beside the menus or a land. */
export const OVER = 'over';
export const ASKED = 'asked';
export const HOLD_FIELD = 'hold';
export const HOLDS = [RUN, OVER, MENUS, ASKED];
/** The groups whose files are kept as fetched while their pictures are let go. */
export const KEPT = [MENUS, OVER, ASKED];
/** The groups a word of the pack makes, each named as its word. */
const WORDED = [MENUS, OVER, ASKED];
export const PACK_FILE = 'pack.json';
/** The record of the textures the page makes itself, written by the played check, and its two states. */
export const PAGE_RECORD = 'pipeline/PICTURE-MEMORY.page.json';
export const PAGE_STATES = ['shown', 'ride'];

/**
 * The ledger's row of the page's own textures, from the record's parsed text: the windows as measured, and of
 * each state the heaviest window (the first of equals). A record that names no window, or a window without the
 * bytes of a state, is a throw: what was not measured is not under the line.
 */
export function pageRow(record) {
  const windows = record?.windows;
  const names = windows !== null && typeof windows === 'object' ? Object.keys(windows) : [];
  if (names.length === 0) throw new Error(`${PAGE_RECORD} names no window.`);
  const row = { windows: {} };
  for (const state of PAGE_STATES) row[state] = null;
  for (const name of names) {
    row.windows[name] = {};
    for (const state of PAGE_STATES) {
      const bytes = windows[name]?.[state];
      if (!Number.isFinite(bytes) || bytes < 0) throw new Error(`${PAGE_RECORD}: window ${name} names no bytes of \`${state}\`.`);
      row.windows[name][state] = bytes;
      if (row[state] === null || bytes > row[state].bytes) row[state] = { window: name, bytes };
    }
  }
  return row;
}

/** The row as the tree's record gives it; null where no record stands. */
export function readPageRow(file = join(ROOT, PAGE_RECORD)) {
  return existsSync(file) ? pageRow(JSON.parse(readFileSync(file, 'utf8'))) : null;
}

/**
 * The played row of the record: what a ride held beside its land at the highest count of its heavy moments.
 * `PLAYED` is its key in the record, `PLAYED_STATE` the name of the bytes of a window.
 */
export const PLAYED = 'played';
export const PLAYED_STATE = 'beside';
/**
 * The tripwire the played row is judged against, and the judged window it is the tripwire of. RULED (the
 * lead's mails of Dec 4, 2026: 6:25 PM MT, "the peak judges against your line of 300 and the tripwire of
 * 290"; 8:22 PM MT, "the iPads tripwire 290 judges the PLAYED peak"; 8:33 PM MT, "judged against 290 MB on
 * the iPad"). No file of the plan or of src/data names it: it stands here by those words alone. The window is
 * named as tools/config.json names it.
 */
export const TRIPWIRE = Object.freeze({ window: 'ipad', mb: 290, bytes: 290 * BYTES_A_MB });

/**
 * The played row, from the record's parsed text: by window the bytes beside the land, the moment of that count
 * and the canvas's size; and the heaviest window (the first of equals). Null where the record holds no such
 * row. A row that names no window, or a window without its bytes, its moment or its canvas, is a throw: what
 * was not measured is not under the tripwire, and the canvas is named or the row is not whole.
 */
export function playedRow(record) {
  const windows = record?.[PLAYED];
  if (windows === undefined || windows === null) return null;
  const names = typeof windows === 'object' ? Object.keys(windows) : [];
  if (names.length === 0) throw new Error(`${PAGE_RECORD}: \`${PLAYED}\` names no window.`);
  const row = { windows: {}, heaviest: null };
  for (const name of names) {
    const of = windows[name];
    const bytes = of?.[PLAYED_STATE];
    if (!Number.isFinite(bytes) || bytes < 0) throw new Error(`${PAGE_RECORD}: \`${PLAYED}\`, window ${name} names no bytes of \`${PLAYED_STATE}\`.`);
    if (typeof of.at !== 'string' || of.at === '') throw new Error(`${PAGE_RECORD}: \`${PLAYED}\`, window ${name} names no moment of its highest count (\`at\`).`);
    const { width, height } = of.canvas ?? {};
    if (!(Number.isInteger(width) && width > 0 && Number.isInteger(height) && height > 0)) throw new Error(`${PAGE_RECORD}: \`${PLAYED}\`, window ${name} names no canvas (\`canvas\`: width, height): its buffers are not counted, and the row says of what size they are.`);
    row.windows[name] = { [PLAYED_STATE]: bytes, at: of.at, canvas: { width, height } };
    if (row.heaviest === null || bytes > row.heaviest.bytes) row.heaviest = { window: name, bytes, at: of.at };
  }
  return row;
}

/** The played row as the tree's record gives it; null where no record stands or it holds no such row. */
export function readPlayedRow(file = join(ROOT, PAGE_RECORD)) {
  return existsSync(file) ? playedRow(JSON.parse(readFileSync(file, 'utf8'))) : null;
}

/** The heaviest land of a measure (the first of equals), by the ledger's own groups: each by what the peak counts of it (its heaviest level where the table names one). */
const heaviestLand = (m, codes) => codes.map((code) => m.groups.find((g) => g.group === code)).filter(Boolean).reduce((a, b) => (a === null || b.bytes > a.bytes ? b : a), null);

/** A land as the played row's lines name it: its code, its heaviest level where that is what is counted, and the bytes counted. */
const landWords = (land) => (land ? `${land.group}, ${land.level === undefined ? '' : `its heaviest level ${land.level}, `}${mb(land.bytes)} MB` : `none, ${mb(0)} MB`);

/**
 * The judging of the played row: what the tripwire's window held beside its land, with the ledger's heaviest
 * land. `m` is a measure with its `played` row (null: none). The bytes with the land, the tripwire in bytes,
 * and the faults: no row, no window of the tripwire in it, or the two at or over the tripwire.
 */
export function playedJudged(m, codes = landCodes()) {
  const tripBytes = TRIPWIRE.bytes;
  const land = heaviestLand(m, codes);
  const of = m.played?.windows?.[TRIPWIRE.window] ?? null;
  const faults = [];
  if (!m.played) faults.push(`${PAGE_RECORD} holds no row \`${PLAYED}\`: what a ride holds beside its land in its heavy moments is not measured (node tests/doorways/picture-memory-check.mjs --write makes it)`);
  else if (of === null) faults.push(`${PAGE_RECORD}: \`${PLAYED}\` names no window ${TRIPWIRE.window}: the tripwire of ${TRIPWIRE.mb} MB judges that window, and it was not measured`);
  const bytes = of === null ? null : of[PLAYED_STATE] + (land?.bytes ?? 0);
  if (bytes !== null && bytes >= tripBytes) faults.push(`the played row: ${TRIPWIRE.window} held ${mb(of[PLAYED_STATE])} MB beside its land at ${of.at}; with the heaviest land (${landWords(land)}) that is ${mb(bytes)} MB, at or over the tripwire of ${TRIPWIRE.mb} MB`);
  return { window: TRIPWIRE.window, of, land, bytes, tripBytes, faults };
}

// THE MENUS' SIDE IS JUDGED BY A PLAYED ROW (RULED, the lead's mails of Dec 10, 2026. pr44, 2:39 PM MT: "the menus
// side is judged as the lands side is, by a played row (held in all with every screen of the menus shown, by
// window, the tripwire of 290 judging it), and the sum by rule stays a told line on that side ... the sum by rule
// is still printed for both sides, and the lands side keeps both judges as today". pr45, 2:48 PM MT: "the judge
// of the menus side is THE BOUND, by window: the most held with every moment of every screen shown, plus the
// bytes of every menus row of which the showing never made a picture, against the tripwire of 290. A row never
// made does not fail by itself: its bytes count against the line as if held, so no row passes by a screen not
// shown ... The rows never made are printed by name with their bytes in each run and written into the checks
// record"). WHY (MEASURED Dec 10, 2026, 2:26 PM MT): the sum by rule holds every picture of the menus at once,
// which no page does (a screen's pictures are let go when another stands), so it stood 8 MB under the danger
// line with a third of the menus still to be painted; the page with every moment shown held 187 MB at the most.
// THE ROW: the record holds, under `menus`, by judged window: `held`, the most the page held IN ALL (every
// texture and render buffer, the base's too) through a showing of every moment of every screen; `at`, the
// moment that count stood after; `moments`, how many were shown; `family`, the window's family of the window
// rule as the page laid it; `made`, the files of the menus that showing made a picture of (asked of the site
// AND a texture of the file's own picture on the card; a fetch alone is none: the kit fetches the bytes of its
// whole register at the start); `never`, those it made none of, each with its bytes.
// THE JUDGE (`menusJudged`): of each window, its `held` and the bytes of every row the ledger marks menus FOR
// THAT WINDOW (the rows without the word of a window, and its own family's) that is not named in `made`, under
// the tripwire. PICK (RULE 24): the ledger reckons the rows never made from its OWN rows and the record's
// `made`, not from the record's `never`: a picture marked menus after the record was written is in neither
// list and so counts as if held, at once, with no played check run between (the record's `never` is what that
// run saw, for a reader). PICK: EVERY window measured is judged and the tripwire's window must be among them:
// a window lays its own family's pictures and its own layouts, so the iPad stands for no other (MEASURED at
// one moment a screen, 2:24 PM MT: the wide window held 9 MB more than the iPad). Of the rows that bear the
// word of a land (LAND_FIELD) one land's alone can stand: of those never made the heaviest land's count.
// The row moves no sum and no peak. The menus' sum by rule (`menusBytes`) is a told line and judges nothing.
export const MENUS_ROW = 'menus';
export const MENUS_STATE = 'held';
/** The line of a row never made in the ledger's file. */
export const NEVER_MADE = 'never made';

/**
 * The menus' played row, from the record's parsed text: by window its family, the bytes held in all at the
 * most, the moment of that count, the moments shown, the files made and the files never made with their bytes.
 * Null where the record holds no such row. A row that names no window, or a window without one of these, is a
 * throw: what was not measured is not under the tripwire.
 */
export function menusRow(record) {
  const windows = record?.[MENUS_ROW];
  if (windows === undefined || windows === null) return null;
  const names = typeof windows === 'object' ? Object.keys(windows) : [];
  if (names.length === 0) throw new Error(`${PAGE_RECORD}: \`${MENUS_ROW}\` names no window.`);
  const row = { windows: {} };
  for (const name of names) {
    const of = windows[name];
    const lacks = (what) => new Error(`${PAGE_RECORD}: \`${MENUS_ROW}\`, window ${name} names no ${what}.`);
    const bytes = of?.[MENUS_STATE];
    if (!Number.isFinite(bytes) || bytes < 0) throw lacks(`bytes of \`${MENUS_STATE}\``);
    if (typeof of.at !== 'string' || of.at === '') throw lacks('moment of its highest count (`at`)');
    if (!(Number.isInteger(of.moments) && of.moments > 0)) throw lacks('count of the moments shown (`moments`)');
    if (!(of.family === null || (typeof of.family === 'string' && of.family !== ''))) throw lacks('family of the window rule (`family`: its name, or null where the page told none)');
    if (!Array.isArray(of.made) || !of.made.every((f) => typeof f === 'string')) throw lacks('list of the files it made a picture of (`made`)');
    const never = of.never;
    if (never === null || typeof never !== 'object' || Array.isArray(never) || !Object.values(never).every((b) => Number.isFinite(b) && b >= 0)) throw lacks('list of the files it made no picture of, each with its bytes (`never`)');
    row.windows[name] = { family: of.family, [MENUS_STATE]: bytes, at: of.at, moments: of.moments, made: [...of.made], never: { ...never } };
  }
  return row;
}

/** The menus' played row as the tree's record gives it; null where no record stands or it holds no such row. */
export function readMenusRow(file = join(ROOT, PAGE_RECORD)) {
  return existsSync(file) ? menusRow(JSON.parse(readFileSync(file, 'utf8'))) : null;
}

/**
 * The rows of the menus one window can hold, of a measure's rows: those without the word of a window and the
 * family's own (`family` null: every one, the heavy side).
 */
export function menusOfWindow(rows, family, families = familiesOf()) {
  return rows.filter((r) => r.group === MENUS && (family === null || (wordOf(r, families)?.includes(family) ?? true)));
}

/**
 * Of rows never made, the bytes that count against the line: every row without the word of a land, and of
 * those that bear it one land's alone, the heaviest (a word that is no land's code counts with every land).
 */
function neverBytesOf(never, codes) {
  const plain = never.filter((r) => landWordOf(r, codes) === null).reduce((n, r) => n + (r.bytes ?? 0), 0);
  const lands = [...new Set(never.flatMap((r) => landWordOf(r, codes) ?? []))];
  return plain + lands.reduce((most, land) => Math.max(most, never.filter((r) => landWordOf(r, codes)?.includes(land)).reduce((n, r) => n + (r.bytes ?? 0), 0)), 0);
}

/** How many of the rows never made a fault names; the rest are counted (the ledger's file names every one). */
const NEVER_NAMED = 5; // a count of a line's own length, no number of the game

/**
 * The judging of the menus' played row (the rule above). `m` is a measure with its `menus` row (null: none).
 * By window: what it held, its rows of the menus, those never made (by name, sorted) and their bytes that
 * count, and the bound; the heaviest window; the tripwire in bytes; and the faults: no row, no window of the
 * tripwire in it, or a window's bound at or over the tripwire. The families and the codes are those the
 * measure was summed with (`sum` hands them on), or the data's.
 */
export function menusJudged(m, families = m.families === undefined ? familiesOf() : m.families, codes = m.codes ?? landCodes()) {
  const tripBytes = TRIPWIRE.bytes;
  const faults = [];
  const windows = Object.entries(m.menus?.windows ?? {}).map(([window, of]) => {
    const mine = menusOfWindow(m.rows, of.family, families);
    const made = new Set(of.made);
    const lacking = mine.filter((r) => !made.has(r.file)).sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : 0));
    const neverBytes = neverBytesOf(lacking, codes);
    return { window, family: of.family, [MENUS_STATE]: of[MENUS_STATE], at: of.at, moments: of.moments, files: mine.length, never: lacking.map((r) => ({ file: r.file, bytes: r.bytes ?? 0 })), neverBytes, bytes: of[MENUS_STATE] + neverBytes };
  });
  if (!m.menus) faults.push(`${PAGE_RECORD} holds no row \`${MENUS_ROW}\`: what the page holds with every moment of every screen of the menus shown is not measured (node tests/doorways/picture-memory-check.mjs --write makes it)`);
  else if (!windows.some((w) => w.window === TRIPWIRE.window)) faults.push(`${PAGE_RECORD}: \`${MENUS_ROW}\` names no window ${TRIPWIRE.window}: the tripwire of ${TRIPWIRE.mb} MB is that window's, and it was not measured`);
  for (const w of windows) {
    if (w.bytes < tripBytes) continue;
    const heavy = [...w.never].sort((a, b) => b.bytes - a.bytes).slice(0, NEVER_NAMED);
    faults.push(`the menus' played row: ${w.window} held ${mb(w[MENUS_STATE])} MB in all at ${w.at} with every moment shown${w.never.length === 0 ? '' : `, and the showing made no picture of ${w.never.length} of its ${w.files} rows of the ${MENUS}, ${mb(w.neverBytes)} MB counted as if held (${heavy.map((r) => `${r.file} ${mb(r.bytes)} MB`).join(', ')}${w.never.length > heavy.length ? `, and ${w.never.length - heavy.length} more: the lines \`${NEVER_MADE}\` of ${LEDGER}` : ''})`}: ${mb(w.bytes)} MB, at or over the tripwire of ${TRIPWIRE.mb} MB`);
  }
  const heaviest = windows.reduce((a, b) => (a === null || b.bytes > a.bytes ? { window: b.window, bytes: b.bytes } : a), null);
  return { windows, heaviest, tripBytes, faults };
}

/**
 * The record's text for the bytes measured, by window (what the played check writes with --write). `played`
 * is the played row by window (`beside`, `at`, `canvas`); without it the record holds the page's row alone.
 * `menus` is the menus' played row by window (`family`, `held`, `at`, `moments`, `made`, `never`), written where it is given.
 * `playedOn` is the name of the tree the page was built from (`treeNamed()`), written where it is given.
 */
export function pageRecordText(windows, played = null, menus = null, playedOn = null) {
  const row = pageRow({ windows });
  const ride = played === null ? null : playedRow({ [PLAYED]: played });
  const shown = menus === null ? null : menusRow({ [MENUS_ROW]: menus });
  return JSON.stringify({
    what: `The textures the page makes itself (the words, and whatever else is of no picture file), in bytes, by judged window: \`${PAGE_STATES[0]}\` while the menus stand with every screen shown, \`${PAGE_STATES[1]}\` in a ride begun after that. Made by \`node tests/doorways/picture-memory-check.mjs --write\` on the built page; never edited by hand. ${LEDGER} counts the heaviest window of each state.`,
    windows: row.windows,
    ...(ride === null ? {} : {
      [`${PLAYED}_what`]: `What a ride begun after the menus were shown holds beside its land's own sheets, in bytes, at the highest count of its heavy moments (a level up, a chest, Pause and the Settings over it, Defeat), by judged window: \`${PLAYED_STATE}\`, the moment of that count (\`at\`) and the canvas's size in px. The canvas's own buffers are the browser's and are NOT in the count. Made by the same command; never edited by hand. ${LEDGER} prints it as a row and judges the window ${TRIPWIRE.window} with the heaviest land against the tripwire of ${TRIPWIRE.mb} MB; it moves no sum and no peak.`,
      [PLAYED]: ride.windows,
    }),
    ...(shown === null ? {} : {
      [`${MENUS_ROW}_what`]: `What the page holds IN ALL (every texture and render buffer on the card, the base's too), in bytes, at the most through a showing of every moment of every screen (window.game.moments()), by judged window: \`${MENUS_STATE}\`, the moment that count stood after (\`at\`), how many moments were shown, the window's family as the page laid it, the files of the ${MENUS} the showing made a picture of (\`made\`: asked of the site and a texture of the file's own picture on the card) and those it made none of, each with its bytes (\`never\`). The ledger judges each window's \`${MENUS_STATE}\` and the bytes of its rows of the ${MENUS} that \`made\` does not name against the tripwire of ${TRIPWIRE.mb} MB. Made by \`node tests/doorways/picture-memory-check.mjs --write\`; never edited by hand.`,
      [MENUS_ROW]: shown.windows,
    }),
    ...(playedOn === null ? {} : {
      [`${PLAYED_ON}_what`]: PLAYED_ON_WHAT,
      [PLAYED_ON]: { name: playedOn.name, of: playedOn.of, uncommitted: playedOn.uncommitted },
    }),
  }, null, 2) + '\n';
}

/** The sheet side and the danger line, read from the plan's sentence. */
export function planLine(text = readFileSync(join(ROOT, PLAN), 'utf8')) {
  const lines = text.split('\n');
  const at = lines.findIndex((l) => /Sprite sheets are \d+ px a side at most/.test(l));
  if (at < 0) throw new Error(`${PLAN} holds no line "Sprite sheets are ... px a side at most".`);
  const side = /Sprite sheets are (\d+) px a side at most/.exec(lines[at]);
  const danger = /danger line at about (\d+) MB/.exec(lines[at]);
  if (!danger) throw new Error(`${PLAN} l.${at + 1} names no danger line in MB.`);
  return { line: at + 1, sideMax: Number(side[1]), dangerMb: Number(danger[1]), dangerBytes: Number(danger[1]) * BYTES_A_MB };
}

/** The codes of the lands, from the data. */
export function landCodes() {
  return JSON.parse(readFileSync(join(ROOT, 'src', 'data', 'levels.json'), 'utf8')).lands.map((l) => l.code);
}

const ascii = (bytes, from, to) => String.fromCharCode(...bytes.subarray(from, to));

/** The width and height a picture file names in its own header; null when this reader cannot tell. */
export function pictureSize(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  // PNG: the signature, then the IHDR chunk with width and height.
  if (bytes.length >= 24 && ascii(bytes, 1, 4) === 'PNG' && ascii(bytes, 12, 16) === 'IHDR') {
    return { width: view.getUint32(16), height: view.getUint32(20) };
  }
  if (bytes.length >= 10 && (ascii(bytes, 0, 6) === 'GIF87a' || ascii(bytes, 0, 6) === 'GIF89a')) {
    return { width: view.getUint16(6, true), height: view.getUint16(8, true) };
  }
  if (bytes.length >= 26 && ascii(bytes, 0, 2) === 'BM') {
    return { width: Math.abs(view.getInt32(18, true)), height: Math.abs(view.getInt32(22, true)) };
  }
  if (bytes.length >= 30 && ascii(bytes, 0, 4) === 'RIFF' && ascii(bytes, 8, 12) === 'WEBP') {
    const kind = ascii(bytes, 12, 16);
    if (kind === 'VP8X') {
      const u24 = (o) => bytes[o] | (bytes[o + 1] << 8) | (bytes[o + 2] << 16);
      return { width: u24(24) + 1, height: u24(27) + 1 };
    }
    if (kind === 'VP8L') {
      const b = view.getUint32(21, true);
      return { width: (b & 0x3fff) + 1, height: ((b >>> 14) & 0x3fff) + 1 };
    }
    if (kind === 'VP8 ') return { width: view.getUint16(26, true) & 0x3fff, height: view.getUint16(28, true) & 0x3fff };
    return null;
  }
  // KTX 2: the identifier, the format, the type size, then width and height.
  if (bytes.length >= 28 && ascii(bytes, 1, 7) === 'KTX 20') {
    return { width: view.getUint32(20, true), height: view.getUint32(24, true) };
  }
  // JPEG: the first start-of-frame marker holds height and width.
  if (bytes.length >= 4 && bytes[0] === 0xff && bytes[1] === 0xd8) {
    let o = 2;
    while (o + 9 < bytes.length) {
      if (bytes[o] !== 0xff) { o += 1; continue; }
      const marker = bytes[o + 1];
      const frame = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
      if (frame) return { width: view.getUint16(o + 7), height: view.getUint16(o + 5) };
      if (marker === 0xd8 || (marker >= 0xd0 && marker <= 0xd7) || marker === 0x01 || marker === 0xff) { o += marker === 0xff ? 1 : 2; continue; }
      o += 2 + view.getUint16(o + 2);
    }
    return null;
  }
  // AVIF and its kin: the first `ispe` box holds width and height.
  if (bytes.length >= 12 && ascii(bytes, 4, 8) === 'ftyp') {
    for (let o = 0; o + 20 <= bytes.length; o++) {
      if (bytes[o] === 0x69 && ascii(bytes, o, o + 4) === 'ispe') return { width: view.getUint32(o + 8), height: view.getUint32(o + 12) };
    }
    return null;
  }
  return null;
}

/** Every picture file under a folder, by its path from that folder, sorted. */
export function pictureFiles(dir) {
  const found = [];
  const walk = (d) => {
    for (const name of readdirSync(d).sort()) {
      const path = join(d, name);
      if (statSync(path).isDirectory()) walk(path);
      else if (PICTURE_ENDINGS.includes(name.split('.').pop().toLowerCase())) found.push(relative(dir, path).split(sep).join('/'));
    }
  };
  if (existsSync(dir)) walk(dir);
  return found.sort();
}

/**
 * The land a picture belongs to, or the base; with a hold of "menus", "over" or "asked" and no land in its
 * path, the group of that word. A hold that speaks against the path (a land's sheet marked with any word)
 * leaves the picture with its land: `sum` names the fault.
 */
export function groupOf(path, codes, hold = null) {
  const parts = path.toLowerCase().split(/[/._-]/);
  const land = codes.find((c) => parts.includes(c.toLowerCase()));
  if (land !== undefined) return land;
  return WORDED.includes(hold) ? hold : BASE;
}

/**
 * The hold each picture's pack names: every pack.json under a folder, each row of its `sheets[]` that carries
 * the field, by the picture's path from that folder. A row without the field is not in the map.
 */
export function holdsOf(dir, read = (p) => readFileSync(p)) {
  return fieldOf(dir, read, HOLD_FIELD);
}

/** A field of the packs' rows, by picture: every pack.json under a folder, each row of its `sheets[]` that carries it. */
function fieldOf(dir, read, field) {
  const found = new Map();
  const walk = (d) => {
    for (const name of readdirSync(d).sort()) {
      const path = join(d, name);
      if (statSync(path).isDirectory()) walk(path);
      else if (name === PACK_FILE) {
        const pack = JSON.parse(Buffer.from(read(path)).toString('utf8'));
        for (const row of Array.isArray(pack?.sheets) ? pack.sheets : []) {
          if (row === null || typeof row !== 'object' || typeof row.file !== 'string' || row[field] === undefined) continue;
          found.set(relative(dir, join(d, row.file)).split(sep).join('/'), row[field]);
        }
      }
    }
  };
  if (existsSync(dir)) walk(dir);
  return found;
}

// A PICTURE OF ONE WINDOW IS COUNTED WITH ITS WINDOW ALONE (the third screens' agent's finding of Dec 5, 2026,
// 4:13 AM MT, for kit/REQUESTS.md R132; the lead's yes of 4:59 AM MT: "the ledger counts the rows without the
// window's word plus the heaviest family's, read from pack.json sheets[]"). A row of a pack's `sheets[]` may
// carry `window` (the kit's WINDOW_KEY; the screens' reader, src/ui/kit-register.ts `KitPart.window`): a family
// of the window rule (src/data/ui/rules.json `shapes`), or a list of them where windows share a picture. A
// window fetches and decodes the rows of its own family alone, and lets the old family's go when it is turned
// (STATED by the third screens' agent, 5:00 AM MT: one texture of a painting at any time, held by
// tests/ui/paint-title.test.ts on his branch), so no window holds two families' pictures together. THE RULE: of
// the pictures that carry the word, the sums and the peak count those of ONE family, the one whose window
// stands highest (the peak with its rows; of equals the heavier rows, then the first by name). Every picture
// keeps its row; the rows in no sum are named in lines of their own. PICK (the lead's yes of 4:59 AM MT covers
// the loaded bytes; this is mine): the KEPT bytes count every file, whatever its window: a window that changes
// its family (a phone turned, a computer's window pulled narrow) keeps what it fetched, so the sure worst is
// all of them. A word that is no family is a fault, and its picture is counted in every window (the heavy side).
export const WINDOW_FIELD = 'window';
export const RULES = 'src/data/ui/rules.json';
export const OTHER_WINDOW = 'another window\'s';
export const WINDOW_WHY = `a window loads the pictures of its own family alone (a pack's \`${WINDOW_FIELD}\`), so of the pictures that carry the word the sums and the peak count those of the window that stands highest; these rows are another window's and are in no sum; their files' kept bytes are counted (a window that changes its family keeps what it fetched)`;

/** The families of the window rule, as the data names them. */
export function familiesOf() {
  return Object.keys(JSON.parse(readFileSync(join(ROOT, RULES), 'utf8')).shapes);
}

/**
 * The word of its window each picture's pack names: every pack.json under a folder, each row of its `sheets[]`
 * that carries the field, by the picture's path from that folder, as the pack says it (a family, or a list).
 */
export function windowsOf(dir, read = (p) => readFileSync(p)) {
  return fieldOf(dir, read, WINDOW_FIELD);
}

/** The families a row's word names; null where the row carries none or the word is no family and no list of families. */
function wordOf(row, families) {
  const word = row[WINDOW_FIELD];
  if (word === undefined || word === null) return null;
  const list = typeof word === 'string' ? [word] : word;
  if (!Array.isArray(list) || list.length === 0 || !list.every((f) => typeof f === 'string' && (families === null || families.includes(f)))) return null;
  return list;
}

// A PICTURE OF ONE LAND IS COUNTED WITH ITS LAND ALONE (RULED, the lead's mail of Dec 10, 2026, 2:39 PM MT, pr44,
// for row R225 of kit/REQUESTS.md, the kit builder's ask: "a word land on a packs row, read as the word window is
// read ... the ledgers half, that of rows bearing the word land the ledger counts those of ONE land alone; the
// loaders half goes to the third screens helper (src/ui/kit-register.ts, src/ui/paint.ts)"). A row of a pack's
// `sheets[]` may carry `land`: a land's code (src/data/levels.json), or a list of codes where lands share a
// picture. It is a picture a screen of the menus shows of one land at a time (a land's own view on the map),
// so no page holds two lands' together. THE RULE, as the window's: of the pictures that carry the word, the
// sums count those of ONE land, the one that stands highest (of equals the heavier rows, then the first by
// name); every picture keeps its row, and the rows in no sum are named in lines of their own. The word puts no
// picture into a land's group: a land's own sheets are told by their path, as before, and are held in a ride;
// these are held as their `hold` says. The KEPT bytes count every file, whatever its land (PICK, the sure worst,
// as the window's: what was fetched is kept). A word that is no land's code is a fault, and its picture is
// counted with every land (the heavy side). UNTIL THE LOADER'S HALF IS BUILT the page may hold more than one
// land's: the played check measures what it holds, and the menus' played row judges it.
export const LAND_FIELD = 'land';
export const OTHER_LAND = 'another land\'s';
export const LAND_WHY = `a screen shows the pictures of one land at a time (a pack's \`${LAND_FIELD}\`), so of the pictures that carry the word the sums count those of the land that stands highest; these rows are another land's and are in no sum; their files' kept bytes are counted (what was fetched is kept)`;

/**
 * The word of its land each picture's pack names: every pack.json under a folder, each row of its `sheets[]`
 * that carries the field, by the picture's path from that folder, as the pack says it (a code, or a list).
 */
export function landsOf(dir, read = (p) => readFileSync(p)) {
  return fieldOf(dir, read, LAND_FIELD);
}

/** The lands a row's word names; null where the row carries none or the word is no code and no list of codes. */
function landWordOf(row, codes) {
  const word = row[LAND_FIELD];
  if (word === undefined || word === null) return null;
  const list = typeof word === 'string' ? [word] : word;
  if (!Array.isArray(list) || list.length === 0 || !list.every((c) => typeof c === 'string' && (codes === null || codes === undefined || codes.includes(c)))) return null;
  return list;
}

// A PAGE PAINTING IS COUNTED WITH ITS PAGE ALONE (RULED, the lead's kt110 (4) of Dec 12, 2026, the keeper's row
// O3483: "the page paintings that never stand together (the Ending, the forge, Mount won and the like) are held
// ONE AT A TIME: the app takes a page painting up when its page opens and lets it go when the page closes, and
// the measure counts the heaviest of them, not their sum ... THE MEASURE NEVER COUNTS LESS THAN THE APP HOLDS").
// A row of a pack's `sheets[]` may carry `screens` (the kit's SCREENS_KEY; the screens' reader,
// src/ui/kit-register.ts `KitPart.screens`): the ids of the screens whose layouts lay the picture, ALWAYS A LIST
// (the kit builder's name and form, his mail of Dec 12, 2026, 9:31 PM MT). The loader holds such a row only
// while a screen of its list is the one told, and lets the left page's rows go before the told page's are
// fetched (src/ui/paint.ts `ScreenTeller`, held by tests/ui/paint-screen.test.ts), so no page holds the
// paintings of two pages together. THE RULE: in each group of `PAGED` (the pictures marked menus and over), of
// the rows that carry the word those of ONE page are counted, the page whose rows of that group weigh most (of
// equals the first by name); a row two pages lay counts under each. PICKS (the scaffold builder's, rule 24):
// (1) THE HEAVIEST PAGE IS TAKEN GROUP BY GROUP, not one page for the whole ledger: the page heaviest among the
// menus need not be the one heaviest over a land, and the sum of the two heaviest is never under what any one
// page holds; to undo, take one page for both. (2) The KEPT bytes count every file, whatever its page, as the
// window's and the land's: what was fetched is kept. (3) A word that is no list of ids is a fault and its
// picture is counted under every page; so is the word on a picture of another group (the base, a land, the
// pictures marked asked): the heavy side, said. (4) Which screens the data has is not asked here: an id no
// screen bears is a page of its own and is still counted by its weight, never left out.
// NOT HELD HERE: that the pack's row and the register's row of one picture carry the same list (the kit's tool
// writes both; were the pack's alone to carry it, this ledger would count less than the app holds).
export const SCREENS_FIELD = 'screens';
export const OTHER_PAGE = 'another page\'s';
export const PAGED = [MENUS, OVER];
export const SCREENS_WHY = `a page painting is held only while a screen of its list stands (a pack's \`${SCREENS_FIELD}\`), so of the pictures marked ${PAGED.join(' and ')} that carry the word each of the two sums counts those of the page that weighs most in it; these rows are another page's and are in no sum; their files' kept bytes are counted (what was fetched is kept)`;

/**
 * The word of its page each picture's pack names: every pack.json under a folder, each row of its `sheets[]`
 * that carries the field, by the picture's path from that folder, as the pack says it (a list of screens' ids).
 */
export function screensOf(dir, read = (p) => readFileSync(p)) {
  return fieldOf(dir, read, SCREENS_FIELD);
}

/** The screens a row's word names; null where the row carries none or the word is no list of ids (strings, none empty, one at least). */
function screensWordOf(row) {
  const word = row[SCREENS_FIELD];
  if (word === undefined || word === null) return null;
  if (!Array.isArray(word) || word.length === 0 || !word.every((id) => typeof id === 'string' && id.length > 0)) return null;
  return word;
}

/** Whether a row is held by its page: it carries the word, well made, and is of a group the word is read in. */
const paged = (r) => PAGED.includes(r.group) && screensWordOf(r) !== null;

/** The page whose rows of a list weigh most (the first of equals by name); null where no row of it is held by its page. */
function heaviestPage(list) {
  const named = [...new Set(list.filter(paged).flatMap((r) => screensWordOf(r)))].sort();
  const weight = (page) => list.reduce((n, r) => n + (paged(r) && screensWordOf(r).includes(page) ? r.bytes ?? 0 : 0), 0);
  return named.reduce((best, page) => (best === null || weight(page) > weight(best) ? page : best), null);
}

// THE BROWSER'S OWN PICTURES ARE LEFT OUT (the lead's ruling of Dec 5, 2026, 1:53 AM MT: the six exports of
// the app's icon that the page never draws "leave the base's count ... by a rule that names why (a file the
// browser fetches for itself, never a texture)"; MEASURED the same night by name in the four judged windows,
// through the menus, the screens over a ride, the rides and the heavy ride: no page asked for one of them).
// THE RULE: a picture that the page's own head names as its icon, or its web manifest names under `icons`,
// and that no pack holds by a word of `hold`, is counted in no group, in no sum and in no peak. It keeps a
// line of its own in the ledger's file (`# left out`), so no shipped picture is without one. A picture named
// there that a pack holds is drawn by the page and is counted as its hold says. The played check holds, in
// every judged window, that no page asks for a left-out file: the day one is drawn, that line is red.
/** The name on `window` of the clock a reader hands the page's count (TALLY_SCRIPT): a function that gives ms. */
export const CLOCK_DOOR = '__pictureClock';
/** The word of a left-out picture's line in the ledger's file, and why it is left out. */
export const LEFT_OUT = 'left out';
export const LEFT_OUT_WHY = 'the browser\'s own: a picture the page\'s head or its manifest names and no pack holds; the browser fetches it for itself (the tab, the home screen), never a texture';
/** The page, and the word of its head that names its web manifest; the words of a head's link that name a picture of the browser's own. */
export const PAGE = 'index.html';
export const HEAD_OWN = ['icon', 'apple-touch-icon'];

/**
 * THE TREE A RECORD WAS PLAYED ON (the tools builder's finding of Dec 10, 2026, 11:11 PM MT; the lead's tb198
 * and tb199; built in the prober's file by his yes of Dec 11, 12:08 AM MT). The paths the page is built from:
 * the name is of these, not of the commit and not of the whole tree, so a commit of the record itself, of the
 * ledger or of a report does not turn a record into a record of another tree.
 * PICK (no plan line names what a page is built from; vite.config.ts: the page, the sources, what ships, the
 * config the sources read, the build's own setting and the lock of what it is built with; and what those reach
 * outside themselves: the boot list the setting reads, vite.config.ts l.5, and the one file of each body's
 * folder that src/world/bodies/top.ts l.19 and sight.ts l.23 take into the page by a glob): to undo, cut a path.
 * PICK (the prober's line of Dec 11, 2026, 12:45 AM MT: the build's own hand is the tools builder's to pick):
 * the tools that RUN the build (tools/build.mjs, tools/config-env.mjs and what they read under tools/) are not
 * paths the page is built FROM, so a rev of the tools turns no record into a record of another tree. To undo:
 * add `tools`. tests/tools/picture-record-tree.test.ts holds both: what the setting and the entry reach.
 * A PATH WITH A STAR names many files, the star standing for one name between two edges of a folder and no
 * more: its name is one name of the files that fit, each with git's own name of it.
 */
export const BUILT_FROM = Object.freeze([PAGE, 'src', SHIPS, 'config', 'vite.config.ts', 'package-lock.json', 'pipeline/art/boot-list.mjs', 'assets-src/body-*/top.json', 'assets-src/body-*/release.json']);
const STAR = '*';
/** Whether a file lies under a path of BUILT_FROM: the path itself, a file of its folder, or a file that fits its star. */
function liesUnder(path) {
  if (!path.includes(STAR)) return (file) => file === path || file.startsWith(`${path}/`);
  const fits = new RegExp(`^${path.split(STAR).map((part) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('[^/]*')}$`);
  return (file) => fits.test(file);
}
/**
 * The one word `uncommitted` holds where git could not say what is uncommitted (`git status` said no: an index
 * it cannot read, a lock, a clone that lacks an object the reading wants). No path, and a list still, so that
 * every reader of the field reads it and none takes the tree for a clean one (the prober's measure of Dec 11,
 * 2026, 8:30 AM MT: status exit 128, and the name said [] where it had said ["src"] a moment before).
 * PICK, by his leave ("in the form you pick"; no line of the plan settles it): a word in the list, not a
 * field beside it, since a reader that knows no new field would read an empty list as clean. Undone by one line.
 */
export const NOT_READ = '(not read: git status said no)';
/** The record's field of the tree it was played on, and what the record says of it. */
export const PLAYED_ON = 'played_on';
const PLAYED_ON_WHAT = `The tree the page was built from when this record was written, by \`node tests/doorways/picture-memory-check.mjs --write\` alone: \`of\`, git's own name of each path the page is built from (${BUILT_FROM.join(', ')}) at the commit checked out, a path with a star by one name of the files that fit it; \`name\`, one name of them all; \`uncommitted\`, the paths of them that held changes not committed, which the name does not tell, or the one word \`${NOT_READ}\` where git could not say them. The ledger's check says a record of another tree in a line of its own and does not judge it.`;
const SHORT = 12; // the letters of a name a line prints: a count of the line's own, no number of the game
const GIT_SAYS_BYTES = 64 * 1024 * 1024; // the room for git's list of a folder's files: a size of this reading's own, no number of the game

/** What git says in a folder, with no fetch for what the clone does not hold and no lock taken; null where git says no. */
function gitSays(root, words) {
  try {
    return execFileSync('git', ['--no-optional-locks', ...words], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], env: { ...process.env, GIT_NO_LAZY_FETCH: '1' }, maxBuffer: GIT_SAYS_BYTES });
  } catch { return null; }
}

/**
 * The name of what the page is built from in a tree: `{ name, of, uncommitted }`. `of` is git's own name of
 * each path of BUILT_FROM at HEAD (trees alone: no blob is read, so a cut, blobless clone names its tree with
 * no fetch), a path with a star by one name of the files that fit it (each file's path and git's name of it);
 * `name` one name of them all; `uncommitted` the paths that hold changes not committed, a file git has not
 * seen too, read with no search for a rename (under the no-fetch word that search stops at a blob a cut clone
 * does not hold); where git cannot say them, the one word NOT_READ, never an empty list. A folder that is no
 * tree of git, or one with no commit, names nothing: `name` null.
 */
export function treeNamed(root = ROOT, paths = BUILT_FROM) {
  const rows = (said) => said.split('\n').filter((line) => line.length > 0).map((line) => { const [meta, path] = line.split('\t'); return [path, meta.split(' ')[2]]; });
  const whole = paths.filter((path) => !path.includes(STAR));
  const listed = gitSays(root, ['ls-tree', 'HEAD', '--', ...whole]);
  if (listed === null) return { name: null, of: {}, uncommitted: [] };
  const ids = new Map(rows(listed));
  // A path with a star: every file of the folder before its star, by the trees alone, and those of them that fit.
  for (const path of paths.filter((one) => one.includes(STAR))) {
    const fit = rows(gitSays(root, ['ls-tree', '-r', 'HEAD', '--', dirname(path.slice(0, path.indexOf(STAR)))]) ?? '').filter(([file]) => liesUnder(path)(file));
    if (fit.length > 0) ids.set(path, createHash('sha256').update(fit.map(([file, id]) => `${file}\t${id}\n`).join('')).digest('hex'));
  }
  const of = Object.fromEntries(paths.map((path) => [path, ids.get(path) ?? null]));
  const status = gitSays(root, ['status', '--porcelain', '-z', '--no-renames', '--untracked-files=all', '--', ...paths.map((path) => (path.includes(STAR) ? `:(glob)${path}` : path))]);
  const changed = (status ?? '').split('\0').filter((entry) => entry.length > 0).map((entry) => (/^[ MTADRCU?!]{2} /.test(entry) ? entry.slice(3) : entry));
  // Git said no: what is uncommitted is NOT READ, and the tree is not said to be a clean one.
  const uncommitted = status === null ? [NOT_READ] : paths.filter((path) => changed.some(liesUnder(path)));
  const name = createHash('sha256').update(paths.map((path) => `${path}\t${of[path] ?? '-'}\n`).join('')).digest('hex');
  return { name, of, uncommitted };
}

/** The tree a record names, as the record's file gives it; null where the record names none or is not there. */
export function readPlayedOn(file = join(ROOT, PAGE_RECORD)) {
  if (!existsSync(file)) return null;
  const on = JSON.parse(readFileSync(file, 'utf8'))?.[PLAYED_ON];
  return on !== null && typeof on === 'object' && typeof on.name === 'string' && on.of !== null && typeof on.of === 'object' && Array.isArray(on.uncommitted) ? { name: on.name, of: on.of, uncommitted: on.uncommitted } : null;
}

/**
 * What the ledger's check SAYS of the tree a record was played on, a line a thing, none where the record is
 * of this tree with all committed. SAID, NOT RED (the lead's tb199 (2): "that line alone does not turn the
 * exit, and the played check judges"; by pr52 a laid tree carries the prober's record until the write owed
 * once, so a red here would be a red on every laid tree).
 */
export function recordTreeSaid(playedOn, here) {
  const short = (name) => String(name).slice(0, SHORT);
  if (playedOn === null || playedOn === undefined) return [`${PAGE_RECORD} names no tree it was played on (written before the name was kept): whether it is of this tree is not told here; the played check judges`];
  if (here.name === null) return [`this folder names no tree (git names none here): the record, played on ${short(playedOn.name)}, is held to none`];
  const said = [];
  if (playedOn.name !== here.name) {
    const differ = [...new Set([...Object.keys(playedOn.of), ...Object.keys(here.of)])].filter((path) => playedOn.of[path] !== here.of[path]);
    said.push(`${PAGE_RECORD} is a record of another tree: played on ${short(playedOn.name)}, this tree is ${short(here.name)}; they differ under ${differ.join(', ')}; the played check judges`);
  }
  const paths = (list) => list.filter((path) => path !== NOT_READ);
  if (playedOn.uncommitted.includes(NOT_READ)) said.push(`${PAGE_RECORD} was played on a tree whose changes not committed were not read (git status said no there): its name tells what was committed alone, and it is not said to have been a clean tree`);
  if (paths(playedOn.uncommitted).length > 0) said.push(`${PAGE_RECORD} was played on a tree that held changes not committed under ${paths(playedOn.uncommitted).join(', ')}: its name tells what was committed alone`);
  if (here.uncommitted.includes(NOT_READ)) said.push(`whether this tree holds changes not committed was not read (git status said no here): the record is held to the name alone, and this tree is not said to be a clean one`);
  if (paths(here.uncommitted).length > 0) said.push(`this tree holds changes not committed under ${paths(here.uncommitted).join(', ')}: it is not the tree its name tells, and the record is held to the name alone`);
  return said;
}
const HEAD_MANIFEST = 'manifest';

/**
 * THE BROWSER'S OWN PICTURES: the files under the shipped folder that the page's own head names as its icon
 * (a link whose rel is one of HEAD_OWN) or that its web manifest names under `icons`. The browser fetches
 * such a file for itself (the tab, the home screen); the page asks for it only where a pack names it too.
 * Each with `by`, where it is named. No file's name is typed here: the page and its manifest are read.
 * `page` is the page's text, `manifestOf(href)` the text of the manifest the head names (null where none).
 */
export function browsersOwn({ root = ROOT, page = existsSync(join(root, PAGE)) ? readFileSync(join(root, PAGE), 'utf8') : '', manifestOf = (href) => (existsSync(join(root, SHIPS, href)) ? readFileSync(join(root, SHIPS, href), 'utf8') : null) } = {}) {
  const plain = (href) => href.replace(/^\.?\//, '');
  const found = new Map();
  let manifest = null;
  for (const [tag] of page.matchAll(/<link\b[^>]*>/g)) {
    const rel = /\brel="([^"]*)"/.exec(tag)?.[1] ?? '';
    const href = /\bhref="([^"]*)"/.exec(tag)?.[1];
    if (href === undefined) continue;
    if (rel === HEAD_MANIFEST) manifest = plain(href);
    else if (HEAD_OWN.includes(rel) && !found.has(plain(href))) found.set(plain(href), `${PAGE}, link rel="${rel}"`);
  }
  if (manifest !== null) {
    const text = manifestOf(manifest);
    if (text === null) throw new Error(`${PAGE} names the manifest ${manifest} and ${SHIPS}/ holds no such file.`);
    const under = manifest.includes('/') ? manifest.slice(0, manifest.lastIndexOf('/') + 1) : '';
    for (const icon of JSON.parse(text).icons ?? []) {
      const file = under + plain(String(icon.src));
      if (!found.has(file)) found.set(file, `${manifest}, icons`);
    }
  }
  return [...found].map(([file, by]) => ({ file, by })).sort((x, y) => (x.file < y.file ? -1 : x.file > y.file ? 1 : 0));
}

/** The heaviest level of each land the tree's table names (src/app/doorways/level-table.mjs); null where the tree holds no table. */
export function treeLevels(codes = landCodes()) {
  const file = join(ROOT, LEVELS);
  return existsSync(file) ? heaviestLevels(levelsOf(readFileSync(file, 'utf8')), codes) : null;
}

/** The ledger's rows and sums of the pictures under a folder (`levels`: the heaviest level of each land the table names, or null). */
export function measure({ dir = join(ROOT, SHIPS), plan = planLine(), codes = landCodes(), read = (p) => readFileSync(p), holds = holdsOf(dir, read), windows = windowsOf(dir, read), lands = landsOf(dir, read), screens = screensOf(dir, read), families = familiesOf(), forecasts = resolve(dir) === join(ROOT, SHIPS) ? forecastsOf(ROOT, codes) : [], page = resolve(dir) === join(ROOT, SHIPS) ? readPageRow() : null, played = resolve(dir) === join(ROOT, SHIPS) ? readPlayedRow() : null, menus = resolve(dir) === join(ROOT, SHIPS) ? readMenusRow() : null, own = resolve(dir) === join(ROOT, SHIPS) ? browsersOwn() : [], levels = resolve(dir) === join(ROOT, SHIPS) ? treeLevels(codes) : null } = {}) {
  const all = pictureFiles(dir).map((file) => {
    const packed = new Uint8Array(read(join(dir, file)));
    const size = pictureSize(packed);
    const hold = holds.get(file) ?? null;
    const group = groupOf(file, codes, hold);
    // What the kit keeps of a picture of the menus, or of one marked over or asked, while it is released: the file itself, byte for byte.
    return { group, file, width: size?.width ?? null, height: size?.height ?? null, bytes: size ? size.width * size.height * BYTES_A_PIXEL : null, hold, kept: KEPT.includes(group) ? packed.length : 0, ...(windows.has(file) ? { [WINDOW_FIELD]: windows.get(file) } : {}), ...(lands.has(file) ? { [LAND_FIELD]: lands.get(file) } : {}), ...(screens.has(file) ? { [SCREENS_FIELD]: screens.get(file) } : {}) };
  });
  // The browser's own pictures that no pack holds are left out of every count (the rule above).
  const byOf = (r) => (r.hold === null ? own.find((o) => o.file === r.file)?.by : undefined);
  const rows = all.filter((r) => byOf(r) === undefined);
  const leftOut = all.filter((r) => byOf(r) !== undefined).map((r) => ({ file: r.file, width: r.width, height: r.height, bytes: r.bytes, by: byOf(r) }));
  // The forecast of each land whole (src/app/doorways/picture-forecast.mjs) rides with the measure and judges
  // nothing: it is no part of a sum, of the peak or of a fault. Only the shipped folder itself has one.
  // The played row rides with the measure too and moves no sum: playedJudged judges it of its own. So does the
  // menus' played row: menusJudged judges it.
  return { ...sum(rows, plan, codes, page, families, levels), leftOut, forecasts, played, menus };
}

/**
 * The sums and the faults of a list of rows (kept apart from the files, so a test can hand it rows).
 * THE TWO SIDES (the lead's ruling of Dec 10, 2026, 2:39 PM MT, pr44): the menus and a land are never held
 * together. THE PEAK is the LANDS' side: the base, the pictures marked over and asked, the kept bytes, the
 * heaviest land and what the page makes in a ride; the danger line judges it. THE MENUS' side by rule
 * (`menusBytes`: the same beside the menus and what the page makes while they are shown) holds every picture
 * of the menus at once, which no page does: it is a told line and judges nothing; the menus' played row
 * judges that side (`menusJudged`). Until that ruling the peak was the heavier of the two.
 */
export function sum(rows, plan = planLine(), codes = landCodes(), page = null, families = familiesOf(), levels = null) {
  const [shown, ride] = PAGE_STATES.map((state) => page?.[state]?.bytes ?? 0);
  // The kept bytes (the menus' files, and the files marked over and asked) are held beside whichever of them
  // stands; every file's, whatever its window or its land (what was fetched is kept).
  const keptBytes = rows.reduce((n, r) => n + (KEPT.includes(r.group) ? r.kept ?? 0 : 0), 0);
  const keptOf = (group) => rows.reduce((n, r) => n + (r.group === group ? r.kept ?? 0 : 0), 0);
  /** The sums and the two sides of the rows one window can hold with one land's pictures. */
  const reckon = (counted) => {
    const groups = [BASE, OVER, ASKED, MENUS, ...codes].map((group) => {
      const all = counted.filter((r) => r.group === group);
      // A PAGE PAINTING WITH ITS PAGE ALONE (the rule above): of the rows held by their page, the heaviest page's.
      const page = heaviestPage(all);
      const mine = page === null ? all : all.filter((r) => !paged(r) || screensWordOf(r).includes(page));
      const whole = mine.reduce((n, r) => n + (r.bytes ?? 0), 0);
      // A land the table names is counted by its heaviest level (the rule above); its whole stays beside it.
      const most = mine.length > 0 ? levels?.get(group) : undefined;
      return most === undefined ? { group, files: mine.length, bytes: whole, ...(page === null ? {} : { page }) } : { group, files: mine.length, bytes: most.bytes, whole, level: most.level };
    });
    const of = (group) => groups.find((g) => g.group === group);
    // The pictures marked over and asked can stand beside the menus and beside a land: counted whole with either.
    const beside = { [OVER]: of(OVER).bytes, [ASKED]: of(ASKED).bytes };
    // The heaviest land (the first of equals) stands beside the base in a ride; the menus stand there while they are shown.
    const heaviest = codes.map(of).reduce((a, b) => (a === null || b.bytes > a.bytes ? b : a), null) ?? { group: null, files: 0, bytes: 0 };
    const common = of(BASE).bytes + beside[OVER] + beside[ASKED] + keptBytes;
    const peakBytes = common + heaviest.bytes + ride;
    const menusBytes = common + of(MENUS).bytes + shown;
    return { groups, beside, heaviest, pageBytes: ride, peakBytes, menusBytes, standBytes: Math.max(peakBytes, menusBytes) };
  };
  // The pictures of one window alone and of one land alone (the rules above): each family named and each land
  // named is weighed with the rows without the word and its own, and the pair that stands highest is counted
  // (by the heavier of its two sides; of equals the heavier rows, then the first by name).
  const familiesNamed = [...new Set(rows.flatMap((r) => wordOf(r, families) ?? []))].sort();
  const landsNamed = [...new Set(rows.flatMap((r) => landWordOf(r, codes) ?? []))].sort();
  const ofFamily = (family) => (r) => family === null || (wordOf(r, families)?.includes(family) ?? true);
  const ofLand = (land) => (r) => land === null || (landWordOf(r, codes)?.includes(land) ?? true);
  const worded = (r) => wordOf(r, families) !== null || landWordOf(r, codes) !== null;
  const bytesOf = (list) => list.reduce((n, r) => n + (r.bytes ?? 0), 0);
  const tried = (familiesNamed.length > 0 ? familiesNamed : [null]).flatMap((family) => (landsNamed.length > 0 ? landsNamed : [null]).map((land) => {
    const counted = rows.filter((r) => ofFamily(family)(r) && ofLand(land)(r));
    return { window: family, land, bytes: bytesOf(counted.filter(worded)), ...reckon(counted) };
  }));
  const best = tried.reduce((a, b) => (b.standBytes > a.standBytes || (b.standBytes === a.standBytes && b.bytes > a.bytes) ? b : a));
  const { groups, beside, heaviest, pageBytes, peakBytes, menusBytes } = best;
  const ownOf = (family) => rows.filter((r) => wordOf(r, families)?.includes(family));
  const windows = familiesNamed.length === 0 ? null : { counted: best.window, of: familiesNamed.map((family) => ({ window: family, files: ownOf(family).length, bytes: bytesOf(ownOf(family)), peakBytes: Math.max(...tried.filter((t) => t.window === family).map((t) => t.standBytes)) })) };
  const ownOfLand = (land) => rows.filter((r) => landWordOf(r, codes)?.includes(land));
  const lands = landsNamed.length === 0 ? null : { counted: best.land, of: landsNamed.map((land) => ({ land, files: ownOfLand(land).length, bytes: bytesOf(ownOfLand(land)) })) };
  // The pages named by the rows held by their page, and the page counted in each of the two groups (null where the group has no such row).
  const pagesNamed = [...new Set(rows.filter(paged).flatMap((r) => screensWordOf(r)))].sort();
  const ownOfPage = (page) => rows.filter((r) => paged(r) && screensWordOf(r).includes(page));
  const pages = pagesNamed.length === 0 ? null : { counted: Object.fromEntries(PAGED.map((group) => [group, groups.find((g) => g.group === group).page ?? null])), of: pagesNamed.map((page) => ({ page, files: ownOfPage(page).length, bytes: bytesOf(ownOfPage(page)) })) };
  const levelOf = (group) => groups.find((g) => g.group === group)?.level;
  const words = (peakWith) => besideWords(keptBytes, peakWith, { beside, keptOnlyMenus: keptOf(MENUS) === keptBytes, pageBytes, level: levelOf(peakWith) });
  const menusWords = besideWords(keptBytes, groups.find((g) => g.group === MENUS).files > 0 ? MENUS : null, { beside, keptOnlyMenus: keptOf(MENUS) === keptBytes, pageBytes: shown });
  const faults = [];
  // The table must be of these packs: its whole of a land is the ledger's sum of the land, and no level weighs more.
  const leveled = levels === null || levels === undefined ? null : groups.filter((g) => g.level !== undefined).map((g) => ({ land: g.group, level: g.level, bytes: g.bytes, whole: g.whole }));
  for (const l of leveled ?? []) {
    const said = levels.get(l.land).whole;
    if (said !== null && said !== l.whole) faults.push(`${LEVELS}: the whole of ${l.land} is ${said} bytes there and ${l.whole} bytes by this ledger's rows: the table is not of these packs; make it again (its first line names its maker)`);
    else if (l.bytes > l.whole) faults.push(`${LEVELS}: ${l.level} weighs ${l.bytes} bytes, more than its land ${l.land} whole (${l.whole} bytes): the table is not of these packs`);
  }
  for (const r of rows) {
    const hold = r.hold ?? null;
    if (hold !== null && !HOLDS.includes(hold)) faults.push(`${r.file}: its pack's ${HOLD_FIELD} is ${JSON.stringify(hold)}; the holds are ${HOLDS.join(' and ')}`);
    else if (hold === MENUS && r.group !== MENUS) faults.push(`${r.file}: marked ${MENUS} and counted with ${r.group}: a picture of the menus is released when a land is loaded and is never counted beside one`);
    else if (hold === RUN && r.group !== BASE) faults.push(`${r.file}: marked ${RUN} and counted with ${r.group}: a land's sheets are released with their land`);
    else if ((hold === OVER || hold === ASKED) && r.group !== hold) faults.push(`${r.file}: marked ${hold} and counted with ${r.group}: a land's sheets are released with their land, and a picture of the base carries no such word`);
    else if (r.group === MENUS && hold !== MENUS) faults.push(`${r.file}: counted with the ${MENUS} and its pack's ${HOLD_FIELD} does not say so: the hold is read from the pack's field alone`);
    else if ((r.group === OVER || r.group === ASKED) && hold !== r.group) faults.push(`${r.file}: counted with the pictures marked ${r.group} and its pack's ${HOLD_FIELD} does not say so: the hold is read from the pack's field alone`);
  }
  for (const r of rows) {
    if (r[WINDOW_FIELD] !== undefined && r[WINDOW_FIELD] !== null && wordOf(r, families) === null) faults.push(`${r.file}: its pack's ${WINDOW_FIELD} is ${JSON.stringify(r[WINDOW_FIELD])}; the word is a family of the window rule or a list of them (${(families ?? []).join(', ')}): the picture is counted in every window`);
  }
  for (const r of rows) {
    if (r[LAND_FIELD] !== undefined && r[LAND_FIELD] !== null && landWordOf(r, codes) === null) faults.push(`${r.file}: its pack's ${LAND_FIELD} is ${JSON.stringify(r[LAND_FIELD])}; the word is a land's code or a list of them (${codes.join(', ')}): the picture is counted with every land`);
  }
  for (const r of rows) {
    if (r[SCREENS_FIELD] === undefined || r[SCREENS_FIELD] === null) continue;
    if (screensWordOf(r) === null) faults.push(`${r.file}: its pack's ${SCREENS_FIELD} is ${JSON.stringify(r[SCREENS_FIELD])}; the word is a list of screens' ids: the picture is counted under every page`);
    else if (!PAGED.includes(r.group)) faults.push(`${r.file}: carries its pack's ${SCREENS_FIELD} and is counted with ${r.group}: the word is read on the pictures marked ${PAGED.join(' and ')} alone; the picture is counted under every page`);
  }
  for (const r of rows) {
    if (r.bytes === null) faults.push(`${r.file}: its header names no size this ledger can read`);
    else if (Math.max(r.width, r.height) > plan.sideMax) faults.push(`${r.file}: ${r.width} by ${r.height} px, wider than the ${plan.sideMax} px a side of ${PLAN} l.${plan.line}`);
  }
  if (peakBytes >= plan.dangerBytes) faults.push(`the peak, ${mb(peakBytes)} MB (${words(heaviest.files > 0 ? heaviest.group : null)}), stands at or over the danger line of ${plan.dangerMb} MB (${PLAN} l.${plan.line})`);
  const peakWith = heaviest.files > 0 ? heaviest.group : null;
  return { plan, rows, groups, keptBytes, page, pageBytes, peakBytes, peakWith, peakLand: peakWith, peakWords: words(peakWith), menusBytes, menusPageBytes: shown, menusWords, windows, lands, pages, levels: leveled, families, codes, faults };
}

export const mb = (bytes) => (bytes / BYTES_A_MB).toFixed(1);

/**
 * The grain the page's row is judged by in the played check: the last digit the ledger prints, a tenth of its
 * MB. RULED (the lead's mail of Dec 4, 2026, 7:14 PM MT, QUESTION 2): "the row's line judges in tenths of a
 * MB, and prints the bytes beside. Why: the row is in the ledger so that the peak counts what the page makes;
 * a machine's lettering moving it by bytes is no fault and must not turn a round red."
 */
const TENTHS_A_MB = 10; // a unit, no number of the game: the tenths of the decimal megabyte
export const PAGE_GRAIN_BYTES = BYTES_A_MB / TENTHS_A_MB;

/**
 * What stands at the peak, in words: the base, the pictures marked over and asked where there are any, the
 * kept bytes where there are any, the page's own textures where there are any, and the heaviest group.
 */
function besideWords(keptBytes, peakWith, { beside = {}, keptOnlyMenus = true, pageBytes = 0, level = undefined } = {}) {
  const parts = ['the base'];
  for (const word of [OVER, ASKED]) if ((beside[word] ?? 0) > 0) parts.push(`the pictures marked ${word}`);
  if (keptBytes > 0) parts.push(keptOnlyMenus ? `the kept bytes of the ${MENUS}' files` : 'the kept bytes of the let-go files');
  if (pageBytes > 0) parts.push('the page\'s own textures');
  if (peakWith !== null) parts.push(peakWith === MENUS ? `the ${MENUS}` : level === undefined ? peakWith : `${peakWith} by its heaviest level ${level}`);
  if (parts.length === 1) return 'the base alone';
  return `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}`;
}

/** The rows that carry the word of a window and are not the counted window's: in no sum. */
const otherWindows = (m) => (m.windows ? m.rows.filter((r) => { const of = wordOf(r, m.windows.of.map((w) => w.window)); return of !== null && !of.includes(m.windows.counted); }) : []);
/** The rows that carry the word of a land and are not the counted land's: in no sum. */
const otherLands = (m) => (m.lands ? m.rows.filter((r) => { const of = landWordOf(r, m.lands.of.map((l) => l.land)); return of !== null && !of.includes(m.lands.counted); }) : []);
/** The rows held by their page that are not of the page counted in their group: in no sum. */
const otherPages = (m) => (m.pages ? m.rows.filter((r) => paged(r) && !screensWordOf(r).includes(m.pages.counted[r.group])) : []);
const keptRows = (m, group) => m.rows.filter((r) => r.group === group && (r.kept ?? 0) > 0);
const keptSum = (m, group) => keptRows(m, group).reduce((n, r) => n + r.kept, 0);

/** The bytes of one buffer of a canvas: its pixels at the ledger's bytes a pixel. */
const canvasBytes = (canvas) => canvas.width * canvas.height * BYTES_A_PIXEL;

/** The played row's lines of the ledger: the windows as measured, and the judging against the tripwire. */
function playedLines(m) {
  const judged = playedJudged(m);
  const each = Object.entries(m.played.windows).map(([name, of]) => `${name} ${mb(of[PLAYED_STATE])} MB at ${of.at}`).join(', ');
  const canvases = Object.entries(m.played.windows).map(([name, of]) => `${name} ${of.canvas.width} by ${of.canvas.height} px, ${mb(canvasBytes(of.canvas))} MB a buffer`).join(', ');
  const out = [`# ${PLAYED}\twhat a ride begun after the menus were shown holds beside its land's own sheets at the highest count of its heavy moments (a level up, a chest, Pause and the Settings over it, Defeat), as the played check measured it (${PAGE_RECORD}); it moves no sum and no peak\t${each}\tNOT COUNTED: the canvas's own buffers, the browser's (${canvases}, at ${BYTES_A_PIXEL} bytes a pixel; how many of them the browser holds is UNKNOWN)`];
  if (judged.of !== null) out.push(`# ${PLAYED}\tjudged: ${judged.window} ${mb(judged.of[PLAYED_STATE])} MB beside its land, with the heaviest land (${landWords(judged.land)})\t${mb(judged.bytes)} MB\tof the tripwire of ${TRIPWIRE.mb} MB`);
  return out;
}

/** The menus' played row's lines of the ledger: the windows as measured, each judged against the tripwire, and every row never made by name. */
function menusLines(m) {
  const judged = menusJudged(m);
  const each = judged.windows.map((w) => `${w.window} ${mb(w[MENUS_STATE])} MB at ${w.at} (${w.moments} moments)`).join(', ');
  const out = [`# ${MENUS} ${PLAYED}\twhat the page holds in all at the most with every moment of every screen of the ${MENUS} shown, as the played check measured it (${PAGE_RECORD}); it moves no sum and no peak\t${each}\tJUDGED by window against the tripwire of ${TRIPWIRE.mb} MB: what it held, and the bytes of every row of the ${MENUS} of that window the showing made no picture of (the lines \`${NEVER_MADE}\`), counted as if held: no row passes by a screen not shown`];
  for (const w of judged.windows) out.push(`# ${MENUS} ${PLAYED}\tjudged: ${w.window} ${mb(w[MENUS_STATE])} MB held in all, and ${w.never.length} of its ${w.files} rows of the ${MENUS} never made, ${mb(w.neverBytes)} MB\t${mb(w.bytes)} MB\tof the tripwire of ${TRIPWIRE.mb} MB`);
  const never = new Map();
  for (const w of judged.windows) for (const r of w.never) never.set(r.file, { bytes: r.bytes, windows: [...(never.get(r.file)?.windows ?? []), w.window] });
  for (const file of [...never.keys()].sort()) out.push(`# ${NEVER_MADE}\t${file}\t${never.get(file).bytes}\t${never.get(file).windows.join(', ')}`);
  return out;
}

/** What the tripwire's window held beside its land, for the forecast's line of it; null where the row does not hold it. */
function playedOfTripwire(m) {
  const of = m.played?.windows?.[TRIPWIRE.window];
  return of ? { bytes: of[PLAYED_STATE], window: TRIPWIRE.window, tripwireMb: TRIPWIRE.mb } : null;
}

/** The ledger file's text. */
export function ledgerText(m) {
  const out = [
    `# The ledger of picture memory (${PLAN} l.${m.plan.line}). Made by \`node src/app/doorways/picture-memory.mjs\` from the pictures under ${SHIPS}/; never edited by hand.`,
    `# A picture costs its width times its height times ${BYTES_A_PIXEL} bytes (${CHANNELS.join(', ')}) while it is loaded. The base stays loaded (a pack's ${HOLD_FIELD} "${RUN}", or none); the ${MENUS} (a pack's ${HOLD_FIELD} "${MENUS}") are released when a land is loaded and loaded again when the menus stand, and their files are kept as they were fetched meanwhile (bytes_kept), so the peak counts them; a land's pictures are loaded for that land and released after it. A picture marked "${OVER}" (drawn only by screens that stand over a land whose ride neither goes nor stands still) or "${ASKED}" (held only while something that can show it stands) is let go while a ride goes and can stand beside the menus and beside a land: the peak counts both groups whole with either, and their files as kept. The textures the page makes itself (the words) are no files: where ${PAGE_RECORD} stands, the peak counts beside the ${MENUS} what the played check measured with them shown, and beside a land what it measured in a ride.`,
    `# sheet side at most\t${m.plan.sideMax} px`,
    `# danger line\t${m.plan.dangerMb} MB`,
    ['group', 'file', 'width_px', 'height_px', 'bytes_loaded', 'bytes_kept'].join('\t'),
    ...m.rows.map((r) => [r.group, r.file, r.width ?? 'UNKNOWN', r.height ?? 'UNKNOWN', r.bytes ?? 'UNKNOWN', r.kept ?? 0].join('\t')),
    ...(m.leftOut?.length ? [...m.leftOut.map((r) => `# ${LEFT_OUT}\t${r.file}\t${r.width ?? 'UNKNOWN'}\t${r.height ?? 'UNKNOWN'}\t${r.bytes ?? 'UNKNOWN'}\t${r.by}`), `# ${LEFT_OUT}\t${m.leftOut.length} files\t${mb(m.leftOut.reduce((n, r) => n + (r.bytes ?? 0), 0))} MB\t${LEFT_OUT_WHY}`] : []),
    ...(m.windows ? [...otherWindows(m).map((r) => `# ${OTHER_WINDOW}\t${r.file}\t${r.width ?? 'UNKNOWN'}\t${r.height ?? 'UNKNOWN'}\t${r.bytes ?? 'UNKNOWN'}\t${[r[WINDOW_FIELD]].flat().join(', ')}`), `# ${OTHER_WINDOW}\t${otherWindows(m).length} files\t${mb(otherWindows(m).reduce((n, r) => n + (r.bytes ?? 0), 0))} MB\t${WINDOW_WHY}`, ...m.windows.of.map((w) => `# ${WINDOW_FIELD}\t${w.window}\t${w.files} files\t${mb(w.bytes)} MB\t${w.window === m.windows.counted ? 'counted: the heaviest' : 'in no sum'}`)] : []),
    ...(m.lands ? [...otherLands(m).map((r) => `# ${OTHER_LAND}\t${r.file}\t${r.width ?? 'UNKNOWN'}\t${r.height ?? 'UNKNOWN'}\t${r.bytes ?? 'UNKNOWN'}\t${[r[LAND_FIELD]].flat().join(', ')}`), `# ${OTHER_LAND}\t${otherLands(m).length} files\t${mb(otherLands(m).reduce((n, r) => n + (r.bytes ?? 0), 0))} MB\t${LAND_WHY}`, ...m.lands.of.map((l) => `# ${LAND_FIELD}\t${l.land}\t${l.files} files\t${mb(l.bytes)} MB\t${l.land === m.lands.counted ? 'counted: the heaviest' : 'in no sum'}`)] : []),
    ...(m.pages ? [...otherPages(m).map((r) => `# ${OTHER_PAGE}\t${r.file}\t${r.width ?? 'UNKNOWN'}\t${r.height ?? 'UNKNOWN'}\t${r.bytes ?? 'UNKNOWN'}\t${r[SCREENS_FIELD].join(', ')}`), `# ${OTHER_PAGE}\t${otherPages(m).length} files\t${mb(otherPages(m).reduce((n, r) => n + (r.bytes ?? 0), 0))} MB\t${SCREENS_WHY}`, ...m.pages.of.map((p) => `# ${SCREENS_FIELD}\t${p.page}\t${p.files} files\t${mb(p.bytes)} MB\t${PAGED.filter((group) => m.pages.counted[group] === p.page).map((group) => `counted with the pictures marked ${group}: the heaviest`).join('; ') || 'not the heaviest in either'}`)] : []),
    ...m.groups.map((g) => `# sum\t${g.group}\t${g.files} files\t${mb(g.whole ?? g.bytes)} MB`),
    ...(m.levels ?? []).map((l) => `# ${LEVEL_LINE}\t${l.land}\t${l.level}\t${mb(l.bytes)} MB\tthe land's heaviest level by ${LEVELS} (a level loads the base of its land's pack and the groups of its own bodies): what the peak and the played row count of the land, of its ${mb(l.whole)} MB whole`),
    `# kept\tthe files of the ${MENUS}, as fetched\t${keptRows(m, MENUS).length} files\t${mb(keptSum(m, MENUS))} MB`,
    ...[OVER, ASKED].filter((word) => keptRows(m, word).length > 0).map((word) => `# kept\tthe files marked ${word}, as fetched\t${keptRows(m, word).length} files\t${mb(keptSum(m, word))} MB`),
    ...(m.page ? [`# page\tthe textures the page makes itself, as the played check measured them (${PAGE_RECORD})\twith the menus shown ${mb(m.page[PAGE_STATES[0]].bytes)} MB (${m.page[PAGE_STATES[0]].window})\tin a ride ${mb(m.page[PAGE_STATES[1]].bytes)} MB (${m.page[PAGE_STATES[1]].window})`] : []),
    `# peak\t${m.peakWords}\t${mb(m.peakBytes)} MB\tof ${m.plan.dangerMb} MB`,
    ...(m.menusBytes === undefined ? [] : [`# ${MENUS}\t${m.menusWords}\t${mb(m.menusBytes)} MB\tTOLD, not judged: the sum by rule of the ${MENUS}' side holds every picture of the ${MENUS} at once, which no page does; that side is judged by its played row (the lines \`${MENUS} ${PLAYED}\`), the peak above is the lands' side`]),
    ...(m.played ? playedLines(m) : []),
    ...(m.menus ? menusLines(m) : []),
    // What the ledger counts beside a land: its peak (the lands' side) less the land counted in it.
    ...(m.forecasts ?? []).flatMap((f) => forecastLines(f, { besideBytes: m.peakBytes - (m.groups.find((g) => g.group === m.peakLand)?.bytes ?? 0), dangerMb: m.plan.dangerMb, played: playedOfTripwire(m) })),
  ];
  return out.join('\n') + '\n';
}

/**
 * A count of picture memory made by the page itself, for a browser check or a measurement page: handed to the
 * browser before the page's own scripts (Playwright's `addInitScript`), it counts every texture and render
 * buffer the page asks of WebGL 2 and every one it gives back, and keeps the peak. Read it at
 * `window.__pictureMemory`: `liveBytes`, `peakBytes`, `largestSide`, `made`, `released`, and `held`, the sizes
 * ("width x height") of the textures held now, each to its count.
 * EACH PICTURE'S OWN CLOCK (the lead's ruling of Dec 5, 2026, 2:16 AM MT: "each picture of over judged by its
 * own clock"): `gone` holds, of each size, the textures given back: a list of [the ms from the page's last
 * binding of the texture to its giving back, or null where the page never bound it; the texture's bytes]. A
 * reader that wants those of a stretch empties it first (`window.__pictureMemory.gone = {}`). The clock is
 * the reader's, handed in before this script as a function `window.__pictureClock` that gives ms (CLOCK_DOOR;
 * this folder reads no clock of the machine); with none handed in every age is null. The canvas
 * library marks a picture drawn when it binds it for a drawing and asks the card to bind it only where it is
 * not bound there already, so the last binding the card saw is never later than the library's own mark by
 * more than the frame it stands in: a texture young by this clock is young by the library's.
 */
export const TALLY_SCRIPT = `(() => {
  const P = typeof WebGL2RenderingContext === 'undefined' ? null : WebGL2RenderingContext.prototype;
  const tally = { liveBytes: 0, peakBytes: 0, largestSide: 0, made: 0, released: 0, textures: 0, buffers: 0, held: {}, gone: {} };
  window.__pictureMemory = tally;
  if (!P) return;
  const sizes = new Map();
  const state = new WeakMap();
  const of = (gl) => { let s = state.get(gl); if (!s) { s = { unit: gl.TEXTURE0, bound: new Map(), buffer: null }; state.set(gl, s); } return s; };
  const pixel = (gl, f) => {
    switch (f) {
      case gl.R8: case gl.LUMINANCE: case gl.ALPHA: case gl.STENCIL_INDEX8: case gl.RED: return 1;
      case gl.RG8: case gl.RG: case gl.LUMINANCE_ALPHA: case gl.DEPTH_COMPONENT16: case gl.RGB565: case gl.RGBA4: case gl.RGB5_A1: case gl.R16F: return 2;
      case gl.RGBA16F: case gl.RG32F: return 8;
      case gl.RGBA32F: return 16;
      default: return 4;
    }
  };
  const set = (holder, key, bytes) => {
    let m = sizes.get(holder);
    if (!m) { m = new Map(); sizes.set(holder, m); }
    tally.liveBytes += bytes - (m.get(key) ?? 0);
    m.set(key, bytes);
    if (tally.liveBytes > tally.peakBytes) tally.peakBytes = tally.liveBytes;
  };
  // The sizes of the textures held now, "width x height" to their count: what a check reads to know which pictures stand.
  const shapes = new Map();
  const shape = (holder, w, h) => {
    const was = shapes.get(holder);
    if (was !== undefined) { tally.held[was] -= 1; if (tally.held[was] <= 0) delete tally.held[was]; shapes.delete(holder); }
    if (w > 0 && h > 0) { const key = w + 'x' + h; shapes.set(holder, key); tally.held[key] = (tally.held[key] ?? 0) + 1; }
  };
  // Each texture's own clock: when the page last bound it, and how old that binding was when it was given back.
  const bound = new WeakMap();
  // No clock of the machine is read here (tests/no-clock.test.ts: none in src/): the reader hands one in, a
  // function at window.__pictureClock that gives ms; where none is handed in, no age is told (null).
  const clock = () => (typeof window.__pictureClock === 'function' ? window.__pictureClock() : null);
  const back = (holder) => {
    const key = shapes.get(holder);
    if (key === undefined) return;
    let bytes = 0;
    for (const b of (sizes.get(holder) ?? new Map()).values()) bytes += b;
    const at = bound.get(holder);
    if (!Array.isArray(tally.gone[key])) tally.gone[key] = [];
    const now = clock();
    tally.gone[key].push([at === undefined || at === null || now === null ? null : Math.round(now - at), bytes]);
  };
  const drop = (holder) => {
    shape(holder, 0, 0);
    const m = sizes.get(holder);
    if (!m) return;
    for (const b of m.values()) tally.liveBytes -= b;
    sizes.delete(holder);
    tally.released += 1;
  };
  const wrap = (name, before) => {
    const real = P[name];
    if (typeof real !== 'function') return;
    P[name] = function (...a) { try { before(this, a); } catch (e) { /* the count never breaks the page */ } return real.apply(this, a); };
  };
  const side = (w, h) => { if (w > tally.largestSide) tally.largestSide = w; if (h > tally.largestSide) tally.largestSide = h; };
  const face = (gl, target) => (target === gl.TEXTURE_2D || target === gl.TEXTURE_3D || target === gl.TEXTURE_2D_ARRAY ? target : gl.TEXTURE_CUBE_MAP);
  wrap('activeTexture', (gl, [unit]) => { of(gl).unit = unit; });
  wrap('bindTexture', (gl, [target, tex]) => { of(gl).bound.set(of(gl).unit + ':' + target, tex); if (tex) bound.set(tex, clock()); });
  wrap('createTexture', () => { tally.made += 1; tally.textures += 1; });
  wrap('deleteTexture', (gl, [tex]) => { if (tex && sizes.has(tex)) { if (tally.gone === null || typeof tally.gone !== 'object') tally.gone = {}; back(tex); drop(tex); } if (tex) tally.textures -= 1; });
  wrap('texImage2D', (gl, a) => {
    const [target, level, internal] = a;
    const tex = of(gl).bound.get(of(gl).unit + ':' + face(gl, target));
    if (!tex) return;
    let w; let h;
    if (a.length >= 9) { w = a[3]; h = a[4]; } else { const s = a[5]; w = s?.videoWidth ?? s?.naturalWidth ?? s?.displayWidth ?? s?.width ?? 0; h = s?.videoHeight ?? s?.naturalHeight ?? s?.displayHeight ?? s?.height ?? 0; }
    side(w, h);
    if (level === 0 && target === gl.TEXTURE_2D) shape(tex, w, h);
    set(tex, target + ':' + level, w * h * pixel(gl, internal));
  });
  wrap('texStorage2D', (gl, [target, levels, internal, w, h]) => {
    const tex = of(gl).bound.get(of(gl).unit + ':' + target);
    if (!tex) return;
    side(w, h);
    if (target === gl.TEXTURE_2D) shape(tex, w, h);
    let bytes = 0;
    for (let i = 0, x = w, y = h; i < levels; i++, x = Math.max(1, x >> 1), y = Math.max(1, y >> 1)) bytes += x * y * pixel(gl, internal);
    set(tex, 'storage', bytes * (target === gl.TEXTURE_CUBE_MAP ? 6 : 1));
  });
  wrap('texStorage3D', (gl, [target, levels, internal, w, h, d]) => {
    const tex = of(gl).bound.get(of(gl).unit + ':' + target);
    if (!tex) return;
    side(w, h);
    let bytes = 0;
    for (let i = 0, x = w, y = h; i < levels; i++, x = Math.max(1, x >> 1), y = Math.max(1, y >> 1)) bytes += x * y * d * pixel(gl, internal);
    set(tex, 'storage', bytes);
  });
  wrap('generateMipmap', (gl, [target]) => {
    const tex = of(gl).bound.get(of(gl).unit + ':' + target);
    const m = tex && sizes.get(tex);
    if (!m) return;
    let top = 0;
    for (const [k, b] of m) if (k.endsWith(':0')) top += b;
    set(tex, 'mips', Math.ceil(top / 3));
  });
  wrap('bindRenderbuffer', (gl, [, rb]) => { of(gl).buffer = rb; });
  wrap('createRenderbuffer', () => { tally.made += 1; tally.buffers += 1; });
  wrap('deleteRenderbuffer', (gl, [rb]) => { if (rb && sizes.has(rb)) drop(rb); if (rb) tally.buffers -= 1; });
  wrap('renderbufferStorage', (gl, [, internal, w, h]) => { const rb = of(gl).buffer; if (rb) { side(w, h); set(rb, 'storage', w * h * pixel(gl, internal)); } });
  wrap('renderbufferStorageMultisample', (gl, [, samples, internal, w, h]) => { const rb = of(gl).buffer; if (rb) { side(w, h); set(rb, 'storage', w * h * pixel(gl, internal) * Math.max(1, samples)); } });
})();`;

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const m = measure();
  const text = ledgerText(m);
  const file = join(ROOT, LEDGER);
  const check = process.argv.includes('--check');
  const faults = [...m.faults];
  if (m.page === null) faults.push(`${PAGE_RECORD} does not exist: the textures the page makes itself are not measured (node tests/doorways/picture-memory-check.mjs --write makes it)`);
  faults.push(...playedJudged(m).faults);
  faults.push(...menusJudged(m).faults);
  if (check) {
    if (!existsSync(file)) faults.push(`${LEDGER} does not exist`);
    else if (readFileSync(file, 'utf8') !== text) faults.push(`${LEDGER} is not current: make it again`);
  } else writeFileSync(file, text);
  for (const f of faults) console.log(`picture-ledger: FAIL  ${f}`);
  const of = (group) => m.groups.find((g) => g.group === group);
  const kept = (m.keptBytes > 0 ? `, the kept bytes of the ${keptRows(m, OVER).length + keptRows(m, ASKED).length > 0 ? 'let-go' : `${MENUS}'`} files ${mb(m.keptBytes)} MB` : '') + [OVER, ASKED].filter((word) => of(word).bytes > 0).map((word) => `, the pictures marked ${word} ${mb(of(word).bytes)} MB`).join('');
  const own = m.pageBytes > 0 ? `, the page's own textures ${mb(m.pageBytes)} MB` : '';
  const beside = m.peakWith === null ? `the base alone${kept}${own}` : `the base ${mb(of(BASE).bytes)} MB${kept}${own} and ${m.peakWith === MENUS ? 'the menus' : of(m.peakWith).level === undefined ? m.peakWith : `${m.peakWith} by its heaviest level ${of(m.peakWith).level}`} ${mb(of(m.peakWith).bytes)} MB${of(m.peakWith).whole === undefined ? '' : ` (whole ${mb(of(m.peakWith).whole)} MB)`}`;
  console.log(`picture-ledger: ${m.rows.length} pictures under ${SHIPS}/${m.leftOut.length ? ` and ${m.leftOut.length} left out (the browser's own, ${mb(m.leftOut.reduce((n, r) => n + (r.bytes ?? 0), 0))} MB)` : ''}; peak ${mb(m.peakBytes)} MB of ${m.plan.dangerMb} MB (${beside}; the menus ${of(MENUS).files} pictures, ${mb(of(MENUS).bytes)} MB${m.windows ? `, of the pictures of one window alone those of ${m.windows.counted}, the heaviest; ${otherWindows(m).length} of another window in no sum, ${mb(otherWindows(m).reduce((n, r) => n + (r.bytes ?? 0), 0))} MB` : ''}); sheet side at most ${m.plan.sideMax} px (${PLAN} l.${m.plan.line})`);
  { const j = playedJudged(m); if (j.bytes !== null) console.log(`picture-ledger: played: ${j.window} held ${mb(j.of[PLAYED_STATE])} MB beside its land at ${j.of.at}; with the heaviest land (${landWords(j.land)}) ${mb(j.bytes)} MB of the tripwire of ${TRIPWIRE.mb} MB`); }
  console.log(`picture-ledger: the ${MENUS}' side by rule ${mb(m.menusBytes)} MB (${m.menusWords}; told, not judged)`);
  { const j = menusJudged(m); for (const w of j.windows) console.log(`picture-ledger: the ${MENUS} played: ${w.window} held ${mb(w[MENUS_STATE])} MB in all at ${w.at} (${w.moments} moments shown); ${w.never.length} of its ${w.files} rows of the ${MENUS} never made, ${mb(w.neverBytes)} MB counted as if held: ${mb(w.bytes)} MB of the tripwire of ${TRIPWIRE.mb} MB`); }
  const said = m.page === null ? [] : recordTreeSaid(readPlayedOn(), treeNamed());
  for (const line of said) console.log(`picture-ledger: SAID  ${line}`);
  if (said.length > 0) console.log(`picture-ledger: ${said.length} ${said.length === 1 ? 'line' : 'lines'} said, not judged`);
  console.log(`picture-ledger: ${faults.length === 0 ? 'PASS' : 'FAIL'}`);
  process.exit(faults.length === 0 ? 0 : 1);
}
