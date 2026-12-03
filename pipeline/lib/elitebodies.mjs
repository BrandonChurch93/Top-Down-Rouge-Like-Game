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
import { readCardNumbers, CardNumberError } from './elitenumbers.mjs';
import { cmp } from './util.mjs';

export class EliteBodyError extends Error {}

const SECTION = /^(\d+)\. (.+) \((LA\d+) Named Elite (\d+)\)$/;

/**
 * @param {{cards: {heading: string, file: string, fields: Record<string, any>}[]}} enemyCards
 * @param {{cards: {line: number, fields: Record<string, number>}[]}} enemyProv
 * @param {string} file the elites' file
 * @param {{path: string, text: string}} where
 */
export function readEliteBodies(enemyCards, enemyProv, file, where) {
  let r;
  try { r = readCardNumbers(enemyCards, enemyProv, {}, file, () => null, where); } catch (e) { if (e instanceof CardNumberError) throw new EliteBodyError(e.message); throw e; }
  const elites = {}, provenance = {}, order = [];
  for (const heading of r.order) {
    const m = SECTION.exec(heading);
    if (!m) throw new EliteBodyError(`${where.path}: "${heading}" is no section of a named elite ("<n>. <name> (LA<n> Named Elite <n>)")`);
    const name = m[2];
    if (Object.hasOwn(elites, name)) throw new EliteBodyError(`${where.path}: the named elite ${name} stands twice`);
    for (const [key, p] of Object.entries(r.provenance[heading].names)) if (p.card) throw new EliteBodyError(`${where.path} line ${p.where.line}: the key ${key} of ${name} is read from another card; a number of an elite's body stands in its own section`);
    elites[name] = { name, heading, land: m[3], file, numbers: r.cards[heading].numbers };
    provenance[name] = r.provenance[heading];
    order.push(name);
  }
  return { value: { order, names: [...r.names].sort(cmp), elites }, provenance, counts: { elites: order.length, numbers: r.counts.numbers, byWords: r.counts.byWords, byPattern: r.counts.byPattern ?? 0 } };
}
