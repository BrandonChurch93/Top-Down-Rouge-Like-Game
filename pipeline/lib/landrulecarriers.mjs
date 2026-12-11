// The bodies and the giants that carry each land's rule (views.landRuleCarriers).
//
// THE BODIES. The plan's land rule table (game-plan/ENEMIES-behaviours.md, the data's table `landLessons`) has a
// row a land, named "<land>: <rule>", and a column a lesson ("Level <n> lesson"). In the row of a land that has a
// rule each lesson's cell is the name of one body of that land's roster: the bodies that carry the rule ("Other
// regular bodies of that role and arena helpers keep the plain attack", under the table). The rows read are
// those whose rule is a rule of the plan's table of caps (views.landRuleTargets); the two tables must name the
// same rules, in the same order. The first land's row names roles and no rule, and is not read.
//
// THE GIANTS. One sentence of game-plan/ENEMIES-bosses.md (LR74): "These giants carry it: <giant> (<rule>),
// <giant> and <giant> (<rule>), ... The others carry none." Each giant must be the name of one giant of the
// rule's land (the bosses' cards), and must be one of the rule's bodies made large: its name ends with that
// body's name ("in lands 2 to 8 it also carries its land's rule wherever its regular carries it").
//
// A row, a cell, the sentence, a rule or a name that no longer reads so stops the build by name. No name of the
// game is typed here: the words below are the plan's words around the names.
//
// THE NAMED ELITES AND THE FIGHTS' HELPERS that carry a rule are laid in after (readLandRuleOthers, below).
import { parseTsv } from './util.mjs';

export class LandRuleCarrierError extends Error {}

/** The table of the data the bodies are read from. */
export const TABLE = 'landLessons';
/** The header of a lesson's column. */
const LESSON = /^Level \d+ lesson$/;
/** The words that open the giants' list, and the words that close it. */
export const SAYS = 'These giants carry it: ';
export const ENDS = '. The others carry none.';
const PART = /^(.+) \(([^()]+)\)$/;

/**
 * @param {{header: string[], order: string[], rows: Record<string, {name: string, cells: Record<string, {raw: string}>}>}} lessons the made table
 * @param {{file: string, lines: Record<string, number>}} lessonsProv its provenance
 * @param {{lands: {code: string, bodies: {name: string}[]}[]}} rosters
 * @param {Record<string, {name: string, giantOf?: string}[]>} bossCards the made cards of the bosses, land by land
 * @param {{file: string, lines: string[]}} bosses the plan file that holds the giants' sentence
 * @param {string[]} ruleNames the rules of the plan's table of caps, in its order
 */
export function readLandRuleCarriers(lessons, lessonsProv, rosters, bossCards, bosses, ruleNames) {
  const file = lessonsProv.file, at = (land) => `${file}:${lessonsProv.lines[land]}`;
  const columns = lessons.header.filter((h) => LESSON.test(h));
  if (columns.length === 0) throw new LandRuleCarrierError(`view landRuleCarriers: ${file}: the table ${TABLE} holds no column of a lesson ("Level <n> lesson")`);
  const order = [], rules = {}, prov = {};
  let bodyCount = 0;
  for (const land of lessons.order) {
    const row = lessons.rows[land], open = `${land}: `;
    if (!row.name.startsWith(open) || row.name.length === open.length) throw new LandRuleCarrierError(`view landRuleCarriers: ${at(land)}: the row "${row.name}" does not read "<land>: <rule>"`);
    const rule = row.name.slice(open.length);
    if (!ruleNames.includes(rule)) continue;
    if (Object.hasOwn(rules, rule)) throw new LandRuleCarrierError(`view landRuleCarriers: ${at(land)}: two rows name the rule "${rule}"`);
    const roster = rosters.lands.filter((l) => l.code === land);
    if (roster.length !== 1) throw new LandRuleCarrierError(`view landRuleCarriers: ${at(land)}: ${roster.length} lands of the rosters have the code ${land}`);
    const bodies = columns.map((column) => {
      const raw = row.cells[column]?.raw;
      if (typeof raw !== 'string') throw new LandRuleCarrierError(`view landRuleCarriers: ${at(land)}: the row of ${rule} holds no cell "${column}"`);
      const found = roster[0].bodies.filter((b) => b.name === raw).length;
      if (found !== 1) throw new LandRuleCarrierError(`view landRuleCarriers: ${at(land)}: "${raw}", the cell "${column}" of ${rule}, is the name of ${found} bodies of ${land}`);
      return raw;
    });
    if (new Set(bodies).size !== bodies.length) throw new LandRuleCarrierError(`view landRuleCarriers: ${at(land)}: the row of ${rule} names one body twice`);
    order.push(rule);
    rules[rule] = { rule, land, bodies, giants: [] };
    prov[rule] = { line: lessonsProv.lines[land] };
    bodyCount += bodies.length;
  }
  if (order.join('\n') !== ruleNames.join('\n')) throw new LandRuleCarrierError(`view landRuleCarriers: ${file}: the rules of the table ${TABLE} (${order.join(', ') || 'none'}) are not the rules of the table of caps in its order (${ruleNames.join(', ')})`);

  const hits = [];
  bosses.lines.forEach((line, i) => { if (line.includes(SAYS)) hits.push(i + 1); });
  if (hits.length !== 1) throw new LandRuleCarrierError(`view landRuleCarriers: ${bosses.file}: ${hits.length} lines say "${SAYS.trim()}"; one is read`);
  const line = hits[0], where = `${bosses.file}:${line}`, text = bosses.lines[line - 1];
  const from = text.indexOf(SAYS) + SAYS.length, to = text.indexOf(ENDS, from);
  if (to < 0) throw new LandRuleCarrierError(`view landRuleCarriers: ${where}: the list of the giants does not end with "${ENDS.trim()}"`);
  const seenRules = new Set(), seenGiants = new Set();
  let giantCount = 0;
  for (const part of text.slice(from, to).split(', ')) {
    const m = PART.exec(part);
    if (!m) throw new LandRuleCarrierError(`view landRuleCarriers: ${where}: "${part}" does not read "<giants> (<rule>)"`);
    const rule = m[2], entry = rules[rule];
    if (!entry) throw new LandRuleCarrierError(`view landRuleCarriers: ${where}: "${rule}" is no rule of the land rule table (${order.join(', ')})`);
    if (seenRules.has(rule)) throw new LandRuleCarrierError(`view landRuleCarriers: ${where}: the list names the rule "${rule}" twice`);
    seenRules.add(rule);
    for (const name of m[1].split(' and ')) {
      if (seenGiants.has(name)) throw new LandRuleCarrierError(`view landRuleCarriers: ${where}: the list names "${name}" twice`);
      seenGiants.add(name);
      const found = (bossCards[entry.land] ?? []).filter((c) => c.name === name && c.giantOf !== undefined).length;
      if (found !== 1) throw new LandRuleCarrierError(`view landRuleCarriers: ${where}: "${name}" (${rule}) is the name of ${found} giants of ${entry.land}`);
      const of = entry.bodies.filter((b) => name.endsWith(` ${b}`));
      if (of.length !== 1) throw new LandRuleCarrierError(`view landRuleCarriers: ${where}: "${name}" is no body that carries ${rule} made large (${entry.bodies.join(', ')})`);
      entry.giants.push({ name, body: of[0] });
      giantCount++;
    }
  }
  return {
    value: { order, rules },
    provenance: {
      file, line: prov[order[0]].line, table: TABLE, rules: prov, giants: { file: bosses.file, line },
      how: `the bodies: the cells of the lessons' columns ("Level <n> lesson") of the rule's row "<land>: <rule>" of the table ${TABLE}, each the name of one body of the land; the giants: the one sentence "${SAYS}<giants> (<rule>), ...${ENDS}", each the name of one giant of the rule's land and one of the rule's bodies made large`,
      counts: { rules: order.length, bodies: bodyCount, giants: giantCount },
    },
  };
}

// THE NAMED ELITES AND THE FIGHTS' HELPERS THAT CARRY A RULE (pipeline/landrule-carriers.where.tsv).
//
// Beside its bodies and its giants a rule is carried by a named elite of its land ("every named elite that uses
// its land's regular rule (...)", the elites' shared rules) and by the helpers of a fight whose card calls for it
// ("arena helpers keep the plain attack unless the fight explicitly calls for the land variant", under the land
// rule table). The plan names them on the cards themselves, so each is a row of the where file:
//   elite: the card is an attack card of game-plan/ENEMIES-elites.md; the elite is the card's caster (the words
//     after the last ", " of its heading), one body of the rule's land; the read's one group is the rule's name
//     as the card writes it, whole or one piece of it (the rule's name less its last "s": the plan writes one
//     Sand Ridge of the rule Sand Ridges).
//   fight: the card is a boss of the rule's land (the bosses' cards); the read is of the card's own bullet
//     "- <field>: ..."; its first group is the helpers' body, one of the rule's bodies, its second the rule's name.
// PICK (the plan writes one piece of a rule in the singular on the Scarab-Guard's cards, "one exact LA4 Sand
// Ridge"): an elite's card names the rule where its words are the rule's name or that name less its last "s".
// To undo: the test of `said` below.
// NOTHING IS LEFT UNREAD: the rules that have an elite's row are the rules the elites' shared rule lists, and a
// bullet of a boss's card that says its helpers use a land rule has its row.
/** The header of the where file, and its kinds. */
const WHERE_HEADER = ['rule', 'kind', 'card', 'read'];
/** The words that part a card's name from its caster's. */
const PARTS = ', ';
/** The words of the elites' shared rule that open the list of the rules a named elite uses. */
export const ELITES_SAY = "every named elite that uses its land's regular rule (";
/** The words of a boss's bullet that say its helpers use a land rule. */
export const FIGHT_SAYS = 'use the land rule, ';

function readOf(read, rowAt, groups) {
  const mark = read.indexOf('/');
  if (mark <= 0 || !read.endsWith('/') || read.length < mark + 3) throw new LandRuleCarrierError(`${rowAt}: the read "${read}" is no read by a pattern (Field/pattern/)`);
  const field = read.slice(0, mark), source = read.slice(mark + 1, -1);
  let re;
  try { re = new RegExp(source); } catch (e) { throw new LandRuleCarrierError(`${rowAt}: the pattern of the read "${read}" does not compile: ${e.message}`); }
  if (new RegExp(`${source}|`).exec('').length !== groups + 1) throw new LandRuleCarrierError(`${rowAt}: the pattern of the read "${read}" must hold ${groups} group${groups === 1 ? '' : 's'}`);
  if (/\d/.test(source)) throw new LandRuleCarrierError(`${rowAt}: the pattern of the read "${read}" holds a figure; a number of the plan is never typed here`);
  return { field, source, re };
}

/**
 * Lays the named elites and the fights' helpers into the made view (each rule gains `elites` and `fights`).
 * @param {{value: {order: string[], rules: Record<string, any>}, provenance: any}} made what readLandRuleCarriers gave
 * @param {{path: string, text: string}} where pipeline/landrule-carriers.where.tsv
 * @param {{cards: any[]}} enemyCards the enemy cards (heading, file, fields{raw})
 * @param {{cards: any[]}} enemyProv their provenance (line, fields{name: line})
 * @param {{file: string, lines: string[]}} elites the plan file of the elites
 * @param {{lands: {code: string, bodies: {name: string}[]}[]}} rosters
 * @param {Record<string, {name: string}[]>} bossCards the made cards of the bosses, land by land
 * @param {Record<string, {file: string, line: number, endLine: number}[]>} bossProv their provenance, card for card
 * @param {Map<string, {lines: string[]}>} byPath the plan's files
 */
export function readLandRuleOthers(made, where, enemyCards, enemyProv, elites, rosters, bossCards, bossProv, byPath) {
  const { order, rules } = made.value, view = 'view landRuleCarriers', tsv = parseTsv(where.text);
  if (tsv.header.join('\t') !== WHERE_HEADER.join('\t')) throw new LandRuleCarrierError(`${view}: ${where.path}: the header must be ${WHERE_HEADER.join(', ')}`);
  for (const rule of order) { rules[rule].elites = []; rules[rule].fights = []; }
  const at = new Map();
  enemyCards.cards.forEach((c, i) => { if (c.file === elites.file) at.set(c.heading, at.has(c.heading) ? -1 : i); });
  const others = {}, seenRows = new Set(), fightLines = new Set();
  let eliteCount = 0, fightCount = 0;
  for (const r of tsv.rows) {
    const [rule, kind, card, read] = r.cells, rowAt = `${view}: ${where.path} line ${r.line}`;
    if (r.cells.length !== WHERE_HEADER.length || !rule || !kind || !card || !read) throw new LandRuleCarrierError(`${rowAt}: a row needs ${WHERE_HEADER.join(', ')}`);
    const entry = rules[rule];
    if (!entry) throw new LandRuleCarrierError(`${rowAt}: "${rule}" is no rule of the land rule table (${order.join(', ')})`);
    if (seenRows.has(`${rule}\t${kind}\t${card}`)) throw new LandRuleCarrierError(`${rowAt}: the ${kind} "${card}" of ${rule} stands on two rows`);
    seenRows.add(`${rule}\t${kind}\t${card}`);
    others[rule] ??= { elites: [], fights: [] };
    if (kind === 'elite') {
      const { field, source, re } = readOf(read, rowAt, 1);
      const i = at.get(card);
      if (i === undefined) throw new LandRuleCarrierError(`${rowAt}: ${elites.file} holds no card "${card}"`);
      if (i < 0) throw new LandRuleCarrierError(`${rowAt}: ${elites.file} holds the card "${card}" twice`);
      const comma = card.lastIndexOf(PARTS), caster = comma < 0 ? card : card.slice(comma + PARTS.length);
      const found = rosters.lands.filter((l) => l.code === entry.land).flatMap((l) => l.bodies).filter((b) => b.name === caster).length;
      if (found !== 1) throw new LandRuleCarrierError(`${rowAt}: "${caster}", the caster of the card "${card}" (the words after the last "${PARTS}" of its heading), is the name of ${found} bodies of ${entry.land}, the land of ${rule}`);
      if (entry.bodies.includes(caster)) throw new LandRuleCarrierError(`${rowAt}: "${caster}" is a body of the land rule table's row of ${rule}; it is no elite's row`);
      const raw = enemyCards.cards[i].fields[field]?.raw;
      if (typeof raw !== 'string') throw new LandRuleCarrierError(`${rowAt}: the card "${card}" has no field ${field}`);
      const said = re.exec(raw)?.[1];
      if (said === undefined) throw new LandRuleCarrierError(`${rowAt}: the ${field} of "${card}" no longer holds the words of the pattern /${source}/`);
      if (said !== rule && `${said}s` !== rule) throw new LandRuleCarrierError(`${rowAt}: "${said}", the words of the pattern /${source}/ in the ${field} of "${card}", are not the rule ${rule} nor one piece of it`);
      if (!entry.elites.includes(caster)) { entry.elites.push(caster); eliteCount++; }
      others[rule].elites.push({ elite: caster, card, field, file: elites.file, line: enemyProv.cards[i].fields[field], read, where: { file: where.path, line: r.line } });
    } else if (kind === 'fight') {
      const { field, source, re } = readOf(read, rowAt, 2);
      const cards = bossCards[entry.land] ?? [], hits = cards.map((c, i) => (c.name === card ? i : -1)).filter((i) => i >= 0);
      if (hits.length !== 1) throw new LandRuleCarrierError(`${rowAt}: "${card}" is the name of ${hits.length} cards of the bosses of ${entry.land}, the land of ${rule}`);
      const p = bossProv[entry.land]?.[hits[0]], md = p ? byPath.get(p.file) : undefined;
      if (!p || !md || !(p.line > 0) || !(p.endLine >= p.line)) throw new LandRuleCarrierError(`${rowAt}: the card of ${card} stands on no lines of the plan`);
      const open = `- ${field}: `, lines = [];
      for (let n = p.line; n <= p.endLine; n++) if ((md.lines[n - 1] ?? '').startsWith(open)) lines.push(n);
      if (lines.length !== 1) throw new LandRuleCarrierError(`${rowAt}: ${p.file}: the card of ${card} (lines ${p.line} to ${p.endLine}) holds ${lines.length} lines "${open.trim()}"`);
      const m = re.exec(md.lines[lines[0] - 1].slice(open.length));
      if (!m) throw new LandRuleCarrierError(`${rowAt}: ${p.file}:${lines[0]}: the line "${open.trim()}" of ${card} no longer holds the words of the pattern /${source}/`);
      const [, body, said] = m;
      if (said !== rule) throw new LandRuleCarrierError(`${rowAt}: ${p.file}:${lines[0]}: the helpers of ${card} use "${said}", not ${rule}`);
      if (!entry.bodies.includes(body)) throw new LandRuleCarrierError(`${rowAt}: ${p.file}:${lines[0]}: "${body}", the helpers of ${card}, is no body that carries ${rule} (${entry.bodies.join(', ')})`);
      entry.fights.push({ fight: card, body });
      fightCount++;
      fightLines.add(`${p.file}:${lines[0]}`);
      others[rule].fights.push({ fight: card, body, field, file: p.file, line: lines[0], read, where: { file: where.path, line: r.line } });
    } else throw new LandRuleCarrierError(`${rowAt}: "${kind}" is none of elite, fight`);
  }
  // No elite is left unread: the rules with an elite's row are the rules the elites' shared rule lists.
  const says = [];
  elites.lines.forEach((line, i) => { if (line.includes(ELITES_SAY)) says.push(i + 1); });
  if (says.length !== 1) throw new LandRuleCarrierError(`${view}: ${elites.file}: ${says.length} lines say "${ELITES_SAY.trim()}"; one is read`);
  const text = elites.lines[says[0] - 1], from = text.indexOf(ELITES_SAY) + ELITES_SAY.length, to = text.indexOf(')', from);
  if (to < 0) throw new LandRuleCarrierError(`${view}: ${elites.file}:${says[0]}: the list of the rules a named elite uses does not close`);
  const listed = text.slice(from, to).split(PARTS).map((w) => w.replace(/^`|`$/g, ''));
  for (const rule of listed) if (!rules[rule]) throw new LandRuleCarrierError(`${view}: ${elites.file}:${says[0]}: "${rule}", a rule a named elite uses, is no rule of the land rule table (${order.join(', ')})`);
  const withElite = order.filter((rule) => rules[rule].elites.length > 0);
  if ([...listed].sort().join('\n') !== [...withElite].sort().join('\n')) throw new LandRuleCarrierError(`${view}: ${elites.file}:${says[0]}: the plan lists the rules a named elite uses (${listed.join(', ')}); the rows of ${where.path} give an elite to ${withElite.join(', ') || 'none'}`);
  // No fight is left unread: a line of a boss's card that says its helpers use a land rule has its row.
  for (const [land, provs] of Object.entries(bossProv)) for (const p of provs) {
    const md = byPath.get(p.file);
    if (!md) continue;
    for (let n = p.line; n <= p.endLine; n++) if ((md.lines[n - 1] ?? '').includes(FIGHT_SAYS) && !fightLines.has(`${p.file}:${n}`)) throw new LandRuleCarrierError(`${view}: ${p.file}:${n}: a card of the bosses of ${land} says its helpers "${FIGHT_SAYS.trim()}" a rule, and ${where.path} holds no row of the fight`);
  }
  made.provenance.others = { where: where.path, elitesListed: { file: elites.file, line: says[0] }, rules: others };
  made.provenance.how += `; the named elites and the fights' helpers: the rows of ${where.path} (an elite by the caster of its attack card, which names the rule; a fight by its card's own line, which names the helpers' body and the rule), held against the elites' shared rule ("${ELITES_SAY}...)") and every line of a boss's card that says "${FIGHT_SAYS.trim()}"`;
  made.provenance.counts.elites = eliteCount;
  made.provenance.counts.fights = fightCount;
  return made;
}
