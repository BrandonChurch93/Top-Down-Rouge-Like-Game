// What a summoning card of an elite raises (views.eliteSummons).
// The plan says it on the card's Strike line (game-plan/ENEMIES-elites.md): "... as the clamped batch (1 to 3
// Gargoyle Hounds) bursts out ...", and on the same line the child's health class and gait as words ("raises
// Fodder Gargoyle Hounds at Run speed"; "(Fodder, Walk, 0.60 s `ChildGrace`, zero drops)").
//   the child   the one body of the rosters whose name opens the words after the two counts (the longest such
//               name; a plural "s" may follow it), held to stand in the caster's land;
//   the caster  the words after the last ", " of the card's heading, a body of the rosters;
//   the class   the line's one capitalised word the settings hold a health for (hp_<word>); none where the
//               line names none;
//   the gait    the one such word of a speed (speed_<word>) the line says with " speed" after it, else the
//               line's one word of a speed; none where the line names none.
// Two classes, two gaits left, a child no roster names, a caster of another land: each stops the build by name.

export class EliteSummonsError extends Error {}

/** The label of the line of a card that says what its strike does. */
export const LABEL = 'Strike';
/** The words that open the brackets of a summon. */
export const SAYS = 'the clamped batch (';
const BATCH = /\bthe clamped batch \((\d+) to (\d+) ([^()]+)\)/g;
const capitals = (line) => [...new Set(line.match(/[A-Z][a-z]+/g) ?? [])];

/**
 * @param {{heading: string, file: string, fields: Record<string, {raw: string}>}[]} cards the made cards of the enemies
 * @param {{line: number, fields: Record<string, number>}[]} cardProv their places, one a card
 * @param {{lands: {code: string, bodies: {name: string}[]}[]}} rosters
 * @param {Record<string, unknown>} settings
 */
export function readEliteSummons(cards, cardProv, rosters, settings) {
  const bodies = rosters.lands.flatMap((land) => land.bodies.map((b) => ({ name: b.name, land: land.code })));
  const landsOf = (name) => bodies.filter((b) => b.name === name).map((b) => b.land);
  const held = (line, before) => capitals(line).filter((w) => Object.hasOwn(settings, `${before}${w.toLowerCase()}`));
  const order = [], out = {}, prov = {};
  let file = null;
  cards.forEach((card, i) => {
    const line = card.fields?.[LABEL]?.raw;
    if (typeof line !== 'string' || !line.includes(SAYS)) return;
    const n = cardProv[i]?.fields?.[LABEL];
    if (!(n > 0)) throw new EliteSummonsError(`view eliteSummons: the card "${card.heading}" (${card.file}) has no line for its ${LABEL}`);
    const at = `${card.file}:${n}`;
    file ??= card.file;
    if (card.file !== file) throw new EliteSummonsError(`view eliteSummons: ${at}: the summoning cards stand in two files (${file} and ${card.file})`);
    if (Object.hasOwn(out, card.heading)) throw new EliteSummonsError(`view eliteSummons: ${at}: two cards are headed "${card.heading}"`);
    const said = [...line.matchAll(BATCH)];
    if (said.length !== 1) throw new EliteSummonsError(`view eliteSummons: ${at}: the ${LABEL} line says "${SAYS}" and holds ${said.length} brackets "(<n> to <n> <body>)"; one is read`);
    const [, from, to, rest] = said[0];
    if (Number(from) > Number(to)) throw new EliteSummonsError(`view eliteSummons: ${at}: the batch runs from ${from} to ${to}`);
    const opens = (name) => rest === name || rest === `${name}s` || rest.startsWith(`${name} `) || rest.startsWith(`${name}s `);
    const names = [...new Set(bodies.map((b) => b.name))].filter(opens).sort((a, b) => b.length - a.length);
    if (names.length === 0) throw new EliteSummonsError(`view eliteSummons: ${at}: no body of the rosters opens the words "${rest}"`);
    const child = names[0], childLands = landsOf(child);
    if (childLands.length !== 1) throw new EliteSummonsError(`view eliteSummons: ${at}: the child "${child}" is a body of ${childLands.length} lands`);
    const comma = card.heading.lastIndexOf(', ');
    if (comma < 0) throw new EliteSummonsError(`view eliteSummons: ${at}: the heading "${card.heading}" does not read "<card>, <caster>"`);
    const caster = card.heading.slice(comma + 2), casterLands = landsOf(caster);
    if (casterLands.length !== 1) throw new EliteSummonsError(`view eliteSummons: ${at}: the caster "${caster}" is a body of ${casterLands.length} lands of the rosters`);
    if (casterLands[0] !== childLands[0]) throw new EliteSummonsError(`view eliteSummons: ${at}: the caster "${caster}" is of ${casterLands[0]}, the child "${child}" of ${childLands[0]}`);
    const classes = held(line, 'hp_');
    if (classes.length > 1) throw new EliteSummonsError(`view eliteSummons: ${at}: the line names more than one health class: ${classes.join(', ')}`);
    const gaits = held(line, 'speed_'), withSpeed = gaits.filter((w) => line.includes(`${w} speed`));
    const left = withSpeed.length > 0 ? withSpeed : gaits;
    if (left.length > 1) throw new EliteSummonsError(`view eliteSummons: ${at}: the line leaves more than one gait: ${left.join(', ')}`);
    order.push(card.heading);
    out[card.heading] = { caster, land: childLands[0], child, batchFrom: Number(from), batchTo: Number(to), childClass: classes[0] ?? null, childGait: left[0] ?? null, words: `${from} to ${to} ${rest}` };
    prov[card.heading] = { line: n, cardLine: cardProv[i].line };
  });
  if (order.length === 0) throw new EliteSummonsError(`view eliteSummons: no card's ${LABEL} line says "${SAYS}"`);
  return {
    value: { order, cards: out },
    provenance: {
      file, line: prov[order[0]].line, label: LABEL, cards: prov,
      how: `the ${LABEL} line of each card that says "${SAYS}<n> to <n> <body>)": the child is the body of the rosters whose name opens the words after the counts (held to the caster's land; the caster is the heading's words after its last comma); the class is the line's one word the settings hold a health for, the gait the one word of a speed the line says with "speed" after it, else its one word of a speed`,
    },
  };
}
