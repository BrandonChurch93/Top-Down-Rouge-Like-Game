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

test('enemy attacks: the reader makes the view again from the cards as they stand, and the damage classes are the settings of the one row that holds the class rally_strike_class names: no other setting of that file, and none of another file on a line of the same number', () => {
  const planDir = path.dirname(CONFIG.plan.door);
  const cards = loadData('enemy-cards.json'), cardsProv = loadData('provenance/enemy-cards.json');
  const wherePath = 'pipeline/attacks.where.tsv', where = { path: wherePath, text: fs.readFileSync(path.join(ROOT, wherePath), 'utf8') };
  const made = readEnemyAttacks(cards, cardsProv, planDir, settings, settingsProv, where);
  assert.deepEqual(made.value, views.enemyAttacks);
  assert.deepEqual(made.provenance, prov.enemyAttacks);
  // the classes, read from the settings' own record and from the row of the plan itself
  const named = String(settings.rally_strike_class.value), at = settingsProv[named.toLowerCase()];
  const row = line(at.file, at.line), classes = views.enemyAttacks.classes;
  const onRow = Object.keys(settings).filter((k) => settingsProv[k].file === at.file && settingsProv[k].line === at.line);
  assert.ok(onRow.length > 1);
  assert.deepEqual(classes.map((c) => c.toLowerCase()).sort(), [...onRow].sort());
  assert.ok(classes.includes(named));
  // the row writes each in code marks, in small letters; the view holds it with a capital, as the cards' sentences do
  for (const c of classes) assert.ok(row.includes(`\`${c.toLowerCase()}\``) && c[0] === c[0].toUpperCase(), `${c} is a name of ${at.file}:${at.line}`);
  // the file holds settings on other lines: none is a class
  const elsewhere = Object.keys(settings).filter((k) => settingsProv[k].file === at.file && settingsProv[k].line !== at.line);
  assert.ok(elsewhere.length > 0);
  for (const k of elsewhere) assert.ok(!classes.map((c) => c.toLowerCase()).includes(k.toLowerCase()), k);
  // the count of cuts: every card holds one; where the Tell names no count it is the one Tell line the card holds, and
  // the record says so with that line of the plan
  let plain = 0, counted = 0;
  for (const h of views.enemyAttacks.order) {
    const c = views.enemyAttacks.cards[h], from = prov.enemyAttacks.cards[h].names.cuts;
    assert.ok(Object.hasOwn(c.numbers, 'cuts'), h);
    assert.equal(from.field, 'Tell', h);
    assert.ok(line(from.file, from.line).startsWith('- **Tell**'), h);
    if (/names no count/.test(from.how)) { assert.equal(c.numbers.cuts, 1, h); plain += 1; } else { assert.ok(c.numbers.cuts > 1, h); counted += 1; }
  }
  assert.ok(plain > 0 && counted > 0);
  // a setting of another file whose line has the same number is no class (made here: the plan holds none)
  const far = 'a_setting_of_another_file';
  const withFar = readEnemyAttacks(cards, cardsProv, planDir, { ...settings, [far]: settings[onRow[0]] }, { ...settingsProv, [far]: { ...at, file: `${at.file}.other` } }, where);
  assert.deepEqual(withFar.value.classes, classes);
});

test('enemy attacks: a where file of another header, a row short of a column, of another kind or with names that are not its numbers, a class that is no setting, a card that stands twice in the plan or in the where file, words that stand twice or in no card, a name given twice, two classes in one sentence and a file of no card each stop the build by name; the place of a card in its file changes nothing', () => {
  const planDir = path.dirname(CONFIG.plan.door);
  const cards = loadData('enemy-cards.json'), cardsProv = loadData('provenance/enemy-cards.json');
  const wherePath = 'pipeline/attacks.where.tsv', text = fs.readFileSync(path.join(ROOT, wherePath), 'utf8');
  const view = views.enemyAttacks, p = prov.enemyAttacks;
  const run = ({ c = cards, cp = cardsProv, t = text, s = settings, sp = settingsProv } = {}) => readEnemyAttacks(c, cp, planDir, s, sp, { path: wherePath, text: t });
  const stops = (input, re) => assert.throws(() => run(input), (e) => e instanceof ViewError && re.test(e.message), String(re));
  const lines = text.split('\n'), head = lines[0];
  const h = view.order[0], i = cards.cards.findIndex((c) => c.heading === h && c.file === p.cards[h].file);
  const rowAt = lines.findIndex((l) => l.startsWith(`card\t${h}\t`));
  assert.ok(i >= 0 && rowAt > 0);
  // the where file
  stops({ t: text.replace(head, head.replace('kind', 'sort')) }, /the header must be kind, name, field, words/);
  for (const short of ['words\t\tWhen\tat <n> L', 'words\trange_L\t\tat <n> L', 'words\trange_L\tWhen\t']) stops({ t: `${text}${short}\n` }, /four columns are needed/);
  stops({ t: `${text}sort\trange_L\tWhen\tat <n> L\n` }, /the kind is card or words/);
  stops({ t: `${text}words\trange_L\tWhen\tat most 9 L and <n>\n` }, /the words hold a number/);
  stops({ t: `${text}words\trange_L\tWhen\tat no length\n` }, /1 names for 0 numbers of the words/);
  stops({ t: `${text}words\trange_L, reach_L\tWhen\tat <n> L\n` }, /2 names for 1 numbers of the words/);
  stops({ t: `${text}${lines[rowAt]}\n` }, new RegExp(`the card "${h}" stands twice`));
  stops({ t: `${text}words\trange_L\tWhen\twords that no card holds, <n> L\n` }, /stand in no card of the file/);
  stops({ t: `${head}\n` }, /no card$/);
  // the class the rally names: gone, no word, or no setting
  const { rally_strike_class: rally, ...noRally } = settings;
  const named = String(rally.value).toLowerCase();
  stops({ s: noRally }, /rally_strike_class does not name a damage class that is a setting/);
  stops({ s: { ...settings, rally_strike_class: { ...rally, kind: 'number' } } }, /rally_strike_class does not name a damage class that is a setting/);
  const { [named]: _gone, ...provWithout } = settingsProv;
  stops({ s: { ...settings, rally_strike_class: { ...rally, value: `${rally.value}_of_none`, raw: `${rally.value}_of_none` } }, sp: provWithout }, /rally_strike_class does not name a damage class that is a setting/);
  // the card twice in the plan's file, or not there
  stops({ c: { ...cards, cards: [...cards.cards, cards.cards[i]] }, cp: { ...cardsProv, cards: [...cardsProv.cards, cardsProv.cards[i]] } }, new RegExp(`holds more than one card "${h}"`));
  const gone = [...lines]; gone[rowAt] = gone[rowAt].replace(h, `${h} of no plan`);
  stops({ t: gone.join('\n') }, new RegExp(`holds no card "${h} of no plan"`));
  // words that stand twice in their field: the first row of words that is not held to the field's start and is read in a card
  const wordRows = lines.slice(1).filter((l) => l.startsWith('words\t')).map((l) => l.split('\t'));
  const loose = wordRows.find((r) => !r[3].startsWith('^') && !r[2].startsWith('body:') && view.order.some((x) => Object.values(p.cards[x].names).some((n) => n.how === `the plan's words "${r[3]}"`)));
  assert.ok(loose);
  const holder = view.order.find((x) => Object.values(p.cards[x].names).some((n) => n.how === `the plan's words "${loose[3]}"`));
  const hi = cards.cards.findIndex((c) => c.heading === holder && c.file === p.cards[holder].file);
  const twice = structuredClone(cards);
  twice.cards[hi].fields[loose[2]].raw = `${twice.cards[hi].fields[loose[2]].raw} ${twice.cards[hi].fields[loose[2]].raw}`;
  stops({ c: twice }, new RegExp(`stand 2 times in ${loose[2]} of "${holder.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`));
  // a name given twice: a second row of words gives a name the card has already
  const given = Object.keys(p.cards[h].names).find((n) => p.cards[h].names[n].how.startsWith('the plan\'s words'));
  const again = structuredClone(cards);
  const free = Object.keys(again.cards[i].fields).find((f) => !Object.values(p.cards[h].names).some((n) => n.field === f));
  assert.ok(given && free);
  again.cards[i].fields[free].raw = 'made up here, one measure of nothing';
  stops({ c: again, t: `${text}words\t${given}\t${free}\tmade up here, <w> measure of nothing\n` }, new RegExp(`"${h}" gives ${given} twice`));
  // two classes in the first sentence of Strike
  const classed = view.order.find((x) => view.cards[x].strikeClass), ci = cards.cards.findIndex((c) => c.heading === classed && c.file === p.cards[classed].file);
  const other = view.classes.find((c) => c !== view.cards[classed].strikeClass);
  const two = structuredClone(cards);
  two.cards[ci].fields.Strike.raw = two.cards[ci].fields.Strike.raw.replace('. ', ` or ${other}. `);
  assert.notEqual(two.cards[ci].fields.Strike.raw, cards.cards[ci].fields.Strike.raw);
  stops({ c: two }, new RegExp(`the first sentence of Strike of "${classed}" names 2 damage classes`));
  // what a card no longer gives and what its row does not list: each said alone, and the two joined by one "and"
  const lost = structuredClone(cards);
  lost.cards[i].fields.Recovery.raw = `About ${lost.cards[i].fields.Recovery.raw}`;
  const less = [...lines]; less[rowAt] = less[rowAt].replace(', cooldown_s', '');
  assert.notEqual(less[rowAt], lines[rowAt]);
  const said = (input) => { try { run(input); } catch (e) { assert.ok(e instanceof ViewError); return e.message.slice(e.message.indexOf(') ') + 2); } return assert.fail('the build did not stop'); };
  assert.equal(said({ c: lost }), 'no longer gives recovery_s');
  assert.equal(said({ t: less.join('\n') }), 'gives cooldown_s, which its row does not list');
  assert.equal(said({ c: lost, t: less.join('\n') }), 'no longer gives recovery_s and gives cooldown_s, which its row does not list');
  // the place of a card in its file changes nothing: a card of the view first of all, and the body a card reads from first of all
  const first = (k) => ({ c: { ...cards, cards: [cards.cards[k], ...cards.cards.filter((_, n) => n !== k)] }, cp: { ...cardsProv, cards: [cardsProv.cards[k], ...cardsProv.cards.filter((_, n) => n !== k)] } });
  assert.deepEqual(run(first(i)).value, view);
  const fromBody = view.order.find((x) => Object.values(p.cards[x].names).some((n) => n.card)), body = Object.values(p.cards[fromBody].names).find((n) => n.card).card;
  const bi = cards.cards.findIndex((c) => c.heading === body && c.file === p.cards[fromBody].file);
  assert.ok(bi > 0);
  assert.deepEqual(run(first(bi)).value, view);
  assert.deepEqual(run(first(bi)).provenance, p);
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

// The same two readers on made-up keys and a made-up table (no key, role, size or unit here is of the game):
// what each makes of them, and each stop by its own words.
test('relic card lines: on made-up keys the first row of a relic by its line is its description and the rest its tag lines; a key with no file, with no line or a line of nought, or that opens otherwise stops the reader by its own words', () => {
  const order = ['red_stone', 'blue_ring'], file = 'made/text.md';
  const strings = { 'card.red.stone.tag': 'b', 'card.red.stone.desc': 'a', 'card.blue.ring.desc': 'c', 'card.blue.ring.more': 'd', 'card.blue.ring.tag': 'e', 'card.green.leaf.desc': 'of no relic', 'card.red.stone': 'three parts' };
  const tp = { 'card.red.stone.tag': { file, line: 4 }, 'card.red.stone.desc': { file, line: 3 }, 'card.blue.ring.desc': { file, line: 7 }, 'card.blue.ring.more': { file, line: 9 }, 'card.blue.ring.tag': { file, line: 8 } };
  const r = readRelicCardLines(order, strings, tp);
  assert.deepEqual(r.value, { textFile: file, order, relics: { red_stone: { desc: 'card.red.stone.desc', lines: ['card.red.stone.tag'] }, blue_ring: { desc: 'card.blue.ring.desc', lines: ['card.blue.ring.tag', 'card.blue.ring.more'] } } });
  assert.equal(r.provenance.file, file);
  assert.equal(r.provenance.line, 3);
  assert.deepEqual(r.provenance.relics, { red_stone: { desc: 3, lines: [4] }, blue_ring: { desc: 7, lines: [8, 9] } });
  const stops = (s, p, message) => assert.throws(() => readRelicCardLines(order, s, p), (e) => { assert.ok(e instanceof ViewError, e.stack); assert.equal(e.message, message); return true; });
  const noPlace = 'view relicCardLines: the key card.red.stone.tag has no plan file and line';
  stops(strings, { ...tp, 'card.red.stone.tag': { line: 4 } }, noPlace);
  stops(strings, { ...tp, 'card.red.stone.tag': { file: '', line: 4 } }, noPlace);
  stops(strings, { ...tp, 'card.red.stone.tag': { file } }, noPlace);
  stops(strings, { ...tp, 'card.red.stone.tag': { file, line: 0 } }, noPlace);
  const { 'card.red.stone.tag': gone, ...others } = strings;
  stops({ ...others, 'other.red.stone.tag': 'b' }, { ...tp, 'other.red.stone.tag': { file, line: 4 } }, `view relicCardLines: other.red.stone.tag (${file}:4) does not open as the other relics' keys do (card)`);
  stops(strings, { ...tp, 'card.blue.ring.more': { file: 'made/other.md', line: 9 } }, `view relicCardLines: the rows of the relics stand in two files (${file} and made/other.md); their order is the order of one file's rows`);
});

test('field number sizes: on a made-up table each name holds its role\'s sizes by family, each family the unit its column gives in brackets or else the first of the line above; the unit line is read no farther than seven lines above the table, and each stop says its own words', () => {
  const file = 'made/type.md', wherePath = 'made/where.tsv', families = ['small_window', 'wide_window'];
  const head = 'name\tplan_file\trole_column\trole\tgrows_column\tgrows';
  const md = (o = {}) => ['# Made', '', o.unit ?? 'Sizes stand in points (pt; a wide window in px).', ...Array(o.gap ?? 1).fill(''),
    `| type role | Small window | ${o.wide ?? 'Wide window (px)'} | grows |`, '|---|---|---|---|',
    '| `other` | 9 (em; say rem) | 9 | no |', '| `tiny` | 8 | 12.5 | no |', `| \`great\` | 20 | 30 | ${o.great ?? 'yes'} |`, ''].join('\n');
  const where = (...rows) => ({ path: wherePath, text: [head, ...rows.map((r) => r.join('\t'))].join('\n') + '\n' });
  const little = ['little', file, 'type role', 'tiny', 'grows', 'no'], big = ['big', file, 'type role', 'great', 'grows', 'yes'];
  const read = (texts) => (p) => { if (!Object.hasOwn(texts, p)) throw new ViewError(`no file ${p}`); return texts[p]; };
  const r = readFieldNumberSizes(read({ [file]: md() }), families, where(little, big));
  const tableLine = md().split('\n').findIndex((l) => l.startsWith('| type role')) + 1;
  assert.deepEqual(r.value, {
    file, order: ['little', 'big'], families, unit: { small_window: 'pt', wide_window: 'px' }, columns: { small_window: 'Small window', wide_window: 'Wide window (px)' },
    faces: { little: { role: 'tiny', growsWithTextSize: false, sizes: { small_window: 8, wide_window: 12.5 }, raw: '| `tiny` | 8 | 12.5 | no |' }, big: { role: 'great', growsWithTextSize: true, sizes: { small_window: 20, wide_window: 30 }, raw: '| `great` | 20 | 30 | yes |' } },
  });
  assert.equal(r.file, file);
  assert.equal(r.provenance.file, file);
  assert.equal(r.provenance.line, tableLine);
  assert.equal(r.provenance.unitLine, 3);
  assert.deepEqual(Object.fromEntries(Object.entries(r.provenance.faces).map(([n, p]) => [n, [p.file, p.line]])), { little: [file, tableLine + 3], big: [file, tableLine + 4] });
  // the unit line seven lines above the table is read; eight lines above it is not
  const far = (gap) => readFieldNumberSizes(read({ [file]: md({ gap }) }), families, where(little));
  assert.equal(far(6).provenance.unitLine, 3);
  assert.equal(far(6).provenance.line, 3 + 7);
  const stops = (f, message) => assert.throws(f, (e) => { assert.ok(e instanceof ViewError, e.stack); assert.equal(e.message, message); return true; }, message);
  stops(() => far(7), `${file}:${3 + 8}: no line above the table of type roles gives the unit of its sizes`);
  const run = (rows, o) => () => readFieldNumberSizes(read({ [file]: md(o), 'made/second.md': md(o) }), families, where(...rows));
  stops(run([]), `${wherePath}: no row`);
  little.forEach((_, i) => stops(run([little.map((c, j) => (j === i ? '' : c))]), `${wherePath} line 2: six columns are needed`));
  stops(run([big, [...little, 'more']]), `${wherePath} line 3: six columns are needed`);
  stops(run([['big', file, 'type role', 'great', 'grows', 'perhaps']], { great: 'perhaps' }), `${wherePath} line 2: the word under grows is yes or no`);
  stops(run([little], { wide: 'Wide window (em)' }), `${file}:${tableLine}: the column "Wide window (em)" gives the unit em, the line 3 gives px`);
  stops(run([little, ['big', 'made/second.md', 'type role', 'great', 'grows', 'yes']]), `${wherePath} line 3: the rows of ${wherePath} name two tables; one table gives every size`);
});
