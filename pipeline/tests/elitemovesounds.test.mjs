// The sound of an elite form's move (views.eliteMoveSounds): the rate against the plan's own line, each card
// against its heading in the plan, each line against the line of the regular's move it is made of, and each
// fault stopping the reader by name. No name of a card and no number is typed here: every expected one is read
// from the plan's text and from the made data, and every fault is made from them.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { loadData, recordText } from './helpers.mjs';
import { readEliteMoveSounds, EliteMoveSoundError, ELITE_MOVE_SOUNDS_HEADER } from '../lib/elitemovesounds.mjs';
import { parseTsv } from '../lib/util.mjs';

const views = loadData('views.json');
const prov = loadData('provenance/views.json');
const triggers = loadData('sound-triggers.json');
const ends = loadData('sound-ends.json');
const cueNames = Object.fromEntries(Object.entries(loadData('sound.json').cues).map(([id, c]) => [id, c.name]));
const wherePath = 'pipeline/elite-move-sounds.where.tsv';
const whereText = fs.readFileSync(path.join(import.meta.dirname, '..', '..', wherePath), 'utf8');
const W = Object.fromEntries(parseTsv(whereText).rows.map((r) => [r.cells[0], r.cells[1]]));
const behaviours = prov.behaviourAttacks.behaviourField.lines;
const p = prov.eliteMoveSounds ?? {};
const soundPlan = { path: p.file, text: p.file ? recordText(p.file) : '' };
const cardsPlan = { path: p.cardsFile, text: p.cardsFile ? recordText(p.cardsFile) : '' };
const made = ({ w = whereText, sound = soundPlan, cards = cardsPlan, b = behaviours, t = triggers, loops = ends.loops, names = cueNames } = {}) => readEliteMoveSounds({ path: wherePath, text: w }, sound, cards, b, t, loops, names);
const copy = (x) => JSON.parse(JSON.stringify(x));

test('elite move sounds: the view is what the reader makes of the plan and the sound triggers; the rate stands in figures on the line of the rule; every card stands on its heading, after the card of the regular\'s move, under its behaviour', () => {
  const view = views.eliteMoveSounds;
  assert.ok(view, 'views.eliteMoveSounds is not made');
  const m = made();
  assert.deepEqual(m.value, view);
  assert.deepEqual(m.provenance, p);
  assert.deepEqual(parseTsv(whereText).header, ELITE_MOVE_SOUNDS_HEADER);
  const rule = soundPlan.text.split('\n')[p.line - 1];
  assert.ok(rule.includes(W.rule));
  assert.ok(rule.includes(p.words));
  assert.equal(p.words, W.rate.replace('<n>', String(view.rate)));
  assert.equal(p.where, wherePath);
  const lines = cardsPlan.text.split('\n');
  assert.ok(view.order.length >= 1);
  assert.deepEqual(Object.keys(view.cards).sort(), [...view.order].sort());
  for (const card of view.order) {
    const c = view.cards[card], at = p.cards[card];
    assert.ok(lines[at.line - 1].endsWith(` ${card}`) && lines[at.line - 1].startsWith('#'), card);
    assert.ok(lines[at.regularLine - 1].endsWith(` ${c.regular}`) && lines[at.regularLine - 1].startsWith('#'), card);
    assert.ok(lines[at.behaviourLine - 1].endsWith(` ${c.behaviour}`), card);
    assert.ok(at.behaviourLine < at.regularLine && at.regularLine < at.line, card);
    // no heading of a card stands between the regular's and the elite's
    const depth = lines[at.line - 1].split(' ')[0];
    assert.equal(lines.slice(at.regularLine, at.line - 1).filter((l) => l.startsWith(`${depth} `)).length, 0, card);
    assert.ok(card.startsWith(`${c.attack}, `) && c.regular.startsWith(`${c.regularAttack}, `), card);
    assert.ok(card.slice(c.attack.length).split(/[ ,]+/).includes(W.elite), card);
    assert.ok(!c.regular.slice(c.regularAttack.length).split(/[ ,]+/).includes(W.elite), card);
  }
  // every heading of the cards' file that bears the word after its attack is a card of the view
  const elite = lines.filter((l) => /^#{1,6} /.test(l) && l.includes(', ') && l.slice(l.indexOf(', ')).split(/[ ,]+/).includes(W.elite)).map((l) => l.replace(/^#+ /, ''));
  assert.deepEqual(elite, view.order);
});

test('elite move sounds: every line is a line of the regular\'s move with the elite card\'s attack in its place, none is missing, and the sound triggers themselves hold no line of it; the plan\'s own count agrees', () => {
  const view = views.eliteMoveSounds;
  assert.ok(view, 'views.eliteMoveSounds is not made');
  const byRegular = new Map(view.order.map((c) => [view.cards[c].regularAttack, view.cards[c]]));
  const expected = {};
  for (const [cue, list] of Object.entries(triggers.cues)) for (const l of list) {
    const parts = l.key.split(triggers.join);
    if (l.trigger !== W.trigger || !byRegular.has(parts[1])) continue;
    (expected[cue] ??= []).push({ trigger: l.trigger, key: [parts[0], byRegular.get(parts[1]).attack, ...parts.slice(2)].join(triggers.join) });
  }
  assert.deepEqual(view.cues, expected);
  const all = Object.values(view.cues).flat();
  assert.equal(all.length, view.counts.lines);
  assert.ok(all.length > 0);
  for (const [cue, list] of Object.entries(view.cues)) {
    assert.ok(!ends.loops.includes(cue), cue);
    for (const l of list) assert.ok(!triggers.cues[cue].some((had) => had.trigger === l.trigger && had.key === l.key), `${cue} ${l.key}`);
  }
  for (const card of view.order) {
    const c = view.cards[card];
    assert.equal(c.lines, all.filter((l) => l.key.split(triggers.join)[1] === c.attack).length, card);
    const named = Object.values(triggers.cues).flat().some((l) => l.trigger === W.trigger && l.key.split(triggers.join)[1] === c.attack);
    assert.equal(c.ownSound, named, card);
  }
  // the plan's count on the rule's line
  const rule = soundPlan.text.split('\n')[p.line - 1];
  const said = rule.match(new RegExp(W.count.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replaceAll('<n>', '(\\d+)'))).slice(1).map(Number);
  assert.equal(said[1], view.counts.cards + view.counts.giantCards);
  assert.equal(said[2], view.counts.ownSounds);
  assert.equal(said[0], said[1] - said[2]);
});

test('elite move sounds: an elite card played at the body\'s death (its heading and its regular\'s close with the words of the row death) holds the cues that sound the regular\'s move at a death, with their own lines, and the plan\'s words of its sound on a line of its own card', () => {
  const view = views.eliteMoveSounds;
  assert.ok(view?.onDeath, 'views.eliteMoveSounds.onDeath is not made');
  const lines = cardsPlan.text.split('\n');
  const atDeath = view.order.filter((c) => c.endsWith(` ${W.death}`));
  assert.ok(atDeath.length >= 1);
  assert.deepEqual(view.onDeath.order, atDeath);
  for (const card of atDeath) {
    const d = view.onDeath.cards[card], c = view.cards[card], at = p.onDeath[card];
    assert.ok(c.regular.endsWith(` ${W.death}`), card);
    assert.equal(c.lines, 0, card);
    assert.equal(d.trigger, W.deathTrigger);
    // the words stand on a line of the card's own block
    assert.ok(lines[at.line - 1].includes(d.words), card);
    assert.equal(d.words, W.deathSound);
    assert.ok(at.line > p.cards[card].line, card);
    assert.equal(lines.slice(p.cards[card].line, at.line - 1).filter((l) => /^#{1,6} /.test(l)).length, 0, card);
    // every cue whose name opens with the regular's attack and that a death starts, with those lines alone
    const expected = {};
    for (const [cue, list] of Object.entries(triggers.cues)) {
      if (!cueNames[cue].startsWith(`${c.regularAttack} `)) continue;
      const own = list.filter((l) => l.trigger === W.deathTrigger);
      if (own.length) expected[cue] = own;
    }
    assert.ok(Object.keys(expected).length >= 1, card);
    assert.deepEqual(d.cues, expected);
  }
  assert.equal(view.counts.onDeathCards, atDeath.length);
  const fails = (run, re) => assert.throws(run, (e) => e instanceof EliteMoveSoundError && re.test(e.message), String(re));
  const card = atDeath[0], c = view.cards[card];
  fails(() => made({ cards: { ...cardsPlan, text: cardsPlan.text.replace(W.deathSound, 'One cue.') } }), /stand 0 times in the card/);
  fails(() => made({ names: Object.fromEntries(Object.keys(cueNames).map((id) => [id, 'Another name'])) }), /no cue whose name opens with/);
  fails(() => made({ w: whereText.replace(`deathTrigger\t${W.deathTrigger}\t`, 'deathTrigger\tnoSuchTrigger\t') }), /is no trigger of the sound's list/);
  // a regular's move that is not played at a death
  const b2 = copy(behaviours);
  const k = Object.keys(b2).find((x) => b2[x].cards.includes(card));
  const i = b2[k].cards.indexOf(card);
  const other = b2[k].cards.find((x) => !x.endsWith(` ${W.death}`) && !view.order.includes(x));
  b2[k].cards[i - 1] = other; b2[k].cards[b2[k].cards.indexOf(other)] = c.regular;
  fails(() => made({ b: b2 }), /is played at the body's death and the card before it, .*, is not/);
});

test('elite move sounds: a table of other columns, a row twice or missing, a number typed in the table, a rule that no longer reads so, a rate that is gone, a count that no longer agrees, an elite card that opens its behaviour or follows another, a regular\'s cue that loops, and a plan with no elite card each stop the reader by name', () => {
  assert.ok(views.eliteMoveSounds, 'views.eliteMoveSounds is not made');
  const view = views.eliteMoveSounds;
  const fails = (run, re) => assert.throws(run, (e) => e instanceof EliteMoveSoundError && re.test(e.message), String(re));
  const rate = String(view.rate);
  fails(() => made({ w: whereText.replace('what\twords\twhy', 'what\twords') }), /the header must be/);
  fails(() => made({ w: whereText + `elite\t${W.elite}\tagain\n` }), /stands twice/);
  fails(() => made({ w: whereText.split('\n').filter((l) => !l.startsWith('rate\t')).join('\n') }), /holds no row "rate"/);
  fails(() => made({ w: whereText.replace(`rate\t${W.rate}\t`, `rate\t${W.rate.replace('<n>', rate)}\t`) }), /names 0 places of a number/);
  fails(() => made({ w: whereText.replace(`rate\t${W.rate}\t`, `rate\t${W.rate} ${rate}\t`) }), /holds a number/);
  fails(() => made({ w: whereText.replace(`trigger\t${W.trigger}\t`, 'trigger\tnoSuchTrigger\t') }), /is no trigger of the sound's list/);
  fails(() => made({ sound: { ...soundPlan, text: soundPlan.text.replace(W.rule, 'the elite form sounds as it will') } }), /stand 0 times in/);
  fails(() => made({ sound: { ...soundPlan, text: `${soundPlan.text}\n- Again: ${W.rule}.\n` } }), /stand 2 times in/);
  fails(() => made({ sound: { ...soundPlan, text: soundPlan.text.replace(p.words, 'a slower playback, about') } }), /stand 0 times on .*the line of the rule/);
  // the plan's count: one card more that adds a sound of its own, by a line of the triggers
  const quiet = view.order.find((c) => !view.cards[c].ownSound);
  const t2 = copy(triggers);
  const anyCue = Object.keys(t2.cues).find((cue) => !view.cues[cue]);
  t2.cues[anyCue].push({ trigger: W.trigger, key: [triggers.any, view.cards[quiet].attack, 'tell'].join(triggers.join) });
  fails(() => made({ t: t2 }), /cards that add a sound of their own/);
  // one elite card fewer in the cards' file than the line counts
  const b2 = copy(behaviours);
  const withOne = Object.keys(b2).find((k) => b2[k].cards.includes(quiet));
  b2[withOne].cards = b2[withOne].cards.filter((c) => c !== quiet);
  fails(() => made({ b: b2 }), /elite and giant cards of the behaviours file/);
  // an elite card that opens its behaviour, and one that follows another
  const b3 = copy(behaviours);
  b3[withOne].cards = [quiet, ...b3[withOne].cards.filter((c) => c !== quiet)];
  fails(() => made({ b: b3 }), /opens the behaviour/);
  const b4 = copy(behaviours);
  const i = b4[withOne].cards.indexOf(quiet);
  const other = view.order.find((c) => view.cards[c].behaviour !== view.cards[quiet].behaviour);
  const from = Object.keys(b4).find((k) => b4[k].cards.includes(other));
  b4[from].cards = b4[from].cards.filter((c) => c !== other);
  b4[withOne].cards.splice(i, 0, other);
  fails(() => made({ b: b4 }), /follows the elite card/);
  // a regular's cue that loops
  fails(() => made({ loops: [...ends.loops, Object.keys(view.cues)[0]] }), /is a loop/);
  // no elite card at all
  const b5 = copy(behaviours);
  for (const k of Object.keys(b5)) b5[k].cards = b5[k].cards.filter((c) => !view.order.includes(c));
  fails(() => made({ b: b5 }), /no card of .* is the card of an elite form/);
});

test('elite move sounds: a card played at a death whose block gives a second cue holds one line a body under each cue of its first cue, keyed by the body, the card\'s attack and the beat of the row secondBeat, with the plan\'s words of the second\'s sound; each fault of it stops the reader by name (the mapper\'s row O1380)', () => {
  const view = views.eliteMoveSounds;
  assert.ok(view?.onDeath, 'views.eliteMoveSounds.onDeath is not made');
  const lines = cardsPlan.text.split('\n');
  const withSecond = view.onDeath.order.filter((c) => view.onDeath.cards[c].second);
  assert.ok(withSecond.length >= 1, 'no card played at a death holds a second cue');
  const join = triggers.join;
  for (const card of view.onDeath.order) {
    const d = view.onDeath.cards[card], at = p.onDeath[card];
    const from = p.cards[card].line;
    let to = lines.findIndex((l, i) => i >= from && /^#{1,6} /.test(l));
    if (to < 0) to = lines.length;
    const gives = lines.slice(from, to).join('\n').split(W.secondCue).length - 1;
    // a card holds a second cue when, and only when, its own block gives one
    assert.equal(Boolean(d.second), gives === 1, card);
    if (!d.second) { assert.equal(at.second, undefined, card); continue; }
    assert.deepEqual(Object.keys(d.second).sort(), ['beat', 'cues', 'trigger', 'words']);
    assert.equal(d.second.trigger, W.trigger);
    assert.equal(d.second.beat, W.secondBeat);
    assert.equal(d.second.words, W.secondSound);
    assert.deepEqual(at.second, { line: lines.findIndex((l, i) => i >= from && i < to && l.includes(W.secondCue)) + 1, words: W.secondCue });
    assert.ok(lines[at.line - 1].includes(W.secondSound) && d.words.includes(W.secondSound) && d.words !== W.secondSound, card);
    const expected = {};
    for (const [cue, list] of Object.entries(d.cues)) expected[cue] = list.map((l) => ({ trigger: W.trigger, key: [l.key.split(join)[0], view.cards[card].attack, W.secondBeat].join(join) }));
    assert.deepEqual(d.second.cues, expected);
    // no line of it is a line of the sound's list or of an elite form's move
    const all = new Set([...Object.values(triggers.cues).flat(), ...Object.values(view.cues).flat()].map((l) => `${l.trigger} ${l.key}`));
    for (const l of Object.values(d.second.cues).flat()) assert.ok(!all.has(`${l.trigger} ${l.key}`), l.key);
  }
  const fails = (run, re) => assert.throws(run, (e) => e instanceof EliteMoveSoundError && re.test(e.message), String(re));
  const card = withSecond[0], s = view.onDeath.cards[card].second;
  const row = (what) => `${what}\t${W[what]}\t`;
  // the where table: a row gone, a beat that is no beat, words of the second that are no part of the card's sound
  fails(() => made({ w: whereText.split('\n').filter((l) => !l.startsWith('secondCue\t')).join('\n') }), /holds no row "secondCue"/);
  fails(() => made({ w: whereText.split('\n').filter((l) => !l.startsWith('secondBeat\t')).join('\n') }), /holds no row "secondBeat"/);
  fails(() => made({ w: whereText.replace(row('secondBeat'), 'secondBeat\tnoSuchBeat\t') }), /is no beat of a line of/);
  fails(() => made({ w: whereText.replace(row('secondSound'), `secondSound\t${W.deathSound}\t`) }), /are no part of the words of the row "deathSound"/);
  fails(() => made({ w: whereText.replace(row('secondSound'), 'secondSound\tother words of a sound\t') }), /stand 0 times on .*the line of the sound of the card/);
  // the plan: the second cue named twice in the card's block, and named in no card at all
  const at = p.onDeath[card].second.line;
  const twice = lines.map((l, i) => (i === at - 1 ? `${l} ${W.secondCue} again.` : l)).join('\n');
  fails(() => made({ cards: { ...cardsPlan, text: twice } }), /stand 2 times in the card/);
  fails(() => made({ cards: { ...cardsPlan, text: lines.map((l, i) => (i === at ? `${l} ${W.secondCue} again.` : l)).join('\n') } }), /stand 2 times in the card/);
  fails(() => made({ cards: { ...cardsPlan, text: cardsPlan.text.split(W.secondCue).join('Start the later cue') } }), /no card played at a death gives a second cue/);
  // the plan's words of the second's sound twice on the line of the card's sound
  const soundAt = p.onDeath[card].line;
  fails(() => made({ cards: { ...cardsPlan, text: lines.map((l, i) => (i === soundAt - 1 ? `${l} Again, ${W.secondSound}.` : l)).join('\n') } }), /stand 2 times on .*the line of the sound of the card/);
  // a line of the sound's list that starts a cue by the same key already: the card then adds a sound of its
  // own, which the plan's count on the line of the rule refuses first; the reader's own stop for a cue started
  // twice stands behind it
  const t2 = copy(triggers);
  const anyCue = Object.keys(t2.cues)[0];
  t2.cues[anyCue].push({ trigger: W.trigger, key: Object.values(s.cues)[0][0].key });
  fails(() => made({ t: t2 }), /cards that add a sound of their own/);
});

// Made here, and no word of the game: a made-up sound plan, behaviours file, where file and triggers of three
// elite cards (one with a sound of its own, two played at a death, one of those with a second cue) and one
// giant card, so that every stop of the reader can be met by one change and its words held whole. The card
// with the second cue is the last block of its file; a line of another trigger names a regular's move.
const S_WHERE = 'made-up/sounds.where.tsv', S_SOUND = 'made-up/SOUND.md', S_CARDS = 'made-up/CARDS.md';
const madeWorld = () => ({
  header: 'what\twords\twhy',
  rows: [
    ['rule', 'An elite form plays its regular\'s cue', 'made here'], ['rate', 'at <n> of the rate', 'made here'], ['count', '<n> of the <n> cards do this and <n> add a sound', 'made here'],
    ['elite', 'Elite', 'made here'], ['giant', 'Giant', 'made here'], ['trigger', 'attackBeat', 'made here'], ['death', 'on death', 'made here'], ['deathTrigger', 'bodySplit', 'made here'],
    ['deathSound', 'a wet pop and a hiss', 'made here'], ['secondCue', 'second cue', 'made here'], ['secondSound', 'a hiss', 'made here'], ['secondBeat', 'land', 'made here'],
  ],
  sound: ['# Made-up sound', 'An elite form plays its regular\'s cue at 1.5 of the rate; 3 of the 4 cards do this and 1 add a sound.'],
  cardLines: [
    '# Made-up behaviours', '## Biter', '### Bite, Wolf', 'made here', '### Great Bite, Elite Wolf', '### Slam, Giant Wolf',
    '## Popper', '### Pop, Spore on death', '### Great Pop, Elite Spore on death', '- Sound: a wet pop and a hiss.',
    '## Splitter', '### Burst, Slime on death', '### Great Burst, Elite Slime on death', '- Sound: a wet pop and a hiss; the last is a second cue.',
  ],
  behaviours: {
    Splitter: { cards: ['Burst, Slime on death', 'Great Burst, Elite Slime on death'], heading: 11 },
    Biter: { cards: ['Bite, Wolf', 'Great Bite, Elite Wolf', 'Slam, Giant Wolf'], heading: 2 },
    Popper: { cards: ['Pop, Spore on death', 'Great Pop, Elite Spore on death'], heading: 7 },
  },
  triggers: { join: '|', triggers: [{ name: 'attackBeat' }, { name: 'bodySplit' }, { name: 'other' }], cues: {
    c_bite: [{ trigger: 'attackBeat', key: 'wolf|Bite|strike' }, { trigger: 'other', key: 'wolf|Bite|strike' }, { trigger: 'attackBeat', key: 'wolf|Bite|land' }, { trigger: 'attackBeat', key: 'wolf|Bite' }],
    c_burst: [{ trigger: 'bodySplit', key: 'slime|split' }, { trigger: 'attackBeat', key: 'slime|Burst|tell' }],
    c_pop: [{ trigger: 'bodySplit', key: 'spore|split' }],
    c_own: [{ trigger: 'attackBeat', key: 'wolf|Great Bite|tell' }],
  } },
  loops: ['c_loop'],
  cueNames: { c_bite: 'Bite snap', c_burst: 'Burst pop', c_pop: 'Pop puff', c_own: 'Great Bite growl' },
});
const runMade = (w) => readEliteMoveSounds({ path: S_WHERE, text: `${[w.header, ...w.rows.map((r) => r.join('\t'))].join('\n')}\n` }, { path: S_SOUND, text: w.sound.join('\n') }, { path: S_CARDS, text: w.cardLines.join('\n') }, w.behaviours, w.triggers, w.loops, w.cueNames);
const madeStops = (message, change) => {
  const w = madeWorld(); change(w);
  assert.throws(() => runMade(w), (e) => { assert.ok(e instanceof EliteMoveSoundError, `${message}: ${e.stack}`); assert.equal(e.message, message); return true; }, message);
};
const madeRow = (w, what) => w.rows.find((x) => x[0] === what);
const madeRule = (w, from, to) => { assert.ok(w.sound[1].includes(from)); w.sound[1] = w.sound[1].replace(from, to); };

test('elite move sounds: a made-up plan reads to its rate, its cards, its lines and its cards played at a death, each on its own line', () => {
  const w = madeWorld(), r = runMade(w), at = (text) => w.cardLines.indexOf(text) + 1;
  const bite = 'Great Bite, Elite Wolf', pop = 'Great Pop, Elite Spore on death', burst = 'Great Burst, Elite Slime on death';
  const line = (key) => ({ trigger: 'attackBeat', key }), words = madeRow(w, 'deathSound')[1];
  assert.deepEqual(r.value, {
    rate: Number(/at ([\d.]+) of the rate/.exec(w.sound[1])[1]), trigger: 'attackBeat',
    // the cards stand in the order of their behaviours' headings in the file, not in the order they were given
    order: [bite, pop, burst],
    cards: {
      [bite]: { attack: 'Great Bite', behaviour: 'Biter', regular: 'Bite, Wolf', regularAttack: 'Bite', ownSound: true, lines: 2 },
      [pop]: { attack: 'Great Pop', behaviour: 'Popper', regular: 'Pop, Spore on death', regularAttack: 'Pop', ownSound: false, lines: 0 },
      [burst]: { attack: 'Great Burst', behaviour: 'Splitter', regular: 'Burst, Slime on death', regularAttack: 'Burst', ownSound: false, lines: 1 },
    },
    // a line of another trigger and a line of two parts name the regular's move and give no line
    cues: { c_bite: [line('wolf|Great Bite|strike'), line('wolf|Great Bite|land')], c_burst: [line('slime|Great Burst|tell')] },
    onDeath: { order: [pop, burst], cards: {
      [pop]: { regular: 'Pop, Spore on death', trigger: 'bodySplit', cues: { c_pop: [{ trigger: 'bodySplit', key: 'spore|split' }] }, words },
      [burst]: { regular: 'Burst, Slime on death', trigger: 'bodySplit', cues: { c_burst: [{ trigger: 'bodySplit', key: 'slime|split' }] }, words,
        second: { trigger: 'attackBeat', beat: madeRow(w, 'secondBeat')[1], cues: { c_burst: [line('slime|Great Burst|land')] }, words: madeRow(w, 'secondSound')[1] } },
    } },
    counts: { cards: 3, cardsWithLines: 2, ownSounds: 1, giantCards: 1, cues: 2, lines: 3, onDeathCards: 2 },
  });
  assert.deepEqual(r.counts, r.value.counts);
  const p = r.provenance;
  assert.ok(p.how.includes(madeRow(w, 'rule')[1]));
  assert.deepEqual({ ...p, how: '' }, {
    file: S_SOUND, line: 2, words: /at [\d.]+ of the rate/.exec(w.sound[1])[0], where: S_WHERE, how: '', cardsFile: S_CARDS,
    cards: {
      [bite]: { line: at(`### ${bite}`), regularLine: at('### Bite, Wolf'), behaviourLine: w.behaviours.Biter.heading },
      [pop]: { line: at(`### ${pop}`), regularLine: at('### Pop, Spore on death'), behaviourLine: w.behaviours.Popper.heading },
      [burst]: { line: at(`### ${burst}`), regularLine: at('### Burst, Slime on death'), behaviourLine: w.behaviours.Splitter.heading },
    },
    onDeath: { [pop]: { line: at(`### ${pop}`) + 1 }, [burst]: { line: w.cardLines.length, second: { line: w.cardLines.length, words: madeRow(w, 'secondCue')[1] } } },
  });
});

test('elite move sounds: on a made-up plan every stop of the where file and of the rule\'s line says its own words', () => {
  const view = 'view eliteMoveSounds';
  madeStops(`${S_WHERE}: the header must be what, words, why`, (w) => { w.header = 'what\twords'; });
  madeStops(`${S_WHERE}:14: "made" is no row of this table (${madeWorld().rows.map((r) => r[0]).join(', ')})`, (w) => { w.rows.push(['made', 'made here', '']); });
  madeStops(`${S_WHERE}:14: the row "rule" stands twice`, (w) => { w.rows.push([...w.rows[0]]); });
  madeStops(`${S_WHERE}:6: the row "giant" gives no words`, (w) => { madeRow(w, 'giant')[1] = ''; });
  madeStops(`${S_WHERE}: the table holds no row "giant"`, (w) => { w.rows.splice(4, 1); });
  madeStops(`${view}: the words "${madeRow(madeWorld(), 'rule')[1]}" stand 0 times in ${S_SOUND}; once is needed`, (w) => { w.sound[1] = 'Other words.'; });
  madeStops(`${S_WHERE}: the row "rate" names 2 places of a number; 1 of <n> is needed`, (w) => { madeRow(w, 'rate')[1] = 'at <n> of <n> the rate'; });
  madeStops(`${S_WHERE}: the row "count" names 2 places of a number; 3 of <n> are needed`, (w) => { madeRow(w, 'count')[1] = '<n> of the <n> cards do this'; });
  madeStops(`${S_WHERE}: the row "rate" holds a number; a number of the plan is never typed here`, (w) => { madeRow(w, 'rate')[1] = 'at <n> of the 1 rate'; });
  madeStops(`${view}: the words "by <n> of the rate" stand 0 times on ${S_SOUND}:2, the line of the rule; once is needed`, (w) => { madeRow(w, 'rate')[1] = 'by <n> of the rate'; });
  madeStops(`${view}: ${S_SOUND}:2: the rate "0" is no number above nothing`, (w) => madeRule(w, 'at 1.5 of', 'at 0 of'));
  madeStops(`${S_WHERE}: "made" is no trigger of the sound's list`, (w) => { madeRow(w, 'trigger')[1] = 'made'; });
  // The plan's own count on the rule's line.
  madeStops(`${view}: ${S_SOUND}:2 counts 5 elite and giant cards of the behaviours file; ${S_CARDS} holds 4 (3 bear "Elite", 1 bear "Giant")`, (w) => madeRule(w, 'of the 4 cards', 'of the 5 cards'));
  const own = (said, n, cards) => `${view}: ${S_SOUND}:2 counts ${said} cards that add a sound of their own; the sound triggers name the attack of ${n} elite ${cards} at attackBeat`;
  madeStops(`${own(2, 1, 'card')} (Great Bite)`, (w) => madeRule(w, '3 of the 4 cards do this and 1 add', '2 of the 4 cards do this and 2 add'));
  madeStops(own(1, 0, 'cards'), (w) => { delete w.triggers.cues.c_own; });
  madeStops(`${own(1, 2, 'cards')} (Great Bite, Great Pop)`, (w) => { w.triggers.cues.c_own.push({ trigger: 'attackBeat', key: 'spore|Great Pop|tell' }); });
  madeStops(`${view}: ${S_SOUND}:2 counts 2 and 1 of 4; the two do not make the whole`, (w) => madeRule(w, '3 of the 4', '2 of the 4'));
});

test('elite move sounds: on a made-up plan every stop of the cards, of the lines, of a card played at a death and of its second cue says its own words', () => {
  const view = 'view eliteMoveSounds', bite = 'Great Bite, Elite Wolf', pop = 'Great Pop, Elite Spore on death', burst = 'Great Burst, Elite Slime on death';
  // The cards of an elite form.
  madeStops(`${view}: the card "Great Bite Elite Wolf" of ${S_CARDS} names no attack before a comma`, (w) => { w.behaviours.Biter.cards[1] = 'Great Bite Elite Wolf'; });
  const stands = (n) => `${view}: the heading "${bite}" stands ${n} times in ${S_CARDS}; once is needed`;
  madeStops(stands(0), (w) => { w.cardLines[4] = '### Other, Wolf'; });
  madeStops(stands(2), (w) => { w.cardLines.splice(6, 0, `### ${bite}`); });
  madeStops(`${view}: the card "Slam, Giant Elite Wolf" bears both "Elite" and "Giant" after its attack`, (w) => { w.behaviours.Biter.cards[2] = 'Slam, Giant Elite Wolf'; });
  madeStops(`${view}: the elite card "${bite}" opens the behaviour Biter: no card of a regular's move stands before it`, (w) => { w.behaviours.Biter.cards.shift(); });
  madeStops(`${view}: the elite card "Greater Bite, Elite Wolf" follows the elite card "${bite}": the card before it is no regular's move`, (w) => { w.behaviours.Biter.cards.splice(2, 0, 'Greater Bite, Elite Wolf'); });
  madeStops(`${view}: the elite card "${pop}" is played at the body's death and the card before it, "Pop, Spore", is not`, (w) => { w.behaviours.Popper.cards[0] = 'Pop, Spore'; });
  madeStops(`${view}: two elite cards bear the attack "Great Bite"`, (w) => { w.behaviours.Popper.cards[1] = 'Great Bite, Elite Spore on death'; });
  madeStops(`${view}: the regular's move "Bite" has two elite forms ("${bite}", "${pop}")`, (w) => { w.behaviours.Popper.cards[0] = 'Bite, Spore on death'; });
  madeStops(`${view}: no card of ${S_CARDS} is the card of an elite form (no heading bears "Mighty" after its attack)`, (w) => { madeRow(w, 'elite')[1] = 'Mighty'; });
  // The lines.
  madeStops(`${view}: the cue c_bite of the regular's move "Bite" is a loop; the end of the elite form's loop is not built`, (w) => { w.loops.push('c_bite'); });
  madeStops(`${view}: the cue c_bite is started by "wolf|Great Bite|strike" already, at the rate of every cue`, (w) => { w.triggers.cues.c_bite.push({ trigger: 'attackBeat', key: 'wolf|Great Bite|strike' }); });
  madeStops(`${view}: no line of attackBeat names a regular's move that has an elite form`, (w) => { for (const l of Object.values(w.triggers.cues).flat()) l.key = l.key.replace('|Bite', '|Nibble').replace('|Burst', '|Blast'); });
  // A card played at a death: the cue of the regular's move, and the words of its sound once in its own block.
  madeStops(`${view}: the card "${pop}" is played at a death, and no cue whose name opens with "Pop " is started at bodySplit`, (w) => { w.cueNames.c_pop = 'Other puff'; });
  const sound = (n, card, line) => `${view}: the words "a wet pop and a hiss" stand ${n} times in the card "${card}" (${S_CARDS}:${line}); once is needed`;
  madeStops(sound(0, pop, 9), (w) => { w.cardLines[9] = '- Sound: other words.'; });
  madeStops(sound(2, pop, 9), (w) => { w.cardLines.splice(10, 0, '- Sound: a wet pop and a hiss again.'); w.behaviours.Splitter.heading++; });
  // the line after the card's heading is another heading: the card's block is empty, and the next card's sound is not its own
  madeStops(sound(0, burst, 13), (w) => { w.cardLines.splice(13, 0, '### Other, Slime'); });
  // The second cue.
  madeStops(`${view}: the words "second cue" stand 2 times in the card "${burst}" (${S_CARDS}:13); once is needed`, (w) => { w.cardLines[13] += ' It is a second cue.'; });
  const second = (words, n) => `${view}: the words "${words}" stand ${n} times on ${S_CARDS}:14, the line of the sound of the card "${burst}"; once is needed`;
  madeStops(second('a sigh', 0), (w) => { madeRow(w, 'secondSound')[1] = 'a sigh'; });
  madeStops(second('a hiss', 2), (w) => { w.cardLines[13] = w.cardLines[13].replace('; the last', ' and a hiss; the last'); });
  madeStops(`${S_WHERE}: the words of the row "secondSound" are no part of the words of the row "deathSound"`, (w) => { madeRow(w, 'secondSound')[1] = madeRow(w, 'deathSound')[1]; });
  madeStops(`${S_WHERE}: "made" (the row "secondBeat") is no beat of a line of attackBeat in the sound's list (strike, land, Bite, tell)`, (w) => { madeRow(w, 'secondBeat')[1] = 'made'; });
  madeStops(`${view}: the cue c_own is started by "slime|Great Burst|land" already; the second cue of the card "${burst}" would start a cue twice`, (w) => {
    w.triggers.cues.c_own.push({ trigger: 'attackBeat', key: 'slime|Great Burst|land' });
    madeRule(w, '3 of the 4 cards do this and 1 add', '2 of the 4 cards do this and 2 add');
  });
  madeStops(`${view}: "slime|Great Burst|land" is a line of an elite form's move already; the second cue of the card "${burst}" would start a cue twice`, (w) => { w.triggers.cues.c_burst.push({ trigger: 'attackBeat', key: 'slime|Burst|land' }); });
  madeStops(`${view}: no card played at a death gives a second cue (the words "second cue" stand in the block of none)`, (w) => { w.cardLines[13] = '- Sound: a wet pop and a hiss.'; });
});
