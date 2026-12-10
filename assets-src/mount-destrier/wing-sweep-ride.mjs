// THE RIDE OF THE SHEET `the wing opening with the sweep` (the lead's order of Dec 7, 2026, 1:41 AM MT; a proof on a
// scratch page, nothing of src/). A ride by the rules alone in which the Holy line reaches the stage of the wings:
// the start of a stored ride with a weapon of the Holy line for its starter, ridden by the automated rider of bots/
// (bots/policy.ts: makeMind, decide) who takes that weapon whenever a hand offers it. Nothing of the state is written
// by this script: every step is the rules' own on the inputs a device would give, and the file it writes is the
// rules' own replay of them (sim.replay()). The picks (the starter, the seed, where he stands still) are
// wing-sweep-sheet.json, `ride`.
// NO PLAYER'S RIDE: its facts say `playersRide: false` and what the ride was handed; what hangs on it says HAND-SET in
// its first words (hand-set.json; hand-set.py lays the line into the committed records and the sheets' titles).
//   node assets-src/mount-destrier/wing-sweep-ride.mjs
// Writes out/work/rider/sweep/ride.json (the replay, scratch, not committed) and out/work/rider/sweep/ride-facts.json:
// the tick and the step of every sweep of the wings (the rules' event weaponFired of the Holy line's id with the beat
// `fire`), the tick the stage was reached, where he stood and how fast he rode on each sweep.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openTs } from '../../tools/load-ts.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const at = (rel) => path.join(ROOT, rel);
const pick = JSON.parse(fs.readFileSync(at('assets-src/mount-destrier/wing-sweep-sheet.json'), 'utf8')).ride;
const rig = JSON.parse(fs.readFileSync(at('src/world/rider/rig.json'), 'utf8')).wing;
const OUT = 'out/work/rider/sweep';
const ts = await openTs();
try {
  const sim = await ts.load('src/sim/index.ts');
  const recipes = await ts.load('src/sim/weapons/recipes.ts');
  const policy = await ts.load('bots/policy.ts');
  const plan = await ts.load('bots/plan.ts');
  const command = await ts.load('bots/command.ts');
  const data = sim.buildData();
  const file = JSON.parse(fs.readFileSync(at(pick.from), 'utf8'));
  // The element of the wings' line, by the look's word the painter reads (rig.json `wing`, `word`).
  const element = recipes.factsOf(pick.starter)?.element;
  if (!element || element.toLowerCase() !== rig.word) throw new Error(`${pick.starter} is no weapon of the line \`${rig.word}\` (its element: ${element})`);
  const score = plan.readCardScore(fs.readFileSync(at(plan.MODEL_FILE), 'utf8')).value;
  const recipe = plan.readRecipes(fs.readFileSync(at(plan.SYSTEMS_FILE), 'utf8'), fs.readFileSync(at(plan.BUILD_FILE), 'utf8'), command.weaponIdsByName(data)).value;
  const start = { ...file.start, loadout: { ...file.start.loadout, starter: pick.starter } };
  const run = sim.createSim(structuredClone(start), pick.seed, file.capRow, sim.buildModules(), { data, buildCommit: file.buildCommit });
  const mind = policy.makeMind({ data, seed: pick.seed, score, recipes: recipe, modelWay: false, lord: false, holds: pick.holds });
  const state = run.state;
  const period = Math.round(data.numbers(`mutation_${rig.word}_wings_of_light`)[0] * data.stepHz);
  const sweeps = [];
  const stages = [];
  let steps = 0;
  let halt = null;
  let stop = null;
  const guard = data.level(start.level).lengthS * data.stepHz;
  while (state.run.phase === 'live' && steps < guard && (stop === null || state.clock.tick < stop)) {
    const overlay = state.run.pause || state.run.frozen || state.run.overlay;
    let inputs;
    if (!overlay && halt !== null && state.clock.tick >= halt.from && state.clock.tick < halt.to) {
      // The stick let go: one input, as a device gives it, and the rider's mind told so that it steers anew after.
      inputs = mind.steer.x === 0 && mind.steer.y === 0 ? [] : [{ type: 'steer', x: 0, y: 0 }];
      mind.steer = { x: 0, y: 0 };
    } else inputs = policy.decide(state, mind);
    const events = run.step(inputs).events;
    steps++;
    for (const e of events) {
      if (e.type === 'mutationStage') stages.push({ element: e.element, stage: e.stage, tick: state.clock.tick, step: steps });
      if (e.type === 'weaponFired' && e.weapon === `mutation_${rig.word}` && e.beat === 'fire') {
        const v = state.rider.vel ?? { x: 0, y: 0 };
        sweeps.push({ n: sweeps.length + 1, tick: state.clock.tick, step: steps, x: state.rider.pos.x, y: state.rider.pos.y, speed: Math.hypot(v.x, v.y), facing: state.rider.facing ?? null, hp: state.rider.hp, foes: state.enemies.length, lines: Object.entries(state.build.mutation).filter(([, s]) => s > 0).map(([el, s]) => `${el.toLowerCase()}${s}`) });
        // The sweeps come a period apart by the rules' own clock: the one he is to meet standing is known a period before.
        if (sweeps.length === pick.haltSweep - 1) halt = { from: state.clock.tick + period - pick.haltBefore, to: state.clock.tick + period + pick.haltAfter };
        if (sweeps.length === pick.sweeps) stop = state.clock.tick + pick.after;
      }
    }
  }
  if (sweeps.length < pick.sweeps) throw new Error(`the ride gave ${sweeps.length} sweeps of the wings in ${steps} steps, not ${pick.sweeps}: ${JSON.stringify(stages)}`);
  const replay = run.replay();
  fs.mkdirSync(at(OUT), { recursive: true });
  fs.writeFileSync(at(`${OUT}/ride.json`), `${JSON.stringify(replay)}\n`);
  // THE FACTS LINE OF A RIDE THAT IS NO PLAYER'S (tests/sim/cards/outside-rides.list.ts, its head): what hangs on this
  // ride says HAND-SET in its first words (hand-set.json, `words`) and carries this line and what the ride was handed.
  const handed = { startOf: pick.from, starter: pick.starter, seed: pick.seed, said: `the whole start of ${pick.from} (its view, its level, its cap row) with ${pick.starter} in the place of its starter and the seed ${pick.seed} in the place of its own; the stick held by the automated rider of bots/policy.ts, who takes ${pick.holds} whenever a hand offers it, and let go from tick ${halt?.from} to tick ${halt?.to}; no state written by hand`, replay: `${OUT}/ride.json (scratch, never committed: made anew by node assets-src/mount-destrier/wing-sweep-ride.mjs)` };
  const facts = { made: 'node assets-src/mount-destrier/wing-sweep-ride.mjs', playersRide: false, handed: { ...handed }, from: pick.from, starter: pick.starter, seed: pick.seed, level: start.level, hz: data.stepHz, periodTicks: period, steps, tick: state.clock.tick, phase: state.run.phase, weapons: state.build.weapons.map((s) => [s.item, s.rank]), mutation: state.build.mutation, stages, halt, sweeps };
  fs.writeFileSync(at(`${OUT}/ride-facts.json`), `${JSON.stringify(facts, null, 1)}\n`);
  console.log(`ride: ${steps} steps to tick ${state.clock.tick}; stages ${stages.map((s) => `${s.element}${s.stage}@${s.tick}`).join(' ')}; sweeps ${sweeps.map((s) => `${s.tick}/${s.step} speed ${s.speed.toFixed(2)} hp ${s.hp.toFixed(0)} ${s.lines.join('+')}`).join('; ')}`);
} finally {
  await ts.close();
}
