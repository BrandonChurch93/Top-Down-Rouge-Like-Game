// The first playable run and the rosters: every cell is the plan's own text on the plan's own line,
// the needs are the ones pipeline/first-run.where.tsv names, and a heading gone from the plan fails the build.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, CONFIG, loadData } from './helpers.mjs';
import { parseMd } from '../lib/md.mjs';
import { dropAddresses, withoutAddresses } from '../lib/util.mjs';
import { readFirstRun, FirstRunError, cell, clock, giantCard } from '../lib/firstrun.mjs';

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

// The places a sweep of one-line changes found no test for (the lead's pb51, Dec 10, 2026): the tests above
// read the made data alone, so a line of the reader could change and none of them say so. Here the reader
// itself is run again over the plan as it stands, and over a made-up plan of two short files.
test('first run: the reader run again over the plan\'s files makes the made data: the needs, the rosters, the lines of each and the counts', () => {
  const manifest = loadData('MANIFEST.json');
  const planDir = path.dirname(CONFIG.plan.door);
  const mds = Object.keys(manifest.sources).filter((p) => p.startsWith(`${planDir}/`) && p.endsWith('.md')).map((p) => ({ path: p, md: parseMd(fs.readFileSync(path.join(ROOT, p), 'utf8')) }));
  const r = readFirstRun(mds, planDir, settings, { path: wherePath, text: whereText });
  // as the build writes it: the words of a link kept, its address dropped
  const plain = (v) => JSON.parse(JSON.stringify(withoutAddresses(v, [])));
  // the build lays the cards of the level's bodies into the need of the level's enemies after the reader
  const { cardsOfBehaviour: _b, cardsOfBody: _c, ...levelEnemies } = first.levelEnemies;
  assert.deepEqual(plain(r.values), { ...first, levelEnemies });
  assert.deepEqual(plain(r.provenance), prov);
  assert.deepEqual(plain(r.rosters.values), rosters);
  assert.deepEqual(plain(r.rosters.provenance), rosterProv);
  const { enemyCards: _e, ...counts } = manifest.counts.firstRun;
  const { enemyCards: _f, ...again } = plain(r.counts);
  assert.deepEqual(again, counts);
});

// The clock times, held against the plan's own text and not against the reader: a cell that is clock times alone
// is so many seconds, one a time; any other cell is none. The made data is walked, so a reader that reads a time
// another way makes data this goes red on.
test('first run and levels: every cell that is clock times alone holds each time in seconds, minutes times sixty and the seconds, in the order of its text; no other cell is a clock, and an empty cell holds its text alone', () => {
  const seconds = (t) => { const [m, s] = t.split(':'); return Number(m) * 60 + Number(s); };
  const TIME = /^\d+:[0-5]\d$/;
  let one = 0, many = 0, other = 0, empty = 0;
  const walk = (v) => {
    if (Array.isArray(v)) { v.forEach(walk); return; }
    if (!v || typeof v !== 'object') return;
    if (typeof v.raw === 'string' && !Object.values(v).some((x) => x && typeof x === 'object' && typeof x.raw === 'string')) {
      const times = v.raw.split(', ');
      if (v.raw === '') { assert.deepEqual(v, { raw: '' }); empty += 1; }
      else if (times.every((t) => TIME.test(t))) {
        assert.equal(v.unit, 's', v.raw);
        if (times.length === 1) { assert.equal(v.kind, 'clock', v.raw); assert.equal(v.value, seconds(times[0]), v.raw); one += 1; }
        else { assert.equal(v.kind, 'clocks', v.raw); assert.deepEqual(v.value, times.map(seconds), v.raw); many += 1; }
      } else { assert.ok(v.kind !== 'clock' && v.kind !== 'clocks', v.raw); other += 1; }
      return;
    }
    Object.values(v).forEach(walk);
  };
  walk(first); walk(loadData('levels.json'));
  assert.ok(one > 0 && many > 0 && other > 0, `${one} ${many} ${other}`);
  // the reader's own two small rules on made-up text (no value of the game)
  assert.equal(clock('2:05'), 125);
  assert.equal(clock('12:00'), 720);
  for (const no of ['2:5', '2:60', '2:05 or so', 'at 2:05', '']) assert.equal(clock(no), null, no);
  assert.deepEqual(cell(''), { raw: '' });
  assert.deepEqual(cell('2:05'), { raw: '2:05', kind: 'clock', unit: 's', value: 125 });
  assert.deepEqual(cell('0:30, 2:05'), { raw: '0:30, 2:05', kind: 'clocks', unit: 's', value: [30, 125] });
  // one time among other words is no list of clocks
  assert.ok(!['clock', 'clocks'].includes(cell('0:30, later').kind));
  assert.ok(!['clock', 'clocks'].includes(cell('later, 0:30').kind));
  console.log(`clock cells: ${one} of one time, ${many} of more, ${other} other cells, ${empty} empty`);
});

// A made-up plan of four short files (no file, name or number of the game): each line is laid where one rule of
// the reader has its edge, and what the reader makes of it is written out here by hand from those lines.
const MADE = 'made-up';
const ROSTERS = [
  '# Bodies',
  '',
  '## Shared roster rules',
  'Told here: `alpha`.',
  '| Thing | Count |',
  '| --- | --- |',
  '| first | 2 |',
  'The last line of the section names `beta`.',
  '## Land 1: Meadow (MD1)',
  'Under the next heading: `gamma`.',
  '### Land 9: Deep (DP9)',
  '#### 1. Runner (swift)',
  '- Attack (close): bites',
  '- Land: Meadow | First met: Level 1 | Size: 1.5x tall | Stats: Light health, Heavy damage when cornered | : nameless | bare',
  'a line that is no list line',
  '- Land: said again',
  '- Move: runs',
  '#### 2. Lurker',
  '- Land: Meadow | First met: later | Size: big | Stats: Light health, slow, Heavy damage',
  '#### A body with no number',
  '- Land: Meadow | First met: Level 1',
  '#### 3. Sleeper',
  '- Land: Meadow | First met: Level 2',
  '#### 4. Last',
  '## Land 2: Fen (FN2, wet)',
  '#### 1. Wader',
  '- Land: Fen | First met: Level 1',
  '## Land 3: Nameless',
  '## Other things',
];
const ELITES = ['# Elites', '## Shared rules for all elites', 'A rule.', '## Land 1: Meadow', 'Its elites, with `alpha`.', '## Land 2: Fen', 'Others.'];
const GIANTS_SAID = 'Giant S, Giant F and Giant C are the land\'s Giant Swarmer, Giant Flanker and its third giant (Charger, or Heavy where it has none).';
const BOSSES = [
  '# Bosses',
  '## 4.2 The bosses of the Fen (land 2)',
  '| Role | Body |',
  '| --- | --- |',
  '| Drowner | Eel |',
  '## Order for the Fen (land 2)',
  '| Level | Mid boss |',
  '| --- | --- |',
  '| 1 | 9:59 Drowner |',
  '## 4.1 The bosses of the Meadow (land 1)',
  '| Body | Role |',
  '| --- | --- |',
  '| Bull | Gorer |',
  '',
  '| Role | Body |',
  '| --- | --- |',
  '| Gorer | Bull |',
  '| Stomper | Ox |',
  '## Order for the Meadow, first half (land 1)',
  '| Slot | Note |',
  '| --- | --- |',
  '| Mid boss | the first |',
  '',
  '| Level | Mid boss | Second boss | Third boss | Fourth boss | Fifth boss | Sixth boss | Last boss | Rest |',
  '| --- | --- | --- | --- | --- | --- | --- | --- | --- |',
  '| 1 | 1:05 Gorer | 2:10 Stomper+ | 3:00 Giant S | 4:00 Giant C | 5:00 Nobody | soon | | 1:00 |',
  '| 2 | 1:00 Stomper | | | | | | | |',
  GIANTS_SAID,
  '## Order for the Meadow, second half (land 1)',
  'Giant S, Giant F and Giant C are the land\'s Giant Heavy, Giant Charger and its third giant (Swarmer, or Flanker where it has none).',
  '## After',
];
const CARDS = [
  '# Cards of the Meadow',
  '## Bull (Gorer)',
  'Reads `beta`.',
  '| Move | Time |',
  '| --- | --- |',
  '| Gore | 0:45 |',
  '### Ox (Stomper)',
  '### Notes (not a role)',
  '#### Calf (Gorer)',
  '### Great Runner (giant of the Pack Swarmer, LR12)',
  '### Great Charger (giant of Charger)',
  '### Great Heavy (giant of Heavy)',
];
const MADE_SETTINGS = { alpha: {}, beta: {}, gamma: {} };
const MADE_WHERE = 'need\tplan_file\theading_starts\nrules\tENEMIES-rosters.md\tShared roster\n';
const madePlan = (over = {}) => Object.entries({ 'ENEMIES-rosters.md': ROSTERS, 'ENEMIES-elites.md': ELITES, 'ENEMIES-bosses.md': BOSSES, 'boss-cards/MD1-meadow.md': CARDS, ...over })
  .filter(([, lines]) => lines).map(([p, lines]) => ({ path: `${MADE}/${p}`, md: parseMd(lines.join('\n')) }));
const madeRun = ({ over, where = MADE_WHERE, opt } = {}) => readFirstRun(madePlan(over), MADE, MADE_SETTINGS, { path: 'made-up.where.tsv', text: where }, ...(opt ? [opt] : []));
/** The line of the made-up file that is this text, counted from one. */
const at = (lines, text) => { const i = lines.indexOf(text); assert.ok(i >= 0, text); return i + 1; };

test('first run, on a made-up plan: the lands and their bodies, each field and line of a body, and every heading, field and cell the reader cannot read told by name with its line', () => {
  const r = madeRun(), file = `${MADE}/ENEMIES-rosters.md`;
  const lands = r.rosters.values.lands, lp = r.rosters.provenance.lands;
  // a land is a second-level heading "Land <n>: <name> (<code>)": the third-level one and the one without a code are none
  assert.deepEqual(lands.map((l) => [l.number, l.name, l.code]), [[1, 'Meadow', 'MD1'], [2, 'Fen', 'FN2']]);
  assert.deepEqual(lp.map((l) => [l.file, l.line]), [[file, at(ROSTERS, '## Land 1: Meadow (MD1)')], [file, at(ROSTERS, '## Land 2: Fen (FN2, wet)')]]);
  // a body is a fourth-level heading "<n>. <name>" of its land, the last line of the land's section among them
  assert.deepEqual(lands[0].bodies.map((b) => [b.number, b.name]), [[1, 'Runner'], [2, 'Lurker'], [3, 'Sleeper'], [4, 'Last']]);
  assert.deepEqual(lands[1].bodies.map((b) => b.name), ['Wader']);
  // the first body: its note, the fields of its first "- Land: " line, and every other list line by its label;
  // a list line before the fields is a line, a second "- Land: " line is a line, a part that starts with its colon has no label
  assert.deepEqual(lands[0].bodies[0], {
    number: 1, name: 'Runner', note: 'swift',
    fields: {
      Land: { raw: 'Meadow' }, 'First met': { raw: 'Level 1', level: 1 }, Size: { raw: '1.5x tall', times: 1.5, note: 'tall' },
      Stats: { raw: 'Light health, Heavy damage when cornered', classes: { health: { class: 'Light' }, damage: { class: 'Heavy', note: 'when cornered' } } },
      '': { raw: 'nameless' },
    },
    lines: { Attack: { note: 'close', raw: 'bites' }, Land: { raw: 'said again' }, Move: { raw: 'runs' } },
  });
  const fieldsAt = ROSTERS.findIndex((l) => l.startsWith('- Land: Meadow | First met: Level 1 | Size')) + 1;
  assert.deepEqual(lp[0].bodies[0], { name: 'Runner', line: at(ROSTERS, '#### 1. Runner (swift)'), fields: fieldsAt, lines: { Attack: at(ROSTERS, '- Attack (close): bites'), Land: at(ROSTERS, '- Land: said again'), Move: at(ROSTERS, '- Move: runs') } });
  // the second: none of its three fields reads, so each keeps its text alone; the last body has no line at all
  const lurkerAt = at(ROSTERS, '- Land: Meadow | First met: later | Size: big | Stats: Light health, slow, Heavy damage');
  assert.deepEqual(lands[0].bodies[1], { number: 2, name: 'Lurker', fields: { Land: { raw: 'Meadow' }, 'First met': { raw: 'later' }, Size: { raw: 'big' }, Stats: { raw: 'Light health, slow, Heavy damage' } }, lines: {} });
  assert.deepEqual(lp[0].bodies[1], { name: 'Lurker', line: at(ROSTERS, '#### 2. Lurker'), fields: lurkerAt, lines: {} });
  assert.deepEqual(lands[0].bodies[3], { number: 4, name: 'Last', fields: {}, lines: {} });
  assert.deepEqual(lp[0].bodies[3], { name: 'Last', line: at(ROSTERS, '#### 4. Last'), fields: 0, lines: {} });
  // what is not read, in the order of the file, then of the fights
  const bossFile = `${MADE}/ENEMIES-bosses.md`, rowAt = BOSSES.findIndex((l) => l.startsWith('| 1 | 1:05 Gorer')) + 1;
  assert.deepEqual(r.notParsed, [
    { what: 'roster', name: 'Runner: bare', file, line: fieldsAt, why: 'a field with no "<label>: <value>"' },
    { what: 'roster', name: 'Lurker: First met', file, line: lurkerAt, raw: 'later', why: 'not "Level <n>"' },
    { what: 'roster', name: 'Lurker: Size', file, line: lurkerAt, raw: 'big', why: 'not "<number>x"' },
    { what: 'roster', name: 'Lurker: Stats', file, line: lurkerAt, raw: 'Light health, slow, Heavy damage', why: 'not a list of "<Class> health|damage|speed|gait"' },
    { what: 'roster', name: 'A body with no number', file, line: at(ROSTERS, '#### A body with no number'), why: 'the body heading is not "<n>. <name>"' },
    { what: 'roster', name: 'Land 3: Nameless', file, line: at(ROSTERS, '## Land 3: Nameless'), why: 'the land heading is not "Land <n>: <name> (<code>)"' },
    { what: 'first run', name: 'level 1, Fifth boss: Nobody', file: bossFile, line: rowAt, raw: '5:00 Nobody', why: 'no one card of the land for this fight' },
    { what: 'first run', name: 'level 1, Sixth boss', file: bossFile, line: rowAt, raw: 'soon', why: 'not "<m:ss> <who>"' },
  ]);
  assert.deepEqual([r.counts.rosterLands, r.counts.rosterBodies, r.counts.levelBodies], [2, 5, 1]);
});

test('first run, on a made-up plan: a need holds its section from the heading to the line before the next, the settings named on those lines and no other, and its tables; the level holds the bodies met by then', () => {
  const r = madeRun(), file = `${MADE}/ENEMIES-rosters.md`, elites = `${MADE}/ENEMIES-elites.md`;
  const section = { file, heading: 'Shared roster rules', line: at(ROSTERS, '## Shared roster rules'), endLine: at(ROSTERS, '## Land 1: Meadow (MD1)') - 1 };
  const table = { file, heading: 'Shared roster rules', header: ['Thing', 'Count'], rows: [{ Thing: { raw: 'first' }, Count: { raw: '2', kind: 'number', value: 2 } }] };
  const tableAt = { file, headerLine: at(ROSTERS, '| Thing | Count |'), rowLines: [at(ROSTERS, '| first | 2 |')] };
  // the setting on the section's last line is named; the one under the next heading is not
  assert.deepEqual(r.values.rules, { where: [{ file, heading: 'Shared roster rules' }], settings: ['alpha', 'beta'], tables: [table] });
  assert.deepEqual(r.provenance.rules, { sections: [section], tables: [tableAt] });
  // the level's enemies: the shared rules of the rosters and of the elites, and the land's own section of the elites
  const le = r.values.levelEnemies, lp = r.provenance.levelEnemies;
  assert.deepEqual(le.where, [{ file, heading: 'Shared roster rules' }, { file: elites, heading: 'Shared rules for all elites' }, { file: elites, heading: 'Land 1: Meadow' }]);
  assert.deepEqual(lp.sections, [section, { file: elites, heading: 'Shared rules for all elites', line: 2, endLine: 3 }, { file: elites, heading: 'Land 1: Meadow', line: 4, endLine: 5 }]);
  assert.deepEqual([le.settings, le.tables, lp.tables], [['alpha', 'beta'], [table], [tableAt]]);
  assert.deepEqual([le.land, le.level, lp.land], [{ number: 1, name: 'Meadow', code: 'MD1' }, 1, { file, line: at(ROSTERS, '## Land 1: Meadow (MD1)') }]);
  // met by level 1: the one body whose field says so; "later", "Level 2" and no field are not
  assert.deepEqual(le.bodies.map((b) => b.name), ['Runner']);
  assert.deepEqual(lp.bodies.map((b) => b.name), ['Runner']);
  assert.deepEqual(madeRun({ opt: { land: 1, level: 2 } }).values.levelEnemies.bodies.map((b) => b.name), ['Runner', 'Sleeper']);
  // the other land asked: its own body, its own section of the elites
  const fen = madeRun({ over: { 'boss-cards/FN2-fen.md': ['# Cards of the Fen', '### Eel (Drowner)'] }, opt: { land: 2, level: 1 } });
  assert.deepEqual(fen.values.levelEnemies.bodies.map((b) => b.name), ['Wader']);
  assert.deepEqual(fen.values.levelEnemies.where[2], { file: elites, heading: 'Land 2: Fen' });
  assert.deepEqual(fen.values.levelBosses.fights, [{ slot: 'Mid boss', raw: '9:59 Drowner', at_s: 599, who: 'Drowner', strongerForm: false, body: 'Eel', card: 0 }]);
  assert.deepEqual(r.counts, { needs: 3, sections: 7, tables: 7, rows: 9, cells: 32, cellsWithAValue: 6, settingsNamed: 4, levelBodies: 1, levelFights: 5, bossCards: 5, rosterLands: 2, rosterBodies: 5 });
});

test('first run, on a made-up plan: the level\'s bosses are the row of its level in the land\'s own table of the order, each fight with its card by role or by the giant the plan\'s first sentence names; the cards are the headings of a role or of a giant, of the second and third level', () => {
  const r = madeRun(), file = `${MADE}/ENEMIES-bosses.md`, cardFile = `${MADE}/boss-cards/MD1-meadow.md`;
  const lb = r.values.levelBosses, lp = r.provenance.levelBosses;
  const first = 'Order for the Meadow, first half (land 1)', second = 'Order for the Meadow, second half (land 1)', roles = '4.1 The bosses of the Meadow (land 1)';
  assert.deepEqual(lb.where, [first, second, roles].map((heading) => ({ file, heading })));
  assert.deepEqual(lp.sections, [
    { file, heading: first, line: at(BOSSES, `## ${first}`), endLine: at(BOSSES, `## ${second}`) - 1 },
    { file, heading: second, line: at(BOSSES, `## ${second}`), endLine: at(BOSSES, '## After') - 1 },
    { file, heading: roles, line: at(BOSSES, `## ${roles}`), endLine: at(BOSSES, `## ${first}`) - 1 },
  ]);
  // the tables of those sections alone, the other land's none
  assert.deepEqual(lb.tables.map((t) => [t.heading, t.header[0], t.rows.length]), [[first, 'Slot', 1], [first, 'Level', 2], [roles, 'Body', 1], [roles, 'Role', 2]]);
  // the row of level 1 of the land's own order: every column by its header; an empty cell holds its text alone
  const rowAt = BOSSES.findIndex((l) => l.startsWith('| 1 | 1:05 Gorer')) + 1;
  assert.deepEqual(lp.order, { file, line: rowAt });
  assert.deepEqual(lb.order, {
    Level: { raw: '1', kind: 'number', value: 1 }, 'Mid boss': { raw: '1:05 Gorer' }, 'Second boss': { raw: '2:10 Stomper+' }, 'Third boss': { raw: '3:00 Giant S' },
    'Fourth boss': { raw: '4:00 Giant C' }, 'Fifth boss': { raw: '5:00 Nobody' }, 'Sixth boss': { raw: 'soon' }, 'Last boss': { raw: '' }, Rest: { raw: '1:00', kind: 'clock', unit: 's', value: 60 },
  });
  // the giants' short names: the first sentence that says them, on the last line of the first section; the second sentence is not read
  assert.deepEqual(lb.giantNames, { 'Giant S': ['Swarmer'], 'Giant F': ['Flanker'], 'Giant C': ['Charger', 'Heavy'] });
  assert.deepEqual(lp.giantNames, { file, line: at(BOSSES, GIANTS_SAID) });
  // the cards: of the roles of the land's own table of roles and of the giants; no fourth-level heading, no heading of another word in brackets
  assert.deepEqual(lb.cards.map((c) => [c.name, c.role ?? null, c.giantOf ?? null, c.settings]), [['Bull', 'Gorer', null, ['beta']], ['Ox', 'Stomper', null, []], ['Great Runner', null, 'Pack Swarmer', []], ['Great Charger', null, 'Charger', []], ['Great Heavy', null, 'Heavy', []]]);
  assert.deepEqual(lb.cards[0].tables, [{ file: cardFile, heading: 'Bull (Gorer)', header: ['Move', 'Time'], rows: [{ Move: { raw: 'Gore' }, Time: { raw: '0:45', kind: 'clock', unit: 's', value: 45 } }] }]);
  assert.deepEqual(lp.cards.map((c) => [c.file, c.heading, c.line, c.endLine]), [
    [cardFile, 'Bull (Gorer)', 2, CARDS.length], [cardFile, 'Ox (Stomper)', at(CARDS, '### Ox (Stomper)'), at(CARDS, '### Ox (Stomper)')],
    ...['### Great Runner (giant of the Pack Swarmer, LR12)', '### Great Charger (giant of Charger)', '### Great Heavy (giant of Heavy)'].map((h) => [cardFile, h.slice(4), at(CARDS, h), at(CARDS, h)]),
  ]);
  // the fights: a column that is no boss and an empty cell are none; "+" is the stronger form; a giant's short name is the first
  // of its behaviours that has one card (a behaviour that is one word of the card's own); a name with no card keeps the fight without one
  assert.deepEqual(lb.fights, [
    { slot: 'Mid boss', raw: '1:05 Gorer', at_s: 65, who: 'Gorer', strongerForm: false, body: 'Bull', card: 0 },
    { slot: 'Second boss', raw: '2:10 Stomper+', at_s: 130, who: 'Stomper', strongerForm: true, body: 'Ox', card: 1 },
    { slot: 'Third boss', raw: '3:00 Giant S', at_s: 180, who: 'Giant S', strongerForm: false, whoInFull: 'Giant Swarmer', body: 'Great Runner', card: 2 },
    { slot: 'Fourth boss', raw: '4:00 Giant C', at_s: 240, who: 'Giant C', strongerForm: false, whoInFull: 'Giant Charger', body: 'Great Charger', card: 3 },
    { slot: 'Fifth boss', raw: '5:00 Nobody', at_s: 300, who: 'Nobody', strongerForm: false },
  ]);
  assert.deepEqual(madeRun({ opt: { land: 1, level: 2 } }).values.levelBosses.fights, [{ slot: 'Mid boss', raw: '1:00 Stomper', at_s: 60, who: 'Stomper', strongerForm: false, body: 'Ox', card: 1 }]);
  // the one card of a giant: by its whole behaviour or by one word of it; two cards or none are no card
  const cards = [{ value: { giantOf: 'Pack Swarmer' } }, { value: { giantOf: 'Charger' } }, { value: { role: 'Swarmer' } }];
  assert.equal(giantCard(cards, 'Swarmer'), cards[0]);
  assert.equal(giantCard(cards, 'Pack Swarmer'), cards[0]);
  assert.equal(giantCard(cards, 'Charger'), cards[1]);
  assert.equal(giantCard(cards, 'Heavy'), null);
  assert.equal(giantCard([...cards, { value: { giantOf: 'Lone Swarmer' } }], 'Swarmer'), null);
});

test('first run, on a made-up plan: a where file of another header or short of a column, a plan file that is not read, a land or a level the plan does not hold, no table of roles and no one file of cards each stop the build by name', () => {
  const stops = (input, re) => assert.throws(() => madeRun(input), (e) => e instanceof FirstRunError && re.test(e.message), String(re));
  stops({ where: MADE_WHERE.replace('need', 'want') }, /the header must be need, plan_file, heading_starts/);
  for (const short of ['\tENEMIES-rosters.md\tShared roster', 'rules\t\tShared roster', 'rules\tENEMIES-rosters.md\t']) stops({ where: `${MADE_WHERE}${short}\n` }, /made-up\.where\.tsv line 3: three columns are needed/);
  stops({ where: `${MADE_WHERE}rules\tENEMIES-rosters.md\tA heading of no plan\n` }, /no heading starting "A heading of no plan" \(made-up\.where\.tsv line 3\) in made-up\/ENEMIES-rosters\.md/);
  stops({ over: { 'ENEMIES-elites.md': null } }, /the plan file made-up\/ENEMIES-elites\.md is not read/);
  stops({ opt: { land: 5, level: 1 } }, /no land 5 in made-up\/ENEMIES-rosters\.md/);
  stops({ opt: { land: 1, level: 7 } }, /no row of level 7 in the order of land 1 \(made-up\/ENEMIES-bosses\.md\)/);
  const roleRows = ['| Role | Body |', '| Gorer | Bull |', '| Stomper | Ox |'];
  const from = BOSSES.lastIndexOf(roleRows[0]);
  stops({ over: { 'ENEMIES-bosses.md': BOSSES.filter((l, i) => !(i >= from && i <= from + 3)) } }, /no table of roles for land 1 in made-up\/ENEMIES-bosses\.md/);
  stops({ over: { 'boss-cards/MD1-meadow.md': null } }, /^0 boss card files for MD1$/);
  stops({ over: { 'boss-cards/MD1-more.md': CARDS } }, /^2 boss card files for MD1$/);
});
