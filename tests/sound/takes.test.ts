// EVERY TAKE IS KEPT, AND THE SAME TAKE NEVER PLAYS TWICE IN A ROW (game-plan/SOUND.md section 5.2, PROPOSALS of
// the plan).
//
// THE PLAN:
//   l.135: "A take is a different recording of the same sound, and every take is kept."
//   l.136: "PROPOSAL, done in code at no credit: the same take never plays twice in a row; ..."
//   l.133: of a row that is a set of surfaces, "Each take is the only take of its surface, so it is a first take
//     and not a further take."
//   l.138: "A row with more than 5 takes in the list is a set of different surfaces under one name, not a sound
//     heard more often; its name says so." The words of every take of a set stand in game-plan/sound/SETS.tsv.
//   game-plan/sound/cues.tsv, the bell of two banks: "one take for each of the TWO banks, so that the ear knows
//     the bank".
//   The list's column `takes`: how many takes a row has.
//
// HIS RULING (the lead's mail cm209 of Dec 12, 2026): "you pick your next piece inside your own folders, with its
// reason in your record, and build on ... a failing test first."
//
// READ BEFORE THE TEST (the tree of d780d1be): the engine holds ONE buffer a cue (src/sound/engine.ts, `hold`:
// `this.buffers.set(cue, buffer)`): a second buffer laid in for a cue takes the place of the first. So of a row of
// three takes one alone can sound, and it sounds at every voice: the same take twice in a row, each time. An older
// head of mine held the rule over main alone (321bb3f6, not under this line); it sent EVERY row of more than one
// take round, the sets too: the wall of another land, the bell of the other bank. This file takes its place.
//
// No file of sound exists today: the takes this file rides with are made ones of its own, each a thing that names
// its cue and its place among the takes handed. No number of the game is typed here: each is asked of the data.
//
// WHAT IS HELD:
//   (A) THE PLAN'S WORDS stand; the list has rows of more than one take, played once and looped; every row's
//       count of takes is a whole number of one or more; the rows whose takes are one a thing (src/sound/vary.ts,
//       `oneAThing`) are the rows of game-plan/sound/SETS.tsv and the rows that say "one take for each", no other.
//   (B) NEVER TWICE IN A ROW, AND EVERY TAKE HEARD: for every row of more than one take that plays once and is
//       no set, with its takes laid in, no voice plays the take of the voice before it, and each take sounds;
//       every such row in one engine, their firings one among the other: a row's round is its own.
//   (C) A FIRING THAT STARTS NO VOICE MOVES NO TAKE ON: with firings refused between the voices (inside the
//       window of one play; under a cover), still no voice plays the take of the voice before it.
//   (D) ONE TAKE, NO TAKE, A TAKE HANDED TWICE, AND `hold` AS IT WAS: a row with one take held plays it at every
//       voice; a cue with no take held starts no voice; a take handed twice in one laying is one take; a buffer
//       laid in by `hold` takes the place of every take held, and a laying of no takes leaves the cue none.
//   (E) A LOOP of more than one take that is no set starts on another take each time it begins anew, and its
//       voice is told the two loop points that came beside the take it plays (l.215), each take its own.
//   (F) A SET IS NOT SENT ROUND: a row whose takes are one a thing plays the take handed first at every voice,
//       however many are laid in; handed the one take of its place alone, it plays that one.
//   (G) THE ROUND GOES ON OVER A NEW LAYING: with the takes laid in again between two voices, in the same order,
//       the other way round, or without the take last played, no voice plays the take of the voice before it.
//   (H) UNDER THE PLAN'S BUDGET as under none: every voice that starts follows the rule.
//
// PICKS of the cure (src/sound/engine.ts), each the reading easiest to undo, for the first listening stop; they go
// on from the fifty-five of src/sound/budget.ts:
//  56. THE TAKES OF A CUE ARE LAID IN WHOLE, by a call of their own (`holdTakes`), each a buffer and beside it its
//      loop points where its file has them. `hold` keeps its reading: one buffer, which takes the place of what
//      was held, so that a buffer decoded anew (l.215: "Only the playing music track is held decoded") piles up
//      no take. To undo: `holdTakes`.
//  57. THE TAKES GO ROUND in the order they were handed, the first take first. l.136 says what never happens, not
//      how the next take is found, and the engine reads no chance of the machine. This file holds the plan's
//      words and not the round: a draw that never gives the last take again passes it too. To undo: `nextTake`.
//  58. A ROW WHOSE TAKES ARE ONE A THING IS NOT SENT ROUND (l.133, l.138; told by the row's own words, as
//      src/sound/vary.ts tells it): it plays the take handed first. Whoever holds the files hands the take of
//      the place first, or alone: the engine is told no land and no bank. To undo: the line of `oneAThing` in
//      `nextTake`.
//  59. A TAKE IS TOLD BY ITS BUFFER: the same buffer twice in one laying is one take.
//  60. THE ROUND GOES ON OVER A NEW LAYING: where the take last played is among those laid in anew, the next
//      voice plays the one after it there; where it is not, the first.
//
// NOT HELD, each said: WHICH take of a set sounds (the wall of the land ridden, the ground of the land, the bell
// of the chosen bank): no file exists, nothing hands a take, and no signal of the rules tells the bank; that the
// files of a row are as many as its `takes`; "from the same takes" of the gems' chain by ear (l.109; nothing is
// heard, ElevenLabs is 0); a draw of the takes by chance. Music: a track has no takes in the list.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { musicList, soundCues } from '../../src/data/index';
import { CUE_IDS, SoundEngine, isLoop, oneAThing, planBudget, planLevels } from '../../src/sound/index';
import type { ContextLike, GainLike, LoopPoints, SoundBudget, SourceLike } from '../../src/sound/index';
import { ROOT } from './gen/pairing-gen';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

const PLAN = readFileSync(join(ROOT, 'game-plan/SOUND.md'), 'utf8');
/** The plan's list of the sets' takes, a line a take; its first column is the row's id, its first line the columns' names. */
const SETS = readFileSync(join(ROOT, 'game-plan/sound/SETS.tsv'), 'utf8');
/** The plan's own words (game-plan/SOUND.md l.135, l.136, l.133, l.138). */
const KEPT = 'A take is a different recording of the same sound, and every take is kept.';
const THE_RULE = 'the same take never plays twice in a row';
const ONLY_TAKE = 'Each take is the only take of its surface, so it is a first take and not a further take.';
const A_SET = 'is a set of different surfaces under one name, not a sound heard more often; its name says so';
/** The list's own words of a row whose takes are one a thing and that is no row of SETS.tsv (game-plan/sound/cues.tsv). */
const FOR_EACH = 'one take for each';

const rows = soundCues as Readonly<Record<string, Record<string, string | number | null> | undefined>>;
/** The takes of a row, as the list writes them (the column `takes`). */
const takesOf = (cue: string): number => Number(rows[cue]?.['takes']);

/** Counts of a test, not numbers of the game. */
const NONE = 0;
const ONE = 1;
const FULL = 1;
/** One take: a row that has no other. */
const ONE_TAKE = 1;
/** The times a test goes round a row's takes: a count of the test, any number over one. */
const ROUNDS = 3;
/** The start of the audio context's own time, in its seconds, and the step of a test from one firing to the next. */
const START_S = 0;
const STEP_S = 1;
/** The parts a test cuts the window of one play in. */
const PARTS = 2;
/** Made seconds of this file, not the game's and not a file's: where the made loop of a first take begins and ends, and how far the next take's lie from it. */
const LOOP_START_S = 2;
const LOOP_END_S = 30;
const LOOP_STEP_S = 0.25;

const effects = CUE_IDS.filter((cue) => !(cue in musicList));
/** The rows of more than one take; of them the sets, and the others that play once and that loop. */
const many = effects.filter((cue) => takesOf(cue) > ONE_TAKE);
const sets = many.filter((cue) => oneAThing(cue));
const manyOnce = many.filter((cue) => !isLoop(cue) && !oneAThing(cue));
const manyLoops = many.filter((cue) => isLoop(cue) && !oneAThing(cue));
/** A row that plays once and has one take. */
const single = effects.filter((cue) => !isLoop(cue) && takesOf(cue) === ONE_TAKE);

/** A made buffer of a test: it names its cue and its place among the takes handed. */
interface Made { cue: string; take: number }
/** A take as the cure takes it: a buffer and, beside it, the two loop points of its file where it has them. */
interface Take { buffer: unknown; points?: LoopPoints }
/** `holdTakes` as the cure makes it: the takes of a cue, laid in whole. */
type HoldTakes = (cue: string, takes: readonly Take[]) => void;

const madeFor = (cue: string, count: number = takesOf(cue)): Made[] => Array.from({ length: count }, (_, take) => ({ cue, take }));
/** The made loop points of a made take: each take of a cue its own. */
const pointsOf = (made: Made): LoopPoints => ({ startS: LOOP_START_S + made.take * LOOP_STEP_S, endS: LOOP_END_S + made.take * LOOP_STEP_S });

/**
 * Lays the takes of a cue in: by the cure's own call where the engine has it, and on a tree that has none as that
 * tree takes them, one buffer after the other through `hold`.
 */
function lay(sound: SoundEngine, cue: string, takes: readonly Take[]): void {
  const whole = (sound as unknown as { holdTakes?: HoldTakes }).holdTakes;
  if (whole !== undefined) whole.call(sound, cue, takes);
  else for (const take of takes) sound.hold(cue, take.buffer, take.points);
}
const plain = (made: readonly Made[]): Take[] => made.map((buffer) => ({ buffer }));

/** What a voice was told of its loop at the moment it started. */
interface Told { loop: boolean; loopStart: number | undefined; loopEnd: number | undefined }
interface FakeSource extends SourceLike {
  started: number;
  atStart: Told | null;
}

/** A stand-in for the browser's audio context, with a time of its own that a test sets; it keeps every voice made. */
class FakeContext implements ContextLike {
  state = 'running';
  currentTime: number | undefined = START_S;
  readonly destination = { way: 'out' };
  readonly sources: FakeSource[] = [];
  resume(): Promise<void> {
    this.state = 'running';
    return Promise.resolve();
  }
  createGain(): GainLike {
    return { gain: { value: FULL }, connect: (to) => to };
  }
  createBufferSource(): FakeSource {
    const source: FakeSource = {
      buffer: null, loop: false, started: NONE, atStart: null,
      connect: (to) => to,
      start() {
        this.started++;
        this.atStart = { loop: this.loop, loopStart: this.loopStart, loopEnd: this.loopEnd };
      },
      stop() { /* a voice of a test is never heard */ },
    };
    this.sources.push(source);
    return source;
  }
}

/** An engine that holds nothing yet, tapped, under a budget (none: every firing is a voice). */
function engine(budget: SoundBudget = {}) {
  const context = new FakeContext();
  const sound = new SoundEngine(() => context, planLevels(), budget);
  sound.tap();
  /** Fires a cue at a time of the context. */
  const at = (cue: string, s: number): boolean => {
    context.currentTime = s;
    return sound.fire(cue);
  };
  /** The voices started, in their order. */
  const voices = (): FakeSource[] => context.sources.filter((source) => source.started > NONE);
  /** The made buffers the voices started played, in their order. */
  const heard = (): Made[] => voices().map((source) => source.buffer as Made);
  return { sound, at, voices, heard };
}

/**
 * What is wrong with the takes a row's voices played, in the plan's words; nothing where nothing is. `least` is
 * the fewest voices the firings should have started; with `each` off it is not asked that every take was heard.
 */
function faultsOf(cue: string, heard: readonly Made[], least: number, held: readonly Made[], each = true): string[] {
  const faults: string[] = [];
  if (heard.length < least) faults.push(`${cue}: ${heard.length} voices, of at least ${least} that should have started`);
  if (heard.some((take) => !held.includes(take))) faults.push(`${cue}: a voice played a buffer that is no take of it`);
  const again = heard.filter((take, i) => i > NONE && take === heard[i - ONE]).length;
  if (again > NONE) faults.push(`${cue}: the same take ${again} times twice in a row in ${heard.length} voices`);
  const unheard = held.filter((take) => !heard.includes(take)).length;
  if (each && unheard > NONE) faults.push(`${cue}: ${unheard} of its ${held.length} takes never heard in ${heard.length} voices`);
  return faults;
}

describe('the takes of a sound: every take is kept, and the same take never plays twice in a row (game-plan/SOUND.md l.135, l.136)', () => {
  it('(A) the plan writes the rule; the list has rows of more than one take, played once and looped, each count a whole number of one or more; the rows whose takes are one a thing are those of SETS.tsv and those that say so, no other', () => {
    for (const words of [KEPT, THE_RULE, ONLY_TAKE, A_SET]) expect(PLAN, words).toContain(words);
    expect(manyOnce.length).toBeGreaterThan(NONE);
    expect(manyLoops.length).toBeGreaterThan(NONE);
    expect(single.length).toBeGreaterThan(NONE);
    expect(effects.filter((cue) => !(Number.isInteger(takesOf(cue)) && takesOf(cue) >= ONE_TAKE))).toEqual([]);
    const [, ...lines] = SETS.split('\n').filter((line) => line.trim() !== '');
    const listed = new Set(lines.map((line) => line.split('\t')[NONE]!));
    expect(listed.size).toBeGreaterThan(NONE);
    const said = effects.filter((cue) => String(rows[cue]?.['plays_when'] ?? '').includes(FOR_EACH));
    expect(said.length).toBeGreaterThan(NONE);
    const want = effects.filter((cue) => listed.has(cue) || said.includes(cue));
    expect([...listed].filter((cue) => !effects.includes(cue)), 'a row of SETS.tsv that is no row of the list').toEqual([]);
    expect(effects.filter((cue) => oneAThing(cue))).toEqual(want);
    // Each of them has more than one take: it is a row this file rides.
    expect(sets).toEqual(want);
    // A set's takes in the list are as many as its lines in SETS.tsv.
    for (const cue of listed) expect(lines.filter((line) => line.split('\t')[NONE] === cue).length, cue).toBe(takesOf(cue));
    console.log(`takes: ${manyOnce.length} rows of more than one take that play once and ${manyLoops.length} that loop, no set among them; ${sets.length} rows whose takes are one a thing (${sets.join(', ')}); ${single.length} rows of one take that play once`);
  });

  it('(B) with its takes laid in, no voice of a row plays the take of the voice before it, and every take is heard: every row in one engine, their firings one among the other', () => {
    const { sound, at, heard } = engine();
    const held = new Map(manyOnce.map((cue) => [cue, madeFor(cue)]));
    for (const [cue, takes] of held) lay(sound, cue, plain(takes));
    // As many voices of every row as go ROUNDS times round the row of the most takes.
    const voices = ROUNDS * Math.max(...manyOnce.map(takesOf));
    const faults: string[] = [];
    for (let n = NONE; n < voices; n += ONE) for (const cue of manyOnce) if (!at(cue, START_S + n * STEP_S)) faults.push(`${cue}: a firing under no budget started no voice`);
    const all = heard();
    faults.push(...manyOnce.flatMap((cue) => faultsOf(cue, all.filter((take) => take.cue === cue), voices, held.get(cue)!)));
    expect(faults).toEqual([]);
  });

  it('(C) a firing that starts no voice moves no take on: with firings refused between the voices, inside the window of one play and under a cover, still no voice plays the take before it', () => {
    const window = planBudget().onceWindowS;
    expect(window).toBeGreaterThan(NONE);
    const faults: string[] = [];
    let refused = NONE;
    for (const cue of manyOnce) {
      const { sound, at, heard } = engine({ onceWindowS: window! });
      const held = madeFor(cue);
      lay(sound, cue, plain(held));
      const voices = ROUNDS * held.length;
      for (let n = NONE; n < voices; n += ONE) {
        // A voice at each step after the last; between two voices a firing inside the window of one play, which
        // the budget may refuse, and one under a cover, which starts none.
        const s = START_S + n * STEP_S;
        if (!at(cue, s)) faults.push(`${cue}: no voice a whole step after the last`);
        if (!at(cue, s + window! / PARTS)) refused += ONE;
        sound.cover();
        if (at(cue, s + STEP_S / PARTS)) faults.push(`${cue}: a voice under a cover`);
        sound.uncover();
      }
      faults.push(...faultsOf(cue, heard(), voices, held));
    }
    // The window is one the clause rides: some firing inside it was refused.
    expect(refused).toBeGreaterThan(NONE);
    expect(faults).toEqual([]);
  });

  it('(D) one take held plays at every voice; no take held starts no voice; a take handed twice in one laying is one; a buffer laid in by `hold` takes the place of every take, and a laying of no takes leaves none', () => {
    const faults: string[] = [];
    for (const cue of single) {
      const { sound, at, heard } = engine();
      if (at(cue, START_S)) faults.push(`${cue}: a voice with no take held`);
      const [only] = madeFor(cue);
      lay(sound, cue, plain([only!]));
      for (let n = NONE; n < ROUNDS; n += ONE) at(cue, START_S + n * STEP_S);
      if (heard().length !== ROUNDS || heard().some((take) => take !== only)) faults.push(`${cue}: its one take not played at each of ${ROUNDS} voices`);
    }
    for (const cue of manyOnce) {
      const { sound, at, heard } = engine();
      const held = madeFor(cue);
      // Each take twice in a row in the one laying, and once more after all the others, the last first: as many takes as before.
      lay(sound, cue, plain([...held.flatMap((take) => [take, take]), ...[...held].reverse()]));
      const voices = ROUNDS * held.length;
      for (let n = NONE; n < voices; n += ONE) at(cue, START_S + n * STEP_S);
      faults.push(...faultsOf(cue, heard(), voices, held));
      // One buffer laid in by `hold`: it alone sounds from here on.
      const [other] = madeFor(cue, ONE_TAKE);
      const before = heard().length;
      sound.hold(cue, other);
      for (let n = NONE; n < ROUNDS; n += ONE) at(cue, START_S + (voices + n) * STEP_S);
      const after = heard().slice(before);
      if (after.length !== ROUNDS || after.some((take) => take !== other)) faults.push(`${cue}: after a buffer laid in by hold, ${after.filter((take) => take !== other).length} of ${after.length} voices played another`);
      // No takes laid in: the cue has none, and starts no voice.
      lay(sound, cue, []);
      if (sound.has(cue)) faults.push(`${cue}: held after a laying of no takes`);
      if (at(cue, START_S + (voices + ROUNDS) * STEP_S)) faults.push(`${cue}: a voice after a laying of no takes`);
    }
    expect(faults).toEqual([]);
  });

  it('(E) a loop of more than one take that is no set starts on another take each time it begins anew, and its voice is told the loop points that came beside the take it plays', () => {
    const faults: string[] = [];
    for (const cue of manyLoops) {
      const { sound, voices, heard } = engine();
      const held = madeFor(cue);
      lay(sound, cue, held.map((buffer) => ({ buffer, points: pointsOf(buffer) })));
      const rounds = ROUNDS * held.length;
      for (let n = NONE; n < rounds; n += ONE) {
        if (!sound.fire(cue)) faults.push(`${cue}: the loop did not begin`);
        // Asked again while it sounds, a loop starts no second voice and moves to no other take.
        if (sound.fire(cue)) faults.push(`${cue}: a second voice of a loop that sounds`);
        sound.hear({ end: [cue], fire: [] });
      }
      faults.push(...faultsOf(cue, heard(), rounds, held));
      for (const voice of voices()) {
        const want = pointsOf(voice.buffer as Made);
        const told = voice.atStart;
        if (told?.loop !== true || told.loopStart !== want.startS || told.loopEnd !== want.endS) faults.push(`${cue}: a voice of take ${(voice.buffer as Made).take} told ${JSON.stringify(told)}, not its own two points ${JSON.stringify(want)}`);
      }
    }
    expect(faults).toEqual([]);
  });

  it('(F) a set is not sent round: a row whose takes are one a thing plays the take handed first at every voice, however many are laid in; handed the one take of its place alone, it plays that one', () => {
    const faults: string[] = [];
    /** Starts `count` voices of a cue, a loop ended after each so that it begins anew. */
    const begin = (cue: string, count: number, e: ReturnType<typeof engine>, from: number): void => {
      for (let n = NONE; n < count; n += ONE) {
        if (!e.at(cue, START_S + (from + n) * STEP_S)) faults.push(`${cue}: a firing under no budget started no voice`);
        if (isLoop(cue)) e.sound.hear({ end: [cue], fire: [] });
      }
    };
    for (const cue of sets) {
      const held = madeFor(cue);
      const voices = ROUNDS * held.length;
      // Every take of the set laid in: the first handed sounds, and no other.
      const all = engine();
      lay(all.sound, cue, plain(held));
      begin(cue, voices, all, NONE);
      const others = all.heard().filter((take) => take !== held[NONE]).length;
      if (all.heard().length !== voices || others > NONE) faults.push(`${cue}: of ${all.heard().length} voices ${others} played a take that is not the first handed (${held.length} laid in)`);
      // The one take of a place laid in alone, here the last of the list: that one sounds.
      const one = engine();
      const place = held[held.length - ONE]!;
      lay(one.sound, cue, plain([place]));
      begin(cue, voices, one, NONE);
      if (one.heard().length !== voices || one.heard().some((take) => take !== place)) faults.push(`${cue}: the one take of a place, laid in alone, not played at each of ${voices} voices`);
      // Another place laid in after it (the land changed): from here on that one.
      const next = held[NONE]!;
      lay(one.sound, cue, plain([next]));
      const before = one.heard().length;
      begin(cue, voices, one, voices);
      const after = one.heard().slice(before);
      if (after.length !== voices || after.some((take) => take !== next)) faults.push(`${cue}: after the take of another place was laid in, not that one at each of ${voices} voices`);
    }
    expect(faults).toEqual([]);
  });

  it('(G) the round goes on over a new laying: with the takes laid in again between two voices, the same way, the other way round or without the take last played, no voice plays the take of the voice before it', () => {
    const faults: string[] = [];
    for (const cue of manyOnce) {
      const { sound, at, heard } = engine();
      const held = madeFor(cue);
      const ways: ((last: Made | undefined) => Made[])[] = [
        () => [...held],
        () => [...held].reverse(),
        // Without the take last played, where the row has takes enough to leave two; else as they were.
        (last) => (held.length > PARTS ? held.filter((take) => take !== last) : [...held]),
        () => [...held],
      ];
      lay(sound, cue, plain(held));
      const voices = ROUNDS * held.length * ways.length;
      for (let n = NONE; n < voices; n += ONE) {
        if (!at(cue, START_S + n * STEP_S)) faults.push(`${cue}: a firing under no budget started no voice`);
        const last = heard()[heard().length - ONE];
        lay(sound, cue, plain(ways[n % ways.length]!(last)));
      }
      // Which takes sound hangs on the layings; that none sounds twice in a row does not.
      faults.push(...faultsOf(cue, heard(), voices, held, false));
    }
    expect(faults).toEqual([]);
  });

  it('(H) under the plan\'s budget as under none: every voice that starts plays another take than the voice before it, and every take is heard', () => {
    const faults: string[] = [];
    for (const cue of manyOnce) {
      const { sound, at, heard } = engine(planBudget());
      const held = madeFor(cue);
      lay(sound, cue, plain(held));
      const firings = ROUNDS * held.length;
      for (let n = NONE; n < firings; n += ONE) at(cue, START_S + n * STEP_S);
      // The plan's budget may refuse a firing; a row is heard here as often as it has takes at the least.
      faults.push(...faultsOf(cue, heard(), held.length, held));
    }
    expect(faults).toEqual([]);
  });
});
