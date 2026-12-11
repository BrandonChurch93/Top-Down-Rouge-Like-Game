// What the Runner of each land spills (views.runnerLands): the view against the plan's own lines, and the reader
// stopping by name. No word of the game is typed here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadData, recordText } from './helpers.mjs';
import { readRunnerLands, RunnerLandError } from '../lib/runnerlands.mjs';

const views = loadData('views.json'), viewsProv = loadData('provenance/views.json');
const view = views.runnerLands, prov = viewsProv.runnerLands;
const settings = loadData('settings.json'), settingsProv = loadData('provenance/settings.json');
const bossCards = loadData('boss-cards.json'), bossProv = loadData('provenance/boss-cards.json');
const bossesFile = prov.rule.file, bossesLines = recordText(bossesFile).split('\n');
const clone = (v) => JSON.parse(JSON.stringify(v));
const run = (change = () => {}) => {
  const a = { bossCards: clone(bossCards), settings: clone(settings), bosses: [...bossesLines] };
  change(a);
  return readRunnerLands(a.bossCards, bossProv, a.settings, settingsProv, { file: bossesFile, lines: a.bosses });
};
const fails = (change, what) => assert.throws(() => run(change), (e) => e instanceof RunnerLandError && what.test(e.message), String(what));
const at = (obj, dotted) => dotted.split('.').reduce((o, k) => o[k], obj);

test('runnerLands: the view is the reader\'s, and every land of the land cards has its Runner', () => {
  const r = run();
  assert.deepEqual(r.value, view);
  assert.deepEqual(r.provenance, prov);
  assert.deepEqual(view.order, Object.keys(bossCards));
  assert.ok(view.order.length > 0);
});

test('runnerLands: the role\'s word and the names stand in code marks on the lines the record names', () => {
  assert.ok(prov.rule.marks.length >= view.names.length);
  for (const m of prov.rule.marks) {
    assert.ok(bossesLines[m.line - 1].includes(m.span), `${bossesFile}:${m.line}`);
    assert.ok(m.span.startsWith('`<' + view.role + '>.'), m.span);
    assert.ok(view.names.includes(m.span.slice(view.role.length + 4, -1)), m.span);
  }
});

test('runnerLands: each number is the setting of the pattern\'s name on the Runner\'s own first part, from its land card', () => {
  for (const land of view.order) {
    const e = view.byLand[land], p = prov.byLand[land];
    const boss = bossCards[land].find((b) => b.name === e.boss);
    assert.equal((boss.role ?? '').toLowerCase(), view.role, land);
    assert.ok(recordText(p.file).split('\n')[p.line - 1].includes(e.boss), `${p.file}:${p.line}`);
    for (const n of view.names) {
      const name = `${e[view.role]}.${n}`;
      assert.equal(at(e, n), settings[name].value, name);
      assert.deepEqual(p.settings[name], { file: settingsProv[name].file, line: settingsProv[name].line }, name);
    }
    for (const [event, spills] of Object.entries(e.events)) for (const [word, v] of Object.entries(spills)) {
      const name = `${e[view.role]}.${event}.${word}`;
      assert.ok(view.spillWords.includes(word), name);
      assert.equal(v, settings[name].value, name);
      assert.ok(p.settings[name], name);
    }
    // no setting of the Runner's first part that ends in a spill's word is left out
    const left = Object.keys(settings).filter((s) => s.startsWith(e[view.role] + '.') && view.spillWords.some((w) => s.endsWith('.' + w)) && !p.settings[s]);
    assert.deepEqual(left, [], land);
  }
});

test('runnerLands: the reader stops by name', () => {
  const land = view.order[0], e = view.byLand[land];
  fails((a) => { a.bosses = a.bosses.map((l) => l.replaceAll('`<' + view.role + '>.', '`' + view.role + '.')); }, /names no setting of a role's card in code marks/);
  fails((a) => { a.bosses.push(prov.rule.marks[0].span.replace('<' + view.role + '>', '<other>')); }, /roles' cards/);
  fails((a) => { a.bossCards[land] = a.bossCards[land].filter((b) => b.name !== e.boss); }, /0 bosses of the land card bear the role/);
  fails((a) => { a.bossCards[land].push(clone(a.bossCards[land].find((b) => b.name === e.boss))); }, /2 bosses of the land card bear the role/);
  fails((a) => { const b = a.bossCards[land].find((x) => x.name === e.boss); b.settings = b.settings.filter((s) => !s.startsWith(e[view.role] + '.')); }, /bear 0 first parts/);
  fails((a) => { const b = a.bossCards[land].find((x) => x.name === e.boss); b.settings.push(`${view.byLand[view.order[1]][view.role]}.${view.names[0]}`); }, /bear 2 first parts/);
  fails((a) => { delete a.settings[`${e[view.role]}.${view.names[0]}`]; }, /the plan holds no setting/);
  fails((a) => { a.settings[`${e[view.role]}.${view.names[0]}`].kind = 'text'; }, /is no number/);
});

// The place a sweep of one-line changes found no test for (the lead's pb51, Dec 10, 2026).
test('runnerLands: the boss of the role is found where it stands first on its land card', () => {
  const land = view.order.find((l) => bossCards[l].length > 1), e = view.byLand[land];
  assert.ok(land, 'a land card holds two bosses');
  const i = bossCards[land].findIndex((b) => b.name === e.boss);
  const firstOf = (list) => [list[i], ...list.filter((_, j) => j !== i)];
  const r = readRunnerLands({ ...bossCards, [land]: firstOf(bossCards[land]) }, { ...bossProv, [land]: firstOf(bossProv[land]) }, settings, settingsProv, { file: bossesFile, lines: bossesLines });
  assert.deepEqual(r.value, view);
  assert.deepEqual(r.provenance, prov);
});
