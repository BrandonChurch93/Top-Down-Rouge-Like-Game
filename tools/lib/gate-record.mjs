// The records the Phase 2 gate may hold a line by.
//
// The whole gate rides for hours (4 h 52 min on d45fe8dc, Dec 4 to 5, 2026): `npm test`, the stored rides
// played again, the ride of every level and the riders' second table take four of them. A record is one of
// those four runs made ALONE by another builder on the same tree, with the gate's own command word for
// word, and handed to the gate, which then rides nothing of it but a probe (the lead's ruling of Dec 5, 2026,
// 1:08 AM MT, on the pick of 1:12 AM MT):
//
//   --tests-record   `npm test` with its report by name       M1 and M7 to M13
//   --replay-record  the stored rides played again, twice      M4, and what M12 and JUDGED read of it
//   --levels-record  the ride of every level                   LEVELS, and what M6 and M10 read of it
//   --held-record    the riders' second table                  HELD
//
// and a fifth, which is no ride of the rules but the built page ridden in a browser (the lead's mails of
// Dec 5, 2026, 1:36 and 1:43 AM MT: "the records gate takes the trial's line"):
//
//   --programs-record  no program made inside a ride, every judged window   PROGRAMS
//
// M5 stays the gate's own. A record not handed means the gate rides that line itself.
//
// A record carries nine things: its commit, its tree, that the tree was clean, the data set's hash, each
// command word for word, each command's exit code, each command's last line, the clock and node, and the
// run's own files (gzip, base64, each with its bytes and sha256). It is held BY ITS TREE, not its commit.
// A record of another tree, of another data set, of a dirty tree, by another command or with an exit other
// than 0 makes every line it stands for FAIL, never NOT RUN, and the gate rides nothing in its place.
// Every line held by a record names the maker, the hour and the record's sha256, and the gate's last line
// counts the lines it rode itself and the lines it held by a record.
//
// The one maker of a record is tools/gate-record.mjs. Pure here: what a function is given is all it knows
// (tests/tools/gate-record.test.ts).
import { createHash } from 'node:crypto';
import { gunzipSync, gzipSync } from 'node:zlib';

export const RECORD_FORMAT = 'dusk-knight gate record 1';
export const RECORD_KINDS = ['tests', 'replay', 'levels', 'held', 'programs'];

/**
 * The lines each kind of record stands for: a line is named by its id, and `M12` names every line that
 * opens `M12.` (a seam a line). A line two kinds stand for reads something of each (M10: its tests, and the
 * cues of the ride of the levels; M12: its tests, and whether M4 passed).
 */
export const RECORD_LINES = {
  tests: ['M1', 'DEEP', 'M7', 'M8', 'M9', 'M11', 'M12', 'M13'],
  replay: ['M4', 'M12', 'JUDGED'],
  levels: ['M6', 'M10', 'LEVELS'],
  held: ['HELD'],
  programs: ['PROGRAMS'],
};

/** The kinds of record that stand for a line. @param {string} id @returns {string[]} */
export const kindsOf = (id) => RECORD_KINDS.filter((k) => RECORD_LINES[k].some((l) => id === l || id.startsWith(`${l}.`)));

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/**
 * What every step of the gate, and every run a record stands for, is ridden with: git fetches nothing by the
 * way, so that a ride reads the clone as it stands (what a step reads by name is held in the first minutes,
 * tools/lib/git-hold.mjs) and no ride waits on the host in its fifth hour.
 * PICK (the lead's ruling of Dec 5, 2026, 1:11 AM MT has the gate ride with the word, and until now its
 * launcher had to export it: the closing gate on main 5c604899 so read M1 FAIL at 7:22 AM MT by nine tests
 * that every whole run without the word had passed): the gate and the maker of a record set the word
 * themselves, whatever the caller exports, and a record says it. To undo: empty this list.
 */
export const RIDDEN_WITH = Object.freeze({ GIT_NO_LAZY_FETCH: '1' });

/**
 * The environment of a ride: the caller's, without colours, a run's own variable, and what every ride is
 * ridden with last, so that nothing takes it off.
 * @param {Record<string, string | undefined>} base @param {Record<string, string>} [own]
 */
export const rideEnvOf = (base, own = {}) => ({ ...base, NO_COLOR: '1', FORCE_COLOR: '0', ...own, ...RIDDEN_WITH });

/** What a run was ridden with, in words. @param {unknown} ridden */
export function riddenWithWords(ridden) {
  const said = Object.entries(ridden && typeof ridden === 'object' ? ridden : {});
  return said.length ? said.map(([k, v]) => `${k}=${v}`).join(' ') : 'nothing';
}

/**
 * A record, as its maker writes it.
 * @param {{
 *   kind: string, maker: string, commit: string, tree: string, dirty: boolean, dataHash: string, node: string, made: string, root?: string, riddenWith?: Record<string, string>,
 *   commands: { words: string, code: number | null, lastLine: string, seconds: number, began: string, ended: string }[],
 *   files: { path: string, bytes: Uint8Array }[],
 * }} m
 */
export function makeRecord(m) {
  return {
    format: RECORD_FORMAT,
    kind: m.kind,
    maker: m.maker,
    made: m.made,
    node: m.node,
    // The clone's own folder on the maker's machine: the report of the tests names each file from it.
    root: m.root ?? null,
    commit: m.commit,
    tree: m.tree,
    dirty: m.dirty,
    dataHash: m.dataHash,
    // What every run of the record was ridden with (RIDDEN_WITH): the gate holds it.
    riddenWith: m.riddenWith ?? null,
    commands: m.commands.map((c) => ({ words: c.words, code: c.code, lastLine: c.lastLine, seconds: c.seconds, began: c.began, ended: c.ended })),
    files: m.files.map((f) => ({ path: f.path, bytes: f.bytes.length, sha256: sha256(f.bytes), gzip: gzipSync(f.bytes, { level: 9 }).toString('base64') })),
  };
}

/** One file of a record, or the reason it cannot be read. */
function fileOf(f) {
  try {
    if (typeof f?.gzip !== 'string' || !/^[A-Za-z0-9+/]+=*$/.test(f.gzip)) throw new Error('its bytes are not base64');
    return { bytes: gunzipSync(Buffer.from(f.gzip, 'base64')), fault: null };
  } catch (e) {
    return { bytes: null, fault: String(e.message ?? e).split('\n')[0] };
  }
}

/** The run's own files of a record, by path. @returns {Map<string, Buffer>} */
export function filesOf(record) {
  const out = new Map();
  for (const f of Array.isArray(record?.files) ? record.files : []) {
    const read = fileOf(f);
    if (read.bytes) out.set(f.path, read.bytes);
  }
  return out;
}

/**
 * A handed record, read: whether it stands for this tree, and who made it when.
 * @param {{ kind: string, path: string, text: string | null, tree: string, dataHash: string | null, commands: string[], files: string[] }} m
 *   text: the file's own text (null: no file); tree, dataHash: this tree's; commands: the words the gate
 *   itself would run, in order; files: the files of the run the gate reads
 *   files: every file of the record that is whole, by path
 * @returns {{ record: any, faults: string[], held: { kind: string, path: string, maker: string, made: string, sha256: string } | null, files: Map<string, Buffer> }}
 */
export function readHanded(m) {
  const none = { record: null, faults: [], held: null, files: new Map() };
  if (m.text === null || m.text === undefined) return { ...none, faults: [`the record ${m.path} is not there`] };
  let r;
  try { r = JSON.parse(m.text); } catch (e) { return { ...none, faults: [`the record ${m.path} is no JSON (${String(e.message ?? e).split('\n')[0]})`] }; }
  const held = { kind: m.kind, path: m.path, maker: typeof r?.maker === 'string' ? r.maker : '', made: typeof r?.made === 'string' ? r.made : '', sha256: sha256(m.text) };
  if (r?.format !== RECORD_FORMAT) return { ...none, record: r, held, faults: [`the record's format is "${r?.format ?? 'not said'}", not "${RECORD_FORMAT}"`] };
  if (r.kind !== m.kind) return { ...none, record: r, held, faults: [`the record is of the kind "${r.kind}", and "${m.kind}" was handed`] };
  const faults = [];
  if (!held.maker) faults.push('the record names no maker');
  if (!held.made) faults.push('the record names no hour of its making');
  if (r.tree !== m.tree) faults.push(`the record is of tree ${r.tree ?? 'not said'} (commit ${r.commit ?? 'not said'}), and this tree is ${m.tree}`);
  if (r.dataHash !== m.dataHash) faults.push(`the record is of the data set ${r.dataHash ?? 'not said'}, and this tree's is ${m.dataHash ?? 'not read'}`);
  if (r.dirty !== false) faults.push('the record was made on a tree with uncommitted changes');
  if (Object.entries(RIDDEN_WITH).some(([k, v]) => r.riddenWith?.[k] !== v)) faults.push(`the record's runs were not ridden with ${riddenWithWords(RIDDEN_WITH)}, as the gate's own are (the record says: ${riddenWithWords(r.riddenWith)})`);
  const commands = Array.isArray(r.commands) ? r.commands : [];
  if (commands.length !== m.commands.length) faults.push(`the record holds ${count(commands.length, 'command')}, and the gate runs ${m.commands.length}`);
  else {
    commands.forEach((c, i) => {
      if (c?.words !== m.commands[i]) faults.push(`command ${i + 1} of the record is "${c?.words ?? 'not said'}", and the gate's is "${m.commands[i]}"`);
      else if (c.code !== 0) faults.push(`"${c.words}" ended with exit code ${c.code ?? 'none'} in the record (its last line: ${c.lastLine || 'no line'})`);
      else if (typeof c.lastLine !== 'string') faults.push(`"${c.words}" has no last line in the record`);
    });
  }
  // Every file the record holds must be the one it was made with, and the files the gate reads must be there.
  const files = new Map();
  const listed = Array.isArray(r.files) ? r.files : [];
  for (const f of listed) {
    const path = String(f?.path ?? 'a file with no path');
    const read = fileOf(f);
    if (!read.bytes) { faults.push(`the run's file ${path} in the record cannot be read (${read.fault})`); continue; }
    if (read.bytes.length !== f.bytes || sha256(read.bytes) !== f.sha256) { faults.push(`the run's file ${path} in the record is not the one it was made with (sha256 and bytes differ from what the record says)`); continue; }
    files.set(path, read.bytes);
  }
  for (const path of m.files) if (!listed.some((x) => x?.path === path)) faults.push(`the record does not hold the run's file ${path}`);
  return { record: r, faults, held, files };
}

/** What a line held by a record says of it: the maker, the hour, the record's sha256. */
export function heldWords(held) {
  return `HELD BY A RECORD (${held.kind}): made by ${held.maker || 'nobody named'}, ${held.made || 'no hour named'}, sha256 ${held.sha256}, handed as ${held.path}`;
}

/**
 * A line of the gate, marked by the records handed for it: the reader's own state and words stand where
 * every record stands and its probe agrees; else the line reads FAIL and says why first.
 * @param {{ id: string, state: string, text: string }} line
 * @param {Record<string, { faults: string[], held: any, probe?: { shown: string, faults: string[], text: string } | null }>} handed by kind
 * @param {string[]} [only] the kinds the line's reader says it read (a seam of M12 proved by a command read no
 *   record); a kind whose record does not stand, or whose probe differs, marks the line all the same
 * @returns {{ id: string, state: string, text: string, held: string[] }}
 */
export function markLine(line, handed, only) {
  const red = (k) => handed[k].faults.length > 0 || (handed[k].probe?.faults.length ?? 0) > 0;
  const kinds = kindsOf(line.id).filter((k) => handed[k]).filter((k) => !only || only.includes(k) || red(k));
  if (kinds.length === 0) return { ...line, held: [] };
  const before = [];
  const after = [];
  for (const k of kinds) {
    const h = handed[k];
    if (h.faults.length) { before.push(`the record handed for it does not stand (${k}, ${h.held?.path ?? 'no path'}): ${h.faults.join('; ')}; the gate rode nothing in its place.`); continue; }
    after.push(heldWords(h.held));
    if (h.probe?.faults.length) before.push(`the gate's own probe of the record (${h.probe.shown}) differs from it: ${h.probe.faults.join('; ')}.`);
    else if (h.probe) after.push(`the gate's own probe: ${h.probe.text}`);
  }
  return { id: line.id, state: before.length ? 'FAIL' : line.state, text: [[...before, line.text].join(' '), ...after].join('; '), held: kinds };
}

/** For the gate's last line: how many lines it rode or read itself, and which it held by a record. */
export function countsWords(lines) {
  const held = lines.filter((l) => l.held?.length);
  const own = lines.length - held.length;
  return `${count(own, 'line')} ridden or read by the gate itself, ${held.length} held by a record made elsewhere` +
    `${held.length ? ` (${held.map((l) => `${l.id} by ${l.held.join(' and ')}`).join('; ')})` : ''}`;
}

/** How many characters of a value a difference says before it cuts it short (a line of the gate stays a line). */
export const SAID_AT_MOST = 120;
/** A value as a difference says it: whole when short, else its beginning and its length. */
function said(value) {
  const text = JSON.stringify(value) ?? 'nothing';
  return text.length <= SAID_AT_MOST ? text : `${text.slice(0, SAID_AT_MOST)}... (${text.length} characters)`;
}

/**
 * The probe of the stored rides: one file played again by the gate, held against the record's result of the
 * same file in everything the result says (its hash, its end, its checkpoints, each proof's words).
 * @param {{ results?: any[] } | null} record the record's replay.json @param {{ results?: any[] } | null} probe @param {string} file
 * @returns {string[]} the differences
 */
export function probeReplay(record, probe, file) {
  const was = (record?.results ?? []).find((r) => r?.file === file);
  const now = (probe?.results ?? []).find((r) => r?.file === file);
  if (!now) return [`the probe wrote no result of ${file}`];
  if (!was) return [`the record holds no result of ${file}`];
  const out = [];
  for (const key of [...new Set([...Object.keys(was), ...Object.keys(now)])].filter((k) => k !== 'file')) {
    if (JSON.stringify(was[key]) !== JSON.stringify(now[key])) out.push(`${file}: ${key} is ${said(now[key])} here, and the record says ${said(was[key])}`);
  }
  return out;
}

/**
 * What a ride ridden again is held by.
 * PICK (the lead's ruling of Dec 5, 2026, 1:08 AM MT, "a probe of each ridden record"; bots/levels.mjs, its
 * head: "Each ride is its own run from its own seed, so the table is the same for every count"): the end, the
 * second of the last wave, the ticks, the steps, the most enemies alive, whether a held ride went well, and
 * the throw; a key one of the two rides does not carry is not held.
 */
export const RIDE_KEYS = ['end', 'waveS', 'ticks', 'steps', 'mostAlive', 'well', 'thrown'];

/**
 * The probe of a ride of levels or of the second table: each ride the gate rode again, held against the
 * record's ride of the same weapon (where it names one), level, window and seed.
 * @param {any[]} record the record's rides @param {any[]} probe the rides ridden again
 * @returns {string[]} the differences
 */
export function probeRides(record, probe) {
  if (!Array.isArray(probe) || probe.length === 0) return ['the probe rode nothing'];
  const name = (r) => `${r.weapon ? `${r.weapon} on ` : ''}${r.level} in ${r.window}, seed ${r.seed}`;
  const out = [];
  for (const now of probe) {
    const was = (record ?? []).find((r) => name(r) === name(now));
    if (!was) { out.push(`${name(now)}: the record holds no such ride`); continue; }
    for (const key of RIDE_KEYS) {
      if (!(key in was) || !(key in now)) continue;
      if (JSON.stringify(was[key]) !== JSON.stringify(now[key])) out.push(`${name(now)}: ${key} is ${said(now[key])} here, and the record says ${said(was[key])}`);
    }
  }
  return out;
}

/**
 * The probe of a run read by its exit code and its last line alone (PROGRAMS): a short one of the same
 * command, which must end as the record's whole one did.
 * @param {{ code: number | null, lastLine: string } | null} record the record's command
 * @param {{ code: number | null, lastLine: string }} probe @returns {string[]} the differences
 */
export function probeLast(record, probe) {
  const out = [];
  if (probe.code !== (record?.code ?? null)) out.push(`the exit code is ${probe.code ?? 'none'} here, and the record says ${record?.code ?? 'none'}`);
  if (probe.lastLine !== (record?.lastLine ?? '')) out.push(`the last line is "${probe.lastLine}" here, and the record says "${record?.lastLine ?? ''}"`);
  return out;
}

/** What a held line says after its own words: cut away before two gates are held line against line. */
const HELD_TAIL = /; HELD BY A RECORD \(.*$/s;
/**
 * The words of a line that are of the clock and the machine, and not of the tree: a count of seconds, of
 * minutes or of milliseconds, a clock hour with its day, and a path under the machine's own folders.
 * PICK (the lead's ruling of Dec 5, 2026, 1:08 AM MT, (2): "line for line (the same 38 lines, the same PASS
 * and FAIL, the same numbers where a line prints one)"; it does not say which numbers a second run can
 * never print again): the time a command took and the hour it ran at are left out of the comparison, and
 * every other number must be equal. Easy to undo: empty this list.
 */
export const OF_THE_CLOCK = [
  /\b\d+(?:\.\d+)? (?:s|ms|min|seconds?|minutes?|milliseconds?)\b/g,
  /\b(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)[a-z]*,? [A-Z][a-z]{2} \d{1,2},? \d{4},? (?:at )?\d{1,2}:\d{2}(?::\d{2})? ?(?:AM|PM)(?: (?:MT|MST|MDT))?/g,
  /\b[A-Z][a-z]{2} \d{1,2}, \d{4},? (?:at )?\d{1,2}:\d{2}(?::\d{2})? ?(?:AM|PM)(?: (?:MT|MST|MDT))?/g,
  /\b\d{1,2}:\d{2}(?::\d{2})? ?(?:AM|PM)(?: (?:MT|MST|MDT))?/g,
];

/** A line's words with what is of the clock taken out, and without what a record adds. @param {string} text */
export function wordsOfTheTree(text) {
  let out = String(text ?? '').replace(HELD_TAIL, '');
  for (const re of OF_THE_CLOCK) out = out.replace(re, '<clock>');
  return out;
}

/**
 * A gate by records held against a whole-length gate of the same tree, line for line: the same lines in the
 * same order, the same state, and the same words but for the clock (and but for what a held line says of
 * its record). Nothing else is forgiven.
 * @param {{ id: string, state: string, text: string }[]} whole the lines of the gate that rode everything
 * @param {{ id: string, state: string, text: string, held?: string[] }[]} byRecords
 * @param {{ whole: { tree: string | null, dirty: boolean | null }, by: { tree: string | null, dirty: boolean | null } }} [of]
 *   the tree each gate ran on and whether it held uncommitted changes: given, the two must be one clean tree
 * @returns {{ equal: boolean, lines: number, held: number, differences: string[] }}
 */
export function equalGates(whole, byRecords, of) {
  const differences = [];
  if (of) {
    if (!of.whole.tree || !of.by.tree) differences.push(`the tree of ${!of.whole.tree ? 'the whole-length gate' : 'the gate by records'} is not known to this clone: the two gates cannot be said to be of one tree`);
    else if (of.whole.tree !== of.by.tree) differences.push(`the two gates are not of one tree: the whole-length gate ran on ${of.whole.tree}, the gate by records on ${of.by.tree}`);
    if (of.whole.dirty !== false) differences.push('the whole-length gate ran on a tree with uncommitted changes, or does not say');
    if (of.by.dirty !== false) differences.push('the gate by records ran on a tree with uncommitted changes, or does not say');
  }
  const ids = (lines) => lines.map((l) => l.id).join(', ');
  if (!Array.isArray(whole) || !Array.isArray(byRecords) || whole.length === 0) return { equal: false, lines: 0, held: 0, differences: ['one of the two gates has no lines'] };
  // PLAY is never ridden by a gate (its record is handed to both): the kinds counted here are the five of RECORD_KINDS.
  const ridden = whole.filter((l) => Array.isArray(l.held) && l.held.some((k) => RECORD_KINDS.includes(k))).map((l) => l.id);
  if (ridden.length) differences.push(`the whole-length gate held ${count(ridden.length, 'line')} by a record itself (${ridden.join(', ')}): it is no whole-length gate`);
  if (ids(whole) !== ids(byRecords)) differences.push(`the lines are not the same: the whole-length gate has ${whole.length} (${ids(whole)}), the gate by records ${byRecords.length} (${ids(byRecords)})`);
  else {
    whole.forEach((w, i) => {
      const r = byRecords[i];
      if (w.state !== r.state) differences.push(`${w.id}: ${w.state} in the whole-length gate, ${r.state} by records`);
      const a = wordsOfTheTree(w.text);
      const b = wordsOfTheTree(r.text);
      if (a !== b) {
        let at = 0;
        while (at < a.length && a[at] === b[at]) at++;
        const from = Math.max(0, at - 40);
        differences.push(`${w.id}: the words differ from character ${at}: whole "${a.slice(from, at + 80)}", by records "${b.slice(from, at + 80)}"`);
      }
    });
  }
  const held = byRecords.filter((l) => Array.isArray(l.held) && l.held.some((k) => RECORD_KINDS.includes(k))).length;
  if (held === 0) differences.push('the gate by records held no line by a record: two whole-length gates prove nothing of a record');
  return { equal: differences.length === 0, lines: whole.length, held: byRecords.filter((l) => Array.isArray(l.held) && l.held.some((k) => RECORD_KINDS.includes(k))).length, differences };
}
