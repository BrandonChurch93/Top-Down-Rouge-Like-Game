// The first playable run and the rosters: every cell is the plan's own text on the plan's own line,
// the needs are the ones pipeline/first-run.where.tsv names, and a heading gone from the plan fails the build.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadData } from './helpers.mjs';
import { parseMd } from '../lib/md.mjs';
import { dropAddresses } from '../lib/util.mjs';
import { readFirstRun, FirstRunError } from '../lib/firstrun.mjs';

const first = loadData('first-run.json');
const prov = loadData('provenance/first-run.json');
const rosters = loadData('rosters.json');
const rosterProv = loadData('provenance/rosters.json');
const settings = loadData('settings.json');
const wherePath = 'pipeline/first-run.where.tsv';
const whereText = fs.readFileSync(path.join(ROOT, wherePath), 'utf8');
const lineCache = new Map();
const planLine = (file, n) => {
  // The made data keeps the words of a link and drops its address; so does the plan line it is held against.
  if (!lineCache.has(file)) lineCache.set(file, fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n').map(dropAddresses));
  return lineCache.get(file)[n - 1];
};

function checkTables(tables, tableProv) {
  let cells = 0;
  assert.equal(tables.length, tableProv.length);
  tables.forEach((t, i) => {
    const p = tableProv[i];
    assert.equal(t.file, p.file);
    assert.equal(t.rows.length, p.rowLines.length);
    for (const h of t.header) assert.ok(planLine(p.file, p.headerLine).includes(h), `${p.file}:${p.headerLine} header ${h}`);
    t.rows.forEach((row, r) => {
      const line = planLine(p.file, p.rowLines[r]);
      for (const c of Object.values(row)) {
        assert.ok(line.includes(c.raw), `${p.file}:${p.rowLines[r]} does not hold "${c.raw}"`);
        if (typeof c.value === 'number' && c.kind === 'number') assert.ok(c.raw.replace(/,/g, '').includes(String(Math.abs(c.value))) || /\//.test(c.raw) || /%/.test(c.raw), `${p.file}:${p.rowLines[r]} ${c.raw} read as ${c.value}`);
        cells++;
      }
    });
  });
  return cells;
}

test('first run: every need named in pipeline/first-run.where.tsv is in the data, and every setting it names is a setting of the data', (t) => {
  const needs = new Set(whereText.split('\n').slice(1).filter(Boolean).map((l) => l.split('\t')[0]));
  for (const n of needs) assert.ok(first[n], `need ${n}`);
  let named = 0;
  for (const [n, v] of Object.entries(first)) {
    assert.ok(v.where.length > 0, n);
    for (const s of v.settings) { assert.ok(Object.hasOwn(settings, s), `${n}: ${s}`); named++; }
  }
  t.diagnostic(`needs: ${Object.keys(first).length} (${Object.keys(first).join(', ')}); setting names under them: ${named}`);
});

test('first run: every cell of every table is the plan\'s own text on its plan line', (t) => {
  let cells = 0, tables = 0;
  for (const [n, v] of Object.entries(first)) { cells += checkTables(v.tables, prov[n].tables); tables += v.tables.length; }
  first.levelBosses.cards.forEach((c, i) => { cells += checkTables(c.tables, prov.levelBosses.cards[i].tables); tables += c.tables.length; });
  t.diagnostic(`first run: ${tables} tables, ${cells} cells, each found on its plan line`);
});

test('first run: the level\'s bodies and fights stand on the plan lines the provenance names', (t) => {
  const e = first.levelEnemies, b = first.levelBosses;
  assert.ok(planLine(prov.levelEnemies.land.file, prov.levelEnemies.land.line).includes(e.land.name));
  assert.ok(e.bodies.length > 0);
  e.bodies.forEach((body, i) => {
    const p = prov.levelEnemies.bodies[i];
    assert.ok(planLine(prov.levelEnemies.land.file, p.line).includes(body.name));
    const fields = planLine(prov.levelEnemies.land.file, p.fields);
    for (const [k, f] of Object.entries(body.fields)) assert.ok(fields.includes(`${k}: ${f.raw}`), `${body.name} ${k}`);
    assert.ok(body.fields['First met'].level <= e.level);
  });
  const order = planLine(prov.levelBosses.order.file, prov.levelBosses.order.line);
  assert.ok(b.fights.length > 0);
  for (const f of b.fights) {
    assert.ok(order.includes(f.raw));
    assert.ok(Number.isInteger(f.card), `${f.raw} has its card`);
    assert.equal(b.cards[f.card].name, f.body);
    const cp = prov.levelBosses.cards[f.card];
    assert.ok(planLine(cp.file, cp.line).includes(f.body));
  }
  const giantLine = planLine(prov.levelBosses.giantNames.file, prov.levelBosses.giantNames.line);
  for (const [short, full] of Object.entries(b.giantNames)) { assert.ok(giantLine.includes(short)); for (const x of full) assert.ok(giantLine.includes(x)); }
  t.diagnostic(`land ${e.land.number} (${e.land.code}) level ${e.level}: ${e.bodies.length} bodies first met by then, ${b.fights.length} fights (${b.fights.map((f) => `${f.at_s} s ${f.slot}`).join('; ')}), ${b.cards.length} boss cards of the land`);
});

test('rosters: every body of every land stands on its plan line with its fields', (t) => {
  let bodies = 0;
  rosters.lands.forEach((land, i) => {
    const lp = rosterProv.lands[i];
    assert.ok(planLine(lp.file, lp.line).includes(`Land ${land.number}: ${land.name} (${land.code}`));
    land.bodies.forEach((body, j) => {
      const p = lp.bodies[j];
      assert.ok(planLine(lp.file, p.line).includes(`${body.number}. ${body.name}`));
      const fields = planLine(lp.file, p.fields);
      for (const [k, f] of Object.entries(body.fields)) assert.ok(fields.includes(`${k}: ${f.raw}`));
      for (const [k, l] of Object.entries(body.lines)) { const line = planLine(lp.file, p.lines[k]); assert.ok(line.startsWith(`- ${k}`) && line.endsWith(l.raw)); }
      bodies++;
    });
  });
  const headings = planLine(rosterProv.lands[0].file, 1) !== undefined ? fs.readFileSync(path.join(ROOT, rosterProv.lands[0].file), 'utf8').split('\n').filter((l) => /^#### \d+\. /.test(l)).length : 0;
  assert.equal(bodies, headings, 'every numbered body heading of the roster file is in the data');
  t.diagnostic(`rosters: ${rosters.lands.length} lands, ${bodies} bodies (the roster file has ${headings} numbered body headings)`);
});

test('first run: the build fails when a heading the where file names is gone from the plan', () => {
  const file = 'game-plan/BALANCE.md';
  const mds = [{ path: file, md: parseMd(fs.readFileSync(path.join(ROOT, file), 'utf8')) }];
  const header = whereText.split('\n')[0];
  assert.throws(() => readFirstRun(mds, 'game-plan', settings, { path: 'temporary where file', text: `${header}\nknight\tBALANCE.md\tA heading the plan does not have\n` }), (e) => e instanceof FirstRunError && /no heading/.test(e.message));
  assert.throws(() => readFirstRun(mds, 'game-plan', settings, { path: 'temporary where file', text: 'need\tfile\n' }), FirstRunError);
});

test('levels: every fight of every land stands on its plan line, and every fight but the lord\'s has one card of its land', (t) => {
  const levels = loadData('levels.json'), lp = loadData('provenance/levels.json');
  const cards = loadData('boss-cards.json'), cp = loadData('provenance/boss-cards.json');
  let fights = 0, withCard = 0, lord = 0, cells = 0;
  levels.lands.forEach((land, i) => {
    const p = lp.lands[i];
    assert.ok(planLine(p.file, p.order).includes(land.name) && planLine(p.file, p.order).includes(`(land ${land.number})`));
    assert.equal(land.bosses.length, p.roles.rowLines.length);
    land.bosses.forEach((b, r) => { for (const c of Object.values(b)) assert.ok(planLine(p.file, p.roles.rowLines[r]).includes(c.raw)); });
    assert.ok(land.lord, `land ${land.number} has its lord`);
    assert.ok(planLine(p.lord.file, p.lord.line).endsWith(`${land.name}: ${land.lord.name}`));
    land.lord.attacks.forEach((a, k) => assert.ok(planLine(p.lord.file, p.lord.attackLines[k]).includes(`${a.code}. ${a.heading}`)));
    cells += checkTables(land.lord.tables, p.lord.tables);
    for (const lv of land.levels) {
      const lines = p.levels.find((x) => x.level === lv.level).lines.map((n) => planLine(p.file, n));
      for (const f of lv.fights) {
        fights++;
        const parts = f.raw.split(' | ');
        assert.ok(lines.some((l) => parts.every((x) => l.includes(x))), `land ${land.number} level ${lv.level}: ${f.raw}`);
        if (Number.isInteger(f.card)) {
          withCard++;
          const card = cards[land.code][f.card];
          assert.equal(card.name, f.cardName);
          assert.ok(f.role ? card.role === f.role : Boolean(card.giantOf), `${f.raw} -> ${card.name}`);
        } else { assert.equal(f.lord, true, `land ${land.number} level ${lv.level}: ${f.raw} has no card`); lord++; }
      }
    }
  });
  for (const [code, list] of Object.entries(cards)) {
    list.forEach((c, i) => {
      const p = cp[code][i];
      assert.ok(planLine(p.file, p.line).includes(c.name));
      for (const s of c.settings) assert.ok(Object.hasOwn(settings, s));
      cells += checkTables(c.tables, p.tables);
    });
  }
  t.diagnostic(`levels: ${levels.lands.length} lands, ${levels.lands.reduce((n, l) => n + l.levels.length, 0)} levels, ${fights} fights (${withCard} with a card of the land, ${lord} of a lord); boss cards: ${Object.values(cards).reduce((n, l) => n + l.length, 0)}, ${cells} table cells on their plan lines`);
});

test('catalogue and weapons: every item stands on its plan line; every weapon and fusion of the armoury has its section of the weapons file', (t) => {
  const cat = loadData('catalogue.json'), cp = loadData('provenance/catalogue.json');
  const w = loadData('weapons.json'), wp = loadData('provenance/weapons.json');
  let items = 0, cells = 0;
  for (const [key, g] of Object.entries(cat.groups)) {
    const p = cp[key];
    assert.ok(planLine(p.file, p.headerLine).includes(g.idColumn));
    assert.deepEqual(Object.keys(g.items).sort(), [...g.order].sort());
    for (const id of g.order) {
      const line = planLine(p.file, p.lines[id]);
      assert.ok(line.startsWith(`| ${id} |`), `${key}: ${id}`);
      for (const c of Object.values(g.items[id])) assert.ok(line.includes(c.raw), `${key}: ${id}: ${c.raw}`);
      items++;
    }
  }
  for (const kind of ['weapons', 'fusions']) {
    for (const [id, v] of Object.entries(w[kind])) {
      const p = wp[kind][id];
      const line = planLine(p.armoury.file, p.armoury.line);
      assert.ok(line.startsWith(`| ${id} |`));
      for (const x of Object.values(v.armoury)) assert.ok(line.includes(x));
      assert.ok(v.headings?.length > 0, `${kind} ${id} has its section`);
      p.sections.forEach((s, i) => assert.ok(planLine(p.file, s.line).includes(v.headings[i])));
      assert.ok(v.settings.length > 0, `${kind} ${id} names settings`);
      for (const s of v.settings) assert.ok(Object.hasOwn(settings, s));
      cells += checkTables(v.tables, p.tables);
      if (kind === 'fusions') for (const parent of v.parents) assert.ok(Object.hasOwn(w.weapons, parent), `${id}: parent ${parent}`);
    }
  }
  t.diagnostic(`catalogue: ${Object.keys(cat.groups).length} tables by ID, ${items} items; weapons: ${Object.keys(w.weapons).length}; fusions: ${Object.keys(w.fusions).length}; ${cells} cells of their tables on their plan lines`);
});
