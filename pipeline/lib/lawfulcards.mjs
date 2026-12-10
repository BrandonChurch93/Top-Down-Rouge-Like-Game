// pipeline/LAWFUL.cards.tsv: the values a number of a boss kit card may not take, by a ruling. A kit card's
// number is no setting, and no line of pipeline/OVERRIDES.tsv reaches it: its value is the plan's own. A line
// names the card by its code, the card's field by its label and the number by its name, then the rule (the
// words of pipeline/LAWFUL.tsv), why, who ruled it and the date. The number is looked for in the two places
// the data keeps a kit card's numbers: the view of the numbers a card names no measure for (views.kitNumbers,
// "<field>.<name>") and the card's own named measures (kit-cards.json, fields.<field>.named.<name>); where
// both hold it, both are held to the rule. The build, and so "npm run data" and "npm run data:check", stops by
// name when the number breaks its rule or is not finite, when the card or its field is gone, and when neither
// place holds a number of that name. The table holds no value of the game.
import { parseTsv } from './util.mjs';
import { LAWFUL_RULES, LawfulError, readRule } from './lawful.mjs';

export const LAWFUL_CARDS_HEADER = ['card', 'field', 'name', 'rule', 'why', 'ruled_by', 'date'];

export function readLawfulCards(text, fileName = 'pipeline/LAWFUL.cards.tsv') {
  const { header, rows } = parseTsv(text);
  if (header.join('\t') !== LAWFUL_CARDS_HEADER.join('\t')) throw new LawfulError(`${fileName}: the header must be exactly: ${LAWFUL_CARDS_HEADER.join(' <tab> ')}`);
  const seen = new Set();
  return rows.map(({ line, cells }) => {
    if (cells.length !== LAWFUL_CARDS_HEADER.length) throw new LawfulError(`${fileName}:${line}: ${cells.length} columns, ${LAWFUL_CARDS_HEADER.length} wanted`);
    const o = Object.fromEntries(LAWFUL_CARDS_HEADER.map((h, i) => [h, cells[i]]));
    for (const h of LAWFUL_CARDS_HEADER) if (o[h] === '') throw new LawfulError(`${fileName}:${line}: the column ${h} is empty`);
    const rule = readRule(o.rule);
    if (!rule) throw new LawfulError(`${fileName}:${line}: the rule "${o.rule}" is none of ${Object.keys(LAWFUL_RULES).map((w) => `"${w} <n>"`).join(', ')}`);
    const key = [o.card, o.field, o.name, rule.word].join('\t');
    if (seen.has(key)) throw new LawfulError(`${fileName}:${line}: the kit card ${o.card}, ${o.field}, ${o.name} has two lines with the rule "${rule.word}"`);
    seen.add(key);
    return { ...o, ...rule, tsvLine: line };
  });
}

/**
 * The numbers the data holds for a line: [{ value, from }], one for each of the two places that holds it.
 * @param kitCards the kit cards as made ({ file, cards: { <code>: { fields: { <label>: { named } } } } })
 * @param kitNumbers the view of the kit cards' numbers ({ cards: { <code>: { numbers: { "<field>.<name>": n } } } })
 */
export function lawfulCardValues(kitCards, kitNumbers, r, at = 'pipeline/LAWFUL.cards.tsv') {
  const card = kitCards.cards[r.card];
  if (!card) throw new LawfulError(`${at}: the plan holds no kit card "${r.card}" (${kitCards.file})`);
  const field = card.fields[r.field];
  if (!field) throw new LawfulError(`${at}: the kit card ${r.card} has no field "${r.field}" (${kitCards.file})`);
  const got = [];
  const viewed = kitNumbers.cards[r.card]?.numbers[`${r.field}.${r.name}`];
  if (viewed !== undefined) got.push({ value: viewed, from: 'the view kitNumbers' });
  const named = field.named?.[r.name];
  if (named !== undefined) got.push({ value: named, from: 'the card\'s named measures' });
  return got;
}

/** Holds the kit cards' numbers to the lines of the table. @returns the number of lines held */
export function checkLawfulCards(kitCards, kitNumbers, rows, fileName = 'pipeline/LAWFUL.cards.tsv') {
  for (const r of rows) {
    const at = `${fileName}:${r.tsvLine}`;
    const got = lawfulCardValues(kitCards, kitNumbers, r, at);
    if (!got.length) throw new LawfulError(`${at}: the kit card ${r.card}, ${r.field} holds no number of that name: ${r.name} (${kitCards.file})`);
    for (const g of got) {
      if (typeof g.value !== 'number' || !Number.isFinite(g.value) || !LAWFUL_RULES[r.word](g.value, r.bound)) {
        throw new LawfulError(`${at}: the kit card ${r.card}, ${r.field}, ${r.name} = ${JSON.stringify(g.value)} is not lawful (${kitCards.file}, ${g.from}): it must be ${r.rule}. ${r.why} (${r.ruled_by}, ${r.date})`);
      }
    }
  }
  return rows.length;
}
