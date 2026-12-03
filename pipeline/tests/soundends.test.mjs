// What ends each loop: the made file against the plan's own rows, read here again, and the reader stopping by
// name when the plan or a row of the where file no longer reads so. No value of the game is typed here.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadData, recordText } from './helpers.mjs';
import { readSoundEnds, SoundEndError } from '../lib/soundends.mjs';

const made = loadData('sound-ends.json'), prov = loadData('provenance/sound-ends.json');
const sound = loadData('sound.json'), soundProv = loadData('provenance/sound.json'), triggers = loadData('sound-triggers.json');
const whereText = fs.readFileSync(path.join(ROOT, prov.where), 'utf8'), planText = recordText(prov.plan);
const clone = (v) => JSON.parse(JSON.stringify(v));
const run = (o = {}) => readSoundEnds({ rows: o.cues ?? sound.cues, order: sound.cueOrder, prov: soundProv.cues, musicOrder: sound.musicOrder }, o.triggers ?? triggers,
  { path: prov.plan, text: o.plan ?? planText }, { path: prov.where, text: o.where ?? whereText });
const rows = whereText.split('\n').filter(Boolean).slice(1).map((l, i) => ({ cells: l.split('\t'), line: i + 2 }));
const hand = rows.filter((r) => r.cells[0] !== 'word');

test('sound ends: the made file is what the reader makes; every loop of the plan\'s list, and no other cue, has at least one end, of a trigger of the list', () => {
  const r = run();
  assert.deepEqual(clone(r.value), made);
  assert.deepEqual(clone(r.provenance), prov);
  const loopWord = rows.find((x) => x.cells[0] === 'word' && x.cells[2] === 'loopWord').cells[3];
  const cueLines = recordText(soundProv.cues[sound.cueOrder[0]].file).split('\n');
  const header = cueLines[0].split('\t'), at = header.indexOf('loop');
  assert.ok(at >= 0);
  // the loops are the rows of the plan's list whose column `loop` says so, read here from the plan's own text
  const loops = sound.cueOrder.filter((id) => cueLines[soundProv.cues[id].line - 1].split('\t')[at] === loopWord);
  assert.deepEqual(made.loops, loops);
  assert.deepEqual(Object.keys(made.ends).sort(), [...loops].sort());
  const names = new Set(triggers.triggers.map((t) => t.name));
  let lines = 0;
  for (const id of loops) {
    assert.ok(made.ends[id].length > 0, id);
    for (const l of made.ends[id]) { assert.ok(names.has(l.trigger), `${id}: ${l.trigger}`); assert.equal(typeof l.key, 'string'); }
    assert.equal(new Set(made.ends[id].map((l) => `${l.trigger} ${l.key}`)).size, made.ends[id].length, id);
    assert.equal(prov.cues[id].line, soundProv.cues[id].line, id);
    lines += made.ends[id].length;
  }
  assert.equal(made.counts.loops, loops.length);
  assert.equal(made.counts.lines, lines);
  assert.equal(made.counts.byHand, hand.length);
  console.log(`sound ends: ${loops.length} loops, ${lines} lines, ${hand.length} rows by hand`);
});

test('sound ends: a row by hand stands on the plan\'s name of its cue and on a row of the plan\'s sound file, and its loop says so', () => {
  const planLines = planText.split('\n');
  for (const r of hand) {
    const [, cue, name, , planLine] = r.cells;
    assert.equal(sound.cues[cue].name, name, cue);
    assert.ok(planLines[Number(planLine) - 1].startsWith('| '), cue);
    assert.ok(prov.cues[cue].whereLines.includes(r.line), cue);
    assert.ok(prov.cues[cue].plan.some((p) => p.line === Number(planLine) && p.file === prov.plan), cue);
  }
});

test('sound ends: a cue of another name, a plan line that is no row, a row that answers nothing, a start no rule answers and a missing word each stop the build by name', () => {
  const fails = (o, re) => assert.throws(() => run(o), (e) => e instanceof SoundEndError && re.test(e.message), String(re));
  const text = (list) => `${whereText.split('\n')[0]}\n${list.map((r) => r.cells.join('\t')).join('\n')}\n`;
  const first = hand[0];
  const renamed = clone(sound.cues); renamed[first.cells[1]].name = `${renamed[first.cells[1]].name} of other words`;
  fails({ cues: renamed }, /no longer bears the name/);
  fails({ plan: planText.split('\n').map((l, i) => (i === Number(first.cells[4]) - 1 ? 'words that are no row' : l)).join('\n') }, /is no row of the sound list any more/);
  fails({ where: text(rows.filter((r) => r.cells[2] !== 'stopped')) }, /no word row "stopped"/);
  fails({ where: text([...rows, { cells: ['no such kind', first.cells[1], first.cells[2], '', first.cells[4]] }]) }, /is no kind of row/);
  // a row for a loop that does not start that way answers nothing
  const other = made.loops.find((id) => !hand.some((r) => r.cells[1] === id));
  fails({ where: text([...rows, { cells: [first.cells[0], other, sound.cues[other].name, first.cells[3], first.cells[4]] }]) }, /answers no start of that loop any more/);
  // a weapon's loop whose row is gone has no end: the build stops and falls back to nothing
  const weapon = hand.find((r) => r.cells[0] === 'weaponEnd');
  fails({ where: text(rows.filter((r) => r !== weapon)) }, /no rule and no row of .* gives an end for that start/);
  // a start by a trigger the rules do not know
  const moved = clone(triggers); moved.cues[made.loops[0]] = [{ trigger: 'riderHit', key: '' }];
  fails({ triggers: moved }, /gives an end for that start/);
});
