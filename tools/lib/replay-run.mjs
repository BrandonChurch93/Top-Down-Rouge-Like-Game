// The shared code of `replay`, `determinism` and `playproof`: one adapter onto the rules (src/sim/), and the
// playing and checking of a replay file under Node (machine check M4, kit/07-QUALITY-BAR.md).
//
// The adapter. The rules are loaded once, here, through tools/load-ts.mjs: the contract and the loop of
// src/sim/index.ts (createSim, frame, frameRules, refuseReplay). Nothing else in the three tools imports them.
//
// No number of the game is typed here: the picture rates are read from game-plan/STORES.md, section 4, the
// step rate and the clamp from the data through the loop's own frameRules().
import { spawn } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { relative } from 'node:path';
import { at } from '../lib.mjs';
import { openTs } from '../load-ts.mjs';
import { DATA_DIR, dataFound, refuseDataOnDisk } from './judged-data.mjs';

// The data as it lies on disk beside the MANIFEST's (row O2013), for those who load a ride through this file.
export { DATA_DIR, NOT_JUDGED, ReplayDataOnDiskError, dataFound, dataOnDisk, isNotJudged, notJudgedWhy, refuseDataOnDisk } from './judged-data.mjs';

export const RULES = 'src/sim/index.ts';
export const REPLAY_DIR = 'replays';
/** The folder of the replays the judged list's views come from, written by tools/judged.mjs alone. */
export const JUDGED_DIR = 'judged';
/** The folders a committed replay lies in. */
export const REPLAY_DIRS = [REPLAY_DIR, JUDGED_DIR];

/**
 * Opens the rules. Gives `sim` (everything src/sim/index.ts exports: buildModules, createSim, frame,
 * frameRules, refuseReplay, hashState ...), the data, `load(file)` for another TypeScript module of the repo
 * (a registry of test doubles) and close(); and `dataOnDisk`, what was found of the data's files as they lay
 * on disk when the rules read them, beside the ones the MANIFEST names (tools/lib/judged-data.mjs, dataFound).
 * Opening does not refuse a turned disk: a measure that plays no stored ride may open the rules on one. The
 * playing of a ride does (playFile).
 */
export async function openRules() {
  const ts = await openTs();
  try {
    const sim = await ts.load(RULES);
    for (const call of ['buildModules', 'buildData', 'createSim', 'frame', 'frameRules', 'refuseReplay']) {
      if (typeof sim[call] !== 'function') throw new Error(`${RULES} exports no ${call}().`);
    }
    return { sim, data: sim.buildData(), dataOnDisk: dataFound(), load: (file) => ts.load(file), close: () => ts.close() };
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

// M4 compares the states AFTER each gate call, including calls made while the world is paused.
// Keep the contract's 16 hex digits (src/sim/contract/hash.ts) as eight bytes, not a state copy.
// Grow by blocks as steps are played, never by a length supplied by a file. The traces belong
// only to the live play objects: neither the replay format nor a JSON report carries them.
const traces = new WeakMap();
const BLOCK = 256;
const HASH_BYTES = 8;

function keepHash(blocks, index, hash) {
  if (index % BLOCK === 0) blocks.push(Buffer.alloc(BLOCK * HASH_BYTES));
  const offset = (index % BLOCK) * HASH_BYTES;
  if (hash.length !== 2 * HASH_BYTES || blocks.at(-1).write(hash, offset, HASH_BYTES, 'hex') !== HASH_BYTES) {
    throw new Error(`Invalid state hash at gate tick ${index + 1}.`);
  }
}

function compareSteps(played, recorded) {
  const got = traces.get(played);
  const want = traces.get(recorded);
  // A file has checkpoints, not a trace. Never report a step proof against one.
  if (!traces.has(played) || !traces.has(recorded)) return null;
  if (!got || !want) throw new Error('Comparing two plays needs playFile or checkFile with traceSteps on both.');
  const shared = Math.min(played.steps, recorded.steps);
  const counts = played.steps === recorded.steps ? null : { played: played.steps, recorded: recorded.steps };
  let matched = 0;
  while (matched < shared) {
    const block = Math.floor(matched / BLOCK);
    const until = Math.min(matched + BLOCK, shared);
    if (got[block].equals(want[block])) {
      matched = until;
      continue;
    }
    while (matched < until) {
      const offset = (matched % BLOCK) * HASH_BYTES;
      const a = got[block].toString('hex', offset, offset + HASH_BYTES);
      const b = want[block].toString('hex', offset, offset + HASH_BYTES);
      if (a !== b) return { matched, counts, difference: { gateTick: matched + 1, played: a, recorded: b } };
      matched++;
    }
  }
  return { matched, counts, difference: null };
}

/**
 * Plays a replay file from its start to its last step. Without `fps`: one step after another. With `fps`:
 * as a page drawing that many pictures a second would, each picture's length given to the loop's accumulator,
 * which says how many steps it runs. Refuses by name (ReplayFormatError, ReplayDataSetError) before a step.
 * Before those two it refuses, by the name ReplayDataOnDiskError and with the words NOT JUDGED, where a file of
 * the data set is other bytes on disk than the MANIFEST names (row O2013): the loop's refusal reads the
 * MANIFEST's hash and does not see a turned file, and the ride would be played on another data set than the
 * one it names. What was found is the rules' own (`rules.dataOnDisk`, openRules) or, for rules made by hand
 * without it, read here.
 * `modules`: a function giving another registry than the game's (the doubles of a test); the game's when not given.
 * @param {object} rules
 * @param {object} file
 * @param {{ fps?: number | null, modules?: (() => object) | null }} [options]
 */
export function playFile(rules, file, options = {}) {
  return play(rules, file, options, true);
}

function play(rules, file, options, trace) {
  const fps = options.fps ?? null;
  const modules = options.modules ?? null;
  const { sim, data } = rules;
  // The data on disk before all: on a turned disk no ride is judged, whatever the file holds.
  refuseDataOnDisk(rules.dataOnDisk ?? DATA_DIR);
  // Then the format: a file of another format may not even hold the other fields.
  sim.refuseReplay(file, data);
  const faults = replayFaults(file);
  if (faults.length) throw new Error(`This replay is not played: ${faults.join('; ')}.`);
  const inputs = inputsByTick(file);
  const run = sim.createSim(file.start, file.seed, file.capRow, modules ? modules() : sim.buildModules(), { data, buildCommit: file.buildCommit ?? '' });
  let played = 0;
  let frames = 0;
  let mostStepsInAFrame = 0;
  const blocks = trace ? [] : null;
  const one = () => {
    run.step(inputs.get(played) ?? []);
    if (blocks) keepHash(blocks, played, run.hash());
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
  const result = {
    fps,
    frames,
    mostStepsInAFrame,
    steps: played,
    tick: state.clock.tick,
    hash: run.hash(),
    checkpoints: state.log.checkpoints.map((c) => ({ ...c })),
    end: state.run.end === null ? null : { ...state.run.end },
  };
  traces.set(result, blocks);
  return result;
}

const sameCheckpoint = (a, b) => a.gateTick === b.gateTick && a.tick === b.tick && a.why === b.why && a.hash === b.hash;
const END_FIELDS = ['route', 'tick', 'bankedGold', 'runLevel', 'kills'];
export function sameEnd(a, b) {
  if (a === null || a === undefined || b === null || b === undefined) return (a ?? null) === (b ?? null);
  return END_FIELDS.every((k) => a[k] === b[k]);
}

/** Every checkpoint in order, their count and the end; between two live plays also every gate hash. */
export function comparePlay(played, recorded) {
  let matched = 0;
  const want = recorded.checkpoints;
  const got = played.checkpoints;
  while (matched < want.length && matched < got.length && sameCheckpoint(want[matched], got[matched])) matched += 1;
  const whole = matched === want.length && matched === got.length;
  const endEqual = sameEnd(played.end, recorded.end);
  const stepCheck = compareSteps(played, recorded);
  return {
    equal: whole && endEqual && (stepCheck === null || (!stepCheck.difference && !stepCheck.counts)),
    stepCheck,
    checkpoints: want.length,
    matched,
    difference: whole ? null : { index: matched, recorded: want[matched] ?? null, played: got[matched] ?? null },
    endEqual,
  };
}

/**
 * Plays a file and compares the play with the file. `{ equal, checkpoints, matched, difference, endEqual, play }`.
 * Only the base of a paired proof needs a trace. A file check alone (including picture rates) does not.
 * @param {object} rules
 * @param {object} file
 * @param {{ fps?: number | null, modules?: (() => object) | null, traceSteps?: boolean }} [options]
 */
export function checkFile(rules, file, options = {}) {
  const result = play(rules, file, options, options.traceSteps ?? false);
  return { ...comparePlay(result, file), play: result };
}

/** One line of words for a difference. */
export function differenceWords(check) {
  if (check.equal) return '';
  const parts = [];
  const step = check.stepCheck?.difference;
  if (step) parts.push(`gate tick ${step.gateTick}: recorded hash ${step.recorded}, played hash ${step.played}`);
  const counts = check.stepCheck?.counts;
  if (counts) parts.push(`played ${counts.played} steps against ${counts.recorded}`);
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

// THE STORED RIDES PLAYED IN PARTS (Dec 9, 2026, MT). The two commands that play every committed replay
// (tools/replay.mjs, tools/determinism.mjs --replays-only) play one ride after another in one process, on one
// core: 35.5 minutes for the 21 rides played twice (MEASURED Dec 9, 2026, 4:46 to 5:21 PM MT, four cores, three
// of them idle). Two words, the same on both commands:
//   --part k/n   the command plays the k-th of n parts of its list and no other ride: for a machine that plays
//                a part. Its record lies beside the whole's under a name that says which part it is
//                (partRecord), so nothing that reads the whole's record takes a part for the whole.
//   --jobs n     the command starts itself n times, each with --part k/n, all at once, and gathers the parts'
//                records in the list's order into the whole's record; its lines are the plain run's lines.
// What is proven of a ride is what the command proved before: a part IS the command, on fewer files.
// PICK (no line of the plan or the kit names how many processes play a ride; kit/07-QUALITY-BAR.md M4 names
// what is proven): with neither word the command plays in one process, as before, so the gate's line is the
// one it was; the gate's owner takes --jobs when he wants its time. To undo: the two words are not said.

/**
 * A list of rides dealt into n parts, even by the rides' steps: the longest ride first, each to the part that
 * holds the fewest steps so far (the first of them where several hold as few), so no part is longer than the
 * shortest by more than the longest ride; each part then in the list's own order. The same parts whatever the
 * order the list is handed in, so that two machines that name the same rides deal the same parts.
 * @param {readonly { file: string, steps: number }[]} rides
 * @param {number} n how many parts
 * @returns {string[][]}
 */
export function partsOf(rides, n) {
  if (!Number.isInteger(n) || n < 1) throw new Error(`The count of parts is a whole number from 1 up, got ${n}.`);
  const seen = new Set();
  for (const ride of rides) {
    if (seen.has(ride.file)) throw new Error(`${ride.file} is named twice in the list: a ride is played by one part.`);
    seen.add(ride.file);
  }
  const dealt = [...rides].sort((x, y) => y.steps - x.steps || (x.file < y.file ? -1 : 1));
  const sums = Array.from({ length: n }, () => 0);
  const part = new Map();
  for (const ride of dealt) {
    const least = sums.indexOf(Math.min(...sums));
    part.set(ride.file, least);
    sums[least] += ride.steps;
  }
  return sums.map((_sum, i) => rides.filter((ride) => part.get(ride.file) === i).map((ride) => ride.file));
}

/**
 * The rides of a list with their steps, as partsOf deals them. A file that cannot be read counts no step: it
 * is dealt to a part all the same, and the part that plays it says what is wrong with it, as the command does.
 * @param {readonly string[]} files
 */
export function ridesWithSteps(files) {
  return files.map((file) => {
    try {
      const steps = readReplay(file).replay.steps;
      return { file, steps: Number.isInteger(steps) && steps > 0 ? steps : 0 };
    } catch {
      return { file, steps: 0 };
    }
  });
}

/**
 * The word --part read: null when it is not said, else { part, of }, the k-th of n counted from 1.
 * @param {unknown} word
 * @returns {{ part: number, of: number } | null}
 */
export function partAsked(word) {
  if (word === undefined) return null;
  const m = typeof word === 'string' ? word.match(/^(\d+)\/(\d+)$/) : null;
  const [part, of] = m ? [Number(m[1]), Number(m[2])] : [0, 0];
  if (m === null || of < 1 || part < 1 || part > of) throw new Error(`--part is k/n, the k-th of n parts of the list counted from 1 (--part 2/4), got "${String(word)}".`);
  return { part, of };
}

/**
 * The word --jobs read: how many processes play the list at once; 1 when it is not said.
 * @param {unknown} word
 * @param {{ part: number, of: number } | null} [part] the part asked beside it, if one is
 */
export function jobsAsked(word, part = null) {
  if (word === undefined) return 1;
  const n = typeof word === 'string' && /^\d+$/.test(word) ? Number(word) : 0;
  if (n < 1) throw new Error(`--jobs is a whole number from 1 up, the processes that play the list at once (--jobs 4), got "${String(word)}".`);
  if (part !== null) throw new Error('--part and --jobs do not go together: a part is played by one process.');
  return n;
}

/**
 * Where a part's record lies: beside the whole's, its name saying which part of how many.
 * @param {string} whole the whole's record, a *.json
 * @param {{ part: number, of: number }} part
 */
export function partRecord(whole, part) {
  if (!whole.endsWith('.json')) throw new Error(`The record ${whole} is no .json: a part's record is named after it.`);
  return `${whole.slice(0, -'.json'.length)}-part-${part.part}-of-${part.of}.json`;
}

/**
 * The parts' results gathered: one result a ride, in the list's order. Refused by name: a ride no part played,
 * a ride two parts played, a result of a ride that is none of the list.
 * @template {{ file: string }} R
 * @param {readonly string[]} files the list, each ride as its result names it
 * @param {readonly (readonly R[])[]} parts each part's results
 * @returns {R[]}
 */
export function gatherParts(files, parts) {
  const of = new Map();
  for (const results of parts) {
    for (const result of results) {
      if (!files.includes(result.file)) throw new Error(`${result.file} is no ride of the list: a part played another list than the whole's.`);
      if (of.has(result.file)) throw new Error(`two parts played ${result.file}: the parts were not dealt from one list.`);
      of.set(result.file, result);
    }
  }
  return files.map((file) => {
    const result = of.get(file);
    if (result === undefined) throw new Error(`no part played ${file}: its part's record does not name it.`);
    return result;
  });
}

/** A ride as its result names it: the file's path from the repo's top, or the name as given where no such file is. */
export function shownName(file) {
  try {
    return relative(at('.'), readReplay(file).path);
  } catch {
    return file;
  }
}

/**
 * A command started once for each part, all at once, each with `--part k/n` after the command's own words;
 * waits for all and gives each part's record as it was written, in the parts' order. A part's lines are not
 * shown (the caller says the gathered lines, which are the plain run's); what a part said on its error stream
 * is kept for the refusal. The parts' records are removed once read: they are in the whole's.
 * Refused by name: a part ended by a signal or with another exit code than 0 (all passed) or 1 (a ride failed),
 * and a part that wrote no record.
 * @param {{ tool: string, words: readonly string[], of: number, whole: string, say?: (line: string) => void }} ask
 *   `tool`, the command's file from the repo's top; `words`, its words without --part and --jobs; `whole`,
 *   the whole's record, beside which each part writes its own
 * @returns {Promise<any[]>}
 */
export async function playParts(ask) {
  const { tool, words, of, whole } = ask;
  const say = ask.say ?? (() => {});
  const ended = await Promise.all(Array.from({ length: of }, (_none, i) => new Promise((done) => {
    const part = { part: i + 1, of };
    const file = at(partRecord(whole, part));
    rmSync(file, { force: true });
    const child = spawn(process.execPath, [at(tool), ...words, '--part', `${part.part}/${of}`], { cwd: at('.'), stdio: ['ignore', 'ignore', 'pipe'] });
    let errors = '';
    child.stderr.on('data', (chunk) => { errors = (errors + String(chunk)).slice(-2000); });
    child.on('error', (e) => done({ part, file, code: null, signal: null, errors: String(e.message ?? e) }));
    child.on('close', (code, signal) => {
      say(`part ${part.part} of ${of} has ended (${signal ? `signal ${signal}` : `exit code ${code}`})`);
      done({ part, file, code, signal, errors });
    });
  })));
  const records = [];
  const faults = [];
  for (const end of ended) {
    const last = end.errors.trim().split('\n').at(-1) ?? '';
    if (end.signal || (end.code !== 0 && end.code !== 1)) { faults.push(`part ${end.part.part} of ${of} ended by ${end.signal ? `the signal ${end.signal}` : `exit code ${end.code}`}${last ? `: ${last}` : ''}`); continue; }
    if (!existsSync(end.file)) { faults.push(`part ${end.part.part} of ${of} wrote no record (${relative(at('.'), end.file)}; exit code ${end.code})${last ? `: ${last}` : ''}`); continue; }
    try {
      records.push(JSON.parse(readFileSync(end.file, 'utf8')));
    } catch (e) {
      faults.push(`the record of part ${end.part.part} of ${of} is no JSON: ${e.message}`);
    }
  }
  if (faults.length) throw new Error(`The parts were not all played: ${faults.join('; ')}.`);
  for (const end of ended) rmSync(end.file, { force: true });
  return records;
}
