// Settings the plan states only in its words, with no name in code marks: the sizes of game-plan/STORES.md
// that the host check holds the built site against, the wallet's bound of the exact rules. A row of
// pipeline/settings.prose.tsv gives the name (a PICK, said in the row's last column with why), the plan file
// and the plan's own words with <n> where the number stands (<w> where the plan writes the number as a word, <c> where the value is a colour; <any> for a number and <anycolour> for a colour of the same words that the row does not read). The words must stand once in the file; the
// number is never typed here. A name the plan already gives as a setting is a fault: the plan's own stands.
import { parseValue, readNumber } from './value.mjs';
import { parseTsv } from './util.mjs';
import { NUMBER_WORDS } from './views.mjs';

export class ProseSettingError extends Error {}
// The number words of the views, nought as the plan writes it ("unreachable time is zero"), and the plan's "a" where it
// counts one of a unit ("at most once a second": one second). A row reads "a" only where it sets <w> in that place.
const WORD_NUMBERS = { ...NUMBER_WORDS, zero: 0, a: NUMBER_WORDS.one };

const HEADER = ['setting', 'plan_file', 'pattern', 'why_this_name'];
const NUM = '\\d{1,3}(?:,\\d{3})+|\\d+(?:\\.\\d+)?';
const UNIT = /^ (MB|GB|kB|px|pt|ms|s|L|%)(?![A-Za-z])/;
// A land's code as the plan writes one (capitals, then figures), a list of them, and one clause of a value a land.
const LAND_CODE = '[A-Z]+\\d+';
const LAND_LIST = `${LAND_CODE}(?:(?:, | and )${LAND_CODE})*`;
const LANDS_CLAUSE = `(?:${NUM}) on ${LAND_LIST}`;

/** The map of a value a land from the plan's words of it; a land the words name twice is a fault by name. */
function landsEntry(raw, at) {
  const value = {};
  for (const clause of raw.matchAll(new RegExp(`(${NUM}) on (${LAND_LIST})`, 'g'))) {
    const n = readNumber(clause[1]);
    if (n === null) throw new ProseSettingError(`${at}: "${clause[1]}" does not read as one number`);
    for (const code of clause[2].match(new RegExp(LAND_CODE, 'g'))) {
      if (Object.hasOwn(value, code)) throw new ProseSettingError(`${at}: the words give the land ${code} a value twice`);
      value[code] = n;
    }
  }
  return { raw, kind: 'map', value, parsed: true };
}

/**
 * @param {Map<string, {lines: string[]}>} byPath the plan's Markdown files
 * @param {string} planDir
 * @param {Record<string, unknown>} settings the settings read so far (a name of them is never given twice)
 * @param {{path: string, text: string}} where
 */
export function readProseSettings(byPath, planDir, settings, where) {
  const tsv = parseTsv(where.text);
  if (tsv.header.join('\t') !== HEADER.join('\t')) throw new ProseSettingError(`${where.path}: the header must be ${HEADER.join(', ')}`);
  const values = {}, provenance = {};
  for (const r of tsv.rows) {
    const [name, planFile, pattern, why] = r.cells;
    const at = `${where.path} line ${r.line}`;
    if (!name || !planFile || !pattern || !why) throw new ProseSettingError(`${at}: four columns are needed`);
    if (!/^[A-Za-z][A-Za-z0-9_]*(?:\.[A-Za-z][A-Za-z0-9_]*)*$/.test(name)) throw new ProseSettingError(`${at}: ${name} is no name of a setting`);
    if (Object.hasOwn(settings, name) || Object.hasOwn(values, name)) throw new ProseSettingError(`${at}: ${name} is a setting already; the plan's own stands and no second one is made`);
    // <n> is a number in figures; <w> is a number the plan writes as a word (the words of views.mjs), a capital allowed.
    // <c> is a colour as the plan writes it (# and six figures); <k> is a named value of the plan written as a word with a
    // capital (a damage class, "Hit"): the word in small letters must be a setting of the plan, so no word is taken that
    // the plan does not name. <v> is a value the plan writes as a word inside the code marks of its own setting, and the
    // row's words must be that whole code mark, `name = <v>`: the name is then the plan's own, and the word (small letters
    // and underscores) is kept as the plan writes it. <any> stands for another number of the same words,
    // in figures, that this row does not read (so no number is typed to get past it).
    // <lands> is a value a land, as the plan writes one in a sentence: "<n> on <land>, <land> and <land>, and <n> on
    // <land>". The setting is then a map, a number under each land's code; a land named twice stops the build here,
    // and the build holds the codes against the rosters once they are read (a land left out, a code that is no land).
    const marks = ['<n>', '<w>', '<c>', '<k>', '<v>', '<lands>'].filter((m) => pattern.includes(m));
    const byWord = marks[0] === '<w>', byColour = marks[0] === '<c>', byName = marks[0] === '<k>', byCode = marks[0] === '<v>', byLands = marks[0] === '<lands>';
    const places = pattern.split(marks[0] ?? '<n>');
    if (marks.length !== 1 || places.length !== 2) throw new ProseSettingError(`${at}: the words name ${marks.length === 1 ? places.length - 1 : marks.length} places of a value; one <n> (figures), one <w> (a number in a word), one <c> (a colour) one <k> (a named value in a word) or one <v> (a word in the code marks of its setting) is needed`);
    if (byCode && pattern !== '`' + name + ' = <v>`') throw new ProseSettingError(`${at}: a row with <v> reads the code mark of its own setting; its words must be \`${name} = <v>\``);
    if (/\d/.test(places.join(''))) throw new ProseSettingError(`${at}: the words hold a number; a number of the plan is never typed here`);
    const file = `${planDir}/${planFile}`, md = byPath.get(file);
    if (!md) throw new ProseSettingError(`${at}: the plan file ${file} is not read`);
    const escOne = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // <anycolour>: another colour of the same words that this row does not read (so no colour is typed to get past it).
    const esc = (t) => t.split('<anycolour>').map((part) => part.split('<any>').map(escOne).join(`(?:${NUM})`)).join('(?:#[0-9A-Fa-f]{6}(?![0-9A-Fa-f]))');
    const words = Object.keys(WORD_NUMBERS).filter((w) => Number.isInteger(WORD_NUMBERS[w])).flatMap((w) => [w, w[0].toUpperCase() + w.slice(1)]);
    const re = new RegExp(`${esc(places[0])}(${byWord ? `(?<![A-Za-z])(?:${words.join('|')})(?![A-Za-z])` : byColour ? '#[0-9A-Fa-f]{6}(?![0-9A-Fa-f])' : byName ? '(?<![A-Za-z])[A-Z][a-z]+(?![A-Za-z])' : byCode ? '[a-z]+(?:_[a-z]+)*' : byLands ? `${LANDS_CLAUSE}(?:(?:, and |, | and )${LANDS_CLAUSE})*` : NUM})${esc(places[1])}`, 'g');
    const hits = [];
    md.lines.forEach((l, i) => { for (const m of l.matchAll(re)) hits.push({ line: i + 1, m }); });
    if (hits.length !== 1) throw new ProseSettingError(`${at}: the words "${pattern}" stand ${hits.length} times in ${file}; once is needed`);
    // A share the plan writes in hundredths ("8% height") keeps its sign, as the shares of the plan's tables do
    // (quiver_extra_hit_share): the name says no unit, so the value must. A name that ends _pct says it itself.
    const hundredths = /_share$/.test(name) && places[1].startsWith('%');
    const unit = UNIT.exec(places[1])?.[1];
    // A number in a word keeps the plan's word as its raw text; its value is the word's number.
    if (byName && !Object.hasOwn(settings, hits[0].m[1].toLowerCase())) throw new ProseSettingError(`${at}: "${hits[0].m[1]}" of ${file} line ${hits[0].line} is no named value of the plan (no setting ${hits[0].m[1].toLowerCase()})`);
    const entry = byLands ? landsEntry(hits[0].m[1], `${at}: ${file} line ${hits[0].line}`) : byWord ? { ...parseValue(String(WORD_NUMBERS[hits[0].m[1].toLowerCase()])), raw: hits[0].m[1] } : parseValue(hundredths ? `${hits[0].m[1]}%` : unit ? `${hits[0].m[1]} ${unit}` : hits[0].m[1]);
    const kind = byColour ? 'colour' : byName || byCode ? 'word' : byLands ? 'map' : 'number';
    if (!entry.parsed || entry.kind !== kind) throw new ProseSettingError(`${at}: "${entry.raw}" of ${file} line ${hits[0].line} does not read as one ${kind}`);
    values[name] = entry;
    // The name is a PICK (the row says so and why), or it is the plan's own: then the plan's line holds it in code marks.
    const isPick = why.startsWith('PICK: ');
    if (byCode && isPick) throw new ProseSettingError(`${at}: a row with <v> reads the plan's own name; it gives no PICK`);
    if (!isPick && !byCode && !md.lines[hits[0].line - 1].includes('`' + name + '`')) throw new ProseSettingError(`${at}: the row gives no PICK, so the name ${name} must be the plan's own, yet line ${hits[0].line} of ${file} does not hold it in code marks`);
    const naming = isPick ? { ownerBy: 'the plan\'s words; the plan gives the value no name in code marks', nameIsAPick: why } : { ownerBy: 'the plan\'s words; the name is the plan\'s own, in code marks on the same line', nameIsThePlans: why };
    provenance[name] = { file, line: hits[0].line, source: 'prose', words: hits[0].m[0], ...(byWord ? { numberInAWord: true } : {}), ...(byName ? { namedValue: hits[0].m[1].toLowerCase() } : {}), ...(byCode ? { wordInCodeMarks: true } : {}), ...(byLands ? { aValueALand: true } : {}), ...naming, where: { file: where.path, line: r.line } };
  }
  return { values, provenance, count: Object.keys(values).length };
}

/**
 * A setting of the plan's words that is a value a land names every land of the rosters once and no other. Held
 * by the build where the rosters are read (the settings of the plan's words are read before them).
 * @param {Record<string, {aValueALand?: boolean, file: string, line: number, where: {file: string, line: number}}>} provenance of the settings of the plan's words
 * @param {Record<string, {value: unknown}>} settings
 * @param {string[]} codes the codes of the rosters' lands
 */
export function holdLandsOfProseSettings(provenance, settings, codes) {
  for (const [name, p] of Object.entries(provenance)) {
    if (!p.aValueALand) continue;
    const given = Object.keys(settings[name].value);
    const left = codes.filter((c) => !given.includes(c)), strange = given.filter((c) => !codes.includes(c));
    if (left.length > 0) throw new ProseSettingError(`${p.where.file} line ${p.where.line}: ${p.file} line ${p.line}: the setting ${name} gives a value a land and none to ${left.join(', ')}`);
    if (strange.length > 0) throw new ProseSettingError(`${p.where.file} line ${p.where.line}: ${p.file} line ${p.line}: the setting ${name} gives a value to ${strange.join(', ')}, no land of the rosters`);
  }
}
