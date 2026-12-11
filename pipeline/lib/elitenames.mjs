// The lists of bodies an elite's card names in its words (views.eliteNames): the bodies a card lists in
// brackets, by a key, read by the plan's own words as a pattern (pipeline/elite-names.where.tsv: card, key,
// read `Field/pattern/`, the list at the pattern's one group). Asked by the elites' builder (his mail of
// Dec 10, 2026, 8:26 AM MT; the remainder of the map's row O2449): the Pack Snarl's When says "At least one
// eligible walking or running Weald regular (<body>, <body>, <body>) is inside ..." (game-plan/ENEMIES-elites.md),
// and the elites' file bore those names typed.
//
// What is read is a list of bodies and nothing else: the words at the group must stand whole in brackets on the
// card's line, be parted by ", ", and each part must be, whole, the name of a body of the caster's land (the
// rosters) or the child such a body leaves (views.rosterChildren); the caster is the words after the last ", "
// of the card's heading, a body of one land. So a pattern that catches too much, a renamed body or a name
// twice stops the build by name. And no list is left unread: a card of the file whose words hold brackets of
// two or more names, each a body or a child of the rosters, must have a row that reads those brackets.
// No name of the game is typed here or in the where file: the pattern holds the plan's words about the list.
//
// PICK (the keys, e.g. rallyBodies): the cards give these lists no key, so each key is the name the code that
// reads it gives it (as the keys of pipeline/lord-words.where.tsv). To undo: rename the row.
import { parseTsv, cmp } from './util.mjs';

export class EliteNameError extends Error {}

const HEADER = ['card', 'key', 'read'];
/** The words that part two names of a list. */
export const PARTS = ', ';
const BRACKETS = /\(([^()]+)\)/g;

/**
 * @param {{cards: any[]}} enemyCards the enemy cards (heading, file, fields{raw})
 * @param {{cards: any[]}} enemyProv their provenance (file, line, fields{name: line})
 * @param {string} file the plan file whose cards the rows name
 * @param {{lands: {number: number, code: string, bodies: {name: string}[]}[]}} rosters
 * @param {{bodies: Record<string, {land: number, child: string}>}} rosterChildren views.rosterChildren
 * @param {{path: string, text: string}} where
 */
export function readEliteNames(enemyCards, enemyProv, file, rosters, rosterChildren, where) {
  const tsv = parseTsv(where.text);
  if (tsv.header.join('\t') !== HEADER.join('\t')) throw new EliteNameError(`${where.path}: the header must be ${HEADER.join(', ')}`);
  if (tsv.rows.length === 0) throw new EliteNameError(`${where.path}: the file names no list`);
  const at = new Map();
  enemyCards.cards.forEach((c, i) => { if (c.file === file) at.set(c.heading, at.has(c.heading) ? -1 : i); });
  const landsOf = (name) => rosters.lands.filter((l) => l.bodies.some((b) => b.name === name));
  const children = Object.values(rosterChildren.bodies);
  const known = new Set([...rosters.lands.flatMap((l) => l.bodies.map((b) => b.name)), ...children.map((c) => c.child)]);
  const cards = {}, provenance = {}, order = [], names = new Set(), readOf = new Set();
  for (const r of tsv.rows) {
    const [heading, key, read] = r.cells, rowAt = `${where.path} line ${r.line}`;
    if (!heading || !key || !read) throw new EliteNameError(`${rowAt}: three columns are needed`);
    const i = at.get(heading);
    if (i === undefined) throw new EliteNameError(`${rowAt}: ${file} holds no card "${heading}"`);
    if (i < 0) throw new EliteNameError(`${rowAt}: ${file} holds the card "${heading}" twice`);
    const comma = heading.lastIndexOf(PARTS), caster = comma < 0 ? heading : heading.slice(comma + PARTS.length), casterLands = landsOf(caster);
    if (casterLands.length !== 1) throw new EliteNameError(`${rowAt}: "${caster}", the caster of the card "${heading}" (the words after the last "${PARTS}" of its heading), is a body of ${casterLands.length} lands of the rosters`);
    const land = casterLands[0];
    if (!cards[heading]) { cards[heading] = { heading, file, caster, land: land.code, lists: {} }; provenance[heading] = { file, line: enemyProv.cards[i].line, names: {} }; order.push(heading); }
    if (Object.hasOwn(cards[heading].lists, key)) throw new EliteNameError(`${rowAt}: ${heading} has the key ${key} twice`);
    const mark = read.indexOf('/');
    if (mark <= 0 || !read.endsWith('/') || read.length < mark + 3) throw new EliteNameError(`${rowAt}: the read "${read}" is no read by a pattern (Field/pattern/)`);
    const fieldName = read.slice(0, mark), source = read.slice(mark + 1, -1), field = enemyCards.cards[i].fields[fieldName];
    if (!field) throw new EliteNameError(`${rowAt}: the card "${heading}" has no field ${fieldName}`);
    let re;
    try { re = new RegExp(source); } catch (e) { throw new EliteNameError(`${rowAt}: the pattern of the read "${read}" does not compile: ${e.message}`); }
    if (new RegExp(`${source}|`).exec('').length !== 2) throw new EliteNameError(`${rowAt}: the pattern of the read "${read}" must hold one group, the list's`);
    if (/\d/.test(source)) throw new EliteNameError(`${rowAt}: the pattern of the read "${read}" holds a figure; a number of the plan is never typed here`);
    const found = re.exec(field.raw)?.[1];
    if (found === undefined) throw new EliteNameError(`${rowAt}: the ${fieldName} of "${heading}" no longer holds the words of the pattern /${source}/ (the key ${key})`);
    if (!field.raw.includes(`(${found})`)) throw new EliteNameError(`${rowAt}: "${found}", the words of the pattern /${source}/ in the ${fieldName} of "${heading}", do not stand whole in brackets (the key ${key})`);
    const list = found.split(PARTS);
    for (const name of list) {
      if (list.indexOf(name) !== list.lastIndexOf(name)) throw new EliteNameError(`${rowAt}: the list of the pattern /${source}/ in the ${fieldName} of "${heading}" names "${name}" twice (the key ${key})`);
      const body = land.bodies.some((b) => b.name === name), child = children.some((c) => c.child === name && c.land === land.number);
      if (!body && !child) throw new EliteNameError(`${rowAt}: "${name}", a name of the list of the pattern /${source}/ in the ${fieldName} of "${heading}", is no body of ${land.code} (the land of ${caster}) and no child of one (the key ${key})`);
    }
    cards[heading].lists[key] = list;
    provenance[heading].names[key] = { field: fieldName, file, line: enemyProv.cards[i].fields[fieldName], how: `the plan's words at the group of the pattern /${source}/, whole in their brackets, parted by "${PARTS}": each the name of a body of the caster's land or the child of one`, read, where: { file: where.path, line: r.line } };
    names.add(key);
    readOf.add(`${heading}\t${fieldName}\t${found}`);
  }
  // No list is left unread: brackets of two or more names of the rosters on a card of the file have their row.
  for (const c of enemyCards.cards) {
    if (c.file !== file) continue;
    for (const [fieldName, f] of Object.entries(c.fields)) for (const m of f.raw.matchAll(BRACKETS)) {
      const parts = m[1].split(PARTS);
      if (parts.length > 1 && parts.every((p) => known.has(p)) && !readOf.has(`${c.heading}\t${fieldName}\t${m[1]}`)) throw new EliteNameError(`${where.path}: the card "${c.heading}" (${file}) lists bodies in brackets (${m[1]}) in its ${fieldName} and no row of ${where.path} reads them`);
    }
  }
  return { cards, order, names: [...names].sort(cmp), provenance, counts: { cards: order.length, lists: tsv.rows.length } };
}
