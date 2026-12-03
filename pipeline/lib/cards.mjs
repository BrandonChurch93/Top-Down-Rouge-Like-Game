// The cards of the enemies, the elites and the lords (the attack cards and the rule cards beside them):
// every heading of those plan files under which bullets of the shape "- **Label**: text" stand,
// as one card with one field per bullet.
// A field keeps the plan's own text. Beside it stand, in the order of the sentence and with no meaning claimed:
// the measures written as a number and a unit (s, L, x, degrees, %), and the settings of the data named in code marks.
// Then the cards of each behaviour: a third-level heading of the first file that a body of the rosters names
// as its behaviour (whole, or as one side of "A + B"). Nothing is joined by a likeness of names.
import { cmp } from './util.mjs';

const BULLET = /^- \*\*([^*]+)\*\*: (.*)$/;
const MEASURE = /(?<![\w.,])(\d+(?:\.\d+)?)(?: (s|L)\b|(x)\b|[- ](degree)s?\b|(%))/g;

export function measuresIn(raw) {
  const out = [];
  for (const m of raw.matchAll(MEASURE)) out.push({ value: Number(m[1]), unit: m[2] ?? m[3] ?? m[4] ?? m[5] });
  return out;
}

/** The behaviours a roster cell names: "A + B" is two, and a note in brackets at the end is not a name. */
export const behavioursOf = (raw) => String(raw ?? '').split(' + ').map((x) => x.replace(/ \(.*\)$/, '').trim()).filter(Boolean);

export function readEnemyCards(byPath, planDir, names, settings, rosterLands) {
  const known = new Set();
  for (const l of rosterLands) for (const b of l.bodies) for (const x of behavioursOf(b.fields.Behaviour?.raw)) known.add(x);
  const notParsed = [];
  const counts = { files: 0, cards: 0, fields: 0, measures: 0, settingsNamed: 0, behaviours: 0 };
  const cards = [], prov = [], behaviours = {};
  for (const name of names) {
    const file = `${planDir}/${name}`, md = byPath.get(file);
    if (!md) { notParsed.push({ what: 'enemy cards', name, file, line: 0, why: 'the plan file is not read' }); continue; }
    counts.files++;
    const stack = [];
    md.headings.forEach((h, i) => {
      while (stack.length && stack[stack.length - 1].level >= h.level) stack.pop();
      stack.push(h);
      const end = i + 1 < md.headings.length ? md.headings[i + 1].line - 1 : md.lines.length;
      const fields = {}, lines = {};
      for (let n = h.line + 1; n <= end; n++) {
        const m = BULLET.exec(md.lines[n - 1]);
        if (!m) continue;
        if (Object.hasOwn(fields, m[1])) { notParsed.push({ what: 'enemy cards', name: `${h.text}: ${m[1]}`, file, line: n, raw: m[2], why: 'the label stands twice on its card; the first stands' }); continue; }
        const named = new Set();
        for (const c of m[2].matchAll(/`([^`]+)`/g)) if (Object.hasOwn(settings, c[1])) named.add(c[1]);
        const measures = measuresIn(m[2]);
        fields[m[1]] = { raw: m[2], measures, settings: [...named].sort(cmp) };
        lines[m[1]] = n;
        counts.fields++; counts.measures += measures.length; counts.settingsNamed += named.size;
      }
      if (!Object.keys(fields).length) return;
      const section = stack.slice(0, -1).map((x) => x.text);
      const behaviour = stack.find((x) => x.level === 3 && x !== h);
      if (name === names[0] && behaviour && known.has(behaviour.text)) (behaviours[behaviour.text] ??= []).push(cards.length);
      cards.push({ file, heading: h.text, section, fields });
      prov.push({ file, line: h.line, fields: lines });
      counts.cards++;
    });
  }
  counts.behaviours = Object.keys(behaviours).length;
  return { values: { cards, byBehaviour: behaviours, byBehaviourFile: `${planDir}/${names[0]}` }, provenance: { cards: prov }, counts, notParsed };
}
