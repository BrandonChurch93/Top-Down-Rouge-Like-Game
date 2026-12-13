// The committed replays recorded again: `node bots/run.mjs --record replays`.
// A committed replay plays equal only on the rules and the data it was recorded on, so after a merge that moves
// either, machine check M4 (npm run replay, npm run determinism) fails until the files are recorded again.
// PICK (the replays' ruling asks for one line each and no command): this
// reads the lines of <folder>/README.md (the file, the level, the rider, the seed), plays each of those runs
// once on the rules of this tree, plays it again from its file, and writes the file and its line anew.
// A line may say two things more after its seed, each the ride's own script as its seed is (the lead's order
// of Dec 5, 2026, 2:24 AM MT: one stored ride that holds Pause, the Revive prompt, the rise and the Defeat after
// it): "the Revive bought" (the start holds the purchase and nothing else of the rider moves) and "pausing at A s
// for B s and at C s for D s" (the player's own Pause, opened at that second of the Ride's clock and left after
// that many seconds of calls); with the Revive, "the Revive prompt read for B s" (the rider's answer waits that
// long, where he alone answers at the first call he may: a third of a second, MEASURED on the same ride); and "the stick let go after the rise" (from the first rise on the
// player steers no more, so the Defeat follows the rise whatever the seed would have done: MEASURED Dec 5, 2026 on
// data 0f26f690, the rider none on LA1.1 seed 3 with the Revive rises once and then clears, at tick 38,983).
import type { CapRowName, InputBody, LevelId } from '../src/sim/contract/index';
import { barViewOf } from './bar-view';
import { CAP_ROW, levelFactsOf, startWindow, weaponIdsByName } from './command';
import type { CommandIo, CommandResult, HudStrip, SimApi } from './command';
import { BUILD_FILE, MODEL_FILE, RIDER_NAMES, SYSTEMS_FILE, readCardScore, readRecipes } from './plan';
import type { RiderName } from './plan';
import { playRun } from './play';
import type { SimLike } from './play';
import { RIDES_WITH, makeMind } from './policy';
import { riderStartOfLand } from './riders';

/** One line of the README: a committed replay, what run it is and what it is kept for. */
export interface ReplayLine {
  file: string;
  level: LevelId;
  rider: RiderName;
  seed: number;
  /** True when the line says "the Revive bought": the start holds the single purchase Revive. */
  revive: boolean;
  /** True when the line says "the stick let go after the rise": from the first rise on the rider steers no more. */
  letGo: boolean;
  /** The seconds of calls the line says the Revive prompt is read before the rider answers it; null when it names none (he answers at the first call he may). */
  promptS: number | null;
  /** The pauses the line asks for, in its order; none when it names none. */
  pauses: PauseAsk[];
  /** How often the line says the rider rose; null when it does not say. */
  rises: number | null;
  /** How the line says the run ends; '' when the line does not say yet. */
  route: string;
  /** The words after "It proves:". */
  proves: string;
}

/** One Pause of a line: opened at `atS` seconds of the Ride's clock (world ticks), left after `forS` seconds of calls of step(). */
export interface PauseAsk {
  atS: number;
  forS: number;
}

const REVIVE_WORDS = 'the Revive bought';
const LET_GO_WORDS = 'the stick let go after the rise';
const PROMPT_WORDS = 'the Revive prompt read for';
const PROMPT = new RegExp(`, ${PROMPT_WORDS} (\\d+(?:\\.\\d+)?) s`);
const PAUSE_WORD = 'pausing';
const PAUSE_ONE = /at (\d+(?:\.\d+)?) s for (\d+(?:\.\d+)?) s/g;
const PAUSES = new RegExp(`, ${PAUSE_WORD} ((?:at \\d+(?:\\.\\d+)? s for \\d+(?:\\.\\d+)? s(?: and )?)+)`);

/** The words a line holds between its seed and its data set for what it asks more; '' when it asks nothing. */
export function askedWords(line: Pick<ReplayLine, 'revive' | 'promptS' | 'letGo' | 'pauses'>): string {
  const pauses = line.pauses.map((p) => `at ${p.atS} s for ${p.forS} s`).join(' and ');
  return `${line.revive ? `, ${REVIVE_WORDS}` : ''}${line.promptS === null ? '' : `, ${PROMPT_WORDS} ${line.promptS} s`}${line.letGo ? `, ${LET_GO_WORDS}` : ''}${pauses === '' ? '' : `, ${PAUSE_WORD} ${pauses}`}`;
}

/** "1 rise", "2 rises". */
const risesWords = (rises: number): string => `${rises} ${rises === 1 ? 'rise' : 'rises'}`;

const LINE = new RegExp(`^- \`([a-z0-9]+(?:-[a-z0-9]+)*\\.json)\`: level (LA\\d+\\.\\d+), rider (${RIDER_NAMES.join('|')}), seed (\\d+)\\b(.*)$`);
const PROVES = 'It proves: ';
const LAST = 'Last recorded: ';

/** The replays' lines of a README, in its order. A line that is no replay's line gives nothing. */
export function readReplayLines(readme: string): ReplayLine[] {
  const out: ReplayLine[] = [];
  for (const text of readme.split('\n')) {
    const m = LINE.exec(text);
    if (!m) continue;
    const rest = m[5]!;
    const at = rest.indexOf(PROVES);
    // What the line asks and says is read in the words before what it proves: those words are a person's.
    const head = at < 0 ? rest : rest.slice(0, at);
    const rises = /, (\d+) rises?\b/.exec(head);
    out.push({
      file: m[1]!, level: m[2] as LevelId, rider: m[3] as RiderName, seed: Number(m[4]),
      revive: head.includes(`, ${REVIVE_WORDS}`),
      promptS: PROMPT.test(head) ? Number(PROMPT.exec(head)![1]) : null,
      letGo: head.includes(`, ${LET_GO_WORDS}`),
      pauses: [...(PAUSES.exec(head)?.[1] ?? '').matchAll(PAUSE_ONE)].map((p) => ({ atS: Number(p[1]), forS: Number(p[2]) })),
      rises: rises ? Number(rises[1]) : null,
      // The end is read in the words before what it proves: those words are a person's and may say "ends in" too.
      route: /, ends in ([a-z]+) at tick \d+/.exec(head)?.[1] ?? '',
      proves: at < 0 ? '' : rest.slice(at + PROVES.length).trim(),
    });
  }
  return out;
}

/** A pause in the clocks of the rules: the world tick it opens at, and the calls of step() it stands. */
interface PauseTicks {
  atTick: number;
  calls: number;
}

/** The pauses of a line in ticks. Throws on a pause that is no whole count of ticks, stands no call, or comes before the one before it. */
export function pauseTicks(pauses: readonly PauseAsk[], hz: number): PauseTicks[] {
  return pauses.map((p, i) => {
    const atTick = p.atS * hz;
    const calls = p.forS * hz;
    if (!Number.isInteger(atTick) || !Number.isInteger(calls) || calls < 1) throw new Error(`the pause "at ${p.atS} s for ${p.forS} s" is no whole count of ticks at ${hz} a second, or stands no call`);
    if (i > 0 && p.atS <= pauses[i - 1]!.atS) throw new Error(`the pause at ${p.atS} s does not come after the pause at ${pauses[i - 1]!.atS} s`);
    return { atTick, calls };
  });
}

/** What a line asks of the player beside the rider's own play. */
export interface PlayerScript {
  pauses: readonly PauseTicks[];
  /** From the first rise on the stick is at rest: one `steer` of nothing, and no steering of the rider's passes after it. */
  letGo: boolean;
  /** The calls of step() the Revive prompt stands before the rider's answer passes; 0 holds nothing back. */
  promptCalls: number;
}

/**
 * A run in which the player does what a line asks. PAUSE: the input `pause` goes in after the rider's own inputs
 * on the first call at or after the pause's world tick on which the run is live with no overlay, no Pause and
 * no freeze, and the rider's `resume` (bots/policy.ts, decide: a Pause he finds, he leaves) is held back until
 * the pause stood its calls. THE STICK LET GO: from the first call after a rise (stats.rises of the contract)
 * one `steer` at rest goes in and the rider's own steering is held back. THE REVIVE PROMPT READ: the rider's
 * answer to the Revive prompt is held back until the prompt stood its calls, counted from the first call that
 * finds it open. Nothing else of the rider's inputs is touched. `made()` says how many pauses went in.
 */
export function scriptedSim(run: SimLike, script: PlayerScript): SimLike & { made(): number } {
  const { pauses } = script;
  let next = 0;
  let resumeFrom = 0;
  let atRest = false;
  /** The gate tick of the first call that found the Revive prompt open; -1 while none stands. */
  let promptAt = -1;
  const step = (asked: readonly InputBody[]) => {
    const now = run.state.run;
    if (now.overlay?.kind !== 'revive') promptAt = -1;
    else if (promptAt < 0) promptAt = now.gateTick;
    const held = promptAt >= 0 && now.gateTick < promptAt + script.promptCalls;
    const inputs = held ? asked.filter((input) => !(input.type === 'prompt' && input.prompt === 'revive')) : asked;
    if (!script.letGo || run.state.stats.rises === 0) return run.step(inputs);
    const others = inputs.filter((input) => input.type !== 'steer');
    if (atRest) return run.step(others);
    atRest = true;
    return run.step([{ type: 'steer', x: 0, y: 0 }, ...others]);
  };
  return {
    state: run.state,
    step: (inputs: readonly InputBody[] = []) => {
      const state = run.state.run;
      if (state.pause !== null && state.gateTick < resumeFrom) return step(inputs.filter((input) => input.type !== 'resume'));
      const due = next < pauses.length && run.state.clock.tick >= pauses[next]!.atTick;
      if (due && state.phase === 'live' && state.pause === null && state.overlay === null && !state.frozen) {
        resumeFrom = state.gateTick + pauses[next]!.calls;
        next++;
        return step([...inputs, { type: 'pause' }]);
      }
      return step(inputs);
    },
    replay: () => run.replay(),
    made: () => next,
  };
}

/**
 * Records every replay the README of `folder` names. Gives what it wrote as text; a failure is a run that did
 * not reach an end without error, a replay that does not play equal from its file, or a run that now ends
 * another way than its line said (the words of what it proves may no longer hold: another seed is chosen by hand).
 */
export function recordCommand(folder: string, sim: SimApi, io: CommandIo, buildCommit: string, rules: string, strip: HudStrip): CommandResult {
  if (!sim.createSim) throw new Error('src/sim/index.ts gives no createSim: the loop of the rules (src/sim/loop/) is not on this branch yet');
  const readmeFile = `${folder}/README.md`;
  const readme = io.read(readmeFile);
  const wanted = readReplayLines(readme);
  if (wanted.length === 0) throw new Error(`${readmeFile} names no replay: a line reads "- \`name.json\`: level LA1.1, rider none, seed 0. ${PROVES}..."`);
  const data = sim.buildData();
  const score = readCardScore(io.read(MODEL_FILE)).value;
  const recipes = readRecipes(io.read(SYSTEMS_FILE), io.read(BUILD_FILE), weaponIdsByName(data)).value;
  const { share, viewOfKind } = startWindow(sim, io, data, strip);
  const capRow: CapRowName = CAP_ROW;
  const failures: string[] = [];
  const lines = new Map<string, string>();
  wanted.forEach((want, i) => {
    try {
      // The view the app tells (bots/bar-view.ts): the strip of the level's first bar at the start, the next kind's as the app's step() tells it.
      const barView = barViewOf(strip.bar, data, want.level, viewOfKind);
      const tell = barView.teller();
      // The rider expected starts with the gold his level's land is come to with (bots/riders.ts, riderStartOfLand; row O2419 of
      // work/OWED.md); every other rider's start reads no file and is as it was.
      const ridersStart = riderStartOfLand(want.rider, { level: want.level, view: barView.start, modelWay: false, data }, io.read);
      // "The Revive bought": the single purchase alone is added to the rider's start (the contract's RunStart.purchases.revive).
      const start = want.revive ? { ...ridersStart, purchases: { ...ridersStart.purchases, revive: true } } : ridersStart;
      if ((want.letGo || want.promptS !== null) && !want.revive) throw new Error(`the line asks "${want.letGo ? LET_GO_WORDS : PROMPT_WORDS}" and not "${REVIVE_WORDS}": without the Revive there is no rise`);
      const promptCalls = (want.promptS ?? 0) * data.stepHz;
      if (!Number.isInteger(promptCalls)) throw new Error(`"${PROMPT_WORDS} ${want.promptS} s" is no whole count of calls at ${data.stepHz} a second`);
      const run = scriptedSim(sim.createSim!(structuredClone(start), want.seed, capRow, sim.buildModules(), { data, buildCommit }), { pauses: pauseTicks(want.pauses, data.stepHz), letGo: want.letGo, promptCalls });
      const mind = makeMind({ ...RIDES_WITH, data, seed: want.seed, score, recipes, modelWay: false, lord: levelFactsOf(want.level, data).lord });
      const replay = playRun(run, mind, { data, aliveAtS: [], tell }).replay;
      const text = `${JSON.stringify(replay)}\n`;
      const end = replay.end;
      if (end === null) throw new Error('the run reached no end');
      if (sim.checkReplay) {
        const check = sim.checkReplay(replay, sim.buildModules(), { data });
        if (!check.equal) failures.push(`${want.file}: the replay of the run is not equal to the run (${check.matched} of ${check.checkpoints} checkpoints)`);
      }
      // PICK (as above): a run that now ends another way than its line says is a failure, since what it proves no longer holds.
      // PICK (as above, for the two things a line may ask more): a pause the run ended before, and a count of rises other than the line said, are failures too.
      if (run.made() < want.pauses.length) failures.push(`${want.file}: the run ended before ${want.pauses.length - run.made()} of its ${want.pauses.length} pauses were opened; read what it proves again, or move the pause`);
      const rises = run.state.stats.rises;
      if (want.rises !== null && want.rises !== rises) failures.push(`${want.file}: the rider now rose ${rises} times where its line said ${want.rises}; read what it proves again, or choose another seed`);
      if (want.route !== '' && want.route !== end.route) failures.push(`${want.file}: the run now ends in ${end.route} where its line said ${want.route}; read what it proves again, or choose another seed`);
      io.write(`${folder}/${want.file}`, text);
      lines.set(want.file, `- \`${want.file}\`: level ${want.level}, rider ${want.rider}, seed ${want.seed}${askedWords(want)}, data ${replay.dataHash}, build ${buildCommit || 'not said'}, ${replay.steps} steps, ${replay.checkpoints.length} checkpoints${want.revive ? `, ${risesWords(rises)}` : ''}, ends in ${end.route} at tick ${end.tick}, ${text.length} characters. ${PROVES}${want.proves}`);
    } catch (error) {
      failures.push(`${want.file}: ${error instanceof Error ? error.message : String(error)}`);
    }
    io.progress?.(i + 1, wanted.length, null);
  });
  const last = `${LAST}build ${buildCommit || 'not said'}, data ${data.hash}, the window's top HUD strip ${share} of its height.${rules ? ` ${rules}` : ''}`;
  let saidLast = false;
  const out = readme.split('\n').map((text) => {
    if (text.startsWith(LAST)) {
      saidLast = true;
      return last;
    }
    const m = LINE.exec(text);
    return m ? lines.get(m[1]!) ?? text : text;
  });
  if (!saidLast) out.push(last, '');
  io.write(readmeFile, out.join('\n'));
  const written = [...lines.values()];
  let text = `${written.length} of ${wanted.length} replays recorded into ${folder}/:\n${written.join('\n')}\n`;
  if (failures.length > 0) text += `\nNOT WHOLE (${failures.length}):\n${failures.map((f) => `- ${f}`).join('\n')}\n`;
  return { text, failures, runs: wanted.length, rides: [] };
}
