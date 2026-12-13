// The words the rules send that the sound names nowhere, and the cards of the data that no line of an attack's
// beat names: two made lists that only fall (the map's row O362, its open half: "the names the rules SEND are
// held to the pairing's only on the first level's ride and the 72 bosses").
//
// tests/sound/owed.json and tests/sound/owed-arms.json hold one side: a line of the pairing that no ride asks
// for. This file holds the other side: a thing a ride says that no line hears.
//
// THE RIDES. The first level of each land of the data is ridden twice on the bed's first seed: by the bed's
// rider who steers every tick, for the level's whole length or till he falls, and by the rider who rides at the
// nearest body (tests/sound/arms.ts), till he falls. The sound hears each ride's events as it hears a run's
// (signalsOfStart, signalsOf). A signal is HEARD when a line of the pairing or of the loops' ends fits it, and
// DEAF when none does. Each ride is a test of its own, under the limit of the sound's tests (tests/sound/limits.ts;
// the map's row O1556, the lead's ruling of Dec 6, 2026, 6:54 PM MT): nothing is ridden where the file is read.
// The tests that read the rides stand after them and need them all: run the file whole, not one test by its name.
//
// THE DEEP RIDES. Beyond the first level, the levels the plan's review samples (DEEP_LEVELS below, a PICK) are
// ridden the same two ways ONLY UNDER A SWITCH: SOUND_DEEP=1 npx vitest run tests/sound/deaf.test.ts (and by the
// tool that makes the lists, which rides all). They are three times the first levels' rides and cost a whole
// run about 18 minutes of one core (MEASURED Dec 5, 2026: this file alone, 1,098 s to 1,121 s with them), so
// `npm test` rides the first levels and the round's gate rides the deep ones (the lead's mail of Dec 5, 2026,
// 2:48 AM MT: "the deep levels (4, 7, 10) move to the gate's own rides ... and the test keeps one level a
// land"). A word sent only on a deep level is so found at the gate, a round later than in `npm test`, and at
// every rev of the sounds, which runs the switch and names its count.
//
// THE OTHER LEVELS. Every level that is neither a land's first nor one the review samples (REST_LEVELS below, a
// PICK) is ridden the same two ways ONLY UNDER A SWITCH of its own: SOUND_REST=1 npx vitest run
// tests/sound/deaf.test.ts (and by the tool that makes the lists, which rides all). With the three lists every
// level of the data is ridden by one switch or by none. Neither `npm test` nor the gate rides them: a word
// sent only on one of them is found at a rev of the sounds that runs the switch and names its count.
//
// THE KEPT RIDES. A rider who falls hears a level only as far as he lives, and on the sampled levels he falls
// early. So the same levels are ridden once more by a knight who is KEPT ALIVE, the contract's own test switch
// (src/sim/contract/types.ts, RunStart.keptAlive: "the knight's health never falls under 1 ... and the run ends
// only by its level's own end"), for the level's whole length, by the rider who rides at the nearest body
// (KEPT_WAYS below, a PICK). They too ride ONLY UNDER A SWITCH of their own: SOUND_KEPT=1 npx vitest run
// tests/sound/deaf.test.ts (and by the tool that makes the lists, which rides all). The switch is its own and
// not the deep rides', since these rides are longer than all the others together: the gate's time is the
// lead's to give (PICK, at KEPT_SWITCH below).
//
// THE OTHER KEPT RIDES. Every level the kept rides do not ride (the first of each land and the other levels:
// KEPT_REST_LEVELS below, a PICK) is ridden by a knight kept alive the same way ONLY UNDER A SWITCH of its own:
// SOUND_REST_KEPT=1 npx vitest run tests/sound/deaf.test.ts (and by the tool that makes the lists, which rides
// all). With the two lists every level of the data is ridden to its end by one switch or by the other. Neither
// `npm test` nor the gate rides them.
//
// THE OTHER SEEDS. Every ride above is on the bed's first seed. Each ride of a knight who may fall is ridden
// once more on every other seed of the bed (tests/sim/integration/bed.ts, BED_SEEDS) ONLY UNDER A SWITCH of
// its own: SOUND_SEED=1 npx vitest run tests/sound/deaf.test.ts rides the first levels on them, and with the
// deep rides' or the other levels' switch beside it those levels too (and the tool that makes the lists rides
// all). The kept rides stay on the first seed unless a switch of the seeds of their own is set (below: the
// nearest rider's, and the away rider's).
//
// THE KEPT RIDES ON THE OTHER SEEDS. The rides of a knight kept alive by the rider who rides at the nearest body
// are ridden once more on every other seed of the bed ONLY UNDER A SWITCH of its own, beside a switch of the
// kept rides: SOUND_KEPT_SEED=1 SOUND_KEPT=1 npx vitest run tests/sound/deaf.test.ts rides the sampled levels
// so, and with SOUND_REST_KEPT=1 beside it the other levels too (and the tool that makes the lists rides all;
// KEPT_SEED_SWITCH below, a PICK).
//
// A SEED THAT IS NONE OF THE BED'S. No seed is typed in this file. Who runs it may name seeds of his own:
// SOUND_SEED_OF=<a whole number, or several with a comma between> npx vitest run tests/sound/deaf.test.ts rides
// each as a seed of the bed is ridden: by a knight who may fall on the levels the run's other switches ride,
// by the knight kept alive where SOUND_KEPT_SEED is set beside it, and by the away rider kept alive where
// SOUND_KEPT_AWAY_SEED is (OWN_SEEDS below, a PICK). The tool that makes the lists rides them where they are
// named beside it.
//
// THE AWAY RIDER, KEPT. The kept rides are by the rider who rides at the nearest body. The levels the review
// samples are ridden once more by the rider who keeps away, kept alive, for their whole length, ONLY UNDER A
// SWITCH of its own: SOUND_KEPT_AWAY=1 npx vitest run tests/sound/deaf.test.ts (and by the tool that makes
// the lists, which rides all; KEPT_AWAY_LEVELS below, a PICK). Every other level (the first of each land and
// the levels the review does not sample) is ridden by him the same way ONLY UNDER A SWITCH of its own:
// SOUND_REST_KEPT_AWAY=1 npx vitest run tests/sound/deaf.test.ts (and by the tool; KEPT_REST_AWAY_SWITCH below,
// a PICK). With the two lists every level of the data is ridden to its end by him too.
//
// THE AWAY RIDER, KEPT, ON THE OTHER SEEDS. His kept rides are ridden once more on every other seed of the bed,
// and on every seed the run names, ONLY UNDER A SWITCH of its own, beside a switch of his kept rides:
// SOUND_KEPT_AWAY_SEED=1 SOUND_KEPT_AWAY=1 npx vitest run tests/sound/deaf.test.ts rides the sampled levels so,
// and with SOUND_REST_KEPT_AWAY=1 beside it the other levels too (and the tool that makes the lists rides all;
// KEPT_AWAY_SEED_SWITCH below, a PICK).
//
// THE WORDS. A word is one part of a signal's key. A word of a deaf signal that no line of the pairing and no
// line of the ends names, at any trigger and in any part, is STRANGE: the sender says a thing the sound has no
// name for at all (a card of an elite form, a form of a body). tests/sound/deaf.json lists them under `words`,
// a line a trigger, a part and a word. A strange word outside the list fails: a sender has a new word, and
// either a line of the pairing takes it or the list is made anew and the diff shows it. A listed word that a
// line names now fails too: the list is lowered in the rev that brings the line.
//
// THE CARDS. The rides reach only what their levels hold while the rider lives or is kept. So the same is asked of the data, with no ride: a
// card of the attack cards (a kit card by its kit name, any other by its heading up to the first comma, as
// tests/sound/pairing.test.ts reads them) whose name no line of `attackBeat` names. tests/sound/deaf.json
// lists them under `cards`, by the card's heading. The same two rules hold the list.
//
// THE CONTRACT'S WORDS. A ride reaches a word only by its luck (the Splitter's `split` was sent on no ride of
// main and came with a pack that moved the rides: the lead's mail of Dec 5, 2026, 6:28 AM MT). So the same is
// asked of the contract, with no ride: a word of its closed lists of an attack's beats, of a body's moments and
// of the statuses a weapon lays (src/sim/contract/events.ts, ATTACK_BEATS, ENEMY_BEATS, LAID_STATUSES) that no
// line names anywhere is a strange word as a ride's is, at the trigger and the part of the key the sound puts
// it in (src/sound/triggers.ts, `beat`, `status`). It stands under `words` beside the rides' words, and the
// same two rules hold it. A weapon's beats are held both ways in tests/sound/pairing.test.ts. The contract's
// other words of a key (a body's form, a hit's class, a pickup's kind) stand in no closed list of their own
// that the sound's lines are a part of, and are held by the rides alone.
//
// The lists are made with
//   SOUND_DEAF_WRITE=1 npx vitest run tests/sound/deaf.test.ts
// which only lowers them: a line that would be added is told and nothing is written. (A new word or card that
// is rightly without a sound is added by removing the file and writing it anew: the diff shows it.) It rides
// every switch of this file, the away rider's kept rides on the other seeds among them: what that costs it is
// said where that switch is read (KEPT_AWAY_SEED_SWITCH below). It is run only on a seat K1 names (the lead's
// cm258 of Dec 13, 2026, 1:38 AM MT).
//
// A RUN'S OWN FIND IS ADDED with
//   SOUND_DEAF_ADD=1 <the run's switches> npx vitest run tests/sound/deaf.test.ts
// which rides what the run's switches ride and no more, and writes into the lists the words and the cards that
// run found without a name and the lists do not hold. It drops nothing and holds nothing else of the lists
// (DEAF_ADD_SWITCH below, a PICK); the diff shows what came. A name of an attack that comes this way is held
// by tests/sound/owed.test.ts: it has a row of the signatures there, with the cues that sound it, or that file
// is red.
//
// WHAT THE LISTS DO NOT HOLD, and why:
//  - a deaf signal whose words the sound names elsewhere (a body's attack with a sound at its tell and none at
//    its recovery; a body with a sound when it is hit and none when it comes; a weapon with no sound of its own
//    when it is carried). They are counted and printed, by trigger. Which of them a ride sends turns on the
//    ride's luck (which body lived to which beat), so a list of them would go red at any change of a ride that
//    is no fault of the sound;
//  - a listed word that no ride sends today and that is no word of the contract's lists: the list may hold more than one
//    day's rides say. The tool drops it;
//  - a word that is sent only on a level whose switch is not set, later in a level than the rider lives where
//    no kept ride rides it (every level without its kept rides' switch), only on a seed that no run has named
//    (or on another seed of the bed without that switch: each rider's kept rides have a switch of the seeds
//    of their own), or only by a rider these two are not;
//  - a signal that fits a line of the wrong cue: that side is the owed lists'.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { attackCards, kitCards, levels, views } from '../../src/data/index';
import { ATTACK_BEATS, ENEMY_BEATS, LAID_STATUSES, buildModules, createSim, levelId, ticksOf } from '../../src/sim/index';
import type { EndRoute, LevelId, RunStart } from '../../src/sim/index';
import { KEY_JOIN, TRIGGERS, TRIGGER_NAMES, eliteLines, ends, movesOf, newMemory, pairing, signalsOf, signalsOfStart } from '../../src/sound/index';
import type { Pair, Signal, TriggerName } from '../../src/sound/index';
import { readerOf } from '../../src/sound/match';
import { BED_SEEDS, EveryTickRider, data, start } from '../sim/integration/bed';
import { AtRider } from './arms';
import type { Way } from './arms';
import { SOUND_KEPT_LAST_LIMIT_MS, SOUND_KEPT_LIMIT_MS, SOUND_TEST_LIMIT_MS } from './limits';
import { UndoneWatch, undoneLine } from './undone';
import type { Undone } from './undone';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

const DEAF_FILE = join(import.meta.dirname, 'deaf.json');
const NOTE = 'What the rules say and the sound has no name for, when this list was made. `words`: a trigger, the part of its key and the word there, of a signal that no line of the pairing or of the ends fitted on the rides of tests/sound/deaf.test.ts (every level of the data: the first of each land, the levels the plan\'s review samples and the others, each both ways by a knight who may fall on every seed of the bed, by a knight kept alive for the level\'s whole length on every seed of the bed, and once more by the rider who keeps away, kept alive, on the bed\'s first seed; and on the seeds named beside the tool, if any), where no line names that word at any trigger; and the words of the contract\'s closed lists (ATTACK_BEATS, ENEMY_BEATS, LAID_STATUSES) that no line names, ridden or not. `cards`: the attack cards of the data whose name no line of attackBeat names. Made by SOUND_DEAF_WRITE=1 npx vitest run tests/sound/deaf.test.ts, never by hand: by it both lists may only fall. A run\'s own find is added by SOUND_DEAF_ADD=1 beside that run\'s switches, which drops nothing.';

type Lines = Readonly<Record<string, readonly Pair[]>>;

/**
 * The pairing, the ends and the lines of the elite forms as one table: a loop's end is a line of the sound as its
 * start is, and so is a regular's cue started at the rate of an elite's move (src/sound/elite.ts; game-plan/SOUND.md l.157).
 */
const TABLE: Lines = {
  ...pairing,
  ...Object.fromEntries(Object.entries(ends).map(([cue, pairs]) => [`the end of ${cue}`, pairs])),
  ...Object.fromEntries(Object.entries(eliteLines).map(([cue, pairs]) => [`${cue} at the rate`, pairs])),
};

/** A table without the lines that name a word (the red control strikes a word out with it). */
const without = (table: Lines, word: string): Lines =>
  Object.fromEntries(Object.entries(table).map(([cue, pairs]) => [cue, pairs.filter((pair) => !pair.key.split(KEY_JOIN).includes(word))]));

/** The kind of a signal: its trigger, a space and its key. */
const kindOf = (signal: Signal) => `${signal.trigger} ${signal.key}`;
/** A word of a signal, as the list writes it: the trigger, the part of the key counted from one, the word. */
const lineOf = (trigger: string, part: number, word: string) => `${trigger} ${part + 1} ${word}`;
/** The word of a line of the list: all after its second space (a word may hold spaces). */
const wordOf = (line: string) => line.split(' ').slice(2).join(' ');

/** A ride as it is planned: what is known of it before it is ridden. */
interface Plan {
  level: LevelId;
  way: Way;
  /** True where the knight is kept alive (RunStart.keptAlive). */
  kept: boolean;
  /** The seed of the ride: one of the bed's. */
  seed: number;
}

interface LandRide extends Plan {
  /** The level's own length, in ticks. */
  cap: number;
  ticks: number;
  /** How the ride ended: the run's route, or null where the level's length ran out first. */
  end: string | null;
  /** The signals the sound made of the ride. */
  sent: number;
  /** One signal of each kind, in the order the kinds first came. */
  kinds: Signal[];
  /** The loops whose end found nothing and whose start came after it on that tick (tests/sound/undone.ts). */
  undone: Undone[];
}

/** How many rides this file has ridden, and how many of them before its first test began (the map's row O1556). */
let rode = 0;
let rodeAtRead = -1;
beforeAll(() => { rodeAtRead = rode; });

/**
 * One ride of a level from the bed's first start, on a seed (the bed's first, if none is named): for the
 * level's own length or till the run ends. A kept ride says so in its start, as the contract asks of a run
 * that uses the switch.
 */
function landRide(level: LevelId, way: Way, kept = false, seed: number = BED_SEEDS[0]): LandRide {
  rode += 1;
  const begun: RunStart = kept ? { ...start, level, keptAlive: true } : { ...start, level };
  const sim = createSim(begun, seed, 'computer', buildModules());
  const rider = way === 'away' ? new EveryTickRider(seed) : new AtRider(seed);
  const memory = newMemory(begun);
  const kinds = new Map<string, Signal>();
  let sent = 0;
  const hear = (signals: Signal[]) => {
    for (const signal of signals) {
      sent += 1;
      if (!kinds.has(kindOf(signal))) kinds.set(kindOf(signal), signal);
    }
  };
  // The moves of each moment are heard beside the kinds, as the sound's own count takes them (src/sound/count.ts).
  const watch = new UndoneWatch();
  const first = signalsOfStart(memory, begun);
  hear(first);
  watch.begin(movesOf(first));
  const cap = ticksOf(data.level(level).lengthS);
  let ticks = 0;
  while (ticks < cap && sim.state.run.end === null) {
    for (const event of sim.step(rider.inputs(sim.state)).events) {
      const signals = signalsOf(event, memory);
      hear(signals);
      watch.take(event.tick, movesOf(signals));
    }
    ticks += 1;
  }
  return { level, way, kept, seed, cap, ticks, end: sim.state.run.end === null ? null : sim.state.run.end.route, sent, kinds: [...kinds.values()], undone: watch.faults() };
}

/** The first level of each land, by the data. */
const FIRST_LEVELS: LevelId[] = levels.map((land) => levelId({ land: land.number, level: land.levels[0]!.level }));
/**
 * BEYOND THE FIRST LEVEL (the map's row O362, its open half: "the words sent only beyond a land's first level").
 *
 * PICK (the plan names no levels for the sound's rides; game-plan/ENEMIES-behaviours.md l.535, the review of the
 * land rules: "full portrait runs on levels 4, 7 and 10"): the levels the plan's own review samples, read from
 * the data (views.landRuleTargets.review.sampleLevels), of every land, ridden as the first levels are. To undo
 * or to widen: this list alone. The rider starts each as the bed starts a first run, so he falls on most of
 * them before their length: a ride hears what a level sends until then, and no more is claimed of it.
 */
const DEEP_LEVELS: LevelId[] = levels.flatMap((land) =>
  views.landRuleTargets.review.sampleLevels.levels.filter((level) => level !== land.levels[0]!.level).map((level) => levelId({ land: land.number, level })));
/** The switch of the deep rides: set, the levels beyond the first are ridden too. The tool that makes the lists rides them always. */
const DEEP_SWITCH = 'SOUND_DEEP';
const DEEP: boolean = process.env[DEEP_SWITCH] !== undefined || process.env.SOUND_DEAF_WRITE !== undefined;
/**
 * THE OTHER LEVELS (the map's row O362, what stood open of it after the deep and the kept rides: "levels other
 * than 1, 4, 7, 10"): every level of a land that is neither its first nor one the review samples.
 */
// PICK (the plan names no levels for the sound's rides, as at DEEP_LEVELS): they are ridden as the deep levels
// are, both ways, by a knight who may fall, ONLY UNDER A SWITCH of their own: they are twice the deep levels'
// rides, and the lead ruled the gate's time for the deep rides alone (mail of Dec 5, 2026, 3:19 AM MT), so
// neither `npm test` nor the gate rides them until he gives them time. No knight kept alive rides them
// (KEPT_LEVELS stays the sampled levels). To undo or to move them under the deep switch: these lines alone.
const SAMPLED: readonly number[] = views.landRuleTargets.review.sampleLevels.levels;
const REST_LEVELS: LevelId[] = levels.flatMap((land) =>
  land.levels.map((row) => row.level).filter((level) => level !== land.levels[0]!.level && !SAMPLED.includes(level)).map((level) => levelId({ land: land.number, level })));
/** The switch of the other levels' rides: set, they are ridden too. The tool that makes the lists rides them always. */
const REST_SWITCH = 'SOUND_REST';
const REST: boolean = process.env[REST_SWITCH] !== undefined || process.env.SOUND_DEAF_WRITE !== undefined;
const RIDDEN: LevelId[] = [...FIRST_LEVELS, ...(DEEP ? DEEP_LEVELS : []), ...(REST ? REST_LEVELS : [])];
const WAYS: readonly Way[] = ['away', 'at'];
/**
 * A RIDER WHO LIVES (the map's row O362, its open half; this file's head, WHAT THE LISTS DO NOT HOLD: a word
 * sent later in a level than the rider lives).
 *
 * PICK (the plan names no rider for the sound's rides; src/sim/contract/types.ts, RunStart.keptAlive, is the
 * rules' own switch for a test's rider who must not fall): the sampled levels are ridden once more with the
 * switch on, for their whole length. Two things are picked with it, each a line here to undo:
 *  - KEPT_WAYS: the rider who rides at the nearest body alone. He meets what the level holds; the rider who
 *    keeps away rides the same levels for the same length and, on a probe of Dec 5, 2026 that no test holds
 *    (STATED), sent no strange word the other did not;
 *  - KEPT_SWITCH: a switch of their own, not the deep rides'. They are the longest rides of this file, and the
 *    lead ruled the gate's time for the deep rides alone (mail of Dec 5, 2026, 3:19 AM MT).
 */
const KEPT_WAYS: readonly Way[] = ['at'];
const KEPT_LEVELS: LevelId[] = DEEP_LEVELS;
/** The switch of the kept rides: set, the sampled levels are ridden by a knight kept alive too. The tool that makes the lists rides them always. */
const KEPT_SWITCH = 'SOUND_KEPT';
const KEPT: boolean = process.env[KEPT_SWITCH] !== undefined || process.env.SOUND_DEAF_WRITE !== undefined;
/**
 * THE OTHER KEPT RIDES (the map's row O362, what stood open of it after SOUND 41: the levels the kept rides do
 * not ride are heard only as far as a rider lives, and on most of them he falls early: the report's SOUND 41
 * says how early).
 */
// PICK (the plan names no rider and no levels for the sound's rides, as at KEPT_WAYS and DEEP_LEVELS): every
// level the kept rides do not ride, the first of each land and the others, is ridden once by a knight kept
// alive, by KEPT_WAYS, for its whole length, ONLY UNDER A SWITCH of its own. They are more than twice the kept
// rides (STATED from those: about two minutes of one core a ride), so no other switch, `npm test` or the gate
// rides them until the lead gives them time. With KEPT_LEVELS they are every level of the data. To undo or to
// move them under the kept rides' switch: these lines alone.
const KEPT_REST_LEVELS: LevelId[] = [...FIRST_LEVELS, ...REST_LEVELS];
/** The switch of the other kept rides: set, every level the kept rides do not ride is ridden by a knight kept alive too. The tool that makes the lists rides them always. */
const KEPT_REST_SWITCH = 'SOUND_REST_KEPT';
const KEPT_REST: boolean = process.env[KEPT_REST_SWITCH] !== undefined || process.env.SOUND_DEAF_WRITE !== undefined;
/** The levels a knight kept alive rides in this run, by the switches set. */
const KEPT_RIDDEN: LevelId[] = [...(KEPT ? KEPT_LEVELS : []), ...(KEPT_REST ? KEPT_REST_LEVELS : [])];
/**
 * THE OTHER SEEDS (the map's row O362, its last part: "a second seed"; this file's head, WHAT THE LISTS DO NOT
 * HOLD: a word sent only on a seed that is not the bed's first).
 *
 * PICK (the plan names no seed for the sound's rides; tests/sim/integration/bed.ts, BED_SEEDS, is the list of
 * seeds the rules' own bed rides): every other seed of the bed. Two things are picked with it, each a line
 * here to undo:
 *  - SEED_SWITCH: a switch of their own. They double every ride of a knight who may fall, and the lead ruled
 *    `npm test` for the first levels on one seed and the gate's time for the deep rides alone (mails of Dec 5,
 *    2026, 2:48 AM and 3:19 AM MT). The switch rides the levels the run's other switches ride: the first
 *    levels alone, the sampled levels with SOUND_DEEP=1 beside it, the others with SOUND_REST=1;
 *  - the knight who may fall alone. A kept ride is the longest of this file, and every level's kept ride on
 *    a second seed would double the longest switch; under this switch the kept rides stay on the bed's first
 *    seed (they have switches of the seeds of their own, KEPT_SEED_SWITCH and KEPT_AWAY_SEED_SWITCH below).
 */
const OTHER_SEEDS: readonly number[] = BED_SEEDS.filter((seed) => seed !== BED_SEEDS[0]);
/** The switch of the other seeds: set, every ride of a knight who may fall is ridden on them too. The tool that makes the lists rides them always. */
const SEED_SWITCH = 'SOUND_SEED';
const SEED: boolean = process.env[SEED_SWITCH] !== undefined || process.env.SOUND_DEAF_WRITE !== undefined;
/**
 * A SEED THAT IS NONE OF THE BED'S (the map's row O362, what SOUND 46 left open of it: "a seed that is none of
 * the bed's"; this file's head, WHAT THE LISTS DO NOT HOLD: a word sent only on such a seed).
 */
// PICK (the plan names no seed for the sound's rides, as at OTHER_SEEDS; the rule of the build: no number is
// typed by hand): this file types no seed. Who runs it names them in OWN_SEED_SWITCH, whole numbers with a
// comma between, and each is ridden as another seed of the bed is. Three things are picked with it, each a
// line here to undo:
//  - a name that is no whole number from nought up, or that is a seed of the bed, or that is named twice, is
//    a fault of the run and fails a test of its own: it is not dropped in silence, and it is not ridden;
//  - `npm test` and the gate name none, so they ride none: a word sent only on such a seed is found at a rev
//    of the sounds that names one and says which;
//  - the tool that makes the lists rides them only where they are named beside it: it cannot ride a seed no
//    one has named.
const OWN_SEED_SWITCH = 'SOUND_SEED_OF';
const OWN_NAMED: readonly string[] = (process.env[OWN_SEED_SWITCH] ?? '').split(',').map((name) => name.trim()).filter((name) => name !== '');
/** Why a name of OWN_SEED_SWITCH cannot be ridden, or null where it can. */
const ownFault = (name: string, at: number): string | null =>
  !/^\d+$/.test(name) || !Number.isSafeInteger(Number(name)) ? 'no whole number from nought up that the rules can take as a seed'
    : (BED_SEEDS as readonly number[]).includes(Number(name)) ? 'a seed of the bed: its switch is ' + SEED_SWITCH
      : OWN_NAMED.findIndex((other) => Number(other) === Number(name)) !== at ? 'named twice' : null;
const OWN_SEEDS: readonly number[] = OWN_NAMED.filter((name, at) => ownFault(name, at) === null).map(Number);
/** The seeds a knight who may fall rides in this run, by the switches. */
const SEEDS: readonly number[] = [BED_SEEDS[0], ...(SEED ? OTHER_SEEDS : []), ...OWN_SEEDS];
/**
 * THE KEPT RIDES ON THE OTHER SEEDS (the map's row O362, what SOUND 46 left open of it: "a kept ride on a second
 * seed"; OTHER_SEEDS above kept them on the bed's first).
 */
// PICK (the plan names no seed and no rider for the sound's rides, as at OTHER_SEEDS and KEPT_WAYS): every ride
// of a knight kept alive by KEPT_WAYS that the run's kept switches ride (KEPT_RIDDEN) is ridden once more on
// every other seed of the bed, and on every seed the run names, ONLY UNDER A SWITCH of its own: they double
// the longest rides of this file. Set with no switch of the kept rides beside it, it has nothing to ride and
// a test says so. It rides none of the away rider's kept rides: they have a switch of the seeds of their own
// (KEPT_AWAY_SEED_SWITCH below). To undo or to widen: these lines.
const KEPT_SEED_SWITCH = 'SOUND_KEPT_SEED';
const KEPT_SEED: boolean = process.env[KEPT_SEED_SWITCH] !== undefined || process.env.SOUND_DEAF_WRITE !== undefined;
/** The seeds a knight kept alive rides in this run, by the switches. */
const KEPT_SEEDS: readonly number[] = [BED_SEEDS[0], ...(KEPT_SEED ? [...OTHER_SEEDS, ...OWN_SEEDS] : [])];
/**
 * THE AWAY RIDER, KEPT (the map's row O362, its last part: "the rider who keeps away, kept alive"; KEPT_WAYS
 * above states of a probe that he sent no strange word the other did not: this holds it by a ride).
 */
// PICK (the plan names no rider and no levels for the sound's rides, as at KEPT_WAYS and DEEP_LEVELS): the
// levels the review samples, by every way that KEPT_WAYS is not, kept alive, for their whole length, on the
// bed's first seed, ONLY UNDER A SWITCH of its own: they are as long as the kept rides (STATED from those:
// about two minutes of one core a ride), and the other levels the same way would be more than twice that
// again. To undo or to widen: these lines alone.
const KEPT_AWAY_WAYS: readonly Way[] = WAYS.filter((way) => !KEPT_WAYS.includes(way));
const KEPT_AWAY_LEVELS: LevelId[] = KEPT_LEVELS;
/** The switch of the away rider's kept rides: set, the sampled levels are ridden by him kept alive too. The tool that makes the lists rides them always. */
const KEPT_AWAY_SWITCH = 'SOUND_KEPT_AWAY';
const KEPT_AWAY: boolean = process.env[KEPT_AWAY_SWITCH] !== undefined || process.env.SOUND_DEAF_WRITE !== undefined;
/**
 * THE AWAY RIDER, KEPT, ON THE OTHER LEVELS (the map's row O362, what SOUND 46 left open of it: "the away rider
 * kept alive on the 56 levels the review does not sample").
 */
// PICK (the plan names no rider and no levels for the sound's rides, as at KEPT_AWAY_LEVELS): every level his
// kept rides do not ride, which are the other kept rides' levels (KEPT_REST_LEVELS: the first of each land and
// the levels the review does not sample), the same way, on the bed's first seed, ONLY UNDER A SWITCH of its
// own: they are more than twice his kept rides. With KEPT_AWAY_LEVELS they are every level of the data. To
// undo or to move them under his other switch: these lines alone.
const KEPT_REST_AWAY_LEVELS: LevelId[] = KEPT_REST_LEVELS;
/** The switch of the away rider's other kept rides: set, every level his kept rides do not ride is ridden by him kept alive too. The tool that makes the lists rides them always. */
const KEPT_REST_AWAY_SWITCH = 'SOUND_REST_KEPT_AWAY';
const KEPT_REST_AWAY: boolean = process.env[KEPT_REST_AWAY_SWITCH] !== undefined || process.env.SOUND_DEAF_WRITE !== undefined;
const KEPT_AWAY_RIDDEN: LevelId[] = [...(KEPT_AWAY ? KEPT_AWAY_LEVELS : []), ...(KEPT_REST_AWAY ? KEPT_REST_AWAY_LEVELS : [])];
/**
 * THE AWAY RIDER, KEPT, ON THE OTHER SEEDS (the map's row O362, its part f.: "the away rider's kept rides on a
 * second seed not built"; KEPT_SEED_SWITCH above left his kept rides on the bed's first seed).
 */
// PICK (the plan names no seed and no rider for the sound's rides, as at OTHER_SEEDS and KEPT_AWAY_LEVELS; the
// lead's ruling of Dec 13, 2026, 12:37 AM MT, on a seat's own pick inside its own piece): every ride of the away
// rider kept alive that the run's own switches ride (KEPT_AWAY_RIDDEN) is ridden once more on every other seed
// of the bed, and on every seed the run names, ONLY UNDER A SWITCH of its own, as the nearest rider's are under
// KEPT_SEED_SWITCH: they double his kept rides. Three things are picked with it, each a line here to undo:
//  - a switch of its own and not KEPT_SEED_SWITCH: a run that sets that one beside a switch of his kept rides
//    rides what it rode before this one was built. To undo: KEPT_SEED in the place of KEPT_AWAY_SEED below;
//  - set with no switch of his kept rides beside it, it has nothing to ride and a test says so;
//  - the tool that makes the lists rides them, as it rides every other switch of this file: a word a run adds
//    under this switch is not dropped at the tool's next making. To undo: the words after || in its line.
//    THE COST IS THE TOOL'S (the lead's cm258 of Dec 13, 2026, 1:38 AM MT, by which this stands as a working
//    pick): SOUND_DEAF_WRITE=1 rides, at each making of the lists, one ride more for each kept ride of his on
//    the first seed and each other seed of the bed, every level of the data: by the lists' lengths on that day
//    80 rides more, each about two minutes of one core (STATED from the kept rides, not measured), so about 160
//    minutes more. `npm test` and the gate do not set it. The tool is run only on a seat K1 names (cm258).
const KEPT_AWAY_SEED_SWITCH = 'SOUND_KEPT_AWAY_SEED';
const KEPT_AWAY_SEED: boolean = process.env[KEPT_AWAY_SEED_SWITCH] !== undefined || process.env.SOUND_DEAF_WRITE !== undefined;
/** The seeds the away rider kept alive rides in this run, by the switches. */
const KEPT_AWAY_SEEDS: readonly number[] = [BED_SEEDS[0], ...(KEPT_AWAY_SEED ? [...OTHER_SEEDS, ...OWN_SEEDS] : [])];
/** The route of a run that ends by the knight's fall, in the contract's word. */
const FALL: EndRoute = 'death';
/** The rides of this run, by the switches set, in their order: none is ridden here, each by a test of its own below. */
const PLANS: readonly Plan[] = [
  ...SEEDS.flatMap((seed) => RIDDEN.flatMap((level) => WAYS.map((way) => ({ level, way, kept: false, seed })))),
  ...KEPT_SEEDS.flatMap((seed) => KEPT_RIDDEN.flatMap((level) => KEPT_WAYS.map((way) => ({ level, way, kept: true, seed })))),
  ...KEPT_AWAY_SEEDS.flatMap((seed) => KEPT_AWAY_RIDDEN.flatMap((level) => KEPT_AWAY_WAYS.map((way) => ({ level, way, kept: true, seed })))),
];
/** Every level of the data, and the last level of each land, by the data. */
const EVERY_LEVEL: LevelId[] = levels.flatMap((land) => land.levels.map((row) => levelId({ land: land.number, level: row.level })));
const LAST_LEVELS: LevelId[] = levels.map((land) => levelId({ land: land.number, level: land.levels[land.levels.length - 1]!.level }));
/**
 * The limit of a ride's own test, in milliseconds (tests/sound/limits.ts): a ride of a knight who may fall the
 * sound's; a ride of a knight kept alive one of the two ruled for them, the longer on a land's last level.
 */
// PICK (the lead's ruling names "the tenth levels"; game-plan/GAME-PLAN-systems.md l.50: "8 lands of 10 levels
// each"): read as the last level of each land by the data, so that no level's number is typed here. To undo:
// LAST_LEVELS alone.
const limitOf = (plan: Pick<Plan, 'level' | 'kept'>): number =>
  !plan.kept ? SOUND_TEST_LIMIT_MS : LAST_LEVELS.includes(plan.level) ? SOUND_KEPT_LAST_LIMIT_MS : SOUND_KEPT_LIMIT_MS;
/** The rides ridden so far, in the plans' order: each is put here by its own test. */
const ridden: LandRide[] = [];
/** The rides, all of them: asked for by a test that stands after the rides' own. */
function rides(): readonly LandRide[] {
  if (ridden.length !== PLANS.length) throw new Error(`${ridden.length} of ${PLANS.length} rides are ridden: a ride's own test failed or was not run. Run tests/sound/deaf.test.ts whole, not one test by its name.`);
  return ridden;
}
/** What is made once of all the rides, when a test first asks for it. */
function once<T>(make: () => T): () => T {
  let made: { it: T } | null = null;
  return () => (made ??= { it: make() }).it;
}
/** A ride's name in a line: its level, its way, kept or not, and its seed where it is not the bed's first. */
const nameOf = (ride: Plan): string => `${ride.level} ${ride.way}${ride.kept ? ', kept alive' : ''}${ride.seed === BED_SEEDS[0] ? '' : `, seed ${ride.seed}`}`;

// PICK (the plan names no seed, no rider and no level for the sound's rides, as at OTHER_SEEDS, KEPT_WAYS and
// DEEP_LEVELS, and so no proof of a count of them: game-plan/sound/cues.tsv and game-plan/sound/coverage.tsv
// hold the word seed in the takes' and the members' own words alone, in no line of a ride; floor reader 9's
// read of Dec 13, 2026, 2:18 AM MT: the clauses that count the rides rode green and had no red and no
// control): the clauses that read of a ride only its name stand in ONE function of a list of names. It is
// asked of the rides after they rode, by the three tests that held those clauses, and with no ride of the plan
// and of lists made from the plan with one fault each (the test "red control: a ride left out ..." among the
// rides' own). To undo: the clauses back in their three tests, and that control out.
type Clause = 'rides' | 'kept' | 'may' | 'keptSeeds' | 'awaySeeds' | 'sum' | 'away' | 'once' | 'unnamed' | 'perSeed';
interface CountFault { clause: Clause; line: string }
/** The clauses of `countFaults`, by the test that asks each of the rides. */
const PLAN_CLAUSES: readonly Clause[] = ['rides', 'kept'];
const SEED_CLAUSES: readonly Clause[] = ['may', 'keptSeeds', 'awaySeeds', 'sum'];
const AWAY_CLAUSES: readonly Clause[] = ['away', 'once', 'unnamed', 'perSeed'];
/** What a list of rides holds otherwise than the run's switches name, each fault with its clause: none where it is the plan's. */
function countFaults(list: readonly Plan[]): CountFault[] {
  const faults: CountFault[] = [];
  const count = (clause: Clause, what: string, got: number, want: number): void => { if (got !== want) faults.push({ clause, line: `${what}: ${got}, not ${want}` }); };
  const own = `${OWN_SEED_SWITCH} names ${OWN_SEEDS.length}`;
  count('rides', 'the rides', list.length, RIDDEN.length * WAYS.length * SEEDS.length + KEPT_RIDDEN.length * KEPT_WAYS.length * KEPT_SEEDS.length + KEPT_AWAY_RIDDEN.length * KEPT_AWAY_WAYS.length * KEPT_AWAY_SEEDS.length);
  count('kept', 'the rides of a knight kept alive', list.filter((ride) => ride.kept).length, KEPT_RIDDEN.length * KEPT_WAYS.length * KEPT_SEEDS.length + KEPT_AWAY_RIDDEN.length * KEPT_AWAY_WAYS.length * KEPT_AWAY_SEEDS.length);
  const beyond = list.filter((ride) => ride.seed !== BED_SEEDS[0]);
  const may = beyond.filter((ride) => !ride.kept);
  const kept = beyond.filter((ride) => ride.kept && KEPT_WAYS.includes(ride.way));
  const keptAway = beyond.filter((ride) => ride.kept && KEPT_AWAY_WAYS.includes(ride.way));
  count('may', `the rides of a knight who may fall beyond the bed's first seed (${SEED_SWITCH} ${SEED ? 'set' : 'not set'}, ${own})`, may.length, RIDDEN.length * WAYS.length * (SEEDS.length - 1));
  count('keptSeeds', `the kept rides beyond the bed's first seed (${KEPT_SEED_SWITCH} ${KEPT_SEED ? 'set' : 'not set'}, ${own})`, kept.length, KEPT_RIDDEN.length * KEPT_WAYS.length * (KEPT_SEEDS.length - 1));
  // The away rider's kept rides stay on the bed's first seed unless his own switch of the seeds is set.
  count('awaySeeds', `the away rider's kept rides beyond the bed's first seed (${KEPT_AWAY_SEED_SWITCH} ${KEPT_AWAY_SEED ? 'set' : 'not set'}, ${own})`, keptAway.length, KEPT_AWAY_RIDDEN.length * KEPT_AWAY_WAYS.length * (KEPT_AWAY_SEEDS.length - 1));
  count('sum', 'the rides beyond the bed\'s first seed that are one of the three riders\'', may.length + kept.length + keptAway.length, beyond.length);
  const away = list.filter((ride) => ride.kept && KEPT_AWAY_WAYS.includes(ride.way));
  count('away', `the away rider's kept rides (${KEPT_AWAY_SWITCH} ${KEPT_AWAY ? 'set' : 'not set'}, ${KEPT_REST_AWAY_SWITCH} ${KEPT_REST_AWAY ? 'set' : 'not set'})`, away.length, ((KEPT_AWAY ? KEPT_AWAY_LEVELS.length : 0) + (KEPT_REST_AWAY ? KEPT_REST_AWAY_LEVELS.length : 0)) * KEPT_AWAY_WAYS.length * KEPT_AWAY_SEEDS.length);
  count('once', 'the names of the away rider\'s kept rides, each once', new Set(away.map(nameOf)).size, away.length);
  // On the bed's first seed alone unless his switch of the seeds is set, and on no seed his switches do not name.
  for (const ride of away) if (!KEPT_AWAY_SEEDS.includes(ride.seed)) faults.push({ clause: 'unnamed', line: `${nameOf(ride)}: a kept ride of the away rider on a seed his switches do not name` });
  for (const seed of KEPT_AWAY_SEEDS) count('perSeed', `the away rider's kept rides on the seed ${seed}`, away.filter((ride) => ride.seed === seed).length, KEPT_AWAY_RIDDEN.length * KEPT_AWAY_WAYS.length);
  return faults;
}
/** The faults of some clauses of `countFaults`, in lines. */
const faultsOf = (list: readonly Plan[], clauses: readonly Clause[]): string[] => countFaults(list).filter((fault) => clauses.includes(fault.clause)).map((fault) => fault.line);

/** Every kind of signal the rides sent, once. */
const sentKinds = once((): Signal[] => [...new Map(rides().flatMap((ride) => ride.kinds).map((signal) => [kindOf(signal), signal])).values()]);

/** What a table makes of the signals: the deaf kinds, and the lines of their strange words, in the order of the triggers' list. */
function hearing(table: Lines, signals: readonly Signal[]): { deaf: Signal[]; strange: string[] } {
  const fitting = readerOf(table, 'The sound');
  const named = new Set<string>(Object.values(table).flatMap((pairs) => pairs.flatMap((pair) => pair.key.split(KEY_JOIN))));
  const deaf = signals.filter((signal) => fitting(signal).length === 0);
  const strange = new Set<string>();
  for (const signal of deaf) signal.key.split(KEY_JOIN).forEach((word, part) => { if (!named.has(word)) strange.add(lineOf(signal.trigger, part, word)); });
  const order = (line: string) => TRIGGER_NAMES.indexOf(line.split(' ')[0] as (typeof TRIGGER_NAMES)[number]);
  return { deaf, strange: [...strange].sort((a, b) => order(a) - order(b) || (a < b ? -1 : a > b ? 1 : 0)) };
}

const heard = once(() => hearing(TABLE, sentKinds()));

/**
 * The closed lists of the contract whose words the sound puts in a key (src/sim/contract/events.ts), each with
 * its trigger and the sound's own word for the part of the key that holds it (src/sound/triggers.ts).
 */
const CONTRACT_WORDS: readonly { trigger: TriggerName; part: string; words: readonly string[] }[] = [
  { trigger: 'attackBeat', part: 'beat', words: ATTACK_BEATS },
  { trigger: 'enemyBeat', part: 'beat', words: ENEMY_BEATS },
  { trigger: 'statusLaid', part: 'status', words: LAID_STATUSES },
];
/** The place in a trigger's key of the part a list fills. */
const partOf = (trigger: TriggerName, part: string): number => TRIGGERS[trigger].key.split(KEY_JOIN).indexOf(part);
/** The words of the contract's lists that a table names nowhere, as lines of the list: found with no ride. */
function unnamedWords(table: Lines): string[] {
  const named = new Set<string>(Object.values(table).flatMap((pairs) => pairs.flatMap((pair) => pair.key.split(KEY_JOIN))));
  return CONTRACT_WORDS.flatMap(({ trigger, part, words }) => words.filter((word) => !named.has(word)).map((word) => lineOf(trigger, partOf(trigger, part), word)));
}
/** The lines of the list in its order: the triggers' order, then the line's own. */
function inOrder(lines: readonly string[]): string[] {
  const order = (line: string) => TRIGGER_NAMES.indexOf(line.split(' ')[0] as TriggerName);
  return [...new Set(lines)].sort((a, b) => order(a) - order(b) || (a < b ? -1 : a > b ? 1 : 0));
}
/** The strange words of today: those of the rides and the contract's words no line names. */
const strangeNow = once((): string[] => inOrder([...heard().strange, ...unnamedWords(TABLE)]));

/** The name a card's beat carries: a kit card's name, else the heading up to its first comma without a lord's code (tests/sound/pairing.test.ts). */
const nameOfCard = (heading: string): string => (kitCards as Record<string, { name: string }>)[heading]?.name ?? heading.split(',')[0]!.replace(/^[A-Z]+\d+\. /, '').trim();
const beatNames = new Set<string>([...Object.values(pairing), ...Object.values(eliteLines)].flatMap((pairs) => pairs.filter((pair) => pair.trigger === 'attackBeat').map((pair) => pair.key.split(KEY_JOIN)[1]!)));
const allCards: string[] = attackCards.cards.map((card) => card.card);
/** The cards no line of an attack's beat names, in the data's order. */
const unnamedCards: string[] = allCards.filter((heading) => !beatNames.has(nameOfCard(heading)));

interface Lists { words: string[]; cards: string[] }
const readLists = (): Lists => (existsSync(DEAF_FILE) ? (JSON.parse(readFileSync(DEAF_FILE, 'utf8')) as Lists) : { words: [], cards: [] });

// PICK (the plan names no list of what the sound does not name and no way to make one: game-plan/sound/cues.tsv
// names what sounds, row by row, and nothing of what does not; the lists are the map's row O362, as the head
// of this file says): beside the tool that rides every switch and only lowers the lists, a run may add its own
// find to them under a switch of its own, riding what its other switches ride. Why: the tool's whole ride is every ride of this file, hours of one machine (SOUND
// 50 measured three of its parts at 38, 101 and 68 minutes), and a word one run found needs that run alone.
// What it does not do: it drops no line (a line no ride sends today stays until the tool runs whole), and it is
// not set by `npm test`, by the gate or by the tool. To undo: these lines and the test under the switch.
const DEAF_ADD_SWITCH = 'SOUND_DEAF_ADD';
const DEAF_ADD: boolean = process.env[DEAF_ADD_SWITCH] !== undefined;
/** The lists with a run's find added: every line they held, and the lines of today they did not, in the tool's order. */
function added(old: Lists, now: Lists): Lists {
  const cards = [...old.cards, ...now.cards.filter((card) => !old.cards.includes(card))];
  return { words: inOrder([...old.words, ...now.words]), cards: [...allCards.filter((card) => cards.includes(card)), ...cards.filter((card) => !allCards.includes(card))] };
}

describe('the rides, each a test of its own (the map\'s row O1556)', () => {
  // HIS RULING (the lead's mail of Dec 6, 2026, 6:54 PM MT): "each ride of the deaf list a test of its own under
  // SOUND_TEST_LIMIT_MS, nothing ridden at the read".
  it('nothing is ridden where the file is read: no ride stands outside a test and its named limit', () => {
    expect(rodeAtRead, `${rodeAtRead} rides were ridden before the first test of the file began, under no test's limit of time`).toBe(0);
    expect(PLANS.length).toBeGreaterThan(0);
    expect(new Set(PLANS.map(nameOf)).size, 'two rides of one name').toBe(PLANS.length);
  });

  it('a ride of a knight kept alive has a named limit of its own, a land\'s last level the longer, and a ride of a knight who may fall the sound\'s', () => {
    // HIS RULING (the lead's mail of Dec 6, 2026, 8:51 PM MT; tests/sound/limits.ts). Held with no ride, on every
    // level of the data: the kept rides ride only under their switches.
    expect(SOUND_KEPT_LIMIT_MS).toBeGreaterThan(SOUND_TEST_LIMIT_MS);
    expect(SOUND_KEPT_LAST_LIMIT_MS).toBeGreaterThan(SOUND_KEPT_LIMIT_MS);
    expect(LAST_LEVELS.length).toBe(levels.length);
    expect(LAST_LEVELS.filter((level) => !EVERY_LEVEL.includes(level) || FIRST_LEVELS.includes(level))).toEqual([]);
    const faults: string[] = [];
    for (const level of EVERY_LEVEL) {
      const may = limitOf({ level, kept: false });
      if (may !== SOUND_TEST_LIMIT_MS) faults.push(`${level}, a knight who may fall: ${may} ms, not the sound's ${SOUND_TEST_LIMIT_MS}`);
      const want = LAST_LEVELS.includes(level) ? SOUND_KEPT_LAST_LIMIT_MS : SOUND_KEPT_LIMIT_MS;
      const kept = limitOf({ level, kept: true });
      if (kept !== want) faults.push(`${level}, kept alive: ${kept} ms, not ${want}`);
    }
    expect(faults, `rides whose test has not the limit ruled for it:\n${faults.join('\n')}\n`).toEqual([]);
  });

  it('the plan holds the away rider\'s kept rides on every seed his switches name, each once: on the bed\'s first alone unless his switch of the seeds is set', () => {
    // Held with no ride, by the plan alone (the map's row O362, its part f.): what the run's switches name is
    // what the plan rides. The bed's seeds in their order, then the run's.
    const seeds: readonly number[] = KEPT_AWAY_SEED ? [...BED_SEEDS, ...OWN_SEEDS] : [BED_SEEDS[0]];
    const want = seeds.flatMap((seed) => KEPT_AWAY_RIDDEN.flatMap((level) => KEPT_AWAY_WAYS.map((way) => nameOf({ level, way, kept: true, seed }))));
    const away = PLANS.filter((plan) => plan.kept && KEPT_AWAY_WAYS.includes(plan.way)).map(nameOf);
    expect(new Set(want).size).toBe(want.length);
    expect(away, `${KEPT_AWAY_SEED_SWITCH} ${KEPT_AWAY_SEED ? 'set' : 'not set'}, ${OWN_SEED_SWITCH} names ${OWN_SEEDS.length}: the away rider's kept rides of the plan`).toEqual(want);
    // His switch of the seeds with no kept ride of his to double rides nothing: said, not passed over.
    if (KEPT_AWAY_SEED) expect(KEPT_AWAY_RIDDEN.length, `${KEPT_AWAY_SEED_SWITCH} is set with neither ${KEPT_AWAY_SWITCH} nor ${KEPT_REST_AWAY_SWITCH} beside it: no kept ride of the away rider to ride on another seed`).toBeGreaterThan(0);
  });

  it('red control: a ride left out, a ride more of each rider beyond the first seed, a seed and a way that are no rider\'s and a kept ride of the away rider twice are each found by their clauses, with no ride, and the tests after the rides ask every clause', () => {
    // PICK (as at `countFaults`): held with no ride, in every run, as the file's other red controls are. Each
    // list is the plan's with ONE fault, each ride of it made of the file's own lists: no level, no way and no
    // seed is typed here. It shows that the clauses bite; that the rides ridden are the plan's is the test
    // "every ride of the plan was ridden by its own test" below.
    const bitten = new Set<Clause>();
    const hit = (list: readonly Plan[]): Clause[] => {
      const found = [...new Set(countFaults(list).map((fault) => fault.clause))];
      for (const clause of found) bitten.add(clause);
      return found;
    };
    expect(countFaults(PLANS).map((fault) => fault.line), 'the plan itself').toEqual([]);
    // A ride left out: the plan's first, a knight's who may fall on the bed's first seed.
    expect(hit(PLANS.filter((plan) => plan !== PLANS[0]))).toEqual(['rides']);
    expect(OTHER_SEEDS.length, 'the bed has one seed alone: no second seed to make a ride on').toBeGreaterThan(0);
    const far = OTHER_SEEDS[0]!;
    // A ride more beyond the bed's first seed, of each rider.
    expect(hit([...PLANS, { level: RIDDEN[0]!, way: WAYS[0]!, kept: false, seed: far }])).toEqual(['rides', 'may']);
    expect(hit([...PLANS, { level: KEPT_LEVELS[0]!, way: KEPT_WAYS[0]!, kept: true, seed: far }])).toEqual(['rides', 'kept', 'keptSeeds']);
    // The away rider's: where his switch of the seeds is not set that seed is none his switches name; where it
    // is set and the ride is the plan's, it is a ride twice.
    const his: Plan = { level: KEPT_AWAY_LEVELS[0]!, way: KEPT_AWAY_WAYS[0]!, kept: true, seed: far };
    const twice = PLANS.some((plan) => nameOf(plan) === nameOf(his));
    expect(hit([...PLANS, his])).toEqual(['rides', 'kept', 'awaySeeds', 'away', ...(twice ? ['once'] : []), KEPT_AWAY_SEED ? 'perSeed' : 'unnamed']);
    // His on a seed that is none of the bed's and none the run names (a number made of the bed's seeds, summed):
    // a seed his switches do not name, whatever they are.
    const noSeed = OTHER_SEEDS.reduce((sum, seed) => sum + seed, BED_SEEDS[0]);
    expect([...BED_SEEDS, ...OWN_SEEDS], 'the made number is a seed').not.toContain(noSeed);
    expect(hit([...PLANS, { ...his, seed: noSeed }])).toEqual(['rides', 'kept', 'awaySeeds', 'away', 'unnamed']);
    // A kept ride beyond the first seed whose way is no rider's (a word made of the ways' names, run together)
    // is among the rides beyond and is none of the three riders'.
    const noWay = WAYS.join('') as Way;
    expect(WAYS, 'the made word is a way').not.toContain(noWay);
    expect(hit([...PLANS, { level: RIDDEN[0]!, way: noWay, kept: true, seed: far }])).toEqual(['rides', 'kept', 'sum']);
    // A kept ride of the away rider on the bed's first seed, twice: not once, whatever the switches.
    const near: Plan = { ...his, seed: BED_SEEDS[0] };
    expect(hit([...PLANS, near, near])).toEqual(['rides', 'kept', 'away', 'once', 'perSeed']);
    // The asking: the three tests after the rides ask, between them, every clause that bit above, each once.
    expect([...PLAN_CLAUSES, ...SEED_CLAUSES, ...AWAY_CLAUSES].sort()).toEqual([...bitten].sort());
  });

  const fitting = readerOf(TABLE, 'The sound');
  for (const plan of PLANS) {
    it(`rides ${nameOf(plan)}, and the sound hears some of the ride and not all`, ({ task }) => {
      // The limit this test stands under is the one ruled for its ride, and no other.
      expect(task.timeout, `${nameOf(plan)}: the limit of its test`).toBe(limitOf(plan));
      const ride = landRide(plan.level, plan.way, plan.kept, plan.seed);
      ridden.push(ride);
      const deaf = ride.kinds.filter((signal) => fitting(signal).length === 0).length;
      console.log(`sound deaf, ${nameOf(ride)}: ${ride.ticks} of ${ride.cap} ticks, end ${ride.end ?? 'none: the level\'s length'}; ${ride.sent} signals of ${ride.kinds.length} kinds, ${deaf} kinds deaf`);
      expect(ride.ticks, nameOf(ride)).toBeGreaterThan(0);
      // A kept knight does not fall: his ride ends by the level's own end or rides its whole length.
      if (ride.kept) {
        expect(ride.end, `${nameOf(ride)}: a knight kept alive fell`).not.toBe(FALL);
        if (ride.end === null) expect(ride.ticks, nameOf(ride)).toBe(ride.cap);
      }
      expect(ride.kinds.length - deaf, `${nameOf(ride)}: no signal of the ride is heard`).toBeGreaterThan(0);
      expect(deaf, `${nameOf(ride)}: every signal of the ride is heard, so the ride proves nothing here`).toBeGreaterThan(0);
    }, limitOf(plan));
  }

  it('every ride of the plan was ridden by its own test, in the plan\'s order, and none beside them', () => {
    expect(rides().map(nameOf)).toEqual(PLANS.map(nameOf));
    expect(rode, 'rides ridden by this file, outside the plan\'s').toBe(PLANS.length);
  });
});

describe('the first level of every land, and under the switch the levels the plan\'s review samples, ridden and heard', () => {
  it('plans the first level of each land of the data both ways, the sampled levels too under the switch, and the kept rides under theirs', () => {
    expect(FIRST_LEVELS.length).toBe(levels.length);
    expect(new Set(FIRST_LEVELS).size).toBe(levels.length);
    expect(DEEP_LEVELS.length).toBe(levels.length * views.landRuleTargets.review.sampleLevels.levels.length);
    expect(new Set([...FIRST_LEVELS, ...DEEP_LEVELS]).size).toBe(FIRST_LEVELS.length + DEEP_LEVELS.length);
    expect(RIDDEN.length, `${DEEP_SWITCH} ${DEEP ? 'set' : 'not set'}, ${REST_SWITCH} ${REST ? 'set' : 'not set'}`).toBe(FIRST_LEVELS.length + (DEEP ? DEEP_LEVELS.length : 0) + (REST ? REST_LEVELS.length : 0));
    for (const level of DEEP_LEVELS) expect(() => data.level(level), level).not.toThrow();
    expect(KEPT_WAYS.length).toBeGreaterThan(0);
    expect(KEPT_RIDDEN.length, `${KEPT_SWITCH} ${KEPT ? 'set' : 'not set'}, ${KEPT_REST_SWITCH} ${KEPT_REST ? 'set' : 'not set'}`).toBe((KEPT ? KEPT_LEVELS.length : 0) + (KEPT_REST ? KEPT_REST_LEVELS.length : 0));
    // The counts of the rides ridden (`countFaults`, whose teeth its red control shows with no ride).
    expect(faultsOf(rides(), PLAN_CLAUSES)).toEqual([]);
  });

  it('no end of a loop finds it not sounding and is followed by its start on that tick, on any ride (tests/sound/undone.ts)', () => {
    const faults = rides().flatMap((ride) => ride.undone.map((fault) => undoneLine(nameOf(ride), fault)));
    expect(faults, faults.join('\n')).toEqual([]);
  });

  it('the three lists of levels are every level of the data, none twice: no level is left that no switch rides', () => {
    const every: LevelId[] = levels.flatMap((land) => land.levels.map((row) => levelId({ land: land.number, level: row.level })));
    const listed = [...FIRST_LEVELS, ...DEEP_LEVELS, ...REST_LEVELS];
    expect(new Set(listed).size).toBe(listed.length);
    expect([...listed].sort()).toEqual([...every].sort());
    for (const level of REST_LEVELS) expect(() => data.level(level), level).not.toThrow();
    console.log(`sound deaf, the levels: ${FIRST_LEVELS.length} first, ${DEEP_LEVELS.length} the review samples (${DEEP_SWITCH}=1), ${REST_LEVELS.length} others (${REST_SWITCH}=1), of ${every.length} levels of the data`);
  });

  it('the two lists of the kept rides are every level of the data, none twice: no level is left that no knight kept alive rides to its end', () => {
    const every: LevelId[] = levels.flatMap((land) => land.levels.map((row) => levelId({ land: land.number, level: row.level })));
    const listed = [...KEPT_LEVELS, ...KEPT_REST_LEVELS];
    expect(new Set(listed).size).toBe(listed.length);
    expect([...listed].sort()).toEqual([...every].sort());
    console.log(`sound deaf, the kept rides' levels: ${KEPT_LEVELS.length} the review samples (${KEPT_SWITCH}=1), ${KEPT_REST_LEVELS.length} others, the first of each land among them (${KEPT_REST_SWITCH}=1), of ${every.length} levels of the data`);
  });

  it('the bed has a seed beyond its first: under its switch every ride of a knight who may fall is ridden on it too, under theirs the kept rides, and each is another ride', () => {
    expect(OTHER_SEEDS.length, 'the bed has one seed alone: no second seed to ride').toBeGreaterThan(0);
    expect(new Set(BED_SEEDS).size).toBe(BED_SEEDS.length);
    const beyond = rides().filter((ride) => ride.seed !== BED_SEEDS[0]);
    const may = beyond.filter((ride) => !ride.kept);
    const kept = beyond.filter((ride) => ride.kept && KEPT_WAYS.includes(ride.way));
    const keptAway = beyond.filter((ride) => ride.kept && KEPT_AWAY_WAYS.includes(ride.way));
    // The rides beyond the bed's first seed are what the switches of the seeds name, the away rider's kept
    // rides among them under his own alone (`countFaults`).
    expect(faultsOf(rides(), SEED_CLAUSES)).toEqual([]);
    // The kept rides' switch of the seeds with no kept ride to double rides nothing: said, not passed over.
    if (KEPT_SEED) expect(KEPT_RIDDEN.length, `${KEPT_SEED_SWITCH} is set with neither ${KEPT_SWITCH} nor ${KEPT_REST_SWITCH} beside it: no kept ride to ride on another seed`).toBeGreaterThan(0);
    if (beyond.length === 0) return;
    // A seed that moved nothing would be the first seed's ride under another name: each level's rides on it
    // differ from the first seed's in what they sent, on one way at the least.
    const first = rides().filter((ride) => ride.seed === BED_SEEDS[0]);
    const same: string[] = [];
    let moved = 0;
    for (const [some, word] of [[may, 'a knight who may fall'], [kept, 'a knight kept alive'], [keptAway, 'the away rider kept alive']] as const) {
      for (const seed of new Set(some.map((ride) => ride.seed))) {
        for (const level of new Set(some.map((ride) => ride.level))) {
          const differs = some.filter((ride) => ride.seed === seed && ride.level === level).some((ride) => {
            const twin = first.find((one) => one.level === level && one.way === ride.way && one.kept === ride.kept)!;
            return twin.sent !== ride.sent || twin.ticks !== ride.ticks;
          });
          if (differs) moved += 1; else same.push(`${level}, seed ${seed}, ${word}`);
        }
      }
    }
    const firstKinds = new Set(first.filter((ride) => !ride.kept).flatMap((ride) => ride.kinds).map(kindOf));
    const fresh = [...new Set(may.flatMap((ride) => ride.kinds).map(kindOf))].filter((kind) => !firstKinds.has(kind));
    const firstKept = new Set(first.flatMap((ride) => ride.kinds).map(kindOf));
    const freshKept = [...new Set([...kept, ...keptAway].flatMap((ride) => ride.kinds).map(kindOf))].filter((kind) => !firstKept.has(kind));
    console.log(`sound deaf, the other seeds (the bed's ${OTHER_SEEDS.join(', ')}; named by the run: ${OWN_SEEDS.join(', ') || 'none'}): ${may.length} rides of ${RIDDEN.length} levels by a knight who may fall, ${kept.length} rides of ${KEPT_RIDDEN.length} levels by a knight kept alive, ${keptAway.length} rides of ${KEPT_AWAY_RIDDEN.length} levels by the away rider kept alive; ${moved} levels on a seed ridden otherwise than on the first seed; ${fresh.length} kinds of signal that no ride of a knight who may fall sent on the first seed; ${freshKept.length} kinds of signal of the kept rides that no ride of the first seed sent`);
    expect(same, 'levels whose rides on another seed sent what the first seed\'s sent, tick for tick: the seed moved nothing').toEqual([]);
  });

  it('a seed the run names is a whole number, none of the bed\'s and named once; no run that names none rides one', () => {
    const faults = OWN_NAMED.map((name, at) => [name, ownFault(name, at)] as const).filter(([, fault]) => fault !== null).map(([name, fault]) => `"${name}": ${fault}`);
    expect(faults, `${OWN_SEED_SWITCH}=${process.env[OWN_SEED_SWITCH] ?? ''}: seeds that cannot be ridden:\n${faults.join('\n')}\n`).toEqual([]);
    expect(OWN_SEEDS.length).toBe(OWN_NAMED.length);
    for (const seed of OWN_SEEDS) expect(BED_SEEDS as readonly number[]).not.toContain(seed);
    const ridden = new Set(rides().map((ride) => ride.seed));
    for (const seed of OWN_SEEDS) expect(ridden.has(seed), `the seed ${seed} is named and not ridden`).toBe(true);
    expect([...ridden].filter((seed) => !(BED_SEEDS as readonly number[]).includes(seed) && !OWN_SEEDS.includes(seed)), 'seeds ridden that are neither the bed\'s nor named by the run').toEqual([]);
  });

  it('under their switches the levels the review samples and the others are ridden by the rider who keeps away, kept alive, each once; the two lists are every level of the data', () => {
    expect(KEPT_AWAY_WAYS.length).toBeGreaterThan(0);
    for (const way of KEPT_AWAY_WAYS) expect(KEPT_WAYS).not.toContain(way);
    expect([...KEPT_WAYS, ...KEPT_AWAY_WAYS].sort()).toEqual([...WAYS].sort());
    const away = rides().filter((ride) => ride.kept && KEPT_AWAY_WAYS.includes(ride.way));
    // Each once, on the bed's first seed alone unless his switch of the seeds is set, and on no seed his
    // switches do not name (`countFaults`).
    expect(faultsOf(rides(), AWAY_CLAUSES)).toEqual([]);
    const listed = [...KEPT_AWAY_LEVELS, ...KEPT_REST_AWAY_LEVELS];
    expect(new Set(listed).size).toBe(listed.length);
    expect([...listed].sort()).toEqual([...EVERY_LEVEL].sort());
    if (away.length === 0) return;
    const others = new Set(rides().filter((ride) => !away.includes(ride)).flatMap((ride) => ride.kinds).map(kindOf));
    const fresh = [...new Set(away.flatMap((ride) => ride.kinds).map(kindOf))].filter((kind) => !others.has(kind));
    console.log(`sound deaf, the away rider kept alive: ${away.length} rides of ${KEPT_AWAY_RIDDEN.length} levels (${KEPT_AWAY ? `the ${KEPT_AWAY_LEVELS.length} the review samples` : `the sampled levels not ridden: ${KEPT_AWAY_SWITCH}=1 rides them`}; ${KEPT_REST_AWAY ? `the ${KEPT_REST_AWAY_LEVELS.length} others` : `the others not ridden: ${KEPT_REST_AWAY_SWITCH}=1 rides them`}; ${KEPT_AWAY_SEED ? `${away.filter((ride) => ride.seed !== BED_SEEDS[0]).length} of the rides on another seed` : `on the bed's first seed alone: ${KEPT_AWAY_SEED_SWITCH}=1 rides the others`}), ${away.filter((ride) => ride.end === null).length} for the level's whole length; ${fresh.length} kinds of signal that no other ride of this run sent`);
  });

  it('red control: with the lines that name one heard attack struck out, that attack is strange and no other word is', () => {
    const fitting = readerOf(TABLE, 'The sound');
    const one = sentKinds().find((signal) => signal.trigger === 'attackBeat' && fitting(signal).length > 0);
    expect(one, 'no beat of an attack is heard on the rides').toBeDefined();
    const word = one!.key.split(KEY_JOIN)[1]!;
    const struck = hearing(without(TABLE, word), sentKinds());
    const added = struck.strange.filter((line) => !heard().strange.includes(line));
    expect(added.length, `"${word}" struck out of every line and not found strange`).toBeGreaterThan(0);
    expect(added.filter((line) => wordOf(line) !== word)).toEqual([]);
    expect(added).toContain(lineOf('attackBeat', 1, word));
    expect(heard().strange.filter((line) => !struck.strange.includes(line))).toEqual([]);
  });
});

describe('the words of the contract\'s closed lists, held with no ride', () => {
  it('each list has words, each trigger keeps them in a part of its key, the sound names some word of each, and no line names a word the contract cannot send', () => {
    const named = new Set<string>(Object.values(TABLE).flatMap((pairs) => pairs.flatMap((pair) => pair.key.split(KEY_JOIN))));
    for (const { trigger, part, words } of CONTRACT_WORDS) {
      expect(words.length, trigger).toBeGreaterThan(0);
      expect(new Set(words).size, trigger).toBe(words.length);
      expect(partOf(trigger, part), `${trigger}: no part "${part}" in its key (src/sound/triggers.ts)`).toBeGreaterThanOrEqual(0);
      expect(words.filter((word) => named.has(word)).length, `${trigger}: no word of the contract's list is named by a line`).toBeGreaterThan(0);
      const strange = Object.values(TABLE).flatMap((pairs) => pairs.filter((pair) => pair.trigger === trigger).map((pair) => pair.key.split(KEY_JOIN)[partOf(trigger, part)]!)).filter((word) => !words.includes(word));
      expect([...new Set(strange)], `${trigger}: words of a line that are none of the contract's list`).toEqual([]);
    }
    console.log(`sound deaf, the contract's words: ${CONTRACT_WORDS.map(({ trigger, words }) => `${trigger} ${words.length} (${words.filter((word) => !named.has(word)).join(', ') || 'none'} named by no line)`).join('; ')}`);
  });

  it('red control: with the lines that name one word of each list struck out, that word is found with no ride, and no other', () => {
    const before = unnamedWords(TABLE);
    const named = new Set<string>(Object.values(TABLE).flatMap((pairs) => pairs.flatMap((pair) => pair.key.split(KEY_JOIN))));
    for (const { trigger, part, words } of CONTRACT_WORDS) {
      const word = words.find((one) => named.has(one))!;
      const added = unnamedWords(without(TABLE, word)).filter((line) => !before.includes(line));
      expect(added, `"${word}" struck out of every line`).toEqual([lineOf(trigger, partOf(trigger, part), word)]);
    }
  });

  it('a word of the contract that no line names stands among the strange words though no ride sends it', () => {
    for (const line of unnamedWords(TABLE)) expect(strangeNow()).toContain(line);
    for (const line of heard().strange) expect(strangeNow()).toContain(line);
    expect(strangeNow().length).toBe(new Set([...heard().strange, ...unnamedWords(TABLE)]).size);
  });
});

describe('what the rules say and the sound has no name for, as two lists that only fall', () => {
  if (DEAF_ADD) {
    it('adds to tests/sound/deaf.json what this run found without a name, and drops nothing', () => {
      const old = readLists();
      const out = added(old, { words: strangeNow(), cards: unnamedCards });
      console.log(`sound deaf, added to the lists by this run: ${[...out.words.filter((line) => !old.words.includes(line)).map((line) => `word: ${line}`), ...out.cards.filter((card) => !old.cards.includes(card)).map((card) => `card: ${card}`)].join('; ') || 'nothing'}`);
      for (const line of old.words) expect(out.words).toContain(line);
      for (const card of old.cards) expect(out.cards).toContain(card);
      writeFileSync(DEAF_FILE, `${JSON.stringify({ note: NOTE, ...out }, null, 2)}\n`);
      // The file read back is what was written: the note, then the two lists.
      expect(readLists()).toEqual({ note: NOTE, ...out });
    });
    return;
  }
  if (process.env.SOUND_DEAF_WRITE) {
    it('writes tests/sound/deaf.json anew, and only lower', () => {
      const out: Lists = { words: strangeNow(), cards: unnamedCards };
      if (existsSync(DEAF_FILE)) {
        const old = readLists();
        const added = [...out.words.filter((line) => !old.words.includes(line)).map((line) => `word: ${line}`), ...out.cards.filter((card) => !old.cards.includes(card)).map((card) => `card: ${card}`)];
        expect(added, `the lists may only fall; these are without a name in the sound and were not listed (a sender has a new word, or the data a new card: see the head of this file):\n${added.join('\n')}\n`).toEqual([]);
      }
      writeFileSync(DEAF_FILE, `${JSON.stringify({ note: NOTE, ...out }, null, 2)}\n`);
      expect(existsSync(DEAF_FILE)).toBe(true);
    });
    return;
  }

  it('the adding of a run\'s find lays it in at its place in the tool\'s order, keeps every line held and adds none twice', () => {
    const { words, cards } = readLists();
    expect(words.length).toBeGreaterThan(0);
    expect(cards.length).toBeGreaterThan(0);
    const held: Lists = { words, cards };
    // A list that lacks one line of each, and a run that finds the two: the lists as they stand, in their order.
    for (let at = 0; at < words.length; at += 1) expect(added({ words: words.filter((_, n) => n !== at), cards }, { words: [words[at]!], cards: [] }), words[at]).toEqual(held);
    for (let at = 0; at < cards.length; at += 1) expect(added({ words, cards: cards.filter((_, n) => n !== at) }, { words: [], cards: [cards[at]!] }), cards[at]).toEqual(held);
    // A run that finds nothing, and a run that finds what is held: nothing moves.
    expect(added(held, { words: [], cards: [] })).toEqual(held);
    expect(added(held, held)).toEqual(held);
    // A run that finds less than is held drops nothing.
    expect(added(held, { words: words.slice(0, 1), cards: cards.slice(0, 1) })).toEqual(held);
  });

  it('no word outside the list is strange: no sender says a thing the sound has no name for', () => {
    const listed = readLists().words;
    const faults = strangeNow().filter((line) => !listed.includes(line));
    expect(faults, `words of a signal no line fits, or of the contract's closed lists, which no line of the pairing or of the ends names anywhere, and which tests/sound/deaf.json does not hold (trigger, part of the key, word):\n${faults.join('\n')}\n`).toEqual([]);
  });

  it('no listed word is named by a line: the list is lowered in the rev that brings the line', () => {
    const named = new Set<string>(Object.values(TABLE).flatMap((pairs) => pairs.flatMap((pair) => pair.key.split(KEY_JOIN))));
    const listed = readLists().words;
    const faults = listed.filter((line) => named.has(wordOf(line))).map((line) => `${line}: a line names "${wordOf(line)}" now. Remove it from tests/sound/deaf.json.`);
    for (const line of listed) if (!(TRIGGER_NAMES as readonly string[]).includes(line.split(' ')[0]!)) faults.push(`${line}: no trigger of the sound. Remove it from tests/sound/deaf.json.`);
    expect(faults, `the list is behind (SOUND_DEAF_WRITE=1 npx vitest run tests/sound/deaf.test.ts lowers it):\n${faults.join('\n')}\n`).toEqual([]);
    expect(listed.length).toBe(new Set(listed).size);
  });

  it('no card outside the list is without a line of an attack\'s beat', () => {
    const listed = readLists().cards;
    const faults = unnamedCards.filter((card) => !listed.includes(card));
    expect(faults, `attack cards of the data whose name no line of attackBeat names and which tests/sound/deaf.json does not hold:\n${faults.join('\n')}\n`).toEqual([]);
  });

  it('no listed card is named by a line, and each is a card of the data', () => {
    const listed = readLists().cards;
    const faults: string[] = [];
    for (const card of listed) {
      if (!allCards.includes(card)) faults.push(`${card}: no attack card of the data now. Remove it from tests/sound/deaf.json.`);
      else if (!unnamedCards.includes(card)) faults.push(`${card}: a line of attackBeat names "${nameOfCard(card)}" now. Remove it from tests/sound/deaf.json.`);
    }
    expect(faults, `the list is behind (SOUND_DEAF_WRITE=1 npx vitest run tests/sound/deaf.test.ts lowers it):\n${faults.join('\n')}\n`).toEqual([]);
    expect(listed.length).toBe(new Set(listed).size);
  });

  it('says what is listed, and counts the deaf signals it does not list', () => {
    const lists = readLists();
    const strangeKinds = heard().deaf.filter((signal) => signal.key.split(KEY_JOIN).some((word, part) => heard().strange.includes(lineOf(signal.trigger, part, word))));
    const by: Record<string, number> = {};
    for (const signal of heard().deaf) by[signal.trigger] = (by[signal.trigger] ?? 0) + 1;
    console.log(`sound deaf: ${sentKinds().length} kinds of signal on ${rides().length} rides of ${FIRST_LEVELS.length} first levels and ${RIDDEN.length - FIRST_LEVELS.length} levels beyond them (${DEEP ? 'the deep rides ridden' : `the deep rides not ridden: ${DEEP_SWITCH}=1 rides them`}; ${REST ? 'the other levels ridden' : `the other levels not ridden: ${REST_SWITCH}=1 rides them`}; ${KEPT ? `${KEPT_LEVELS.length * KEPT_WAYS.length} of the rides by a knight kept alive on the sampled levels` : `the kept rides not ridden: ${KEPT_SWITCH}=1 rides them`}; ${KEPT_REST ? `${KEPT_REST_LEVELS.length * KEPT_WAYS.length} of the rides by a knight kept alive on every other level` : `the other kept rides not ridden: ${KEPT_REST_SWITCH}=1 rides them`}; ${SEED ? `${RIDDEN.length * WAYS.length * OTHER_SEEDS.length} of the rides on the bed's other seeds` : `the bed's other seeds not ridden: ${SEED_SWITCH}=1 rides them`}; ${OWN_SEEDS.length > 0 ? `${RIDDEN.length * WAYS.length * OWN_SEEDS.length} of the rides on the seeds the run names (${OWN_SEEDS.join(', ')})` : `no seed named by the run: ${OWN_SEED_SWITCH} names them`}; ${KEPT_SEED ? `${KEPT_RIDDEN.length * KEPT_WAYS.length * (KEPT_SEEDS.length - 1)} of the rides by a knight kept alive on another seed` : `the kept rides on another seed not ridden: ${KEPT_SEED_SWITCH}=1 rides them`}; ${KEPT_AWAY ? `${KEPT_AWAY_LEVELS.length * KEPT_AWAY_WAYS.length} of the rides by the away rider kept alive on the sampled levels` : `the away rider's kept rides not ridden: ${KEPT_AWAY_SWITCH}=1 rides them`}; ${KEPT_REST_AWAY ? `${KEPT_REST_AWAY_LEVELS.length * KEPT_AWAY_WAYS.length} of the rides by the away rider kept alive on every other level` : `the away rider's other kept rides not ridden: ${KEPT_REST_AWAY_SWITCH}=1 rides them`}; ${KEPT_AWAY_SEED ? `${KEPT_AWAY_RIDDEN.length * KEPT_AWAY_WAYS.length * (KEPT_AWAY_SEEDS.length - 1)} of the rides by the away rider kept alive on another seed` : `the away rider's kept rides on another seed not ridden: ${KEPT_AWAY_SEED_SWITCH}=1 rides them`}); ${sentKinds().length - heard().deaf.length} heard, ${heard().deaf.length} deaf; `
      + `${strangeKinds.length} of the deaf carry a word no line names (${heard().strange.length} words on the rides, ${unnamedWords(TABLE).length} words of the contract's lists no line names, ${lists.words.length} listed: ${[...new Set(lists.words.map(wordOf))].join(', ') || 'none'}); `
      + `the other ${heard().deaf.length - strangeKinds.length} are of words the sound names elsewhere and are not listed. Deaf kinds by trigger: ${Object.entries(by).map(([trigger, n]) => `${trigger} ${n}`).join(', ')}. `
      + `Cards: ${lists.cards.length} of ${allCards.length} attack cards of the data are named by no line of attackBeat (${lists.cards.map(nameOfCard).join(', ') || 'none'}).`);
    expect(heard().deaf.length).toBeGreaterThan(0);
  });
});
