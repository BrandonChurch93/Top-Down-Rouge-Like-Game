// The shared code of `replay`, `determinism` and `playproof`: one adapter onto the rules (src/sim/), and the
// playing and checking of a replay file under Node (machine check M4, kit/07-QUALITY-BAR.md).
//
// The adapter. The rules are loaded once, here, through tools/load-ts.mjs: the contract and the loop of
// src/sim/index.ts (createSim, frame, frameRules, refuseReplay). Nothing else in the three tools imports them.
//
// No number of the game is typed here: the picture rates are read from game-plan/STORES.md, section 4, the
// step rate and the clamp from the data through the loop's own frameRules().
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { at } from '../lib.mjs';
import { openTs } from '../load-ts.mjs';

export const RULES = 'src/sim/index.ts';
export const REPLAY_DIR = 'replays';
/** The folder of the replays the judged list's views come from, written by tools/judged.mjs alone. */
export const JUDGED_DIR = 'judged';
/** The folders a committed replay lies in. */
export const REPLAY_DIRS = [REPLAY_DIR, JUDGED_DIR];

/**
 * Opens the rules. Gives `sim` (everything src/sim/index.ts exports: buildModules, createSim, frame,
 * frameRules, refuseReplay, hashState ...), the data, `load(file)` for another TypeScript module of the repo
 * (a registry of test doubles) and close().
 */
export async function openRules() {
  const ts = await openTs();
  try {
    const sim = await ts.load(RULES);
    for (const call of ['buildModules', 'buildData', 'createSim', 'frame', 'frameRules', 'refuseReplay']) {
      if (typeof sim[call] !== 'function') throw new Error(`${RULES} exports no ${call}().`);
    }
    return { sim, data: sim.buildData(), load: (file) => ts.load(file), close: () => ts.close() };
  } catch (e) {
    await ts.close();
    throw e;
  }
}

/**
 * The picture rates a run must end the same at: game-plan/STORES.md, section 4, the line of the checklist
 * that says the simulation "plays right at ... pictures a second". Read from the plan as it stands, with the
 * line it came from. PICK: the plan gives these rates in a sentence and in no table or setting, and the task
 * of capture (the lead's mail of Dec 2, 2026) says to read them from that section by script.
 */
export function pictureRates(file = 'game-plan/STORES.md') {
  const lines = readFileSync(at(file), 'utf8').split('\n');
  const start = lines.findIndex((l) => /^## 4\. /.test(l));
  if (start < 0) throw new Error(`${file} has no section 4.`);
  let end = lines.findIndex((l, i) => i > start && /^## /.test(l));
  if (end < 0) end = lines.length;
  for (let i = start; i < end; i++) {
    const m = lines[i].match(/plays right at ((?:\d+(?:, | and ))+\d+) pictures a second/);
    if (!m) continue;
    const rates = m[1].split(/, | and /).map(Number);
    if (rates.some((r) => !Number.isInteger(r) || r <= 0)) throw new Error(`${file}:${i + 1} names a picture rate that is no whole number above 0: ${m[1]}`);
    return { rates, file, line: i + 1, words: m[0] };
  }
  throw new Error(`${file}, section 4 (lines ${start + 1} to ${end}), has no line "plays right at ... pictures a second". The picture rates are not guessed.`);
}

/** A replay file read from disk. A name with no folder is looked for under replays/. */
export function readReplay(path) {
  const tried = [path, `${REPLAY_DIR}/${path}`, `${REPLAY_DIR}/${path}.json`].map((p) => at(p));
  const file = tried.find((p) => existsSync(p));
  if (!file) throw new Error(`There is no replay file "${path}" (looked for ${tried.join(', ')}).`);
  let replay;
  try {
    replay = JSON.parse(readFileSync(file, 'utf8'));
  } catch (e) {
    throw new Error(`${file} is no JSON: ${e.message}`);
  }
  if (replay === null || typeof replay !== 'object' || Array.isArray(replay)) throw new Error(`${file} holds no replay: its top is no object.`);
  return { path: file, replay };
}

/**
 * The committed replays: the *.json of replays/ (the riders' own, bots/record.ts) and of judged/ (the replays
 * the judged list's views come from, tools/judged.mjs; the lead's ruling of Dec 3, 2026, 2:08 AM MT: "M4's
 * proof reads it"), each folder in name order, the riders' first. A folder that is not there holds none.
 */
export function committedReplays(dirs = REPLAY_DIRS) {
  return dirs.flatMap((dir) => (existsSync(at(dir)) ? readdirSync(at(dir)).filter((n) => n.endsWith('.json')).sort().map((n) => `${dir}/${n}`) : []));
}

/** The shape of a replay file, checked before a step is played. Gives the faults in words; none is an empty list. */
export function replayFaults(file) {
  const faults = [];
  if (!Number.isInteger(file.seed)) faults.push('`seed` is no whole number');
  if (typeof file.dataHash !== 'string') faults.push('`dataHash` is no text');
  if (file.start === null || typeof file.start !== 'object') faults.push('`start` is missing');
  if (typeof file.capRow !== 'string') faults.push('`capRow` is no text');
  if (!Array.isArray(file.inputs)) faults.push('`inputs` is no list');
  if (!Number.isInteger(file.steps) || file.steps < 0) faults.push('`steps` is no whole number of zero or more');
  if (!Array.isArray(file.checkpoints)) faults.push('`checkpoints` is no list');
  if (faults.length === 0) {
    let last = 0;
    for (const input of file.inputs) {
      if (!Number.isInteger(input.tick) || input.tick < last || input.tick >= file.steps) {
        faults.push(`an input (${input.type}) at tick ${input.tick} is out of order or beyond the file's ${file.steps} steps`);
        break;
      }
      last = input.tick;
    }
  }
  return faults;
}

function inputsByTick(file) {
  const byTick = new Map();
  for (const input of file.inputs) {
    const { tick, ...body } = input;
    const list = byTick.get(tick);
    if (list) list.push(body);
    else byTick.set(tick, [body]);
  }
  return byTick;
}

/**
 * Plays a replay file from its start to its last step. Without `fps`: one step after another. With `fps`:
 * as a page drawing that many pictures a second would, each picture's length given to the loop's accumulator,
 * which says how many steps it runs. Refuses by name (ReplayFormatError, ReplayDataSetError) before a step.
 * `modules`: a function giving another registry than the game's (the doubles of a test); the game's when not given.
 * @param {object} rules
 * @param {object} file
 * @param {{ fps?: number | null, modules?: (() => object) | null }} [options]
 */
export function playFile(rules, file, options = {}) {
  const fps = options.fps ?? null;
  const modules = options.modules ?? null;
  const { sim, data } = rules;
  // The format first: a file of another format may not even hold the other fields.
  sim.refuseReplay(file, data);
  const faults = replayFaults(file);
  if (faults.length) throw new Error(`This replay is not played: ${faults.join('; ')}.`);
  const inputs = inputsByTick(file);
  const run = sim.createSim(file.start, file.seed, file.capRow, modules ? modules() : sim.buildModules(), { data, buildCommit: file.buildCommit ?? '' });
  let played = 0;
  let frames = 0;
  let mostStepsInAFrame = 0;
  const one = () => {
    run.step(inputs.get(played) ?? []);
    played += 1;
  };
  if (fps === null) {
    while (played < file.steps) one();
  } else {
    if (!(fps > 0)) throw new Error(`A picture rate is above 0, got ${fps}.`);
    const frameRules = sim.frameRules(data, null);
    let carry = 0;
    while (played < file.steps) {
      const f = sim.frame(carry, 1 / fps, frameRules);
      carry = f.carry;
      frames += 1;
      mostStepsInAFrame = Math.max(mostStepsInAFrame, f.ticks);
      for (let i = 0; i < f.ticks && played < file.steps; i++) one();
    }
  }
  const state = run.state;
  return {
    fps,
    frames,
    mostStepsInAFrame,
    steps: played,
    tick: state.clock.tick,
    hash: run.hash(),
    checkpoints: state.log.checkpoints.map((c) => ({ ...c })),
    end: state.run.end === null ? null : { ...state.run.end },
  };
}

const sameCheckpoint = (a, b) => a.gateTick === b.gateTick && a.tick === b.tick && a.why === b.why && a.hash === b.hash;
const END_FIELDS = ['route', 'tick', 'bankedGold', 'runLevel', 'kills'];
export function sameEnd(a, b) {
  if (a === null || a === undefined || b === null || b === undefined) return (a ?? null) === (b ?? null);
  return END_FIELDS.every((k) => a[k] === b[k]);
}

/** Compares a play with what a file (or another play) recorded: every checkpoint in order, their count, and the end. */
export function comparePlay(played, recorded) {
  let matched = 0;
  const want = recorded.checkpoints;
  const got = played.checkpoints;
  while (matched < want.length && matched < got.length && sameCheckpoint(want[matched], got[matched])) matched += 1;
  const whole = matched === want.length && matched === got.length;
  const endEqual = sameEnd(played.end, recorded.end);
  return {
    equal: whole && endEqual,
    checkpoints: want.length,
    matched,
    difference: whole ? null : { index: matched, recorded: want[matched] ?? null, played: got[matched] ?? null },
    endEqual,
  };
}

/**
 * Plays a file and compares the play with the file. `{ equal, checkpoints, matched, difference, endEqual, play }`.
 * @param {object} rules
 * @param {object} file
 * @param {{ fps?: number | null, modules?: (() => object) | null }} [options]
 */
export function checkFile(rules, file, options = {}) {
  const play = playFile(rules, file, options);
  return { ...comparePlay(play, file), play };
}

/** One line of words for a difference. */
export function differenceWords(check) {
  if (check.equal) return '';
  const parts = [];
  if (check.difference) {
    const { index, recorded, played } = check.difference;
    const say = (c) => (c ? `${c.why} at step ${c.gateTick} (world tick ${c.tick}) hash ${c.hash}` : 'none');
    parts.push(`checkpoint ${index + 1} of ${check.checkpoints}: recorded ${say(recorded)}, played ${say(played)}`);
  }
  if (!check.endEqual) parts.push(`the end differs: played ${JSON.stringify(check.play?.end ?? null)}`);
  return parts.join('; ');
}

/** The refusals by name: true for an error that is one of the contract's two. */
export function isRefusal(error) {
  return error instanceof Error && (error.name === 'ReplayDataSetError' || error.name === 'ReplayFormatError');
}

/**
 * The words of a command line, refused where the command does not know them: a word that is not its own, a
 * bare word (one with no `--` before it) more than it takes, a word that takes a value and has none, a word
 * said alone that was given one. Why: a word a command did not know was once nothing said, so `--help` of the
 * walk walked every screen (seen Dec 5, 2026, 9:33 AM MT), and a mistyped `--trial` of the judged list's
 * setter would have written the repo's own files. Called before the command does anything.
 * @param {{ _?: string[], [word: string]: unknown }} a the words as tools/lib.mjs reads them (args)
 * @param {Record<string, 'value' | 'alone' | 'either'>} words the command's words: one that takes a value
 *   after it, one said alone, one that may be either
 * @param {{ tool: string, bare?: number, head?: string }} said how the command is named in the refusal ("The
 *   walk"), how many bare words it takes (none unless said) and the file whose head tells its words
 */
export function knownWords(a, words, { tool, bare = 0, head }) {
  const list = Object.keys(words).map((w) => `--${w}`).join(', ');
  const given = a._ ?? [];
  if (given.length > bare) {
    throw new Error(`${tool} takes ${bare === 0 ? 'no word' : `${bare} word${bare === 1 ? '' : 's'}`} without -- before it${bare === 0 ? '' : ' at most'}: "${given.join('", "')}". Its words: ${list}.`);
  }
  for (const [word, value] of Object.entries(a)) {
    if (word === '_') continue;
    const kind = words[word];
    if (kind === undefined) throw new Error(`${tool} has no word --${word}. Its words: ${list}.`);
    if (kind === 'value' && typeof value !== 'string') throw new Error(`--${word} takes a value after it${head ? ` (see the head of ${head})` : ''}, and none was given.`);
    if (kind === 'alone' && value !== true) throw new Error(`--${word} takes no value, and "${value}" was given.`);
  }
  return a;
}
