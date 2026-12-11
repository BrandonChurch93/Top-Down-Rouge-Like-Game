// The views: each stands on its plan file and line, holds only numbers of the plan's own text, and agrees
// with what the rest of the data reads from other lines of the plan. A text a reader cannot read fails the build.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, CONFIG, loadData, numbersIn, recordText } from './helpers.mjs';
import { parseMd } from '../lib/md.mjs';
import { readViews, readBossHelperCaps, ViewError, NUMBER_WORDS } from '../lib/views.mjs';
import { readEnemyAttacks } from '../lib/attacks.mjs';
import { dropAddresses } from '../lib/util.mjs';

const views = loadData('views.json');
const prov = loadData('provenance/views.json');
const settings = loadData('settings.json');
const settingsProv = loadData('provenance/settings.json');
const levels = loadData('levels.json');
// These tests hold the views against the plan. A number of the prose that a line of pipeline/OVERRIDES.tsv changed
// is put back here to the plan's value, which its record keeps; the lines themselves are tested in data.test.mjs.
for (const [name, p] of Object.entries(prov.prose.values)) {
  if (!p.overridden) continue;
  assert.equal(views.prose[name].overridden, true, name);
  views.prose[name].value = Number(p.overridden.plan_value);
  delete views.prose[name].overridden;
}
const planLine = (file, n) => recordText(file).split('\n')[n - 1];
const readPlan = (dir, byPath) => { for (const f of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) { if (f.isDirectory()) readPlan(`${dir}/${f.name}`, byPath); else if (f.name.endsWith('.md')) byPath.set(`${dir}/${f.name}`, parseMd(fs.readFileSync(path.join(ROOT, dir, f.name), 'utf8'))); } };
const flat = (rows) => rows.flatMap((r) => r.times_s);
// The views readViews makes: every view but the ones made over the enemy cards (lib/attacks.mjs), the boss cards,
// the text file's rows and the type roles (lib/extras.mjs; their tests are in extras.test.mjs) and the defaults of the composed keys (lib/composedefaults.mjs) and the children of the roster bodies (lib/rosterchildren.mjs) and the targets of the land rules (lib/landruletargets.mjs) and the two lists of the line rule (lib/linebreakrules.mjs) and the minute pattern inside a level (lib/minutepattern.mjs) and the fixed place of the touch stick (lib/touchstickplace.mjs; its test is touchstickplace.test.mjs) and the most flashes of a body in a second (lib/hitflashmost.mjs; its test is hitflashmost.test.mjs) and the pose rates of a regular's walk (lib/regularmoveposerate.mjs; its test is regularmoveposerate.test.mjs) and the key of the name of a land's rule (lib/landrulenames.mjs; its test is landrulenames.test.mjs) and the words of the land rules' own cards (lib/landrulewords.mjs; its test is landrulewords.test.mjs) and the words of the lords' cards (lib/lordwords.mjs; its test is lordwords.test.mjs) and the lists of bodies of the elites' cards (lib/elitenames.mjs; its test is elitenames.test.mjs) and the bodies and the giants that carry a land's rule (lib/landrulecarriers.mjs; its test is landrulecarriers.test.mjs).
const { enemyAttacks: attacks, eliteAttacks: _eliteAttacks, behaviourAttacks: _behaviourAttacks, inheritedAttacks: _inheritedAttacks, landRuleAttacks: _landRuleAttacks, landRuleWords: _landRuleWords, lordNumbers: _lordNumbers, lordWords: _lordWords, eliteNames: _eliteNames, elitePlanters: _elitePlanters, cueNumbers: _cueNumbers, firstMeetings: _firstMeetings, tougherTierStart: _tougherTierStart, oneBarBosses: _oneBarBosses, relicTagFills: _relicTagFills, eliteSummons: _eliteSummons, bossSignatures: _bossSignatures, cardOverrides: _cardOverrides, roleCaps: _roleCaps, touchStickPlace: _touchStickPlace, hitFlashMostPerS: _hitFlashMostPerS, regularMovePoseRate: _regularMovePoseRate, landRuleNames: _landRuleNames, kitNumbers: _kitNumbers, courtyardPillars: _courtyardPillars, lordFights: _lordFights, eliteBodies: _eliteBodies, landMults: _landMults, lordRules: _lordRules, eliteTrims: _eliteTrims, eliteTrimNumbers: _eliteTrimNumbers, bestiaryWords: _bestiaryWords, bestiaryClasses: _bestiaryClasses, runnerLands: _runnerLands, runnerStrongerSpill: _runnerStrongerSpill, rosterRaises: _rosterRaises, eliteMoveSounds: _eliteMoveSounds, unlocks: _unlocks, picks: _picks, bossHelperCaps: helperCaps, relicCardLines: _cardLines, fieldNumberSizes: _numberSizes, composeDefaults: _composeDefaults, rosterChildren: _rosterChildren, landRuleTargets: _landRuleTargets, landRuleCarriers: _landRuleCarriers, lineBreakRules: _lineBreakRules, handNames: _handNames, minutePattern: _minutePattern, ...viewsOfThePlan } = views;

test('views: every view has its plan file and line; a view of a setting stands on the setting\'s own line', () => {
  assert.deepEqual(Object.keys(views).sort(), Object.keys(prov).sort());
  for (const [name, v] of Object.entries(views)) {
    const p = prov[name];
    assert.ok(p.file && p.line > 0 && typeof p.how === 'string', name);
    const line = planLine(p.file, p.line);
    if (v.setting) {
      assert.deepEqual({ file: p.file, line: p.line }, { file: settingsProv[v.setting].file, line: settingsProv[v.setting].line }, name);
      assert.ok(line.includes(`\`${v.setting}\``) && line.includes(settings[v.setting].raw), `${p.file}:${p.line}`);
    }
  }
  assert.equal(loadData('MANIFEST.json').counts.views.views, Object.keys(views).length);
});

test('views: the times of bosses and elites are the numbers of the setting\'s text, and every level has one row', () => {
  for (const name of ['bossTimes', 'eliteTimes']) {
    const v = views[name];
    const raw = settings[v.setting].raw;
    const inText = raw.split('; ').flatMap((g) => numbersIn(g.replace(/\([^()]*\)$/, '')));
    assert.deepEqual(flat(v.rows), inText, name);
    const all = v.rows.flatMap((r) => r.levels).sort((a, b) => a - b);
    const numbers = [...new Set(levels.lands.flatMap((l) => l.levels.map((x) => x.level)))].sort((a, b) => a - b);
    assert.deepEqual(all, numbers, `${name}: the rows do not cover the levels of the data once each`);
    v.rows.forEach((r, i) => {
      const t = prov[name].rows[i];
      const line = planLine(t.file, t.line);
      assert.ok(line.includes(t.label));
      for (const s of r.times_s) assert.ok(line.includes(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`), `${t.file}:${t.line} holds no clock of ${s} s`);
      for (const [word, s] of Object.entries(r.marked)) { assert.ok(r.times_s.includes(s)); assert.ok(raw.includes(`${word} ${s}`)); }
    });
  }
});

test('views: the boss times of a level are the times of that level\'s fights in every land (levels.json, read from other lines)', () => {
  let n = 0;
  for (const land of levels.lands) for (const lv of land.levels) {
    const row = views.bossTimes.rows.find((r) => r.levels.includes(lv.level));
    assert.deepEqual(lv.fights.map((f) => f.at_s), row.times_s, `land ${land.number} level ${lv.level}`);
    const lord = lv.fights.filter((f) => f.lord).map((f) => f.at_s);
    assert.deepEqual(Object.values(row.marked), lord, `land ${land.number} level ${lv.level}: the marked time is not the lord's`);
    const elites = lv.columns?.Elites?.value;
    if (Array.isArray(elites)) { assert.deepEqual(elites, views.eliteTimes.rows.find((r) => r.levels.includes(lv.level)).times_s); n++; }
  }
  assert.ok(n > 0, 'no level of the data carries its elites\' times to hold the view against');
});

test('views: the lists by level length are of the two level lengths the settings hold; the quarter marks are a quarter, a half and three quarters', () => {
  const lengths = [settings.level_length_s.value, settings.lord_level_length_s.value].sort((a, b) => a - b);
  for (const name of ['quarterBonusMarks', 'goldRunnerTimes']) {
    assert.deepEqual(views[name].rows.map((r) => r.levelLength_s).sort((a, b) => a - b), lengths, name);
    for (const r of views[name].rows) assert.ok(r.times_s.every((t) => Number.isInteger(t) && t > 0 && t < r.levelLength_s));
  }
  for (const r of views.quarterBonusMarks.rows) assert.deepEqual(r.times_s, [r.levelLength_s / 4, r.levelLength_s / 2, (r.levelLength_s * 3) / 4]);
  const raw = settings[views.goldRunnerTimes.setting].raw;
  assert.deepEqual(views.goldRunnerTimes.rows.flatMap((r) => [...r.times_s, r.levelLength_s / 60]), numbersIn(raw));
});

test('views: the card weights and the chest shift are the words and numbers of their settings', () => {
  const cw = views.cardWeights, raw = settings[cw.setting].raw;
  const inOrder = cw.order.flatMap((w) => [cw.weights[w], ...(cw.inBrackets[w] ? [cw.inBrackets[w].weight] : [])]);
  assert.deepEqual(inOrder, numbersIn(raw.replace(/[a-z ]+/g, ' ')));
  for (const w of cw.order) assert.ok(raw.includes(`${w} ${cw.weights[w]}`));
  for (const [w, b] of Object.entries(cw.inBrackets)) assert.ok(raw.includes(`${w} ${cw.weights[w]} (${b.words} ${b.weight})`));
  assert.deepEqual(Object.keys(cw.weights).sort(), [...cw.order].sort());

  const gb = views.gamblersBonesChestShift;
  assert.deepEqual(settings[gb.setting].raw.match(/\d+/g).map(Number), [gb.perRank[0].points, gb.perRank[0].fromItems, gb.perRank[0].toItems, gb.perRank[1].points, gb.perRank[1].toItems, gb.example.rank, ...gb.example.odds]);
  // The odds the text names for its one rank are the base odds of a chest moved by the points of that many ranks.
  const base = settings.chest_odds.value;
  const moved = { ...base };
  for (const s of gb.perRank) { moved[s.fromItems] -= s.points * gb.example.rank; moved[s.toItems] += s.points * gb.example.rank; }
  assert.deepEqual(Object.keys(base).map((k) => moved[k]), gb.example.odds);
});

test('views: the frame stall is read from the prose, flagged so, and no setting holds it', () => {
  const v = views.frameStallPause, p = prov.frameStallPause;
  assert.equal(v.readFromProse, true);
  assert.ok(planLine(p.file, p.line).includes(`\`${v.raw}\``));
  assert.equal(Number(v.raw.split(' ')[0]), v.value_s);
  const onLine = Object.entries(settingsProv).filter(([, sp]) => sp.file === p.file && sp.line === p.line).map(([n]) => n);
  for (const n of onLine) assert.notEqual(settings[n].value, v.value_s, `${n} holds it: the view is not needed`);
});

test('views: the build fails when the words a pointer names are gone from the plan, or a setting\'s text is not the shape read', () => {
  const planDir = path.dirname(CONFIG.plan.door);
  const byPath = new Map();
  readPlan(planDir, byPath);
  const wherePath = 'pipeline/views.where.tsv';
  const text = fs.readFileSync(path.join(ROOT, wherePath), 'utf8');
  const run = (where, s = settings) => readViews(byPath, planDir, s, settingsProv, { path: wherePath, text: where });
  assert.deepEqual(run(text).values, viewsOfThePlan);
  const lines = text.split('\n');
  const cells = lines[1].split('\t');
  assert.throws(() => run([lines[0], [cells[0], cells[1], `${cells[2]} (words that are not there)`].join('\t'), ...lines.slice(2)].join('\n')), ViewError);
  for (const name of Object.values(views).map((v) => v.setting).filter(Boolean)) {
    const changed = { ...settings, [name]: { ...settings[name], raw: `${settings[name].raw} and more` } };
    assert.throws(() => run(text, changed), ViewError, name);
  }
});

test('views: every value of the prose stands once in the plan, on the line its record names, with the numbers of its words; none is a setting', () => {
  const names = Object.keys(views.prose);
  assert.ok(names.length > 0);
  assert.deepEqual(Object.keys(prov.prose.values).sort(), [...names].sort());
  for (const name of names) {
    const v = views.prose[name], p = prov.prose.values[name];
    assert.equal(v.readFromProse, true, name);
    assert.ok(planLine(p.file, p.line).includes(v.raw), `${name}: ${p.file}:${p.line}`);
    assert.equal(fs.readFileSync(path.join(ROOT, p.file), 'utf8').split(v.raw).length - 1, 1, `${name}: the words stand once`);
    assert.ok(!Object.hasOwn(settings, name), `${name} is no setting`);
    assert.ok((v.value === undefined) !== (v.values === undefined), name);
    const got = v.values ?? [v.value];
    // a span in code marks that begins with a number is a number of the plan (`0.00 L`); any other is a name
    const digits = numbersIn(v.raw.replace(/`([^`]*)`/g, (m, span) => (/^\d/.test(span) ? span : '')));
    const inWords = got.filter((n) => !digits.includes(n));
    // a number that is no figure of the words stands in them as a number word (a row of several names keeps
    // the same words for each, so the figures of the other names say nothing of this one), or the words hold
    // fewer figures than numbers (a figure inside a name's code marks, a list)
    const asWord = (n) => Object.entries(NUMBER_WORDS).some(([word, k]) => k === n && new RegExp('\\b' + word + '\\b', 'i').test(v.raw));
    assert.ok(inWords.every(asWord) || digits.length < got.length, `${name}: ${got} of "${v.raw}"`);
    for (const n of got) assert.equal(typeof n, 'number', name);
  }
});

test('views: a row of the where file that types a number, or whose words stand twice or not at all, fails the build', () => {
  const planDir = path.dirname(CONFIG.plan.door);
  const byPath = new Map();
  readPlan(planDir, byPath);
  const wherePath = 'pipeline/views.where.tsv';
  const text = fs.readFileSync(path.join(ROOT, wherePath), 'utf8').trimEnd();
  const run = (extra) => readViews(byPath, planDir, settings, settingsProv, { path: wherePath, text: `${text}\n${extra}\n` });
  const name = Object.keys(views.prose)[0], p = prov.prose.values[name];
  const file = path.basename(p.file);
  assert.throws(() => run(['a_new_view', file, views.prose[name].raw].join('\t')), /a number of the plan is never typed/);
  assert.throws(() => run(['a_new_view', file, '<n> s'].join('\t')), /once is needed/);
  assert.throws(() => run(['a_new_view', file, 'words the plan does not hold <n>'].join('\t')), /stand 0 times/);
  assert.throws(() => run([name, file, 'x <n>'].join('\t')), ViewError);
});

test('views: of several names for one sentence, a figure takes its unit over "to", "and" or a comma from the next place, and a number written as a word takes none from a later place', () => {
  const rows = fs.readFileSync(path.join(ROOT, 'pipeline/views.where.tsv'), 'utf8').trimEnd().split('\n').map((l) => l.split('\t')).filter((r) => r[0].includes(', '));
  const direct = (tail) => /^\)?(?: |-(?=degree))?(L\/s|deg\/s|degrees|degree|deg|ms|mm|pt|px|s|L|%)(?![A-Za-z])/.test(tail);
  let words = 0, taken = 0;
  for (const [view, , pattern] of rows) {
    const names = view.split(', '), kinds = pattern.match(/<n>|<w>/g), tails = pattern.split(/<n>|<w>/).slice(1);
    assert.equal(kinds.length, names.length, view);
    names.forEach((name, i) => {
      if (direct(tails[i]) || i + 1 >= names.length || !/^(?: to| and|,) $/.test(tails[i])) return;
      if (kinds[i] === '<w>') { assert.equal(views.prose[name].unit, '', `${name}: a count in a word`); words++; }
      else { assert.equal(views.prose[name].unit, views.prose[names[i + 1]].unit, `${name}: the unit of the next place`); taken++; }
    });
  }
  assert.ok(words > 0 && taken > 0, `${words} written as words, ${taken} figures`);
});

test('kit cards: every "**Card" line of the bosses file is a card; a field stands on its own bullet; the label\'s time and every named measure are numbers of that bullet', () => {
  const kit = loadData('kit-cards.json'), prov = loadData('provenance/kit-cards.json');
  const lines = fs.readFileSync(path.join(ROOT, kit.file), 'utf8').split('\n');
  assert.equal(kit.order.length, lines.filter((l) => l.startsWith('**Card ')).length);
  assert.deepEqual(Object.keys(kit.cards).sort(), [...kit.order].sort());
  let named = 0;
  for (const code of kit.order) {
    const card = kit.cards[code], p = prov[code];
    assert.ok(lines[p.line - 1].startsWith(`**Card ${code}: ${card.name}** (${card.who})`), code);
    assert.deepEqual(Object.keys(card.fields).sort(), [...card.fieldOrder].sort());
    for (const label of card.fieldOrder) {
      const f = card.fields[label], line = dropAddresses(lines[p.fields[label] - 1]);
      assert.ok(line.startsWith(`- ${label}`) && line.endsWith(f.raw), `${code} ${label}`);
      const numbers = numbersIn(line);
      if (f.duration_s !== undefined) assert.ok(numbersIn(line.slice(0, line.length - f.raw.length)).includes(f.duration_s), `${code} ${label}`);
      for (const [n, v] of Object.entries(f.named)) { assert.ok(numbers.includes(v), `${code} ${label} ${n}`); named++; }
      for (const n of f.unclear) assert.ok(!Object.hasOwn(f.named, n), `${code} ${label} ${n}`);
    }
  }
  assert.ok(named > 0);
});

test('enemy card measures: every named measure is a number of that field of that card (enemy-cards.json); a name of two numbers is listed, not given', () => {
  const m = loadData('enemy-card-measures.json'), prov = loadData('provenance/enemy-card-measures.json');
  const cards = new Map();
  for (const c of loadData('enemy-cards.json').cards) if (!cards.has(c.heading)) cards.set(c.heading, c);
  assert.ok(Object.keys(m).length > 0);
  for (const [heading, fields] of Object.entries(m)) {
    const card = cards.get(heading);
    assert.ok(card, heading);
    assert.equal(prov[heading].file, card.file);
    for (const [label, f] of Object.entries(fields)) {
      const numbers = numbersIn(card.fields[label].raw);
      for (const [n, v] of Object.entries(f.named)) assert.ok(numbers.includes(v), `${heading} ${label} ${n}`);
      for (const n of f.unclear) assert.ok(!Object.hasOwn(f.named, n));
      assert.ok(planLine(card.file, prov[heading].fields[label]).includes(label), `${heading} ${label}`);
    }
  }
});

test('relics: one row for every setting of the relics, keyed by the setting\'s name, in the order of the plan\'s table, with the row\'s cells', () => {
  const relics = loadData('relics.json'), prov = loadData('provenance/relics.json');
  const head = relics.header[0].toLowerCase();
  assert.deepEqual([...relics.order].sort(), Object.keys(settings).filter((k) => k.startsWith(`${head}_`)).sort());
  const lines = relics.order.map((id) => prov.items[id].line);
  assert.deepEqual(lines, [...lines].sort((a, b) => a - b));
  for (const id of relics.order) {
    const r = relics.items[id];
    assert.deepEqual(Object.keys(r.cells).sort(), [...relics.header].sort());
    assert.equal(planLine(prov.items[id].file, prov.items[id].line), `| ${relics.header.map((h) => r.cells[h]).join(' | ')} |`, id);
    assert.equal(r.cells[relics.header[0]], r.name);
  }
});

test('plan tables: the module plan-tables.ts imports every file of src/data/plan-tables, and index.ts gives its names, so no test opens them by path', () => {
  assert.ok(fs.readFileSync(path.join(ROOT, CONFIG.paths.data, 'index.ts'), 'utf8').includes("export * from './plan-tables';"));
  const index = fs.readFileSync(path.join(ROOT, CONFIG.paths.data, 'plan-tables.ts'), 'utf8');
  // The tables of the packs file are the one file the module does not import: only packs.ts does (MANIFEST).
  const packs = loadData('MANIFEST.json').onlyThePacksRead;
  const kept = packs.files.filter((f) => f.startsWith('plan-tables/')).map((f) => f.slice('plan-tables/'.length));
  assert.ok(kept.length > 0);
  for (const f of kept) assert.ok(!index.includes(f), `${f} is named by plan-tables.ts`);
  const files = fs.readdirSync(path.join(ROOT, CONFIG.paths.data, 'plan-tables')).filter((f) => !kept.includes(f));
  assert.ok(files.length > 0);
  for (const f of files) assert.ok(index.includes(`from './plan-tables/${f}';`), f);
  assert.equal(index.split("from './plan-tables/").length - 1, files.length);
});

test('views: the budgets of the weapon kinds are the cells of the plan\'s table, row by row, and every wk setting kept as text has its row', () => {
  const v = views.weaponKindBudgets, p = prov.weaponKindBudgets;
  assert.deepEqual([...v.order].sort(), Object.keys(settings).filter((k) => v.order.some((o) => k.startsWith(o.split('_')[0] + '_')) && settings[k].kind === 'text' && settings[k].raw === settings[v.order[0]].raw).sort());
  for (const id of v.order) {
    const cells = planLine(p.file, p.rows[id]).split('|').slice(1, -1).map((c) => c.trim());
    assert.equal(cells[0], v.kinds[id].row);
    assert.deepEqual(v.header.map((h) => v.kinds[id].cells[h]), cells.slice(1).map(Number), id);
  }
});

test('views: the numbers of the other text settings read are the numbers of the setting\'s text, in its order', () => {
  const flatNumbers = {
    landRuleDamageShare: (v) => [...v.byLand, v.onLevels.from, v.onLevels.to],
    pricePerRank: (v) => [...v.weights, ...numbersIn(v.note)],
    warChestOdds: (v) => v.odds.flatMap((o) => [o.items, o.percent]),
    splitterChildren: (v) => [v.count, v.whereTheRosterNamesIt],
    summonerRaiseCount: (v) => [v.count, v.whereTheRosterNamesIt],
    testUpgradeSet: (v) => v.options.flatMap((o) => (o.ranks === undefined ? [] : [o.ranks])),
  };
  for (const [name, f] of Object.entries(flatNumbers)) assert.deepEqual(f(views[name]), numbersIn(settings[views[name].setting].raw), name);
});

test('views: the tactical roll, the touch stick, the level of the boss chest and the speeds stand on the plan lines their records name, with the numbers of those lines', () => {
  const d = views.dropChances, dp = prov.dropChances;
  assert.ok(planLine(dp.file, dp.line).includes(d.raw));
  assert.deepEqual([...d.items.map((i) => i.percent), d.none.percent], numbersIn(d.raw));
  for (const i of d.items) {
    const row = planLine(dp.file, dp.rows[i.word]);
    assert.ok(row.startsWith(`| ${i.pickup} |`) && row.includes(`\`${d.name}\`: ${i.percent}% `) && row.includes(` ${i.carrierFraction.join('/')} of `), i.word);
  }
  assert.ok(!Object.hasOwn(settings, d.name));
  const t = views.touchStickSize, tl = planLine(prov.touchStickSize.file, prov.touchStickSize.line);
  assert.ok(tl.includes(`\`${t.ofSetting} = ${settings[t.ofSetting].value}\``));
  for (const w of t.order) for (const [k, v] of Object.entries(t.sizes[w])) assert.ok(numbersIn(tl).includes(v), `${w} ${k}`);
  const b = views.bossChestOddsFromLevel;
  const bp = prov.bossChestOddsFromLevel, bl = planLine(bp.file, bp.line);
  assert.ok(bl.includes(`\`${b.ofSetting}\``) && bl.includes(`From level ${b.level} of a land`), `${bp.file}:${bp.line}`);
  assert.deepEqual(bp.agreesWith, { file: settingsProv[b.ofSetting].file, line: settingsProv[b.ofSetting].line });
  assert.notDeepEqual({ file: bp.file, line: bp.line }, bp.agreesWith);
  assert.ok(planLine(bp.agreesWith.file, bp.agreesWith.line).includes(`from level ${b.level} `));
  const a = views.attackSpeeds, ap = prov.attackSpeeds;
  for (const name of a.order) {
    const cells = planLine(ap.file, ap.rows[name]).split('|').slice(1, -1).map((c) => c.trim());
    assert.equal(cells[0], a.classes[name].row);
    assert.deepEqual(a.classes[name].speeds_L_s, numbersIn(cells[1]), name);
    assert.deepEqual([a.classes[name].tell_s], numbersIn(cells[2]), name);
  }
});

test('views: two places of the plan that a row says agree must hold the same value, or the build fails', () => {
  const planDir = path.dirname(CONFIG.plan.door);
  const pairs = Object.entries(prov.prose.values).filter(([, p]) => p.agreesWith && !p.agreesWith.startsWith('setting:'));
  assert.ok(pairs.length > 0);
  for (const [name, p] of pairs) assert.deepEqual(views.prose[name].value, views.prose[p.agreesWith].value, name);
  const [name, p] = pairs[0];
  const byPath = new Map();
  readPlan(planDir, byPath);
  const wherePath = 'pipeline/views.where.tsv';
  const text = fs.readFileSync(path.join(ROOT, wherePath), 'utf8');
  const run = () => readViews(byPath, planDir, settings, settingsProv, { path: wherePath, text });
  assert.deepEqual(run().values, viewsOfThePlan);
  const md = byPath.get(p.file), raw = views.prose[name].raw;
  const changed = raw.replace(/\d+(?:\.\d+)?/, (n) => String(Number(n) + 1));
  byPath.set(p.file, parseMd(md.lines.join('\n').replace(raw, changed)));
  assert.throws(run, /differ in the plan/);
});

test('views: the level of the boss chest is read from the prose beside the setting\'s name; the build fails when that line and the cell of the setting\'s row give different levels', () => {
  const planDir = path.dirname(CONFIG.plan.door);
  const byPath = new Map();
  readPlan(planDir, byPath);
  const wherePath = 'pipeline/views.where.tsv';
  const text = fs.readFileSync(path.join(ROOT, wherePath), 'utf8');
  const run = () => readViews(byPath, planDir, settings, settingsProv, { path: wherePath, text });
  const b = views.bossChestOddsFromLevel, p = prov.bossChestOddsFromLevel;
  assert.equal(run().values.bossChestOddsFromLevel.level, b.level);
  const words = `From level ${b.level} of a land`;
  {
    const md = byPath.get(p.file), line = md.lines[p.line - 1];
    const withLine = (to) => parseMd(md.lines.map((l, i) => (i === p.line - 1 ? to : l)).join('\n'));
    assert.ok(line.includes(words));
    byPath.set(p.file, withLine(line.replace(words, `From level ${b.level + 1} of a land`)));
    assert.throws(run, /the two lines of boss_chest_odds_from_level\d+ differ/);
    byPath.set(p.file, withLine(line.replace(words, 'From the middle of a land')));
    assert.throws(run, /lines of the plan name boss_chest_odds_from_level\d+ and say/);
    byPath.set(p.file, md);
  }
  const cell = byPath.get(p.agreesWith.file), cellText = cell.lines.join('\n'), row = cell.lines[p.agreesWith.line - 1];
  byPath.set(p.agreesWith.file, parseMd(cellText.replace(row, row.replace(`from level ${b.level} `, `from level ${b.level + 1} `))));
  assert.throws(run, /differ/);
});

test('views: the prices of the armour sets are the rungs of the setting\'s ladder, as many as its note says, and in order of size the prices of the catalogue\'s sets; a price that differs fails the build', () => {
  const a = views.armourSetPrices, p = prov.armourSetPrices;
  const rungs = [];
  for (let x = a.from; x <= a.to; x += a.by) rungs.push(x);
  assert.deepEqual(a.prices, [...rungs.slice(0, -1), ...new Array(a.lastCount).fill(a.lastPrice)]);
  assert.deepEqual([a.from, a.to, a.by, a.lastPrice], numbersIn(a.raw.replace(/,(?=\d{3})/g, '')));
  assert.ok(planLine(p.file, p.line).includes(`| ${a.prices.length} gold sets. |`));
  assert.deepEqual(a.order.map((id) => a.sets[id]).sort((x, y) => x - y), a.prices);
  for (const id of a.order) {
    const cells = planLine(p.catalogue.file, p.catalogue.rows[id]).split('|').slice(1, -1).map((c) => c.trim());
    assert.equal(cells[0], id);
    assert.equal(Number(cells[cells.length - 1].replace(/,/g, '')), a.sets[id], id);
  }
  const planDir = path.dirname(CONFIG.plan.door);
  const byPath = new Map();
  readPlan(planDir, byPath);
  const wherePath = 'pipeline/views.where.tsv';
  const text = fs.readFileSync(path.join(ROOT, wherePath), 'utf8');
  const run = () => readViews(byPath, planDir, settings, settingsProv, { path: wherePath, text });
  assert.deepEqual(run().values.armourSetPrices, a);
  const md = byPath.get(p.catalogue.file), id = a.order[0], row = md.lines[p.catalogue.rows[id] - 1];
  const cells = row.split('|');
  cells[cells.length - 2] = ` ${a.sets[id] + a.by} `;
  byPath.set(p.catalogue.file, parseMd(md.lines.join('\n').replace(row, cells.join('|'))));
  assert.throws(run, /are not the prices of the sets/);
  byPath.set(p.catalogue.file, md);
  const b = byPath.get(p.file), bRow = b.lines[p.line - 1];
  byPath.set(p.file, parseMd(b.lines.join('\n').replace(bRow, bRow.replace(`| ${a.prices.length} gold sets. |`, `| ${a.prices.length + 1} gold sets. |`))));
  assert.throws(run, /gold sets/);
});

test('enemy attacks: every card gives the names its row lists, each a number of the plan line its record names; the where file types no number; changed words fail the build by name', () => {
  const planDir = path.dirname(CONFIG.plan.door);
  const cards = loadData('enemy-cards.json'), cardsProv = loadData('provenance/enemy-cards.json');
  const wherePath = 'pipeline/attacks.where.tsv';
  const text = fs.readFileSync(path.join(ROOT, wherePath), 'utf8');
  const run = (c = cards, t = text) => readEnemyAttacks(c, cardsProv, planDir, settings, settingsProv, { path: wherePath, text: t });
  assert.deepEqual(run().value, attacks);
  assert.deepEqual(run().provenance, prov.enemyAttacks);
  const rows = text.split('\n').slice(1).filter(Boolean).map((l) => l.split('\t'));
  for (const r of rows.filter((x) => x[0] === 'words')) assert.ok(!/\d/.test(r[3].replace(/`[^`]*`/g, '')), r[3]);
  const listed = Object.fromEntries(rows.filter((x) => x[0] === 'card').map((x) => [x[1], x[3].split(', ')]));
  assert.deepEqual(Object.keys(listed), attacks.order);
  const wordsOfNumbers = { one: 1, two: 2, three: 3 };
  for (const h of attacks.order) {
    const card = attacks.cards[h], p = prov.enemyAttacks.cards[h];
    assert.ok(planLine(p.file, p.line).endsWith(h), h);
    const got = [...Object.keys(card.numbers).filter((n) => n !== 'cuts' || listed[h].includes('cuts')), ...(card.strikeClass ? ['strikeClass'] : [])];
    assert.deepEqual(got.sort(), [...listed[h]].sort(), h);
    for (const [name, value] of Object.entries(card.numbers)) {
      const at = p.names[name], line = planLine(at.file, at.line);
      assert.ok(line.startsWith(`- **${at.field}**: `), `${h} ${name}`);
      if (name !== 'cuts') assert.ok(numbersIn(line).includes(value), `${h} ${name}`);
      else if (listed[h].includes('cuts')) assert.equal(wordsOfNumbers[line.slice(`- **${at.field}**: `.length).split(' ')[0].toLowerCase()], value, h);
      else assert.equal(value, planLine(p.file, p.line) && 1 * fs.readFileSync(path.join(ROOT, p.file), 'utf8').split('\n').slice(p.line, at.line).filter((l) => l.startsWith('- **Tell**: ')).length, h);
    }
    if (card.strikeClass) assert.ok(attacks.classes.includes(card.strikeClass) && Object.hasOwn(settings, card.strikeClass.toLowerCase()) && planLine(p.names.strikeClass.file, p.names.strikeClass.line).split('. ')[0].includes(card.strikeClass), h);
  }
  // the words of one field changed: the build stops and names the card and what it no longer gives
  const h = attacks.order[0], i = cards.cards.findIndex((c) => c.heading === h);
  const changed = structuredClone(cards);
  changed.cards[i].fields.Recovery.raw = `About ${changed.cards[i].fields.Recovery.raw}`;
  assert.throws(() => run(changed), new RegExp(`the card "${h}" .* no longer gives recovery_s`));
  // a name the card's row does not list, and a card that is not in the plan
  const lines = text.split('\n');
  const at = lines.findIndex((l) => l.startsWith(`card\t${h}\t`));
  const less = [...lines]; less[at] = less[at].replace(', recovery_s', '');
  assert.throws(() => run(cards, less.join('\n')), /gives recovery_s, which its row does not list/);
  const gone = [...lines]; gone[at] = gone[at].replace(h, `${h} of no plan`);
  assert.throws(() => run(cards, gone.join('\n')), /holds no card/);
  assert.throws(() => run(cards, `${text}words\trange_L\tWhen\tAt most 9 L\n`), /the words hold a number/);
});

test('boss helper caps: the six by role stand on the line that names the setting, the same numbers as the decision record; a number that differs, a role without a boss card or a line that no longer reads so fails the build; the setting is left as it was', () => {
  const planDir = path.dirname(CONFIG.plan.door);
  const byPath = new Map();
  readPlan(planDir, byPath);
  const bossCards = loadData('boss-cards.json');
  const p = prov.bossHelperCaps, c = helperCaps;
  const md = byPath.get(p.file), line = md.lines[p.line - 1], row = md.lines[p.agreesWith.line - 1];
  const got = readBossHelperCaps(byPath, settings, bossCards);
  assert.deepEqual(got.value, c);
  assert.deepEqual(got.provenance, p);
  // the plan's own lines hold what the view gives
  const list = c.order.map((r) => `${r} ${c.caps[r]}`).join('; ');
  assert.ok(line.includes(`(\`${c.ofSetting}\`): ${list}.`), `${p.file}:${p.line}`);
  assert.ok(row.startsWith(`| ${c.record} | `) && row.includes(`(${c.order.map((r) => c.caps[r]).join(', ')})`), `${p.file}:${p.agreesWith.line}`);
  assert.deepEqual(c.order.map((r) => c.caps[r]), numbersIn(list));
  assert.deepEqual([...new Set(Object.values(bossCards).flatMap((cards) => Object.values(cards)).map((x) => x.role).filter(Boolean))].sort(), [...c.order].sort());
  // the setting of the data is one number still, on its own line: the view stands beside it
  assert.equal(settings[c.ofSetting].kind, 'number');
  assert.notEqual(`${settingsProv[c.ofSetting].file}:${settingsProv[c.ofSetting].line}`, `${p.file}:${p.line}`);
  const withLines = (changes) => new Map([...byPath, [p.file, parseMd(md.lines.map((l, i) => changes[i + 1] ?? l).join('\n'))]]);
  const fails = (changes, words) => assert.throws(() => readBossHelperCaps(withLines(changes), settings, bossCards), (e) => e instanceof ViewError && e.message.includes(words), words);
  const first = c.order[0], item = `${first} ${c.caps[first]};`;
  // one place changed and not the other
  fails({ [p.line]: line.replace(item, `${first} ${c.caps[first] + 1};`) }, `the two lines of ${c.ofSetting} differ`);
  fails({ [p.agreesWith.line]: row.replace(`(${c.caps[first]}, `, `(${c.caps[first] + 1}, `) }, `the two lines of ${c.ofSetting} differ`);
  // both changed alike: read, and the new number given
  const both = readBossHelperCaps(withLines({ [p.line]: line.replace(item, `${first} ${c.caps[first] + 1};`), [p.agreesWith.line]: row.replace(`(${c.caps[first]}, `, `(${c.caps[first] + 1}, `) }), settings, bossCards);
  assert.equal(both.value.caps[first], c.caps[first] + 1);
  // a role no boss card has; a role gone; the list gone; the sentence of the stronger form gone; the record no longer named
  fails({ [p.line]: line.replace(item, `Stranger ${c.caps[first]};`) }, 'are not the roles of the boss cards');
  fails({ [p.line]: line.replace(`${item} `, ''), [p.agreesWith.line]: row.replace(`(${c.caps[first]}, `, '(') }, 'are not the roles of the boss cards');
  fails({ [p.line]: line.replace(`(\`${c.ofSetting}\`)`, '(the caps)') }, 'one is needed');
  fails({ [p.line]: line.replace('A stronger form keeps the same cap.', '') }, 'no longer says');
  fails({ [p.agreesWith.line]: row.replace(`| ${c.record} |`, '| D999 |') }, 'does not name the decision record');
  fails({ [p.agreesWith.line]: row.replace('Helpers by role with caps', 'Helpers by role') }, 'one is needed');
  assert.throws(() => readBossHelperCaps(byPath, {}, bossCards), ViewError);
});

test('views: a value of a table\'s row is bound to its row, and a row that says it agrees with a setting fails the build when the two numbers differ', () => {
  const planDir = path.dirname(CONFIG.plan.door);
  const byPath = new Map();
  readPlan(planDir, byPath);
  const wherePath = 'pipeline/views.where.tsv';
  const text = fs.readFileSync(path.join(ROOT, wherePath), 'utf8');
  const bound = text.split('\n').slice(1).filter(Boolean).map((l) => l.split('\t')).filter((cells) => cells[2].includes('<cells>'));
  const withSetting = bound.filter((cells) => (cells[3] ?? '').startsWith('setting:'));
  assert.ok(bound.length > withSetting.length && withSetting.length > 0);
  for (const [cell, , pattern, agrees] of bound) {
    const head = pattern.slice(0, pattern.indexOf('<cells>')), names = cell.split(', ');
    names.forEach((view, i) => {
      const v = views.prose[view], pp = prov.prose.values[view], line = planLine(pp.file, pp.line);
      // the words open with the row's first cell, and the line of the record is that row
      assert.ok(head.startsWith('| ') && line.startsWith(head) && line.includes(v.raw), `${view}: ${pp.file}:${pp.line}`);
      // the value is a number of the words quoted (the words after <cells>), in the order of the names
      assert.ok(v.raw.endsWith(pp.words) && pp.words.length < v.raw.length, view);
      // one name for a list of the words holds every number of them, in their order
      if (v.values) assert.deepEqual(v.values, numbersIn(pp.words), view);
      else assert.equal(v.value, numbersIn(pp.words).at(i - names.length), view);
      if (agrees) { assert.equal(v.value, settings[agrees.slice('setting:'.length)].value, view); assert.equal(pp.agreesWith, agrees); }
    });
  }
  // the same words on another row are not read: the row's name moved away from the number
  const [view, file, pattern, agrees] = withSetting[0];
  const pp = prov.prose.values[view], md = byPath.get(pp.file), name = agrees.slice('setting:'.length);
  const run = (plan, s = settings) => readViews(plan, planDir, s, settingsProv, { path: wherePath, text });
  const head = pattern.slice(0, pattern.indexOf('<cells>'));
  const moved = new Map([...byPath, [pp.file, parseMd(md.lines.map((l, i) => (i === pp.line - 1 ? l.replace(head, '| Another body |') : l)).join('\n'))]]);
  assert.throws(() => run(moved), (e) => e instanceof ViewError && e.message.includes('stand 0 times'));
  // the setting differs from the row
  const other = { ...settings, [name]: { ...settings[name], value: settings[name].value / 2 } };
  assert.throws(() => run(byPath, other), (e) => e instanceof ViewError && e.message.includes(`the setting ${name}`) && e.message.includes('differ in the plan'));
  // a setting that is no number, or no setting
  assert.throws(() => run(byPath, { ...settings, [name]: { ...settings[name], kind: 'text' } }), (e) => e instanceof ViewError && e.message.includes('holds one number'));
  assert.throws(() => readViews(byPath, planDir, settings, settingsProv, { path: wherePath, text: text.replace(agrees, 'setting:no_setting_of_the_plan') }), (e) => e instanceof ViewError && e.message.includes('holds one number'));
  assert.ok(file.endsWith('.md'));
});

test('views: every value of the prose has the plan\'s words quoted in its record, standing on the line the record names, and the value is a number of those words', () => {
  for (const [name, v] of Object.entries(views.prose)) {
    const p = prov.prose.values[name];
    assert.equal(typeof p.words, 'string', name);
    assert.ok(planLine(p.file, p.line).includes(p.words) && v.raw.includes(p.words), `${name}: ${p.file}:${p.line}`);
    if (v.items) continue;
    const digits = numbersIn(p.words);
    for (const n of v.values ?? [v.value]) assert.ok(digits.includes(n) || Object.entries(NUMBER_WORDS).some(([w, k]) => k === n && new RegExp(`\\b${w}\\b`).test(p.words)), `${name}: ${n} of "${p.words}"`);
  }
});

test('views: a row of several names gives each number of its words its own name, in the order of the words, with the unit the words give; a wrong count of names fails the build', () => {
  const planDir = path.dirname(CONFIG.plan.door);
  const byPath = new Map();
  readPlan(planDir, byPath);
  const wherePath = 'pipeline/views.where.tsv';
  const text = fs.readFileSync(path.join(ROOT, wherePath), 'utf8').trimEnd();
  const rows = text.split('\n').slice(1).map((l) => l.split('\t')).filter((cells) => cells[0].includes(', '));
  assert.ok(rows.length > 0);
  const UNITS = { _s: 's', _L: 'L', _deg: 'degree' };
  for (const [cell, file, pattern] of rows) {
    const names = cell.split(', ');
    const p0 = prov.prose.values[names[0]];
    assert.equal(p0.file, `${planDir}/${file}`);
    // the numbers of the plan's own words, in their order, are the values of the names in their order
    // (a row whose pattern holds <w> has a count the plan writes as a word: there the numbers are taken at the
    // places of the pattern, a figure as it stands and a word by the list of the count words)
    const atPlaces = () => {
      const places = [...pattern.matchAll(/<n>|<w>/g)].map((m) => m[0]);
      const re = new RegExp(pattern.split(/<n>|<w>/).map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).reduce((all, part, i) => all + (places[i - 1] === '<n>' ? '(\\d+(?:\\.\\d+)?)' : '([A-Za-z]+)') + part));
      const m = re.exec(p0.words);
      assert.ok(m, cell);
      return places.map((place, i) => (place === '<n>' ? Number(m[i + 1]) : NUMBER_WORDS[m[i + 1].toLowerCase()]));
    };
    const inWords = pattern.includes('<w>') ? atPlaces() : numbersIn(p0.words);
    assert.deepEqual(names.map((n) => views.prose[n].value), inWords, cell);
    assert.equal(pattern.split(/<n>|<w>/).length - 1, names.length, cell);
    names.forEach((n, i) => {
      const v = views.prose[n], p = prov.prose.values[n];
      assert.deepEqual([p.file, p.line, p.words], [p0.file, p0.line, p0.words], n);
      assert.ok(p.how.startsWith(`number ${i + 1} of ${names.length} `), n);
      assert.equal(v.readFromProse, true);
      // a name that ends with a unit holds a value of that unit
      for (const [end, unit] of Object.entries(UNITS)) if (n.endsWith(end) || n.includes(`${end}_`)) assert.equal(v.unit, unit, n);
    });
  }
  const run = (extra, plan = byPath) => readViews(plan, planDir, settings, settingsProv, { path: wherePath, text: `${text}\n${extra}\n` });
  const [cell, file, pattern] = rows.find((r) => r[0].split(', ').length > 2);
  const names = cell.split(', ').map((n) => `x_${n}`);
  const p = prov.prose.values[cell.split(', ')[0]];
  // the plan's line doubled under another row name, so the same words can be read again by a new row
  const md = byPath.get(p.file), head = pattern.slice(0, pattern.indexOf('<cells>'));
  const twice = new Map([...byPath, [p.file, parseMd([...md.lines, md.lines[p.line - 1].replace(head, '| a row of the test |')].join('\n'))]]);
  const again = pattern.replace(head, '| a row of the test |');
  const got = run([names.join(', '), file, again].join('\t'), twice);
  assert.deepEqual(names.map((n) => got.values.prose[n].value), cell.split(', ').map((n) => views.prose[n].value));
  assert.throws(() => run([names.slice(1).join(', '), file, again].join('\t'), twice), (e) => e instanceof ViewError && /names for \d+ numbers/.test(e.message));
  assert.throws(() => run([[...names, 'x_one_more'].join(', '), file, again].join('\t'), twice), (e) => e instanceof ViewError && /names for \d+ numbers/.test(e.message));
  assert.throws(() => run([names.join(', '), file, again, 'setting:rank_cap'].join('\t'), twice), (e) => e instanceof ViewError && e.message.includes('says no agrees_with'));
  assert.throws(() => run([[cell.split(', ')[0], ...names.slice(1)].join(', '), file, again].join('\t'), twice), (e) => e instanceof ViewError && e.message.includes('stands twice'));
  // a number changed in the plan is the number given; the words gone stop the build
  const line = md.lines[p.line - 1], first = views.prose[cell.split(', ')[0]];
  const changedWords = p.words.replace(/\d+(?:\.\d+)?/, (n) => String(Number(n) + 1));
  const changed = new Map([...byPath, [p.file, parseMd(md.lines.map((l, i) => (i === p.line - 1 ? line.replace(p.words, changedWords) : l)).join('\n'))]]);
  assert.equal(readViews(changed, planDir, settings, settingsProv, { path: wherePath, text }).values.prose[cell.split(', ')[0]].value, first.value + 1);
  const gone = new Map([...byPath, [p.file, parseMd(md.lines.map((l, i) => (i === p.line - 1 ? line.replace(p.words, 'other words') : l)).join('\n'))]]);
  assert.throws(() => readViews(gone, planDir, settings, settingsProv, { path: wherePath, text }), (e) => e instanceof ViewError && e.message.includes('stand 0 times'));
  // a number before <cells> is not read
  assert.throws(() => run(['x_a_view', file, `<n> ${again}`].join('\t'), twice), (e) => e instanceof ViewError && e.message.includes('a number stands before <cells>'));
});

// The mapper's O873 (the older NOT DONE of DV31): a length a boss card says again in other places, and that a
// decision record's row says again, is held equal to the one place its setting reads. The other places are rows of
// pipeline/views.where.tsv that name the setting; the settings are the rows of pipeline/settings.prose.tsv whose
// words stand on a boss card. Nothing is typed here but the two tables' names.
test('views: every other place of the plan that says a boss card\'s own length again is a row that names its setting, on another place than the setting\'s, and the build fails when that place alone moves', () => {
  const planDir = path.dirname(CONFIG.plan.door);
  const byPath = new Map();
  readPlan(planDir, byPath);
  const wherePath = 'pipeline/views.where.tsv';
  const text = fs.readFileSync(path.join(ROOT, wherePath), 'utf8');
  const rows = text.split('\n').slice(1).filter(Boolean).map((l) => l.split('\t'));
  const cardSettings = fs.readFileSync(path.join(ROOT, 'pipeline/settings.prose.tsv'), 'utf8').split('\n').slice(1).filter(Boolean).map((l) => l.split('\t')).filter((c) => c[1].startsWith('boss-cards/')).map((c) => c[0]);
  assert.ok(cardSettings.length > 0);
  const again = rows.filter((c) => (c[3] ?? '').startsWith('setting:') && cardSettings.includes(c[3].slice('setting:'.length)));
  // the Lantern Courtier's exit point (said four times on its card) and the Sun-Archer's mirrors (the card's look,
  // its entry, and the row of the mirrors in the table of the prop footprints) are among them
  const bySetting = new Map();
  for (const c of again) bySetting.set(c[3].slice('setting:'.length), [...(bySetting.get(c[3].slice('setting:'.length)) ?? []), c]);
  const said = [...bySetting.keys()];
  assert.ok(said.some((n) => n.startsWith('courtier.')) && said.some((n) => n.startsWith('sunarcher.')), `settings of a boss card said again: ${said.join(', ') || 'none'}`);
  const run = (plan) => readViews(plan, planDir, settings, settingsProv, { path: wherePath, text });
  for (const [view, , , agrees] of again) {
    const name = agrees.slice('setting:'.length), v = views.prose[view], pp = prov.prose.values[view], sp = settingsProv[name];
    assert.equal(v.value, settings[name].value, view);
    assert.equal(pp.agreesWith, agrees, view);
    const line = planLine(pp.file, pp.line);
    assert.ok(line.includes(v.raw), `${view}: ${pp.file}:${pp.line}`);
    // another place than the setting's: another line, or other words of the same line
    const settingWords = sp.words ?? sp.raw ?? '';
    assert.ok(pp.file !== sp.file || pp.line !== sp.line || (settingWords && !settingWords.includes(v.raw) && !v.raw.includes(settingWords)), `${view} stands on the setting's own words`);
    // red control: that place alone says another number
    const md = byPath.get(pp.file);
    const changed = v.raw.replace(/\d+(?:\.\d+)?/, (n) => String(Number(n) + 1));
    assert.notEqual(changed, v.raw, view);
    const moved = new Map([...byPath, [pp.file, parseMd(md.lines.map((l, i) => (i === pp.line - 1 ? l.replace(v.raw, changed) : l)).join('\n'))]]);
    assert.throws(() => run(moved), (e) => e instanceof ViewError && e.message.includes(`the setting ${name}`) && e.message.includes('differ in the plan'), view);
  }
});
