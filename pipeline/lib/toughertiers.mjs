// The two health classes of a tougher tier, by the card that says them (views.tougherTiers).
// The plan says them where a card's Changes opens "Tougher tier" (game-plan/ENEMIES-behaviours.md):
//   "Tougher tier Light to Medium, lead time 0.52 s ..."     from Light to Medium;
//   "Tougher tier stays Heavy and uses a 120-degree ..."     from Heavy to Heavy;
//   "Tougher tier keeps the ring and changes only caster health and cooldown as Raise. ..."
//                                                            the two of the card named: the first sentence ends
//                                                            " as <name>", and <name> is the words before the first
//                                                            ", " of one other such card's heading, which says its
//                                                            own two.
// A class is a capitalised word the settings hold a health for (hp_<word>), as views.eliteSummons holds a child's.
// A card that opens so and reads by none of the three, a word that is no class, a name that is no card's or is
// two cards', a card named that names another in its turn: each stops the build by name.

export class TougherTiersError extends Error {}

/** The label of the line of a card that says how its tougher tier differs. */
export const LABEL = 'Changes';
/** The words that open such a line. */
export const OPENS = 'Tougher tier';
const MOVES = /^Tougher tier ([A-Z][a-z]+) to ([A-Z][a-z]+)\b/;
const STAYS = /^Tougher tier stays ([A-Z][a-z]+)\b/;
/** The first sentence: to the first full stop that a space or the line's end follows (a figure's point is followed by a digit). */
const SENTENCE = /^(.*?)\.(?:\s|$)/s;
const AS = / as ([A-Z][^,.]*)$/;
/** A line opens so when the words stand first and no letter or figure follows them. */
const opens = (line) => line.startsWith(OPENS) && !/^[A-Za-z0-9]/.test(line.slice(OPENS.length));

/**
 * @param {{heading: string, file: string, fields: Record<string, {raw: string}>}[]} cards the made cards of the enemies
 * @param {{line: number, fields: Record<string, number>}[]} cardProv their places, one a card
 * @param {Record<string, unknown>} settings
 */
export function readTougherTiers(cards, cardProv, settings) {
  const isClass = (word) => Object.hasOwn(settings, `hp_${word.toLowerCase()}`);
  const order = [], own = {}, named = {}, prov = {};
  let file = null;
  cards.forEach((card, i) => {
    const line = card.fields?.[LABEL]?.raw;
    if (typeof line !== 'string' || !opens(line)) return;
    const n = cardProv[i]?.fields?.[LABEL];
    if (!(n > 0)) throw new TougherTiersError(`view tougherTiers: the card "${card.heading}" (${card.file}) has no line for its ${LABEL}`);
    const at = `${card.file}:${n}`;
    file ??= card.file;
    if (card.file !== file) throw new TougherTiersError(`view tougherTiers: ${at}: the cards of a tougher tier stand in two files (${file} and ${card.file})`);
    if (order.includes(card.heading)) throw new TougherTiersError(`view tougherTiers: ${at}: two cards are headed "${card.heading}"`);
    const moves = MOVES.exec(line), stays = STAYS.exec(line);
    const said = moves ? [moves[1], moves[2]] : stays ? [stays[1], stays[1]] : null;
    if (said) {
      const not = said.filter((word) => !isClass(word));
      if (not.length > 0) throw new TougherTiersError(`view tougherTiers: ${at}: "${not[0]}" is no health class of the settings (no hp_${not[0].toLowerCase()})`);
      own[card.heading] = { from: said[0], to: said[1] };
    } else {
      const as = AS.exec(SENTENCE.exec(line)?.[1] ?? line);
      if (!as) throw new TougherTiersError(`view tougherTiers: ${at}: the ${LABEL} line opens "${OPENS}" and reads neither "${OPENS} <class> to <class>" nor "${OPENS} stays <class>", and its first sentence does not end " as <card>"`);
      named[card.heading] = as[1];
    }
    order.push(card.heading);
    prov[card.heading] = { line: n, cardLine: cardProv[i].line };
  });
  if (order.length === 0) throw new TougherTiersError(`view tougherTiers: no card's ${LABEL} line opens "${OPENS}"`);
  const out = {};
  for (const heading of order) {
    if (own[heading]) { out[heading] = own[heading]; continue; }
    const name = named[heading], at = `${file}:${prov[heading].line}`;
    const meant = order.filter((h) => h !== heading && h.split(', ')[0] === name);
    if (meant.length !== 1) throw new TougherTiersError(`view tougherTiers: ${at}: "as ${name}" names ${meant.length} cards of a tougher tier (${meant.join('; ') || 'none'}); one is read`);
    if (!own[meant[0]]) throw new TougherTiersError(`view tougherTiers: ${at}: "as ${name}" names the card "${meant[0]}", which names another in its turn`);
    out[heading] = { ...own[meant[0]] };
    prov[heading].as = meant[0];
  }
  return {
    value: { order, cards: out },
    provenance: {
      file, line: prov[order[0]].line, label: LABEL, cards: prov,
      how: `the ${LABEL} line of each card that opens "${OPENS}": "${OPENS} <class> to <class>" gives the two, "${OPENS} stays <class>" the one for both; a line that says neither and whose first sentence ends " as <name>" takes the two of the one other such card whose heading opens with that name (\`as\` names it); a class is a word the settings hold a health for (hp_<word>)`,
    },
  };
}
