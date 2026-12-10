// The words of the lords' cards (views.lordWords): the code of another card that a lord's card writes in its
// words, by a key, read by the plan's own words as a pattern (pipeline/lord-words.where.tsv: card, key, read
// `Field/pattern/`, the code at the pattern's one group). Asked by the builder of the lords of lands 5 to 8 (his
// mail of Dec 10, 2026, 6:54 AM MT, beside the map's rows O2543 and O2544): the lords' files read "If followed
// by <code>" (game-plan/ENEMIES-lords.md, the Strike or the Recovery of four cards) by a pattern of their own.
//
// What is read is a card's code and nothing else: a lord's card is headed "<code>. <name>, <lord>", and the
// words at the group must be the code of one OTHER card of the SAME lord, so a pattern that catches too much or
// a renumbered card stops the build by name. No code of the game is typed here or in the where file: the
// pattern holds the plan's words about the code, never the code.
//
// PICK (the keys, e.g. followUp): the cards give these words no key, so each key is the name the code that
// reads it gives it (as the keys of pipeline/lord-numbers.where.tsv). To undo: rename the row.
import { parseTsv, cmp } from './util.mjs';

export class LordWordError extends Error {}

const HEADER = ['card', 'key', 'read'];

/** A lord's card by its heading: "<code>. <name>, <lord>". */
const lordCard = (heading) => { const m = /^(\w+)\. .+, (.+)$/.exec(heading); return m ? { code: m[1], lord: m[2] } : null; };

/**
 * @param {{cards: any[]}} enemyCards the enemy cards (heading, file, fields{raw})
 * @param {{cards: any[]}} enemyProv their provenance (file, line, fields{name: line})
 * @param {string} file the plan file whose cards the rows name
 * @param {{path: string, text: string}} where
 */
export function readLordWords(enemyCards, enemyProv, file, where) {
  const tsv = parseTsv(where.text);
  if (tsv.header.join('\t') !== HEADER.join('\t')) throw new LordWordError(`${where.path}: the header must be ${HEADER.join(', ')}`);
  if (tsv.rows.length === 0) throw new LordWordError(`${where.path}: the file names no word`);
  const at = new Map();
  enemyCards.cards.forEach((c, i) => { if (c.file === file) at.set(c.heading, at.has(c.heading) ? -1 : i); });
  const cards = {}, provenance = {}, order = [], names = new Set();
  for (const r of tsv.rows) {
    const [heading, key, read] = r.cells, rowAt = `${where.path} line ${r.line}`;
    if (!heading || !key || !read) throw new LordWordError(`${rowAt}: three columns are needed`);
    const i = at.get(heading);
    if (i === undefined) throw new LordWordError(`${rowAt}: ${file} holds no card "${heading}"`);
    if (i < 0) throw new LordWordError(`${rowAt}: ${file} holds the card "${heading}" twice`);
    const own = lordCard(heading);
    if (!own) throw new LordWordError(`${rowAt}: "${heading}" is no card of a lord (a code, a name, the lord's name)`);
    if (!cards[heading]) { cards[heading] = { heading, file, words: {} }; provenance[heading] = { file, line: enemyProv.cards[i].line, names: {} }; order.push(heading); }
    if (Object.hasOwn(cards[heading].words, key)) throw new LordWordError(`${rowAt}: ${heading} has the key ${key} twice`);
    const mark = read.indexOf('/');
    if (mark <= 0 || !read.endsWith('/') || read.length < mark + 3) throw new LordWordError(`${rowAt}: the read "${read}" is no read by a pattern (Field/pattern/)`);
    const fieldName = read.slice(0, mark), source = read.slice(mark + 1, -1), field = enemyCards.cards[i].fields[fieldName];
    if (!field) throw new LordWordError(`${rowAt}: the card "${heading}" has no field ${fieldName}`);
    let re;
    try { re = new RegExp(source); } catch (e) { throw new LordWordError(`${rowAt}: the pattern of the read "${read}" does not compile: ${e.message}`); }
    if (new RegExp(`${source}|`).exec('').length !== 2) throw new LordWordError(`${rowAt}: the pattern of the read "${read}" must hold one group, the code's`);
    if (/\d/.test(source)) throw new LordWordError(`${rowAt}: the pattern of the read "${read}" holds a figure; a number of the plan is never typed here`);
    const found = re.exec(field.raw)?.[1];
    if (found === undefined) throw new LordWordError(`${rowAt}: the ${fieldName} of "${heading}" no longer holds the words of the pattern /${source}/ (the key ${key})`);
    const others = enemyCards.cards.filter((c) => c.file === file && c.heading !== heading).map((c) => lordCard(c.heading)).filter((c) => c && c.lord === own.lord && c.code === found);
    if (others.length !== 1) throw new LordWordError(`${rowAt}: "${found}", the words of the pattern /${source}/ in the ${fieldName} of "${heading}", is the code of no other card of ${own.lord} (the key ${key})`);
    cards[heading].words[key] = found;
    provenance[heading].names[key] = { field: fieldName, file, line: enemyProv.cards[i].fields[fieldName], how: `the plan's words at the group of the pattern /${source}/, the code of another card of the same lord`, read, where: { file: where.path, line: r.line } };
    names.add(key);
  }
  return { cards, order, names: [...names].sort(cmp), provenance, counts: { cards: order.length, words: tsv.rows.length } };
}
