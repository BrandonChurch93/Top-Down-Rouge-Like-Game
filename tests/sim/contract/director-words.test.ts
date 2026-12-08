// THE WORDS TWO MODULES SHARE IN A BAG (OWED O433, O43, O44 and the row of `pending` and `crossing`; the
// lead's yes of Dec 6, 2026, 10:05 PM MT: "the contract names the shared words and holds the one reader of
// each ...; the data stays where it lies; NO HASH MOVES"). The enemies read six words of the director's own
// bag, and the director carries two words of a withdrawn elite's bag, each by a typed string of its own.
// src/sim/contract/director-words.ts names them and holds the ONE reading of each:
//   lessonOf (the lesson's beat: ENEMIES-behaviours.md, "Give the first clear lesson tell its reserved place"),
//   ringGapAt (BALANCE.md, "a 2 L gap always open"), crossingAt (a ground stampede's crossing inside walls),
//   promisedBodies (the bodies the running warnings have promised),
//   carryOf and carryBack (ENEMIES-bosses.md, "each keeping its own health and attack timers"),
// and the guard directorWordsStray, a row of the bed.
// Held here: the names, each reading as its reader of today reads it, that no reading writes, the guard, the
// sentences with the plan's lines, and that the bed asks the guard. The readers of the enemies and of the
// director are their owner's, turned by him.
// No number of the game is typed: the lengths and the times are settings of the plan.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import * as contract from '../../../src/sim/contract/index';
import { NO_TICK, addEnemy, hashState, makeFixture } from '../../../src/sim/contract/index';
import type { Enemy, Fixture, Json, JsonObject, State, Vec } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const BODY = settingNumber('rider_body_radius_L');
/** A while of this file's clock: a time of the plan, of no meaning here but its length. */
const A_WHILE_S = settingNumber('victory_settle_s');
const ROOT = path.resolve(__dirname, '../../..');
/** Three fills of this file, no numbers of the game: nought, the least step of a count, and a half. */
const NOUGHT = 0;
const ONE = 1;
const HALF = ONE / (ONE + ONE);
/** The words as this file expects them: the director's, read by the enemies; and a body's, carried by the director. */
const WORDS = ['lessonUntil', 'lessonRole', 'lessonTold', 'gap', 'crossing', 'pending'] as const;
const CARRIED = ['left', 'note'] as const;

interface Lesson { until: number; role: string; told: boolean }
/** The names, the readings and the guard this file is about, taken by name so that the file runs where they are not yet. */
const words = contract as unknown as {
  DIRECTOR_WORDS: readonly string[];
  CARRY_WORDS: readonly string[];
  lessonOf: (state: State) => Lesson | null;
  ringGapAt: (state: State, tick: number) => Vec | null;
  crossingAt: (state: State, tick: number) => number | null;
  promisedBodies: (state: State) => number;
  carryOf: (enemy: Enemy) => JsonObject;
  carryBack: (enemy: Enemy, carry: JsonObject) => void;
  directorWordsStray: (state: State) => string[];
};

/** A fixture whose clock stands a while in, so that a tick behind it and one before it are both ticks. */
function fixture(): Fixture {
  const f = makeFixture({});
  f.state.clock.tick = f.ctx.ticks(A_WHILE_S);
  return f;
}

/** A body of this file beside the rider, with a bag: its fills no number of the game. */
function body(f: Fixture, ai: JsonObject): Enemy {
  const at = { x: f.state.rider.pos.x + BODY + BODY, y: f.state.rider.pos.y };
  return addEnemy(f.state, {
    body: 'enemy_of_this_file', role: '', hpClass: '', form: 'elite', owner: 'enemies', pos: { ...at }, prev: { ...at }, vel: { x: NOUGHT, y: NOUGHT },
    radius: BODY, hurtRadius: BODY, hp: BODY, maxHp: BODY, spawnTick: f.state.clock.tick, onScreenTick: f.state.clock.tick, targetable: true, contact: false, contactClass: 'Graze',
    slowMult: ONE, stunUntil: f.state.clock.tick, carriesGold: false, gone: false, status: {}, ai,
  });
}

/** The comment over a line of the contract's file, as one run of words: the comment's stars, its ticks and its line ends taken out. */
function sentenceOver(line: string): string {
  const text = fs.readFileSync(path.join(ROOT, 'src/sim/contract/director-words.ts'), 'utf8');
  const at = text.indexOf(line);
  expect(at, `the line "${line}" in src/sim/contract/director-words.ts`).toBeGreaterThan(-ONE);
  return text.slice(text.lastIndexOf('/**', at), at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

/** The number of the first line of a plan's file that holds the words, counted from one. */
function planLine(file: string, said: string): number {
  const plan = fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n');
  const line = plan.findIndex((row) => row.includes(said)) + ONE;
  expect(line, said).toBeGreaterThan(NOUGHT);
  return line;
}

describe('the words two modules share in a bag: named by the contract, each with its one reading', () => {
  it('the names: six words of the director\'s bag and two of a body\'s, and the director\'s file holds each of its six by that name', () => {
    expect([...words.DIRECTOR_WORDS]).toEqual([...WORDS]);
    expect([...words.CARRY_WORDS]).toEqual([...CARRIED]);
    const director = fs.readFileSync(path.join(ROOT, 'src/sim/director/index.ts'), 'utf8');
    for (const word of WORDS) expect(director, word).toMatch(new RegExp(`^  ${word}\\??: `, 'm'));
  });

  it('lessonOf reads null where no beat runs: a bag with no word, a beat whose end is the tick, and one behind it', () => {
    const f = fixture();
    const tick = f.state.clock.tick;
    expect(words.lessonOf(f.state)).toBeNull();
    f.state.director.own = { lessonUntil: NOUGHT };
    expect(words.lessonOf(f.state)).toBeNull();
    f.state.director.own = { lessonUntil: tick, lessonRole: 'Charger' };
    expect(words.lessonOf(f.state)).toBeNull();
    f.state.director.own = { lessonUntil: tick - ONE, lessonRole: 'Charger', lessonTold: tick - ONE };
    expect(words.lessonOf(f.state)).toBeNull();
  });

  it('lessonOf reads a running beat: its end, its role, and whether its first tell was seen', () => {
    const f = fixture();
    const tick = f.state.clock.tick;
    const until = tick + f.ctx.ticks(A_WHILE_S);
    f.state.director.own = { lessonUntil: until, lessonRole: 'Charger' };
    expect(words.lessonOf(f.state)).toEqual({ until, role: 'Charger', told: false });
    f.state.director.own = { lessonUntil: until, lessonRole: 'Charger', lessonTold: tick };
    expect(words.lessonOf(f.state)).toEqual({ until, role: 'Charger', told: true });
  });

  it('lessonOf reads a running beat that names no role with an empty role, as the cap of the Cut-in reads it today', () => {
    const f = fixture();
    const until = f.state.clock.tick + ONE;
    f.state.director.own = { lessonUntil: until };
    expect(words.lessonOf(f.state)).toEqual({ until, role: '', told: false });
  });

  it('ringGapAt reads the bearing of the open gap of the ring that landed on that tick, and null of every other tick and of no ring', () => {
    const f = fixture();
    const tick = f.state.clock.tick;
    expect(words.ringGapAt(f.state, tick)).toBeNull();
    f.state.director.own = { gap: { tick, x: NOUGHT, y: ONE } };
    expect(words.ringGapAt(f.state, tick)).toEqual({ x: NOUGHT, y: ONE });
    expect(words.ringGapAt(f.state, tick - ONE)).toBeNull();
    expect(words.ringGapAt(f.state, tick + ONE)).toBeNull();
  });

  it('crossingAt reads the length of the crossing of the ground stampede that landed on that tick, and null of every other tick and of none', () => {
    const f = fixture();
    const tick = f.state.clock.tick;
    expect(words.crossingAt(f.state, tick)).toBeNull();
    f.state.director.own = { crossing: { tick, len: BODY } };
    expect(words.crossingAt(f.state, tick)).toBe(BODY);
    expect(words.crossingAt(f.state, tick - ONE)).toBeNull();
    expect(words.crossingAt(f.state, tick + ONE)).toBeNull();
  });

  it('promisedBodies is the sum of the sizes of the running warnings: nought with none, and a row that is no warning adds nothing', () => {
    const f = fixture();
    expect(words.promisedBodies(f.state)).toBe(NOUGHT);
    f.state.director.own = { pending: [] };
    expect(words.promisedBodies(f.state)).toBe(NOUGHT);
    const few = ONE + ONE;
    const more = few + ONE;
    f.state.director.own = { pending: [{ size: few }, { size: more }, null, 'ring', [few], { at: few }] };
    expect(words.promisedBodies(f.state)).toBe(few + more);
  });

  it('carryOf reads what a withdrawn body leaves with: its timers and a land rule\'s note, each where the bag holds one', () => {
    const f = fixture();
    const left: Json = [BODY, NOUGHT];
    const note: Json = { kept: BODY };
    expect(words.carryOf(body(f, { left, note, cds: [BODY] }))).toEqual({ left, note });
    expect(words.carryOf(body(f, { left }))).toEqual({ left });
    expect(words.carryOf(body(f, { note }))).toEqual({ note });
    expect(words.carryOf(body(f, { cds: [BODY] }))).toEqual({});
  });

  it('carryBack hands the two words back into the bag of the body that returns, and nothing else of what it is given', () => {
    const f = fixture();
    const left: Json = [BODY, NOUGHT];
    const note: Json = { kept: BODY };
    const back = body(f, { cds: [BODY] });
    words.carryBack(back, { left, note, rx: BODY, ry: BODY });
    expect(back.ai).toEqual({ cds: [BODY], left, note });
    const bare = body(f, { cds: [BODY] });
    words.carryBack(bare, { rx: BODY, ry: BODY });
    expect(bare.ai).toEqual({ cds: [BODY] });
  });

  it('what is carried out is what is handed back: carryBack of carryOf gives a new body the bag\'s two words as they stood', () => {
    const f = fixture();
    const gone = body(f, { left: [BODY, NOUGHT], note: { kept: BODY }, cds: [BODY] });
    const back = body(f, {});
    words.carryBack(back, words.carryOf(gone));
    expect(back.ai).toEqual({ left: [BODY, NOUGHT], note: { kept: BODY } });
  });

  it('no reading writes: the bag and the hash are after every reading what they were before it', () => {
    const f = fixture();
    const tick = f.state.clock.tick;
    f.state.director.own = {
      lessonUntil: tick + ONE, lessonRole: 'Charger', lessonTold: tick, gap: { tick, x: NOUGHT, y: ONE }, crossing: { tick, len: BODY }, pending: [{ size: ONE }],
    };
    const elite = body(f, { left: [BODY], note: { kept: BODY } });
    const bag = JSON.stringify(f.state.director.own);
    const ai = JSON.stringify(elite.ai);
    const hash = hashState(f.state);
    words.lessonOf(f.state);
    words.ringGapAt(f.state, tick);
    words.crossingAt(f.state, tick);
    words.promisedBodies(f.state);
    words.carryOf(elite);
    expect(words.directorWordsStray(f.state)).toEqual([]);
    expect(JSON.stringify(f.state.director.own)).toBe(bag);
    expect(JSON.stringify(elite.ai)).toBe(ai);
    expect(hashState(f.state)).toBe(hash);
  });

  it('the guard finds nothing in a bag with no word, and in the director\'s bag as it lies at the start', () => {
    const f = fixture();
    expect(words.directorWordsStray(f.state)).toEqual([]);
    f.state.director.own = { lessonUntil: NOUGHT, pending: [], gap: { tick: NO_TICK, x: NOUGHT, y: NOUGHT } };
    expect(words.directorWordsStray(f.state)).toEqual([]);
  });

  it('the guard: a word that has not its form is a fault that names the word, one line for each', () => {
    const tick = fixture().state.clock.tick;
    const wrongs: [string, Json][] = [
      ['lessonUntil', HALF], ['lessonUntil', 'soon'], ['lessonRole', tick], ['lessonTold', HALF], ['lessonTold', null],
      ['gap', { tick, x: NOUGHT }], ['gap', { tick: HALF, x: NOUGHT, y: ONE }], ['gap', [tick, NOUGHT, ONE]], ['gap', null],
      ['crossing', { tick }], ['crossing', { tick, len: -BODY }], ['crossing', BODY],
      ['pending', { size: ONE }], ['pending', [{ size: 'few' }]], ['pending', [{ size: -ONE }]],
    ];
    for (const [word, wrong] of wrongs) {
      const f = fixture();
      f.state.director.own = { [word]: wrong };
      const faults = words.directorWordsStray(f.state);
      expect([word, JSON.stringify(wrong), faults.length]).toEqual([word, JSON.stringify(wrong), ONE]);
      expect(faults[NOUGHT]).toContain(`the director's ${word}`);
    }
  });

  it('the sentences name the plan\'s lines by their numbers and in their words', () => {
    for (const [line, file, said] of [
      ['export function lessonOf', 'game-plan/ENEMIES-behaviours.md', 'Give the first clear lesson tell its reserved place'],
      ['export function ringGapAt', 'game-plan/BALANCE.md', 'a 2 L gap always open'],
      ['export function carryOf', 'game-plan/ENEMIES-bosses.md', 'each keeping its own health and attack timers'],
    ] as const) {
      const sentence = sentenceOver(line);
      expect(sentence, said).toContain(said);
      expect(sentence, said).toContain(`${path.basename(file)} l.${planLine(file, said)}`);
    }
  });

  it('the bed asks directorWordsStray of the state of every ride', () => {
    const bed = fs.readFileSync(path.join(ROOT, 'tests/sim/integration/bed.ts'), 'utf8');
    expect(bed).toMatch(/directorWordsStray\(state\)/);
  });
});
