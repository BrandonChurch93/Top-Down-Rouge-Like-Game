// The named elites whose own card plants a breakable part (views.elitePlanters), by the elite's name. Asked of
// the scene's builder by the lead's word (Dec 10, 2026; the row O2257 of the list of what is owed): the scene
// lists such a body with a part beside its own form, and its file bore the one name typed
// (src/scenes/level/kinds.ts, PART_PLANTERS). The plan: game-plan/ENEMIES-elites.md, the Tell of the card
// "... as a stationary, targetable, non-solid breakable support prop (`Light` health class ...".
//
// A row of pipeline/elite-planters.where.tsv is a card (the plan's heading) and the plan's words of one field
// as a pattern with one group (Field/pattern/); what the group holds are the plan's words of the part. The
// planter is the card's caster (the words after the last ", " of its heading), who must be a named elite with
// a section of its own in the file ("<n>. <name> (LA<n> Named Elite <n>)"); the land is that section's.
// NOTHING IS LEFT UNREAD: a card of the file that writes the words of a part some row read, in any field, and
// has no row of its own stops the build by name. So a second card that plants a part under the same words
// cannot stand unread; one that plants a part under other words is not seen by this guard, and is the reader's
// to add by a row (the scene's test over the code's cards holds that side).
// No name of the game is typed here or in the where file: the pattern holds the plan's words about the part.
//
// PICK (game-plan/ENEMIES-elites.md l.541): "plants a part" is read from the words "breakable support prop";
// the plan gives the kind no name in code marks. To undo: the row out; the view then stops the build, naming
// no card, until the scene's list is typed again.
import { parseTsv } from './util.mjs';

export class ElitePlanterError extends Error {}

const HEADER = ['card', 'read'];
const PARTS = ', ';
const SECTION = /^(\d+)\. (.+) \((LA\d+) Named Elite (\d+)\)$/;

/**
 * @param {{cards: {heading: string, file: string, fields: Record<string, any>}[]}} enemyCards
 * @param {{cards: {line: number, fields: Record<string, number>}[]}} enemyProv
 * @param {string} file the elites' file
 * @param {{path: string, text: string}} where
 */
export function readElitePlanters(enemyCards, enemyProv, file, where) {
  const tsv = parseTsv(where.text);
  if (tsv.header.join('\t') !== HEADER.join('\t')) throw new ElitePlanterError(`${where.path}: the header must be ${HEADER.join(', ')}`);
  if (tsv.rows.length === 0) throw new ElitePlanterError(`${where.path}: the file names no card`);
  const at = new Map(), sections = new Map();
  enemyCards.cards.forEach((c, i) => {
    if (c.file !== file) return;
    at.set(c.heading, at.has(c.heading) ? -1 : i);
    const m = SECTION.exec(c.heading);
    if (m) sections.set(m[2], { land: m[3], place: sections.size });
  });
  const elites = {}, provenance = {}, read = new Set(), words = new Set();
  for (const r of tsv.rows) {
    const [heading, how] = r.cells, rowAt = `${where.path} line ${r.line}`;
    if (!heading || !how) throw new ElitePlanterError(`${rowAt}: two columns are needed`);
    const i = at.get(heading);
    if (i === undefined) throw new ElitePlanterError(`${rowAt}: ${file} holds no card "${heading}"`);
    if (i < 0) throw new ElitePlanterError(`${rowAt}: ${file} holds the card "${heading}" twice`);
    const comma = heading.lastIndexOf(PARTS), caster = comma < 0 ? heading : heading.slice(comma + PARTS.length), section = sections.get(caster);
    if (comma < 0 || !section) throw new ElitePlanterError(`${rowAt}: "${caster}", the caster of the card "${heading}" (the words after the last "${PARTS}" of its heading), is no named elite with a section of its own in ${file}`);
    if (Object.hasOwn(elites, caster)) throw new ElitePlanterError(`${rowAt}: the elite ${caster} stands twice`);
    const mark = how.indexOf('/');
    if (mark <= 0 || !how.endsWith('/') || how.length < mark + 3) throw new ElitePlanterError(`${rowAt}: the read "${how}" is no read by a pattern (Field/pattern/)`);
    const fieldName = how.slice(0, mark), source = how.slice(mark + 1, -1), field = enemyCards.cards[i].fields[fieldName];
    if (!field) throw new ElitePlanterError(`${rowAt}: the card "${heading}" has no field ${fieldName}`);
    let re;
    try { re = new RegExp(source); } catch (e) { throw new ElitePlanterError(`${rowAt}: the pattern of the read "${how}" does not compile: ${e.message}`); }
    if (new RegExp(`${source}|`).exec('').length !== 2) throw new ElitePlanterError(`${rowAt}: the pattern of the read "${how}" must hold one group, the words of the part`);
    if (/\d/.test(source)) throw new ElitePlanterError(`${rowAt}: the pattern of the read "${how}" holds a figure; a number of the plan is never typed here`);
    const found = re.exec(field.raw)?.[1];
    if (found === undefined || found === '') throw new ElitePlanterError(`${rowAt}: the ${fieldName} of "${heading}" no longer holds the words of the pattern /${source}/`);
    elites[caster] = { name: caster, land: section.land, file, card: heading, part: found };
    provenance[caster] = { field: fieldName, file, line: enemyProv.cards[i].fields[fieldName], read: how, where: { file: where.path, line: r.line }, how: `the caster of the card whose ${fieldName} holds the plan's words of a planted part at the group of the pattern /${source}/` };
    read.add(heading);
    words.add(found);
  }
  // Nothing is left unread: a card of the file that writes the words of a part, in any field, has its row.
  for (const c of enemyCards.cards) {
    if (c.file !== file || read.has(c.heading)) continue;
    for (const [name, f] of Object.entries(c.fields ?? {})) {
      const w = [...words].find((x) => typeof f?.raw === 'string' && f.raw.includes(x));
      if (w) throw new ElitePlanterError(`${where.path}: the ${name} of the card "${c.heading}" of ${file} writes "${w}", the words of a planted part, and no row reads that card`);
    }
  }
  const order = Object.keys(elites).sort((a, b) => sections.get(a).place - sections.get(b).place);
  return { value: { order, elites }, provenance, counts: { elites: order.length } };
}
