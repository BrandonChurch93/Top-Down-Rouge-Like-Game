// The data test: data equals plan plus pipeline/OVERRIDES.tsv.
// It does not use the builder's readers. For every value of the made data it opens the plan file at the
// line the provenance names and requires the setting's name and the plan's own text of the value to stand
// on that line. A setting with a line in the overrides file must hold the new value, and the plan line must
// still hold the value the override was written against.
import fs from 'node:fs';
import path from 'node:path';

export function verifyData(dataDir, root, overridesFile) {
  const load = (n) => JSON.parse(fs.readFileSync(path.join(dataDir, n), 'utf8'));
  const cache = new Map();
  const lineOf = (file, line) => {
    if (!cache.has(file)) cache.set(file, fs.readFileSync(path.join(root, file), 'utf8').split('\n'));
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
  let read = 0;
  for (const [name, s] of Object.entries(settings)) {
    read++;
    const p = prov[name];
    if (!p || !p.file || !p.line) { differ.push({ name, why: 'no plan file and line' }); continue; }
    const text = lineOf(p.file, p.line);
    if (text === undefined || !text.includes('`' + name + '`')) { differ.push({ name, why: `${p.file}:${p.line} does not hold the setting's name` }); continue; }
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
    if (!line || !line.includes('`' + key + '`') || !line.includes('`' + value + '`')) differ.push({ name: key, why: 'the plan line does not hold the key and the string' });
  }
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
  return { read, strings, soundRows, differ, overrideRows: overrides.size };
}
