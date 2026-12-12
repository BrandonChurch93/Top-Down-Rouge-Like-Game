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
import { readLandRuleCarriers, readLandRuleOthers, LandRuleCarrierError, SAYS, ENDS, ELITES_SAY, FIGHT_SAYS, TABLE } from '../lib/landrulecarriers.mjs';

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

// Made here, and no name of the game: a made-up plan of two rules (a third row names no rule of the caps), their
// bodies, giants, elites and fights, so that every stop of both readers can be met by one change, and its words
// held whole. One fight's card stands on one line, one elite's card is the first of the cards and one's heading
// opens with the parting words; a boss's card stands in a file the reader is not given.
const M_LESSONS = 'made-up/LESSONS.md', M_BOSSES = 'made-up/BOSSES.md', M_ELITES = 'made-up/ELITES.md', M_WHERE = 'made-up/carriers.where.tsv', M_ELSEWHERE = 'made-up/ELSEWHERE.md';
const named = (names) => names.map((name) => ({ name }));
const madeWorld = () => ({
  lessons: { header: ['Land rule', 'Level 1 lesson', 'Level 2 lesson', 'Notes'], order: ['LA', 'LB', 'LC'], rows: {
    LA: { name: 'LA: Thorns', cells: { 'Level 1 lesson': { raw: 'Wolf' }, 'Level 2 lesson': { raw: 'Bear' }, Notes: { raw: 'made here' } } },
    LB: { name: 'LB: Dunes', cells: { 'Level 1 lesson': { raw: 'Scarab' }, 'Level 2 lesson': { raw: 'Viper' }, Notes: { raw: 'made here' } } },
    LC: { name: 'LC: No rule of the caps', cells: {} },
  } },
  lessonsProv: { file: M_LESSONS, lines: { LA: 7, LB: 8, LC: 9 } },
  rosters: { lands: [{ code: 'LA', bodies: named(['Wolf', 'Bear', 'Alpha Wolf', 'Stag']) }, { code: 'LB', bodies: named(['Scarab', 'Viper', 'Guard']) }] },
  bossCards: { LA: [{ name: 'Horse Thief' }, { name: 'Great Wolf', giantOf: 'Wolf' }, { name: 'Great Bear', giantOf: 'Bear' }], LB: [{ name: 'Great Scarab', giantOf: 'Scarab' }, { name: 'Chain Bearer' }] },
  bossLines: [
    '# Made-up bosses',
    `Of the rule. ${SAYS}Great Wolf and Great Bear (Thorns), Great Scarab (Dunes)${ENDS}`,
    '## Horse Thief',
    `- Helpers: lets loose Wolfs. They ${FIGHT_SAYS}Thorns, here.`,
    '## Great Wolf', '- Words: none.', '## Great Bear', '## Great Scarab',
    '## Chain Bearer', '- Words: none.', `- Helpers: calls Vipers. They ${FIGHT_SAYS}Dunes, here.`,
  ],
  ruleNames: ['Thorns', 'Dunes'],
  enemyCards: { cards: [
    { heading: 'Lunge, Alpha Wolf', file: M_ELITES, fields: { Strike: { raw: 'It attempts one Thorn warned.' } } },
    { heading: ', Guard', file: M_ELITES, fields: { Strike: { raw: 'It lays Dunes across.' } } },
    { heading: 'Twin, Stag', file: M_ELITES, fields: {} }, { heading: 'Twin, Stag', file: M_ELITES, fields: {} },
    { heading: 'Bite, Wolf', file: M_ELITES, fields: { Strike: { raw: 'It attempts one Thorn warned.' } } },
    { heading: 'Lunge, Alpha Wolf', file: 'made-up/OTHER.md', fields: {} },
  ] },
  enemyProv: { cards: [{ line: 3, fields: { Strike: 5 } }, { line: 9, fields: { Strike: 11 } }, { line: 13, fields: {} }, { line: 15, fields: {} }, { line: 17, fields: { Strike: 19 } }, { line: 2, fields: {} }] },
  elitesLines: ['# Made-up elites', `Shared: ${ELITES_SAY}\`Thorns\`, \`Dunes\`) keeps it.`],
  bossProv: { LA: [{ file: M_BOSSES, line: 4, endLine: 4 }, { file: M_BOSSES, line: 5, endLine: 6 }, { file: M_BOSSES, line: 7, endLine: 7 }], LB: [{ file: M_BOSSES, line: 8, endLine: 8 }, { file: M_BOSSES, line: 9, endLine: 11 }], LC: [{ file: M_ELSEWHERE, line: 1, endLine: 2 }] },
  rows: [
    ['Thorns', 'elite', 'Lunge, Alpha Wolf', 'Strike/attempts one (.+?) warned/'],
    ['Dunes', 'elite', ', Guard', 'Strike/lays (.+?) across/'],
    ['Thorns', 'fight', 'Horse Thief', `Helpers/lets loose (.+?)s\\. They ${FIGHT_SAYS}([^,]+),/`],
    ['Dunes', 'fight', 'Chain Bearer', `Helpers/calls (.+?)s\\. They ${FIGHT_SAYS}([^,]+),/`],
  ],
  header: 'rule\tkind\tcard\tread',
});
const madeBare = (w) => readLandRuleCarriers(w.lessons, w.lessonsProv, w.rosters, w.bossCards, { file: M_BOSSES, lines: w.bossLines }, w.ruleNames);
const madeWhole = (w) => readLandRuleOthers(madeBare(w), { path: M_WHERE, text: `${[w.header, ...w.rows.map((r) => r.join('\t'))].join('\n')}\n` }, w.enemyCards, w.enemyProv, { file: M_ELITES, lines: w.elitesLines }, w.rosters, w.bossCards, w.bossProv, w.byPath ?? new Map([[M_BOSSES, { lines: w.bossLines }]]));
const madeStops = (message, change, run = madeWhole) => {
  const w = madeWorld(); change(w);
  assert.throws(() => run(w), (e) => { assert.ok(e instanceof LandRuleCarrierError, `${message}: ${e.stack}`); assert.equal(e.message, `view landRuleCarriers: ${message}`); return true; }, message);
};

test('land rule carriers: a made-up plan reads to its bodies, giants, elites and fights, each on its own line', () => {
  const w = madeWorld(), m = madeWhole(w);
  const bodies = (land) => ['Level 1 lesson', 'Level 2 lesson'].map((c) => w.lessons.rows[land].cells[c].raw);
  assert.deepEqual(m.value, { order: w.ruleNames, rules: {
    Thorns: { rule: 'Thorns', land: 'LA', bodies: bodies('LA'), giants: [{ name: 'Great Wolf', body: 'Wolf' }, { name: 'Great Bear', body: 'Bear' }], elites: ['Alpha Wolf'], fights: [{ fight: 'Horse Thief', body: 'Wolf' }] },
    Dunes: { rule: 'Dunes', land: 'LB', bodies: bodies('LB'), giants: [{ name: 'Great Scarab', body: 'Scarab' }], elites: ['Guard'], fights: [{ fight: 'Chain Bearer', body: 'Viper' }] },
  } });
  const rowOf = (card) => w.rows.findIndex((r) => r[2] === card), whereOf = (card) => ({ file: M_WHERE, line: rowOf(card) + 2 });
  const elite = (elite, card) => { const i = w.enemyCards.cards.findIndex((c) => c.heading === card); return { elite, card, field: 'Strike', file: M_ELITES, line: w.enemyProv.cards[i].fields.Strike, read: w.rows[rowOf(card)][3], where: whereOf(card) }; };
  const fight = (fight, body, text) => ({ fight, body, field: 'Helpers', file: M_BOSSES, line: w.bossLines.findIndex((l) => l.includes(text)) + 1, read: w.rows[rowOf(fight)][3], where: whereOf(fight) });
  const p = m.provenance, how = p.how;
  assert.deepEqual({ ...p, how: '' }, {
    file: M_LESSONS, line: w.lessonsProv.lines.LA, table: TABLE, rules: { Thorns: { line: w.lessonsProv.lines.LA }, Dunes: { line: w.lessonsProv.lines.LB } },
    giants: { file: M_BOSSES, line: w.bossLines.findIndex((l) => l.includes(SAYS)) + 1 }, how: '',
    counts: { rules: 2, bodies: bodies('LA').length + bodies('LB').length, giants: 3, elites: 2, fights: 2 },
    others: { where: M_WHERE, elitesListed: { file: M_ELITES, line: w.elitesLines.findIndex((l) => l.includes(ELITES_SAY)) + 1 }, rules: {
      Thorns: { elites: [elite('Alpha Wolf', 'Lunge, Alpha Wolf')], fights: [fight('Horse Thief', 'Wolf', 'Wolfs')] },
      Dunes: { elites: [elite('Guard', ', Guard')], fights: [fight('Chain Bearer', 'Viper', 'Vipers')] },
    } },
  });
  for (const words of [TABLE, SAYS, ENDS, M_WHERE, ELITES_SAY, FIGHT_SAYS.trim()]) assert.ok(how.includes(words), `the how names "${words}"`);
  // An elite with two cards is one elite, and both cards stand in the provenance.
  const two = madeWorld();
  two.enemyCards.cards.push({ heading: 'Howl, Alpha Wolf', file: M_ELITES, fields: { Strike: { raw: 'It attempts one Thorns warned.' } } });
  two.enemyProv.cards.push({ line: 21, fields: { Strike: 23 } });
  two.rows.push(['Thorns', 'elite', 'Howl, Alpha Wolf', w.rows[0][3]]);
  const t = madeWhole(two);
  assert.deepEqual(t.value.rules.Thorns.elites, ['Alpha Wolf']);
  assert.deepEqual(t.provenance.others.rules.Thorns.elites.map((e) => [e.card, e.line, e.where.line]), [['Lunge, Alpha Wolf', 5, 2], ['Howl, Alpha Wolf', 23, two.rows.length + 1]]);
  assert.equal(t.provenance.counts.elites, 2);
});

test('land rule carriers: on a made-up plan every stop of the reader of the bodies and the giants says its own words', () => {
  const at = (line) => `${M_LESSONS}:${line}`, giants = `${M_BOSSES}:2`, stops = (message, change) => madeStops(message, change, madeBare);
  const sentence = (w, from, to) => { w.bossLines[1] = w.bossLines[1].replace(from, to); };
  stops(`${M_LESSONS}: the table ${TABLE} holds no column of a lesson ("Level <n> lesson")`, (w) => { w.lessons.header = ['Land rule', 'Notes']; });
  stops(`${at(7)}: the row "Thorns" does not read "<land>: <rule>"`, (w) => { w.lessons.rows.LA.name = 'Thorns'; });
  stops(`${at(7)}: the row "LA: " does not read "<land>: <rule>"`, (w) => { w.lessons.rows.LA.name = 'LA: '; });
  stops(`${at(9)}: two rows name the rule "Thorns"`, (w) => { w.lessons.rows.LC.name = 'LC: Thorns'; });
  stops(`${at(7)}: 0 lands of the rosters have the code LA`, (w) => { w.rosters.lands.shift(); });
  stops(`${at(7)}: 2 lands of the rosters have the code LA`, (w) => { w.rosters.lands.push(w.rosters.lands[0]); });
  stops(`${at(8)}: the row of Dunes holds no cell "Level 2 lesson"`, (w) => { delete w.lessons.rows.LB.cells['Level 2 lesson']; });
  stops(`${at(8)}: "Nobody", the cell "Level 2 lesson" of Dunes, is the name of 0 bodies of LB`, (w) => { w.lessons.rows.LB.cells['Level 2 lesson'].raw = 'Nobody'; });
  stops(`${at(8)}: the row of Dunes names one body twice`, (w) => { w.lessons.rows.LB.cells['Level 2 lesson'].raw = 'Scarab'; });
  stops(`${M_LESSONS}: the rules of the table ${TABLE} (Thorns, Dunes) are not the rules of the table of caps in its order (Dunes, Thorns)`, (w) => { w.ruleNames.reverse(); });
  stops(`${M_LESSONS}: the rules of the table ${TABLE} (none) are not the rules of the table of caps in its order (Made here)`, (w) => { w.ruleNames = ['Made here']; });
  stops(`${M_BOSSES}: 0 lines say "${SAYS.trim()}"; one is read`, (w) => { w.bossLines[1] = 'Other words.'; });
  stops(`${M_BOSSES}: 2 lines say "${SAYS.trim()}"; one is read`, (w) => { w.bossLines.push(w.bossLines[1]); });
  stops(`${giants}: the list of the giants does not end with "${ENDS.trim()}"`, (w) => sentence(w, ENDS, '.'));
  stops(`${giants}: "Great Scarab" does not read "<giants> (<rule>)"`, (w) => sentence(w, ' (Dunes)', ''));
  stops(`${giants}: "Made here" is no rule of the land rule table (Thorns, Dunes)`, (w) => sentence(w, '(Dunes)', '(Made here)'));
  stops(`${giants}: the list names the rule "Thorns" twice`, (w) => { sentence(w, ENDS, `, Great Bear (Thorns)${ENDS}`); sentence(w, ' and Great Bear', ''); });
  stops(`${giants}: the list names "Great Wolf" twice`, (w) => sentence(w, 'Great Bear', 'Great Wolf'));
  stops(`${giants}: "Chain Bearer" (Dunes) is the name of 0 giants of LB`, (w) => sentence(w, 'Great Scarab', 'Chain Bearer'));
  stops(`${giants}: "Great Stag" is no body that carries Thorns made large (Wolf, Bear)`, (w) => { w.bossCards.LA.push({ name: 'Great Stag', giantOf: 'Stag' }); sentence(w, 'Great Bear', 'Great Stag'); });
});

test('land rule carriers: on a made-up plan every stop of the where file\'s rows and reads says its own words', () => {
  const row = (n) => `${M_WHERE} line ${n}`, read = (w, i, r) => { w.rows[i] = [...w.rows[i].slice(0, 3), r]; };
  madeStops(`${M_WHERE}: the header must be rule, kind, card, read`, (w) => { w.header = 'rules\tkind\tcard\tread'; });
  const needs = `${row(2)}: a row needs rule, kind, card, read`;
  madeStops(needs, (w) => { w.rows[0] = [...w.rows[0], 'made here']; });
  for (const c of [0, 1, 2, 3]) madeStops(needs, (w) => { w.rows[0] = w.rows[0].map((x, i) => (i === c ? '' : x)); });
  madeStops(`${row(2)}: "Made here" is no rule of the land rule table (Thorns, Dunes)`, (w) => { w.rows[0][0] = 'Made here'; });
  madeStops(`${row(6)}: the elite "Lunge, Alpha Wolf" of Thorns stands on two rows`, (w) => { w.rows.push([...w.rows[0]]); });
  madeStops(`${row(2)}: "giant" is none of elite, fight`, (w) => { w.rows[0][1] = 'giant'; });
  // A read: no field before the pattern, no pattern, a pattern not closed or empty, not compiling, of too few or too many groups, holding a figure.
  const noPattern = (r) => `${row(2)}: the read "${r}" is no read by a pattern (Field/pattern/)`;
  for (const r of ['/attempts one (.+?) warned/', 'Strike', 'Strike/attempts one (.+?) warned', 'Strike//']) madeStops(noPattern(r), (w) => read(w, 0, r));
  const oneGroup = (r) => `${row(2)}: the pattern of the read "${r}" must hold 1 group`;
  for (const r of ['Strike/x/', 'Strike/attempts one .+? warned/', 'Strike/attempts (one) (.+?) warned/']) madeStops(oneGroup(r), (w) => read(w, 0, r));
  let why; try { new RegExp('('); } catch (e) { why = e.message; }
  madeStops(`${row(2)}: the pattern of the read "Strike/(/" does not compile: ${why}`, (w) => read(w, 0, 'Strike/(/'));
  madeStops(`${row(2)}: the pattern of the read "Strike/attempts 1 (.+?) warned/" holds a figure; a number of the plan is never typed here`, (w) => read(w, 0, 'Strike/attempts 1 (.+?) warned/'));
  const fightRead = madeWorld().rows[2][3];
  for (const r of [fightRead.replace('([^,]+)', '[^,]+'), fightRead.replace('lets', '(lets)')]) madeStops(`${row(4)}: the pattern of the read "${r}" must hold 2 groups`, (w) => read(w, 2, r));
});

test('land rule carriers: on a made-up plan every stop of an elite\'s row, of a fight\'s row and of what is left unread says its own words', () => {
  const row = (n) => `${M_WHERE} line ${n}`, read = (w, i, r) => { w.rows[i] = [...w.rows[i].slice(0, 3), r]; };
  const caster = (name, card, found, land, rule) => `${row(2)}: "${name}", the caster of the card "${card}" (the words after the last ", " of its heading), is the name of ${found} bodies of ${land}, the land of ${rule}`;
  // An elite's row.
  madeStops(`${row(2)}: ${M_ELITES} holds no card "Made here, Alpha Wolf"`, (w) => { w.rows[0][2] = 'Made here, Alpha Wolf'; });
  madeStops(`${row(2)}: ${M_ELITES} holds the card "Twin, Stag" twice`, (w) => { w.rows[0][2] = 'Twin, Stag'; });
  madeStops(caster('Alpha Wolf', 'Lunge, Alpha Wolf', 0, 'LB', 'Dunes'), (w) => { w.rows[0][0] = 'Dunes'; });
  madeStops(caster('Nobody', 'Nobody', 0, 'LA', 'Thorns'), (w) => { w.enemyCards.cards[0].heading = 'Nobody'; w.rows[0][2] = 'Nobody'; });
  madeStops(caster('Alpha Wolf', 'Lunge, Alpha Wolf', 2, 'LA', 'Thorns'), (w) => { w.rosters.lands[0].bodies.push({ name: 'Alpha Wolf' }); });
  madeStops(`${row(2)}: "Wolf" is a body of the land rule table's row of Thorns; it is no elite's row`, (w) => { w.rows[0][2] = 'Bite, Wolf'; });
  madeStops(`${row(2)}: the card "Lunge, Alpha Wolf" has no field When`, (w) => read(w, 0, 'When/attempts one (.+?) warned/'));
  madeStops(`${row(2)}: the Strike of "Lunge, Alpha Wolf" no longer holds the words of the pattern /attempts one (.+?) warned/`, (w) => { w.enemyCards.cards[0].fields.Strike.raw = 'Other words.'; });
  madeStops(`${row(2)}: "Dune", the words of the pattern /attempts one (.+?) warned/ in the Strike of "Lunge, Alpha Wolf", are not the rule Thorns nor one piece of it`, (w) => { w.enemyCards.cards[0].fields.Strike.raw = 'It attempts one Dune warned.'; });
  // A fight's row: its card, the lines the card stands on, the one line of its field, and what that line says.
  madeStops(`${row(4)}: "Made here" is the name of 0 cards of the bosses of LA, the land of Thorns`, (w) => { w.rows[2][2] = 'Made here'; });
  madeStops(`${row(4)}: "Horse Thief" is the name of 2 cards of the bosses of LA, the land of Thorns`, (w) => { w.bossCards.LA.push({ name: 'Horse Thief' }); });
  madeStops(`${row(4)}: "Horse Thief" is the name of 0 cards of the bosses of LB, the land of Dunes`, (w) => { w.rows[2][0] = 'Dunes'; });
  const noLines = (n, card) => `${row(n)}: the card of ${card} stands on no lines of the plan`;
  madeStops(noLines(4, 'Horse Thief'), (w) => { w.bossProv.LA.shift(); w.bossCards.LA.push(w.bossCards.LA.shift()); });
  madeStops(noLines(4, 'Horse Thief'), (w) => { delete w.bossProv.LA; });
  madeStops(noLines(4, 'Horse Thief'), (w) => { w.bossProv.LA[0].file = M_ELSEWHERE; });
  madeStops(noLines(4, 'Horse Thief'), (w) => { w.bossProv.LA[0].line = 0; });
  madeStops(noLines(5, 'Chain Bearer'), (w) => { w.bossProv.LB[1].endLine = w.bossProv.LB[1].line - 1; });
  madeStops(`${row(4)}: ${M_BOSSES}: the card of Horse Thief (lines 4 to 4) holds 0 lines "- Words:"`, (w) => { w.rows[2][3] = w.rows[2][3].replace('Helpers', 'Words'); });
  madeStops(`${row(5)}: ${M_BOSSES}: the card of Chain Bearer (lines 9 to 11) holds 2 lines "- Helpers:"`, (w) => { w.bossLines[9] = w.bossLines[10]; });
  madeStops(`${row(4)}: ${M_BOSSES}:4: the line "- Helpers:" of Horse Thief no longer holds the words of the pattern /${madeWorld().rows[2][3].slice('Helpers/'.length, -1)}/`, (w) => { w.bossLines[3] = '- Helpers: other words.'; });
  madeStops(`${row(4)}: ${M_BOSSES}:4: the helpers of Horse Thief use "Dunes", not Thorns`, (w) => { w.bossLines[3] = w.bossLines[3].replace('Thorns', 'Dunes'); });
  madeStops(`${row(4)}: ${M_BOSSES}:4: "Stag", the helpers of Horse Thief, is no body that carries Thorns (Wolf, Bear)`, (w) => { w.bossLines[3] = w.bossLines[3].replace('Wolfs', 'Stags'); });
  // No elite left unread: the one line of the elites' shared rule, its list, and the rules with an elite's row.
  const says = (n) => `${M_ELITES}: ${n} lines say "${ELITES_SAY.trim()}"; one is read`, listed = `${M_ELITES}:2`;
  madeStops(says(0), (w) => { w.elitesLines[1] = 'Other words.'; });
  madeStops(says(2), (w) => { w.elitesLines.push(w.elitesLines[1]); });
  madeStops(`${listed}: the list of the rules a named elite uses does not close`, (w) => { w.elitesLines[1] = w.elitesLines[1].replace(')', ''); });
  madeStops(`${listed}: "Made here", a rule a named elite uses, is no rule of the land rule table (Thorns, Dunes)`, (w) => { w.elitesLines[1] = w.elitesLines[1].replace('`Dunes`', '`Made here`'); });
  const gives = (to) => `${listed}: the plan lists the rules a named elite uses (Thorns, Dunes); the rows of ${M_WHERE} give an elite to ${to}`;
  madeStops(gives('Thorns'), (w) => { w.rows.splice(1, 1); });
  madeStops(gives('none'), (w) => { w.rows.splice(0, 2); });
  // No fight left unread: a line that says the helpers use a rule and has no row, on a card's last line, on a
  // card of one line, and in a file the reader was not given before.
  const unread = (file, n, land) => `${file}:${n}: a card of the bosses of ${land} says its helpers "${FIGHT_SAYS.trim()}" a rule, and ${M_WHERE} holds no row of the fight`;
  madeStops(unread(M_BOSSES, 11, 'LB'), (w) => { w.rows.splice(3, 1); });
  madeStops(unread(M_BOSSES, 4, 'LA'), (w) => { w.rows.splice(2, 1); });
  madeStops(unread(M_ELSEWHERE, 2, 'LC'), (w) => { w.byPath = new Map([[M_BOSSES, { lines: w.bossLines }], [M_ELSEWHERE, { lines: ['# Made here', `They ${FIGHT_SAYS}Thorns, here.`] }]]); });
});
