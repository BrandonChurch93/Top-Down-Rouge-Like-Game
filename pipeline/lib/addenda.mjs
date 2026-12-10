// The settings an addendum of the kit lays: the one place for every addendum's settings.
// The plan asks for a size or a length and gives no number; the manager then writes "that line" in an addendum
// (kit/addenda/012-sizes-and-lengths.md: "How the data takes a setting of an addendum is the Builder's to lay").
// A row of pipeline/addenda.where.tsv names the addendum's file and the heading its settings stand under. Under
// that heading every line of a list that opens with a code mark is one setting, in the form of the plan's own
// cards: - `name` = value. The name is the addendum's own, the value is read from that line and never typed
// here. The setting goes into settings.json beside the plan's, read by the same accessors; its provenance names
// the addendum's file and line and the source 'addendum'.
// Stops, each by name: an addendum of a row is not there; the heading does not stand once; a line of the list
// under it does not read as `name` = value; the value is no value this reader reads; the list holds no setting;
// the name is a setting of the plan already (an addendum changes no value of the plan: an override does) or
// stands twice in one addendum.
// A NEWER addendum sets a setting of an OLDER one anew (the lead's ruling of Dec 4, 2026: an older addendum is
// never edited and no override row reaches into one; a number of an addendum changes by a newer addendum that
// names the older one's setting, and the data takes the newest). Newer is by the number the file's name opens
// with. The newer addendum must name the older in its own words ("addendum NNN", the older file's number) and
// must keep the setting's kind; the setting then holds the newer line's value at the place it stood, its
// provenance names the newer file and line, and the older line is listed in `setAnew`. Stops, each by name: the
// addendum that lays a name again is not newer; it does not name the older; it changes the kind.
import { parseValue } from './value.mjs';
import { parseTsv } from './util.mjs';

export class AddendumSettingError extends Error {}

const HEADER = ['addendum_file', 'heading', 'why'];
const NAME = '[A-Za-z][A-Za-z0-9_]*(?:\\.[A-Za-z][A-Za-z0-9_]*)*';
const LINE = new RegExp('^- `(' + NAME + ')` = (.+)$');
/** The number an addendum's file name opens with, as written (its zeros kept), or null. */
const numberOf = (file) => /^(\d+)-/.exec(file.split('/').pop())?.[1] ?? null;

/**
 * @param {(relPath: string) => string | null} read the text of a file of the repo by its path, null when it is not there
 * @param {string} addendaDir the folder of the kit's addenda
 * @param {Record<string, unknown>} settings the settings read so far (the plan's, the overrides laid, the plan's words)
 * @param {{path: string, text: string}} where pipeline/addenda.where.tsv
 */
export function readAddendaSettings(read, addendaDir, settings, where) {
  const tsv = parseTsv(where.text);
  if (tsv.header.join('\t') !== HEADER.join('\t')) throw new AddendumSettingError(`${where.path}: the header must be ${HEADER.join(', ')}`);
  const values = {}, provenance = {}, files = [], setAnew = [];
  for (const r of tsv.rows) {
    const [addendumFile, heading, why] = r.cells;
    const at = `${where.path} line ${r.line}`;
    if (!addendumFile || !heading || !why) throw new AddendumSettingError(`${at}: three columns are needed`);
    if (!/^#{1,6} \S/.test(heading)) throw new AddendumSettingError(`${at}: "${heading}" is no heading`);
    const file = `${addendaDir}/${addendumFile}`;
    if (files.includes(file)) throw new AddendumSettingError(`${at}: ${file} has a row already`);
    const text = read(file);
    if (text === null) throw new AddendumSettingError(`${at}: the addendum ${file} is not in this clone`);
    files.push(file);
    const lines = text.split('\n');
    const heads = lines.map((l, i) => (l.trim() === heading ? i : -1)).filter((i) => i >= 0);
    if (heads.length !== 1) throw new AddendumSettingError(`${at}: the heading "${heading}" stands ${heads.length} times in ${file}; once is needed`);
    let end = lines.length;
    for (let i = heads[0] + 1; i < lines.length; i++) if (/^#{1,6} /.test(lines[i])) { end = i; break; }
    let made = 0;
    for (let i = heads[0] + 1; i < end; i++) {
      if (!lines[i].startsWith('- `')) continue;
      const m = LINE.exec(lines[i]);
      if (!m) throw new AddendumSettingError(`${file} line ${i + 1}: the line under "${heading}" does not read as \`name\` = value: ${lines[i]}`);
      const [, name, valueText] = m;
      if (Object.hasOwn(settings, name)) throw new AddendumSettingError(`${file} line ${i + 1}: ${name} is a setting of the plan already; an addendum changes no value of the plan`);
      const entry = parseValue(valueText.trim());
      if (!entry.parsed) throw new AddendumSettingError(`${file} line ${i + 1}: "${valueText}" of ${name} does not read as a value`);
      if (Object.hasOwn(values, name)) {
        // laid already: only a newer addendum, that names the older in its words and keeps the kind, sets it anew
        const old = provenance[name], here = `${file} line ${i + 1}`, laid = `${old.file} line ${old.line}`;
        const mine = numberOf(file), theirs = numberOf(old.file);
        if (old.file === file) throw new AddendumSettingError(`${here}: ${name} is laid by ${laid} already`);
        if (mine === null || theirs === null || !(Number(mine) > Number(theirs))) throw new AddendumSettingError(`${here}: ${name} is laid by ${laid} already; only a newer addendum sets a setting of an addendum anew, and ${file} is not newer than ${old.file}`);
        if (!new RegExp(`\\baddendum ${theirs}\\b`).test(text)) throw new AddendumSettingError(`${here}: ${name} is laid by ${laid}; ${file} sets it anew and does not name addendum ${theirs} in its words`);
        const kindOf = (e) => [e.kind, e.of ?? '', e.unitInValue ?? ''].join('|');
        if (kindOf(entry) !== kindOf(values[name])) throw new AddendumSettingError(`${here}: ${name} is laid by ${laid} as "${values[name].raw}"; "${valueText.trim()}" changes its kind (the kind and the unit of a setting stay as its first addendum laid them)`);
        setAnew.push({ name, file: old.file, line: old.line, by: { file, line: i + 1 } });
      }
      values[name] = entry;
      provenance[name] = { file, line: i + 1, source: 'addendum', ownerBy: 'an addendum of the kit; the plan asks for it and gives no value', heading, where: { file: where.path, line: r.line } };
      made++;
    }
    if (made === 0) throw new AddendumSettingError(`${at}: no line under "${heading}" of ${file} lays a setting`);
  }
  return { values, provenance, count: Object.keys(values).length, files, setAnew };
}

/**
 * What the run says of the settings a newer addendum set anew (the lead's order of Dec 6, 2026, 11:42 AM MT: "the
 * row of the later number wins and data:check names both lines"): one line a setting, the older line and the newer
 * line, each with its file, its line and the value written there, read from the two lines themselves. A line that
 * no longer reads as that setting's stops by name; nothing is said in its place.
 * @param {{name: string, file: string, line: number, by: {file: string, line: number}}[]} setAnew the list readAddendaSettings returns (the manifest's counts.addendaSetAnew)
 * @param {(relPath: string) => string | null} read the text of a file of the repo by its path, null when it is not there
 * @returns {string[]}
 */
export function setAnewLines(setAnew, read) {
  const written = (name, file, line) => {
    const text = read(file);
    if (text === null) throw new AddendumSettingError(`${file} line ${line}: ${name} is listed as set anew and the addendum ${file} is not in this clone`);
    const m = LINE.exec(text.split('\n')[line - 1] ?? '');
    if (!m || m[1] !== name) throw new AddendumSettingError(`${file} line ${line}: ${name} is listed as set anew and the line does not read as \`${name}\` = value`);
    return m[2].trim();
  };
  return setAnew.map((a) => `${a.name}: ${a.file}:${a.line} ${written(a.name, a.file, a.line)} -> ${a.by.file}:${a.by.line} ${written(a.name, a.by.file, a.by.line)}`);
}
