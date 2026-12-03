// The numbers the named elites' attack cards play, under one set of names in the view of the enemy attacks
// (views.eliteAttacks.cards[<heading>].numbers[<key>]), for the cards pipeline/elite-numbers.where.tsv names.
// The where file holds no value of the game: a row is a card (the plan's heading), a key and where the key's
// number stands in the card, one of three reads (the elites owner's, kept as he mailed them):
//   Field.name     the named measure of that field (src/data/enemy-card-measures.json)
//   Field#unit<i>  by place: the measure number i (from nought) of that unit among the field's measures
//   Field~words    by the plan's own words: the first number after `words` in the field's text
// A read may open with "Other heading|" to take another card's field (a value the plan states once).
// Every key must read one number, or the build stops and names the card, the key and the read; no number is
// typed and none is fallen back to. The provenance names the plan file, the line of the field and the read.
//
// PICK (game-plan/ENEMIES-elites.md, the cards from l.32 on; the lead's word of Dec 3, 2026: "the elites' 107
// numbers by place or words"): the keys are the names the elites' code reads (tell_s, strike_s, recovery_s,
// cooldown_s, range_L ...), spelled as the view's own names where it has one; the plan gives the measures of a
// card no names. A read by place holds while the field keeps its measures in their order: the row is the one
// place to change when the plan's words move.
import { parseTsv, cmp } from './util.mjs';

export class EliteNumberError extends Error {}

const HEADER = ['card', 'key', 'read'];
const NUMBER = /-?\d+(?:\.\d+)?/;

/**
 * @param {{cards: any[]}} enemyCards the enemy cards (heading, file, fields{raw, measures})
 * @param {{cards: any[]}} enemyProv their provenance (file, line, fields{name: line})
 * @param {Record<string, any>} cardMeasures the named measures of the cards, by heading
 * @param {string} file the plan file whose cards the rows name
 * @param {(heading: string) => string | null} classOf the damage class of a card's strike, or null
 * @param {{path: string, text: string}} where
 */
export function readEliteNumbers(enemyCards, enemyProv, cardMeasures, file, classOf, where) {
  const tsv = parseTsv(where.text);
  if (tsv.header.join('\t') !== HEADER.join('\t')) throw new EliteNumberError(`${where.path}: the header must be ${HEADER.join(', ')}`);
  const at = new Map();
  enemyCards.cards.forEach((c, i) => { if (c.file === file) at.set(c.heading, at.has(c.heading) ? -1 : i); });
  const cardAt = (heading, why) => {
    const i = at.get(heading);
    if (i === undefined) throw new EliteNumberError(`${why}: ${file} holds no card "${heading}"`);
    if (i < 0) throw new EliteNumberError(`${why}: ${file} holds the card "${heading}" twice`);
    return i;
  };
  const cards = {}, provenance = {}, order = [], names = new Set();
  let byName = 0, byPlace = 0, byWords = 0;
  for (const r of tsv.rows) {
    const [heading, key, read] = r.cells, rowAt = `${where.path} line ${r.line}`;
    if (!heading || !key || !read) throw new EliteNumberError(`${rowAt}: three columns are needed`);
    cardAt(heading, rowAt);
    if (!cards[heading]) { cards[heading] = { heading, file, numbers: {}, strikeClass: classOf(heading) }; provenance[heading] = { file, line: enemyProv.cards[cardAt(heading, rowAt)].line, names: {} }; order.push(heading); }
    if (Object.hasOwn(cards[heading].numbers, key)) throw new EliteNumberError(`${rowAt}: ${heading} has the key ${key} twice`);
    const bar = read.indexOf('|');
    const from = bar < 0 ? heading : read.slice(0, bar), rest = bar < 0 ? read : read.slice(bar + 1);
    const i = cardAt(from, rowAt), card = enemyCards.cards[i];
    const mark = rest.search(/[.#~]/);
    if (mark <= 0) throw new EliteNumberError(`${rowAt}: the read "${read}" is of no kind (Field.name, Field#unit<i> or Field~words)`);
    const fieldName = rest.slice(0, mark), tail = rest.slice(mark + 1), field = card.fields[fieldName];
    if (!field) throw new EliteNumberError(`${rowAt}: the card "${from}" has no field ${fieldName}`);
    const line = enemyProv.cards[i].fields[fieldName];
    let value, how;
    if (rest[mark] === '~') {
      const p = field.raw.indexOf(tail), found = p < 0 ? null : NUMBER.exec(field.raw.slice(p + tail.length));
      if (!found) throw new EliteNumberError(`${rowAt}: the ${fieldName} of "${from}" holds no number after the words "${tail}" any more (the key ${key} of ${heading})`);
      value = Number(found[0]); how = `the first number after the plan's words "${tail}"`; byWords++;
    } else if (rest[mark] === '#') {
      const m = /^([A-Za-z]+)(\d+)$/.exec(tail);
      if (!m) throw new EliteNumberError(`${rowAt}: the read "${read}" is no read by place`);
      const list = field.measures.filter((x) => x.unit === m[1]), got = list[Number(m[2])];
      if (!got) throw new EliteNumberError(`${rowAt}: the ${fieldName} of "${from}" holds ${list.length} measures of the unit ${m[1]}, so none at place ${m[2]} (the key ${key} of ${heading})`);
      value = got.value; how = `by place: the measure at place ${m[2]} (from nought) of the unit ${m[1]} in the field`; byPlace++;
    } else {
      value = cardMeasures[from]?.[fieldName]?.named?.[tail];
      if (value === undefined) throw new EliteNumberError(`${rowAt}: the ${fieldName} of "${from}" names no ${tail} (the key ${key} of ${heading})`);
      how = `the field's named measure ${tail}`; byName++;
    }
    if (typeof value !== 'number' || !Number.isFinite(value)) throw new EliteNumberError(`${rowAt}: the key ${key} of ${heading} does not read as one number`);
    cards[heading].numbers[key] = value;
    provenance[heading].names[key] = { field: fieldName, file, line, how, read, ...(from === heading ? {} : { card: from }), where: { file: where.path, line: r.line } };
    names.add(key);
  }
  return { cards, order, names: [...names].sort(cmp), provenance, counts: { cards: order.length, numbers: byName + byPlace + byWords, byName, byPlace, byWords } };
}
