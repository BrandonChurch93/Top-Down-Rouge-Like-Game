// The order of a relic's card lines, the push share a named elite's card gives for its recovery, and the sizes
// of a number in the field: each against the plan's own lines, and each stopping by name when the line no
// longer reads so. No value of the game is typed here: every expected one is read from the plan's text.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, CONFIG, loadData, recordText } from './helpers.mjs';
import { readRelicCardLines, readFieldNumberSizes } from '../lib/extras.mjs';
import { readEnemyAttacks } from '../lib/attacks.mjs';
import { ViewError } from '../lib/views.mjs';
import { buildData, BuildError } from '../lib/build.mjs';

const views = loadData('views.json');
const prov = loadData('provenance/views.json');
const text = loadData('text.json');
const textProv = loadData('provenance/text.json');
const relics = loadData('relics.json');
const settings = loadData('settings.json');
const settingsProv = loadData('provenance/settings.json');
const line = (file, n) => recordText(file).split('\n')[n - 1];
const numbers = (s) => (s.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);

test('relic card lines: every relic of the table has its description first and its tag lines in the order of the text file\'s rows; every such key of the text file is given once', () => {
  const view = views.relicCardLines, p = prov.relicCardLines;
  const made = readRelicCardLines(relics.order, text.strings, textProv);
  assert.deepEqual(made.value, view);
  assert.deepEqual(made.provenance, p);
  assert.deepEqual(view.order, relics.order);
  assert.deepEqual(Object.keys(view.relics).sort(), [...relics.order].sort());
  const given = [];
  let alphabetDiffers = 0;
  for (const id of view.order) {
    const r = view.relics[id], at = p.relics[id];
    const keys = [r.desc, ...r.lines], lines = [at.desc, ...at.lines];
    assert.ok(r.lines.length >= 1, id);
    keys.forEach((k, i) => {
      assert.equal(textProv[k].file, view.textFile, k);
      assert.equal(textProv[k].line, lines[i], k);
      // the row of the plan: the key in code marks opens it
      assert.ok(line(view.textFile, lines[i]).startsWith(`| \`${k}\` |`), `${view.textFile}:${lines[i]}`);
      assert.equal(typeof text.strings[k], 'string', k);
    });
    assert.deepEqual(lines, [...lines].sort((a, b) => a - b), id);
    if (r.lines.join() !== [...r.lines].sort().join()) alphabetDiffers++;
    given.push(...keys);
  }
  // the plan's order is not the alphabet's for some relic: this is why the order is data
  assert.ok(alphabetDiffers > 0);
  // every key of the text file that is of a relic is given, and none twice
  const head = views.relicCardLines.relics[view.order[0]].desc.split('.')[0];
  const ofRelics = Object.keys(text.strings).filter((k) => { const s = k.split('.'); return s.length === 4 && s[0] === head && relics.order.includes(`${s[1]}_${s[2]}`); });
  assert.deepEqual([...given].sort(), ofRelics.sort());
  assert.equal(new Set(given).size, given.length);
});

test('relic card lines: a relic without a tag line, a first row that is not the description, rows of two files or a key without its line stop the build by name', () => {
  const view0 = views.relicCardLines;
  const run = (strings, tp = textProv, order = relics.order) => readRelicCardLines(order, strings, tp);
  const id = relics.order.find((r) => views.relicCardLines.relics[r].lines.length > 1), r = views.relicCardLines.relics[id];
  const without = (...keys) => Object.fromEntries(Object.entries(text.strings).filter(([k]) => !keys.includes(k)));
  assert.throws(() => run(without(...r.lines)), (e) => e instanceof ViewError && new RegExp(`holds 1 row for ${id}`).test(e.message));
  assert.throws(() => run(without(r.desc)), (e) => e instanceof ViewError && new RegExp(`the first row of ${id} .* is not its description`).test(e.message));
  // a key of five parts under the relic's words is not a row of its card
  const longer = `${r.desc.split('.').slice(0, 3).join('.')}.other.more`;
  assert.deepEqual(run({ ...text.strings, [longer]: 'x' }, { ...textProv, [longer]: { file: view0.textFile, line: 1 } }).value, view0);
  const moved = structuredClone(textProv);
  moved[r.lines[0]].file = `${moved[r.lines[0]].file}.other`;
  assert.throws(() => run(text.strings, moved), /stand in two files/);
  const noLine = structuredClone(textProv);
  delete noLine[r.lines[0]];
  assert.throws(() => run(text.strings, noLine), /has no plan file and line/);
  // the rows of the plan the other way round: the order follows the plan's lines, not the keys
  const swapped = structuredClone(textProv);
  [swapped[r.lines[0]].line, swapped[r.lines[1]].line] = [swapped[r.lines[1]].line, swapped[r.lines[0]].line];
  assert.deepEqual(run(text.strings, swapped).value.relics[id].lines, [r.lines[1], r.lines[0]]);
});

test('elite recovery push share: the two cards of the view that give one hold the number that stands before "x" in their Recovery line; the words changed stop the build by name', () => {
  const planDir = path.dirname(CONFIG.plan.door);
  const cards = loadData('enemy-cards.json'), cardsProv = loadData('provenance/enemy-cards.json');
  const wherePath = 'pipeline/attacks.where.tsv', where = fs.readFileSync(path.join(ROOT, wherePath), 'utf8');
  const NAME = 'recoveryPushShare';
  const listed = where.split('\n').filter((l) => l.startsWith('card\t') && l.split('\t')[3].split(', ').includes(NAME)).map((l) => l.split('\t')[1]);
  const have = views.enemyAttacks.order.filter((h) => Object.hasOwn(views.enemyAttacks.cards[h].numbers, NAME));
  assert.deepEqual(have, listed);
  assert.ok(have.length > 1);
  const values = new Set();
  for (const h of have) {
    const at = prov.enemyAttacks.cards[h].names[NAME], l = line(at.file, at.line);
    assert.equal(at.field, 'Recovery', h);
    assert.ok(l.startsWith('- **Recovery**: '), h);
    const shares = [...l.matchAll(/(\d+(?:\.\d+)?)x\b/g)].map((m) => Number(m[1]));
    assert.deepEqual(shares, [views.enemyAttacks.cards[h].numbers[NAME]], h);
    values.add(shares[0]);
    // the words changed in the card: the build stops and names the card and the measure
    const i = cards.cards.findIndex((c) => c.heading === h), changed = structuredClone(cards);
    changed.cards[i].fields.Recovery.raw = changed.cards[i].fields.Recovery.raw.replace(/(\d)x\b/, '$1 times');
    assert.throws(() => readEnemyAttacks(changed, cardsProv, planDir, settings, settingsProv, { path: wherePath, text: where }), (e) => e instanceof ViewError && e.message.includes(`"${h}"`) && e.message.includes(`no longer gives ${NAME}`));
  }
  // the two cards do not give the same share: the card says more than the class table's one number
  assert.ok(values.size > 1);
  // the two later cards that split the share by side: each name is one number of the card's Recovery line, in the order of its words
  const split = Object.keys(views.prose).filter((n) => /_recovery_push_share_/.test(n));
  const byLine = new Map();
  for (const n of split) { const p = prov.prose.values[n]; byLine.set(`${p.file}:${p.line}`, [...(byLine.get(`${p.file}:${p.line}`) ?? []), n]); }
  assert.ok(byLine.size > 1);
  for (const [where2, names] of byLine) {
    const [file, n] = where2.split(':'), l = line(file, Number(n));
    assert.ok(l.startsWith('- **Recovery**: '), where2);
    const raw = views.prose[names[0]].raw;
    assert.ok(l.includes(raw), where2);
    const inWords = [...raw.matchAll(/(\d+(?:\.\d+)?)x\b/g)].map((m) => Number(m[1]));
    const inOrder = names.sort((a, b) => Number(/^number (\d+)/.exec(prov.prose.values[a].how)[1]) - Number(/^number (\d+)/.exec(prov.prose.values[b].how)[1]));
    assert.deepEqual(inOrder.map((x) => views.prose[x].value), inWords, where2);
    // the card of that line is a card of the enemies' file, and the view of the attacks does not hold it
    const card = cardsProv.cards.findIndex((c) => c.file === file && c.fields.Recovery === Number(n));
    assert.ok(card >= 0 && !views.enemyAttacks.order.includes(cards.cards[card].heading), where2);
  }
});

const wherePath = 'pipeline/field-numbers.where.tsv';
const whereText = fs.readFileSync(path.join(ROOT, wherePath), 'utf8');
const families = Object.keys(loadData('ui/rules.json').shapes);
const sizesOf = (read = recordText, where = whereText, fam = families) => readFieldNumberSizes(read, fam, { path: wherePath, text: where });

test('field number sizes: each name holds the cells of its type role\'s row, one for every window family of the composed rules, and the role does not grow with Text size', () => {
  const view = views.fieldNumberSizes, p = prov.fieldNumberSizes;
  const made = sizesOf();
  assert.deepEqual(made.value, view);
  const { sha256: _sha, ...rest } = p;
  assert.deepEqual(made.provenance, rest);
  assert.equal(loadData('MANIFEST.json').sources[view.file].sha256, p.sha256);
  assert.deepEqual([...view.families].sort(), [...families].sort());
  const rows = whereText.split('\n').slice(1).filter(Boolean).map((l) => l.split('\t'));
  assert.deepEqual(rows.map((r) => r[0]), view.order);
  // the where file names a role and types no size
  for (const r of rows) assert.ok(!/\d/.test([r[0], ...r.slice(2)].join(' ')), r.join(' '));
  const header = line(view.file, p.line).split('|').slice(1, -1).map((c) => c.trim());
  assert.equal(header[0], rows[0][2]);
  assert.deepEqual(header.slice(1, -1), view.families.map((f) => view.columns[f]));
  for (const [name, , , role, growsColumn, grows] of rows) {
    const f = view.faces[name], at = p.faces[name], l = line(at.file, at.line);
    assert.equal(f.role, role);
    assert.equal(l, f.raw);
    const cells = l.split('|').slice(1, -1).map((c) => c.trim());
    assert.equal(cells[0], `\`${role}\``);
    assert.deepEqual(view.families.map((fam) => f.sizes[fam]), cells.slice(1, -1).map(Number), name);
    assert.equal(header[header.length - 1], growsColumn);
    assert.equal(cells[cells.length - 1], grows);
    assert.equal(f.growsWithTextSize, false, name);
  }
  // the unit: the one a column gives in brackets, else the first the line above the table gives
  const unitLine = line(view.file, p.unitLine), first = /\(([a-z]+);/.exec(unitLine)[1];
  for (const fam of view.families) {
    const own = /\(([a-z]+)\)$/.exec(view.columns[fam])?.[1];
    assert.equal(view.unit[fam], own ?? first, fam);
    if (own) assert.ok(unitLine.includes(own), fam);
  }
  // the plain one is nowhere larger than the big one, and smaller somewhere
  const [small, large] = view.order.map((n) => view.faces[n].sizes);
  assert.ok(view.families.every((fam) => small[fam] <= large[fam]) && view.families.some((fam) => small[fam] < large[fam]));
});

test('field number sizes: a role that is gone, stands twice, grows now or holds a size that is no number, a column that is no window family, a family without a column, and a where row that types a number stop the build by name', () => {
  const view = views.fieldNumberSizes, file = view.file, whole = recordText(file);
  const name = view.order[0], f = view.faces[name];
  const withText = (t) => (p) => (p === file ? t : recordText(p));
  const fails = (read, re, where = whereText, fam = families) => assert.throws(() => sizesOf(read, where, fam), (e) => e instanceof ViewError && re.test(e.message), String(re));
  fails(withText(whole.replace(f.raw, f.raw.replace(`\`${f.role}\``, `\`${f.role}_gone\``))), new RegExp(`holds 0 rows of the role \`${f.role}\``));
  fails(withText(whole.replace(f.raw, `${f.raw}\n${f.raw}`)), new RegExp(`holds 2 rows of the role \`${f.role}\``));
  fails(withText(whole.replace(f.raw, f.raw.replace(/\| no \|$/, '| yes |'))), /no longer says "no" under "grows with Text size"/);
  const cells = f.raw.split('|');
  const notNumber = [...cells]; notNumber[2] = ' about a thumb ';
  fails(withText(whole.replace(f.raw, notNumber.join('|'))), /is not a number/);
  const short = [...cells]; short.splice(2, 1);
  fails(withText(whole.replace(f.raw, short.join('|'))), /cells, the table's header/);
  const column = view.columns[view.families[0]];
  fails(withText(whole.replace(`| ${column} |`, `| ${column} of old |`)), /is no window family of the composed rules/);
  fails(recordText, /has no column for a_wider_window/, whereText, [...families, 'a_wider_window']);
  const unitLine = recordText(file).split('\n')[prov.fieldNumberSizes.unitLine - 1];
  fails(withText(whole.replace(unitLine, unitLine.replace(/\([a-z]+; [^)]*\)/, ''))), /no line above the table of type roles gives the unit/);
  fails(withText(whole.replace(/^\| type role \|/m, '| kind of type |')), /holds 0 tables whose first column is "type role"/);
  const lines = whereText.split('\n');
  fails(recordText, /the row holds a number/, [lines[0], lines[1].replace(/\tno$/, '\t14'), ...lines.slice(2)].join('\n'));
  fails(recordText, /the name .* stands twice/, [lines[0], lines[1], lines[1], ...lines.slice(2)].join('\n'));
  fails(recordText, /the header must be/, whereText.replace('role_column', 'column'));
  fails(recordText, /six columns are needed/, [lines[0], lines[1].split('\t').slice(0, 5).join('\t'), ...lines.slice(2)].join('\n'));
  // a file the clone and the plan commit do not hold: the reader's fault comes through
  fails(() => { throw new ViewError('not in this clone'); }, /not in this clone/);
});

test('field number sizes: in a clone that does not hold the type roles\' file the build reads it from the plan commit; without git it stops and names the sparse line that brings it', () => {
  const file = views.fieldNumberSizes.file;
  const made = buildData(ROOT);
  assert.equal(made.manifest.sources[file].sha256, prov.fieldNumberSizes.sha256);
  assert.equal(made.manifest.sources[file].atPlanCommit, true);
  if (fs.existsSync(path.join(ROOT, file))) assert.doesNotThrow(() => buildData(ROOT, { git: false }));
  else assert.throws(() => buildData(ROOT, { git: false }), (e) => e instanceof BuildError && e.message.includes(`git sparse-checkout add /${file}`) && e.message.includes('--no-git'));
});

test('the Heavy Shieldbearer\'s guard: the arc and the multiplier stand in the body\'s own words under its heading, the arc in degrees beside the plan\'s name in code marks; the tougher tier\'s arc stands on a card of that body', () => {
  const ARC = 'GuardArc', MULT = 'GuardMultiplier';
  const names = Object.keys(views.prose).filter((n) => n.endsWith(`_${ARC}_deg`));
  assert.ok(names.length > 1);
  const base = names.find((n) => prov.prose.values[n].line === prov.prose.values[MULT].line && prov.prose.values[n].file === prov.prose.values[MULT].file);
  assert.ok(base, 'an arc on the multiplier\'s line');
  const file = prov.prose.values[base].file, lines = recordText(file).split('\n');
  // the heading above the multiplier's line: the body the names are called after
  let h = prov.prose.values[base].line - 1;
  while (h > 0 && !/^#{1,3} /.test(lines[h - 1])) h--;
  const body = lines[h - 1].replace(/^#+ /, ''), stem = body.toLowerCase().replace(/[^a-z0-9]+/g, '_');
  let end = lines.findIndex((l, i) => i >= h && /^#{1,3} /.test(l));
  if (end < 0) end = lines.length;
  for (const n of names) {
    const v = views.prose[n], at = prov.prose.values[n];
    assert.ok(n.startsWith(`${stem}_`), n);
    assert.equal(at.file, file, n);
    assert.ok(at.line > h && at.line <= end, `${n} stands under "${body}"`);
    assert.equal(v.unit, 'degree', n);
    assert.ok(v.raw.includes(`\`${ARC}\``) && lines[at.line - 1].includes(v.raw), n);
    assert.deepEqual(numbers(v.raw), [v.value], n);
    assert.ok(v.value > 0 && v.value < 360, n);
  }
  assert.ok(views.prose[MULT].raw.includes(`\`${MULT}\``) && views.prose[MULT].value > 0 && views.prose[MULT].value < 1);
  // the other arc stands on a line of a card of that body (a bullet), not in the body's own words
  const other = names.filter((n) => n !== base);
  for (const n of other) assert.ok(lines[prov.prose.values[n].line - 1].startsWith('- **'), n);
});
