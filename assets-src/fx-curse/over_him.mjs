// WHAT THE SCENE LISTS OVER THE KNIGHT, NEAR HIM, on given steps of a ride of the real rules with one weapon as the
// starter (the ride of rooted_ride.mjs, whose start this is, line for line): the scene's own list
// (src/scenes/level/model.ts, SceneModel.list) is read on those steps, and the items within NEAR of his place
// are printed, those listed before him (under him) and those after him (over him). It reads and writes nothing.
//
//   node assets-src/fx-curse/over_him.mjs --weapon thunder_bell --window ipad --steps 684,768,2068 [--level LA1.3]
//
// For the picture after the cure of O2656 (which of the lights still lie over him, and whose they are). No number
// of the game is typed; NEAR is the script's own.
import { readFileSync } from 'node:fs';
import { args, at, config } from '../../tools/lib.mjs';
import { openRules } from '../../tools/lib/replay-run.mjs';
import { windowStart, BOTS } from '../../tools/lib/judged-ride.mjs';
const a = args();
const level = typeof a.level === 'string' ? a.level : 'LA1.1', windowName = a.window ?? 'ipad', seed = 20261202, weapon = typeof a.weapon === 'string' ? a.weapon : 'thunder_bell';
const wanted = String(a.steps).split(',').map(Number);
const NEAR = 1.6;   // PICK, lengths: how far from his place an item is still printed
const rules = await openRules();
try {
  const cfg = config();
  const { sim, data } = rules;
  const io = { read: (file) => readFileSync(at(file), 'utf8') };
  const bots = await rules.load(BOTS);
  const { SceneModel } = await rules.load('src/scenes/level/model.ts');
  const { isKnight } = await rules.load('src/scenes/level/kinds.ts');
  const start0 = await windowStart(rules, cfg, windowName);
  const score = bots.readCardScore(io.read(bots.MODEL_FILE)).value;
  const recipes = bots.readRecipes(io.read(bots.SYSTEMS_FILE), io.read(bots.BUILD_FILE), bots.weaponIdsByName(data)).value;
  const barView = bots.barViewOf(start0.hudTop, data, level, start0.viewOfKind);
  const start = bots.riderStart('none', { level, view: barView.start, modelWay: false, data });
  start.loadout = { ...start.loadout, starter: weapon };
  start.firstRun = true; start.keptAlive = true;
  const run = sim.createSim(structuredClone(start), seed, start0.capRow, sim.buildModules(), { data, buildCommit: '' });
  const mind = bots.makeMind({ ...bots.RIDES_WITH, data, seed, score, recipes, modelWay: false, lord: bots.levelFactsOf(level, data).lord, holds: weapon });
  const tell = barView.teller();
  const state = run.state;
  const model = new SceneModel();
  let steps = 0;
  const last = Math.max(...wanted);
  while (state.run.end === null && steps < last) {
    const told = tell ? tell(state) : null;
    const inputs = bots.decide(state, mind);
    const sent = run.step(told === null || told === undefined ? inputs : [...inputs, told]);
    steps++;
    model.tick(state, sent?.events ?? []);
    if (!wanted.includes(steps)) continue;
    const list = model.list(state, 1);
    const k = list.findIndex(isKnight);
    const me = list[k];
    console.log(`STEP ${steps} tick ${state.clock.tick}: ${list.length} items, the knight at ${k} (${me.x.toFixed(2)}, ${me.y.toFixed(2)})`);
    const near = (it) => Math.hypot(it.x - me.x, it.y - me.y) < NEAR;
    const row = (it, i) => `  ${i} ${it.kind} look=${it.look} form=${it.form} shape=${it.shape ?? ''} state=${it.state ?? ''} what=${it.what ?? ''} id=${it.id} at (${(it.x - me.x).toFixed(2)}, ${(it.y - me.y).toFixed(2)}) size ${Number(it.size).toFixed(2)}${it.dying ? ' DYING' : ''}`;
    console.log(' UNDER him, near, the last 14:'); list.slice(0, k).map((it, i) => [it, i]).filter(([it]) => near(it)).slice(-14).forEach(([it, i]) => console.log(row(it, i)));
    console.log(' OVER him, near:'); list.slice(k + 1).map((it, i) => [it, i + k + 1]).filter(([it]) => near(it)).forEach(([it, i]) => console.log(row(it, i)));
  }
} finally { await rules.close(); }
