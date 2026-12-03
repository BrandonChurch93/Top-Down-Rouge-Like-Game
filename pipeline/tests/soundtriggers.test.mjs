// What fires each sound cue: the made file against the plan's own rows, read here again, and the reader stopping
// by name when the plan or a row of the where file no longer reads so. No value of the game is typed here:
// every expected one is read from the plan's text or from the made data.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, CONFIG, loadData, recordText } from './helpers.mjs';
import { readSoundTriggers, SoundTriggerError } from '../lib/soundtriggers.mjs';

const made = loadData('sound-triggers.json'), prov = loadData('provenance/sound-triggers.json');
const sound = loadData('sound.json'), soundProv = loadData('provenance/sound.json'), weapons = loadData('weapons.json');
const wherePath = prov.where, mapPath = prov.map;
const whereText = fs.readFileSync(path.join(ROOT, wherePath), 'utf8'), mapText = recordText(mapPath);
const clone = (v) => JSON.parse(JSON.stringify(v));
const run = (o = {}) => readSoundTriggers({ cues: o.cues ?? sound.cues, cueOrder: sound.cueOrder, cueProv: soundProv.cues, musicOrder: sound.musicOrder, catalogue: loadData('catalogue.json').groups, weapons: weapons.weapons, fusions: weapons.fusions, kitCards: loadData('kit-cards.json'), lands: loadData('levels.json').lands, firstRun: loadData('first-run.json') },
  { path: mapPath, text: o.map ?? mapText }, { path: wherePath, text: o.where ?? whereText });
const whereRows = whereText.split('\n').filter(Boolean).slice(1).map((l, i) => ({ cells: l.split('\t'), line: i + 2 }));

test('sound triggers: the made file is what the reader makes; every cue of the plan and every line of the music list has at least one line, of a trigger of the list', () => {
  const r = run();
  assert.deepEqual(clone(r.value), made);
  assert.deepEqual(clone(r.provenance), prov);
  assert.equal(mapPath, `${CONFIG.plan.soundData.replace(/\/$/, '')}/coverage.tsv`);
  assert.deepEqual(Object.keys(made.cues).sort(), [...sound.cueOrder].sort());
  const names = new Set(made.triggers.map((t) => t.name));
  assert.equal(names.size, made.triggers.length);
  for (const id of sound.cueOrder) {
    assert.ok(made.cues[id].length > 0, id);
    for (const p of made.cues[id]) { assert.ok(names.has(p.trigger), `${id}: ${p.trigger}`); assert.equal(typeof p.key, 'string'); }
  }
  for (const m of sound.musicOrder) assert.ok(made.cues[m].length > 0, m);
  assert.equal(made.counts.cues, sound.cueOrder.length);
  assert.equal(made.counts.music, sound.musicOrder.length);
  assert.equal(made.counts.lines, sound.cueOrder.reduce((n, id) => n + made.cues[id].length, 0));
  assert.equal(made.counts.loose, made.loose.length);
});

test('sound triggers: every cue stands on its line of the plan\'s list, a cue read by hand on its rows of the where file, and a member on its row of the plan\'s map', () => {
  const cueLines = recordText(soundProv.cues[sound.cueOrder[0]].file).split('\n'), mapLines = mapText.split('\n');
  const head = mapLines[0].split('\t'), cueIds = head.indexOf('cue_ids'), kind = head.indexOf('kind');
  let byHand = 0, withMap = 0;
  for (const id of sound.cueOrder) {
    const p = prov.cues[id];
    assert.ok(cueLines[p.line - 1].startsWith(`${id}\t`), `${id} at ${p.file}:${p.line}`);
    assert.ok(['name', 'plays_when'].includes(p.field) && p.how.length > 0, id);
    for (const n of p.whereLines ?? []) { const c = whereRows.find((r) => r.line === n).cells; assert.equal(c[1], id); assert.equal(c[2], sound.cues[id].name); }
    for (const n of p.mapLines ?? []) { const c = mapLines[n - 1].split('\t'); assert.equal(c[kind], 'member'); assert.ok(c[cueIds].split(/[;,]/).map((s) => s.trim()).includes(id), `${id} in ${mapPath}:${n}`); }
    if (p.whereLines) byHand++;
    if (p.mapLines) withMap++;
  }
  assert.ok(byHand > 0 && withMap > 0);
  // every row of the where file that names a cue is used by that cue
  for (const r of whereRows) if (r.cells[1]) assert.ok((prov.cues[r.cells[1]].whereLines ?? []).includes(r.line), `${wherePath}:${r.line}`);
  // the counts of the map are the map's own
  const rows = mapLines.slice(1).filter(Boolean).map((l) => l.split('\t'));
  assert.equal(made.counts.mapRows, rows.length);
  assert.equal(made.counts.mapMemberRows, rows.filter((c) => c[kind] === 'member').length);
  assert.equal(made.counts.mapRowsWithoutCue, rows.filter((c) => (c[cueIds] ?? '').trim() === '').length);
  assert.equal(made.counts.unresolved, prov.unresolved.length);
});

test('sound triggers: the reader stops by name when the plan or the where file no longer reads so', () => {
  const hand = whereRows.find((r) => r.cells[0] === 'hand');
  const id = hand.cells[1];
  // the plan's row bears another name
  const cues = clone(sound.cues); cues[id].name = `${cues[id].name} (changed)`;
  assert.throws(() => run({ cues }), (e) => e instanceof SoundTriggerError && e.message.includes(id) && /no longer bears the name/.test(e.message));
  // a row of the where file names a cue the plan does not hold
  const swap = (line, cell, to) => whereText.split('\n').map((l, i) => { if (i !== line - 1) return l; const c = l.split('\t'); c[cell] = to; return c.join('\t'); }).join('\n');
  assert.throws(() => run({ where: swap(hand.line, 1, 'no such cue') }), (e) => e instanceof SoundTriggerError && /is no cue of the plan's sound list/.test(e.message));
  // a row names a trigger that is not listed
  assert.throws(() => run({ where: swap(hand.line, 3, 'noSuchTrigger') }), (e) => e instanceof SoundTriggerError && /is no trigger of the list/.test(e.message));
  // a cue whose only reading was by hand, with its rows gone and no rule for it: paired with nothing, named
  const lone = whereRows.filter((r) => r.cells[0] === 'hand' && sound.cues[r.cells[1]].group === 'U')[0].cells[1];
  const without = whereText.split('\n').filter((l) => l.split('\t')[1] !== lone).join('\n');
  assert.throws(() => run({ where: without }), (e) => e instanceof SoundTriggerError && /pairs 1 cues with nothing/.test(e.message) && e.message.includes(lone));
  // the plan's map names a cue the list does not hold
  const head = mapText.split('\n')[0].split('\t'), cueIds = head.indexOf('cue_ids');
  const badMap = mapText.split('\n').map((l, i) => { if (i !== 1) return l; const c = l.split('\t'); c[cueIds] = 'no such cue'; return c.join('\t'); }).join('\n');
  assert.throws(() => run({ map: badMap }), (e) => e instanceof SoundTriggerError && /is no cue of the plan's sound list/.test(e.message));
  // the map lost a column
  assert.throws(() => run({ map: mapText.replace('cue_ids', 'cues') }), (e) => e instanceof SoundTriggerError && /has no column "cue_ids"/.test(e.message));
});
