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
// the figures words write below nought (O3341): a minus before a figure, at the words' start or after a space
const belowNought = (words) => [...words.matchAll(/(?:^| )-(\d+(?:\.\d+)?)/g)].map((m) => -Number(m[1]));
// The views readViews makes: every view but the ones made over the enemy cards (lib/attacks.mjs), the boss cards,
// the text file's rows and the type roles (lib/extras.mjs; their tests are in extras.test.mjs) and the defaults of the composed keys (lib/composedefaults.mjs) and the children of the roster bodies (lib/rosterchildren.mjs) and the targets of the land rules (lib/landruletargets.mjs) and the two lists of the line rule (lib/linebreakrules.mjs) and the minute pattern inside a level (lib/minutepattern.mjs) and the fixed place of the touch stick (lib/touchstickplace.mjs; its test is touchstickplace.test.mjs) and the most flashes of a body in a second (lib/hitflashmost.mjs; its test is hitflashmost.test.mjs) and the pose rates of a regular's walk (lib/regularmoveposerate.mjs; its test is regularmoveposerate.test.mjs) and the key of the name of a land's rule (lib/landrulenames.mjs; its test is landrulenames.test.mjs) and the words of the land rules' own cards (lib/landrulewords.mjs; its test is landrulewords.test.mjs) and the words of the lords' cards (lib/lordwords.mjs; its test is lordwords.test.mjs) and the lists of bodies of the elites' cards (lib/elitenames.mjs; its test is elitenames.test.mjs) and the bodies and the giants that carry a land's rule (lib/landrulecarriers.mjs; its test is landrulecarriers.test.mjs).
const { enemyAttacks: attacks, eliteAttacks: _eliteAttacks, behaviourAttacks: _behaviourAttacks, inheritedAttacks: _inheritedAttacks, landRuleAttacks: _landRuleAttacks, landRuleWords: _landRuleWords, lordNumbers: _lordNumbers, lordWords: _lordWords, eliteNames: _eliteNames, elitePlanters: _elitePlanters, cueNumbers: _cueNumbers, firstMeetings: _firstMeetings, tougherTierStart: _tougherTierStart, oneBarBosses: _oneBarBosses, relicTagFills: _relicTagFills, eliteSummons: _eliteSummons, tougherTiers: _tougherTiers, bossSignatures: _bossSignatures, cardOverrides: _cardOverrides, roleCaps: _roleCaps, touchStickPlace: _touchStickPlace, hitFlashMostPerS: _hitFlashMostPerS, regularMovePoseRate: _regularMovePoseRate, landRuleNames: _landRuleNames, kitNumbers: _kitNumbers, courtyardPillars: _courtyardPillars, lordFights: _lordFights, eliteBodies: _eliteBodies, landMults: _landMults, lordRules: _lordRules, eliteTrims: _eliteTrims, eliteTrimNumbers: _eliteTrimNumbers, bestiaryWords: _bestiaryWords, bestiaryClasses: _bestiaryClasses, runnerLands: _runnerLands, runnerStrongerSpill: _runnerStrongerSpill, rosterRaises: _rosterRaises, eliteMoveSounds: _eliteMoveSounds, unlocks: _unlocks, picks: _picks, bossHelperCaps: helperCaps, relicCardLines: _cardLines, fieldNumberSizes: _numberSizes, composeDefaults: _composeDefaults, rosterChildren: _rosterChildren, landRuleTargets: _landRuleTargets, landRuleCarriers: _landRuleCarriers, lineBreakRules: _lineBreakRules, handNames: _handNames, minutePattern: _minutePattern, ...viewsOfThePlan } = views;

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
    const inWords = got.filter((n) => !digits.includes(n) && !belowNought(v.raw).includes(n));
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
    for (const n of v.values ?? [v.value]) assert.ok(digits.includes(n) || belowNought(p.words).includes(n) || Object.entries(NUMBER_WORDS).some(([w, k]) => k === n && new RegExp(`\\b${w}\\b`).test(p.words)), `${name}: ${n} of "${p.words}"`);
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

// The places a sweep of one-line changes found no test for (the lead's pb51, Dec 10, 2026): the reader run on the
// plan and the data as they are, with one thing changed at a time. What is put in the plan's place is made here and
// said so; every other word and number is read from the plan, the where file or the made data.
const sweepDir = path.dirname(CONFIG.plan.door), sweepPlan = new Map();
readPlan(sweepDir, sweepPlan);
const sweepWherePath = 'pipeline/views.where.tsv', sweepWhere = fs.readFileSync(path.join(ROOT, sweepWherePath), 'utf8');
const whereRows = sweepWhere.split('\n').filter((l) => l !== '');
const runViews = ({ plan = sweepPlan, s = settings, sp = settingsProv, where = sweepWhere } = {}) => readViews(plan, sweepDir, s, sp, { path: sweepWherePath, text: where });
const stopsWith = (f, message) => assert.throws(f, (e) => { assert.ok(e instanceof ViewError, String(e.stack)); assert.equal(e.message, message); return true; });
/** The plan with the lines of one file changed: f(lines) gives the new lines. */
const planWith = (file, f) => new Map([...sweepPlan, [file, parseMd(f([...sweepPlan.get(file).lines]).join('\n'))]]);
const planWithLine = (file, n, f) => planWith(file, (ls) => { ls[n - 1] = f(ls[n - 1]); return ls; });
/** The plan with lines made here after the last line of a file: no line of the plan moves. */
const planWithTail = (file, lines) => planWith(file, (ls) => [...ls, '', ...lines]);
const withRaw = (name, raw) => ({ ...settings, [name]: { ...settings[name], raw } });
const without = (o, name) => { const { [name]: _gone, ...rest } = o; return rest; };
const whereOf = (name) => `${settingsProv[name].file}:${settingsProv[name].line} (${name})`;
const groupsIn = (text) => text.split('; ').map((g) => { const m = /^(.*) \(([^()]*)\)$/.exec(g); return { list: m[1], label: m[2], text: g }; });
const whereWith = (...more) => `${[...whereRows, ...more.map((r) => r.join('\t'))].join('\n')}\n`;
const whereWithout = (name) => `${whereRows.filter((r) => r.split('\t')[0] !== name).join('\n')}\n`;
const whereRow = (name) => whereRows.find((r) => r.split('\t')[0] === name).split('\t');
const lastWhere = `${sweepWherePath} line ${whereRows.length + 1}`;
const sameValues = (r) => assert.deepEqual(JSON.parse(JSON.stringify(r.values)), viewsOfThePlan);

test('views: the reader run again gives the records of the made data: every file, line, row and word of how each view was read', () => {
  const again = JSON.parse(JSON.stringify(runViews().provenance));
  const made = Object.fromEntries(Object.keys(viewsOfThePlan).map((k) => [k, JSON.parse(JSON.stringify(prov[k]))]));
  // a line of pipeline/OVERRIDES.tsv is written into the record after the reader; it is tested in data.test.mjs
  for (const p of Object.values(made.prose.values)) delete p.overridden;
  assert.deepEqual(again, made);
  // the two lists by the level's length say of themselves which rule read them
  assert.ok(prov.quarterBonusMarks.how.includes('twice its middle mark') && !prov.goldRunnerTimes.how.includes('twice its middle mark'));
  // each list of the bosses' times stands beside its row of the table of the clocks: the row's first cell, and its clocks the list's seconds
  const clockOf = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  assert.equal(prov.bossTimes.rows.length, views.bossTimes.rows.length);
  prov.bossTimes.rows.forEach((r, i) => {
    const cells = planLine(r.file, r.line).split(' | ');
    assert.equal(cells[0], `| ${r.label}`);
    for (const t of views.bossTimes.rows[i].times_s) assert.ok(cells[1].includes(clockOf(t)), `${r.file}:${r.line} ${t}`);
  });
});

test('views: the times of the bosses: a setting that is gone, has no place or is no text, a time that is none, a row of the clocks that names no levels, a table of the clocks that is gone or stands twice, a list of no row, a mark the row does not give and a level in two lists each stop the build with their own words', () => {
  const B = 'boss_times_s', E = 'elite_times_s', at = whereOf(B), rows = prov.bossTimes.rows, file = rows[0].file;
  const table = sweepPlan.get(file).tables.find((t) => t.rows.some((r) => r.line === rows[0].line)), lines = sweepPlan.get(file).lines;
  const noText = `view: the setting ${B} is not one text of the plan`;
  stopsWith(() => runViews({ s: without(settings, B) }), noText);
  stopsWith(() => runViews({ sp: without(settingsProv, B) }), noText);
  stopsWith(() => runViews({ s: withRaw(B, 0) }), noText);
  const groups = groupsIn(settings[B].raw), raw = (list) => list.map((g) => g.text ?? g).join('; ');
  stopsWith(() => runViews({ s: withRaw(B, raw([`made here (${groups[0].label})`, ...groups.slice(1)])) }), `${at}: "made here" is not a time`);
  stopsWith(() => runViews({ plan: planWithLine(file, rows[0].line, (l) => l.replace(rows[0].label, 'Made here')) }), `${file}:${rows[0].line}: "Made here" names no levels`);
  // a table made here whose header names one of the two settings is not the table; one that names both makes two
  sameValues(runViews({ plan: planWithTail(file, [`| Made here (\`${B}\`) | made |`, '| --- | --- |', '| made | made |']) }));
  stopsWith(() => runViews({ plan: planWithTail(file, [lines[table.line - 1], lines[table.line], `| ${table.header.map(() => 'made').join(' | ')} |`]) }), `view: two tables name ${B} and ${E} in their header (${file}:${table.line}, ${file}:${lines.length + 2})`);
  stopsWith(() => runViews({ plan: planWithLine(file, table.line, (l) => l.replace(`\`${B}\``, 'made here')) }), `view: no table names ${B} and ${E} in its header`);
  // the first list with its own first time said once more: no row of the clocks gives it
  const longer = `${groups[0].list}, ${groups[0].list.split(', ')[0]}`;
  stopsWith(() => runViews({ s: withRaw(B, raw([`${longer} (${groups[0].label})`, ...groups.slice(1)])) }), `${at}: the list "${longer} (${groups[0].label})" stands on 0 rows of the table at ${file}:${table.line}; one is needed`);
  // the list with a marked time, its mark left out: the times are the row's, the marks are not
  const mi = groups.findIndex((g) => /(^|, )[a-z]+ \d/.test(g.list)), bare = groups[mi].list.replace(/[a-z]+ (?=\d)/g, '');
  assert.notEqual(bare, groups[mi].list);
  stopsWith(() => runViews({ s: withRaw(B, raw(groups.map((g, i) => (i === mi ? `${bare} (${g.label})` : g)))) }), `${at}: the marked times of "${bare}" differ from ${rows[mi].file}:${rows[mi].line}`);
  stopsWith(() => runViews({ s: withRaw(B, raw([groups[0], ...groups])) }), `${at}: a level stands in two lists`);
});

test('views: the lists by the level\'s length: a text that does not open with the rule of the quarters, a marked time, three marks that are not a quarter, a half and three quarters, a label whose minutes are not the marks\', a label of no length and two lists of one length each stop the build with their own words', () => {
  const Q = 'quarter_bonus_marks', G = 'ev_gold_runner_times_s', q = views.quarterBonusMarks.rows;
  const head = settings[Q].raw.slice(0, settings[Q].raw.indexOf(': ') + 2), qg = groupsIn(settings[Q].raw.slice(head.length)), gg = groupsIn(settings[G].raw);
  const [a, b, c] = qg[0].list.split(', ');
  const first = (list) => withRaw(Q, `${head}${[`${list} (${qg[0].label})`, ...qg.slice(1).map((g) => g.text)].join('; ')}`);
  stopsWith(() => runViews({ s: withRaw(Q, `Made here: ${settings[Q].raw}`) }), `${whereOf(Q)}: the text does not open with the rule of the quarters`);
  for (const list of [`${b}, ${b}, ${c}`, `${a}, ${b}, ${b}`, `${a}, ${b}`]) stopsWith(() => runViews({ s: first(list) }), `${whereOf(Q)}: "${list}" is not a quarter, a half and three quarters of one length`);
  // the lists of the first two labels changed over: the first label names its minutes, and they are not the marks' now
  assert.ok(/^\d+ minute\b/.test(qg[0].label) && q[0].levelLength_s !== q[1].levelLength_s);
  stopsWith(() => runViews({ s: withRaw(Q, `${head}${[`${qg[1].list} (${qg[0].label})`, `${qg[0].list} (${qg[1].label})`, ...qg.slice(2).map((g) => g.text)].join('; ')}`) }), `${whereOf(Q)}: "${qg[0].label}" is ${q[0].levelLength_s} s but its marks are of ${q[1].levelLength_s} s`);
  stopsWith(() => runViews({ s: withRaw(G, `made ${settings[G].raw}`) }), `${whereOf(G)}: a marked time in "made ${gg[0].list}"`);
  stopsWith(() => runViews({ s: withRaw(G, [`${gg[0].list} (made here)`, ...gg.slice(1).map((g) => g.text)].join('; ')) }), `${whereOf(G)}: the label "made here" names no length`);
  stopsWith(() => runViews({ s: withRaw(G, [gg[0], ...gg].map((g) => g.text).join('; ')) }), `${whereOf(G)}: two lists of one length`);
});

test('views: the ladder of the armour sets\' prices: a ladder that runs down, a step that does not divide it, a last price that is not its top and a last count that is no whole number each stop the build; a ladder of one rung is read; the row\'s note, the catalogue\'s table gone or twice and its column of prices gone stop it with their own words', () => {
  const P = 'price_armour_sets', v = views.armourSetPrices, at = whereOf(P), place = settingsProv[P];
  const money = (n) => n.toLocaleString('en-US'), word = /, last ([a-z]+) /.exec(v.raw)[1];
  const ladder = (from, to, by, w, last) => `${money(from)} to ${money(to)} by ${money(by)}, last ${w} ${money(last)}`;
  assert.equal(ladder(v.from, v.to, v.by, word, v.lastPrice), v.raw);
  const noEnd = `${at}: the ladder does not end on the price of its last sets`;
  stopsWith(() => runViews({ s: withRaw(P, ladder(v.to, v.from, v.by, word, v.from)) }), noEnd);
  stopsWith(() => runViews({ s: withRaw(P, ladder(v.from, v.to, (v.to - v.from) * 2, word, v.to)) }), noEnd);
  stopsWith(() => runViews({ s: withRaw(P, ladder(v.from, v.to, v.by, word, v.from)) }), noEnd);
  const part = Object.keys(NUMBER_WORDS).find((w) => !Number.isInteger(NUMBER_WORDS[w]));
  stopsWith(() => runViews({ s: withRaw(P, ladder(v.from, v.to, v.by, part, v.to)) }), noEnd);
  // a ladder from its top to its top is a ladder: its one rung holds the last sets, and the note's count stops it then
  assert.ok(v.lastCount !== v.prices.length);
  stopsWith(() => runViews({ s: withRaw(P, ladder(v.to, v.to, v.by, word, v.to)) }), `${at}: the cell gives ${v.lastCount} prices and the note says ${v.prices.length} gold sets`);
  stopsWith(() => runViews({ plan: planWithLine(place.file, place.line, (l) => l.replace('gold sets.', 'made sets.')) }), `${at}: the row's note does not say "<n> gold sets."`);
  // the catalogue's table of the sets
  const cat = prov.armourSetPrices.catalogue, md = sweepPlan.get(cat.file), table = md.tables.find((t) => t.line === cat.line);
  const head = `${P.replace(/^price_/, '').replace(/_sets$/, '')}_`;
  assert.ok(v.order.every((id) => id.startsWith(head)));
  const row = (first) => `| ${[first, ...table.header.slice(1).map(() => 'made')].join(' | ')} |`;
  const copy = [md.lines[cat.line - 1], md.lines[cat.line]];
  // a table made here where one row alone is a set is not the sets' table; one whose every row is a set makes two
  sameValues(runViews({ plan: planWithTail(cat.file, [...copy, row(`${head}made_here`), row('made_here')]) }));
  stopsWith(() => runViews({ plan: planWithTail(cat.file, [...copy, row(`${head}made_here`)]) }), `view: two tables hold the sets ${head}<name> (${cat.file}:${cat.line}, ${cat.file}:${md.lines.length + 2})`);
  const price = table.header.find((h) => /^Price\b/.test(h));
  assert.ok(table.header.indexOf(price) > 0);
  stopsWith(() => runViews({ plan: planWithLine(cat.file, cat.line, (l) => l.replace(`| ${price} |`, '| Made here |')) }), `view: no table of the plan holds the sets ${head}<name> with a column of prices`);
  // a column of prices that is the table's first is a column of prices: the build stops on the prices it holds (none), not on the column
  stopsWith(() => runViews({ plan: planWithLine(cat.file, cat.line, (l) => l.replace(`| ${table.header[0]} |`, '| Price made here |')) }), `${at}: the prices of the cell (${v.prices.join(', ')}) are not the prices of the sets of ${cat.file}:${cat.line} ()`);
});

test('views: the odds of the war chest that do not add up to the whole stop the build; so do the budgets of the weapon kinds when their table is gone or twice, a kind stands twice, a cell is no number or a kind kept as text has no row', () => {
  const W = 'war_chest_odds';
  stopsWith(() => runViews({ s: withRaw(W, `${settings[W].raw}, ${settings[W].raw.split(', ')[0]}`) }), `${whereOf(W)}: the odds do not add up to the whole`);
  const k = prov.weaponKindBudgets, v = views.weaponKindBudgets, md = sweepPlan.get(k.file), table = md.tables.find((t) => t.line === k.line);
  const head = /`([a-z]+_)<[a-z]+>`/.exec(table.header[0])[1], first = table.rows[0], lastRow = table.rows[table.rows.length - 1];
  assert.ok(v.order.every((id) => id.startsWith(head)));
  const copy = [md.lines[k.line - 1], md.lines[k.line], md.lines[first.line - 1]];
  // a table made here where one row is no such setting is not the table; a copy of its first row alone makes two
  sameValues(runViews({ plan: planWithTail(k.file, [...copy, md.lines[first.line - 1].replace(`| ${first.cells[0]} |`, '| made here |')]) }));
  stopsWith(() => runViews({ plan: planWithTail(k.file, copy) }), `view: two tables hold the settings ${head}<kind> kept as text (${k.file}:${k.line}, ${k.file}:${md.lines.length + 2})`);
  stopsWith(() => runViews({ plan: planWithLine(k.file, k.line, (l) => l.replace('`', '')) }), 'view: no table holds the budgets of the weapon kinds');
  stopsWith(() => runViews({ plan: planWithLine(k.file, lastRow.line, (l) => l.replace(`| ${lastRow.cells[0]} |`, `| ${first.cells[0]} |`)) }), `${k.file}:${lastRow.line}: ${v.order[0]} stands twice`);
  const cells = md.lines[first.line - 1].split(' | ');
  stopsWith(() => runViews({ plan: planWithLine(k.file, first.line, () => [...cells.slice(0, -1), 'made |'].join(' | ')) }), `${k.file}:${first.line}: the cell "made" of ${table.header[table.header.length - 1]} is not a number`);
  // a setting of that head made here: one that is no text needs no row, one kept as text does
  sameValues(runViews({ s: { ...settings, [`${head}made_here`]: { kind: 'number', value: 0, raw: '0' } } }));
  stopsWith(() => runViews({ s: { ...settings, [`${head}made_here`]: { kind: 'text', raw: 'made here' } } }), `${k.file}:${k.line}: no row for ${head}made_here`);
});

test('views: the where file: another header, a row short of a column, a plan file that is not read, a table no header opens with, words of no place, a list among several names, a row of several names that says agrees_with, a name that stands twice, <items%> with another place beside it and an agrees_with that names no value each stop the build with their own words; words that open with <cells> give the number after them and the line up to them', () => {
  const stall = whereRow('frameStallPause');
  stopsWith(() => runViews({ where: sweepWhere.replace(/^view\t/, 'views\t') }), `${sweepWherePath}: the header must be view, plan_file, pattern, agrees_with`);
  for (const short of [['', stall[1], stall[2], ''], ['madeHere', '', stall[2], ''], ['madeHere', stall[1], '', '']]) stopsWith(() => runViews({ where: whereWith(short) }), `${lastWhere}: three columns are needed`);
  stopsWith(() => runViews({ where: whereWith(['madeHere', 'MADE-HERE.md', stall[2], '']) }), `${lastWhere}: the plan file ${sweepDir}/MADE-HERE.md is not read`);
  stopsWith(() => runViews({ where: whereWith(['table:madeHere', stall[1], 'Made here', '']) }), `${lastWhere}: 0 tables of ${sweepDir}/${stall[1]} open their header with "Made here"; one is needed`);
  stopsWith(() => runViews({ where: whereWith(['madeHere', stall[1], stall[2].replace('<n>', 'made'), '']) }), `${lastWhere}: the words name no place of a number (<n>, <w>, <list> or <items%>)`);
  // a row of the plan's own words with <cells> before them, under a name made here
  const got = runViews({ where: whereWith(['madeHere', stall[1], `<cells>${stall[2]}`, '']) });
  const p = prov.frameStallPause, line = planLine(p.file, p.line), words = stall[2].replace('<n> s', views.frameStallPause.raw);
  assert.ok(line.includes(words) && !line.startsWith(words));
  assert.deepEqual(got.values.prose.madeHere, { unit: 's', raw: line.slice(0, line.indexOf(words) + words.length), readFromProse: true, value: views.frameStallPause.value_s });
  assert.deepEqual(got.provenance.prose.values.madeHere, { file: p.file, line: p.line, how: `the plan's words "<cells>${stall[2]}" (${lastWhere})`, words });
  // several names: a list is no number of theirs; the names are as many as the numbers; no agrees_with
  const listRow = whereRows.map((r) => r.split('\t')).find((r) => !r[0].includes(', ') && r[2].includes('<list>') && views.prose[r[0]].values.length > 2);
  stopsWith(() => runViews({ where: whereWith(['madeA, madeB', listRow[1], listRow[2].replace('<list>', '<n>, <list>'), '']) }), `${lastWhere}: 2 names for 2 numbers of the words (each <n> or <w>)`);
  stopsWith(() => runViews({ where: whereWith(['madeA, madeB', stall[1], stall[2], '']) }), `${lastWhere}: 2 names for 1 numbers of the words (each <n> or <w>)`);
  const several = whereRows.map((r) => r.split('\t')).find((r) => r[0].includes(', '));
  stopsWith(() => runViews({ where: whereWith([several[0].split(', ').map((n) => `made_${n}`).join(', '), several[1], several[2], 'frameStallPause']) }), `${lastWhere}: a row of several names says no agrees_with`);
  stopsWith(() => runViews({ where: whereWith(several) }), `${lastWhere}: the view ${several[0].split(', ')[0]} stands twice`);
  stopsWith(() => runViews({ where: whereWith(stall) }), `${lastWhere}: the view ${stall[0]} stands twice`);
  const roll = whereRow('drop_chances_roll'), rollLine = whereRows.findIndex((r) => r.split('\t')[0] === roll[0]) + 1, item = views.dropChances.items[0];
  stopsWith(() => runViews({ where: `${whereRows.map((r, i) => (i === rollLine - 1 ? [roll[0], roll[1], roll[2].replace('<items%>', `${item.word} <n>%, <items%>`), ''].join('\t') : r)).join('\n')}\n` }), `${sweepWherePath} line ${rollLine}: <items%> stands alone in its words`);
  stopsWith(() => runViews({ where: whereWith(['madeHere', stall[1], `<cells>${stall[2]}`, 'noSuchView']) }), `${lastWhere}: noSuchView is no value of this file`);
  // the views that need their row: the roll, the table of the speeds, the frame stall (and its unit, where the words stop before it)
  stopsWith(() => runViews({ where: whereWithout(roll[0]) }), `${sweepWherePath}: no row of items for ${roll[0]}`);
  stopsWith(() => runViews({ where: whereWithout('table:attackSpeeds') }), `${sweepWherePath}: no row table:attackSpeeds`);
  const noStall = `${sweepWherePath}: no line of seconds for the view ${stall[0]}`;
  stopsWith(() => runViews({ where: whereWithout(stall[0]) }), noStall);
  stopsWith(() => runViews({ where: `${whereRows.map((r) => (r.split('\t')[0] === stall[0] ? [stall[0], stall[1], stall[2].slice(0, stall[2].indexOf('<n>') + '<n>'.length), ''].join('\t') : r)).join('\n')}\n` }), noStall);
  // a setting made here under the name of a value of the prose
  const name = Object.keys(views.prose)[0];
  stopsWith(() => runViews({ s: { ...settings, [name]: { kind: 'number', value: 0, raw: '0' } } }), `${sweepWherePath}: ${name} is a setting of the data; a view of the prose may not take its name`);
});

test('views: the tactical roll: rows of the pickups that name two shares or a share that is a setting, an item with two rows or another percent in its row, a row of no item, a second item of no row and a roll that does not add up to the whole each stop the build with their own words', () => {
  const v = views.dropChances, p = prov.dropChances, md = sweepPlan.get(p.file), at = `${p.file}:${p.line}`;
  const [first, second] = v.items, firstLine = p.rows[first.word];
  const noName = `${p.file}: the rows of the pickups do not name one share in code marks that is no setting`;
  stopsWith(() => runViews({ plan: planWithLine(p.file, firstLine, (l) => l.replace(`\`${v.name}\``, '`made_here`')) }), noName);
  stopsWith(() => runViews({ s: { ...settings, [v.name]: { kind: 'text', raw: 'made here' } } }), noName);
  const differ = `${at}: "${first.word} ${first.percent}%" and the row of the pickups differ`;
  stopsWith(() => runViews({ plan: planWithLine(p.file, p.rows[second.word], () => md.lines[firstLine - 1]) }), differ);
  assert.notEqual(v.none.percent, first.percent);
  stopsWith(() => runViews({ plan: planWithLine(p.file, firstLine, (l) => l.replace(`${first.percent}% of standard props`, `${v.none.percent}% of standard props`)) }), differ);
  const notSame = `${at}: the roll and the rows of the pickups do not hold the same items, with one item more for no pickup`;
  // a table made here with the share's cell of the first item in a row of no item
  const cell = md.tables.flatMap((t) => t.rows).find((r) => r.line === firstLine).cells.find((c) => c.includes(`\`${v.name}\``));
  stopsWith(() => runViews({ plan: planWithTail(p.file, ['| Made here | made |', '| --- | --- |', `| Made here | ${cell} |`]) }), notSame);
  // an item made here at the roll's end, of no share: the roll still adds up, and two items have no row
  const none = `${v.none.words} ${v.none.percent}%`;
  assert.ok(md.lines[p.line - 1].includes(none));
  stopsWith(() => runViews({ plan: planWithLine(p.file, p.line, (l) => l.replace(none, `${none}, made here 0%`)) }), notSame);
  stopsWith(() => runViews({ plan: planWithLine(p.file, p.line, (l) => l.replace(none, `${v.none.words} ${first.percent}%`)) }), `${at}: the roll does not add up to the whole`);
});

test('views: the touch stick: a setting that is gone or no word, its line gone or of another shape, a size of another shape or said twice, and a line that opens with another word than the setting\'s each stop the build with their own words; so do a second setting of the boss chest\'s level, its line gone and its row that no longer says the level', () => {
  const T = 'touch_stick_size', p = prov.touchStickSize, at = `${p.file}:${p.line}`, line = planLine(p.file, p.line);
  stopsWith(() => runViews({ s: without(settings, T) }), `view: the setting ${T} is not a word`);
  stopsWith(() => runViews({ s: { ...settings, [T]: { ...settings[T], kind: 'number' } } }), `view: the setting ${T} is not a word`);
  const open = `- \`${T} = `;
  assert.ok(line.startsWith(open) && line.endsWith('.'));
  stopsWith(() => runViews({ plan: planWithLine(p.file, p.line, (l) => l.replace(open, '- `made_here = ')) }), `view: 0 lines open with "${open}"; one is needed`);
  stopsWith(() => runViews({ plan: planWithLine(p.file, p.line, (l) => l.replace(': radius ', ': made here ')) }), `${at}: the line is not "<word>: radius <mm> (<mm> diameter), equal to <pt> (<px>) radius and <pt> (<px>) diameter on <a device>. ..."`);
  const shape = 'is not "<word> (<n>x) = <mm> radius (<pt> / <px>)"', lastPart = line.replace(/\.$/, '').split('; ').pop();
  stopsWith(() => runViews({ plan: planWithLine(p.file, p.line, (l) => l.replace(/\.$/, '; made here.')) }), `${at}: "made here" ${shape}`);
  stopsWith(() => runViews({ plan: planWithLine(p.file, p.line, (l) => l.replace(/\.$/, `; ${lastPart}.`)) }), `${at}: "${lastPart}" ${shape}`);
  stopsWith(() => runViews({ s: { ...settings, [T]: { ...settings[T], value: 'made' } } }), `${at}: the line opens with ${settings[T].value}; the setting says made`);
  // the level of the boss chest
  const c = views.bossChestOddsFromLevel, cp = prov.bossChestOddsFromLevel, name = c.ofSetting, row = settingsProv[name], stem = name.replace(/\d+$/, '');
  stopsWith(() => runViews({ s: { ...settings, [`${stem}0`]: { kind: 'text', raw: 'made here' } } }), `view: 2 settings are named ${stem}<n>; one is needed`);
  stopsWith(() => runViews({ plan: planWithLine(cp.file, cp.line, (l) => l.replace('From level', 'Made level')) }), `view: 0 lines of the plan name ${name} and say "From level <n> of a land"; one is needed`);
  stopsWith(() => runViews({ plan: planWithLine(row.file, row.line, (l) => l.split(`\`${name}\``).map((x) => x.replace(/from level \d+/g, 'made here')).join(`\`${name}\``)) }), `${row.file}:${row.line}: the row of ${name} does not say "from level <n>"`);
});

test('views: the table of the speeds: a header whose second cell is not in L/s or whose third or fourth is not in s, a row of another shape or twice, speeds, a tell or a time from rest that are no numbers or too many, words and speeds of two counts, several speeds with no words and brackets of another shape each stop the build with their own words', () => {
  const p = prov.attackSpeeds, v = views.attackSpeeds, md = sweepPlan.get(p.file);
  const cellAt = (n, i, f) => planWithLine(p.file, n, (l) => { const c = l.split(' | '); c[i] = f(c[i]); return c.join(' | '); });
  for (const i of [1, 2, 3]) stopsWith(() => runViews({ plan: cellAt(p.line, i, (c) => c.replace(/\((L\/s|s)\)$/, '(made)')) }), `${p.file}:${p.line}: the header's second cell is not in L/s, or its third and fourth are not in s`);
  const words = v.order.find((n) => v.classes[n].labels), plain = v.order.find((n) => !v.classes[n].labels && v.classes[n].needFromRest_s !== null), bracket = v.order.find((n) => v.classes[n].inBrackets);
  const at = (n) => `${p.file}:${p.rows[n]}`;
  const noNumbers = (n) => `${at(n)}: the speeds, the tell or the time from rest are not numbers`;
  // of the speeds of the row with words, the last made no number
  stopsWith(() => runViews({ plan: cellAt(p.rows[words], 1, (c) => [...c.split(' / ').slice(0, -1), 'made'].join(' / ')) }), noNumbers(words));
  stopsWith(() => runViews({ plan: cellAt(p.rows[plain], 1, () => 'made') }), noNumbers(plain));
  stopsWith(() => runViews({ plan: cellAt(p.rows[plain], 2, () => 'made') }), noNumbers(plain));
  stopsWith(() => runViews({ plan: cellAt(p.rows[plain], 2, (c) => `${c} / ${c}`) }), noNumbers(plain));
  stopsWith(() => runViews({ plan: cellAt(p.rows[plain], 3, (c) => `${c} / ${c}`) }), noNumbers(plain));
  const twice = 'is not "<name>[: <words>] [(<a measure>)]", or stands twice';
  stopsWith(() => runViews({ plan: cellAt(p.rows[plain], 0, () => '| Made (here') }), `${at(plain)}: "Made (here" ${twice}`);
  stopsWith(() => runViews({ plan: planWithLine(p.file, p.rows[v.order[1]], () => md.lines[p.rows[v.order[0]] - 1]) }), `${at(v.order[1])}: "${v.classes[v.order[0]].row}" ${twice}`);
  stopsWith(() => runViews({ plan: cellAt(p.rows[words], 1, (c) => c.split(' / ')[0]) }), `${at(words)}: ${v.classes[words].labels.length} words and 1 speeds`);
  stopsWith(() => runViews({ plan: cellAt(p.rows[plain], 1, (c) => `${c} / ${c}`) }), `${at(plain)}: several speeds and no words for them`);
  stopsWith(() => runViews({ plan: cellAt(p.rows[bracket], 0, (c) => c.replace(/\(.*\)$/, '(made here)')) }), `${at(bracket)}: the brackets "made here" are not "<n> <unit> <word>"`);
});

test('boss helper caps, made-up: the record is the one the line\'s own section names nearest above the line, the file\'s first line among them, never a line under the next heading or over the last; a role twice, a role of no cap and a cap of no boss card each stop the build with their own words', () => {
  // a plan made here: no file, role, record or number of the game
  const F = 'made-up/A.md', name = 'boss_helper_cap', S = { [name]: {} };
  const cards = { L1: [{ name: 'a', role: 'Alpha' }, { name: 'g', giantOf: 'made' }], L2: [{ name: 'b', role: 'Beta' }] };
  const LINES = ['Decision records: D2.', '', '## Made', '', 'Decision records: D9.', 'Decision records: D1 and D2.', '', `The helpers (\`${name}\`): Alpha 1; Beta 2. A stronger form keeps the same cap.`, '', '| D2 | Helpers by role with caps (1, 2) | made |'];
  const caps = (lines = LINES, c = cards, s = S) => readBossHelperCaps(new Map([[F, parseMd(lines.join('\n'))]]), s, c);
  const at = (n, f) => LINES.map((l, i) => (i === n - 1 ? f(l) : l));
  const value = { ofSetting: name, order: ['Alpha', 'Beta'], caps: { Alpha: 1, Beta: 2 }, strongerFormKeepsCap: true, record: 'D2' };
  // two lines of the section name records: the nearer one counts
  assert.deepEqual(caps().value, value);
  assert.deepEqual({ file: caps().provenance.file, line: caps().provenance.line, agreesWith: caps().provenance.agreesWith }, { file: F, line: 8, agreesWith: { file: F, line: 10, record: 'D2' } });
  const notNamed = (n) => `${F}:${n}: the section of ${name} does not name the decision record D2 (${F}:${n + 2})`;
  stopsWith(() => caps(at(6, () => 'Decision records: D9.').map((l, i) => (i === 4 ? 'Decision records: D2.' : l))), notNamed(8));
  // no line of the section names a record: the line over the heading is another section's
  stopsWith(() => caps(LINES.map((l, i) => (i === 4 || i === 5 ? '' : l))), notNamed(8));
  // the line that names the record is the file's first
  assert.deepEqual(caps(LINES.slice(5)).value, value);
  // a heading right under the line opens another section, and its records are not the line's
  assert.deepEqual(caps([...LINES.slice(0, 8), '## Made below', 'Decision records: D9.', ...LINES.slice(9)]).value, value);
  stopsWith(() => caps(LINES, cards, {}), `view: the data holds no setting ${name}`);
  stopsWith(() => caps(at(8, (l) => l.replace('Beta 2.', 'Beta 2; Alpha 3.'))), `${F}:8: the role Alpha stands twice in the list of ${name}`);
  stopsWith(() => caps(LINES, { ...cards, L3: [{ name: 'c', role: 'Gamma' }] }), `${F}:8: the roles of ${name} are not the roles of the boss cards (no cap: Gamma; no boss card: none)`);
  stopsWith(() => caps(LINES, { L1: cards.L1 }), `${F}:8: the roles of ${name} are not the roles of the boss cards (no cap: none; no boss card: Beta)`);
  stopsWith(() => caps([...LINES, LINES[9]]), `${F}: 2 rows of a decision record say "Helpers by role with caps (<list>)"; one is needed`);
  stopsWith(() => caps(at(10, (l) => l.replace('(1, 2)', '(1, 3)'))), `${F}:8 says Alpha 1, Beta 2 and D2 of ${F}:10 says 1, 3: the two lines of ${name} differ`);
  stopsWith(() => caps(at(8, (l) => l.replace(' A stronger form keeps the same cap.', ''))), `${F}:8: the line of ${name} no longer says "A stronger form keeps the same cap."`);
  stopsWith(() => caps(at(8, (l) => l.replace(`(\`${name}\`)`, '(made)'))), `view: 0 lines of the plan name ${name} in brackets and list "<Role> <n>; ..."; one is needed`);
});

// A number the plan writes below nought (O3341; the lead's ruling of Dec 12, 2026, 7:38 AM MT: the reader learns a
// written minus and nothing else, and every other row stays the same). The reader takes a minus where the row's own
// words write it before <n>, at the words' start or after a space, and nowhere else. The lines put after the plan's
// last line are made here and said so; their figures are read from the plan's line and the made data.
test('views: a written minus: where a row\'s words write it before <n> the value is below nought; <n> alone takes none, a hyphen between two numbers is none, and every other row reads as before', () => {
  const NAME = 'sound_true_peak_max_dB';
  const MINUS = /(?:^| )-<n>/;
  const FIGURE = '(\\d+(?:\\.\\d+)?)';
  // the one row of the where file whose words write a minus before a place is the peak's
  const signed = whereRows.map((r) => r.split('\t')).filter((r) => MINUS.test(r[2]));
  assert.deepEqual(signed.map((r) => r[0]), [NAME]);
  const [, planFile, pattern] = signed[0];
  assert.equal([...pattern.matchAll(/<n>/g)].length, [NAME].length);
  // the plan's own line read again here: the figure that stands after the minus
  const p = prov.prose.values[NAME], line = planLine(p.file, p.line);
  const m = new RegExp(pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace('-<n>', `-${FIGURE}`)).exec(line);
  assert.ok(m, `${p.file}:${p.line}`);
  const lo = m[1];
  assert.equal(views.prose[NAME].value, -Number(lo));
  assert.ok(views.prose[NAME].value < Number(lo));
  assert.equal(views.prose[NAME].raw, m[0]);
  assert.ok(p.words.includes(`-${lo}`));
  // the reader run again gives the made data whole
  sameValues(runViews());
  // every other row reads as before: without the peak's row the reader gives the made data less that one name
  const less = runViews({ where: whereWithout(NAME) });
  assert.deepEqual(JSON.parse(JSON.stringify(less.values)), { ...viewsOfThePlan, prose: without(viewsOfThePlan.prose, NAME) });
  // <n> alone takes no minus: the peak's row without the minus in its words finds the plan's words nowhere
  const bare = pattern.replace(MINUS, (all) => all.replace('-', ''));
  assert.notEqual(bare, pattern);
  const at = whereRows.findIndex((r) => r.split('\t')[0] === NAME);
  stopsWith(() => runViews({ where: `${whereRows.map((r, i) => (i === at ? r.replace(pattern, bare) : r)).join('\n')}\n` }), `${sweepWherePath} line ${at + 1}: the words "${bare}" stand 0 times in ${p.file}; once is needed`);
  // made here, after the plan's last line: a reach from a figure to a figure with a hyphen between, and a floor below nought
  const hi = String(views.frameStallPause.value_s);
  const reach = 'made here: a reach of <n>-<n> L', floor = 'a floor of -<n> L', floorBare = floor.replace('-', '');
  const tail = planWithTail(p.file, [`made here: a reach of ${lo}-${hi} L, a floor of -${lo} L`]);
  const got = runViews({ plan: tail, where: whereWith(['madeFrom, madeTo', planFile, reach, ''], ['madeFloor', planFile, floor, '']) });
  // the hyphen between two numbers is no minus: both are read as they stand
  assert.equal(got.values.prose.madeFrom.value, Number(lo));
  assert.equal(got.values.prose.madeTo.value, Number(hi));
  // the minus the row's words write is the number's: the value is below nought, the unit the words give, the minus in the words kept
  assert.deepEqual(got.values.prose.madeFloor, { unit: 'L', raw: `a floor of -${lo} L`, readFromProse: true, value: -Number(lo) });
  assert.equal(got.provenance.prose.values.madeFloor.words, `a floor of -${lo} L`);
  // the same made line read by words without the minus: nothing is found, the number is not read without its sign
  stopsWith(() => runViews({ plan: tail, where: whereWith(['madeFloor', planFile, floorBare, '']) }), `${lastWhere}: the words "${floorBare}" stand 0 times in ${p.file}; once is needed`);
  // and a minus the plan does not write is not found either
  const plain = planWithTail(p.file, [`made here: a floor of ${lo} L`]);
  stopsWith(() => runViews({ plan: plain, where: whereWith(['madeFloor', planFile, floor, '']) }), `${lastWhere}: the words "${floor}" stand 0 times in ${p.file}; once is needed`);
  assert.equal(runViews({ plan: plain, where: whereWith(['madeFloor', planFile, floorBare, '']) }).values.prose.madeFloor.value, Number(lo));
});
