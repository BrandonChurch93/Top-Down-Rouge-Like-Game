// The words no line of the plan gives, laid by a ruling as marked picks: pipeline/words.picks.tsv.
//
// Every other string of text.json is read from a line of the plan (the text file's tables, the key tables of
// the plan's other files). A row of this table is a string beside them whose source is the row itself: the
// key, the words, what they fill (the cell Fills of the text file's rows, in the same words: where the words
// stand, and a mark of the record where the ruling asks one, as the mark of the sentence lines that
// pipeline/lib/linebreakrules.mjs reads there), and the ruling that laid them, which must open "PICK: " so that
// the row is listed as a pick and can be found and taken out. A pick does not outlive the plan's own word: when the plan comes to hold
// the key, the reader stops and names the row to take out. The first rows were asked by the lead's rulings of
// Dec 4, 2026, 2:58 PM MT (R119), 5:51 PM MT ("Lay them as marked picks citing my word of 2:58 PM") and
// 6:16 PM MT (R119's second ruling: the words as they stand now).
import { parseTsv } from './util.mjs';

export class WordPickError extends Error {}

export const WORD_PICKS_HEADER = ['key', 'words', 'fills', 'source'];
const MARK = 'PICK: ';
// A key as the text file writes one (pipeline/lib/words.mjs reads the same form inside code marks).
const KEY = /^[a-z][a-z0-9_]*(?:\.[a-z0-9_]+)+$/;

/**
 * @param where { path, text } of pipeline/words.picks.tsv
 * @param planStrings the strings the plan gives, by key (the text file's and the other plan files')
 * @param planOtherKeys a Set of the plan's other keys of words (the rank cards)
 * @returns { strings, provenance, order }
 */
export function readWordPicks(where, planStrings, planOtherKeys = new Set()) {
  const { header, rows } = parseTsv(where.text);
  if (header.join('\t') !== WORD_PICKS_HEADER.join('\t')) throw new WordPickError(`${where.path}: the header must be ${WORD_PICKS_HEADER.join(', ')}`);
  const strings = {}, provenance = {}, order = [];
  for (const r of rows) {
    const at = `${where.path}:${r.line}`;
    const [key, words, fills, source] = r.cells;
    if (r.cells.length !== WORD_PICKS_HEADER.length || r.cells.some((c) => !c)) throw new WordPickError(`${at}: a row needs ${WORD_PICKS_HEADER.join(', ')}`);
    if (!KEY.test(key)) throw new WordPickError(`${at}: "${key}" is no text key`);
    if (Object.hasOwn(strings, key)) throw new WordPickError(`${at}: the key ${key} stands on two rows`);
    if (Object.hasOwn(planStrings, key) || planOtherKeys.has(key)) throw new WordPickError(`${at}: the plan holds the key ${key} now; the plan's words stand and this row is taken out`);
    if (!source.startsWith(MARK)) throw new WordPickError(`${at}: the source of ${key} must open "${MARK}"`);
    if (/[{}]/.test(words)) throw new WordPickError(`${at}: the words of ${key} holds a blank; what fills a blank is the plan's to say`);
    if (words.includes('`')) throw new WordPickError(`${at}: the words of ${key} hold a code mark; they are written as the player reads them`);
    strings[key] = words;
    provenance[key] = { file: where.path, line: r.line, section: [where.path], source: 'pick', status: 'PICK', fills, pick: source };
    order.push(key);
  }
  return { strings, provenance, order };
}
