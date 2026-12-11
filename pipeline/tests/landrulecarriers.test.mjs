// The bodies and the giants that carry each land's rule (views.landRuleCarriers): the three bodies of the
// rule's row of the plan's land rule table (game-plan/ENEMIES-behaviours.md) and the giants of the one sentence
// "These giants carry it: ..." (game-plan/ENEMIES-bosses.md, LR74), each against the plan's own line, read here
// again, and the reader stopping by name. MEASURED Dec 10, 2026 on main 57b00891: seven files under
// src/sim/enemies type these names by hand, and the giants' sentence stood in no view. No name and no number
// of the game is typed here: every expected one is read from the made data.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadData, recordText } from './helpers.mjs';
import { readLandRuleCarriers, readLandRuleOthers, LandRuleCarrierError, SAYS, ENDS } from '../lib/landrulecarriers.mjs';

const allViews = loadData('views.json'), view = allViews.landRuleCarriers, prov = loadData('provenance/views.json').landRuleCarriers;
const tables = loadData('tables.json').tables, tablesProv = loadData('provenance/tables.json');
const rosters = loadData('rosters.json'), bossCards = loadData('boss-cards.json');
const lessons = tables.landLessons, lessonsProv = tablesProv.landLessons;
const bossesFile = prov.giants.file, bossLines = recordText(bossesFile).split('\n');
// The made view holds the named elites and the fights' helpers too (readLandRuleOthers; its own test is
// landruleothers.test.mjs): they are laid in here with the plan's own files, so that the whole view is compared.
const enemyCards = loadData('enemy-cards.json'), enemyProv = loadData('provenance/enemy-cards.json'), bossProv = loadData('provenance/boss-cards.json');
const elitesFile = prov.others.elitesListed.file, wherePath = prov.others.where;
const byPath = new Map();
for (const provs of Object.values(bossProv)) for (const p of provs) if (!byPath.has(p.file)) byPath.set(p.file, { lines: recordText(p.file).split('\n') });
const others = (m) => readLandRuleOthers(m, { path: wherePath, text: fs.readFileSync(path.join(ROOT, wherePath), 'utf8') }, enemyCards, enemyProv, { file: elitesFile, lines: recordText(elitesFile).split('\n') }, rosters, bossCards, bossProv, byPath);
const bare = (over = {}) => readLandRuleCarriers(over.lessons ?? lessons, lessonsProv, rosters, over.bossCards ?? bossCards, { file: bossesFile, lines: over.lines ?? bossLines }, over.rules ?? allViews.landRuleTargets.order);
const made = (over = {}) => others(bare(over));
const fails = (re, over) => assert.throws(() => bare(over), (e) => e instanceof LandRuleCarrierError && re.test(e.message), String(re));
const clone = (v) => JSON.parse(JSON.stringify(v));
const giantLine = prov.giants.line, said = bossLines[giantLine - 1];
const withLine = (text) => ({ lines: bossLines.map((l, i) => (i === giantLine - 1 ? text : l)) });

test('land rule carriers: the view is what the reader makes of the plan; each body stands in its rule\'s row and each giant in the one sentence', () => {
  const m = made();
  assert.deepEqual(m.value, view);
  assert.deepEqual(m.provenance, prov);
  assert.deepEqual(view.order, allViews.landRuleTargets.order, 'the rules of the table of caps, in its order');
  const plan = recordText(prov.file).split('\n');
  let giants = 0;
  for (const rule of view.order) {
    const r = view.rules[rule], p = prov.rules[rule], land = rosters.lands.find((l) => l.code === r.land);
    assert.ok(plan[p.line - 1].includes(`${r.land}: ${rule}`), `${prov.file} line ${p.line} is the row of ${rule}`);
    assert.ok(r.bodies.length > 0);
    for (const body of r.bodies) {
      assert.ok(plan[p.line - 1].includes(`| ${body} |`), `the row holds ${body} in a cell of its own`);
      assert.equal(land.bodies.filter((b) => b.name === body).length, 1, `${body} is one body of ${r.land}`);
    }
    for (const g of r.giants) {
      giants++;
      assert.ok(said.includes(g.name), `${bossesFile} line ${giantLine} holds ${g.name}`);
      assert.ok(r.bodies.includes(g.body) && g.name.endsWith(` ${g.body}`), `${g.name} is ${g.body} made large`);
      assert.equal(bossCards[r.land].filter((c) => c.name === g.name && c.giantOf !== undefined).length, 1, `${g.name} is one giant of ${r.land}`);
    }
    console.log(`land rule carriers: ${rule} (${r.land}; ${prov.file} line ${p.line}): ${r.bodies.join(', ')}; giants: ${r.giants.map((g) => g.name).join(', ') || 'none'}`);
  }
  assert.equal(prov.counts.giants, giants);
  assert.ok(giants > 0);
  // the sentence holds no giant the view leaves out: every word "Giant <Name>" of it, read here anew
  const inSentence = said.slice(said.indexOf(SAYS), said.indexOf(ENDS)).match(/\bGiant [A-Z][\w'-]*(?: [A-Z][\w'-]*)*/g) ?? [];
  assert.deepEqual(inSentence.sort(), view.order.flatMap((rule) => view.rules[rule].giants.map((g) => g.name)).sort());
});

test('land rule carriers: the reader stops by name', () => {
  const first = view.order[0], r = view.rules[first], g = r.giants[0];
  const other = view.order.find((rule) => rule !== first && view.rules[rule].giants.length > 0), og = view.rules[other].giants[0];
  // the table: a row that no longer reads "<land>: <rule>", a rule the caps' table does not hold, a cell that is no body of the land
  const renamed = clone(lessons); renamed.rows[r.land].name = r.land;
  fails(/does not read "<land>: <rule>"/, { lessons: renamed });
  fails(/are not the rules of the table of caps/, { rules: [...allViews.landRuleTargets.order].reverse() });
  fails(/are not the rules of the table of caps/, { rules: [...allViews.landRuleTargets.order, 'No such rule'] });
  const stranger = clone(lessons), column = lessons.header.find((h) => lessons.rows[r.land].cells[h]?.raw === r.bodies[0]);
  stranger.rows[r.land].cells[column].raw = view.rules[other].bodies[0];
  fails(/is the name of 0 bodies of/, { lessons: stranger });
  const noColumns = clone(lessons); noColumns.header = noColumns.header.filter((h) => !r.bodies.includes(lessons.rows[r.land].cells[h]?.raw));
  fails(/holds no column of a lesson/, { lessons: noColumns });
  // the sentence: gone, twice, a rule no row holds, a giant twice, a giant of another land, a giant no card holds, a giant whose body does not carry
  fails(/0 lines say/, withLine('Other words.'));
  fails(/2 lines say/, { lines: [...bossLines, said] });
  fails(/does not read "<giants> \(<rule>\)"/, withLine(said.replace(`(${first})`, '')));
  fails(/is no rule of the land rule table/, withLine(said.replace(`(${first})`, '(No such rule)')));
  fails(/names .* twice/, withLine(said.replace(og.name, g.name)));
  fails(/is the name of 0 giants of/, withLine(said.replace(`${g.name} (${first})`, `${og.name} (${first})`).replace(`${og.name} (${other})`, `${g.name} (${other})`)));
  fails(/is the name of 0 giants of/, withLine(said.replace(g.name, 'Giant No Such Body')));
  const elsewhere = bossCards[r.land].find((c) => c.giantOf !== undefined && !r.giants.some((x) => x.name === c.name));
  fails(/is no body that carries/, withLine(said.replace(g.name, elsewhere.name)));
  fails(/names the rule .* twice/, withLine(said.replace(`(${other})`, `(${first})`)));
});
