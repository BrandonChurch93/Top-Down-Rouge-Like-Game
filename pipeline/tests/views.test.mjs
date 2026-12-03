// The views: each stands on its plan file and line, holds only numbers of the plan's own text, and agrees
// with what the rest of the data reads from other lines of the plan. A text a reader cannot read fails the build.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, CONFIG, loadData, numbersIn } from './helpers.mjs';
import { parseMd } from '../lib/md.mjs';
import { readViews, ViewError } from '../lib/views.mjs';

const views = loadData('views.json');
const prov = loadData('provenance/views.json');
const settings = loadData('settings.json');
const settingsProv = loadData('provenance/settings.json');
const levels = loadData('levels.json');
const planLine = (file, n) => fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n')[n - 1];
const flat = (rows) => rows.flatMap((r) => r.times_s);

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
  for (const f of fs.readdirSync(path.join(ROOT, planDir)).filter((n) => n.endsWith('.md'))) byPath.set(`${planDir}/${f}`, parseMd(fs.readFileSync(path.join(ROOT, planDir, f), 'utf8')));
  const wherePath = 'pipeline/views.where.tsv';
  const text = fs.readFileSync(path.join(ROOT, wherePath), 'utf8');
  const run = (where, s = settings) => readViews(byPath, planDir, s, settingsProv, { path: wherePath, text: where });
  assert.deepEqual(run(text).values, views);
  const lines = text.split('\n');
  const cells = lines[1].split('\t');
  assert.throws(() => run([lines[0], [cells[0], cells[1], `${cells[2]} (words that are not there)`].join('\t'), ...lines.slice(2)].join('\n')), ViewError);
  for (const name of Object.values(views).map((v) => v.setting).filter(Boolean)) {
    const changed = { ...settings, [name]: { ...settings[name], raw: `${settings[name].raw} and more` } };
    assert.throws(() => run(text, changed), ViewError, name);
  }
});
