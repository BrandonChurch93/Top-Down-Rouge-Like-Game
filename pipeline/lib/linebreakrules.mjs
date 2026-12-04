// The two lists the line rule of the composed screens holds in its own code (views.lineBreakRules): the little
// words a line does not end on, and the keys of the text file whose words start each sentence on a line.
//
// Both stand in the record's tool (research/round7/compose/dk, files of the planning record, read and never
// run here):
//   little        the words of the line `LITTLE = frozenset((...))` of dk/measure.py;
//   sentenceKeys  what dk/strings.py sentence_lines() gives, by the same reading: a key of the text file with words
//                 and no blank to fill that is named in the line `SENTENCE_LINES = {...}` or whose cell Fills holds
//                 the mark of the line `SENTENCE_LINES_MARK = '...'`; and, as the record asks it by the words,
//                 every other key of the same words.
// Until this view the two lists were made by the third screens agent's tests/ui/breaks/record-lines.py --fixture
// into src/ui/line-break-rules.json (the lead's ruling of Dec 3, 2026, 1:58 PM MT moves them here).
// A line of the record that no longer reads so, a key the text file does not hold, a word written twice: each
// stops the build by name. No word and no key is typed here.
import { cmp } from './util.mjs';

export class LineBreakRuleError extends Error {}

export const MEASURE_FILE = 'research/round7/compose/dk/measure.py';
export const STRINGS_FILE = 'research/round7/compose/dk/strings.py';
const LITTLE = /^LITTLE = frozenset\(\((.*)\)\)\s*(?:#.*)?$/;
const MARK = /^SENTENCE_LINES_MARK = '([^']+)'\s*(?:#.*)?$/;
const MARKED = /^SENTENCE_LINES = \{(.*)\}\s*(?:#.*)?$/;
const ENTRY = /'([^']+)':\s*"[^"]*"/g;
const BLANK = '{';
/** The words of a text as the record compares them: no word joiner, every run of blanks (plain or no-break) one blank. */
export const plainWords = (text) => text.replace(/\u2060/g, '').replace(/[ \u00a0]+/g, ' ').trim();

/** The one line of a file that reads so, with its number. */
function oneLine(file, text, re, what) {
  const hits = [];
  text.split('\n').forEach((l, i) => { const m = re.exec(l.replace(/\r$/, '')); if (m) hits.push({ line: i + 1, m }); });
  if (hits.length !== 1) throw new LineBreakRuleError(`${file}: ${hits.length} lines read "${what}"; one is read`);
  return hits[0];
}

/**
 * @param {(relPath: string) => string} readFile reads a file of the planning record (a fault if it cannot be read)
 * @param {Record<string, string>} strings the text file's keys and words
 * @param {Record<string, {file: string, line: number, fills?: string}>} stringsProv
 */
export function readLineBreakRules(readFile, strings, stringsProv) {
  const l = oneLine(MEASURE_FILE, readFile(MEASURE_FILE), LITTLE, 'LITTLE = frozenset((...))');
  const little = l.m[1].split(',').map((w) => w.trim()).filter((w, i, all) => !(w === '' && i === all.length - 1)).map((w) => {
    const m = /^'([^'\s]+)'$/.exec(w);
    if (!m) throw new LineBreakRuleError(`${MEASURE_FILE}:${l.line}: "${w}" of LITTLE is no word in single marks`);
    return m[1];
  });
  if (!little.length) throw new LineBreakRuleError(`${MEASURE_FILE}:${l.line}: LITTLE holds no word`);
  const twice = little.find((w, i) => little.indexOf(w) !== i);
  if (twice) throw new LineBreakRuleError(`${MEASURE_FILE}:${l.line}: LITTLE holds "${twice}" twice`);

  const stringsText = readFile(STRINGS_FILE);
  const mark = oneLine(STRINGS_FILE, stringsText, MARK, "SENTENCE_LINES_MARK = '...'");
  const named = oneLine(STRINGS_FILE, stringsText, MARKED, 'SENTENCE_LINES = {...}');
  const namedKeys = [...named.m[1].matchAll(ENTRY)].map((m) => m[1]);
  if (named.m[1].replace(ENTRY, '').replace(/[\s,]/g, '') !== '') throw new LineBreakRuleError(`${STRINGS_FILE}:${named.line}: SENTENCE_LINES does not read as 'key': "words" entries alone`);
  for (const k of namedKeys) if (!Object.hasOwn(strings, k)) throw new LineBreakRuleError(`${STRINGS_FILE}:${named.line}: SENTENCE_LINES names "${k}", which is no key of the text file`);

  // The keys that carry the mark, by the record's own rule; then every key of the same words.
  const by = {}, words = new Map(), withBlank = [];
  for (const key of Object.keys(strings).sort(cmp)) {
    const inLine = namedKeys.includes(key), inFills = (stringsProv[key]?.fills ?? '').includes(mark.m[1]);
    if (!inLine && !inFills) continue;
    if (!strings[key] || strings[key].includes(BLANK)) { withBlank.push(key); continue; }
    by[key] = { ...(inFills ? { file: stringsProv[key].file, line: stringsProv[key].line, how: `the cell Fills of the key's row holds "${mark.m[1]}"` } : { file: STRINGS_FILE, line: named.line, how: 'named in SENTENCE_LINES' }), ...(inLine && inFills ? { alsoNamedAt: named.line } : {}) };
    if (!words.has(plainWords(strings[key]))) words.set(plainWords(strings[key]), key);
  }
  for (const key of Object.keys(strings).sort(cmp)) {
    const first = words.get(plainWords(strings[key] ?? ''));
    if (first === undefined || Object.hasOwn(by, key)) continue;
    by[key] = { file: stringsProv[key].file, line: stringsProv[key].line, how: `the same words as ${first}: the record asks by the words` };
  }
  const sentenceKeys = Object.keys(by).sort(cmp);
  if (!sentenceKeys.length) throw new LineBreakRuleError(`${STRINGS_FILE}:${mark.line}: no key of the text file carries the mark "${mark.m[1]}" and SENTENCE_LINES names none; the list of the sentence keys would be empty`);
  return {
    value: { little: [...little].sort(cmp), sentenceKeys },
    provenance: {
      file: MEASURE_FILE, line: l.line,
      little: { file: MEASURE_FILE, line: l.line, asWritten: little },
      sentenceKeys: { file: STRINGS_FILE, markLine: mark.line, mark: mark.m[1], namedLine: named.line, named: namedKeys, withBlank, keys: by },
      how: 'little: the words of the line "LITTLE = frozenset((...))", in the order of the letters (asWritten keeps the line\'s own); sentenceKeys: as sentence_lines() of the record reads them, the keys of the text file with words and no blank that SENTENCE_LINES names or whose cell Fills holds the mark of SENTENCE_LINES_MARK, and every other key of the same words. Read from the record\'s code as text, never run',
    },
    files: [MEASURE_FILE, STRINGS_FILE],
  };
}
