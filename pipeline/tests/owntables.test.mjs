// The tables of their own and the settings of the plan's words: each against the plan's own lines, read here
// without the builder's reader, and each stopping by name when the plan no longer reads so. No value of the
// game is typed here: every expected one is read from the plan's text or from the catalogue of the data.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, CONFIG, loadData, recordText } from './helpers.mjs';
import { parseMd } from '../lib/md.mjs';
import { readOwnTables, TableError, slugOf } from '../lib/owntables.mjs';
import { readProseSettings, ProseSettingError } from '../lib/prosesettings.mjs';
import { NUMBER_WORDS } from '../lib/views.mjs';
import { readSettingOccurrences } from '../lib/settings.mjs';

const planDir = path.dirname(CONFIG.plan.door);
const tables = loadData('tables.json');
const prov = loadData('provenance/tables.json');
const settings = loadData('settings.json');
const settingsProv = loadData('provenance/settings.json');
const text = loadData('text.json');
const catalogue = loadData('catalogue.json');
const wherePath = 'pipeline/tables.where.tsv';
const whereText = fs.readFileSync(path.join(ROOT, wherePath), 'utf8');
const line = (file, n) => recordText(file).split('\n')[n - 1];
const cellsOf = (l) => l.replace(/^\|/, '').replace(/\|\s*$/, '').split(/(?<!\\)\|/).map((c) => c.trim());
const byPath = () => new Map(fs.readdirSync(path.join(ROOT, planDir)).filter((f) => f.endsWith('.md')).map((f) => [`${planDir}/${f}`, parseMd(recordText(`${planDir}/${f}`))]));
const run = (plan = byPath(), where = whereText, strings = text.strings) => readOwnTables(plan, planDir, settings, strings, { path: wherePath, text: where });

test('own tables: the made file is what the reader makes, and every table the where file names is there with its rows in the plan\'s order', () => {
  const made = run();
  assert.deepEqual(JSON.parse(JSON.stringify(made.values)), tables);
  assert.deepEqual(JSON.parse(JSON.stringify(made.provenance)), prov);
  const named = [...new Set(whereText.trimEnd().split('\n').slice(1).map((l) => l.split('\t')[0]))];
  assert.deepEqual(tables.order, named);
  for (const name of tables.order) {
    const t = tables.tables[name], p = prov[name];
    assert.ok(t.order.length > 0, name);
    assert.deepEqual(Object.keys(t.rows).sort(), [...t.order].sort(), name);
    const at = t.order.map((id) => p.lines[id]);
    assert.deepEqual(at, [...at].sort((a, b) => a - b), `${name}: the rows stand in the plan's order`);
  }
});

test('own tables: every row is the plan\'s line: its first cell is the row\'s name and every other cell is the plan\'s own text under the header\'s word', () => {
  let rows = 0;
  for (const name of tables.order) {
    const t = tables.tables[name], p = prov[name];
    const check = (id, file, n, header, rowName, cells, stages) => {
      const got = cellsOf(line(file, n));
      assert.equal(got[0].replace(/^`([^`]*)`$/, '$1'), rowName, `${name}.${id}: ${file}:${n}`);
      for (const [col, c] of Object.entries(cells)) assert.equal(got[header.indexOf(col)], c.raw, `${name}.${id}: ${col}`);
      for (const st of stages ?? []) assert.equal(got[header.indexOf(`Stage ${st.stage}`)], `${st.name}: ${st.words}`, `${name}.${st.id}`);
      rows++;
    };
    // the header of the made table is the plan's header line
    for (const h of p.headerLines) assert.deepEqual(cellsOf(line(p.file, h)), t.header, name);
    for (const id of t.order) {
      const row = t.rows[id];
      check(id, p.file, p.lines[id], t.header, row.name, row.cells, row.stages);
      for (const [part, x] of Object.entries(row.parts ?? {})) check(id, p.parts[part].file, p.parts[part].lines[id], t.parts[part].header, x.name, x.cells);
      // a setting the row lists stands on one of its lines in code marks, and is a setting of the data
      const lines = [line(p.file, p.lines[id]), ...Object.keys(row.parts ?? {}).map((part) => line(p.parts[part].file, p.parts[part].lines[id]))].join('\n');
      for (const s of row.settings) { assert.ok(lines.includes('`' + s + '`'), `${name}.${id}: ${s}`); assert.ok(Object.hasOwn(settings, s), s); }
      for (const k of [...(row.textKeys ?? []), ...(row.stages ?? []).flatMap((st) => st.textKeys)]) assert.equal(typeof text.strings[k], 'string', k);
    }
    // every row of the plan's table is in the data: a row with an id, or one of the other rows
    for (const h of p.headerLines) {
      let n = h + 2, count = 0;
      const src = recordText(p.file).split('\n');
      while (src[n - 1]?.startsWith('|')) { count++; n++; }
      const mine = [...Object.values(p.lines), ...(p.otherLines ?? [])].filter((x) => x > h && x < n).length;
      const only = whereText.split('\n').map((l) => l.split('\t')).find((c) => c[0] === name && c[1] === 'rows')[6];
      if (!only) assert.equal(mine, count, `${name}: every row of the table at ${p.file}:${h}`);
      else assert.equal(mine, src.slice(h + 1, n - 1).filter((l) => cellsOf(l)[0].startsWith(only)).length, name);
    }
  }
  assert.equal(rows, tables.order.reduce((n, name) => n + tables.tables[name].order.length + Object.keys(tables.tables[name].parts ?? {}).length * tables.tables[name].order.length, 0));
});

test('own tables: the ids are the plan\'s own where it gives them: the store, the stable and the achievements are the catalogue\'s groups, the stage ids are the text file\'s card keys with the plan\'s names', () => {
  const groups = catalogue.groups;
  const storeGroups = Object.keys(groups).filter((g) => g.startsWith('Store and Outfitter / '));
  assert.ok(storeGroups.length > 0);
  let unpriced = 0;
  assert.deepEqual([...tables.tables.store.order].sort(), storeGroups.flatMap((g) => groups[g].order).sort());
  assert.deepEqual(tables.tables.store.groups.map((g) => `Store and Outfitter / ${g}`).sort(), storeGroups.sort());
  for (const id of tables.tables.store.order) {
    const row = tables.tables.store.rows[id], item = groups[`Store and Outfitter / ${row.group}`].items[id];
    assert.ok(item, id);
    assert.equal(row.cells['Price (gold)'].raw, item['Price (gold)'].raw, id);
    // a price is one number, or the row is the reward of an achievement and has none
    if (row.cells['Price (gold)'].kind !== 'number') {
      const ach = tables.tables.achievements;
      assert.ok(ach.order.some((a) => ach.rows[a].cells['Reward ID'].raw === id && row.cells['Opened by'].raw === a), `${id}: no price and no achievement gives it`);
      unpriced++;
    }
  }
  assert.equal(unpriced, tables.tables.achievements.order.length);
  assert.deepEqual(tables.tables.mounts.order, groups.Stable.order);
  assert.deepEqual(tables.tables.achievements.order, groups.Achievements.order);
  for (const id of tables.tables.mutations.order) {
    for (const st of tables.tables.mutations.rows[id].stages) {
      assert.equal(st.id, `mutation_${id}_${slugOf(st.name)}`);
      assert.equal(text.strings[`card.mutation.${st.id}.name`], st.name, st.id);
    }
  }
  // every mutation card of the text file is a stage of the table
  const cards = Object.keys(text.strings).filter((k) => /^card\.mutation\.mutation_[a-z_]+\.name$/.test(k)).map((k) => k.split('.')[2]).sort();
  assert.deepEqual(tables.tables.mutations.order.flatMap((id) => tables.tables.mutations.rows[id].stages.map((s) => s.id)).sort(), cards);
  // every lesson is a string of the text file under the keys the table's rows open with, and no such key is left out
  const only = whereText.split('\n').map((l) => l.split('\t')).find((c) => c[0] === 'lessons')[6].replace(/`/g, '');
  assert.deepEqual([...tables.tables.lessons.order].sort(), Object.keys(text.strings).filter((k) => k.startsWith(only)).sort());
  // the upgrades and the single purchases are settings of the data by the same names
  for (const name of ['upgrades', 'upgradeSingles']) for (const id of tables.tables[name].order) assert.ok(Object.hasOwn(settings, id), id);
});

test('own tables: a table that is gone, a row that joins nothing, a row left without its second row, an id twice, a missing text key and a typed number each stop the build by name', () => {
  const rows = whereText.trimEnd().split('\n');
  const swap = (find, change) => rows.map((l) => (find(l.split('\t')) ? change(l.split('\t')).join('\t') : l)).join('\n') + '\n';
  // the heading no longer reads so
  assert.throws(() => run(undefined, swap((c) => c[0] === 'pickups', (c) => { c[3] = `${c[3]} moved`; return c; })), (e) => e instanceof TableError && /0 tables .* one is needed/.test(e.message));
  // a second table loses a row: a row of the first is left without it
  const plan = byPath();
  const sys = `${planDir}/GAME-PLAN-systems.md`, src = recordText(sys).split('\n');
  const mountLine = prov.mounts.parts.systems.lines[tables.tables.mounts.order[0]];
  plan.set(sys, parseMd(src.filter((_, i) => i !== mountLine - 1).join('\n')));
  assert.throws(() => run(plan), (e) => e instanceof TableError && e.message.includes(tables.tables.mounts.order[0]) && /no row in the table/.test(e.message));
  // a row of the second table that names nothing of the first
  const plan2 = byPath();
  plan2.set(sys, parseMd(src.map((l, i) => (i === mountLine - 1 ? l.replace(/^\| [^|]+ \|/, '| Nothing of the stable |') : l)).join('\n')));
  assert.throws(() => run(plan2), (e) => e instanceof TableError && /joins no one row of mounts/.test(e.message));
  // the same row twice
  const plan3 = byPath();
  const cat = `${planDir}/GAME-PLAN-catalogue.md`, csrc = recordText(cat).split('\n'), first = prov.achievements.lines[tables.tables.achievements.order[0]];
  plan3.set(cat, parseMd([...csrc.slice(0, first), csrc[first - 1], ...csrc.slice(first)].join('\n')));
  assert.throws(() => run(plan3), (e) => e instanceof TableError && /stands twice/.test(e.message));
  // a text key the text file lacks
  const key = tables.tables.achievements.rows[tables.tables.achievements.order[0]].textKeys[0];
  const less = Object.fromEntries(Object.entries(text.strings).filter(([k]) => k !== key));
  assert.throws(() => run(undefined, undefined, less), (e) => e instanceof TableError && e.message.includes(`holds no key ${key}`));
  // a number of the plan typed into the where file
  const digit = String(tables.tables.store.order.length);
  assert.throws(() => run(undefined, swap((c) => c[0] === 'pickups', (c) => { c[6] = digit; return c; })), (e) => e instanceof TableError && /never typed here/.test(e.message));
  // an id rule that is not one
  assert.throws(() => run(undefined, swap((c) => c[0] === 'pickups', (c) => { c[5] = 'guess'; return c; })), (e) => e instanceof TableError && /id rule/.test(e.message));
});

test('settings of the plan\'s words: each stands on its plan line in the words quoted, with the number and the unit of those words; words that move, a number typed or a name the plan has stop the build', () => {
  const where = 'pipeline/settings.prose.tsv', whereTxt = fs.readFileSync(path.join(ROOT, where), 'utf8');
  const rows = whereTxt.trimEnd().split('\n').slice(1).map((l) => l.split('\t'));
  // every Markdown file of the plan, the cards in its folders among them (a row may name one of those)
  const mdFiles = fs.readdirSync(path.join(ROOT, planDir), { recursive: true }).map((f) => String(f).split(path.sep).join('/')).filter((f) => f.endsWith('.md'));
  const byPath = () => new Map(mdFiles.map((f) => [`${planDir}/${f}`, parseMd(recordText(`${planDir}/${f}`))]));
  assert.ok(rows.length > 0);
  const fromProse = Object.keys(settingsProv).filter((n) => settingsProv[n].source === 'prose');
  assert.deepEqual(fromProse.sort(), rows.map((r) => r[0]).sort());
  let picks = 0, plans = 0, inWords = 0, colours = 0, others = 0, otherColours = 0, namedValues = 0, codeWords = 0, landValues = 0;
  const landCodes = loadData('rosters.json').lands.map((land) => land.code);
  for (const [name, file, pattern, why] of rows) {
    const s = settings[name], p = settingsProv[name];
    assert.equal(p.file, `${planDir}/${file}`);
    const l = line(p.file, p.line);
    assert.ok(l.includes(p.words), name);
    // <n>: a number in figures; <w>: a number the plan writes as a word (the provenance says so)
    // <c>: a colour as the plan writes it; <any>: another number of the same words, which the row does not read
    // <k>: a named value of the plan in a word with a capital (a damage class)
    // <v>: a word the plan writes inside the code marks of its own setting (`name = value`)
    // <lands>: a value a land ("<n> on <land>, <land> and <land>, and <n> on <land>"): a map, a number under each land's code
    const mark = ['<n>', '<w>', '<c>', '<k>', '<v>', '<lands>'].filter((m) => pattern.includes(m));
    assert.equal(mark.length, 1, name);
    const inAWord = mark[0] === '<w>', colour = mark[0] === '<c>', named = mark[0] === '<k>', coded = mark[0] === '<v>', byLand = mark[0] === '<lands>';
    assert.equal(p.aValueALand === true, byLand, name);
    assert.equal(p.numberInAWord === true, inAWord, name);
    const [before, after] = pattern.split(mark[0]);
    // <anycolour>: another colour of the same words, which the row does not read
    const esc = (t) => t.split('<anycolour>').map((part) => part.split('<any>').map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('(?:[\\d,]*\\d(?:\\.\\d+)?)')).join('(?:#[0-9A-Fa-f]{6})');
    const got = new RegExp(`^${esc(before)}(.+?)${esc(after)}$`).exec(p.words);
    assert.ok(got, name);
    const number = got[1];
    // A line of pipeline/OVERRIDES.tsv may lay a new value over a number of the plan's words: the words then hold the
    // plan's value of the line's record, as the plan writes it, and the data holds the line's new value.
    const laid = p.overridden;
    if (laid) { assert.equal(s.overridden, true, name); assert.equal(s.raw, laid.new_value, name); assert.equal(s.kind, 'number', name); assert.equal(s.value, Number(laid.new_value), name); }
    const planRaw = laid ? laid.plan_value : s.raw;
    const planValue = !laid ? s.value : inAWord ? { ...NUMBER_WORDS, zero: 0, a: NUMBER_WORDS.one }[planRaw.toLowerCase()] : Number(planRaw.split(' ')[0].replace(/,/g, ''));
    if (pattern.includes('<any>')) others++;
    if (pattern.includes('<anycolour>')) otherColours++;
    if (colour) { assert.equal(s.value, number, name); assert.equal(s.raw, number, name); assert.equal(s.kind, 'colour'); assert.ok(/^#[0-9A-Fa-f]+$/.test(number), name); colours++; }
    else if (coded) { assert.equal(s.value, number, name); assert.equal(s.raw, number, name); assert.equal(s.kind, 'word'); assert.equal(p.wordInCodeMarks, true, name); assert.equal(p.words, '`' + name + ' = ' + number + '`', name); assert.ok(/^[a-z_]+$/.test(number), name); codeWords++; }
    else if (named) { assert.equal(s.value, number, name); assert.equal(s.raw, number, name); assert.equal(s.kind, 'word'); assert.equal(p.namedValue, number.toLowerCase(), name); assert.ok(Object.hasOwn(settings, p.namedValue), name); namedValues++; }
    else if (byLand) {
      // the value's text is the words between; every land of the rosters has the number its clause writes, read here anew
      assert.equal(s.raw, number, name); assert.equal(s.kind, 'map', name);
      assert.deepEqual(Object.keys(s.value).sort(), landCodes.slice().sort(), name);
      for (const code of landCodes) {
        const at = number.search(new RegExp(`(?<![A-Za-z0-9])${code}(?![0-9])`));
        assert.ok(at >= 0, `${name}: ${code}`);
        const said = [...number.slice(0, at).matchAll(/(\d+(?:\.\d+)?) on /g)];
        assert.equal(s.value[code], Number(said[said.length - 1][1]), `${name}: ${code}`);
      }
      landValues++;
    }
    else if (inAWord) { assert.equal(planValue, { ...NUMBER_WORDS, zero: 0, a: NUMBER_WORDS.one }[number.toLowerCase()], name); assert.equal(planRaw, number, name); inWords++; }
    else assert.equal(planValue, Number(number.replace(/,/g, '')), name);
    if (!colour && !named && !coded && !byLand) assert.equal(s.kind, 'number');
    assert.equal(s.parsed, true);
    assert.ok(planRaw.startsWith(number), name);
    // the unit stands after a space; the sign of a share in hundredths stands on the number ("8% height")
    if (s.unitInValue) assert.ok(after.startsWith(` ${s.unitInValue}`) || (s.unitInValue === '%' && after.startsWith('%')), name);
    if (why.startsWith('PICK: ')) {
      assert.equal(p.nameIsAPick, why, name);
      // the plan itself names no such setting: no line of the plan holds the name in code marks
      for (const f of mdFiles) assert.ok(!recordText(`${planDir}/${f}`).includes('`' + name + '`'), `${name} in ${f}`);
      picks++;
    } else {
      // the name is the plan's own: the line the number stands on holds it in code marks
      assert.equal(p.nameIsThePlans, why, name);
      assert.ok(l.includes('`' + name + (coded ? ' = ' : '`')), name);
      plans++;
    }
  }
  assert.equal(picks + plans, rows.length);
  console.log(`settings of the plan's words: ${rows.length} (${picks} names a PICK, ${plans} names the plan's own; ${inWords} numbers in a word, ${colours} colours, ${namedValues} named values, ${codeWords} words in code marks, ${landValues} values a land, ${others} rows that pass another number of the same words)`);
  const plan = byPath();
  const without = Object.fromEntries(Object.entries(settings).filter(([n]) => !fromProse.includes(n)));
  const read = (text, st = without, pl = plan) => readProseSettings(pl, planDir, st, { path: where, text });
  // The reader alone gives the plan's own values. Where a line of pipeline/OVERRIDES.tsv lays a new value over one,
  // the reader's is the plan's value of that line's record and the data's is the line's new one.
  const readAlone = JSON.parse(JSON.stringify(read(whereTxt).values));
  assert.deepEqual(Object.keys(readAlone).sort(), [...fromProse].sort());
  for (const n of fromProse) {
    if (!settingsProv[n].overridden) { assert.deepEqual(readAlone[n], settings[n], n); continue; }
    assert.equal(readAlone[n].raw, settingsProv[n].overridden.plan_value, n);
    assert.equal(readAlone[n].overridden, undefined, n);
    assert.notEqual(readAlone[n].raw, settings[n].raw, n);
  }
  const [name, file, pattern, why] = rows[0];
  assert.throws(() => read(whereTxt, settings), (e) => e instanceof ProseSettingError && /is a setting already/.test(e.message));
  assert.throws(() => read(`${whereTxt}x_${name}\t${file}\t${pattern.replace('<n>', String(settings[name].value))}\t${why}\n`), (e) => e instanceof ProseSettingError);
  assert.throws(() => read(`${whereTxt}x_${name}\t${file}\tthese words stand nowhere <n>\t${why}\n`), (e) => e instanceof ProseSettingError && /stand 0 times/.test(e.message));
  const moved = byPath(); const f = `${planDir}/${file}`;
  moved.set(f, parseMd(recordText(f).replace(pattern.split('<n>')[0], 'The words were changed ')));
  assert.throws(() => read(whereTxt, without, moved), (e) => e instanceof ProseSettingError && /stand 0 times/.test(e.message));
  // a row that gives no PICK for a name the plan's line does not hold in code marks
  const pick = rows.find((r) => r[3].startsWith('PICK: '));
  assert.throws(() => read(whereTxt.replace(pick.join('\t'), [pick[0], pick[1], pick[2], pick[3].replace('PICK: ', '')].join('\t'))), (e) => e instanceof ProseSettingError && /must be the plan's own/.test(e.message));
  // a number in a word where the row asks for figures, and figures where it asks for a word
  const word = rows.find((r) => !r[2].includes('<n>'));
  assert.ok(word, 'a row with <w>');
  assert.throws(() => read(whereTxt.replace(word.join('\t'), [word[0], word[1], word[2].replace('<w>', '<n>'), word[3]].join('\t'))), (e) => e instanceof ProseSettingError && /stand 0 times/.test(e.message));
  assert.throws(() => read(whereTxt.replace(pick.join('\t'), [pick[0], pick[1], pick[2].replace('<n>', '<w>'), pick[3]].join('\t'))), (e) => e instanceof ProseSettingError && /stand 0 times/.test(e.message));
  // a colour where the row asks for figures, two places of a value in one row, and a number typed beside <any>
  const colour = rows.find((r) => r[2].includes('<c>')), other = rows.find((r) => r[2].includes('<any>') && r[2].includes('<n>'));
  assert.ok(colour && other, 'a row with <c> and a row with <any>');
  const swap = (r, words) => whereTxt.replace(r.join('\t'), [r[0], r[1], words, r[3]].join('\t'));
  assert.throws(() => read(swap(colour, colour[2].replace('<c>', '<n>'))), (e) => e instanceof ProseSettingError && /stand 0 times/.test(e.message));
  assert.throws(() => read(swap(other, other[2].replace('<any>', '<n>'))), (e) => e instanceof ProseSettingError && /one <n> \(figures\)/.test(e.message));
  assert.throws(() => read(swap(colour, `${colour[2]} <n>`)), (e) => e instanceof ProseSettingError && /places of a value/.test(e.message));
  // a row that passes another colour of the same words: the colour typed in its place holds a figure and is refused; without the mark the words do not stand
  const pastColour = rows.find((r) => r[2].includes('<anycolour>'));
  assert.ok(pastColour && otherColours > 0, 'a row with <anycolour>');
  const passed = /#[0-9A-Fa-f]{6}/.exec(line(read(whereTxt).provenance[pastColour[0]].file, read(whereTxt).provenance[pastColour[0]].line).split(pastColour[2].split('<anycolour>')[0])[1])[0];
  assert.throws(() => read(swap(pastColour, pastColour[2].replace('<anycolour>', passed))), (e) => e instanceof ProseSettingError && /hold a number/.test(e.message));
  assert.throws(() => read(swap(pastColour, pastColour[2].replace('<anycolour>', ''))), (e) => e instanceof ProseSettingError && /stand 0 times/.test(e.message));
  assert.throws(() => read(swap(other, other[2].replace('<any>', String(settings[other[0]].value)))), (e) => e instanceof ProseSettingError && /hold a number/.test(e.message));  // a named value: figures where the row asks for a word of the plan, and a word with a capital that is no setting of the plan
  // a share the plan writes in hundredths keeps its sign; a name that says percent itself keeps the bare number
  const shares = rows.filter((r) => r[0].endsWith('_share') && r[2].includes('<n>%')), pcts = rows.filter((r) => r[0].endsWith('_pct') && r[2].includes('<n>%'));
  assert.ok(shares.length > 0 && pcts.length > 0, 'a share in hundredths and a percent by name');
  for (const r of shares) { assert.equal(settings[r[0]].unitInValue, '%', r[0]); assert.equal(settings[r[0]].raw, `${settings[r[0]].value}%`, r[0]); }
  for (const r of pcts) { assert.equal(settings[r[0]].unitInValue, undefined, r[0]); assert.equal(settings[r[0]].raw, String(settings[r[0]].value), r[0]); }
  const named = rows.find((r) => r[2].includes('<k>'));
  assert.ok(named, 'a row with <k>');
  assert.equal(read(whereTxt).provenance[named[0]].namedValue, String(settings[named[0]].value).toLowerCase());
  assert.throws(() => read(swap(named, named[2].replace('<k>', '<n>'))), (e) => e instanceof ProseSettingError && /stand 0 times/.test(e.message));
  // a word in code marks: the row's words must be the code mark of its own setting, and it gives no PICK
  const coded = rows.find((r) => r[2].includes('<v>'));
  assert.ok(coded, 'a row with <v>');
  assert.throws(() => read(swap(coded, coded[2].replace(coded[0], `x_${coded[0]}`))), (e) => e instanceof ProseSettingError && /reads the code mark of its own setting/.test(e.message));
  assert.throws(() => read(whereTxt.replace(coded.join('\t'), [coded[0], coded[1], coded[2], `PICK: ${coded[3]}`].join('\t'))), (e) => e instanceof ProseSettingError && /it gives no PICK/.test(e.message));
  const gone = byPath(); const cf = `${planDir}/${coded[1]}`;
  gone.set(cf, parseMd(recordText(cf).replace(coded[2].replace('<v>', String(settings[coded[0]].value)), '`' + coded[0] + '`')));
  assert.throws(() => read(whereTxt, without, gone), (e) => e instanceof ProseSettingError && /stand 0 times/.test(e.message));
  const lessOne = Object.fromEntries(Object.entries(without).filter(([n]) => n !== String(settings[named[0]].value).toLowerCase()));
  assert.throws(() => read(whereTxt, lessOne), (e) => e instanceof ProseSettingError && /is no named value of the plan/.test(e.message));
});

test('settings: a sentence that gives its value in code marks is read as the same sentence without them, and adds no setting whose value is not one plain number', () => {
  const md = (t) => [{ path: 'x.md', md: parseMd(t) }];
  const name = 'account_schema_version', p = settingsProv[name];
  const l = line(p.file, p.line);
  const raw = new RegExp('`' + name + '` = `([^`]+)`').exec(l)[1];
  assert.equal(settings[name].raw, raw);
  assert.equal(settings[name].value, Number(raw));
  const occ = readSettingOccurrences(md(l)).occurrences.filter((o) => o.source === 'sentence');
  assert.ok(occ.some((o) => o.name === name && o.entry.value === Number(raw)));
  // the format of the export code stands in code marks too and is no number: the sentence adds nothing
  const fmt = settingsProv.export_code_format, also = (fmt.also ?? []).find((a) => a.source !== 'table');
  assert.equal(settings.export_code_format.kind, 'text');
  assert.equal(settings.export_code_format.parsed, false);
  assert.equal(also, undefined);
});

test('settings: a name and its value in one pair of code marks is a setting where the plan states it no other way; a name of one small word is none; a name stated another way keeps its places', () => {
  const md = (t) => [{ path: 'x.md', md: parseMd(t) }];
  const inOne = Object.keys(settingsProv).filter((n) => settingsProv[n].source === 'sentence' && !line(settingsProv[n].file, settingsProv[n].line).includes('`' + n + '`'));
  assert.ok(inOne.length > 0);
  for (const name of inOne) {
    const p = settingsProv[name], l = line(p.file, p.line);
    assert.ok(l.includes('`' + name + ' = ' + settings[name].raw + '`'), name);
    assert.ok(/[_.A-Z]/.test(name), name);
    // no line of the plan holds the name in marks of its own with a value: this form is the plan's one way
    for (const a of p.also ?? []) assert.ok(line(a.file, a.line).includes('`' + name + ' = '), name);
  }
  // the lesson of the ride names its time by such a setting
  const lesson = tables.tables.lessons.rows[tables.tables.lessons.order[0]];
  assert.ok(lesson.settings.length > 0 && lesson.settings.every((s) => inOne.includes(s)));
  const name = inOne[0], raw = settings[name].raw;
  const one = readSettingOccurrences(md(`Words \`${name} = ${raw}\` and a place \`x = ${raw}\`.`)).occurrences;
  assert.deepEqual(one.map((o) => o.name), [name]);
  // beside a sentence with the name in its own marks the form adds no place
  const both = readSettingOccurrences(md(`Words \`${name} = ${raw}\`.\n\nThe value: \`${name}\` = ${raw}.`)).occurrences;
  assert.deepEqual(both.map((o) => o.line), [3]);
});
