// The child a body of the rosters leaves when it dies, as the body's own lines name it (views.rosterChildren).
// The line "Attack on this body" of such a body says "<n> <words> children": the count, and among the words the
// child's name, the only words of the phrase written with capitals ("spills 3 small Briarling children").
// Where the body's "Land twist" says "splits into <n> ... children" too, it must give the same count and the same
// name. A line of the rosters that says "children" and is not read so stops the build by name: no child is
// guessed, and none is typed here.
import { cmp } from './util.mjs';

export class RosterChildError extends Error {}

export const ATTACK_LINE = 'Attack on this body';
export const TWIST_LINE = 'Land twist';
const WORD = 'children';
const NAME = "[A-Z][A-Za-z'-]*(?: [A-Z][A-Za-z'-]*)*";
// "<n> <small words> <Name> <small words> children": the small words are the plan's ("small", "smaller", "brood").
const PHRASE = new RegExp(`(?<![\\d.])(\\d+) (?:[a-z]+ )*(${NAME})(?: [a-z]+)* ${WORD}\\b`, 'g');
const TWIST = new RegExp(`\\b[Ss]plits into (\\d+) ([^.;()]*?)\\b${WORD}\\b`);
const says = (raw) => new RegExp(`\\b${WORD}\\b`).test(raw);

/**
 * @param {{lands: {number: number, name: string, code: string, bodies: {name: string, lines: Record<string, {raw: string}>}[]}[]}} rosters
 * @param {{lands: {file: string, bodies: {name: string, lines: Record<string, number>}[]}[]}} rostersProv
 */
export function readRosterChildren(rosters, rostersProv) {
  const bodies = {}, order = [], prov = {};
  rosters.lands.forEach((land, li) => {
    const file = rostersProv.lands[li].file;
    land.bodies.forEach((body, bi) => {
      const lineOf = (label) => rostersProv.lands[li].bodies[bi].lines[label];
      const at = (label) => `${file}:${lineOf(label)} (${body.name}, ${label})`;
      const attack = body.lines[ATTACK_LINE]?.raw ?? '';
      const hits = [...attack.matchAll(PHRASE)];
      if (hits.length > 1) throw new RosterChildError(`${at(ATTACK_LINE)}: the line says "<n> ... ${WORD}" ${hits.length} times (${hits.map((h) => `"${h[0]}"`).join(', ')}); one is read`);
      if (hits.length === 0 && says(attack)) throw new RosterChildError(`${at(ATTACK_LINE)}: the line says "${WORD}" but not "<n> <words> ${WORD}" with a name in capitals among the words`);
      const child = hits.length ? { name: hits[0][2], count: Number(hits[0][1]), words: hits[0][0] } : null;
      // Every other line of the body that says "children" must be of a body whose child is read, and name it.
      for (const [label, l] of Object.entries(body.lines).sort(([a], [b]) => cmp(a, b))) {
        if (label === ATTACK_LINE || !says(l.raw)) continue;
        if (!child) throw new RosterChildError(`${at(label)}: the line says "${WORD}" but the body's "${ATTACK_LINE}" names no child`);
        if (!l.raw.includes(child.name)) throw new RosterChildError(`${at(label)}: the line says "${WORD}" but does not name ${child.name}, the child of ${at(ATTACK_LINE)}`);
      }
      if (!child) return;
      let twistLine = null, twistWords = null;
      const twist = body.lines[TWIST_LINE]?.raw ?? '';
      const t = TWIST.exec(twist);
      if (t) {
        if (Number(t[1]) !== child.count) throw new RosterChildError(`${at(TWIST_LINE)}: the line gives ${t[1]} ${WORD}, ${at(ATTACK_LINE)} gives ${child.count}; the two lines of the body differ`);
        if (!t[2].includes(child.name)) throw new RosterChildError(`${at(TWIST_LINE)}: the line's "${t[0]}" does not name ${child.name}, the child of ${at(ATTACK_LINE)}`);
        twistLine = lineOf(TWIST_LINE); twistWords = t[0];
      } else if (says(twist)) throw new RosterChildError(`${at(TWIST_LINE)}: the line says "${WORD}" but not "splits into <n> ... ${WORD}"`);
      if (Object.hasOwn(bodies, body.name)) throw new RosterChildError(`${at(ATTACK_LINE)}: the body ${body.name} stands in two lands (the other: land ${bodies[body.name].land})`);
      bodies[body.name] = { land: land.number, body: body.name, child: child.name, count: child.count, words: child.words, twistWords };
      prov[body.name] = { file, line: lineOf(ATTACK_LINE), twistLine };
      order.push(body.name);
    });
  });
  if (!order.length) throw new RosterChildError(`the rosters: no body's "${ATTACK_LINE}" says "<n> <words> ${WORD}"; the view of the children would be empty`);
  return {
    value: { order, bodies },
    provenance: { file: prov[order[0]].file, line: prov[order[0]].line, how: `each body by its own line "${ATTACK_LINE}": "<n> <words> ${WORD}", the count and the name the words write in capitals; where its "${TWIST_LINE}" says "splits into <n> ... ${WORD}" the count and the name are held against it (twistLine); a line of the rosters that says "${WORD}" and is not read so stops the build; the line of each body stands under bodies`, bodies: prov },
  };
}
