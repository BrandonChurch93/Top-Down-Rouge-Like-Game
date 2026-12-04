// Where the touch stick stands when its place is fixed (views.touchStickPlace): the numbers, the window families
// and the mode's word of the one sentence of the ruling that gives them (game-plan/LEAD-RULINGS.md, LR338: "Its
// centre stands ... pt inside the design box's bottom edge (... pt of margin under the largest ring, ... pt
// across), in the middle of the width on the upright phone, and ... pt inside the design box's left edge on the
// sideways phone and the iPad. The centre does not move when the size changes.").
// The sentence, the setting whose word it is for and the names stand in pipeline/touch-stick-place.where.tsv,
// with <n> where the plan writes figures, <mode> where it writes the mode's word in code marks and <families>
// where it names window families; no number and no family is typed here or there. The build stops by name when
// the sentence no longer stands once in the file, when its line is no row of a ruling, when a family is none of
// the composed rules' or stands twice, when the mode's word is no word of the setting's own row, when the line's
// own sum no longer holds (the place from the bottom is the margin and half the largest ring), or when the
// largest ring is no longer the largest size of views.touchStickSize, across, in whole pt.
import { parseTsv } from './util.mjs';

export class TouchStickPlaceError extends Error {}

const HEADER = 'what\tnames\twords\twhy';
const MARK = /<n>|<mode>|<families>/g;
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const GROUP = { '<n>': '(\\d+(?:\\.\\d+)?)', '<mode>': '`([a-z_]+)`', '<families>': '([A-Za-z][A-Za-z ,]*?)' };
// a window family as the composed rules key it: the plan's words without the article, in small letters
const familyOf = (words) => words.replace(/^the /, '').trim().toLowerCase().replace(/\s+/g, '_');
// the rows the where table holds, each once
const WHATS = ['sentence', 'setting', 'holds'];
// the words of a row "holds": whether what its name says is so
const YES_NO = { yes: true, no: false };
// the names of the three numbers of the line's own sum, as the where table must give them
const SUM = ['fromBottom_pt', 'marginUnderLargestRing_pt', 'largestRingAcross_pt'];

/**
 * @param where { path, text } of pipeline/touch-stick-place.where.tsv
 * @param md { file, lines } of the plan's file of the lead's rulings
 * @param families the window families of the composed rules (the keys of its shapes)
 * @param settings the settings of the data; settingsProv their provenance
 * @param stickSize views.touchStickSize, with its provenance in stickSizeProv
 */
export function readTouchStickPlace(where, md, families, settings, settingsProv, stickSize, stickSizeProv) {
  const { header, rows } = parseTsv(where.text);
  if (header.join('\t') !== HEADER) throw new TouchStickPlaceError(`${where.path}: the header must be ${HEADER.split('\t').join(', ')}`);
  const row = (what) => {
    const found = rows.filter((r) => r.cells[0] === what);
    if (found.length !== 1) throw new TouchStickPlaceError(`${where.path}: ${found.length} rows of "${what}"; one is needed`);
    const [, names, words, why] = found[0].cells;
    if (found[0].cells.length !== header.length || !words || !why) throw new TouchStickPlaceError(`${where.path}:${found[0].line}: a row needs ${header.join(', ')}`);
    return { at: `${where.path}:${found[0].line}`, line: found[0].line, names, words };
  };
  if (rows.some((r) => !WHATS.includes(r.cells[0]))) throw new TouchStickPlaceError(`${where.path}: a row is none of ${WHATS.join(', ')}`);
  const s = row('sentence'), st = row('setting'), holds = row('holds');
  if (/\d/.test(s.words)) throw new TouchStickPlaceError(`${s.at}: the words hold a figure; a number is read from the plan, at <n>`);
  const marks = s.words.match(MARK) ?? [], names = s.names.split(',').map((n) => n.trim()).filter(Boolean);
  if (!marks.length || marks.length !== names.length) throw new TouchStickPlaceError(`${s.at}: the words name ${marks.length} places for ${names.length} names`);
  if (new Set(names).size !== names.length) throw new TouchStickPlaceError(`${s.at}: a name stands twice`);
  const re = new RegExp(s.words.split(MARK).map(esc).map((part, i) => part + (i < marks.length ? GROUP[marks[i]] : '')).join(''), 'g');
  const hits = [];
  md.lines.forEach((l, i) => { for (const m of l.matchAll(re)) hits.push({ line: i + 1, m }); });
  if (hits.length !== 1) throw new TouchStickPlaceError(`${s.at}: the sentence stands ${hits.length} times in ${md.file}; once is needed`);
  const { line, m } = hits[0];
  const ruling = md.lines[line - 1].startsWith('| ') ? md.lines[line - 1].split('|')[1].trim() : '';
  if (!/^[A-Z]+\d+$/.test(ruling)) throw new TouchStickPlaceError(`${md.file}:${line}: the line of the sentence is no row of a ruling (its first cell is "${ruling}")`);

  const value = { ruling }, across = {}, order = [], at = {}, perAt = [], named = {};
  marks.forEach((mark, i) => {
    const name = names[i], text = m[i + 1];
    if (mark === '<mode>') { value[name] = text; named[name] = { mark, raw: text }; return; }
    if (mark === '<families>') {
      // the name of a place of families is the word of where they stand across
      for (const words of text.split(/, and | and |, /)) {
        const family = familyOf(words);
        if (!families.includes(family)) throw new TouchStickPlaceError(`${md.file}:${line}: "${words}" is no window family of the composed rules (${families.join(', ')})`);
        if (family in across) throw new TouchStickPlaceError(`${md.file}:${line}: the family ${family} stands twice in the sentence`);
        across[family] = { at: name };
        order.push(family);
      }
      at[name] = text;
      named[name] = { mark, raw: text };
      return;
    }
    const path = name.split('.');
    if (path.length > 2 || path.some((p) => !/^[A-Za-z][A-Za-z0-9_]*$/.test(p))) throw new TouchStickPlaceError(`${s.at}: "${name}" is no name (a word, or a word of a place across and a word, joined by a dot)`);
    if (path.length === 2) perAt.push({ at: path[0], key: path[1], n: Number(text) });
    else value[name] = Number(text);
    named[name] = { mark, raw: text };
  });
  // a number named <word across>.<key> is laid on every family that stands so across
  for (const p of perAt) {
    if (!(p.at in at)) throw new TouchStickPlaceError(`${s.at}: the name ${p.at}.${p.key} names no place of families of the row (${Object.keys(at).join(', ') || 'none'})`);
    for (const f of order) if (across[f].at === p.at) across[f][p.key] = p.n;
  }
  if (!order.length) throw new TouchStickPlaceError(`${s.at}: the words name no place of families (<families>)`);

  // the mode's word is a word of the setting's own row
  const setting = st.words, sv = settings[setting], sp = settingsProv[setting];
  const modeName = names[marks.indexOf('<mode>')];
  if (!modeName) throw new TouchStickPlaceError(`${s.at}: the words name no place of the mode's word (<mode>)`);
  if (!sv || sv.kind !== 'word' || !sp) throw new TouchStickPlaceError(`${st.at}: ${setting} is no setting of the data that holds a word`);
  if (!Object.values(sp.columns ?? {}).some((c) => String(c).includes('`' + value[modeName] + '`'))) throw new TouchStickPlaceError(`${md.file}:${line}: the sentence opens with \`${value[modeName]}\`; the row of ${setting} (${sp.file}:${sp.line}) names no such word`);

  // the line's own sum: the place from the bottom is the margin under the largest ring and half that ring
  for (const n of SUM) if (typeof value[n] !== 'number') throw new TouchStickPlaceError(`${s.at}: the names must hold ${SUM.join(', ')}`);
  const [fromBottom, margin, ring] = SUM.map((n) => value[n]);
  if (fromBottom !== margin + ring / 2) throw new TouchStickPlaceError(`${md.file}:${line}: the line's own sum does not hold: ${fromBottom} pt is not ${margin} pt of margin under a ring ${ring} pt across`);
  // the largest ring is the largest size of the stick, across, in whole pt
  const sizes = Object.entries(stickSize?.sizes ?? {});
  if (!sizes.length) throw new TouchStickPlaceError(`view touchStickPlace: views.touchStickSize holds no size`);
  const [largestSize, largest] = sizes.reduce((a, b) => (b[1].radius_pt > a[1].radius_pt ? b : a));
  if (Math.round(largest.radius_pt + largest.radius_pt) !== ring) throw new TouchStickPlaceError(`${md.file}:${line}: the largest ring is ${ring} pt across; the largest size of the stick (${largestSize}, ${stickSizeProv.file}:${stickSizeProv.line}) is ${largest.radius_pt} pt in radius`);

  // the unit: the word that follows every figure of the sentence, the same after each
  const units = new Set(s.words.split(MARK).slice(1).filter((_, i) => marks[i] === '<n>').map((tail) => /^ ([a-z]+)\b/.exec(tail)?.[1] ?? ''));
  if (units.size !== 1 || units.has('')) throw new TouchStickPlaceError(`${s.at}: the figures of the sentence are not followed by one unit (${[...units].join(', ') || 'none'})`);
  // what the sentence holds beside its numbers: a row "holds" names it, gives the words that say so and says yes or no
  const hm = /^([A-Za-z][A-Za-z0-9]*): (yes|no)$/.exec(holds.names);
  if (!hm) throw new TouchStickPlaceError(`${holds.at}: the names must be "<name>: yes" or "<name>: no"`);
  if (!m[0].includes(holds.words)) throw new TouchStickPlaceError(`${md.file}:${line}: the sentence no longer says "${holds.words}" (${holds.at})`);
  if (hm[1] in value) throw new TouchStickPlaceError(`${holds.at}: the name ${hm[1]} stands twice`);
  Object.assign(value, { ofSetting: setting, unit: [...units][0], largestSize, families: order, across, [hm[1]]: YES_NO[hm[2]], raw: m[0], readFromProse: true });
  named[hm[1]] = { words: holds.words };
  const provenance = {
    file: md.file, line, where: where.path,
    how: `the one sentence of the ruling ${ruling}, standing once in the file: figures at <n>, the mode's word in code marks at <mode>, window families at <families>; the names are the row's of the where table (${s.at})`,
    names: named, setting: { name: setting, file: sp.file, line: sp.line }, largestSize: { file: stickSizeProv.file, line: stickSizeProv.line },
  };
  return { value, provenance, counts: { numbers: marks.filter((k) => k === '<n>').length, families: order.length } };
}
