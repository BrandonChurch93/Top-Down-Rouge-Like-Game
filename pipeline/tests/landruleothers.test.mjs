// The named elites and the fights' helpers that carry a land's rule (views.landRuleCarriers, `elites` and
// `fights` of each rule): the rows of pipeline/landrule-carriers.where.tsv, each against the plan's own line,
// read here again, and the reader stopping by name. MEASURED Dec 10, 2026 on main 57b00891:
// src/sim/enemies/glamour.ts types the name of the elite that carries Fae Glamour (l.65) and of the fight whose
// hounds carry it (l.88). No name and no number of the game is typed here: every expected one is read from the
// made data or from the plan.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadData, recordText } from './helpers.mjs';
import { parseTsv } from '../lib/util.mjs';
import { readLandRuleCarriers, readLandRuleOthers, LandRuleCarrierError, ELITES_SAY, FIGHT_SAYS } from '../lib/landrulecarriers.mjs';

const allViews = loadData('views.json'), view = allViews.landRuleCarriers, prov = loadData('provenance/views.json').landRuleCarriers;
const tables = loadData('tables.json').tables, tablesProv = loadData('provenance/tables.json');
const rosters = loadData('rosters.json'), bossCards = loadData('boss-cards.json'), bossProv = loadData('provenance/boss-cards.json');
const enemyCards = loadData('enemy-cards.json'), enemyProv = loadData('provenance/enemy-cards.json');
const bossesFile = prov.giants.file, elitesFile = prov.others.elitesListed.file, elitesLines = recordText(elitesFile).split('\n');
const wherePath = prov.others.where, whereText = fs.readFileSync(path.join(ROOT, wherePath), 'utf8');
const byPath = new Map();
for (const provs of Object.values(bossProv)) for (const p of provs) if (!byPath.has(p.file)) byPath.set(p.file, { lines: recordText(p.file).split('\n') });
const clone = (v) => JSON.parse(JSON.stringify(v));
const made = (over = {}) => readLandRuleOthers(
  readLandRuleCarriers(tables.landLessons, tablesProv.landLessons, rosters, bossCards, { file: bossesFile, lines: recordText(bossesFile).split('\n') }, allViews.landRuleTargets.order),
  { path: wherePath, ...parseTsv(over.where ?? whereText) }, over.enemyCards ?? enemyCards, enemyProv, { file: elitesFile, lines: over.elitesLines ?? elitesLines },
  rosters, over.bossCards ?? bossCards, bossProv, over.byPath ?? byPath);
const fails = (re, over) => assert.throws(() => made(over), (e) => e instanceof LandRuleCarrierError && re.test(e.message), String(re));
const rows = whereText.split('\n').filter((l) => l !== '');
const rowOf = (kind) => rows.find((l) => l.split('\t')[1] === kind);
const withRow = (old, fresh) => ({ where: rows.map((l) => (l === old ? fresh : l)).join('\n') + '\n' });
const without = (old) => ({ where: rows.filter((l) => l !== old).join('\n') + '\n' });

test('land rule carriers: the elites and the fights are what the reader makes of the plan, each on the line the data names', () => {
  const m = made();
  assert.deepEqual(m.value, view);
  assert.deepEqual(m.provenance, prov);
  let elites = 0, fights = 0;
  for (const rule of view.order) {
    const r = view.rules[rule], p = prov.others.rules[rule] ?? { elites: [], fights: [] }, land = rosters.lands.find((l) => l.code === r.land);
    assert.deepEqual([...new Set(p.elites.map((e) => e.elite))], r.elites, `${rule}: the elites are the casters of the rows' cards`);
    assert.deepEqual(p.fights.map((f) => ({ fight: f.fight, body: f.body })), r.fights, `${rule}: the fights are the rows' fights`);
    for (const e of p.elites) {
      const line = recordText(e.file).split('\n')[e.line - 1];
      assert.ok(e.card.endsWith(`, ${e.elite}`), `${e.card} is a card of ${e.elite}`);
      assert.ok(line.startsWith(`- **${e.field}**`) && (line.includes(rule) || line.includes(rule.slice(0, -1))), `${e.file} line ${e.line} is the ${e.field} of ${e.card} and names ${rule}`);
      assert.equal(land.bodies.filter((b) => b.name === e.elite).length, 1, `${e.elite} is one body of ${r.land}`);
      assert.ok(!r.bodies.includes(e.elite));
    }
    for (const f of p.fights) {
      const line = recordText(f.file).split('\n')[f.line - 1];
      assert.ok(line.startsWith(`- ${f.field}: `) && line.includes(`${FIGHT_SAYS}${rule},`) && line.includes(`${f.body}s`), `${f.file} line ${f.line} says the helpers of ${f.fight}, ${f.body}s, use ${rule}`);
      assert.equal(bossCards[r.land].filter((c) => c.name === f.fight).length, 1, `${f.fight} is one card of the bosses of ${r.land}`);
      assert.ok(r.bodies.includes(f.body), `${f.body} carries ${rule}`);
    }
    elites += r.elites.length; fights += r.fights.length;
    if (r.elites.length + r.fights.length > 0) console.log(`land rule carriers: ${rule} (${r.land}): elites: ${r.elites.join(', ') || 'none'}; fights: ${r.fights.map((f) => `${f.fight} (${f.body})`).join(', ') || 'none'}`);
  }
  assert.equal(prov.counts.elites, elites);
  assert.equal(prov.counts.fights, fights);
  assert.ok(elites > 0 && fights > 0);
  // NOTHING LEFT UNREAD, read here anew: the rules the elites' shared rule lists are the rules that have an elite,
  const said = elitesLines[prov.others.elitesListed.line - 1], from = said.indexOf(ELITES_SAY) + ELITES_SAY.length;
  assert.ok(from >= ELITES_SAY.length);
  const listed = said.slice(from, said.indexOf(')', from)).split(', ').map((w) => w.replaceAll('`', ''));
  assert.deepEqual(listed.sort(), view.order.filter((rule) => view.rules[rule].elites.length > 0).sort());
  // and every line of a boss's file that says the helpers use a land rule is a fight of the view.
  const lines = [];
  for (const [file, md] of byPath) md.lines.forEach((l, i) => { if (l.includes(FIGHT_SAYS)) lines.push(`${file}:${i + 1}`); });
  assert.deepEqual(lines.sort(), view.order.flatMap((rule) => (prov.others.rules[rule]?.fights ?? []).map((f) => `${f.file}:${f.line}`)).sort());
});

test('land rule carriers: the reader of the elites and the fights stops by name', () => {
  const elite = rowOf('elite'), fight = rowOf('fight'), e = elite.split('\t'), f = fight.split('\t');
  const otherRule = view.order.find((rule) => rule !== e[0] && rule !== f[0] && view.rules[rule].land !== view.rules[e[0]].land);
  // the where file: its header, a row short of a column, a rule and a kind it does not know, a row twice, a read that is no pattern, a figure
  fails(/the header must be/, { where: whereText.replace('rule\t', 'rules\t') });
  fails(/a row needs/, withRow(elite, e.slice(0, 3).join('\t')));
  fails(/is no rule of the land rule table/, withRow(elite, ['No such rule', ...e.slice(1)].join('\t')));
  fails(/is none of elite, fight/, withRow(elite, [e[0], 'giant', ...e.slice(2)].join('\t')));
  fails(/stands on two rows/, { where: `${whereText}${elite}\n` });
  fails(/is no read by a pattern/, withRow(elite, [...e.slice(0, 3), 'Strike'].join('\t')));
  fails(/must hold 1 group/, withRow(elite, [...e.slice(0, 3), e[3].replace('(', '(?:')].join('\t')));
  fails(/must hold 2 groups/, withRow(fight, [...f.slice(0, 3), f[3].replace('(', '(?:')].join('\t')));
  fails(/holds a figure/, withRow(elite, [...e.slice(0, 3), e[3].replace(/\/$/, '1/')].join('\t')));
  // an elite: a card the file does not hold, a caster of another land, a field gone, words gone, words of another rule
  fails(/holds no card/, withRow(elite, [e[0], e[1], 'No such card, Nobody', e[3]].join('\t')));
  fails(/is the name of 0 bodies of/, withRow(elite, [otherRule, ...e.slice(1)].join('\t')));
  fails(/has no field/, withRow(elite, [...e.slice(0, 3), `No such field${e[3].slice(e[3].indexOf('/'))}`].join('\t')));
  const i = enemyCards.cards.findIndex((c) => c.file === elitesFile && c.heading === e[2]), field = e[3].slice(0, e[3].indexOf('/'));
  const gone = clone(enemyCards); gone.cards[i].fields[field].raw = 'Other words.';
  fails(/no longer holds the words of the pattern/, { enemyCards: gone });
  const swapped = clone(enemyCards); swapped.cards[i].fields[field].raw = swapped.cards[i].fields[field].raw.replaceAll(e[0], otherRule);
  fails(/are not the rule .* nor one piece of it/, { enemyCards: swapped });
  // the elites' shared rule: gone, and a rule it lists with no row
  const at = prov.others.elitesListed.line - 1;
  fails(/0 lines say/, { elitesLines: elitesLines.map((l, n) => (n === at ? 'Other words.' : l)) });
  fails(/the plan lists the rules a named elite uses/, without(elite));
  // a fight: a boss the land does not hold, its line gone, words gone, another rule's name, a body that does not carry, a line with no row
  fails(/is the name of 0 cards of the bosses of/, withRow(fight, [f[0], f[1], 'No such boss', f[3]].join('\t')));
  const fp = prov.others.rules[f[0]].fights.find((x) => x.fight === f[2]);
  const withFightLine = (text) => ({ byPath: new Map([...byPath].map(([file, md]) => [file, file === fp.file ? { lines: md.lines.map((l, n) => (n === fp.line - 1 ? text : l)) } : md])) });
  const line = byPath.get(fp.file).lines[fp.line - 1];
  fails(/holds 0 lines/, withFightLine('- Other words: none.'));
  fails(/no longer holds the words of the pattern/, withFightLine(`- ${fp.field}: other words.`));
  fails(/use ".*", not /, withFightLine(line.replace(`${FIGHT_SAYS}${f[0]},`, `${FIGHT_SAYS}${otherRule},`)));
  const stranger = rosters.lands.find((l) => l.code === view.rules[f[0]].land).bodies.find((b) => !view.rules[f[0]].bodies.includes(b.name)).name;
  fails(/is no body that carries/, withFightLine(line.replace(`${fp.body}s`, `${stranger}s`)));
  fails(/holds no row of the fight/, without(fight));
});
