// THE MOMENTS OF THE MOUNT'S STORM LINE (Static Charge, the look mutation_storm: a circle at the knight's place)
// on a ride of the real rules with one weapon as the starter (the ride of rooted_ride.mjs, whose start this is,
// line for line): on every step the scene's own list (src/scenes/level/model.ts, SceneModel.list) is read; each
// scan is noted on the step it is first listed, with whether it stands after the knight in the list (over him).
// Writes the moments rooted_stills.py reads (the scan's AFTER-th step after its first, COUNT of them, APART steps
// apart at the least) and prints the counts. It changes nothing.
//
//   node assets-src/fx-curse/storm_moments.mjs --weapon thunder_bell --window ipad --until 6000 --out out/work/rooted/bell/mutation_storm-la1-1-ipad.moments.json
//
// No number of the game is typed; AFTER, APART and COUNT are the script's own picks.
import { readFileSync, writeFileSync } from 'node:fs';
import { args, at, config } from '../../tools/lib.mjs';
import { openRules } from '../../tools/lib/replay-run.mjs';
import { windowStart, BOTS } from '../../tools/lib/judged-ride.mjs';
const a = args();
const level = 'LA1.1', windowName = a.window ?? 'ipad', seed = 20261202, weapon = typeof a.weapon === 'string' ? a.weapon : 'thunder_bell';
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
  const first = new Map(); const track = [];
  const until = Number(a.until ?? 6000);
  while (state.run.end === null && steps < until) {
    const told = tell ? tell(state) : null;
    const inputs = bots.decide(state, mind);
    const sent = run.step(told === null || told === undefined ? inputs : [...inputs, told]);
    steps++;
    model.tick(state, sent?.events ?? []);
    const v = state.view; const r = state.rider;
    track.push({ tick: state.clock.tick, knight: [r.pos.x, r.pos.y], view: { x: v.x, y: v.y, w: v.w, h: v.h }, covered: !!(state.run.overlay || state.run.phase !== 'live') });
    const list = model.list(state, 1);
    const k = list.findIndex(isKnight);
    list.forEach((it, i) => { if (it.kind === 'shape' && it.look === 'mutation_storm' && !first.has(it.id)) first.set(it.id, { step: steps, over: i > k, x: it.x, y: it.y, size: it.size }); });
  }
  const AFTER = Number(a.after ?? 2), APART = 240, COUNT = 8;   // PICKS: the still's step after the scan's first; steps between two moments; moments a ride
  const moments = [];
  for (const [id, f] of first) {
    const show = f.step + AFTER; if (show > steps) continue;
    const t = track[show - 1]; if (t.covered || track[f.step - 1].covered) continue;
    if (moments.length && show - moments[moments.length - 1].show < APART) continue;
    if (moments.length >= COUNT) break;
    moments.push({ form: 'base', kind: 'circle', id, laid: f.step, show, tick: t.tick, rank: 0, gap: 0, listedOverHim: f.over, shape: { kind: 'circle', x: f.x, y: f.y, r: f.size }, knight: t.knight, view: t.view, asked: `storm${moments.length + 1}` });
  }
  writeFileSync(a.out, JSON.stringify({ weapon: 'mutation_storm', level, window: windowName, seed, steps, until, end: state.run.end, forms: [], body: 0, scans: first.size, overHim: [...first.values()].filter((f) => f.over).length, kinds: [], moments }));
  console.log(`storm: ${first.size} scans in ${steps} steps, ${[...first.values()].filter((f) => f.over).length} listed over the knight; moments at ${moments.map((m) => m.show).join(', ')}`);
} finally { await rules.close(); }
