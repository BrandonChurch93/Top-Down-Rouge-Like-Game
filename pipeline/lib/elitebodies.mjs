// The numbers a named elite holds between its cards, in a view of their own (views.eliteBodies), by the
// elite's name: the band it keeps to the rider, the distance inside which it retreats. They stand in the
// "Class words" line of the elite's own section of game-plan/ENEMIES-elites.md, not on an attack card, so they
// do not join views.eliteAttacks (a list of attack cards). A row of pipeline/elite-bodies.where.tsv is the
// elite's section (the plan's heading), a key and a read of pipeline/lib/elitenumbers.mjs (the plan's words
// before the number, or the plan's words as a pattern with one group). No value is typed in the where file and
// none is fallen back to: a read that no longer holds stops the build by name.
//
// PICK (game-plan/ENEMIES-elites.md, the lines "Class words" of five named elites; asked by the elites' owner,
// Dec 3, 2026): the keys are the names that owner reads (bandFrom_L, bandTo_L, retreatInside_L): the plan
// names the band `RitualBand` and gives its two ends and the retreat distance no names.
//
// THE WORDS OF A BODY (views.eliteBodies.elites[<name>].words; asked by the elites' builder, Dec 10, 2026): a
// row of pipeline/elite-body-words.where.tsv is the elite's section, a key and the plan's words as a pattern
// with one group (Field/pattern/); what the group holds is the word, one word of letters, the plan's own. No
// word is typed in the where file's pattern as a figure and none is fallen back to. NOTHING IS LEFT UNREAD: an
// elite of the view whose band the plan keeps on a condition ("`RitualBand` <a> to <b> L when ...") must hold a
// word whose pattern takes in that "when", or the build stops and names the elite.
// PICK (game-plan/ENEMIES-elites.md l.67, "Retreats along `RitualBand` 2.60 to 4.40 L when both moves are on
// cooldown."): the key is the name the elites' owner asked for (bandWhen) and its word is the last word of the
// plan's condition; an elite whose band the plan "Holds" has no such word (absent, not a word of ours).
import { readCardNumbers, CardNumberError } from './elitenumbers.mjs';
import { parseTsv, cmp } from './util.mjs';

export class EliteBodyError extends Error {}

const SECTION = /^(\d+)\. (.+) \((LA\d+) Named Elite (\d+)\)$/;
const WORD_HEADER = ['card', 'key', 'read'];
// The plan's words of a band kept on a condition: the band's name, its two ends, then "when".
const BAND_ON_A_CONDITION = / [\d.]+ to [\d.]+ L when /;

/**
 * @param {{cards: {heading: string, file: string, fields: Record<string, any>}[]}} enemyCards
 * @param {{cards: {line: number, fields: Record<string, number>}[]}} enemyProv
 * @param {string} file the elites' file
 * @param {{path: string, text: string}} where
 * @param {{path: string, text: string}} [wordsWhere] the rows of the bodies' words; with none, no word is read or asked for
 */
export function readEliteBodies(enemyCards, enemyProv, file, where, wordsWhere) {
  let r;
  try { r = readCardNumbers(enemyCards, enemyProv, {}, file, () => null, where); } catch (e) { if (e instanceof CardNumberError) throw new EliteBodyError(e.message); throw e; }
  const elites = {}, provenance = {}, order = [];
  for (const heading of r.order) {
    const m = SECTION.exec(heading);
    if (!m) throw new EliteBodyError(`${where.path}: "${heading}" is no section of a named elite ("<n>. <name> (LA<n> Named Elite <n>)")`);
    const name = m[2];
    if (Object.hasOwn(elites, name)) throw new EliteBodyError(`${where.path}: the named elite ${name} stands twice`);
    for (const [key, p] of Object.entries(r.provenance[heading].names)) if (p.card) throw new EliteBodyError(`${where.path} line ${p.where.line}: the key ${key} of ${name} is read from another card; a number of an elite's body stands in its own section`);
    elites[name] = { name, heading, land: m[3], file, numbers: r.cards[heading].numbers, words: {} };
    provenance[name] = { ...r.provenance[heading], words: {} };
    order.push(name);
  }
  const wordNames = new Set();
  let words = 0;
  if (wordsWhere) {
    const tsv = parseTsv(wordsWhere.text);
    if (tsv.header.join('\t') !== WORD_HEADER.join('\t')) throw new EliteBodyError(`${wordsWhere.path}: the header must be ${WORD_HEADER.join(', ')}`);
    const fieldOf = (heading) => { const i = enemyCards.cards.findIndex((c) => c.file === file && c.heading === heading); return { card: enemyCards.cards[i], lines: enemyProv.cards[i]?.fields ?? {} }; };
    const taken = new Map();
    for (const row of tsv.rows) {
      const [heading, key, read] = row.cells, rowAt = `${wordsWhere.path} line ${row.line}`;
      if (!heading || !key || !read) throw new EliteBodyError(`${rowAt}: three columns are needed`);
      const name = SECTION.exec(heading)?.[2];
      if (name === undefined || !Object.hasOwn(elites, name) || elites[name].heading !== heading) throw new EliteBodyError(`${rowAt}: "${heading}" holds no number of the view; a word of a body stands beside its numbers (${where.path})`);
      if (Object.hasOwn(elites[name].words, key)) throw new EliteBodyError(`${rowAt}: ${name} has the key ${key} twice`);
      const mark = read.indexOf('/');
      if (mark < 1 || !read.endsWith('/') || read.length < mark + 3) throw new EliteBodyError(`${rowAt}: the read "${read}" is no read by a pattern (Field/pattern/)`);
      const fieldName = read.slice(0, mark), source = read.slice(mark + 1, -1);
      const { card, lines } = fieldOf(heading), field = card?.fields?.[fieldName];
      if (!field) throw new EliteBodyError(`${rowAt}: "${heading}" has no field ${fieldName}`);
      let re;
      try { re = new RegExp(source); } catch (e) { throw new EliteBodyError(`${rowAt}: the pattern of the read "${read}" does not compile: ${e.message}`); }
      if (/\d/.test(source.replace(/\\d/g, '').replace(/\[\\d\.\]/g, ''))) throw new EliteBodyError(`${rowAt}: the pattern of the read "${read}" holds a figure; a number of the plan is never typed here`);
      const found = re.exec(field.raw);
      if (!found || found[1] === undefined) throw new EliteBodyError(`${rowAt}: the ${fieldName} of "${heading}" no longer holds the words of the pattern /${source}/ (the key ${key} of ${name})`);
      if (!/^[A-Za-z]+$/.test(found[1])) throw new EliteBodyError(`${rowAt}: what the pattern /${source}/ takes from the ${fieldName} of "${heading}" is no word: "${found[1]}" (the key ${key} of ${name})`);
      elites[name].words[key] = found[1];
      provenance[name].words[key] = { file, line: lines[fieldName] ?? provenance[name].line, read, where: { file: wordsWhere.path, line: row.line }, how: `the plan's word at the group of the pattern /${source}/` };
      wordNames.add(key);
      if (BAND_ON_A_CONDITION.test(found[0])) taken.set(name, true);
      words++;
    }
    for (const name of order) {
      const { card } = fieldOf(elites[name].heading);
      const on = Object.entries(card?.fields ?? {}).find(([, f]) => typeof f?.raw === 'string' && BAND_ON_A_CONDITION.test(f.raw));
      if (on && !taken.get(name)) throw new EliteBodyError(`${wordsWhere.path}: the ${on[0]} of ${name} keep its band on a condition ("... L when ...") and no row reads the word of that when`);
    }
  }
  return { value: { order, names: [...r.names].sort(cmp), wordNames: [...wordNames].sort(cmp), elites }, provenance, counts: { elites: order.length, numbers: r.counts.numbers, byWords: r.counts.byWords, byPattern: r.counts.byPattern ?? 0, words } };
}
