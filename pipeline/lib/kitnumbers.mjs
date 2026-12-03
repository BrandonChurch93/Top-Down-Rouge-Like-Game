// The numbers of the bosses' kit cards that the plan's words name no measure for, in a view of their own
// (views.kitAttacks.cards[<code>].numbers[<Field.name>]), for the rows of pipeline/kit-numbers.where.tsv.
// A row is a kit card (its code), a key (the field's label, a point, the name) and where the number stands in
// that field: the reads of pipeline/lib/elitenumbers.mjs (a place among the field's measures, the plan's words
// before the number, the plan's words as a pattern with one group: figures or a count in a word). No value is
// typed in the where file and none is fallen back to: a read that no longer holds stops the build by name.
// What the kit cards name themselves (the `named` of a field, read by kitCardNumber) stands as it was: a key
// here must not be one of those, so no number has two homes.
// A field's note (the words between its label and its colon: "Wind-up, 0.6 s before the first throw: ...") is
// read as the field "<Label> note"; its key bears the label.
//
// PICK (game-plan/ENEMIES-bosses.md, the kit cards from l.257 on; asked by the owner of the bosses' roles,
// agent/boss-roles, Dec 3, 2026): the keys are the names that owner reads (Tell.count, Tell.cone_deg ...): the
// plan gives these measures no names.
import { readCardNumbers, CardNumberError } from './elitenumbers.mjs';

export class KitNumberError extends Error {}

/**
 * @param {{cards: Record<string, any>, file: string, order: string[]}} kit the kit cards
 * @param {Record<string, {file: string, line: number, fields: Record<string, number>}>} kitProv their provenance, by code
 * @param {(code: string) => string | null} classOf the damage class of a card's strike, or null
 * @param {{path: string, text: string}} where
 */
export function readKitNumbers(kit, kitProv, classOf, where) {
  const NOTE = ' note';
  const withNotes = (fields) => Object.fromEntries(Object.entries(fields).flatMap(([label, f]) => (f.note ? [[label, f], [label + NOTE, { raw: f.note, measures: [] }]] : [[label, f]])));
  const noteLines = (code) => Object.fromEntries(Object.keys(kit.cards[code].fields).filter((label) => kit.cards[code].fields[label].note).map((label) => [label + NOTE, kitProv[code].fields[label]]));
  const cards = { cards: kit.order.map((code) => ({ file: kit.file, heading: code, fields: withNotes(kit.cards[code].fields) })) };
  const prov = { cards: kit.order.map((code) => ({ line: kitProv[code].line, fields: { ...kitProv[code].fields, ...noteLines(code) } })) };
  const measures = Object.fromEntries(kit.order.map((code) => [code, Object.fromEntries(Object.entries(kit.cards[code].fields).map(([label, f]) => [label, { named: f.named }]))]));
  let r;
  try { r = readCardNumbers(cards, prov, measures, kit.file, classOf, where); } catch (e) { if (e instanceof CardNumberError) throw new KitNumberError(e.message); throw e; }
  for (const code of r.order) {
    for (const key of Object.keys(r.cards[code].numbers)) {
      const dot = key.indexOf('.'), label = key.slice(0, dot), name = key.slice(dot + 1), p = r.provenance[code].names[key];
      const at = `${where.path} line ${p.where.line}`;
      if (dot <= 0 || !name) throw new KitNumberError(`${at}: the key ${key} of ${code} is not a field's label, a point and a name`);
      if (!kit.cards[code].fields[label]) throw new KitNumberError(`${at}: the kit card ${code} has no field ${label} (the key ${key})`);
      if (!p.card && p.field !== label && p.field !== label + NOTE) throw new KitNumberError(`${at}: the key ${key} of ${code} is read from the field ${p.field}; a key bears the label of the field it is read from`);
      if (Object.hasOwn(kit.cards[code].fields[label].named, name)) throw new KitNumberError(`${at}: the ${label} of ${code} names ${name} itself already; the plan's own stands and no second one is made`);
    }
  }
  return r;
}
