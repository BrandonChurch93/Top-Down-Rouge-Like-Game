// What ends each loop: the made file against the plan's own rows, read here again, and the reader stopping by
// name when the plan or a row of the where file no longer reads so. No value of the game is typed here.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadData, recordText } from './helpers.mjs';
import { readSoundEnds, SoundEndError, triggersThatWait } from '../lib/soundends.mjs';

const made = loadData('sound-ends.json'), prov = loadData('provenance/sound-ends.json');
const sound = loadData('sound.json'), soundProv = loadData('provenance/sound.json'), triggers = loadData('sound-triggers.json'), kitCards = loadData('kit-cards.json');
const whereText = fs.readFileSync(path.join(ROOT, prov.where), 'utf8'), planText = recordText(prov.plan);
const clone = (v) => JSON.parse(JSON.stringify(v));
const run = (o = {}) => readSoundEnds({ rows: o.cues ?? sound.cues, order: sound.cueOrder, prov: soundProv.cues, musicOrder: sound.musicOrder }, o.triggers ?? triggers,
  { path: prov.plan, text: o.plan ?? planText }, { path: prov.where, text: o.where ?? whereText }, o.kitCards ?? kitCards);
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

test('sound ends: a boss\'s lasting thing ends under the name of its kit card, or at the moment that ends it, each read from its row and the plan; a row that no longer reads so stops the build by name', () => {
  const fails = (o, re) => assert.throws(() => run(o), (e) => e instanceof SoundEndError && re.test(e.message), String(re));
  const text = (list) => `${whereText.split('\n')[0]}\n${list.map((r) => r.cells.join('\t')).join('\n')}\n`;
  const swap = (row, at, to) => text(rows.map((r) => (r === row ? { cells: r.cells.map((c, i) => (i === at ? to : c)) } : r)));
  const planLines = planText.split('\n'), JOIN = triggers.join;
  const bodyKey = (cue) => triggers.cues[cue].find((l) => l.trigger === 'bossBeat').key.split(JOIN)[0];
  const lastsAs = hand.filter((r) => r.cells[0] === 'lastsAs'), endedBy = hand.filter((r) => r.cells[0] === 'endedBy'), moments = hand.filter((r) => r.cells[0] === 'endedByMoment');
  assert.ok(lastsAs.length > 0 && endedBy.length > 0 && moments.length > 0);
  for (const r of lastsAs) {
    const [, cue, , code, planLine] = r.cells;
    // the card's code stands in the cue's own row of the plan, and the key bears the card's name, the data's
    assert.ok(planLines[Number(planLine) - 1].startsWith(`| ${cue} |`) && planLines[Number(planLine) - 1].includes(`(${code})`), cue);
    assert.ok(made.ends[cue].some((l) => l.trigger === 'hazardEnded.owner' && l.key === [bodyKey(cue), kitCards.cards[code].name].join(JOIN)), cue);
    // a hazard's end never bears a cue's id
    for (const l of made.ends[cue]) if (l.trigger === 'hazardEnded.owner') assert.ok(!(l.key.split(JOIN)[1] in sound.cues), cue);
  }
  for (const r of endedBy) {
    const [, cue, , by, planLine] = r.cells;
    assert.ok(planLines[Number(planLine) - 1].startsWith(`| ${by} |`), cue);
    assert.equal(sound.cues[by].name.split(':')[0], sound.cues[cue].name.split(':')[0], cue);
    assert.ok(made.ends[cue].some((l) => l.trigger === 'bossBeat' && l.key === [bodyKey(cue), by].join(JOIN)), cue);
    assert.ok(!made.ends[cue].some((l) => l.trigger === 'hazardEnded.owner'), cue);
  }
  for (const r of moments) {
    const [, cue, , moment, planLine] = r.cells;
    assert.ok(planLines[Number(planLine) - 1].startsWith(`| ${cue} |`), cue);
    assert.ok(!(moment in sound.cues), cue);
    assert.ok(made.ends[cue].some((l) => l.trigger === 'bossBeat' && l.key === [bodyKey(cue), moment].join(JOIN)), cue);
    assert.ok(!made.ends[cue].some((l) => l.trigger === 'hazardEnded.owner'), cue);
  }
  // every one of them still ends with its body, and with the run last
  for (const r of [...lastsAs, ...endedBy, ...moments]) {
    const of = made.ends[r.cells[1]];
    assert.ok(of.some((l) => l.trigger === 'lastGone.body' && l.key === bodyKey(r.cells[1])), r.cells[1]);
    assert.equal(of[of.length - 1].trigger, 'runEnded', r.cells[1]);
  }
  const a = lastsAs[0], e = endedBy[0], m = moments[0];
  // the card: one the kit does not hold, one the plan's row no longer names, no value at all
  fails({ where: swap(a, 3, 'no such card') }, /is no card of the boss kit/);
  const otherCard = kitCards.order.find((c) => !planLines[Number(a.cells[4]) - 1].includes(`(${c})`));
  fails({ where: swap(a, 3, otherCard) }, /no longer names the kit card/);
  fails({ plan: planLines.map((l, i) => (i === Number(a.cells[4]) - 1 ? l.replace(`(${a.cells[3]})`, '(of other words)') : l)).join('\n') }, /no longer names the kit card/);
  fails({ where: swap(a, 3, '') }, /needs value/);
  const noName = clone(kitCards); delete noName.cards[a.cells[3]];
  fails({ kitCards: noName }, /is no card of the boss kit/);
  // the cue that ends: no cue, a row of the plan that is another cue's, a cue of another body, the same row twice
  fails({ where: swap(e, 3, 'no such cue') }, /is no cue of the plan's sound list/);
  fails({ where: swap(e, 4, a.cells[4]) }, /the cue that ends .* stands elsewhere/);
  const stranger = sound.cueOrder.find((id) => sound.cues[id].name.split(':')[0] !== sound.cues[e.cells[1]].name.split(':')[0]);
  fails({ where: swap(e, 3, stranger).replace(`${stranger}\t${e.cells[4]}`, `${stranger}\t${soundProvLine(stranger)}`) }, /is of another body/);
  fails({ where: text([...rows, e]) }, /has two rows of the kind endedBy and the value/);
  // the moment: a cue's id is no short name, nor are words with a space; its line is the loop's own row
  fails({ where: swap(m, 3, e.cells[3]) }, /is no short name of a moment/);
  fails({ where: swap(m, 3, 'two words') }, /is no short name of a moment/);
  fails({ where: swap(m, 4, e.cells[4]) }, /rests on the loop's own row/);
  // the kind of before is no kind any more: a lasting thing must say how it ends
  fails({ where: swap(m, 0, 'lasting') }, /is no kind of row/);
});

/** The line of game-plan/SOUND.md that bears a cue's row. */
function soundProvLine(cue) {
  const at = planText.split('\n').findIndex((l) => l.startsWith(`| ${cue} |`));
  assert.ok(at >= 0, cue);
  return at + 1;
}

test('sound ends: a loop a count starts ends also at each moment of the show that a row endedAtShow names, after the count\'s own end, in the rows\' order; a row that no longer reads so stops the build by name', () => {
  // The sound owner's lines of Dec 5, 2026, 1:27 PM MT: the gold's count is cut where the chest's show is skipped
  // and where the show is cut in mid count, and neither sends the count's own end.
  const shows = hand.filter((x) => x.cells[0] === 'endedAtShow');
  assert.ok(shows.length > 0, 'the where file has no endedAtShow row');
  const lines = whereText.split('\n'), end = whereText.replace(/\n*$/, ''), planLines = planText.split('\n');
  const cuesWith = [...new Set(shows.map((x) => x.cells[1]))];
  for (const cue of cuesWith) {
    const list = shows.filter((x) => x.cells[1] === cue);
    const without = lines.filter((l) => !l.startsWith(`endedAtShow\t${cue}\t`)).join('\n');
    const before = clone(run({ where: without }).value.ends[cue]);
    assert.ok(before.length > 0, cue);
    assert.deepEqual(made.ends[cue].slice(0, before.length), before);
    const added = made.ends[cue].slice(before.length);
    assert.deepEqual(added.map((l) => l.key), list.map((x) => x.cells[3]));
    assert.equal(new Set(added.map((l) => l.trigger)).size, 1, cue);
    const show = added[0].trigger;
    assert.ok(triggers.triggers.some((x) => x.name === show), cue);
    assert.ok(!before.some((l) => l.trigger === show), cue);
    // the trigger is the show's own: one of the rows' moments starts a cue there
    assert.ok(list.some((x) => Object.values(triggers.cues).some((ls) => ls.some((l) => l.trigger === show && l.key === x.cells[3]))), cue);
    for (const x of list) {
      assert.equal(x.cells[2], sound.cues[cue].name);
      assert.ok(prov.cues[cue].whereLines.includes(x.line), cue);
      assert.ok(planLines[Number(x.cells[4]) - 1].startsWith(`| ${cue} |`), cue);
    }
    const first = list[0], swap = (cell, value) => lines.map((l, i) => (i === first.line - 1 ? first.cells.map((c, k) => (k === cell ? value : c)).join('\t') : l)).join('\n');
    // a value that is no short name of a moment
    assert.throws(() => run({ where: swap(3, 'Not A Moment') }), (e) => e instanceof SoundEndError && /is no short name of a moment/.test(e.message));
    // a plan line that is the row of another cue
    const otherLine = planLines.findIndex((l) => /^\| [A-Z]\d+ \|/.test(l) && !l.startsWith(`| ${cue} |`)) + 1;
    assert.throws(() => run({ where: swap(4, String(otherLine)) }), (e) => e instanceof SoundEndError && e.message.includes(cue) && /rests on the loop's own row/.test(e.message));
    // the same moment twice
    assert.throws(() => run({ where: `${end}\n${lines[first.line - 1]}\n` }), (e) => e instanceof SoundEndError && /has two rows of the kind endedAtShow/.test(e.message));
  }
  // a row for a loop that no count starts answers no start of it: named
  const starts = new Set(cuesWith.flatMap((cue) => triggers.cues[cue].map((l) => l.trigger)));
  const lone = made.loops.find((id) => !triggers.cues[id].some((l) => starts.has(l.trigger)));
  const loneLine = planLines.findIndex((l) => l.startsWith(`| ${lone} |`)) + 1;
  assert.ok(loneLine > 0);
  assert.throws(() => run({ where: `${end}\nendedAtShow\t${lone}\t${sound.cues[lone].name}\t${shows[0].cells[3]}\t${loneLine}\n` }), (e) => e instanceof SoundEndError && /answers no start of that loop any more/.test(e.message));
});

test('sound ends: no trigger of the list waits (each is named by a line that starts a cue or by an end of a loop), and one that does is named with its row', () => {
  assert.deepEqual(triggersThatWait(triggers, made), []);
  // a trigger no line names: the build stops on it by its name and its row of the where file
  const idle = { name: 'a trigger that waits', source: triggers.triggers[0].source, key: '' };
  const withIdle = { ...triggers, triggers: [...triggers.triggers, idle] };
  assert.deepEqual(triggersThatWait(withIdle, made), [idle.name]);
  // a trigger only an end names does not wait
  const onlyEnds = triggers.triggers.map((t) => t.name).filter((n) => !(n in triggers.counts.byTrigger));
  assert.ok(onlyEnds.length > 0);
  for (const n of onlyEnds) assert.ok(n in made.counts.byTrigger, n);
});

test('sound ends: a loop that starts as a body goes under the ground ends when the last body of its kind under the ground comes up, not when the first one does', () => {
  // The sound's builder's finding of Dec 10, 2026, 7:46 AM MT (MEASURED by him on main 57b00891): such a loop is
  // one voice a kind, and an end at one body's coming up cuts it while others of the kind are still under.
  const W = Object.fromEntries(rows.filter((r) => r.cells[0] === 'word').map((r) => [r.cells[2], r.cells[3]]));
  const JOIN = triggers.join;
  const startsUnder = (id) => triggers.cues[id].filter((p) => p.trigger === 'enemyBeat' && p.key.split(JOIN)[1] === W.under);
  const under = made.loops.filter((id) => startsUnder(id).length > 0);
  assert.ok(under.length > 1, 'more than one loop starts as a body goes under');
  const LAST_UP = 'lastUp.body';
  const listed = triggers.triggers.find((t) => t.name === LAST_UP);
  assert.ok(listed, `the list of triggers holds ${LAST_UP}`);
  // told from more than one event of the rules, as the trigger of a weapon laid down is: no one event stands on its row
  assert.equal(listed.source, 'rules');
  assert.ok(!('event' in listed));
  assert.equal(listed.key, triggers.triggers.find((t) => t.name === 'lastGone.body').key);
  for (const id of under) {
    const body = startsUnder(id)[0].key.split(JOIN)[0], ends = made.ends[id];
    assert.deepEqual(ends[0], { trigger: LAST_UP, key: body }, id);
    assert.ok(!ends.some((l) => l.trigger === 'enemyBeat'), `${id}: no end at one body's own beat`);
    assert.ok(ends.some((l) => l.trigger === 'lastGone.body' && l.key === body), id);
    assert.equal(ends[ends.length - 1].trigger, 'runEnded', id);
  }
  // no other loop ends at it, and no word row is left that the ends no longer read
  for (const id of made.loops) if (!under.includes(id)) assert.ok(!made.ends[id].some((l) => l.trigger === LAST_UP), id);
  const read = fs.readFileSync(path.join(ROOT, 'pipeline/lib/soundends.mjs'), 'utf8');
  for (const w of Object.keys(W)) assert.ok(read.includes(`W.${w}`), `the word row "${w}" is read by the ends`);
});

// The places a sweep of one-line changes found no test for (the lead's pb51, Dec 10, 2026).
test('sound ends: a header of other columns, a word row of no word or no value, a row of no cue, a plan line of a row that is no cue, a cue taken by none and an end of no trigger each stop the build by name', () => {
  const fails = (o, re) => assert.throws(() => run(o), (e) => e instanceof SoundEndError && re.test(e.message), String(re));
  const lines = whereText.split('\n');
  const text = (list) => `${lines[0]}\n${list.map((r) => r.cells.join('\t')).join('\n')}\n`;
  // the header: a column more, a column fewer
  fails({ where: [`${lines[0]}\tx`, ...lines.slice(1)].join('\n') }, /: the header must be /);
  fails({ where: [lines[0].split('\t').slice(0, -1).join('\t'), ...lines.slice(1)].join('\n') }, /: the header must be /);
  // a word row: a name the ends do not read, with a value; a name they read, with none
  const word = rows.find((r) => r.cells[0] === 'word');
  fails({ where: text([...rows, { cells: [word.cells[0], '', `${word.cells[2]}x`, word.cells[3], ''] }]) }, new RegExp(`:${rows.length + 2}: "${word.cells[2]}x" is no word the ends read$`));
  fails({ where: text(rows.map((r) => (r === word ? { cells: [word.cells[0], '', word.cells[2], '', ''] } : r))) }, new RegExp(`:${word.line}: "${word.cells[2]}" is no word the ends read$`));
  // a row of a cue the list does not hold
  const first = hand[0];
  assert.ok(!(`${first.cells[1]}x` in sound.cues));
  fails({ where: text(rows.map((r) => (r === first ? { cells: [first.cells[0], `${first.cells[1]}x`, ...first.cells.slice(2)] } : r))) }, new RegExp(`:${first.line}: "${first.cells[1]}x" is no cue of the plan's sound list$`));
  // the plan's line is a row still, of a name that is no cue of the list
  const taken = hand.find((r) => r.cells[0] === 'takenBy');
  assert.ok(taken, 'a row of a cue taken by another');
  const at = Number(taken.cells[4]) - 1, planLines = planText.split('\n'), id = /^\| ([A-Z]\d+) \|/.exec(planLines[at])[1];
  assert.ok(!(`${id}0` in sound.cues));
  fails({ plan: planLines.map((l, i) => (i === at ? l.replace(id, `${id}0`) : l)).join('\n') }, new RegExp(`:${taken.line}: line ${taken.cells[4]} of .* is no row of the sound list any more`));
  // the cue that takes it is no cue of the list
  fails({ where: text(rows.map((r) => (r === taken ? { cells: [...taken.cells.slice(0, 3), `${taken.cells[3]}x`, taken.cells[4]] } : r))) }, new RegExp(`:${taken.line}: "${taken.cells[3]}x" is no cue of the plan's sound list$`));
  // an end the rules name stands on a trigger the list no longer holds
  const loop = made.loops[0], last = made.ends[loop][made.ends[loop].length - 1].trigger;
  const fewer = clone(triggers); fewer.triggers = fewer.triggers.filter((t) => t.name !== last);
  fails({ triggers: fewer }, new RegExp(`^"${last.replace('.', '\\.')}" is no trigger of the sound triggers: the ends name it$`));
});

test('sound ends: a loop with no start has no end, and is named; a piece of music does not end at a screen where it starts, though another piece starts there too', () => {
  const fails = (o, re) => assert.throws(() => run(o), (e) => e instanceof SoundEndError && re.test(e.message), String(re));
  // a loop no row by hand speaks of, with its starts gone
  const bare = made.loops.find((id) => !hand.some((r) => r.cells[1] === id || r.cells[3] === id));
  assert.ok(bare, 'a loop no row by hand speaks of');
  const none = clone(triggers); none.cues[bare] = [];
  fails({ triggers: none }, new RegExp(`^The loop ${bare} has no end: its starts name none$`));
  // two pieces of music at one screen: the piece that starts there does not end there
  const music = new Set(sound.musicOrder);
  const screenOf = (id) => (triggers.cues[id] ?? []).filter((l) => l.trigger.endsWith('.screen'));
  const piece = made.loops.find((id) => music.has(id) && screenOf(id).length > 0);
  assert.ok(piece, 'a piece of music that loops and starts at a screen');
  const own = screenOf(piece), other = sound.musicOrder.find((id) => id !== piece && screenOf(id).length > 0 && !screenOf(id).some((l) => own.some((o) => o.key === l.key)));
  assert.ok(other, 'another piece of music, of other screens');
  const both = clone(triggers); both.cues[other] = [...both.cues[other], clone(own[0])];
  const r = run({ triggers: both });
  for (const o of own) assert.ok(!r.value.ends[piece].some((l) => l.trigger === o.trigger && l.key === o.key), `${piece} ends at its own screen ${o.key}`);
  assert.deepEqual(r.value.ends[piece], made.ends[piece]);
});
