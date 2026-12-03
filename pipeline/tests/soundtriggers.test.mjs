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
const run = (o = {}) => readSoundTriggers({ cues: o.cues ?? sound.cues, cueOrder: sound.cueOrder, cueProv: soundProv.cues, musicOrder: sound.musicOrder, catalogue: loadData('catalogue.json').groups, weapons: weapons.weapons, fusions: weapons.fusions, kitCards: loadData('kit-cards.json'), lands: loadData('levels.json').lands, firstRun: loadData('first-run.json'), mutations: 'mutations' in o ? o.mutations : loadData('tables.json').tables.mutations, lordFights: o.lordFights ?? loadData('views.json').lordFights, lordRules: o.lordRules ?? loadData('views.json').lordRules, eliteAttacks: loadData('views.json').eliteAttacks, attackCards: 'attackCards' in o ? o.attackCards : loadData('attack-cards.json'), bossSignatures: loadData('views.json').bossSignatures },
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
  // the attack cards are not made: a boss's attack has no card to be named by
  assert.throws(() => run({ attackCards: undefined }), (e) => e instanceof SoundTriggerError && /The attack cards are not made/.test(e.message));
  // a word of the plan the reader names the giants' moves by is gone from the where file
  for (const word of ['giant', 'inheritedBy', 'proposal']) {
    const gone = whereText.split('\n').filter((l) => { const c = l.split('\t'); return !(c[0] === 'word' && c[2] === word); }).join('\n');
    assert.notEqual(gone, whereText);
    assert.throws(() => run({ where: gone }), (e) => e instanceof SoundTriggerError && e.message.includes(word), word);
  }
  // no card of the behaviours is a move a giant inherits: the giants' beats have no name
  const noGiants = clone(loadData('attack-cards.json')); noGiants.cards = noGiants.cards.filter((c) => !(c.set === 'behaviours' && c.card.includes(', inherited giant ')));
  assert.throws(() => run({ attackCards: noGiants }), (e) => e instanceof SoundTriggerError && /the giants' beats have no name/.test(e.message));
  // a boss of the attack cards that is no body of the Bestiary
  const stranger = clone(loadData('attack-cards.json')); stranger.bosses[0].name = `${stranger.bosses[0].name} (no such body)`;
  assert.throws(() => run({ attackCards: stranger }), (e) => e instanceof SoundTriggerError && /is no body of the Bestiary/.test(e.message));
  // the map lost a column
  assert.throws(() => run({ map: mapText.replace('cue_ids', 'cues') }), (e) => e instanceof SoundTriggerError && /has no column "cue_ids"/.test(e.message));
});

test('sound triggers: a lord gate is keyed by the phase it opens and a mutation stage by its id, and the reader stops by name when either can no longer be read', () => {
  const made = run();
  const views = loadData('views.json'), stages = Object.values(loadData('tables.json').tables.mutations.rows).flatMap((l) => l.stages);
  const join = made.value.join;
  // every gate line of a named lord: the lord, and a phase of its fight order that is not the first
  let gates = 0;
  for (const [id, lines] of Object.entries(made.value.cues)) for (const l of lines) {
    if (l.trigger !== 'lordPhase' || l.key.startsWith(made.value.any)) continue;
    const [lord, phase] = l.key.split(join);
    const phases = views.lordFights.lords[lord].phases;
    assert.ok(Number(phase) > 1 && Number(phase) <= phases.length, `${id}: ${l.key}`);
    gates++;
  }
  assert.equal(gates, views.lordFights.order.reduce((n, lord) => n + views.lordFights.lords[lord].phases.length - 1, 0));
  // every effect of a stage: the id of a stage of the table
  const fired = Object.entries(made.value.cues).filter(([id]) => sound.cues[id].group === 'X').flatMap(([, lines]) => lines.filter((l) => l.trigger === 'weaponFired'));
  assert.ok(fired.length > 0);
  for (const l of fired) assert.ok(stages.some((st) => st.id === l.key.split(join)[0]), l.key);
  // the table of the mutations is gone
  assert.throws(() => run({ mutations: undefined }), (e) => e instanceof SoundTriggerError && /table of the mutations is not made/.test(e.message));
  // a stage of the table bears another name
  const mutations = clone(loadData('tables.json').tables.mutations);
  const first = Object.values(mutations.rows)[0].stages[0]; const was = first.name; first.name = `${was} (changed)`;
  assert.throws(() => run({ mutations }), (e) => e instanceof SoundTriggerError && e.message.includes(was) && /is no stage of the table of the mutations/.test(e.message));
  // the lords' rules name no gate, or a gate the cue rows do not name
  const lordRules = clone(views.lordRules); lordRules.gateShares.order = [];
  assert.throws(() => run({ lordRules }), (e) => e instanceof SoundTriggerError && /name no gate/.test(e.message));
  const other = clone(views.lordRules); other.gateShares.order = other.gateShares.order.slice(1);
  assert.throws(() => run({ lordRules: other }), (e) => e instanceof SoundTriggerError && /is no gate of the lords' rules/.test(e.message));
  // a lord's fight order lost its last phase
  const lordFights = clone(views.lordFights); const lord = lordFights.order[0]; lordFights.lords[lord].phases.pop();
  assert.throws(() => run({ lordFights }), (e) => e instanceof SoundTriggerError && e.message.includes(lord) && /holds no phase after its/.test(e.message));
});
