// The lords' fights (views.lordFights): the view against the lords' own lines, read here again, and the reader
// stopping by name. No value of the game is typed here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadData, recordText } from './helpers.mjs';
import { readLordFights, LordFightError } from '../lib/lordfights.mjs';

const view = loadData('views.json').lordFights, prov = loadData('provenance/views.json').lordFights;
const levels = loadData('levels.json'), levelsProv = loadData('provenance/levels.json');
const catalogue = loadData('catalogue.json'), mounts = loadData('tables.json').tables.mounts;
const lines = recordText(view.file).split('\n');
const shown = new Map();
for (const [group, g] of Object.entries(catalogue.groups)) {
  const m = /^Bestiary \/ LA(\d+): /.exec(group);
  if (m) for (const id of g.order) shown.set(`${m[1]}|${g.items[id]['Shown name'].raw}`, id);
}
const bodyId = (name, land) => shown.get(`${land}|${name}`);
const clone = (v) => JSON.parse(JSON.stringify(v));
const run = (o = {}) => readLordFights({ file: view.file, lines: o.lines ?? lines }, o.lands ?? levels.lands, levelsProv.lands, o.bodyId ?? bodyId, o.mounts ?? mounts);
const swap = (n, f) => lines.map((l, i) => (i === n - 1 ? f(l) : l));
const fails = (o, words) => assert.throws(() => run(o), (e) => e instanceof LordFightError && words.test(e.message), String(words));

test('lord fights: the view is what the reader makes of the lords\' lines; every lord of the levels has one, in the order of the lands', () => {
  const r = run();
  assert.deepEqual(clone(r.value), view);
  assert.deepEqual(clone(r.provenance), prov.lords);
  assert.deepEqual(r.counts, prov.counts);
  assert.deepEqual(view.order, levels.lands.map((l) => l.lord.name));
  assert.equal(prov.counts.lords, levels.lands.length);
  let slots = 0, resets = 0;
  view.order.forEach((name, i) => {
    const f = view.lords[name], land = levels.lands[i], p = prov.lords[name];
    assert.equal(f.land, land.code);
    assert.equal(p.line, levelsProv.lands[i].lord.line);
    const codes = land.lord.attacks.map((a) => a.code);
    const fo = lines[p.fightOrder - 1], he = lines[p.helpers - 1], dr = lines[p.deathAndReward - 1];
    for (const n of [p.fightOrder, p.helpers, p.deathAndReward]) assert.ok(n > p.line && n <= levelsProv.lands[i].lord.endLine, name);
    // every card of a phase is a card of the lord, and the phase's loop stands on the line in its order
    assert.equal(f.phases.length, f.phaseEntry.length);
    f.phases.forEach((loop, k) => {
      assert.ok(fo.includes(loop.join(', ')), `${name} phase ${k + 1}`);
      for (const c of loop) assert.ok(codes.includes(c), `${name} ${c}`);
      if (f.phaseEntry[k] !== null) { assert.ok(codes.includes(f.phaseEntry[k])); assert.ok(fo.includes(`${f.phaseEntry[k]} once`), name); }
      slots += loop.length;
    });
    assert.ok(fo.includes(`Plain fallback: ${f.fallback}.`) && fo.includes(`Signature: ${f.signature}.`), name);
    // the place of a reset is the close of the line; a lord without one has a line that says no reset
    if (f.reset !== null) { assert.ok(fo.endsWith(`Reset in the ${f.reset}.`), name); resets++; }
    else assert.ok(!/reset/i.test(fo), name);
    assert.ok(codes.includes(f.fallback) && codes.includes(f.signature), name);
    if (f.helpers === null) assert.ok(he.includes('**: None. '), name);
    else {
      const h = f.helpers;
      assert.ok(he.includes(h.words) && he.includes(`Post-call rest: ${h.postCallRest_s.toFixed(2)} s`), name);
      assert.ok(Object.values(catalogue.groups).some((g) => g.items?.[h.body] && h.words.startsWith(g.items[h.body]['Shown name'].raw.replace(/f$/, ''))), `${name} ${h.body}`);
      assert.ok(h.cap >= 1 && h.count >= 1 && he.includes(h.capBy), name);
      assert.ok(codes.includes(h.calledBy) && new RegExp(`\\b${h.calledBy} (calls them|adds up to)`).test(he), name);
      if (h.regular) for (const [k, v] of Object.entries(h.regular)) if (typeof v === 'number') assert.ok(he.includes(`${v.toFixed(2)} ${k.endsWith('_L') ? 'L' : 's'}`), `${name} ${k}`);
    }
    assert.ok(dr.includes(`(${f.firstClear.picture}`) && dr.includes(f.firstClear.words), name);
    assert.ok(mounts.rows[f.firstClear.mount].cells.Picture.raw.startsWith(f.firstClear.picture), name);
    if (f.firstClear.opensLand !== null) assert.equal(levels.lands.find((l) => l.code === f.firstClear.opensLand).name, f.firstClear.words);
  });
  assert.equal(slots, prov.counts.slots);
  assert.equal(resets, prov.counts.resets);
  assert.ok(resets > 0);
  // each land but the last is opened by the lord of the land before it; the last lord opens no land
  assert.deepEqual(view.order.map((n) => view.lords[n].firstClear.opensLand), [...levels.lands.slice(1).map((l) => l.code), null]);
  assert.equal(new Set(view.order.map((n) => view.lords[n].firstClear.mount)).size, view.order.length);
});

test('lord fights: a line that no longer reads so stops the reader by name; nothing is fallen back to', () => {
  const first = view.order[0], p = prov.lords[first], f = view.lords[first];
  fails({ lines: swap(p.fightOrder, (l) => l.replace('Plain fallback: ', 'Fallback: ')) }, /the line "Fight order" of .* no longer reads/);
  // a reset said in other words, or said twice, stops the reader
  const withReset = view.order.find((n) => view.lords[n].reset !== null), pr = prov.lords[withReset];
  fails({ lines: swap(pr.fightOrder, (l) => l.replace(/Reset in the /, 'Resets at the ')) }, /speaks 1 times of a reset and no longer ends/);
  fails({ lines: swap(pr.fightOrder, (l) => l + ' ' + l.slice(l.lastIndexOf('Reset in the '))) }, /speaks 2 times of a reset/);
  fails({ lines: swap(p.fightOrder, (l) => l.replace(`Signature: ${f.signature}.`, 'Signature: ZZ9.')) }, /the signature names ZZ9, which is no card of/);
  fails({ lines: swap(p.fightOrder, (l) => l.replace(`I: ${f.phases[0][0]}, `, 'I: the first, ')) }, /which is no card code/);
  fails({ lines: swap(p.fightOrder, (l) => l.replace('- **Fight order**: ', '- **Order**: ')) }, /holds 0 lines "Fight order"/);
  fails({ lines: swap(p.deathAndReward, (l) => l.replace('First clear: ', 'Clear: ')) }, /the line "Death and reward" of .* no longer reads/);
  fails({ lines: swap(p.deathAndReward, (l) => l.replace(`(${f.firstClear.picture}`, '(MO999-9')) }, /is the picture of 0 mounts/);
  fails({ lines: swap(p.deathAndReward, (l) => l.replace(` and ${f.firstClear.words}.`, ' and Nowhere.')) }, /is no land of the plan/);
  const withHelpers = view.order.find((n) => view.lords[n].helpers !== null), hp = prov.lords[withHelpers], h = view.lords[withHelpers].helpers;
  fails({ lines: swap(hp.helpers, (l) => l.replace(h.words, 'Nobodies')) }, /names 0 bodies of the Bestiary/);
  fails({ lines: swap(hp.helpers, (l) => l.replace('Post-call rest: ', 'Rest: ')) }, /holds 0 times "Post-call rest: <n> s"/);
  fails({ lines: swap(hp.helpers, (l) => l.replace(new RegExp(`\\b${h.calledBy} (calls them|adds up to)`), 'It $1')) }, /names 0 cards that call them/);
  fails({ lines: swap(hp.helpers, (l) => l.replace(/\*\*: [A-Z][a-z]+ base /, '**: Some base ')) }, /the line "Helpers" of .* no longer reads/);
  const noLord = clone(levels.lands); delete noLord[0].lord;
  fails({ lands: noLord }, /has no lord's section/);
});

// The places a sweep of one-line changes found no test for (the lead's pb51, Dec 10, 2026).
test('lord fights: a bullet on the last line of the section is read; the first of the count words is a count like the others', () => {
  // the section of the first lord, ended on its own last bullet
  const lp = clone(levelsProv.lands), sec = lp[0].lord;
  const last = Math.max(...Object.values(prov.lords[view.order[0]]).filter((n) => Number.isInteger(n)));
  assert.ok(last > sec.line && last < sec.endLine && lines[last - 1].startsWith('- **'), 'the last bullet the reader asks for');
  sec.endLine = last;
  const cut = readLordFights({ file: view.file, lines }, levels.lands, lp, bodyId, mounts);
  assert.deepEqual(cut.value, view);
  // the first word of the reader's own list of count words (no word of the game)
  const zero = 'zero';
  const withHelpers = view.order.find((n) => view.lords[n].helpers !== null), hp = prov.lords[withHelpers], h = view.lords[withHelpers].helpers;
  const first = run({ lines: swap(hp.helpers, (l) => l.replace(/\*\*: [A-Z][a-z]+ base /, `**: ${zero[0].toUpperCase()}${zero.slice(1)} base `)) }).value.lords[withHelpers].helpers;
  assert.equal(first.count, 0);
  const capped = view.order.find((n) => view.lords[n].helpers?.capBy.startsWith('cap '));
  assert.ok(capped, 'a lord whose helpers bear a cap');
  const c = view.lords[capped].helpers;
  const none = run({ lines: swap(prov.lords[capped].helpers, (l) => l.replace(`, ${c.capBy};`, `, cap ${zero};`)) }).value.lords[capped].helpers;
  assert.deepEqual([none.cap, none.capBy], [0, `cap ${zero}`]);
});
