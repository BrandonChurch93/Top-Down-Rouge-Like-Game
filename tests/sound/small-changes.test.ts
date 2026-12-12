// The small changes of src/sound that the tests of the sound did not catch, each caught here or named as one
// that changes nothing or that no test can reach today (the lead's cm209 of Dec 11, 2026, 5:50 AM MT: by
// addendum 052 rule 1 the seat picks its next piece inside its own folders; the pick, mailed at 5:50 AM MT:
// "the next sweep of your own folders for a rule of the plan that no test holds", over src/sound, the one
// folder of the seat that the sweep of Land 7 did not ride: tests/lands/la7/small-changes.test.ts).
//
// THE SWEEP. One small change at a time is made in one file of src/sound, tests of the sound are run on it,
// and the file is put back. A change is DEAD when a test fails on it and LIVES when none does. The kinds are
// those of tests/lands/la7/small-changes.test.ts: a comparison's edge moved; an equality turned; a sum or a
// product turned; `&&` and `||` exchanged; a `!` taken away; `true` and `false` exchanged; the test of an `if`
// turned; the two answers of a `? :` exchanged; a statement that is a call or an assignment taken away; a
// written whole number moved by one. Types and imports are left.
// PICK (the lead's cm209 names no tool and no list of tests; the tool that makes the changes is not in the
// repo, tools/ is not this seat's): the counts below are MEASURED by that tool on the day named, and what
// holds them after is the tests of this file alone. To undo: a tool of the repo, by its owner.
//
// THE TESTS ASKED (Dec 11, 2026, 5:58 to 7:45 AM MT, on main 567ee9a4; the files of the first eight rows of
// the table were first asked on the main before it, caf5e0f3, where they are the same files).
// THE QUICK LIST, asked of every change: tests/app/sound-door, tests/app/sound-signals and, of tests/sound,
// ticks, matriarch, links, buzz, ends, pairing, budget, engine, elite, session, callers, glamour, plan-budget,
// contract3, cuts, moved, ramp. THE SLOW FILES, asked of the changes that lived on the quick list: for low,
// session, lines, match, budget and count, tests/sound/acts, count, hunt and owed; for pairing (two of its
// changes), signals and engine, tests/sound/count alone. NOT ASKED of any change: tests/sound/arms,
// tests/sound/deaf, tests/app/sound-lines; and of pairing, signals and engine, tests/sound/acts, hunt and
// owed: a change this file calls living may be dead on one of those.
//
//   file        changes  dead on the quick list  lived  dead on the slow files  caught here  EQUAL  NOT REACHED
//   tracks.ts        10                      10      0                       0            0      0            0
//   loops.ts         11                      11      0                       0            0      0            0
//   low.ts           12                       9      3                       0            3      0            0
//   session.ts       19                      17      2                       0            2      0            0
//   lines.ts         24                      21      3                       0            3      0            0
//   match.ts         28                      23      5                       0            2      3            0
//   budget.ts        33                      31      2                       0            1      1            0
//   count.ts         50                      44      6                       4            1      1            0
//   pairing.ts       51                      37     14                       1            1      0           12
//   signals.ts      194                     119     75                      45           29      1            0
//   engine.ts       214                     191     23                       0           19      4            0
//   all             646                     513    133                      50           61     10           12
// The tool finds no change of its kinds in cuts.ts, elite.ts, ends.ts, index.ts and triggers.ts. The dead of
// the first eight rows were counted on caf5e0f3's tests and not again on main's; their living were.
//
// EQUAL. A living change after which the sound does the same thing at every signal is no fault and no test
// can tell it: it is named at its file below with its reason, READ from the source and not run, and nothing
// is written for it.
// NOT REACHED TODAY. A living change in a guard of the data that the data of today does not meet (a throw for
// two tracks at one key; the lines the sound holds ahead of the data, of which there are none today) sits in
// a list built once from the data as the file is loaded: the list takes no table of a test's own, so no test
// can reach it without a change of src. Each is named with its reason; none is called caught.
//
// No number of the game is typed here: each word of a made line or a made key, each made time and each made
// cap is the test's own.
import { describe, expect, it, vi } from 'vitest';
import type { EnemyForm, SimEvent } from '../../src/sim/index';
import { musicList, settingNumbers } from '../../src/data/index';
import { ANY, CUES_OF_TODAY, CUE_IDS, CUT_CUES, ELITE_RATE, KEY_JOIN, LOOP_CUES, SoundEngine, SoundSession, TRIGGER_NAMES, cuesOf, eliteFallLines, factsOf, isCut, isLoop, linesFrom, lowWith, movesOf, newMemory, pairing, planLevels, reachOf, signalsOf, unsent } from '../../src/sound/index';
import type { ContextLike, GainLike, Moves, Pair, Signal, SoundBudget, SourceLike, TriggerName } from '../../src/sound/index';
import { readerOf } from '../../src/sound/match';
import { SOUND_TEST_LIMIT_MS } from './limits';
import { start } from './ride';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

/** Words of the test's own: parts of a made key, and made cues. */
const WORD = 'a word of the test';
const OTHER_WORD = 'another word of the test';
const THIRD_WORD = 'a third word of the test';
const CUE = 'a cue of the test';
const OTHER_CUE = 'another cue of the test';
const keyOf = (...parts: string[]): string => parts.join(KEY_JOIN);

// match.ts. Caught here: l.22 (`*` alone against a key of several parts) and l.23 (a key of another count of
// parts). EQUAL, three at l.49 and l.53: `patterns.length > 0` turned `>= 0` walks an empty list; `found.size
// > 1` turned `>= 1` or `> 0` sorts a list of one cue by the table's order, which leaves it as it is.
describe('src/sound/match.ts: a line\'s key against a signal\'s key', () => {
  /** A trigger of the sound's own list: the reader throws at a word that is none. */
  const TRIGGER: TriggerName = TRIGGER_NAMES[0]!;
  const at = (key: string): Signal => ({ trigger: TRIGGER, key });

  it('`*` alone is any key, of one part or of several', () => {
    const table: Record<string, Pair[]> = { [CUE]: [{ trigger: TRIGGER, key: ANY }] };
    const fitting = readerOf(table, 'A made table');
    expect(fitting(at(WORD))).toEqual([CUE]);
    expect(fitting(at(keyOf(WORD, OTHER_WORD)))).toEqual([CUE]);
    expect(fitting(at(keyOf(WORD, OTHER_WORD, THIRD_WORD)))).toEqual([CUE]);
    expect(fitting(at(''))).toEqual([CUE]);
  });

  it('a key with `*` in a part fits part by part, and no key of another count of parts', () => {
    const table: Record<string, Pair[]> = { [CUE]: [{ trigger: TRIGGER, key: keyOf(WORD, ANY) }], [OTHER_CUE]: [{ trigger: TRIGGER, key: keyOf(ANY, OTHER_WORD) }] };
    const fitting = readerOf(table, 'A made table');
    expect(fitting(at(keyOf(WORD, THIRD_WORD)))).toEqual([CUE]);
    expect(fitting(at(keyOf(THIRD_WORD, OTHER_WORD)))).toEqual([OTHER_CUE]);
    // Both lines fit: the cues in the table's order, each once.
    expect(fitting(at(keyOf(WORD, OTHER_WORD)))).toEqual([CUE, OTHER_CUE]);
    expect(fitting(at(keyOf(THIRD_WORD, THIRD_WORD)))).toEqual([]);
    // Another count of parts: one part, and three.
    expect(fitting(at(WORD))).toEqual([]);
    expect(fitting(at(OTHER_WORD))).toEqual([]);
    expect(fitting(at(keyOf(WORD, OTHER_WORD, THIRD_WORD)))).toEqual([]);
  });
});

// lines.ts. Caught here: three at l.43, a line of `*` alone against a sent key of several parts.
describe('src/sound/lines.ts: a line the app or the scene must send, against what was sent', () => {
  it('a line of `*` alone is sent by its trigger at any key, of one part or of several; another trigger sends it not', () => {
    let lines = 0;
    for (const source of ['app', 'scene'] as const) {
      const all = linesFrom(source);
      for (const line of all.filter((one) => one.key === ANY)) {
        lines++;
        const name = `${source} ${line.trigger}`;
        expect(unsent(source, []), name).toContainEqual(line);
        for (const key of [WORD, keyOf(WORD, OTHER_WORD), keyOf(WORD, OTHER_WORD, THIRD_WORD)]) {
          expect(unsent(source, [{ trigger: line.trigger, key }]), `${name} at ${key}`).not.toContainEqual(line);
        }
        const other = all.find((one) => one.trigger !== line.trigger);
        if (other) expect(unsent(source, [{ trigger: other.trigger, key: keyOf(WORD, OTHER_WORD) }]), `${name} at ${other.trigger}`).toContainEqual(line);
      }
    }
    // The data of today holds such a line (a loop that ends at any screen). Were there none, this test would
    // ride nothing: it says so and does not pass in silence.
    expect(lines, 'the lines of `*` alone of the app and of the scene').toBeGreaterThan(0);
  });
});

// session.ts. Caught here: l.72 and l.74, the cut and the low moves of the scene's signals.
describe('src/sound/session.ts: the scene\'s signals of one tick', () => {
  it('the moves of the scene\'s signals are the moves of each, all four lists, in the order the signals arose', () => {
    const line = linesFrom('scene')[0]!;
    const session = new SoundSession();
    /** Made moves, a word in each list, told apart by a count: what `signal` hands back, call by call. */
    let calls = 0;
    const made = (): Moves => {
      calls++;
      return { end: [`an end ${calls}`], cut: [`a cut ${calls}`], fire: [`a fire ${calls}`], low: [`a low ${calls}`] };
    };
    const asked: Signal[] = [];
    vi.spyOn(session, 'signal').mockImplementation((signal) => {
      asked.push(signal);
      return made();
    });
    const sent = [{ trigger: line.trigger, key: WORD }, { trigger: line.trigger, key: OTHER_WORD }];
    const moves = session.scene(sent);
    expect(asked).toEqual(sent);
    expect(moves).toEqual({
      end: ['an end 1', 'an end 2'],
      cut: ['a cut 1', 'a cut 2'],
      fire: ['a fire 1', 'a fire 2'],
      low: ['a low 1', 'a low 2'],
    });
    vi.restoreAllMocks();
  });
});

// low.ts. Caught here: three at l.43, the half of `ofAnElite` that reads a fall's own lines.
describe('src/sound/low.ts: the moment of an elite', () => {
  const AT = { x: 0, y: 0 };
  const TICK = 0;
  /** Two bodies of one kind, by their numbers: words of the test. */
  const FIRST = 1;
  const SECOND = FIRST + 1;
  const comes = (id: number, body: string, form: EnemyForm): SimEvent => ({ type: 'enemySpawned', id, body, form, pos: AT, tick: TICK }) as SimEvent;
  const falls = (id: number, body: string, form: EnemyForm): SimEvent => ({ type: 'enemyKilled', id, body, form, weapon: null, credit: true, pos: AT, tick: TICK }) as SimEvent;
  const ELITE: EnemyForm = 'elite';
  const OTHER_FORMS = (['regular', 'namedElite', 'giant', 'boss', 'helper', 'event', 'child', 'part'] satisfies EnemyForm[]);

  it('where a fall\'s sound hangs on the fall itself, an elite\'s fall goes at the rate, the last of its form or not; another form\'s fall and an elite\'s coming do not', () => {
    // src/sound/low.ts, `ofAnElite`: "Where the lines of the data's row hang, on the fall or on the beat, is
    // the data's: both are read here." The data of today hangs them on the beat (tests/sound/elite.test.ts,
    // the ruling of the split); this is the other half, with a reader of the test's own.
    const body = Object.values(eliteFallLines)[0]![0]!.key.split(KEY_JOIN)[0]!;
    const none = (): string[] => [];
    /** The test's own reader of the lines of a fall: the cue at every signal whose whole key is the body. */
    const atTheBody = (signal: Signal): string[] => (signal.key === body ? [CUE] : []);
    for (const form of [ELITE, ...OTHER_FORMS]) {
      const memory = newMemory(start);
      const low = (event: SimEvent): string[] => {
        const signals = signalsOf(event, memory);
        // The reader has a signal to fit at each of these moments: the answer is the moment's, not the reader's.
        expect(signals.some((signal) => signal.key === body), `${form} ${event.type}`).toBe(true);
        return lowWith(signals, none, atTheBody);
      };
      expect(low(comes(FIRST, body, form)), `${form} comes`).toEqual([]);
      expect(low(comes(SECOND, body, form)), `${form} comes, the second`).toEqual([]);
      // The first to fall is not the last of its form; the second is.
      expect(low(falls(FIRST, body, form)), `${form} falls, not the last`).toEqual(form === ELITE ? [CUE] : []);
      expect(low(falls(SECOND, body, form)), `${form} falls, the last`).toEqual(form === ELITE ? [CUE] : []);
    }
  });
});

// count.ts. Six lived on the quick list; four are dead on the slow files. Caught here: l.174, `> 0` turned
// `>= 0` (a cue counted nought). EQUAL: l.174, `?? 0` turned `?? 1`, asked only of the keys the counts hold.
describe('src/sound/count.ts: a count read against the lists', () => {
  it('a cue counted nought has not fired: it is not reached, and outside the lists it is no fault', () => {
    const cue = CUES_OF_TODAY[0]!;
    const NOT_OF_THE_LIST = 'no cue of the list';
    /** Counts of the test's own: none, and one. */
    const NOUGHT = 0;
    const ONCE = NOUGHT + 1;
    const none = reachOf({ [cue]: NOUGHT, [NOT_OF_THE_LIST]: NOUGHT });
    expect(none.fired).toEqual([]);
    expect(none.notReached).toEqual([...CUES_OF_TODAY]);
    expect(none.outside).toEqual([]);
    // The same two, each counted once: the control that the nought is what is told apart.
    const once = reachOf({ [cue]: ONCE, [NOT_OF_THE_LIST]: ONCE });
    expect(once.fired).toEqual([cue]);
    expect(once.notReached).toEqual(CUES_OF_TODAY.filter((one) => one !== cue));
    expect(once.outside).toEqual([NOT_OF_THE_LIST]);
  });
});

// budget.ts. Caught here: l.199, a cue at a line of a gem's size is a gem tick. EQUAL: l.203, `known.set` taken
// away: the facts of a cue are made again at each asking, the same facts.
describe('src/sound/budget.ts: what a cue is to the budget', () => {
  it('a gem tick is every cue a collected gem fires, of any size, and no other cue', () => {
    // game-plan/SOUND.md l.170, "the gem tick is held to about ten a second"; src/sound/budget.ts, factsOf:
    // "A GEM TICK is a cue of a collected gem". Asked of the rules' own event, not of the pairing's words.
    const AT = { x: 0, y: 0 };
    const TICK = 0;
    const AMOUNT = 1;
    /** The kind word of a gem, as the rules write it (src/sim/field/index.ts, `pickupCollected`). */
    const GEM = 'gem';
    const gem = (size?: number): SimEvent => ({ type: 'pickupCollected', kind: GEM, amount: AMOUNT, pos: AT, tick: TICK, ...(size === undefined ? {} : { size }) }) as SimEvent;
    /** Every size a gem has, and one past the last break (the large one), and a gem that says no size. */
    const breaks = settingNumbers('gem_tier_breaks').length;
    const sizes: (number | undefined)[] = [undefined, ...Array.from({ length: breaks + 1 }, (_, tier) => tier)];
    const ticks = new Set(sizes.flatMap((size) => movesOf(signalsOf(gem(size), newMemory(start))).fire));
    expect(ticks.size).toBeGreaterThan(0);
    for (const cue of CUE_IDS) expect(factsOf(cue).gem, cue).toBe(ticks.has(cue));
  });
});

// signals.ts. 75 lived on the quick list; 45 are dead on tests/sound/count.test.ts, which rides whole runs.
// Caught here, 29: l.111 to l.115 (the last of a kind gone, and what is remembered of it), l.151 (a slot's
// moment by the evolved word), l.218 (the snap forgotten at the fall), l.238 and l.244 (the chain of hands),
// l.249 (a weapon picked), l.272 and l.273 (an evolution), l.282 and l.284 (a fusion), l.305 and l.314 (a
// lord's fight), l.328 (a boss that closes), l.335 (the level goes on), l.351 (the snap's tick), l.382 (the
// ring's fall), l.387 (a weapon's last moment).
// EQUAL IN PLAY, one: l.45, `earned: false` turned `true` at the run's start. It tells only a hand that opens
// before any level is earned, and the rules open a hand only from the queue a level earned fills (READ in
// src/sim/cards/index.ts, not run): what the first hand of a run with no level before it is, a link of a
// chain or none, the plan does not say and no test here decides.
describe('src/sound/signals.ts: what the sound hears in an event of the rules, and what it remembers', () => {
  const AT = { x: 0, y: 0 };
  /** Ticks, body numbers and a fight's number of the test's own. */
  const TICK = 0;
  const LATER = TICK + 1;
  const FIRST = 1;
  const SECOND = FIRST + 1;
  const FIGHT = 1;
  const AMOUNT = 1;
  /** The role word a lord's fight carries (the contract's BossFight.role, B7). */
  const LORD = 'lord';
  const FORM: EnemyForm = 'regular';
  /** The word of a body's snap of its links, of its going under the ground, and a word that is neither (src/sim/contract/events.ts, ENEMY_BEATS). */
  const SNAP: Extract<SimEvent, { type: 'enemyBeat' }>['beat'] = 'linksSnap';
  const UNDER: Extract<SimEvent, { type: 'enemyBeat' }>['beat'] = 'under';
  const OTHER_BEAT: Extract<SimEvent, { type: 'enemyBeat' }>['beat'] = 'split';
  const at = (trigger: TriggerName, ...parts: string[]): Signal => ({ trigger, key: keyOf(...parts) });
  const comes = (id: number, body: string): SimEvent => ({ type: 'enemySpawned', id, body, form: FORM, pos: AT, tick: TICK }) as SimEvent;
  const falls = (id: number, body: string, tick = TICK): SimEvent => ({ type: 'enemyKilled', id, body, form: FORM, weapon: null, credit: true, pos: AT, tick }) as SimEvent;
  const beat = (id: number, body: string, word: string, tick = TICK): SimEvent => ({ type: 'enemyBeat', id, body, beat: word, tick }) as SimEvent;
  const strikes = (weapon: string): SimEvent => ({ type: 'enemyHit', id: FIRST, weapon, amount: AMOUNT, crit: false, pos: AT, tick: TICK }) as SimEvent;
  const level = (): SimEvent => ({ type: 'levelEarned', level: AMOUNT, tick: TICK }) as SimEvent;
  const hand = (): SimEvent => ({ type: 'handOpened', handNo: FIGHT, cards: [], tick: TICK }) as SimEvent;
  const picks = (kind: string, item: string): SimEvent =>
    ({ type: 'handPicked', handNo: FIGHT, position: 0, card: { kind, item, rank: AMOUNT, isNew: true, held: false, guaranteed: false }, tick: TICK }) as SimEvent;
  const evolves = (item: string, into: string): SimEvent => ({ type: 'evolved', item, into, tick: TICK }) as SimEvent;
  const fuses = (parents: string[], into: string): SimEvent => ({ type: 'fused', parents, into, tick: TICK }) as SimEvent;
  const fires = (slot: number, weapon: string, word: string, last?: boolean): SimEvent =>
    ({ type: 'weaponFired', slot, weapon, form: 'base', beat: word, pos: AT, tick: TICK, ...(last === undefined ? {} : { last }) }) as SimEvent;
  const warns = (card: string, role?: string): SimEvent => ({ type: 'bossWarning', fight: FIGHT, card, tick: TICK, ...(role === undefined ? {} : { role }) }) as SimEvent;
  const locks = (role?: string): SimEvent => ({ type: 'ringLocked', fight: FIGHT, tick: TICK, ...(role === undefined ? {} : { role }) }) as SimEvent;
  const opens = (open: boolean): SimEvent => ({ type: 'bossOpen', fight: FIGHT, open, tick: TICK }) as SimEvent;
  const bossFalls = (card: string, last: boolean): SimEvent => ({ type: 'bossKilled', fight: FIGHT, card, last, tick: TICK }) as SimEvent;
  /** The signals of a row of events, one list an event, on one memory. */
  const heard = (memory: ReturnType<typeof newMemory>, ...events: SimEvent[]): Signal[][] => events.map((event) => signalsOf(event, memory));
  const land = newMemory(start).land;

  it('the last of a kind gone says so each time the kind dies out, and no sooner', () => {
    // src/sound/signals.ts, `goes`: "A body is gone: when it was the last of its kind, or of its form, the loop
    // of that kind ends" (src/sound/ends.json hangs the end of a body's loop on `lastGone.body`).
    const memory = newMemory(start);
    const last = at('lastGone.body', WORD);
    const [, , first, second, , third] = heard(memory, comes(FIRST, WORD), comes(SECOND, WORD), falls(FIRST, WORD), falls(SECOND, WORD), comes(FIRST, WORD), falls(FIRST, WORD));
    expect(first).not.toContainEqual(last);
    expect(second).toContainEqual(last);
    // The kind came again and died out again: the second time is heard as the first was.
    expect(third).toContainEqual(last);
  });

  it('of the bodies that are gone the sound remembers nothing: the memory is as it was before they came', () => {
    // src/sound/signals.ts, SoundMemory: "Plain data: it can ride in a save or be made again from the events";
    // `alive`: "How many bodies are alive"; `snapped`: "Each body alive that has said the snap of its links".
    const memory = newMemory(start);
    heard(memory, comes(FIRST, WORD), comes(SECOND, WORD), beat(FIRST, WORD, SNAP), falls(FIRST, WORD), beat(SECOND, WORD, SNAP), beat(SECOND, WORD, UNDER), falls(SECOND, WORD, LATER));
    expect(memory).toEqual(newMemory(start));
  });

  it('a fall on the tick of the body\'s snap is the snap\'s second half; a fall after another beat, or on a later tick, is its own', () => {
    // src/sound/signals.ts, `enemyKilled`: "The fall of a body that said its snap on this tick is the snap's
    // second half ... A fall on a later tick than a snap is a happening of its own" (the map's row O1009).
    const fall = [at('enemyKilled.body', WORD), at('enemyKilled.form', FORM)];
    const fallOf = (...before: SimEvent[]): Signal[] => {
      const all = heard(newMemory(start), comes(FIRST, WORD), ...before, falls(FIRST, WORD));
      return all[all.length - 1]!.filter((signal) => signal.trigger.startsWith('enemyKilled'));
    };
    const said = at('enemyBeat', WORD, SNAP);
    expect(fallOf(beat(FIRST, WORD, SNAP))).toEqual(fall.map((half) => ({ ...half, after: said })));
    expect(fallOf()).toEqual(fall);
    expect(fallOf(beat(FIRST, WORD, OTHER_BEAT))).toEqual(fall);
    // The snap was another body's: this body's fall is its own.
    expect(fallOf(comes(SECOND, WORD), beat(SECOND, WORD, SNAP))).toEqual(fall);
    const memory = newMemory(start);
    const [, , later] = heard(memory, comes(FIRST, WORD), beat(FIRST, WORD, SNAP), falls(FIRST, WORD, LATER));
    expect(later!.filter((signal) => signal.trigger.startsWith('enemyKilled'))).toEqual(fall);
  });

  it('a hand after a level earned is no link of a chain; the next hand with no level between is one', () => {
    // game-plan/SOUND.md l.1520, R002: "Several levels were gained at once: after a pick the next hand shows".
    const memory = newMemory(start);
    const [, first, second, , third] = heard(memory, level(), hand(), hand(), level(), hand());
    expect(first).toEqual([at('handOpened')]);
    expect(second).toEqual([at('handOpened'), at('handOpened.chain')]);
    expect(third).toEqual([at('handOpened')]);
  });

  it('a weapon picked from a hand is carried from then, once; a card of another kind carries nothing', () => {
    const memory = newMemory(start);
    const [weapon, again, other] = heard(memory, picks('weapon', WORD), picks('weapon', WORD), picks('relic', OTHER_WORD));
    expect(weapon).toEqual([at('handPicked'), at('weaponCarried', WORD)]);
    expect(again).toEqual([at('handPicked')]);
    expect(other).toEqual([at('handPicked')]);
  });

  it('an evolved weapon is laid down by its base\'s word and heard by its evolved word from then, in a hit and in a named moment of its slot', () => {
    // game-plan/GAME-PLAN-exact-rules.md l.53 (D4): "An evolution replaces the weapon in its original slot";
    // src/sound/signals.ts, `named`: the rules keep the evolved weapon under its base's id, the sound list
    // names it by its evolved id.
    const memory = newMemory(start);
    const SLOT = 0;
    const [before, evolved, hit, moment] = heard(memory, fires(SLOT, WORD, THIRD_WORD), evolves(WORD, OTHER_WORD), strikes(WORD), fires(SLOT, WORD, THIRD_WORD));
    expect(before).toEqual([at('weaponFired', WORD, THIRD_WORD)]);
    expect(evolved).toEqual([at('evolved', OTHER_WORD), at('weaponLaidDown', WORD), at('weaponCarried', OTHER_WORD)]);
    expect(hit).toEqual([at('enemyHit.weapon', OTHER_WORD)]);
    expect(moment).toEqual([at('weaponFired', OTHER_WORD, THIRD_WORD)]);
  });

  it('a fusion lays each parent down by the word it was carried by, carries what it made, and forgets the evolved parent\'s slot', () => {
    // The same line of the rules: a fusion "replaces the earlier occupied parent slot with the fused item and
    // empties the other slot"; src/sound/signals.ts, `fused`: "its slot is no more".
    const memory = newMemory(start);
    const FUSED = 'a fused weapon of the test';
    const [, fused, hit] = heard(memory, evolves(WORD, OTHER_WORD), fuses([WORD, THIRD_WORD], FUSED), strikes(WORD));
    expect(fused).toEqual([at('fused', FUSED), at('weaponLaidDown', OTHER_WORD), at('weaponLaidDown', THIRD_WORD), at('weaponCarried', FUSED)]);
    // The base's word names the base again: the slot that had turned evolved is no more.
    expect(hit).toContainEqual(at('enemyHit.weapon', WORD));
    expect(hit).not.toContainEqual(at('enemyHit.weapon', OTHER_WORD));
  });

  it('a lord\'s fight is a lord\'s by the word of its warning or of its ring alike, to the ring\'s end', () => {
    // src/sound/signals.ts, the PICK at `ringLocked` (game-plan/SOUND.md l.1689, S018; l.1690, S020): a lord's
    // ring sounds by the lords' rows and not by the rows of "a boss" too.
    const NOT_LAST = false;
    for (const [name, warning, ring] of [['the warning says it', warns(WORD, LORD), locks()], ['the ring says it', warns(WORD), locks(LORD)]] as const) {
      const [, locked, fell] = heard(newMemory(start), warning, ring, bossFalls(WORD, NOT_LAST));
      expect(locked, name).toEqual([at('ringLocked.lord', WORD), at('ringLocked.land', land)]);
      expect(fell, name).toEqual([at('bossKilled.land', land), at('levelGoesOn.land', land)]);
    }
    // The control: a fight no word calls a lord's is a boss's.
    const [, locked, fell] = heard(newMemory(start), warns(WORD), locks(), bossFalls(WORD, NOT_LAST));
    expect(locked).toEqual([at('ringLocked', WORD), at('ringLocked.land', land)]);
    expect(fell).toEqual([at('bossKilled', WORD), at('bossKilled.land', land), at('levelGoesOn.land', land)]);
  });

  it('the level goes on after a boss that is not its last, and not after its last', () => {
    const goesOn = at('levelGoesOn.land', land);
    expect(signalsOf(bossFalls(WORD, false), newMemory(start))).toContainEqual(goesOn);
    expect(signalsOf(bossFalls(WORD, true), newMemory(start))).not.toContainEqual(goesOn);
  });

  it('a boss that opens is heard by its card; one that closes, or one no warning named, is not heard', () => {
    const memory = newMemory(start);
    expect(signalsOf(opens(true), memory)).toEqual([]);
    const [, open, shut] = heard(memory, warns(WORD), opens(true), opens(false));
    expect(open).toEqual([at('bossOpen', WORD)]);
    expect(shut).toEqual([]);
  });

  it('a ring\'s fall is heard as itself, and a weapon\'s last moment as its last', () => {
    // tests/sound/events.ts, theRest: "A ring's fall starts no cue: it is the end of the loops a ring holds
    // (src/sound/ends.json)": the end hangs on the signal, so the signal must be said.
    const memory = newMemory(start);
    expect(signalsOf({ type: 'ringFell', fight: FIGHT, tick: TICK } as SimEvent, memory)).toEqual([at('ringFell')]);
    const SLOT = 0;
    expect(signalsOf(fires(SLOT, WORD, THIRD_WORD, true), memory)).toEqual([at('weaponFired', WORD, THIRD_WORD), at('weaponFired.last', WORD)]);
    expect(signalsOf(fires(SLOT, WORD, THIRD_WORD, false), memory)).toEqual([at('weaponFired', WORD, THIRD_WORD)]);
    expect(signalsOf(fires(SLOT, WORD, THIRD_WORD), memory)).toEqual([at('weaponFired', WORD, THIRD_WORD)]);
  });
});

// engine.ts. 23 lived on the quick list, and on tests/sound/count.test.ts, which starts no engine. Caught
// here, 19: l.196, l.208, l.247 (the second of the two), l.273, l.328 (four), l.352, l.358, l.369, l.385,
// l.391, l.414, l.421 (four), l.461.
// EQUAL, four. l.247, the first `||` turned `&&`: a loop's voice has a volume of its own where the budget hands
// a ramp and nowhere else, so the two halves are true together. l.289, `||` turned `&&`: with no time or no
// voice before, the time since is no number and no comparison with it holds. l.396, `false` turned `true`:
// `voice` hands null only before the tap or with no buffer, and l.391 has left by then. l.408, `&&` turned
// `||`: the time kept is read only where the budget holds a time.
describe('src/sound/engine.ts: the voices of the engine', () => {
  /** Made figures of the test, none the plan's: a time of the audio context, a ramp's and a window's length, a rate no voice was given. */
  const NOW_S = 12;
  const RAMP_S = 0.5;
  const WINDOW_S = 0.25;
  const UNTOUCHED = ELITE_RATE + 1;
  /** Caps of the test's own: room for one voice, and for two. */
  const ONE = 1;
  const TWO = ONE + 1;
  const NONE = 0;
  const BUFFER = { name: 'a decoded buffer of a test' };
  /** What the volume of a made context can do: set a value at a time, run a ramp, both or neither. */
  type Can = 'both' | 'set' | 'ramp' | 'neither';
  interface FakeSource extends SourceLike { started: number; stops: (number | undefined)[]; playbackRate: { value: number } }
  /** A stand-in for the browser's audio context: it keeps the voices it made and what each was told. */
  class FakeContext implements ContextLike {
    state = 'running';
    currentTime = NOW_S;
    readonly destination = { name: 'destination' };
    readonly sources: FakeSource[] = [];
    readonly told: string[] = [];
    constructor(private readonly can: Can = 'both') {}
    resume(): Promise<void> {
      return Promise.resolve();
    }
    createGain(): GainLike {
      const told = this.told;
      const set = this.can === 'both' || this.can === 'set';
      const ramp = this.can === 'both' || this.can === 'ramp';
      return {
        gain: {
          value: ONE,
          ...(set ? { setValueAtTime() { told.push('set'); } } : {}),
          ...(ramp ? { linearRampToValueAtTime() { told.push('ramp'); } } : {}),
        },
        connect: (to) => to,
      };
    }
    createBufferSource(): FakeSource {
      const source: FakeSource = {
        buffer: null, loop: false, started: 0, stops: [], playbackRate: { value: UNTOUCHED },
        connect: (to) => to, start() { this.started++; }, stop(at?: number) { this.stops.push(at); },
      };
      this.sources.push(source);
      return source;
    }
  }
  function engine(budget: SoundBudget, can: Can = 'both') {
    const context = new FakeContext(can);
    const sound = new SoundEngine(() => context, planLevels(), budget);
    sound.tap();
    return { sound, context };
  }
  const once = (cue: string): boolean => !isLoop(cue);
  const effects = CUE_IDS.filter((cue) => once(cue) && factsOf(cue).effect && !factsOf(cue).hurt);
  const aLoop = LOOP_CUES.find((cue) => !(cue in musicList))!;
  const aCue = effects.find((cue) => !isCut(cue))!;

  it('a loop asked for before it had a buffer gets its voice when the buffer comes', () => {
    const { sound, context } = engine({});
    expect(sound.fire(aLoop)).toBe(false);
    expect(sound.sounding(aLoop)).toBe(false);
    sound.hold(aLoop, BUFFER);
    expect(sound.sounding(aLoop)).toBe(true);
    expect(context.sources.map((source) => [source.loop, source.started])).toEqual([[true, ONE]]);
  });

  it('a voice is at the rate of an elite form\'s move only where the firing says low: a plain firing, a moment that names no low cue and a loop leave the rate alone', () => {
    // src/sound/engine.ts, SourceLike.playbackRate: "The engine sets it on the voice of a cue that plays low
    // (src/sound/elite.ts) and leaves every other voice at the browser's own"; `fire`: "A loop has one voice
    // and one rate".
    const { sound, context } = engine({});
    sound.hold(aCue, BUFFER);
    sound.hold(aLoop, BUFFER);
    expect(sound.fire(aCue)).toBe(true);
    sound.hear({ end: [], fire: [aCue] });
    expect(sound.fire(aLoop)).toBe(true);
    sound.hear({ end: [], fire: [aCue], low: [] });
    expect(context.sources.map((source) => source.playbackRate.value)).toEqual([UNTOUCHED, UNTOUCHED, UNTOUCHED, UNTOUCHED]);
    // The control: the same cue fired low, by itself and in a moment that names it low.
    expect(sound.fire(aCue, true)).toBe(true);
    sound.hear({ end: [], fire: [aCue], low: [aCue] });
    expect(context.sources.slice(-TWO).map((source) => source.playbackRate.value)).toEqual([ELITE_RATE, ELITE_RATE]);
  });

  it('a loop ends at once in a browser whose volume knows half of a ramp, the setting of a value or the ramp alone, as in one that knows neither', () => {
    // src/sound/engine.ts, the PICK at `loopVoice`: "A browser whose volume knows no ramp, or whose context
    // tells no time, ends the loop at once, as before."
    for (const can of ['set', 'ramp', 'neither'] satisfies Can[]) {
      const { sound, context } = engine({ rampS: RAMP_S }, can);
      sound.hold(aLoop, BUFFER);
      expect(sound.fire(aLoop), can).toBe(true);
      sound.stop(aLoop);
      expect(context.sources.map((source) => source.stops), can).toEqual([[undefined]]);
      expect(context.told, can).toEqual([]);
    }
    // The control: a volume that knows both runs the ramp, and the voice stops at the ramp's end.
    const { sound, context } = engine({ rampS: RAMP_S });
    sound.hold(aLoop, BUFFER);
    expect(sound.fire(aLoop)).toBe(true);
    sound.stop(aLoop);
    expect(context.told).toEqual(['set', 'ramp']);
    expect(context.sources.map((source) => source.stops)).toEqual([[NOW_S + RAMP_S]]);
  });

  it('a budget of the window of one play alone holds the window, and counts no voice', () => {
    // game-plan/SOUND.md l.166: "one play for an attack inside 0.05 s however many bodies it strikes".
    const { sound, context } = engine({ onceWindowS: WINDOW_S });
    sound.hold(aCue, BUFFER);
    expect(sound.fire(aCue)).toBe(true);
    expect(sound.fire(aCue)).toBe(false);
    context.currentTime = NOW_S + WINDOW_S;
    expect(sound.fire(aCue)).toBe(true);
    // src/sound/engine.ts, `live`: "kept only where the budget counts voices".
    expect(sound.effects).toBe(NONE);
  });

  it('a voice the budget took for a new one is no voice a cut can stop: the cut stops the voice that sounds', () => {
    // src/sound/engine.ts, `forget`: "A voice is over (it played out, was cut or was taken): it holds no place".
    const aCut = effects.find((cue) => isCut(cue));
    expect(aCut, 'a cue a moment cuts short that counts among the effects').toBeDefined();
    const { sound, context } = engine({ effectVoices: ONE });
    sound.hold(aCut!, BUFFER);
    expect(sound.fire(aCut!)).toBe(true);
    expect(sound.fire(aCut!)).toBe(true);
    const [taken, sounds] = context.sources;
    expect(taken!.stops).toEqual([undefined]);
    expect(sound.shotsOf(aCut!)).toBe(ONE);
    sound.cut(aCut!);
    expect(sounds!.stops).toEqual([undefined]);
    expect(taken!.stops).toEqual([undefined]);
    expect(sound.shotsOf(aCut!)).toBe(NONE);
  });

  it('a voice that played out is no voice a cut can stop', () => {
    const aCut = CUT_CUES.find(once)!;
    const { sound, context } = engine({});
    sound.hold(aCut, BUFFER);
    expect(sound.fire(aCut)).toBe(true);
    expect(sound.fire(aCut)).toBe(true);
    expect(sound.shotsOf(aCut)).toBe(TWO);
    const [first, second] = context.sources;
    // The browser says the first, the oldest, has played out; the second sounds on.
    first!.onended!({} as never);
    expect(sound.shotsOf(aCut)).toBe(ONE);
    sound.cut(aCut);
    expect(second!.stops).toEqual([undefined]);
    expect(first!.stops).toEqual([]);
    expect(sound.shotsOf(aCut)).toBe(NONE);
  });

  it('with the effects full, the voice taken is the oldest of the lowest group, though a voice of a higher group is older', () => {
    // game-plan/SOUND.md l.164, l.171: "A lower group never takes a voice from a higher one"; src/sound/
    // engine.ts, the PICK at `room`: "the oldest voice of the lowest group".
    const high = effects.find((cue) => effects.some((other) => factsOf(other).place > factsOf(cue).place))!;
    const low = effects.find((cue) => factsOf(cue).place > factsOf(high).place)!;
    const { sound, context } = engine({ effectVoices: TWO });
    for (const cue of [high, low]) sound.hold(cue, BUFFER);
    // The higher group's voice is the older; then the lower's; then a new one of the higher group.
    expect(sound.fire(high)).toBe(true);
    expect(sound.fire(low)).toBe(true);
    expect(sound.fire(high)).toBe(true);
    expect(context.sources.map((source) => source.stops)).toEqual([[], [undefined], []]);
  });

  it('a firing that starts no voice takes none: a cue with no buffer, at the effects full', () => {
    const [sounds, silent] = effects.filter((cue) => !isCut(cue) && factsOf(cue).place === factsOf(aCue).place);
    expect(silent, 'two cues of one group').toBeDefined();
    const { sound, context } = engine({ effectVoices: ONE });
    sound.hold(sounds!, BUFFER);
    expect(sound.fire(sounds!)).toBe(true);
    expect(sound.fire(silent!)).toBe(false);
    expect(context.sources.map((source) => source.stops)).toEqual([[]]);
    expect(sound.effects).toBe(ONE);
  });

  it('a voice that is no effect, the music\'s, asks no room of the effects: it starts at the effects full and takes none', () => {
    // game-plan/SOUND.md l.164: "at most 16 effect voices beside the music and one ambience bed".
    const beside = CUE_IDS.find((cue) => once(cue) && !factsOf(cue).effect);
    expect(beside, 'a cue played once that is no effect').toBeDefined();
    const hurt = CUE_IDS.find((cue) => once(cue) && factsOf(cue).hurt);
    expect(hurt, 'the hurt sound').toBeDefined();
    // A voice no new one may take (the hurt sound's), then one a voice of the other's group might take.
    const takeable = effects.find((cue) => factsOf(cue).place >= factsOf(beside!).place);
    for (const full of [hurt!, ...(takeable === undefined ? [] : [takeable])]) {
      const { sound, context } = engine({ effectVoices: ONE });
      for (const cue of [full, beside!]) sound.hold(cue, BUFFER);
      expect(sound.fire(full), full).toBe(true);
      expect(sound.fire(beside!), full).toBe(true);
      expect(context.sources.map((source) => source.stops), full).toEqual([[], []]);
    }
  });
});

// pairing.ts. 14 lived on the quick list. Dead on tests/sound/count.test.ts: l.145 (the cues that wait).
// Caught here: l.102, a second half that asks for one cue alone.
// NOT REACHED TODAY, 12, not asked of the slow files: seven at l.22, one at l.28, two at l.35 (the lines held
// ahead of the data's view: src/sound/pairing-ahead.json holds none today), one at l.73 and one at l.84 (the
// throws for two tracks at one trigger and at one key).
describe('src/sound/pairing.ts: the cues of a signal', () => {
  /** The signals the pairing names whole (no `*` in the key), each once. */
  const named: Signal[] = [];
  for (const cue of CUE_IDS) {
    for (const pair of pairing[cue]!) {
      if (pair.key.split(KEY_JOIN).includes(ANY)) continue;
      if (!named.some((one) => one.trigger === pair.trigger && one.key === pair.key)) named.push({ trigger: pair.trigger, key: pair.key });
    }
  }

  it('the second half of one happening asks for nothing its first half asked for, be it one cue or several; a first half that asked for nothing takes nothing away', () => {
    // src/sound/pairing.ts, cuesOf, HIS RULING (the map's row O1009: "no second ask, on the sound's side").
    const NOTHING: Signal = { trigger: TRIGGER_NAMES[0]!, key: keyOf(WORD, OTHER_WORD, THIRD_WORD) };
    expect(cuesOf(NOTHING)).toEqual([]);
    /** How many cues the signals asked for, by count: one, and more than one, must both be met. */
    const met = new Set<boolean>();
    for (const signal of named) {
      const cues = cuesOf(signal);
      if (cues.length === 0) continue;
      met.add(cues.length > 1);
      const name = `${signal.trigger} ${signal.key}`;
      expect(cuesOf({ ...signal, after: signal }), name).toEqual([]);
      expect(cuesOf({ ...signal, after: NOTHING }), name).toEqual(cues);
    }
    expect([...met].sort()).toEqual([false, true]);
  });
});
