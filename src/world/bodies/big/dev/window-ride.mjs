// A ride of the riders at one window's own shape, for a proof of what that window shows:
//   node src/world/bodies/big/dev/window-ride.mjs --window phoneUpright
//   --window wide|ipad|phoneUpright|phoneSideways   a window of config/showcase.json (the riders' command rides the wide one alone)
//   --rider none      a rider of bots/ (none where none is given)
//   --seed 0          the run's seed
//   --level LA1.1     the level
//   --out out/work/giants/rides     the folder of the replay file (under out/, never committed)
// The ride starts as the app starts a play in that window (src/app/core.ts, viewNow and capRowOfWindow): the view
// of the window's shape with its top HUD strip at the first Text size, on the cap row of the window's family.
// The rider, its mind and the loop are the riders' own (bots/): nothing of a ride is decided here.
// It writes <out>/<window>-<rider>-seed-<n>.json, a replay still.mjs plays (`--replay <that path>`), and says the
// view the run began with and how it ended. No number of the game is typed here.
import fs from 'node:fs';
import path from 'node:path';
import { args, at, config } from '../../../../../tools/lib.mjs';
import { openTs } from '../../../../../tools/load-ts.mjs';

const a = args();
const cfg = config();
const WINDOW = typeof a.window === 'string' ? a.window : 'phoneUpright';
const RIDER = typeof a.rider === 'string' ? a.rider : 'none';
const SEED = typeof a.seed === 'string' ? Number(a.seed) : 0;
const LEVEL = typeof a.level === 'string' ? a.level : 'LA1.1';
const OUT = typeof a.out === 'string' ? a.out : 'out/work/giants/rides';
const size = cfg.windows[WINDOW];
if (!size || typeof size !== 'object') { console.error(`window ride: there is no window "${WINDOW}" in config/showcase.json`); process.exit(1); }
const read = (file) => fs.readFileSync(at(file), 'utf8');

const ts = await openTs();
let code = 0;
try {
  const bots = await ts.load('bots/index.ts');
  const sim = await ts.load('src/sim/index.ts');
  const hudTop = await ts.load('src/ui/hud-top.ts');
  const windowRule = await ts.load('src/ui/window-rule.ts');
  const data = sim.buildData();
  const win = windowRule.referenceWindow(WINDOW, size);
  const family = windowRule.layoutWindow(win).family;
  const capRow = family === 'computer' ? 'computer' : family === 'ipad' ? 'ipad' : 'phone';
  const share = hudTop.hudTopShareOf(win, windowRule.textScales()[0] * 100);
  const view = sim.viewOf(size.width / size.height, data, share);
  const level = bots.levelFactsOf(LEVEL, data);
  const modelText = read(bots.MODEL_FILE);
  const model = bots.readModelOutput(read(bots.CORRECTED_OUTPUT_FILE), level);
  const start = bots.riderStart(RIDER, { level: LEVEL, view, modelWay: false, data });
  const run = sim.createSim(structuredClone(start), SEED, capRow, sim.buildModules(), { data });
  const mind = bots.makeMind({
    data, seed: SEED, score: bots.readCardScore(modelText).value, modelWay: false, lord: level.lord,
    recipes: bots.readRecipes(read(bots.SYSTEMS_FILE), read(bots.BUILD_FILE), bots.weaponIdsByName(data)).value,
  });
  const record = bots.playRun(run, mind, { data, aliveAtS: model.opening?.value.alive.map((x) => x.atS) ?? [] });
  const file = `${OUT}/${WINDOW}-${RIDER}-seed-${SEED}.json`;
  fs.mkdirSync(path.dirname(at(file)), { recursive: true });
  fs.writeFileSync(at(file), `${JSON.stringify(record.replay)}\n`);
  const check = sim.checkReplay ? sim.checkReplay(record.replay, sim.buildModules(), { data }) : null;
  console.log(`window ride: ${file}  ${WINDOW} ${size.width}x${size.height}, family ${family}, cap row ${capRow}, top strip ${share} of the height; the view at the start ${view.w} x ${view.h} L (hudTop ${view.hudTop ?? 0}); rider ${RIDER}, seed ${SEED}, ${LEVEL}: ${record.route}, ${record.steps} steps; played again from the file: ${check ? (check.equal ? 'equal' : 'NOT EQUAL') + ` at ${check.matched} of ${check.checkpoints} checkpoints` : 'not checked'}`);
  if (check && !check.equal) code = 1;
} catch (error) {
  console.error(`window ride: ${error instanceof Error ? error.stack : error}`);
  code = 1;
} finally {
  await ts.close();
}
process.exit(code);
