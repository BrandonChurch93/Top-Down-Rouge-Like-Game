// The kit cards of the bosses file: every line "**Card <code>: <name>** (<who>)" with the bullets under it,
// "- <Label>[, <n> s][, <note>]: <text>", one field a bullet. A field keeps the plan's own text; the time its
// label names stands beside it as duration_s.
// And the named measures of a card field (of these cards and of the enemy cards): a measure gets a name only
// from the plan's own words right beside it, by the short list of shapes below. A name that would stand for
// two different numbers in one field is left out and listed as unclear. Nothing is named by its place alone,
// but for time_s: the one time of a field that holds a single measure in seconds.
import { measuresIn } from './cards.mjs';
import { cmp } from './util.mjs';

const N = '(\\d+(?:\\.\\d+)?)';
const SHAPES = [
  // [the shape, the names of its numbers]
  [`^${N} s\\b`, ['duration_s']],
  [`\\bwarning, ${N} s\\b`, ['warning_s']],
  ['`(?:cooldown_s|Cooldown)` ' + `${N} s\\b`, ['cooldown_s']],
  [`\\b${N} s cooldown\\b`, ['cooldown_s']],
  [`\\b${N} L (reach|radius|long|wide|thick|deep|range)\\b`, ['<word>_L']],
  [`\\bradius ${N} L\\b`, ['radius_L']],
  [`\\b${N}-degree\\b`, ['angle_deg']],
  [`\\b${N} L, \\d+-degree (?:full )?(Cone)\\b`, ['<word>_L']],
  [`\\b${N} degrees (wide)\\b`, ['<word>_deg']],
  [`\\b(for|in|over|filling) ${N} s\\b`, ['<word>_s']],
  [`\\b(advances) ${N} L\\b`, ['<word>_L']],
  [`\\b(?:At|at) (most) ${N} L\\b`, ['atMost_L']],
  [`\\b(within|inside) ${N} L\\b`, ['<word>_L']],
  [`\\bcentred ${N} L in front\\b`, ['centredInFront_L']],
  [`\\b${N} L from its centre\\b`, ['fromItsCentre_L']],
  [`\\b(?:from |From )?${N} to ${N} L\\b`, ['from_L', 'to_L']],
  [`\\bfrom ${N} L to ${N} L\\b`, ['from_L', 'to_L']],
  [`\\bfrom ${N} L\\b`, ['from_L']],
  [`\\bto ${N} L\\b`, ['to_L']],
  [`\\b[Cc]alls up to ${N}\\b`, ['callsUpTo']],
  [`\\(cap ${N}\\)`, ['cap']],
].map(([src, names]) => [new RegExp(src, 'g'), names]);

/** The named measures of a field's text: { named, unclear }. */
export function namedIn(raw, labelDuration) {
  const seen = new Map();
  const put = (name, value) => { if (!seen.has(name)) seen.set(name, new Set()); seen.get(name).add(value); };
  if (typeof labelDuration === 'number') put('duration_s', labelDuration);
  for (const [re, names] of SHAPES) for (const m of raw.matchAll(re)) {
    const groups = m.slice(1);
    const word = groups.find((g) => g !== undefined && !/^\d/.test(g));
    const numbers = groups.filter((g) => g !== undefined && /^\d/.test(g)).map(Number);
    names.forEach((n, i) => put(n.replace('<word>', (word ?? '').toLowerCase()), numbers[i]));
  }
  const seconds = measuresIn(raw).filter((x) => x.unit === 's');
  if (seconds.length === 1 && typeof labelDuration !== 'number') put('time_s', seconds[0].value);
  const named = {}, unclear = [];
  for (const name of [...seen.keys()].sort(cmp)) {
    const vs = [...seen.get(name)];
    if (vs.length === 1) named[name] = vs[0]; else unclear.push(name);
  }
  return { named, unclear };
}

export function readKitCards(byPath, planDir, name, settings) {
  const file = `${planDir}/${name}`, md = byPath.get(file);
  const notParsed = [];
  const counts = { cards: 0, fields: 0, fieldsWithADuration: 0, named: 0, unclear: 0 };
  const cards = {}, order = [], prov = {};
  if (!md) return { values: { file, order, cards }, provenance: prov, counts, notParsed: [{ what: 'kit cards', name, file, line: 0, why: 'the plan file is not read' }] };
  for (let i = 0; i < md.lines.length; i++) {
    const h = /^\*\*Card ([A-Z][A-Za-z]*\d+): ([^*]+)\*\* \(([^()]*)\)(.*)$/.exec(md.lines[i]);
    if (!h && /^\*\*Card /.test(md.lines[i])) notParsed.push({ what: 'kit cards', name: md.lines[i], file, line: i + 1, why: 'the line is not "**Card <code>: <name>** (<who>)"' });
    if (!h) continue;
    const code = h[1];
    if (Object.hasOwn(cards, code)) { notParsed.push({ what: 'kit cards', name: code, file, line: i + 1, why: 'the code stands twice; the first stands' }); continue; }
    const fields = {}, lines = {}, fieldOrder = [];
    let n = i + 1;
    for (; n < md.lines.length; n++) {
      const l = md.lines[n];
      if (l.trim() === '') { if (fieldOrder.length) break; continue; }
      const m = /^- ([^:]+?): (.*)$/.exec(l);
      if (!m) break;
      const [label, ...rest] = m[1].split(', ');
      const d = rest.length && /^\d+(?:\.\d+)? s$/.test(rest[0]) ? Number(rest.shift().split(' ')[0]) : undefined;
      if (Object.hasOwn(fields, label)) { notParsed.push({ what: 'kit cards', name: `${code}: ${label}`, file, line: n + 1, raw: m[2], why: 'the label stands twice on its card; the first stands' }); continue; }
      const named = new Set();
      for (const c of l.matchAll(/`([^`]+)`/g)) if (Object.hasOwn(settings, c[1])) named.add(c[1]);
      const nm = namedIn(m[2], d);
      const f = { raw: m[2], measures: measuresIn(m[2]), settings: [...named].sort(cmp), named: nm.named, unclear: nm.unclear };
      if (d !== undefined) { f.duration_s = d; counts.fieldsWithADuration++; }
      if (rest.length) f.note = rest.join(', ');
      fields[label] = f; lines[label] = n + 1; fieldOrder.push(label);
      counts.fields++; counts.named += Object.keys(nm.named).length; counts.unclear += nm.unclear.length;
    }
    if (!fieldOrder.length) { notParsed.push({ what: 'kit cards', name: code, file, line: i + 1, why: 'no bullet stands under the card' }); continue; }
    cards[code] = { code, name: h[2], who: h[3], fieldOrder, fields };
    const after = h[4].replace(/^[. ]+/, '');
    if (after) cards[code].after = after;
    prov[code] = { file, line: i + 1, fields: lines };
    order.push(code); counts.cards++;
  }
  return { values: { file, order, cards }, provenance: prov, counts, notParsed };
}

/** The named measures of every field of the enemy cards, by the card's heading and the field's label. */
export function nameEnemyCards(enemyCards, enemyProv) {
  const values = {}, prov = {}, notParsed = [];
  const counts = { cards: 0, fields: 0, named: 0, unclear: 0 };
  enemyCards.cards.forEach((card, i) => {
    const p = enemyProv.cards[i];
    if (Object.hasOwn(values, card.heading)) { notParsed.push({ what: 'card measures', name: card.heading, file: p.file, line: p.line, why: 'the heading stands twice among the cards; the first stands' }); return; }
    const out = {};
    for (const [label, f] of Object.entries(card.fields)) {
      const nm = namedIn(f.raw);
      if (!Object.keys(nm.named).length && !nm.unclear.length) continue;
      out[label] = { named: nm.named, unclear: nm.unclear };
      counts.fields++; counts.named += Object.keys(nm.named).length; counts.unclear += nm.unclear.length;
    }
    if (!Object.keys(out).length) return;
    values[card.heading] = out;
    prov[card.heading] = { file: p.file, line: p.line, fields: Object.fromEntries(Object.keys(out).map((k) => [k, p.fields[k]])) };
    counts.cards++;
  });
  return { values, provenance: prov, counts, notParsed };
}
