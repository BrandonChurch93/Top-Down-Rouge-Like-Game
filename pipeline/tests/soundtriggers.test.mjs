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
const run = (o = {}) => readSoundTriggers({ cues: o.cues ?? sound.cues, cueOrder: sound.cueOrder, cueProv: soundProv.cues, musicOrder: sound.musicOrder, catalogue: loadData('catalogue.json').groups, weapons: weapons.weapons, fusions: weapons.fusions, kitCards: loadData('kit-cards.json'), lands: loadData('levels.json').lands, firstRun: loadData('first-run.json'), mutations: 'mutations' in o ? o.mutations : loadData('tables.json').tables.mutations, lordFights: o.lordFights ?? loadData('views.json').lordFights, lordRules: o.lordRules ?? loadData('views.json').lordRules, eliteAttacks: loadData('views.json').eliteAttacks, attackCards: 'attackCards' in o ? o.attackCards : loadData('attack-cards.json'), bossSignatures: loadData('views.json').bossSignatures, unlocks: 'unlocks' in o ? o.unlocks : loadData('views.json').unlocks },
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

test('sound triggers: a cue of a fall with a beat row fires, after the lines of the fall, at that beat of the members the map lays in another group; the reader stops by name when the map lays none there', () => {
  const r = run();
  const join = r.value.join;
  const head = mapText.split('\n')[0].split('\t');
  const col = (name) => head.indexOf(name);
  const mapRows = mapText.split('\n').slice(1).filter(Boolean).map((l) => l.split('\t'));
  // The cues of the made file with a line of a fall and a line of a beat of a body.
  const both = sound.cueOrder.filter((id) => made.cues[id].some((p) => p.trigger === 'enemyKilled.body') && made.cues[id].some((p) => p.trigger === 'enemyBeat'));
  assert.ok(both.length > 0);
  for (const id of both) {
    const row = whereRows.find((w) => w.cells[0] === 'beat' && w.cells[1] === id);
    assert.ok(row, `${id}: its beat stands in a beat row of the where file`);
    assert.equal(row.cells[2], sound.cues[id].name);
    assert.ok(prov.cues[id].whereLines.includes(row.line), id);
    const members = mapRows.filter((c) => c[col('kind')] === 'member' && c[col('cue_ids')].split(/[;,]/).map((s) => s.trim()).includes(id));
    const others = members.filter((c) => c[col('group')] !== sound.cues[id].group);
    assert.ok(others.length > 0 && others.length < members.length, id);
    const falls = made.cues[id].filter((p) => p.trigger === 'enemyKilled.body'), beats = made.cues[id].filter((p) => p.trigger === 'enemyBeat');
    assert.equal(falls.length, members.length, id);
    assert.equal(beats.length, others.length, id);
    // the falls first, then the beats; each beat is of a body that also falls, in the map's order
    assert.deepEqual(made.cues[id], [...falls, ...beats]);
    assert.deepEqual(beats.map((p) => p.key), falls.slice(-beats.length).map((p) => `${p.key}${join}${row.cells[4]}`));
    // without the row: the falls alone
    const without = whereText.split('\n').filter((l, i) => i !== row.line - 1).join('\n');
    assert.deepEqual(clone(run({ where: without }).value.cues[id]), falls);
    // the map lays every member in the cue's own group: no body to say the beat, named
    const oneGroup = mapText.split('\n').map((l) => { const c = l.split('\t'); if (c[col('kind')] === 'member' && (c[col('cue_ids')] ?? '').split(/[;,]/).map((s) => s.trim()).includes(id)) c[col('group')] = sound.cues[id].group; return c.join('\t'); }).join('\n');
    assert.throws(() => run({ map: oneGroup }), (e) => e instanceof SoundTriggerError && e.message.includes(id) && /lays no member of the cue in another group/.test(e.message));
  }
});

test('sound triggers: a cue with an atBeat row fires at that beat of each body the plan\'s map names, in the place of their fall; without the row, at the falls; the reader stops by name when the row no longer reads so', () => {
  // Mapper's row O1548 and the sound owner's lines of Dec 5, 2026, 11:17 AM MT: a body that dies and does not
  // split (a child; a brood over the cap) tells no beat, and its split is not to be heard.
  const r = run();
  const join = r.value.join;
  const rows = whereRows.filter((w) => w.cells[0] === 'atBeat');
  assert.ok(rows.length > 0, 'the where file has no atBeat row');
  const head = mapText.split('\n')[0].split('\t');
  const col = (name) => head.indexOf(name);
  const mapRows = mapText.split('\n').slice(1).filter(Boolean).map((l) => l.split('\t'));
  const whereLinesOf = whereText.split('\n');
  for (const row of rows) {
    const [, id, name, trigger, beat] = row.cells;
    assert.equal(name, sound.cues[id].name);
    assert.ok(made.triggers.some((t) => t.name === trigger), id);
    assert.ok(beat.length > 0, id);
    assert.deepEqual(prov.cues[id].whereLines, [row.line]);
    const members = mapRows.filter((c) => c[col('kind')] === 'member' && c[col('cue_ids')].split(/[;,]/).map((s) => s.trim()).includes(id));
    assert.ok(members.length > 0, id);
    assert.equal(made.cues[id].length, members.length, id);
    assert.equal(prov.cues[id].mapLines.length, members.length, id);
    for (const p of made.cues[id]) assert.equal(p.trigger, trigger, id);
    // without the row: the same bodies in the same order, each at its fall and at no beat
    const without = whereLinesOf.filter((l, i) => i !== row.line - 1).join('\n');
    const falls = clone(run({ where: without }).value.cues[id]);
    assert.equal(falls.length, members.length, id);
    assert.equal(new Set(falls.map((p) => p.trigger)).size, 1, id);
    assert.notEqual(falls[0].trigger, trigger, id);
    for (const p of falls) assert.ok(!p.key.includes(join), id);
    assert.deepEqual(made.cues[id].map((p) => p.key), falls.map((p) => `${p.key}${join}${beat}`));
    // a beat row for the same cue beside it: one of the two, named
    const twice = `${whereText.replace(/\n*$/, '')}\nbeat\t${id}\t${name}\t${trigger}\t${beat}\n`;
    assert.throws(() => run({ where: twice }), (e) => e instanceof SoundTriggerError && e.message.includes(id) && /an atBeat row and a beat row/.test(e.message));
    // two atBeat rows for one cue: named
    const two = `${whereText.replace(/\n*$/, '')}\n${whereLinesOf[row.line - 1]}\n`;
    assert.throws(() => run({ where: two }), (e) => e instanceof SoundTriggerError && e.message.includes(id) && /atBeat row/.test(e.message));
    // a row of another trigger of the list than a body's beat: named
    const otherTrigger = made.triggers.find((t) => t.name !== trigger && t.name !== falls[0].trigger).name;
    const other = whereLinesOf.map((l, i) => (i === row.line - 1 ? [row.cells[0], id, name, otherTrigger, beat].join('\t') : l)).join('\n');
    assert.throws(() => run({ where: other }), (e) => e instanceof SoundTriggerError && e.message.includes(id) && /atBeat row is of/.test(e.message));
  }
  // a row for a cue whose rule reads no such row: named, never dropped without a word
  const taken = new Set(rows.map((w) => w.cells[1]));
  const loneId = sound.cueOrder.find((id) => !taken.has(id) && prov.cues[id].whereLines === undefined);
  const lone = `${whereText.replace(/\n*$/, '')}\natBeat\t${loneId}\t${sound.cues[loneId].name}\t${rows[0].cells[3]}\t${rows[0].cells[4]}\n`;
  assert.throws(() => run({ where: lone }), (e) => e instanceof SoundTriggerError && e.message.includes(loneId) && /reads no atBeat row/.test(e.message));
});

test('sound triggers: a boss cue with a signatureBeat row fires at that beat of the signature of its own card, in the place of the attack its words name; the reader stops by name when the row no longer reads so', () => {
  // The sound owner's finding and line of Dec 5, 2026 (1:09 PM MT): the cue of the ice chunks' landing "not the
  // landing of the stomp itself" (game-plan/sound/cues.tsv) hung on the stomp's own strike; the rules lay a
  // chunk's ring under the name of the card's signature, whose block of the card lays it.
  const r = run();
  const join = r.value.join;
  const signatures = loadData('views.json').bossSignatures.bosses;
  const rows = whereRows.filter((w) => w.cells[0] === 'signatureBeat');
  assert.ok(rows.length > 0, 'the where file has no signatureBeat row');
  const whereLinesOf = whereText.split('\n');
  const end = whereText.replace(/\n*$/, '');
  for (const row of rows) {
    const [, id, name, trigger, beat] = row.cells;
    assert.equal(name, sound.cues[id].name);
    assert.ok(beat.length > 0, id);
    assert.deepEqual(prov.cues[id].whereLines, [row.line]);
    assert.equal(made.cues[id].length, 1, id);
    assert.equal(made.cues[id][0].trigger, trigger, id);
    const [body, attack, said, ...rest] = made.cues[id][0].key.split(join);
    assert.equal(rest.length, 0, id);
    assert.ok(body in signatures, `${id}: ${body} has a signature in the view bossSignatures`);
    assert.equal(attack, signatures[body].name, id);
    assert.equal(said, beat, id);
    // the cue's own name opens with the name the view shows for that body
    assert.ok(name.startsWith(signatures[body].shown), id);
    // without the row: the same body, another attack than the signature
    const without = whereLinesOf.filter((l, i) => i !== row.line - 1).join('\n');
    const before = clone(run({ where: without }).value.cues[id]);
    assert.ok(before.length > 0, id);
    for (const p of before) { assert.equal(p.key.split(join)[0], body, id); assert.notEqual(p.key.split(join)[1], attack, id); }
    // two rows of one cue: named
    assert.throws(() => run({ where: `${end}\n${whereLinesOf[row.line - 1]}\n` }), (e) => e instanceof SoundTriggerError && e.message.includes(id) && /signatureBeat rows/.test(e.message));
    // a row of another trigger than an attack's beat: named
    const otherTrigger = made.triggers.find((t) => t.name !== trigger).name;
    const other = whereLinesOf.map((l, i) => (i === row.line - 1 ? [row.cells[0], id, name, otherTrigger, beat].join('\t') : l)).join('\n');
    assert.throws(() => run({ where: other }), (e) => e instanceof SoundTriggerError && e.message.includes(id) && /signatureBeat row is of/.test(e.message));
  }
  // a row for a cue no card of a boss names: named, never dropped without a word
  const taken = new Set(rows.map((w) => w.cells[1]));
  const loneId = sound.cueOrder.find((id) => !taken.has(id) && sound.cues[id].group !== sound.cues[rows[0].cells[1]].group && prov.cues[id].whereLines === undefined);
  const lone = `${end}\nsignatureBeat\t${loneId}\t${sound.cues[loneId].name}\t${rows[0].cells[3]}\t${rows[0].cells[4]}\n`;
  assert.throws(() => run({ where: lone }), (e) => e instanceof SoundTriggerError && e.message.includes(loneId) && /reads no signatureBeat row/.test(e.message));
});

test('sound triggers: a named elite\'s own moment fires at the same beat of each body the map lays as a member of the cue, after the elite, in the map\'s order', () => {
  const r = run();
  const join = r.value.join;
  const head = mapText.split('\n')[0].split('\t');
  const col = (name) => head.indexOf(name);
  const cuesOf = (c) => (c[col('cue_ids')] ?? '').split(/[;,]/).map((s) => s.trim());
  const mapRows = mapText.split('\n').slice(1).filter(Boolean).map((l) => l.split('\t'));
  // The cues of the made file whose every line is a beat of a body and that have more than one line.
  const many = sound.cueOrder.filter((id) => made.cues[id].length > 1 && made.cues[id].every((p) => p.trigger === 'enemyBeat') && /^a named elite's own moment/.test(prov.cues[id].how));
  assert.ok(many.length > 0);
  for (const id of many) {
    const row = whereRows.find((w) => w.cells[0] === 'beat' && w.cells[1] === id);
    assert.ok(row, `${id}: its beat stands in a beat row of the where file`);
    const members = mapRows.filter((c) => c[col('kind')] === 'member' && cuesOf(c).includes(id));
    assert.equal(made.cues[id].length, 1 + members.length, id);
    // one beat for all; the elite first, then the members in the map's order, each a body of the elite's land
    const said = made.cues[id].map((p) => p.key.split(join));
    for (const k of said) assert.deepEqual(k.slice(1), [row.cells[4]], id);
    const land = /^enemy_(la\d)_/.exec(said[0][0])[1];
    for (const k of said) assert.ok(k[0].startsWith(`enemy_${land}_`), `${id}: ${k[0]}`);
    assert.equal(new Set(said.map((k) => k[0])).size, said.length, id);
    members.forEach((c, i) => assert.equal(said[i + 1][0], `enemy_${land}_${c[col('thing')].toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')}`, id));
    // without the member rows of the map: the elite alone
    const noMembers = mapText.split('\n').filter((l) => { const c = l.split('\t'); return !(c[col('kind')] === 'member' && cuesOf(c).includes(id)); }).join('\n');
    assert.deepEqual(clone(run({ map: noMembers }).value.cues[id]), [clone(made.cues[id][0])]);
  }
  // a named elite's own moment with no member in the map keeps its one line
  const one = sound.cueOrder.filter((id) => /^a named elite's own moment, a beat of the body named by its owner$/.test(prov.cues[id].how));
  assert.ok(one.length > 0);
  for (const id of one) assert.equal(made.cues[id].length, 1, id);
});

test('sound triggers: boss words that open "tell of the signature <name>" key the signature, whatever kit card stands after the name; a row that names the last beat of a tell is keyed by the cue', () => {
  const r = run();
  const join = r.value.join;
  const signatures = new Set(Object.values(loadData('views.json').bossSignatures.bosses).map((b) => b.name));
  // 1. "tell of the signature Empty-Bank Clapper, after W2: ..." (O818, B145).
  const opens = /^(?:warning \(tell\)|(?:the )?tell) of ((?:the )?signature )([^,(:]+)/i;
  const signed = sound.cueOrder.filter((id) => sound.cues[id].group === 'B' && opens.test(sound.cues[id].plays_when) && signatures.has(opens.exec(sound.cues[id].plays_when)[2].trim()) && !/\blast beat of\b/.test(sound.cues[id].plays_when));
  assert.ok(signed.length > 0);
  let withKit = 0;
  for (const id of signed) {
    const name = opens.exec(sound.cues[id].plays_when)[2].trim();
    assert.equal(made.cues[id].length, 1, id);
    assert.equal(made.cues[id][0].trigger, 'attackBeat', id);
    assert.deepEqual(made.cues[id][0].key.split(join).slice(1), [name, 'tell'], id);
    // a kit card after the name, before the colon: without the word "signature" the reader reads the kit card
    const head = sound.cues[id].plays_when.split(':')[0];
    if (!/\b(?:B|M|Bo|S|W|R|G)\d\b/.test(head.slice(head.indexOf(name) + name.length))) continue;
    const cues = clone(sound.cues);
    cues[id].plays_when = cues[id].plays_when.replace(opens.exec(cues[id].plays_when)[1], '');
    const other = run({ cues }).value.cues[id];
    // the kit card inside a bracket right after the name: the signature named first is the attack still (O868)
    if (/^\s*\(/.test(head.slice(head.indexOf(name) + name.length))) { assert.deepEqual(other, made.cues[id], id); continue; }
    withKit++;
    assert.ok(other.every((p) => p.trigger === 'attackBeat' && p.key.split(join)[1] !== name), id);
  }
  assert.ok(withKit > 0, 'a row with a kit card after the signature\'s name');
  // 2. "tell of R1: Bramble Cutoff, last beat of the linked R1 tell: ..." (O818, B643).
  const later = /\blast beat of (?:the )?[^:]*\btell\b/i;
  const last = sound.cueOrder.filter((id) => sound.cues[id].group === 'B' && /^(?:the )?tell of /i.test(sound.cues[id].plays_when) && later.test(sound.cues[id].plays_when) && /\(LA\d\)/.test(sound.cues[id].name));
  assert.ok(last.length > 0);
  for (const id of last) {
    assert.equal(made.cues[id].length, 1, id);
    assert.equal(made.cues[id][0].trigger, 'bossBeat', id);
    assert.equal(made.cues[id][0].key.split(join)[1], id, id);
    assert.ok(made.loose.includes(id), id);
    assert.match(prov.cues[id].how, /later moment of a tell/);
    // without those words: the first tick of the attack's tell, as its neighbours
    const cues = clone(sound.cues);
    cues[id].plays_when = cues[id].plays_when.replace(/,\s*last beat of [^:]*/i, '');
    const other = run({ cues }).value.cues[id];
    assert.deepEqual(other.map((p) => p.trigger), ['attackBeat'], id);
    assert.equal(other[0].key.split(join)[0], made.cues[id][0].key.split(join)[0], id);
    assert.equal(other[0].key.split(join)[2], 'tell', id);
  }
});

test('sound triggers: a signature named first, before a bracket that holds a kit card, is the attack of a boss row; a strike that sounds only when a signature marks it is keyed by the cue', () => {
  const r = run();
  const join = r.value.join;
  const signatures = new Set(Object.values(loadData('views.json').bossSignatures.bosses).map((b) => b.name));
  const kit = /\b(?:B|M|Bo|S|W|R|G)\d\b/;
  const boss = (id) => sound.cues[id].group === 'B' && /\(LA\d\): /.test(sound.cues[id].name);
  // 1. "start of the tell of Sun-Mirror Flank (third shot of M2): ..." (O868, B171).
  const first = /^(?:start of )?(?:the )?tell of (?:the )?([^,(:]+?) \(([^)]*)\)/i;
  const named = sound.cueOrder.filter((id) => boss(id) && first.test(sound.cues[id].plays_when) && signatures.has(first.exec(sound.cues[id].plays_when)[1].trim()) && kit.test(first.exec(sound.cues[id].plays_when)[2]) && !/\blast beat of\b/.test(sound.cues[id].plays_when));
  assert.ok(named.length > 0, 'a row that names a signature before a bracket with a kit card');
  for (const id of named) {
    const name = first.exec(sound.cues[id].plays_when)[1].trim();
    assert.deepEqual(made.cues[id].map((p) => p.trigger), ['attackBeat'], id);
    assert.deepEqual(made.cues[id][0].key.split(join).slice(1), [name, 'tell'], id);
    assert.ok(!made.loose.includes(id), id);
    // without the bracket (the kit card after a comma), the reader reads the kit card and not the signature
    const cues = clone(sound.cues);
    cues[id].plays_when = cues[id].plays_when.replace(/ \(([^)]*)\)/, ', $1');
    const other = run({ cues }).value.cues[id];
    assert.ok(other.length > 0 && other.every((p) => p.trigger === 'attackBeat' && p.key.split(join)[1] !== name), id);
  }
  // 2. "strike of the last Bo1 Spore Lob, only when its ring carries the second striped rim of Backdraft Bloom: ..." (O881, B093).
  const strike = /^(?:the )?(?:strike|landing|release|bursts?|blast)s? of /i;
  const onlyWhen = (id) => /\bonly when\b(.*)$/i.exec(sound.cues[id].plays_when.split(':')[0]);
  const only = sound.cueOrder.filter((id) => boss(id) && strike.test(sound.cues[id].plays_when) && onlyWhen(id));
  const signed = only.filter((id) => [...signatures].some((name) => onlyWhen(id)[1].includes(name)));
  assert.ok(signed.length > 0, 'a strike row that holds "only when" and a signature\'s name');
  for (const id of signed) {
    assert.deepEqual(made.cues[id].map((p) => p.trigger), ['bossBeat'], id);
    assert.equal(made.cues[id][0].key.split(join)[1], id, id);
    assert.ok(made.loose.includes(id), id);
    assert.match(prov.cues[id].how, /only when a signature/);
    // without those words: the strike of the attack named, as its neighbours
    const cues = clone(sound.cues);
    cues[id].plays_when = cues[id].plays_when.replace(/,?\s*only when [^:]*/i, '');
    const other = run({ cues }).value.cues[id];
    assert.deepEqual([...new Set(other.map((p) => p.trigger))], ['attackBeat'], id);
    assert.ok(other.every((p) => p.key.split(join)[0] === made.cues[id][0].key.split(join)[0] && p.key.split(join)[2] === 'strike'), id);
  }
  // "only when" with no signature's name after it does not move the row
  for (const id of only.filter((id) => !signed.includes(id))) assert.doesNotMatch(prov.cues[id].how, /only when a signature/, id);
});

test('sound triggers: a boss loop with a fromEntry row starts at the row\'s beat of each attack its words name and then at the body\'s entry, in that order; without the row, at the tells; the reader stops by name when the row no longer reads so', () => {
  // The sound owner's line of Dec 6, 2026 (4:36 PM MT), by the lead's word of 1:04 PM MT ("the three start lines to
  // the data builder as his row"): the plan's words are "tell of <attacks>: the flight loop from entry on; the cut is
  // the moment the loop stops, at the lock of the ... tell" (game-plan/sound/cues.tsv). A lane locks on the first
  // tick of its tell, so a start at the tell undid the cut on its own tick. The loop runs from the body's entry and
  // comes back at a later beat of the same attacks, which the row names (the sound owner's PICK with the lead's yes:
  // the plan names the cut and no return).
  const r = run();
  const join = r.value.join;
  const rows = whereRows.filter((w) => w.cells[0] === 'fromEntry');
  assert.ok(rows.length > 0, 'the where file has no fromEntry row');
  const whereLinesOf = whereText.split('\n');
  const end = whereText.replace(/\n*$/, '');
  for (const row of rows) {
    const [, id, name, trigger, beat] = row.cells;
    assert.equal(name, sound.cues[id].name);
    assert.ok(beat.length > 0, id);
    assert.match(sound.cues[id].plays_when, /\bfrom entry on\b/, id);
    assert.deepEqual(prov.cues[id].whereLines, [row.line]);
    const lines = made.cues[id];
    assert.deepEqual(clone(r.value.cues[id]), lines, id);
    // without the row: the tells of the same attacks of the same body, and no entry
    const without = whereLinesOf.filter((l, i) => i !== row.line - 1).join('\n');
    const before = clone(run({ where: without }).value.cues[id]);
    assert.ok(before.length > 0, id);
    for (const p of before) assert.equal(p.trigger, trigger, id);
    const body = before[0].key.split(join)[0];
    // with it: the row's beat of each of those attacks in their order, then the body's entry, last
    assert.equal(lines.length, before.length + 1, id);
    before.forEach((p, i) => {
      const [b, attack, said, ...rest] = p.key.split(join);
      assert.equal(rest.length, 0, id);
      assert.equal(b, body, id);
      assert.notEqual(said, beat, id);
      assert.deepEqual(lines[i], { key: [body, attack, beat].join(join), trigger }, id);
    });
    const last = lines[lines.length - 1];
    assert.equal(last.key, body, id);
    assert.notEqual(last.trigger, trigger, id);
    assert.ok(made.triggers.some((t) => t.name === last.trigger && t.event === 'enemySpawned'), `${id}: ${last.trigger} is the entry of a body`);
    // two rows of one cue, a row of another trigger, a row that names no beat: each named
    assert.throws(() => run({ where: `${end}\n${whereLinesOf[row.line - 1]}\n` }), (e) => e instanceof SoundTriggerError && e.message.includes(id) && /fromEntry rows/.test(e.message));
    const otherTrigger = made.triggers.find((t) => t.name !== trigger).name;
    const put = (cells) => whereLinesOf.map((l, i) => (i === row.line - 1 ? cells.join('\t') : l)).join('\n');
    assert.throws(() => run({ where: put([row.cells[0], id, name, otherTrigger, beat]) }), (e) => e instanceof SoundTriggerError && e.message.includes(id) && /fromEntry row is of/.test(e.message));
    assert.throws(() => run({ where: put([row.cells[0], id, name, trigger, '']) }), (e) => e instanceof SoundTriggerError && e.message.includes(id) && /fromEntry row names no beat/.test(e.message));
    // the plan's words no longer say "from entry on": named, and the tells do not come back without a word
    const cues = clone(sound.cues); cues[id].plays_when = cues[id].plays_when.replace(/from entry on/, 'from the first tell on');
    assert.throws(() => run({ cues }), (e) => e instanceof SoundTriggerError && e.message.includes(id) && /from entry on/.test(e.message));
    console.log(`sound triggers: ${id} (${name}) from the entry on: ${lines.map((p) => `${p.trigger} ${p.key}`).join('; ')}`);
  }
  // a row for a cue whose rule reads none: named, never dropped without a word
  const taken = new Set(rows.map((w) => w.cells[1]));
  const loneId = sound.cueOrder.find((id) => !taken.has(id) && sound.cues[id].group !== sound.cues[rows[0].cells[1]].group && prov.cues[id].whereLines === undefined);
  const lone = `${end}\nfromEntry\t${loneId}\t${sound.cues[loneId].name}\t${rows[0].cells[3]}\t${rows[0].cells[4]}\n`;
  assert.throws(() => run({ where: lone }), (e) => e instanceof SoundTriggerError && e.message.includes(loneId) && /reads no fromEntry row/.test(e.message));
});

test('sound triggers (O2601): a mount\'s voice is paired with its reveal only where a land gives the mount; the mount of the start has no reveal, so no pair', () => {
  // The lead's ruling pm179 (Dec 10, 2026, 4:10 AM MT): "the line of app.mountWon mount_destrier struck from the
  // pairing, a test that no mount outside WON is paired". Which mounts a land gives is read from the made unlocks
  // (views.unlocks, pipeline/unlocks.where.tsv), as the screen of the mount won reads it; no name is typed here.
  const unlocks = loadData('views.json').unlocks, locks = unlocks.locks;
  const mounts = Object.keys(locks).filter((id) => locks[id].table === 'mounts').sort();
  const given = mounts.filter((id) => locks[id].land !== null);
  assert.ok(given.length > 0 && given.length < mounts.length, 'some mounts are given by a land and some are not');
  const keysOf = (trigger) => Object.values(made.cues).flat().filter((p) => p.trigger === trigger && p.key !== '*').map((p) => p.key).sort();
  assert.deepEqual(keysOf('app.mountWon'), given);
  // The pick in the Stable stays for every mount, the mount of the start with them.
  assert.deepEqual(keysOf('app.stablePick'), mounts);
  // A mount the unlocks do not know, and unlocks not handed over, are said, not guessed.
  const short = clone(unlocks); delete short.locks[given[0]];
  assert.throws(() => run({ unlocks: short }), SoundTriggerError);
  assert.throws(() => run({ unlocks: undefined }), SoundTriggerError);
});

test('sound triggers (O2602): a cue that starts at screens alone starts at every screen the plan\'s map names for it by the screen\'s one name; a piece of music that another screen starts ends there', () => {
  // The lead's ruling wh13 (Dec 10, 2026): the menus' music plays on the screens the plan's row names beside the
  // Title and Main (game-plan/SOUND.md l.2319, the same row of the plan's map). The names are read here from the
  // map: a member that is one name of a screen, alone or after its figure ("UI8-1 Stable", "Codex (UI7-1"), is a
  // key of the cue in small letters. A member of two words or of a figure alone names no key and is not asked.
  const head = mapText.split('\n')[0].split('\t');
  const col = (name) => head.indexOf(name);
  const mapRows = mapText.split('\n').slice(1).filter(Boolean).map((l) => l.split('\t'));
  const ONE_NAME = /^(?:UI\d+-\d+ )?([A-Z][a-z]+)(?: \(.*)?$/;
  const ofScreens = sound.cueOrder.filter((id) => made.cues[id].length > 0 && made.cues[id].every((p) => p.trigger === 'app.screen'));
  assert.ok(ofScreens.length > 1);
  const ends = loadData('sound-ends.json').ends;
  let asked = 0, most = 0;
  for (const id of ofScreens) {
    const keys = made.cues[id].map((p) => p.key);
    const members = mapRows.filter((c) => c[col('kind')] === 'member' && c[col('cue_ids')].split(/[;,]/).map((x) => x.trim()).includes(id));
    const names = members.map((c) => ONE_NAME.exec(c[col('thing')])).filter(Boolean).map((m) => m[1].toLowerCase());
    for (const name of names) { assert.ok(keys.includes(name), `${id}: the plan's map names the screen "${name}" and the cue has no line of app.screen ${name}`); asked++; }
    most = Math.max(most, names.length);
    // each line of a screen stands in a hand row of the where file, the row's line in the provenance
    for (const key of keys) {
      const row = whereRows.find((w) => w.cells[0] === 'hand' && w.cells[1] === id && w.cells[3] === 'app.screen' && w.cells[4] === key);
      assert.ok(row, `${id} ${key}`);
      assert.ok(prov.cues[id].whereLines.includes(row.line), `${id} ${key}`);
    }
    // a piece of the music list ends at every screen where another piece of the list starts
    if (!sound.musicOrder.includes(id)) continue;
    for (const other of ofScreens) {
      if (other === id || !sound.musicOrder.includes(other) || !ends[other]) continue;
      const own = made.cues[other].map((p) => p.key);
      for (const key of keys) if (!own.includes(key)) assert.ok(ends[other].some((e) => e.trigger === 'app.screen' && e.key === key), `${other} ends at the screen ${key}, where ${id} starts`);
    }
  }
  assert.ok(asked > 2 && most > 2, 'the map names screens by one name, and one cue more than two of them');
});

