// Finds every setting of the plan: the rows of its setting tables, and the settings a sentence states
// as `name` = value. Every occurrence keeps its plan file and line. One occurrence is the owner; the rest
// are kept beside it. Nothing here names a setting of the game: the names come from the plan.
import { parseValue, splitTop, leadingNumber } from './value.mjs';
import { cmp } from './util.mjs';

const NAME = /^[A-Za-z][A-Za-z0-9_]*(?:\.[A-Za-z0-9_]+)*$/;
const NAME_COLS = [/^Setting name$/, /^Key$/, /^Setting$/, /^Setting \/ relic$/, /^Spill setting$/];
const VALUE_COL = /^(Start value|Value|Default|Count per spill)$/;
const RANK_COL = /^(Rank|Land) \d+$/;
const UNIT_COL = /^(Unit|Unit and effect)$/;
// A row that says its value is another file's: a mirror, not the owner.
const MIRROR = /Mirror: |mirrored here|(^|\| )Owner |no value here|; no value here/;
// The same with the value itself in code marks, where it is one plain number: `name` = `1`.
const INLINE_CODE = /`([A-Za-z][A-Za-z0-9_]*(?:\.[A-Za-z0-9_]+)*)` = `([+-]?\d+(?:,\d{3})*(?:\.\d+)?)`/g;
// And with the name and the value in one pair of code marks: `name = 5.0 s`. A name of one small word (`x`,
// `scale`) is a coordinate or a measure of a picture there, not a setting: the name must hold "_", "." or a capital.
const INLINE_ONE = /`([A-Za-z][A-Za-z0-9_]*(?:\.[A-Za-z0-9_]+)*) = ([+-]?\d+(?:,\d{3})*(?:\.\d+)?(?:%| ?(?:L\/s|L|s|HP|deg|x|ms|px|pt))?)`/g;
const INLINE = /`([A-Za-z][A-Za-z0-9_]*(?:\.[A-Za-z0-9_]+)*)` = (\(([^()`]+)\)|[+-]?\d+(?:,\d{3})*(?:\.\d+)?(?:\/\d+)?(?:%| ?(?:L\/s|L|s|HP|deg|x|ms|px|pt)(?![A-Za-z0-9_]))?)/g;

function settingTableShape(header) {
  if (!/^Setting( \/ relic)?$|^Spill setting$/.test(header[0]) && !header.some((h) => /^Setting name$/.test(h))) return null;
  let nameCol = -1;
  for (const re of NAME_COLS) {
    const at = header.findIndex((h) => re.test(h));
    if (at >= 0 && !(re.source === '^Key$' && !header.some((h) => /^Default$/.test(h)))) { nameCol = at; break; }
  }
  if (nameCol < 0) return null;
  const unitCol = header.findIndex((h) => UNIT_COL.test(h));
  const valueCol = header.findIndex((h, i) => i !== nameCol && VALUE_COL.test(h));
  if (valueCol >= 0) return { mode: 'scalar', nameCol, valueCol, unitCol };
  const cols = header.map((h, i) => (RANK_COL.test(h) ? i : -1)).filter((i) => i >= 0);
  if (cols.length) return { mode: 'columns', nameCol, cols, unitCol };
  return { mode: 'none', nameCol };
}

/** The names at the head of a name cell: `a`, `b` (note)  |  `label`: `a`, `b`  |  `a` / Words */
function readNames(cell) {
  let rest = cell;
  const names = [];
  const label = /^`([^`]+)`: (?=`)/.exec(rest);
  let labelName = null;
  if (label) { labelName = label[1]; rest = rest.slice(label[0].length); }
  for (;;) {
    const m = /^`([^`]+)`/.exec(rest);
    if (!m) break;
    names.push(m[1]);
    rest = rest.slice(m[0].length);
    const sep = /^, (?=`)/.exec(rest);
    if (!sep) break;
    rest = rest.slice(sep[0].length);
  }
  return { names, note: rest.trim(), label: labelName };
}

export function readSettingOccurrences(files) {
  const occurrences = [];
  const skipped = []; // rows of a setting table that name no setting, and name cells that hold a pattern
  const tablesRead = [];
  for (const { path, md } of files) {
    for (const table of md.tables) {
      const shape = settingTableShape(table.header);
      if (!shape) continue;
      if (shape.mode === 'none') {
        skipped.push({ file: path, line: table.line, why: 'a setting table with no value column this reader knows', text: table.header.join(' | ') });
        continue;
      }
      let count = 0;
      for (const row of table.rows) {
        const nameCell = row.cells[shape.nameCol] ?? '';
        const { names, note, label } = readNames(nameCell);
        if (!names.length) {
          skipped.push({ file: path, line: row.line, why: 'the row names no setting in code marks', text: nameCell });
          continue;
        }
        const bad = names.filter((n) => !NAME.test(n));
        if (bad.length) {
          skipped.push({ file: path, line: row.line, why: 'the name is a pattern, not one setting', text: nameCell });
          continue;
        }
        const mirror = MIRROR.test(row.text);
        const owns = /This file owns it/.test(row.text);
        const unit = shape.unitCol >= 0 ? (row.cells[shape.unitCol] ?? '') : undefined;
        const others = {};
        table.header.forEach((h, i) => {
          if (i !== shape.nameCol && i !== shape.valueCol && !(shape.cols ?? []).includes(i) && row.cells[i]) others[h] = row.cells[i];
        });
        const common = { file: path, line: row.line, source: 'table', tableLine: table.line, section: table.section, mirror, owns, nameNote: note || undefined, label: label || undefined, columns: others };
        if (shape.mode === 'columns') {
          const value = {}, raw = {}, parsedCols = {};
          let parsed = true;
          for (const c of shape.cols) {
            const v = parseValue(row.cells[c] ?? '');
            raw[table.header[c]] = v.raw;
            value[table.header[c]] = v.parsed ? v.value : null;
            parsedCols[table.header[c]] = v;
            if (!v.parsed) parsed = false;
          }
          for (const name of names) {
            occurrences.push({ ...common, name, entry: { kind: 'columns', value, raw, parsed, ...(unit ? { unit } : {}) } });
            count++;
          }
          continue;
        }
        const rawCell = row.cells[shape.valueCol] ?? '';
        let items = [rawCell];
        if (names.length > 1) {
          const byComma = splitTop(rawCell, ', ');
          const bySemi = splitTop(rawCell, '; ');
          if (byComma.length === names.length) items = byComma;
          else if (bySemi.length === names.length) items = bySemi;
          else items = null;
        }
        names.forEach((name, i) => {
          let entry;
          if (items === null) {
            entry = { kind: 'text', raw: rawCell, value: null, parsed: false, groupOf: names, why: `the row names ${names.length} settings and its value cell does not cut into ${names.length} values` };
          } else {
            entry = parseValue(items[i]);
            if (names.length > 1) entry.cell = rawCell;
          }
          if (unit) entry.unit = unit;
          // The table's own Unit column says the value is words: the words are the value.
          if (entry.kind === 'text' && !entry.groupOf && /^(rule|enum)$/.test(unit ?? '')) {
            entry = { raw: entry.raw, kind: 'words', value: entry.raw, parsed: true, unit };
          }
          occurrences.push({ ...common, name, entry });
          count++;
        });
      }
      tablesRead.push({ file: path, line: table.line, section: table.section, header: table.header, mode: shape.mode, settings: count });
    }
    // Settings stated in a sentence or inside a table cell: `name` = value.
    md.lines.forEach((text, i) => {
      for (const re of [INLINE, INLINE_CODE, INLINE_ONE]) {
        for (const m of text.matchAll(re)) {
          if (re === INLINE_ONE && !/[_.A-Z]/.test(m[1])) continue;
          const entry = parseValue(m[2]);
          occurrences.push({ file: path, line: i + 1, source: 'sentence', mirror: false, owns: false, name: m[1], entry, ...(re === INLINE_ONE ? { inOneMark: true } : {}) });
        }
      }
    });
  }
  // A name the plan states in another way too (a row, a sentence with the name in its own marks) keeps those
  // places only: the form in one pair of marks gives a setting where it is the plan's one way of stating it.
  const elsewhere = new Set(occurrences.filter((o) => !o.inOneMark).map((o) => o.name));
  return { occurrences: occurrences.filter((o) => !(o.inOneMark && elsewhere.has(o.name))).map(({ inOneMark, ...o }) => o), skipped, tablesRead };
}

const sameValue = (a, b) => {
  if (a.kind === 'columns' && b.kind === 'list') return JSON.stringify(Object.values(a.value)) === JSON.stringify(b.value);
  if (b.kind === 'columns' && a.kind === 'list') return sameValue(b, a);
  if (a.kind === 'columns' || b.kind === 'columns') return JSON.stringify(a.value) === JSON.stringify(b.value);
  const la = a.parsed ? JSON.stringify(a.value) : null, lb = b.parsed ? JSON.stringify(b.value) : null;
  if (la !== null && la === lb) return true;
  const na = typeof a.raw === 'string' ? leadingNumber(a.raw) : null, nb = typeof b.raw === 'string' ? leadingNumber(b.raw) : null;
  return na !== null && na === nb && (a.kind !== 'list' && b.kind !== 'list');
};

/**
 * One owner for each setting name. The order of trust, written down so that nothing is guessed:
 *   1. a row of a setting table that is not a mirror and parses (a row that says "This file owns it" first);
 *   2. a sentence that states `name` = value, when every such sentence of the plan gives the same value;
 *   3. a mirror row that parses;  4. a row that does not parse (its text is kept; it is on the not parsed list).
 * Inside one step the first in plan order wins (file path, then line). Every other occurrence is kept in the
 * provenance. Where two parsed occurrences give different values, the setting is on the "differ inside the plan" list.
 */
export function chooseOwners(occurrences) {
  const byName = new Map();
  for (const o of occurrences) {
    if (!byName.has(o.name)) byName.set(o.name, []);
    byName.get(o.name).push(o);
  }
  const settings = {}, provenance = {}, disagreements = [];
  for (const name of [...byName.keys()].sort(cmp)) {
    const all = byName.get(name).slice().sort((a, b) => cmp(a.file, b.file) || a.line - b.line);
    const rows = all.filter((o) => o.source === 'table');
    const sentences = all.filter((o) => o.source === 'sentence' && o.entry.parsed);
    const sentencesAgree = sentences.length > 0 && sentences.every((s) => sameValue(s.entry, sentences[0].entry));
    const steps = [
      rows.filter((o) => !o.mirror && o.entry.parsed && o.owns),
      rows.filter((o) => !o.mirror && o.entry.parsed),
      sentencesAgree ? sentences : [],
      rows.filter((o) => o.mirror && o.entry.parsed),
      rows.filter((o) => !o.mirror),
      rows,
    ];
    const pick = steps.find((s) => s.length);
    if (!pick) continue; // only sentences that disagree: reported below, never a setting by guess
    const owner = pick[0];
    const stepNo = steps.indexOf(pick);
    const entry = { ...owner.entry };
    settings[name] = entry;
    const also = all.filter((o) => o !== owner).map((o) => ({ file: o.file, line: o.line, source: o.source, mirror: o.mirror || undefined, raw: o.entry.raw }));
    provenance[name] = {
      file: owner.file, line: owner.line, source: owner.source,
      ...(owner.section ? { section: owner.section } : {}),
      ...(owner.tableLine ? { tableLine: owner.tableLine } : {}),
      ...(owner.nameNote ? { nameNote: owner.nameNote } : {}),
      ...(owner.label ? { label: owner.label } : {}),
      ...(owner.columns && Object.keys(owner.columns).length ? { columns: owner.columns } : {}),
      ownerBy: ['a row that says it owns the setting', 'a setting row that is not a mirror', 'sentences that agree', 'a mirror row', 'a row that does not parse', 'a mirror row that does not parse'][stepNo],
      ...(also.length ? { also } : {}),
    };
    // Two occurrences are compared only when both parse and are of one kind (or a row of columns beside a list).
    const comparable = (o) => o !== owner && o.entry.parsed && owner.entry.parsed
      && (owner.source === 'sentence' || o.source === 'table')
      && (o.entry.kind === owner.entry.kind || (o.entry.kind === 'list' && owner.entry.kind === 'columns') || (o.entry.kind === 'columns' && owner.entry.kind === 'list'))
      && !(o.entry.unitInValue || owner.entry.unitInValue) ;
    const differing = all.filter(comparable).filter((o) => !sameValue(o.entry, owner.entry));
    if (differing.length) {
      disagreements.push({ name, owner: { file: owner.file, line: owner.line, raw: owner.entry.raw }, others: differing.map((o) => ({ file: o.file, line: o.line, source: o.source, mirror: o.mirror || undefined, raw: o.entry.raw })) });
    }
  }
  const sentenceOnlyDisagree = [];
  for (const [name, all] of byName) {
    if (!settings[name]) sentenceOnlyDisagree.push({ name, at: all.map((o) => ({ file: o.file, line: o.line, raw: o.entry.raw })) });
  }
  sentenceOnlyDisagree.sort((a, b) => cmp(a.name, b.name));
  return { settings, provenance, disagreements, sentenceOnlyDisagree };
}
