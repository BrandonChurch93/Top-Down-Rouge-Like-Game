// A behaviour's own line as a field of its cards (the field "Behaviour"), for the reads of
// pipeline/behaviour-numbers.where.tsv: the one line of words the plan sets under a behaviour's heading, before
// its first card ("### War Banner", then "Makes the pack much more dangerous ... seeks the middle of the
// nearest group of eligible regulars within ... L ..."). A measure of that line is no card's field, so the
// reader of the cards' numbers could not reach it; here every card of the behaviour is handed the line as one
// more field, with the line's own number as its place in the plan, and the reads stay the reader's own
// (Behaviour~words, Behaviour/pattern/). Nothing of src/data/enemy-cards.json changes: the field stands only in
// the copy the reader of the numbers is given.
// A behaviour whose heading is followed by no line of words, or by more than one, gives its cards no such
// field: a row that reads it then stops the build ("has no field Behaviour"). A card that has a field of that
// name itself stops the build here.
export class BehaviourLineError extends Error {}

export const BEHAVIOUR_FIELD = 'Behaviour';

/**
 * @param {{cards: any[]}} enemyCards the enemy cards (heading, file, section, fields)
 * @param {{cards: any[]}} enemyProv their provenance (file, line, fields{name: line})
 * @param {{lines: string[], headings: {line: number, level: number, text: string}[]}} md the plan file, read
 * @param {string} file the plan file's path
 * @returns {{cards: {cards: any[]}, prov: {cards: any[]}, lines: Record<string, {line: number, heading: number, cards: string[]}>}}
 */
export function withBehaviourLines(enemyCards, enemyProv, md, file) {
  const cards = { ...enemyCards, cards: [...enemyCards.cards] }, prov = { ...enemyProv, cards: [...enemyProv.cards] };
  const lines = {};
  enemyCards.cards.forEach((card, i) => {
    if (card.file !== file) return;
    const name = card.section?.[card.section.length - 1], cardLine = enemyProv.cards[i].line;
    if (!name || typeof cardLine !== 'number') return;
    // the behaviour's heading: the nearest heading above the card that bears the last name of the card's section
    const at = md.headings.findLastIndex((h) => h.line < cardLine && h.text === name);
    if (at < 0) return;
    const head = md.headings[at], next = md.headings[at + 1];
    const words = [];
    for (let l = head.line + 1; l < (next ? next.line : md.lines.length + 1); l++) if (md.lines[l - 1].trim() !== '') words.push(l);
    if (words.length !== 1) return;
    if (Object.hasOwn(card.fields, BEHAVIOUR_FIELD)) throw new BehaviourLineError(`${file}: the card "${card.heading}" has a field ${BEHAVIOUR_FIELD} of its own; the behaviour's line cannot take that name`);
    cards.cards[i] = { ...card, fields: { ...card.fields, [BEHAVIOUR_FIELD]: { raw: md.lines[words[0] - 1].trim(), measures: [], settings: [] } } };
    prov.cards[i] = { ...enemyProv.cards[i], fields: { ...enemyProv.cards[i].fields, [BEHAVIOUR_FIELD]: words[0] } };
    (lines[name] ??= { line: words[0], heading: head.line, cards: [] }).cards.push(card.heading);
  });
  return { cards, prov, lines };
}
