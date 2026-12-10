// The words an addendum of the kit lays: pipeline/addenda-words.where.tsv.
//
// Where the build needs a line of words the plan does not give, the lead lays it in an addendum of the kit, under
// a heading of its own, as ONE table in the text file's own form (the header as game-plan/GAME-PLAN-text.md writes
// it: | Key | Text | Status | Room | Fills |; the key and the words in code marks, as every row of the plan's).
// The first: kit/addenda/038-level-up-keeps-one-margin.md, "## The words" (the lead's rulings of Dec 5, 2026,
// 10:59 PM and 11:30 PM MT, on the data builder's pick of 10:59 PM).
//
// A row of the where-file names an addendum's file and the heading the table stands under, and why. The table is
// read by the SAME reader that reads the plan's text tables (pipeline/lib/words.mjs, readWords), so a word of an
// addendum is a string of text.json like every other, with its room and what it fills; its source is the
// addendum's file and line, the heading, and the row of the where-file. No word is typed in code, in a test or in
// a table of the pipeline (pipeline/words.picks.tsv, where the words stand in the pipeline's own row as a marked
// pick, is not used for a word an addendum lays).
//
// The reader stops by name and never falls back: the where-file's header; a row without its three columns; no
// heading; a file that has a row already; an addendum that is not in this clone; a heading that does not stand
// once; no table or more than one under the heading; a table that is not in the text file's form; a row that is
// not a key and its words in code marks; a Room that is not width/size/lines; a key that stands twice in one
// table; a key the plan's text holds, or a rank card's, or a word pick's (the plan's own word wins: the row is
// to be taken out by a newer addendum, or the pick taken out); a key an older addendum laid, unless this
// addendum is NEWER (the number its file name opens with) and names "addendum NNN" of the older in its words
// (the rule of the settings, pipeline/lib/addenda.mjs: an older addendum is never edited; the data takes the
// newest). A key set anew is returned as setAnew.
import { parseTsv } from './util.mjs';
import { parseMd } from './md.mjs';
import { readWords } from './words.mjs';

export class AddendumWordError extends Error {}

export const ADDENDA_WORDS_HEADER = ['addendum_file', 'heading', 'why'];
/** The header of a table of words, as the plan's text file writes it. */
export const WORDS_TABLE_HEADER = ['Key', 'Text', 'Status', 'Room', 'Fills'];
/** The number an addendum's file name opens with, as written (its zeros kept), or null. */
const numberOf = (file) => /^(\d+)-/.exec(file.split('/').pop())?.[1] ?? null;

/**
 * @param {(relPath: string) => string | null} read the text of a file of the repo by its path, null when it is not there
 * @param {string} addendaDir the folder of the kit's addenda
 * @param {Record<string, string>} planStrings the strings the plan gives, by key (the text file's and the other plan files')
 * @param {Set<string>} planOtherKeys the plan's other keys of words (the rank cards)
 * @param {Record<string, string>} pickStrings the strings laid as marked picks, by key (pipeline/words.picks.tsv)
 * @param {{path: string, text: string}} where pipeline/addenda-words.where.tsv
 * @returns {{ strings, provenance, order, files, setAnew }}
 */
export function readAddendaWords(read, addendaDir, planStrings, planOtherKeys, pickStrings, where) {
  const tsv = parseTsv(where.text);
  if (tsv.header.join('\t') !== ADDENDA_WORDS_HEADER.join('\t')) throw new AddendumWordError(`${where.path}: the header must be ${ADDENDA_WORDS_HEADER.join(', ')}`);
  const strings = {}, provenance = {}, files = [], setAnew = [];
  for (const r of tsv.rows) {
    const [addendumFile, heading, why] = r.cells;
    const at = `${where.path} line ${r.line}`;
    if (!addendumFile || !heading || !why) throw new AddendumWordError(`${at}: three columns are needed`);
    if (!/^#{1,6} \S/.test(heading)) throw new AddendumWordError(`${at}: "${heading}" is no heading`);
    const file = `${addendaDir}/${addendumFile}`;
    if (files.includes(file)) throw new AddendumWordError(`${at}: ${file} has a row already`);
    const text = read(file);
    if (text === null) throw new AddendumWordError(`${at}: the addendum ${file} is not in this clone`);
    files.push(file);
    const md = parseMd(text);
    const heads = md.lines.map((l, i) => (l.trim() === heading ? i + 1 : -1)).filter((i) => i > 0);
    if (heads.length !== 1) throw new AddendumWordError(`${at}: the heading "${heading}" stands ${heads.length} times in ${file}; once is needed`);
    const next = md.headings.find((h) => h.line > heads[0]);
    const tables = md.tables.filter((t) => t.line > heads[0] && (!next || t.line < next.line));
    if (tables.length !== 1) throw new AddendumWordError(`${at}: ${tables.length} tables stand under "${heading}" of ${file}; one is needed`);
    const table = tables[0];
    if (table.header.join(' | ') !== WORDS_TABLE_HEADER.join(' | ')) throw new AddendumWordError(`${file} line ${table.line}: the table under "${heading}" must have the columns ${WORDS_TABLE_HEADER.join(' | ')}, as the plan's text file writes them; it has ${table.header.join(' | ')}`);
    if (table.rows.length === 0) throw new AddendumWordError(`${at}: the table under "${heading}" of ${file} lays no word`);
    for (const row of table.rows) if (row.cells.length !== WORDS_TABLE_HEADER.length) throw new AddendumWordError(`${file} line ${row.line}: a row of words needs ${WORDS_TABLE_HEADER.length} cells (${WORDS_TABLE_HEADER.join(' | ')}); it has ${row.cells.length}`);
    // the plan's own reader of a table of words
    const got = readWords(file, { tables: [table] });
    for (const n of got.notParsed) throw new AddendumWordError(`${n.file} line ${n.line}: ${n.why}: ${n.name}`);
    for (const d of got.double) throw new AddendumWordError(`${d.file} line ${d.line}: the key ${d.key} stands twice in the table`);
    for (const key of Object.keys(got.strings)) {
      const p = got.provenance[key], here = `${file} line ${p.line}`;
      if (!p.room) throw new AddendumWordError(`${here}: the Room of ${key} is "${p.roomText}"; a word of an addendum needs its room as width/size/lines`);
      if (got.strings[key] === '') throw new AddendumWordError(`${here}: the Text of ${key} is empty`);
      if (Object.hasOwn(planStrings, key) || planOtherKeys.has(key)) throw new AddendumWordError(`${here}: the plan holds the key ${key}; the plan's own word stands and an addendum lays no word over it: the row is taken out by a newer addendum`);
      if (Object.hasOwn(pickStrings, key)) throw new AddendumWordError(`${here}: the key ${key} is laid as a marked pick (pipeline/words.picks.tsv); the addendum's word stands and the pick's row is taken out`);
      if (Object.hasOwn(strings, key)) {
        // laid already: only a newer addendum, that names the older in its words, sets it anew
        const old = provenance[key], laid = `${old.file} line ${old.line}`;
        const mine = numberOf(file), theirs = numberOf(old.file);
        if (mine === null || theirs === null || !(Number(mine) > Number(theirs))) throw new AddendumWordError(`${here}: ${key} is laid by ${laid} already; only a newer addendum sets a word of an addendum anew, and ${file} is not newer than ${old.file}`);
        if (!new RegExp(`\\baddendum ${theirs}\\b`).test(text)) throw new AddendumWordError(`${here}: ${key} is laid by ${laid}; ${file} sets it anew and does not name addendum ${theirs} in its words`);
        setAnew.push({ key, file: old.file, line: old.line, by: { file, line: p.line } });
      }
      strings[key] = got.strings[key];
      provenance[key] = { ...p, source: 'addendum', heading, where: { file: where.path, line: r.line } };
    }
  }
  return { strings, provenance, order: Object.keys(strings), files, setAnew };
}
