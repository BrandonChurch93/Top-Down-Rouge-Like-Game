// The committed replays recorded again: `node bots/run.mjs --record replays`.
// A committed replay plays equal only on the rules and the data it was recorded on, so after a merge that moves
// either, machine check M4 (npm run replay, npm run determinism) fails until the files are recorded again.
// PICK (the replays' ruling asks for one line each and no command): this
// reads the lines of <folder>/README.md (the file, the level, the rider, the seed), plays each of those runs
// once on the rules of this tree, plays it again from its file, and writes the file and its line anew.
import type { CapRowName, LevelId } from '../src/sim/contract/index';
import { barViewOf } from './bar-view';
import { CAP_ROW, levelFactsOf, startWindow, weaponIdsByName } from './command';
import type { CommandIo, CommandResult, HudStrip, SimApi } from './command';
import { BUILD_FILE, MODEL_FILE, RIDER_NAMES, SYSTEMS_FILE, readCardScore, readRecipes } from './plan';
import type { RiderName } from './plan';
import { playRun } from './play';
import type { SimLike } from './play';
import { makeMind } from './policy';
import { riderStart } from './riders';

/** One line of the README: a committed replay, what run it is and what it is kept for. */
export interface ReplayLine {
  file: string;
  level: LevelId;
  rider: RiderName;
  seed: number;
  /** How the line says the run ends; '' when the line does not say yet. */
  route: string;
  /** The words after "It proves:". */
  proves: string;
}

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
    out.push({
      file: m[1]!, level: m[2] as LevelId, rider: m[3] as RiderName, seed: Number(m[4]),
      // The end is read in the words before what it proves: those words are a person's and may say "ends in" too.
      route: /, ends in ([a-z]+) at tick \d+/.exec(at < 0 ? rest : rest.slice(0, at))?.[1] ?? '',
      proves: at < 0 ? '' : rest.slice(at + PROVES.length).trim(),
    });
  }
  return out;
}

/**
 * Records every replay the README of `folder` names. Gives what it wrote as text; a failure is a run that did
 * not reach an end without error, a replay that does not play equal from its file, or a run that now ends
 * another way than its line said (the words of what it proves may no longer hold: another seed is chosen by hand).
 */
export function recordCommand(folder: string, sim: SimApi, io: CommandIo, buildCommit = '', rules = '', strip?: HudStrip): CommandResult {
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
      const barView = barViewOf(strip?.bar, data, want.level, viewOfKind);
      const tell = barView.teller();
      const start = riderStart(want.rider, { level: want.level, view: barView.start, modelWay: false, data });
      const run: SimLike = sim.createSim!(structuredClone(start), want.seed, capRow, sim.buildModules(), { data, buildCommit });
      const mind = makeMind({ data, seed: want.seed, score, recipes, modelWay: false, lord: levelFactsOf(want.level, data).lord });
      const replay = playRun(run, mind, { data, aliveAtS: [], ...(tell ? { tell } : {}) }).replay;
      const text = `${JSON.stringify(replay)}\n`;
      const end = replay.end;
      if (end === null) throw new Error('the run reached no end');
      if (sim.checkReplay) {
        const check = sim.checkReplay(replay, sim.buildModules(), { data });
        if (!check.equal) failures.push(`${want.file}: the replay of the run is not equal to the run (${check.matched} of ${check.checkpoints} checkpoints)`);
      }
      // PICK (as above): a run that now ends another way than its line says is a failure, since what it proves no longer holds.
      if (want.route !== '' && want.route !== end.route) failures.push(`${want.file}: the run now ends in ${end.route} where its line said ${want.route}; read what it proves again, or choose another seed`);
      io.write(`${folder}/${want.file}`, text);
      lines.set(want.file, `- \`${want.file}\`: level ${want.level}, rider ${want.rider}, seed ${want.seed}, data ${replay.dataHash}, build ${buildCommit || 'not said'}, ${replay.steps} steps, ${replay.checkpoints.length} checkpoints, ends in ${end.route} at tick ${end.tick}, ${text.length} characters. ${PROVES}${want.proves}`);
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
