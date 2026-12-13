// The names of the bosses' signatures (views.bossSignatures): the view against the levels, the catalogue and the
// plan's own lines, and the reader stopping by name. No word of the game is typed here.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadData, recordText } from './helpers.mjs';
import { readBossSignatures, BossSignatureError } from '../lib/bosssignatures.mjs';

const view = loadData('views.json').bossSignatures, prov = loadData('provenance/views.json').bossSignatures;
const levels = loadData('levels.json').lands, levelsProv = loadData('provenance/levels.json').lands;
const groups = loadData('catalogue.json').groups;
const whereText = fs.readFileSync(path.join(ROOT, prov.where), 'utf8');
const cells = Object.fromEntries(whereText.split('\n').slice(1).filter((l) => l !== '').map((l) => l.split('\t')));
const planFiles = [...new Set(levelsProv.map((p) => p.file))];
const bestiary = () => {
  const shown = new Map();
  for (const [group, g] of Object.entries(groups)) {
    const m = /^Bestiary \/ LA(\d+): /.exec(group);
    if (!m) continue;
    for (const id of g.order) { const key = `${m[1]}|${g.items[id]['Shown name'].raw}`; shown.set(key, shown.has(key) ? null : id); }
  }
  return shown;
};
const run = (change = () => {}) => {
  const a = { where: whereText, lands: structuredClone(levels), prov: structuredClone(levelsProv), plan: new Map(planFiles.map((f) => [f, { lines: recordText(f).split('\n') }])), shown: bestiary() };
  change(a);
  return readBossSignatures({ path: prov.where, text: a.where }, a.lands, a.prov, a.plan, (name, land) => a.shown.get(`${land}|${name}`) ?? undefined);
};
const fails = (change, what) => assert.throws(() => run(change), (e) => e instanceof BossSignatureError && what.test(e.message), String(what));

test('boss signatures: the view is the reader\'s; every boss of every land stands in it once, on its own line of the plan', () => {
  const r = run();
  assert.deepEqual(r.value, view);
  assert.deepEqual(r.provenance, prov);
  assert.equal(view.order.length, levels.reduce((n, l) => n + l.bosses.length, 0));
  assert.equal(new Set(view.order).size, view.order.length);
  assert.deepEqual(Object.keys(view.bosses).sort(), [...view.order].sort());
  let i = 0;
  levels.forEach((land, li) => land.bosses.forEach((boss, j) => {
    const id = view.order[i++], e = view.bosses[id], p = prov.bosses[id];
    const line = recordText(p.file).split('\n')[p.line - 1], raw = boss[cells.signature].raw;
    assert.equal(p.file, levelsProv[li].file);
    assert.equal(p.line, levelsProv[li].roles.rowLines[j]);
    // the name and the words are the cell, parted at its first colon; the plan's line holds both
    assert.equal(`${e.name}: ${e.words}`, raw, id);
    assert.ok(!e.name.includes(':') && e.name !== '' && e.words !== '', id);
    assert.ok(line.includes(e.name) && line.includes(e.words) && line.includes(e.shown), `${p.file}:${p.line}`);
    assert.equal(e.land, land.code);
    assert.equal(e.role, boss[cells.role].raw);
    assert.equal(e.mark === null ? e.shown : `${e.shown} (${e.mark})`, boss[cells.name].raw);
    // the id is the body of that name in the land's Bestiary, and the catalogue says it is a boss of that role
    const group = Object.keys(groups).find((g) => g.startsWith(`Bestiary / ${land.code}: `));
    const item = groups[group].items[id];
    assert.equal(item['Shown name'].raw, e.shown);
    assert.ok(Object.values(item).some((c) => typeof c?.raw === 'string' && c.raw.endsWith(e.role)), `${id}: the catalogue's row names the role ${e.role}`);
  }));
  assert.equal(prov.file, prov.bosses[view.order[0]].file);
  assert.equal(prov.line, prov.bosses[view.order[0]].line);
});

test('boss signatures: the reader stops by name', () => {
  const id = view.order[0], e = view.bosses[id], p = prov.bosses[id];
  // the cell no longer reads "<name>: <words>"; the line of the plan no longer holds it
  fails((a) => { const c = a.lands[0].bosses[0][cells.signature]; c.raw = c.raw.replace(': ', ' '); }, /no longer reads "<name>: <words>"/);
  fails((a) => { const c = a.lands[0].bosses[0][cells.signature]; c.raw = c.raw.slice(0, c.raw.indexOf(': ') + 2); }, /no longer reads "<name>: <words>"/);
  fails((a) => { const l = a.plan.get(p.file).lines; l[p.line - 1] = l[p.line - 1].replace(e.name, ''); }, /the line no longer holds the cell/);
  // a cell missing, a boss that is no body of its land's Bestiary, a body on two rows, a count of lines that is not the bosses'
  fails((a) => { delete a.lands[0].bosses[0][cells.signature]; }, /holds no cell/);
  fails((a) => { a.shown.delete([...a.shown.keys()].find((k) => a.shown.get(k) === id)); }, /is not one body of the Bestiary/);
  fails((a) => { a.shown.set([...a.shown.keys()].find((k) => a.shown.get(k) === id), null); }, /is not one body of the Bestiary/);
  fails((a) => { a.lands[0].bosses[1] = a.lands[0].bosses[0]; a.prov[0].roles.rowLines[1] = a.prov[0].roles.rowLines[0]; }, /stands on two rows of bosses/);
  fails((a) => { a.prov[0].roles.rowLines.pop(); }, /bosses stand on \d+ lines/);
  fails((a) => { a.lands[0].bosses = []; }, /the levels hold none/);
  fails((a) => { a.plan = new Map(); }, /name no file of the plan/);
  // the where file: a wrong header, a row short, a word that is none, a row twice, a row missing
  const rows = whereText.split('\n').filter((l) => l !== '');
  fails((a) => { a.where = rows.slice(1).join('\n') + '\n'; }, /the header must be/);
  fails((a) => { a.where = [rows[0], rows[1].split('\t')[0]].join('\n') + '\n'; }, /a row needs/);
  fails((a) => { a.where = [rows[0], 'x' + rows[1]].join('\n') + '\n'; }, /is none of/);
  fails((a) => { a.where = [...rows, rows[1]].join('\n') + '\n'; }, /stands on two rows/);
  fails((a) => { a.where = rows.slice(0, -1).join('\n') + '\n'; }, /no row says the header/);
});

// The places a sweep of one-line changes found no test for (the lead's pb51, Dec 10, 2026).
test('boss signatures: a row of the where file with no first cell or no second, and a cell that opens with its colon, each stop the reader by their own name', () => {
  const rows = whereText.split('\n').filter((l) => l !== '');
  const [, words] = rows[1].split('\t');
  fails((a) => { a.where = [rows[0], `\t${words}`, ...rows.slice(2)].join('\n') + '\n'; }, /a row needs/);
  fails((a) => { a.where = [rows[0], `${rows[1].split('\t')[0]}\t`, ...rows.slice(2)].join('\n') + '\n'; }, /a row needs/);
  fails((a) => { const c = a.lands[0].bosses[0][cells.signature]; c.raw = c.raw.slice(c.raw.indexOf(': ')); }, /no longer reads "<name>: <words>"/);
});
