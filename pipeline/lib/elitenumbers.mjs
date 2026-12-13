// The numbers the named elites' attack cards play, under one set of names in the view of the enemy attacks
// (views.eliteAttacks.cards[<heading>].numbers[<key>]), for the cards pipeline/elite-numbers.where.tsv names.
// The where file holds no value of the game: a row is a card (the plan's heading), a key and where the key's
// number stands in the card, one of three reads (the elites owner's, kept as he mailed them):
//   Field.name     the named measure of that field (src/data/enemy-card-measures.json)
//   Field#unit<i>  by place: the measure number i (from nought) of that unit among the field's measures
//   Field~words    by the plan's own words: the first number after `words` in the field's text
//   Field/pattern/ by the plan's own words as a pattern with one group: what the group holds, figures or a
//                  count in a word (the behaviours owner's reads; pipeline/behaviour-numbers.where.tsv), or,
//                  where it is neither, a place in an order in a word ("second") or a numeral ("III")
// A read may open with "Other heading|" to take another card's field (a value the plan states once), and
// "Other heading|=key" takes the number another card of the same where file holds under that key. A read that
// opens with a field of the row's own card and a slash is a pattern on that card, and a bar in it is the
// pattern's own ("Field/(?:these words|those words) (\\d+)/"; row O3496).
// The same reader lays the behaviours' cards (views.behaviourAttacks) from their own where file.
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
export { EliteNumberError as CardNumberError };

const HEADER = ['card', 'key', 'read'];
const NUMBER = /-?\d+(?:\.\d+)?/;
// A count the plan writes as a word, at the place of its count (none of them a value of the game).
const COUNT_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
// A place in an order the plan writes as a word ("between the second and fourth keys"), from the first, and a
// phase the plan writes as a numeral ("In Phase III"), from I: read only where the group holds neither a count
// word nor figures, so that no read that stood before reads otherwise (none of them a value of the game).
const ORDER_WORDS = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
const NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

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
  let byName = 0, byPlace = 0, byWords = 0, byPattern = 0, byCard = 0;
  const later = [];
  for (const r of tsv.rows) {
    const [heading, key, read] = r.cells, rowAt = `${where.path} line ${r.line}`;
    if (!heading || !key || !read) throw new EliteNumberError(`${rowAt}: three columns are needed`);
    cardAt(heading, rowAt);
    if (!cards[heading]) { cards[heading] = { heading, file, numbers: {}, strikeClass: classOf(heading) }; provenance[heading] = { file, line: enemyProv.cards[cardAt(heading, rowAt)].line, names: {} }; order.push(heading); }
    if (Object.hasOwn(cards[heading].numbers, key)) throw new EliteNumberError(`${rowAt}: ${heading} has the key ${key} twice`);
    // A bar inside a pattern is the pattern's own (row O3496): where the read opens with a field of the row's own card and a slash, none of its bars names another card.
    const slash = read.indexOf('/'), ownPattern = slash > 0 && Object.hasOwn(enemyCards.cards[cardAt(heading, rowAt)].fields, read.slice(0, slash));
    const bar = ownPattern ? -1 : read.indexOf('|');
    const from = bar < 0 ? heading : read.slice(0, bar), rest = bar < 0 ? read : read.slice(bar + 1);
    const i = cardAt(from, rowAt), card = enemyCards.cards[i];
    if (rest.startsWith('=')) {
      // another card's number under a key: read when every other row is read (the other card may stand lower)
      if (bar < 0 || rest.length < 2) throw new EliteNumberError(`${rowAt}: the read "${read}" names no other card and key ("Other heading|=key")`);
      cards[heading].numbers[key] = undefined;
      later.push({ heading, key, from, name: rest.slice(1), read, rowAt, line: r.line });
      names.add(key);
      continue;
    }
    const mark = rest.search(/[.#~/]/);
    if (mark <= 0) throw new EliteNumberError(`${rowAt}: the read "${read}" is of no kind (Field.name, Field#unit<i>, Field~words, Field/pattern/ or Other heading|=key)`);
    const fieldName = rest.slice(0, mark), tail = rest.slice(mark + 1), field = card.fields[fieldName];
    if (!field) throw new EliteNumberError(`${rowAt}: the card "${from}" has no field ${fieldName}`);
    const line = enemyProv.cards[i].fields[fieldName];
    let value, how;
    if (rest[mark] === '~') {
      const p = field.raw.indexOf(tail), found = p < 0 ? null : NUMBER.exec(field.raw.slice(p + tail.length));
      if (!found) throw new EliteNumberError(`${rowAt}: the ${fieldName} of "${from}" holds no number after the words "${tail}" any more (the key ${key} of ${heading})`);
      value = Number(found[0]); how = `the first number after the plan's words "${tail}"`; byWords++;
    } else if (rest[mark] === '/') {
      if (!tail.endsWith('/') || tail.length < 2) throw new EliteNumberError(`${rowAt}: the read "${read}" is no read by a pattern (Field/pattern/)`);
      const source = tail.slice(0, -1);
      let re;
      try { re = new RegExp(source); } catch (e) { throw new EliteNumberError(`${rowAt}: the pattern of the read "${read}" does not compile: ${e.message}`); }
      if (/\d/.test(source.replace(/\\d/g, '').replace(/\[\\d\.\]/g, ''))) throw new EliteNumberError(`${rowAt}: the pattern of the read "${read}" holds a figure; a number of the plan is never typed here`);
      const found = re.exec(field.raw)?.[1];
      if (found === undefined) throw new EliteNumberError(`${rowAt}: the ${fieldName} of "${from}" no longer holds the words of the pattern /${source}/ (the key ${key} of ${heading})`);
      const count = COUNT_WORDS.indexOf(found.toLowerCase());
      const figures = /^\d+(?:\.\d+)?$/.test(found);
      const order = count >= 0 || figures ? -1 : ORDER_WORDS.indexOf(found.toLowerCase());
      const numeral = count >= 0 || figures || order >= 0 ? -1 : NUMERALS.indexOf(found);
      value = count >= 0 ? count : figures ? Number(found) : order >= 0 ? order + 1 : numeral >= 0 ? numeral + 1 : NaN;
      if (!Number.isFinite(value)) throw new EliteNumberError(`${rowAt}: the words of the pattern /${source}/ in the ${fieldName} of "${from}" hold no number: "${found}" (the key ${key} of ${heading})`);
      how = `the plan's words at the group of the pattern /${source}/${count >= 0 ? ` (the count word "${found}")` : order >= 0 ? ` (the order word "${found}")` : numeral >= 0 ? ` (the numeral "${found}")` : ''}`; byPattern++;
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
  // The numbers another card holds: read until none is left; one that names a card or a key of no row, or
  // that turns in a ring, stops the build.
  let left = later;
  while (left.length) {
    const next = [];
    for (const l of left) {
      if (!cards[l.from] || !Object.hasOwn(cards[l.from].numbers, l.name)) throw new EliteNumberError(`${l.rowAt}: the card "${l.from}" holds no key ${l.name} in ${where.path} (the key ${l.key} of ${l.heading})`);
      const value = cards[l.from].numbers[l.name];
      if (value === undefined) { next.push(l); continue; }
      const of = provenance[l.from].names[l.name];
      cards[l.heading].numbers[l.key] = value;
      provenance[l.heading].names[l.key] = { field: of.field, file: of.file, line: of.line, how: `as ${l.name} of the card "${of.card ?? l.from}": ${of.how}`, read: l.read, card: of.card ?? l.from, where: { file: where.path, line: l.line } };
      byCard++;
    }
    if (next.length === left.length) throw new EliteNumberError(`${next[0].rowAt}: the key ${next[0].key} of ${next[0].heading} is read from a key that is read from it in turn`);
    left = next;
  }
  const kinds = byPattern + byCard > 0 ? { byPattern, byCard } : {};
  return { cards, order, names: [...names].sort(cmp), provenance, counts: { cards: order.length, numbers: byName + byPlace + byWords + byPattern + byCard, byName, byPlace, byWords, ...kinds } };
}

/** The same reader under the name of what it reads: the numbers of the cards a where file names. */
export { readEliteNumbers as readCardNumbers };
