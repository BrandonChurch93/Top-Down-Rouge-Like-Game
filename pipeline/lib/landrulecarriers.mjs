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
