// How many bodies a land's Summoner raises in one cast, and which (views.rosterRaises). The behaviour's card
// says "room for up to two local Fodder swarm bodies unless the roster names three" (game-plan/
// ENEMIES-behaviours.md, Raise, When): the count is the roster's. A roster body whose behaviour is the caster's
// alone says it in its line "Attack on this body": a number word, then small words, then the name of the swarm
// body of its own land, with or without a final s ("pulls two fresh Briar Thralls", "conjure three Sand
// Skitterers"). The count must be one of the two the card allows (views.summonerRaiseCount).
// The words looked for are the rows of pipeline/roster-raises.where.tsv (line, caster, raised); no name of a
// body and no count is typed here. It stops by name when the table reads otherwise, when a caster's land holds
// no body of the raised behaviour or two, when the caster's line names no count of that body or two, when the
// count is not one the card allows, and when no body of the rosters is a caster.
import { cmp, parseTsv } from './util.mjs';
import { NUMBER_WORDS } from './views.mjs';

export class RosterRaiseError extends Error {}
export const ROSTER_RAISES_HEADER = ['what', 'words', 'why'];
const WHATS = ['line', 'caster', 'raised'];
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const COUNT_WORDS = Object.keys(NUMBER_WORDS).filter((w) => Number.isInteger(NUMBER_WORDS[w])).sort(cmp);

/**
 * @param where { path, text } of pipeline/roster-raises.where.tsv
 * @param {{lands: {number: number, bodies: {name: string, fields: Record<string, {raw: string}>, lines: Record<string, {raw: string}>}[]}[]}} rosters
 * @param {{lands: {file: string, bodies: {name: string, lines: Record<string, number>}[]}[]}} rostersProv
 * @param {{count: number, whereTheRosterNamesIt: number, setting: string}} cardCounts views.summonerRaiseCount
 */
export function readRosterRaises(where, rosters, rostersProv, cardCounts) {
  const view = 'view rosterRaises';
  const { header, rows } = parseTsv(where.text);
  if (header.join('\t') !== ROSTER_RAISES_HEADER.join('\t')) throw new RosterRaiseError(`${where.path}: the header must be ${ROSTER_RAISES_HEADER.join(', ')}`);
  const words = {};
  for (const r of rows) {
    const at = `${where.path}:${r.line}`;
    const [what, w] = r.cells;
    if (!WHATS.includes(what)) throw new RosterRaiseError(`${at}: "${what}" is no row of this table (${WHATS.join(', ')})`);
    if (Object.hasOwn(words, what)) throw new RosterRaiseError(`${at}: the row "${what}" stands twice`);
    if (!w) throw new RosterRaiseError(`${at}: the row "${what}" gives no words`);
    words[what] = w;
  }
  for (const what of WHATS) if (!Object.hasOwn(words, what)) throw new RosterRaiseError(`${where.path}: the table holds no row "${what}"`);
  const allowed = [cardCounts.count, cardCounts.whereTheRosterNamesIt];
  if (allowed[0] === allowed[1]) throw new RosterRaiseError(`${view}: the card allows one count alone (${allowed[0]}, views.summonerRaiseCount); the roster's word would choose nothing`);
  const behaviour = (b) => b.fields?.Behaviour?.raw;
  const bodies = {}, order = [], prov = {};
  rosters.lands.forEach((land, li) => {
    const file = rostersProv.lands[li].file;
    land.bodies.forEach((body, bi) => {
      if (behaviour(body) !== words.caster) return;
      const line = rostersProv.lands[li].bodies[bi].lines[words.line];
      const at = `${file}:${line} (${body.name}, ${words.line})`;
      const swarm = land.bodies.filter((b) => behaviour(b) === words.raised);
      if (swarm.length !== 1) throw new RosterRaiseError(`${view}: ${at}: the land ${land.number} holds ${swarm.length === 0 ? 'no body' : `${swarm.length} bodies`} of the behaviour "${words.raised}" (${where.path}, the row "raised"); one is needed`);
      const raised = swarm[0].name;
      const raw = body.lines[words.line]?.raw ?? '';
      // "<number word> <small words> <the swarm body's name>", the name with or without a final s
      const phrase = new RegExp(`\\b(${COUNT_WORDS.join('|')}) (?:[a-z]+ )*${esc(raised)}s?\\b`, 'gi');
      const hits = [...raw.matchAll(phrase)];
      if (hits.length === 0) throw new RosterRaiseError(`${view}: ${at}: the line names no count of ${raised}, the body of the behaviour "${words.raised}" of its land ("<number word> ... ${raised}")`);
      if (hits.length > 1) throw new RosterRaiseError(`${view}: ${at}: the line names a count of ${raised} ${hits.length} times (${hits.map((h) => `"${h[0]}"`).join(', ')}); one is read`);
      const count = NUMBER_WORDS[hits[0][1].toLowerCase()];
      if (!allowed.includes(count)) throw new RosterRaiseError(`${view}: ${at}: the line names ${count} ("${hits[0][0]}"); the card allows ${allowed[0]}, or ${allowed[1]} where the roster names it (views.summonerRaiseCount)`);
      if (Object.hasOwn(bodies, body.name)) throw new RosterRaiseError(`${view}: ${at}: the body ${body.name} stands in two lands (the other: land ${bodies[body.name].land})`);
      bodies[body.name] = { land: land.number, body: body.name, raised, count, named: count === cardCounts.whereTheRosterNamesIt, words: hits[0][0] };
      prov[body.name] = { file, line };
      order.push(body.name);
    });
  });
  if (!order.length) throw new RosterRaiseError(`${view}: the rosters hold no body of the behaviour "${words.caster}" (${where.path}, the row "caster"); the view of the raises would be empty`);
  return {
    value: { order, bodies },
    provenance: { file: prov[order[0]].file, line: prov[order[0]].line, where: where.path, how: `each roster body whose behaviour is "${words.caster}" alone, by its own line "${words.line}": a number word, small words, then the name of the one body of its land whose behaviour is "${words.raised}", with or without a final s; the count is one of the two of views.summonerRaiseCount (named: it is the one the card gives where the roster names it); the words looked for are the rows of ${where.path}; the line of each body stands under bodies`, bodies: prov },
    counts: { bodies: order.length },
  };
}
