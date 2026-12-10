// A ride of one level kept as a replay file (Q6's dev tool): bots/run.mjs rides only a level the model has a
// cell for, and bots/levels.mjs rides every level and keeps no replay. This rides one level as levels.mjs
// does (bots/levels-ride.ts, levelRide: the test rider the ride keeps alive, the window's own view and cap
// row, the plan's card score and recipes) and writes the replay the rules hand back, so that still.mjs can
// take stills of a land whose marks no ride of LA1.1 lays.
//   node src/world/marks/dev/ride.mjs --level LA4.1 [--seed 0] [--window wide] --out out/work/marks-paint/<name>.json
// It types no number of the game and reaches no rule and no pixel: a dev tool of the proof.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { args, at } from '../../../../tools/lib.mjs';
import { openTs } from '../../../../tools/load-ts.mjs';

const a = args();
if (typeof a.level !== 'string' || typeof a.out !== 'string') {
  console.error('marks ride: --level <LA<n>.<m>> and --out <file> are needed');
  process.exit(1);
}
const seed = typeof a.seed === 'string' ? Number(a.seed) : 0;
const windowName = typeof a.window === 'string' ? a.window : 'wide';
const ts = await openTs();
try {
  const levels = await ts.load('bots/levels-ride.ts');
  const sim = await ts.load('src/sim/index.ts');
  const { playRun } = await ts.load('bots/play.ts');
  const { makeMind, RIDES_WITH } = await ts.load('bots/policy.ts');
  const { riderStart } = await ts.load('bots/riders.ts');
  const { levelFactsOf } = await ts.load('bots/command.ts');
  const hudTop = await ts.load('src/ui/hud-top.ts');
  const rule = await ts.load('src/ui/window-rule.ts');
  const io = { read: (file) => fs.readFileSync(at(file), 'utf8') };
  const textPct = rule.textScales()[0] * 100;
  // The window rule of the app, as bots/levels.mjs hands it to the rides (the lead's mend of Dec 5, 2026,
  // 2:50 AM MT: since T46 a ride that is handed no `viewOf` and no `bar` of the app throws: bots/bar-view.ts,
  // owedRule): the window's whole view by the app's one call, and the app's rule of the bar's view.
  const windowRule = {
    shareOf: (name, size) => hudTop.hudTopShareOf(rule.referenceWindow(name, size), textPct),
    viewOf: (name, size, data, kind) => {
      const win = rule.referenceWindow(name, size);
      return hudTop.windowView(win, rule.layoutWindow(win), data, textPct, kind);
    },
    bar: hudTop,
    familyOf: (name, size) => rule.layoutWindow(rule.referenceWindow(name, size)).family,
  };
  const commit = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: at('.'), encoding: 'utf8' }).trim();
  const setup = levels.levelsSetup(sim, io, levels.TEST_RIDER, undefined, commit, windowRule);
  const { data } = setup;
  if (!levels.everyLevel(data).includes(a.level)) throw new Error(`The data holds no level ${a.level}`);
  const window = levels.rideWindows(sim, io, data, windowRule).find((w) => w.name === windowName);
  if (!window) throw new Error(`config/showcase.json holds no window "${windowName}"`);
  const facts = levelFactsOf(a.level, data);
  const start = { ...riderStart(levels.TEST_RIDER_AS, { level: a.level, view: window.view, modelWay: false, data }), keptAlive: true };
  const made = sim.createSim(structuredClone(start), seed, window.capRow, sim.buildModules(), { data, buildCommit: commit });
  // The rider the tables are made by (bots/policy.ts, RIDES_WITH: "every maker still spreads this object,
  // whatever it holds"; the riders' builder's ask of Dec 7, 2026, 5:56 AM MT).
  const mind = makeMind({ ...RIDES_WITH, data, seed, score: setup.score, recipes: setup.recipes, modelWay: false, lord: facts.lord });
  const record = playRun(made, mind, { data, aliveAtS: [] });
  fs.mkdirSync(path.dirname(at(a.out)), { recursive: true });
  fs.writeFileSync(at(a.out), `${JSON.stringify(record.replay)}\n`);
  console.log(`marks ride: ${a.level}, seed ${seed}, window ${windowName}, the kept-alive test rider: ${record.route} after ${record.steps} steps; replay ${a.out}`);
} finally {
  await ts.close();
}
