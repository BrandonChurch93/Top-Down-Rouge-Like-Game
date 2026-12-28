// The data test: data equals plan plus pipeline/OVERRIDES.tsv.
// It does not use the builder's readers. For every value of the made data it opens the plan file at the
// line the provenance names and requires the setting's name and the plan's own text of the value to stand
// on that line. A setting with a line in the overrides file must hold the new value, and the plan line must
// still hold the value the override was written against.
import fs from 'node:fs';
import path from 'node:path';
import { sourcePath } from './source-path.mjs';

// The numbers of the language from one to twelve, as words (a setting the plan writes as a word). Its own list:
// this file uses none of the builder's.
const WORD_NUMBERS = Object.fromEntries(['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'].map((w, i) => [w, i]));
// "a" counts one of a unit where the plan writes "once a second" (one second).
WORD_NUMBERS.a = WORD_NUMBERS.one;

export function verifyData(dataDir, root, overridesFile) {
  const load = (n) => JSON.parse(fs.readFileSync(path.join(dataDir, n), 'utf8'));
  const cache = new Map();
  const lineOf = (file, line) => {
    if (!cache.has(file)) cache.set(file, fs.readFileSync(path.join(root, sourcePath(file)), 'utf8').split('\n'));
    return cache.get(file)[line - 1];
  };
  const differ = [];
  const settings = load('settings.json');
  const prov = load('provenance/settings.json');
  const overrides = new Map();
  const tsv = fs.readFileSync(overridesFile, 'utf8').split('\n').filter((l) => l !== '');
  for (const l of tsv.slice(1)) {
    const c = l.split('\t');
    overrides.set(c[0], { file: c[1], line: Number(c[2]), plan: c[3], next: c[4] });
  }
  let read = 0, proseSettings = 0;
  for (const [name, s] of Object.entries(settings)) {
    read++;
    const p = prov[name];
    if (!p || !p.file || !p.line) { differ.push({ name, why: 'no plan file and line' }); continue; }
    const text = lineOf(p.file, p.line);
    if (p.source === 'prose') {
      // a setting the plan states only in its words: the line must hold the words, and the words the value's own text
      const number = typeof s.raw === 'string' ? s.raw.split(' ')[0] : null;
      const o = overrides.get(name);
      if (text === undefined || !p.words || !text.includes(p.words)) differ.push({ name, why: `${p.file}:${p.line} does not hold the plan's words the setting was read from` });
      else if (o) {
        // it has a line of the overrides: the words hold the plan's value the line was written against, and the data the new one
        if (o.file !== p.file || o.line !== p.line || !p.words.includes(o.plan)) differ.push({ name, why: `the override was written against ${o.file}:${o.line} = ${o.plan}; the plan's words there do not hold that` });
        else if (s.raw !== o.next || s.overridden !== true) differ.push({ name, why: `the data holds ${s.raw}, the override says ${o.next}` });
      } else if (s.overridden) differ.push({ name, why: 'the data holds a changed value of the plan\'s words and the overrides have no line for it' });
      else if (s.kind === 'colour') {
        // a colour of the plan's words: the words hold it as the plan writes it
        if (typeof s.raw !== 'string' || s.value !== s.raw || !p.words.includes(s.raw)) differ.push({ name, why: `the words of ${p.file}:${p.line} do not hold the colour ${JSON.stringify(s.raw)}` });
      } else if (p.namedValue !== undefined) {
        // a named value of the plan in a word (a damage class): the words hold the word, and the word in small letters is a setting
        if (s.kind !== 'word' || typeof s.raw !== 'string' || s.value !== s.raw || !p.words.includes(s.raw) || s.raw.toLowerCase() !== p.namedValue || !Object.hasOwn(settings, p.namedValue)) differ.push({ name, why: `the words of ${p.file}:${p.line} do not hold the value ${JSON.stringify(s.raw)} as a named value of the plan` });
      } else if (p.aValueALand) {
        // a value a land: the words hold the value's own text, every land's code of that text has a number in the data,
        // and each number is the one the text writes before " on " ahead of that code (read here anew, not by the reader)
        const raw = typeof s.raw === 'string' ? s.raw : '', value = s.kind === 'map' && s.value && typeof s.value === 'object' ? s.value : {};
        const codes = raw.match(/[A-Z]+\d+/g) ?? [];
        const numberBefore = (code) => {
          const at = raw.search(new RegExp(`(?<![A-Za-z0-9])${code}(?![0-9])`));
          const said = at < 0 ? [] : [...raw.slice(0, at).matchAll(/(\d+(?:\.\d+)?) on /g)];
          return said.length === 0 ? null : Number(said[said.length - 1][1]);
        };
        if (raw === '' || !p.words.includes(raw) || codes.length === 0 || new Set(codes).size !== codes.length || Object.keys(value).length !== codes.length || codes.some((c) => !Object.hasOwn(value, c) || value[c] !== numberBefore(c))) differ.push({ name, why: `the words of ${p.file}:${p.line} do not hold the value a land ${JSON.stringify(s.raw)} as the data has it` });
      } else if (p.wordInCodeMarks) {
        // a word the plan writes in the code marks of its own setting: the words are that code mark, name and value
        if (s.kind !== 'word' || typeof s.raw !== 'string' || s.value !== s.raw || p.words !== '`' + name + ' = ' + s.raw + '`') differ.push({ name, why: `the words of ${p.file}:${p.line} are not the code mark of ${name} with the value ${JSON.stringify(s.raw)}` });
      } else if (p.numberInAWord) {
        // the plan writes this number as a word: the words hold the word, and the word is the value's number
        if (number === null || !p.words.includes(number) || WORD_NUMBERS[number.toLowerCase()] !== s.value) differ.push({ name, why: `the words of ${p.file}:${p.line} do not hold the value ${JSON.stringify(s.raw)} as a number in a word` });
      // a share in hundredths bears its sign in the value's text ("8%"): the words hold it with the sign
      } else if (number === null || !p.words.includes(number) || Number((s.unitInValue === '%' ? number.replace(/%$/, '') : number).replace(/,/g, '')) !== s.value) differ.push({ name, why: `the words of ${p.file}:${p.line} do not hold the value ${JSON.stringify(s.raw)}` });
      proseSettings++;
      continue;
    }
    if (text === undefined || !(text.includes('`' + name + '`') || (p.source === 'sentence' && text.includes('`' + name + ' = ' + (typeof s.raw === 'string' ? s.raw : '') + '`')))) { differ.push({ name, why: `${p.file}:${p.line} does not hold the setting's name` }); continue; }
    const raws = typeof s.raw === 'string' ? { '': s.raw } : s.raw;
    for (const [col, raw] of Object.entries(raws)) {
      const o = overrides.get(col ? `${name}#${col}` : name);
      if (o) {
        if (o.file !== p.file || o.line !== p.line || !text.includes(o.plan)) differ.push({ name, why: `the override was written against ${o.file}:${o.line} = ${o.plan}; the plan line does not hold that` });
        else if (raw !== o.next) differ.push({ name, why: `the data holds ${raw}, the override says ${o.next}` });
      } else if (!text.includes(raw)) {
        differ.push({ name, why: `${p.file}:${p.line} does not hold the value ${JSON.stringify(raw)}` });
      }
    }
  }
  // The numbers of the plan's prose that have a line: the view must hold the new value, and the plan line it was
  // read from must still hold the words and, in them, the number the line was written against.
  const prose = load('views.json').prose;
  const proseProv = load('provenance/views.json').prose.values;
  const numberIn = (words, n) => new RegExp(`(?<![0-9.])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![0-9]|\\.[0-9])`).test(words);
  for (const [key, o] of overrides) {
    if (key.split('#')[0] in settings) continue;
    const x = prose[key], p = proseProv[key];
    if (!x || !p) { differ.push({ name: key, why: 'an override names a setting that is not in the data' }); continue; }
    const text = lineOf(p.file, p.line);
    if (o.file !== p.file || o.line !== p.line || text === undefined || !text.includes(p.words) || !numberIn(p.words, o.plan)) differ.push({ name: key, why: `the override was written against ${o.file}:${o.line} = ${o.plan}; the plan line does not hold that` });
    else if (x.value !== Number(o.next) || x.overridden !== true) differ.push({ name: key, why: `the data holds ${x.value}, the override says ${o.next}` });
  }
  for (const [name, x] of Object.entries(prose)) if (x.overridden && !overrides.has(name)) differ.push({ name, why: 'the data holds a changed value of the prose and the overrides have no line for it' });

  const text = load('text.json');
  const textProv = load('provenance/text.json');
  let strings = 0;
  for (const [key, value] of Object.entries(text.strings)) {
    strings++;
    const p = textProv[key];
    const line = p ? lineOf(p.file, p.line) : undefined;
    // A string laid as a marked pick (pipeline/words.picks.tsv) is held against its row: the key, the words, what they fill, the mark.
    if (p?.source === 'pick') {
      const cells = (line ?? '').split('\t');
      if (cells[0] !== key || cells[1] !== value || cells[2] !== p.fills || cells[3] !== p.pick || !String(p.pick).startsWith('PICK: ') || String(p.file).startsWith('game-plan/')) differ.push({ name: key, why: 'the row of the picks does not hold the key, the words, what they fill and the mark' });
      continue;
    }
    // A string a ruling changed (pipeline/WORDS-OVERRIDES.tsv) is the plan plus its row: the plan's line still holds
    // the key and the words the row was written against, and the row holds the key, the plan's place, both words.
    if (p?.overridden) {
      const o = p.overridden;
      const cells = (lineOf(o.overridesFile, o.overridesLine) ?? '').split('\t');
      if (!line || !line.includes('`' + key + '`') || !line.includes('`' + o.plan_words + '`')) differ.push({ name: key, why: `the words were changed against ${p.file}:${p.line} = ${o.plan_words}; the plan line does not hold the key and those words any more` });
      else if (cells[0] !== key || cells[1] !== p.file || cells[2] !== String(p.line) || cells[3] !== o.plan_words || cells[4] !== value || o.new_words !== value || String(o.overridesFile).startsWith('game-plan/')) differ.push({ name: key, why: 'the data holds changed words and the row of the changed words does not hold the key, the plan\'s place, the plan\'s words and the new words' });
      continue;
    }
    if (!line || !line.includes('`' + key + '`') || !line.includes('`' + value + '`')) differ.push({ name: key, why: 'the plan line does not hold the key and the string' });
  }
  // and the other way: every row of the changed words is a string of the data that says the row changed it
  const WORD_OVERRIDES = 'pipeline/WORDS-OVERRIDES.tsv';
  fs.readFileSync(path.join(root, WORD_OVERRIDES), 'utf8').split('\n').forEach((l, i) => {
    if (i === 0 || l === '') return;
    const key = l.split('\t')[0];
    const o = textProv[key]?.overridden;
    if (!o || o.overridesFile !== WORD_OVERRIDES || o.overridesLine !== i + 1) differ.push({ name: key, why: `${WORD_OVERRIDES}:${i + 1} changes the words and the data does not say so` });
  });
  for (const key of Object.keys(text.rankCards)) {
    const p = textProv[key];
    const line = p ? lineOf(p.file, p.line) : undefined;
    if (!line || !line.includes('`' + key + '`')) differ.push({ name: key, why: 'the plan line does not hold the key' });
  }
  const sound = load('sound.json');
  const soundProv = load('provenance/sound.json');
  let soundRows = 0;
  for (const kind of ['cues', 'music']) {
    for (const [id, row] of Object.entries(sound[kind])) {
      soundRows++;
      const p = soundProv[kind][id];
      const cells = p ? (lineOf(p.file, p.line) ?? '').split('\t') : [];
      const cols = soundProv.columns[kind];
      const same = cells[0] === id && cols.every((c, i) => i === 0 || (row[c] === null ? cells[i] === '' : typeof row[c] === 'number' ? Number(cells[i]) === row[c] : cells[i] === row[c]));
      if (!same) differ.push({ name: id, why: 'the plan line does not hold the row' });
    }
  }
  // The tables of their own: every row's plan line must hold the row's name and the plan's text of every cell,
  // a joined part's line its own, a stage's line its name and words, and every text key must be a string.
  const tables = load('tables.json').tables;
  const tablesProv = load('provenance/tables.json');
  let tableRows = 0;
  for (const [tname, t] of Object.entries(tables)) {
    const p = tablesProv[tname];
    const hold = (id, line, name, cells, file) => {
      const l = lineOf(file, line);
      if (l === undefined || !l.includes(name)) { differ.push({ name: `${tname}.${id}`, why: `${file}:${line} does not hold the row's name` }); return; }
      for (const [col, c] of Object.entries(cells)) if (!l.includes(c.raw)) differ.push({ name: `${tname}.${id}`, why: `${file}:${line} does not hold the cell "${col}"` });
    };
    for (const id of t.order) {
      tableRows++;
      const row = t.rows[id];
      if (!row || !p?.lines?.[id]) { differ.push({ name: `${tname}.${id}`, why: 'no row or no plan line' }); continue; }
      hold(id, p.lines[id], row.name, row.cells, p.file);
      for (const st of row.stages ?? []) { const l = lineOf(p.file, p.lines[id]) ?? ''; if (!l.includes(`${st.name}: ${st.words}`)) differ.push({ name: `${tname}.${st.id}`, why: `${p.file}:${p.lines[id]} does not hold the stage` }); }
      for (const [part, x] of Object.entries(row.parts ?? {})) { const q = p.parts?.[part]; if (!q?.lines?.[id]) differ.push({ name: `${tname}.${id}`, why: `no plan line of the part ${part}` }); else hold(id, q.lines[id], x.name, x.cells, q.file); }
      for (const k of [...(row.textKeys ?? []), ...(row.stages ?? []).flatMap((st) => st.textKeys)]) if (!Object.hasOwn(text.strings, k)) differ.push({ name: `${tname}.${id}`, why: `the text file holds no key ${k}` });
    }
  }
  return { read, proseSettings, tableRows, strings, soundRows, differ, overrideRows: overrides.size };
}
