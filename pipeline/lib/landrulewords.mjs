// The words of the land rules' own cards (views.landRuleWords): a name a card of a land rule writes in its
// words, by a key, read by the plan's own words as a pattern (pipeline/landrule-words.where.tsv: card, key,
// read `Field/pattern/`, the name at the pattern's one group). Asked by the enemies' owner (his mail of
// Dec 10, 2026, 4:04 AM MT): the director's file read "Marble Acolyte may use the waves' rostered column
// budget" (game-plan/ENEMIES-behaviours.md, the When of the Geometric Formation's card) by a pattern of its own.
//
// What is read is a body's name and nothing else: the words at the group must be the name of a body of the
// rosters, whole, so a pattern that catches too much or a renamed body stops the build by name. No name of the
// game is typed here or in the where file: the pattern holds the plan's words about the name, never the name.
//
// PICK (the keys: fileBody, boltBody, ramBody, ownHandBody): the cards give these names no key, so each key is the name the code that
// reads it gives it (as the keys of pipeline/landrule-numbers.where.tsv). To undo: rename the row.
import { parseTsv, cmp } from './util.mjs';

export class LandRuleWordError extends Error {}

const HEADER = ['card', 'key', 'read'];

/**
 * @param {{cards: any[]}} enemyCards the enemy cards (heading, file, fields{raw})
 * @param {{cards: any[]}} enemyProv their provenance (file, line, fields{name: line})
 * @param {string} file the plan file whose cards the rows name
 * @param {string[]} ruleCards the land rules' own cards: the cards named "<rule>, ..." by a rule of views.landRuleCarriers
 * @param {string[]} bodies the names of the bodies of the rosters
 * @param {{path: string, text: string}} where
 */
export function readLandRuleWords(enemyCards, enemyProv, file, ruleCards, bodies, where) {
  const tsv = parseTsv(where.text);
  if (tsv.header.join('\t') !== HEADER.join('\t')) throw new LandRuleWordError(`${where.path}: the header must be ${HEADER.join(', ')}`);
  if (tsv.rows.length === 0) throw new LandRuleWordError(`${where.path}: the file names no word`);
  const at = new Map();
  enemyCards.cards.forEach((c, i) => { if (c.file === file) at.set(c.heading, at.has(c.heading) ? -1 : i); });
  const cards = {}, provenance = {}, order = [], names = new Set();
  for (const r of tsv.rows) {
    const [heading, key, read] = r.cells, rowAt = `${where.path} line ${r.line}`;
    if (!heading || !key || !read) throw new LandRuleWordError(`${rowAt}: three columns are needed`);
    const i = at.get(heading);
    if (i === undefined) throw new LandRuleWordError(`${rowAt}: ${file} holds no card "${heading}"`);
    if (i < 0) throw new LandRuleWordError(`${rowAt}: ${file} holds the card "${heading}" twice`);
    if (!ruleCards.includes(heading)) throw new LandRuleWordError(`${rowAt}: "${heading}" is no card of the land rules (a card named by a rule of views.landRuleCarriers)`);
    if (!cards[heading]) { cards[heading] = { heading, file, words: {} }; provenance[heading] = { file, line: enemyProv.cards[i].line, names: {} }; order.push(heading); }
    if (Object.hasOwn(cards[heading].words, key)) throw new LandRuleWordError(`${rowAt}: ${heading} has the key ${key} twice`);
    const mark = read.indexOf('/');
    if (mark <= 0 || !read.endsWith('/') || read.length < mark + 3) throw new LandRuleWordError(`${rowAt}: the read "${read}" is no read by a pattern (Field/pattern/)`);
    const fieldName = read.slice(0, mark), source = read.slice(mark + 1, -1), field = enemyCards.cards[i].fields[fieldName];
    if (!field) throw new LandRuleWordError(`${rowAt}: the card "${heading}" has no field ${fieldName}`);
    let re;
    try { re = new RegExp(source); } catch (e) { throw new LandRuleWordError(`${rowAt}: the pattern of the read "${read}" does not compile: ${e.message}`); }
    if (new RegExp(`${source}|`).exec('').length !== 2) throw new LandRuleWordError(`${rowAt}: the pattern of the read "${read}" must hold one group, the name's`);
    if (/\d/.test(source)) throw new LandRuleWordError(`${rowAt}: the pattern of the read "${read}" holds a figure; a number of the plan is never typed here`);
    const found = re.exec(field.raw)?.[1];
    if (found === undefined) throw new LandRuleWordError(`${rowAt}: the ${fieldName} of "${heading}" no longer holds the words of the pattern /${source}/ (the key ${key})`);
    if (!bodies.includes(found)) throw new LandRuleWordError(`${rowAt}: "${found}", the words of the pattern /${source}/ in the ${fieldName} of "${heading}", is no body of the rosters (the key ${key})`);
    cards[heading].words[key] = found;
    provenance[heading].names[key] = { field: fieldName, file, line: enemyProv.cards[i].fields[fieldName], how: `the plan's words at the group of the pattern /${source}/, the name of a body of the rosters`, read, where: { file: where.path, line: r.line } };
    names.add(key);
  }
  return { cards, order, names: [...names].sort(cmp), provenance, counts: { cards: order.length, words: tsv.rows.length } };
}
