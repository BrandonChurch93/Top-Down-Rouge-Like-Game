// The most times one body begins a flash in a second, by the word of the player's flashing
// (views.hitFlashMostPerS). The lead's order of Dec 4, 2026, 1:09 PM MT, on the ruling "WITH FLASHING ON A BODY
// BEGINS A FLASH AT MOST THREE TIMES IN ANY ONE SECOND; with Flashing reduced once a second, as picked; with
// Flashing off never" (BUILD-55, point 4 (i)): the scene read the plan's measure from a cell of the plan's table;
// here it has a name of the data.
// pipeline/hit-flash-most.where.tsv names the setting and, for each word of it, where its count is read: a
// number of the plan's words that the data already holds by name (views.prose, a row of pipeline/views.where.tsv),
// or none, by the plan's own words for that word of the setting. No number is typed here or there. The build
// stops by name when the setting holds no word, when the table's words are not the words the setting's own row
// gives in code marks, each once, when a number's name is gone from the plan's words or holds no one number, or
// when the plan no longer says of a word, on a line of the setting's own, what the table says it says.
import { parseTsv } from './util.mjs';

export class HitFlashMostError extends Error {}

const HEADER = 'what\thow\tof\twhy';
const SETTING = 'setting';
// how a word's count is read: the number of the plan's words of that name, or none begins (the plan's words say so)
const HOWS = ['number', 'none'];
const NONE = 0;

/**
 * @param where { path, text } of pipeline/hit-flash-most.where.tsv
 * @param settings the settings of the data; settingsProv their provenance
 * @param prose views.prose; proseProv its provenance by name (provenance/views.json, prose.values)
 * @param linesOf the lines of a file of the plan, by its path
 */
export function readHitFlashMost(where, settings, settingsProv, prose, proseProv, linesOf) {
  const { header, rows } = parseTsv(where.text);
  if (header.join('\t') !== HEADER) throw new HitFlashMostError(`${where.path}: the header must be ${HEADER.split('\t').join(', ')}`);
  for (const r of rows) if (r.cells.length !== header.length || r.cells.some((c) => !c)) throw new HitFlashMostError(`${where.path}:${r.line}: a row needs ${header.join(', ')}`);
  const st = rows.filter((r) => r.cells[0] === SETTING);
  if (st.length !== 1) throw new HitFlashMostError(`${where.path}: ${st.length} rows of "${SETTING}"; one is needed`);
  const setting = st[0].cells[2], sv = settings[setting], sp = settingsProv[setting];
  if (!sv || sv.kind !== 'word' || typeof sv.value !== 'string' || !sp) throw new HitFlashMostError(`${where.path}:${st[0].line}: ${setting} is no setting of the data that holds a word`);
  // the words of the setting: what its own row gives in code marks, and the lines of the plan that carry the setting
  const own = [{ file: sp.file, line: sp.line }, ...(sp.also ?? []).map((a) => ({ file: a.file, line: a.line }))];
  const ownRow = linesOf(sp.file)[sp.line - 1] ?? '';
  const words = [...new Set([...ownRow.matchAll(/`([a-z_]+)`/g)].map((m) => m[1]).filter((w) => w !== setting))];
  if (!words.includes(sv.value)) throw new HitFlashMostError(`${sp.file}:${sp.line}: the row of ${setting} does not give its start "${sv.value}" in code marks`);

  const perS = {}, order = [], record = {};
  let numbers = 0, none = 0;
  for (const r of rows) {
    if (r.cells[0] === SETTING) continue;
    const [word, how, of] = r.cells, at = `${where.path}:${r.line}`;
    if (!words.includes(word)) throw new HitFlashMostError(`${at}: "${word}" is no word of the setting ${setting} (${sp.file}:${sp.line} gives ${words.join(', ')})`);
    if (word in perS) throw new HitFlashMostError(`${at}: the word ${word} stands twice`);
    if (!HOWS.includes(how)) throw new HitFlashMostError(`${at}: "${how}" is none of ${HOWS.join(', ')}`);
    if (how === 'number') {
      const v = prose?.[of], p = proseProv?.[of];
      if (!v || !p) throw new HitFlashMostError(`${at}: no number of the plan's words has the name ${of} (pipeline/views.where.tsv)`);
      if (typeof v.value !== 'number' || !Number.isFinite(v.value)) throw new HitFlashMostError(`${at}: ${of} holds no one number (${p.file}:${p.line})`);
      if (v.value < NONE) throw new HitFlashMostError(`${at}: ${of} = ${v.value} is under 0; a count in a second is 0 or more (${p.file}:${p.line})`);
      perS[word] = v.value;
      record[word] = { file: p.file, line: p.line, prose: of, how: `the number of the plan's words named ${of}: ${p.how}` };
      numbers++;
    } else {
      if (/\d/.test(of)) throw new HitFlashMostError(`${at}: the words hold a figure; none is read from the plan's words, a number from a name`);
      const said = '`' + word + '` ' + of;
      const hits = own.filter((o) => (linesOf(o.file)[o.line - 1] ?? '').includes(said));
      if (hits.length !== 1) throw new HitFlashMostError(`${at}: the plan no longer says "${said}" on one line of the setting ${setting} (${own.map((o) => `${o.file}:${o.line}`).join(', ')}): ${hits.length} lines say so`);
      perS[word] = NONE;
      record[word] = { file: hits[0].file, line: hits[0].line, words: of, how: `none: the plan's words "${said}" on a line of the setting's own` };
      none++;
    }
    order.push(word);
  }
  for (const w of words) if (!(w in perS)) throw new HitFlashMostError(`${where.path}: the word ${w} of the setting ${setting} (${sp.file}:${sp.line}) has no row`);

  const value = { ofSetting: setting, order, perS };
  const provenance = {
    // the row of the setting: where its words stand; each word's count has its own file and line under words
    file: sp.file, line: sp.line, where: where.path,
    how: `one count in a second for each word the row of the setting ${setting} gives in code marks: the number of the plan's words the where table names for it, or none where the plan's own words for that word say so`,
    setting: { name: setting, file: sp.file, line: sp.line },
    words: record,
  };
  return { value, provenance, counts: { words: order.length, numbers, none } };
}
