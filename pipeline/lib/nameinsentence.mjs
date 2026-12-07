// The name of a thing gold buys, as it stands inside a sentence: in mixed case.
//
// The plan (game-plan/GAME-PLAN-text.md, the row `{upgrade}` of the table of blanks): "A thing the first defeat's
// gold can buy: an upgrade kind or a starter (LR58). It stands inside a sentence, so it is filled with the name
// in mixed case, as `{land}` stands beside `{land_caps}` (LR327)". The data holds the name of a kind of upgrade
// in capitals alone (`menu.upgrades.up_<kind>`), and the plan gives no second string for it.
//
// The lead's ruling of Dec 6, 2026, 1:00 PM MT: no new text key and the data set not moved; "one named function
// beside your views that gives the mixed-case name of a kind of upgrade or of a starter from the name the data
// holds (word by word, the first letter a capital, the rest small, an apostrophe kept)". The function is made
// into src/data/views.ts as `nameInSentence`; it reads no data file. No list of exceptions is written: of the
// names the data holds none reads wrong by the rule (tests/data/name-in-sentence.test.ts holds each by name).
//
// The row is read, not trusted: the reader stops by name when the row no longer says the words below, and the
// function's own comment names the file and the line the words stand on.
export class NameInSentenceError extends Error {}

/** The blank whose row gives the rule, and the words of the row that give it. */
export const BLANK = 'upgrade';
export const WORDS = 'It stands inside a sentence, so it is filled with the name in mixed case';
/** The rule, once: of each word (a space parts two) the first letter a capital, the others small. An apostrophe is no end of a word. */
const RULE = "name.split(' ').map((word) => word.slice(0, 1).toUpperCase() + word.slice(1).toLowerCase()).join(' ')";
/** The rule as this reader runs it; the made module holds the same letters. */
export const nameInSentence = new Function('name', `return ${RULE};`);

/**
 * @param {Record<string, {file: string, line: number, filledFrom?: string}>} provenance the text file's provenance (a blank's row under `{<blank>}`)
 * @returns {{ blank: string, file: string, line: number, words: string, how: string, ts: string }}
 */
export function readNameInSentence(provenance) {
  const row = provenance?.[`{${BLANK}}`];
  if (!row) throw new NameInSentenceError(`the plan's table of blanks holds no row {${BLANK}}, so how a name stands inside a sentence cannot be read`);
  if (!String(row.filledFrom ?? '').includes(WORDS)) throw new NameInSentenceError(`${row.file} line ${row.line}: the row {${BLANK}} no longer says "${WORDS}"`);
  const how = `the row \`{${BLANK}}\` of the table of blanks: "${WORDS}"; the rule (word by word, the first letter a capital, the others small, an apostrophe kept) is the lead's ruling of Dec 6, 2026, 1:00 PM MT`;
  const ts = `/** The name of a kind of upgrade or of a starter as it stands inside a sentence: in mixed case, from the name the data holds (${row.file} line ${row.line}, the row \`{${BLANK}}\`: "${WORDS}"). Word by word, the first letter a capital, the others small; an apostrophe is kept. It reads no data file. */
export function nameInSentence(name: string): string {
  return ${RULE};
}`;
  return { blank: BLANK, file: row.file, line: row.line, words: WORDS, how, ts };
}
